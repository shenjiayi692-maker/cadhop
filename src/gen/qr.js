// 3D QR code generator (/3d-qr-code-generator/).
// Two closed solids: a plate (z = 0 … base, optional rounded corners and keychain tab with hole) and the
// dark modules (z = base … base + height), joined into one surface so slicers see no touching boxes.
// Pure geometry functions are exported for scripts/test-qr.mjs; the QR encoder (qrcode-generator, MIT)
// is loaded from /vendor/ only in the browser.
const QR_URL = '/vendor/qrcode-generator-2.0.4.mjs';
const MAX_BYTES = { L: 2953, M: 2331, Q: 1663, H: 1273 }; // version 40, byte mode
const EPS = 0.01; // mm: a module touching another only at a corner is pulled back this far, so no edge is shared by four faces

const utf8 = (s) => Array.from(new TextEncoder().encode(s));

// text → { count, version, dark(row, col) } using the qrcode-generator module (passed in, so Node tests can use the npm copy)
export function qrMatrix(qrcode, text, ecl = 'M') {
  if (!text) throw new Error('Type a URL or some text to encode.');
  const bytes = utf8(text).length;
  if (bytes > MAX_BYTES[ecl]) throw new Error(`Text too long for a QR code: ${bytes.toLocaleString('en-US')} characters (bytes), the limit at error correction ${ecl} is ${MAX_BYTES[ecl].toLocaleString('en-US')}. Shorten it${ecl === 'L' ? '' : ' or choose a lower error correction level'}.`);
  qrcode.stringToBytes = utf8; // encode as UTF-8 (the library default keeps only the low byte of each character)
  const q = qrcode(0, ecl); q.addData(text, 'Byte'); q.make();
  const count = q.getModuleCount();
  return { count, version: (count - 17) / 4, dark: (r, c) => q.isDark(r, c) };
}

// Dark modules → one closed solid per connected group, all in one indexed mesh (mm, Z up).
// Grid of n × n cells (code + quiet zone), cell size s; cell (cx, cy) with cy = 0 at the bottom (front) edge.
export function buildModules(qr, { sizeMM = 60, margin = 2, baseMM = 2, heightMM = 1 } = {}) {
  const n = qr.count + 2 * margin, s = sizeMM / n, z0 = baseMM, z1 = baseMM + heightMM;
  const D = (cx, cy) => cx >= margin && cy >= margin && cx < n - margin && cy < n - margin && qr.dark(n - 1 - cy - margin, cx - margin);
  const pos = [], idx = [], ids = new Map();
  // corner (gx, gy) of cell (cx, cy): one vertex per grid point, except at a "saddle" (two dark cells touching
  // only diagonally), where each dark cell gets its own copy moved EPS towards its centre.
  const corner = (gx, gy, cx, cy, top) => {
    const ll = D(gx - 1, gy - 1), lr = D(gx, gy - 1), ul = D(gx - 1, gy), ur = D(gx, gy);
    const saddle = ll === ur && lr === ul && ll !== lr;
    const key = `${gx},${gy},${top ? 1 : 0}${saddle ? `,${cx},${cy}` : ''}`;
    let v = ids.get(key);
    if (v === undefined) {
      let x = gx * s, y = gy * s;
      if (saddle) { x += (cx + 0.5 > gx ? EPS : -EPS); y += (cy + 0.5 > gy ? EPS : -EPS); }
      v = pos.length / 3; ids.set(key, v); pos.push(x, y, top ? z1 : z0);
    }
    return v;
  };
  const quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
  for (let cy = 0; cy < n; cy++) for (let cx = 0; cx < n; cx++) {
    if (!D(cx, cy)) continue;
    const t = [[cx, cy], [cx + 1, cy], [cx + 1, cy + 1], [cx, cy + 1]].map(([gx, gy]) => corner(gx, gy, cx, cy, true));
    const b = [[cx, cy], [cx + 1, cy], [cx + 1, cy + 1], [cx, cy + 1]].map(([gx, gy]) => corner(gx, gy, cx, cy, false));
    quad(t[0], t[1], t[2], t[3]); // top, counter-clockwise from above
    quad(b[0], b[3], b[2], b[1]); // bottom, facing down
    // walls where the neighbour is light: edge k runs from corner k to corner k+1 (counter-clockwise), outward to its right
    const nb = [[cx, cy - 1], [cx + 1, cy], [cx, cy + 1], [cx - 1, cy]];
    for (let k = 0; k < 4; k++) {
      if (D(nb[k][0], nb[k][1])) continue;
      const k2 = (k + 1) % 4;
      quad(b[k], b[k2], t[k2], t[k]);
    }
  }
  return { positions: new Float32Array(pos), indices: new Uint32Array(idx), cell: s, n };
}

// Plate outline (counter-clockwise) and optional hole (clockwise), as [x, y] points.
export function plateOutline({ sizeMM = 60, margin = 2, n = 33, rounded = false, keychain = false, holeMM = 5 } = {}) {
  const W = sizeMM, s = W / n;
  // corner radius: up to twice the quiet zone stays clear of the code (limit 3.4 ×), and never more than 15 % of the side
  const R = rounded ? Math.min(2 * margin * s, 0.15 * W) : 0;
  const pts = [];
  const arc = (cx, cy, r, a0, a1, segs) => { for (let i = 0; i <= segs; i++) { const a = a0 + (a1 - a0) * i / segs; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  // bottom-left → bottom-right → top-right → (tab) → top-left
  if (R > 0) {
    arc(R, R, R, Math.PI, 1.5 * Math.PI, 8);
    arc(W - R, R, R, 1.5 * Math.PI, 2 * Math.PI, 8);
    arc(W - R, W - R, R, 0, 0.5 * Math.PI, 8);
  } else pts.push([0, 0], [W, 0], [W, W]);
  let hole = null;
  if (keychain) {
    const rh = holeMM / 2, rt = rh + 3, cx = W / 2, cy = W + rh + 1;
    pts.push([cx + rt, W]);
    arc(cx, cy, rt, 0, Math.PI, 24);
    pts.push([cx - rt, W]);
    hole = []; for (let i = 0; i < 32; i++) { const a = -2 * Math.PI * i / 32; hole.push([cx + rh * Math.cos(a), cy + rh * Math.sin(a)]); }
  }
  if (R > 0) arc(R, W - R, R, 0.5 * Math.PI, Math.PI, 8); else pts.push([0, W]);
  return { outline: pts, hole };
}

// Extrude an outline (+ optional hole) from z = 0 to z = h as one closed solid. triangulate(contour, holes) is
// THREE.ShapeUtils.triangulateShape (Vector2 lists) — passed in so this stays testable in Node.
export function extrude({ outline, hole }, h, THREE) {
  const V2 = (p) => new THREE.Vector2(p[0], p[1]);
  const all = hole ? outline.concat(hole) : outline, m = all.length;
  const faces = THREE.ShapeUtils.triangulateShape(outline.map(V2), hole ? [hole.map(V2)] : []);
  const pos = [];
  for (const [x, y] of all) pos.push(x, y, h);
  for (const [x, y] of all) pos.push(x, y, 0);
  const idx = [];
  for (let [a, b, c] of faces) {
    const [ax, ay] = all[a], [bx, by] = all[b], [cx, cy] = all[c];
    if ((bx - ax) * (cy - ay) - (by - ay) * (cx - ax) < 0) [b, c] = [c, b];
    idx.push(a, b, c, a + m, c + m, b + m);
  }
  const ring = (start, len) => { for (let i = 0; i < len; i++) { const a = start + i, b = start + (i + 1) % len; idx.push(a + m, b + m, b, a + m, b, a); } };
  ring(0, outline.length); if (hole) ring(outline.length, hole.length);
  return { positions: new Float32Array(pos), indices: new Uint32Array(idx) };
}

export function init({ el, THREE, onChange }) {
  el.innerHTML = `<style>
  .qrf{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.5rem,1fr));gap:.6rem 1rem;width:100%}
  .qrf label{display:flex;flex-direction:column;gap:.2rem;font-size:.85rem;color:var(--muted)}
  .qrf .wide{grid-column:1/-1}
  .qrf input[type=text],.qrf input[type=number],.qrf select{font:inherit;padding:.45rem .5rem;border-radius:8px;border:1px solid var(--line);width:100%;min-width:0;color:var(--ink)}
  .qrf label.ck{flex-direction:row;align-items:center;gap:.4rem;color:var(--ink);font-size:.9rem;align-self:end;padding-bottom:.5rem}
  .qrf .note{grid-column:1/-1;font-size:.9rem;color:var(--muted);margin:0}
  .qrf .note.warn{color:#9a6700}
  </style>
  <div class="qrf">
    <label class="wide">URL or text <input id="qrText" type="text" value="https://cadhop.com" autocomplete="off" spellcheck="false"></label>
    <label>Size (mm) <input id="qrSize" type="number" min="15" max="300" step="1" value="60"></label>
    <label>Plate thickness (mm) <input id="qrBase" type="number" min="0.4" max="10" step="0.1" value="2"></label>
    <label>Module height (mm) <input id="qrHeight" type="number" min="0.2" max="10" step="0.1" value="1"></label>
    <label>Quiet zone (modules) <input id="qrMargin" type="number" min="0" max="8" step="1" value="2"></label>
    <label>Error correction <select id="qrEcl"><option value="L">L — 7 %</option><option value="M" selected>M — 15 %</option><option value="Q">Q — 25 %</option><option value="H">H — 30 %</option></select></label>
    <label class="ck"><input id="qrRound" type="checkbox"> Rounded corners</label>
    <label class="ck"><input id="qrKey" type="checkbox"> Keychain hole</label>
    <p id="qrNote" class="note"></p>
  </div>`;
  const $ = (id) => el.querySelector('#' + id);
  for (const id of ['qrText', 'qrSize', 'qrBase', 'qrHeight', 'qrMargin']) $(id).addEventListener('input', onChange);
  for (const id of ['qrEcl', 'qrRound', 'qrKey']) $(id).addEventListener('change', onChange);
  const num = (id, lo, hi, d) => { const v = Number($(id).value); return $(id).value !== '' && v >= lo && v <= hi ? v : d; };
  let lib = null;
  const note = (msg, warn = false) => { $('qrNote').textContent = msg; $('qrNote').className = 'note' + (warn ? ' warn' : ''); };
  const mesh = (g, color, name) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(g.positions, 3));
    geo.setIndex(new THREE.BufferAttribute(g.indices, 1));
    const flat = geo.toNonIndexed(); flat.computeVertexNormals(); // flat shading for crisp module edges
    const m = new THREE.Mesh(flat, new THREE.MeshStandardMaterial({ color, roughness: 0.7 })); m.name = name; return m;
  };
  return {
    async build() {
      if (!lib) lib = (await import(QR_URL)).default;
      const text = $('qrText').value.trim(), ecl = $('qrEcl').value;
      let qr;
      try { qr = qrMatrix(lib, text, ecl); } catch (e) { note(''); throw e; }
      const sizeMM = num('qrSize', 15, 300, 60), baseMM = num('qrBase', 0.4, 10, 2), heightMM = num('qrHeight', 0.2, 10, 1), margin = Math.round(num('qrMargin', 0, 8, 2));
      const mod = buildModules(qr, { sizeMM, margin, baseMM, heightMM });
      const plate = extrude(plateOutline({ sizeMM, margin, n: mod.n, rounded: $('qrRound').checked, keychain: $('qrKey').checked }), baseMM, THREE);
      const g = new THREE.Group(); g.name = 'qr code';
      g.add(mesh(plate, 0xf2f2ee, 'plate'), mesh(mod, 0x22262e, 'modules'));
      const ms = mod.cell.toFixed(2);
      const tips = [];
      if (mod.cell < 1.2) tips.push(`modules are only ${ms} mm — make it bigger or shorten the text, or a 0.4 mm nozzle will blur them`);
      if (margin < 2) tips.push('a quiet zone under 2 modules can fail to scan on a busy background');
      note(`Version ${qr.version} · ${qr.count} × ${qr.count} modules · module ${ms} mm · two colours: change filament at ${(+baseMM.toFixed(2))} mm` + (tips.length ? ' · Tip: ' + tips.join('; ') : ''), tips.length > 0);
      return g;
    },
    fileName() {
      const t = $('qrText').value.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/[^\w.-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
      return 'qr-' + (t || 'code');
    },
  };
}
