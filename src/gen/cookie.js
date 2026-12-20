// Cookie cutter generator (/cookie-cutter-generator/). A shape (built-in, or the outline of your own picture) becomes
// a cutter: a thin cutting wall around the outline, standing on a wider, low flange that stiffens it and protects
// your hand. Built on a fine grid: wall = cells within the wall thickness outside the shape, flange = cells a little
// further out; each grid cell is a column of its height, merged into one closed solid.
// Pure functions are exported for scripts/test-cookie.mjs. Everything runs in the browser.

// ---------- pure geometry ----------
// Fill holes in a 0/1 mask: everything not reachable from the border through empty cells becomes shape.
export function fillHoles(mask, w, h) {
  const out = new Uint8Array(mask.length).fill(1), q = new Int32Array(w * h); let qh = 0, qt = 0;
  const push = (i) => { if (mask[i] === 0 && out[i] === 1) { out[i] = 0; q[qt++] = i; } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (qh < qt) { const i = q[qh++], x = i % w, y = (i / w) | 0; if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (y > 0) push(i - w); if (y < h - 1) push(i + w); }
  return out;
}

// Distance (in cells) from each cell to the nearest shape cell: 0 inside. Exact Euclidean (Felzenszwalb-Huttenlocher).
export function distance(mask, w, h) {
  const INF = 1e20, f = new Float64Array(Math.max(w, h)), d = new Float64Array(Math.max(w, h)), v = new Int32Array(Math.max(w, h)), z = new Float64Array(Math.max(w, h) + 1);
  const g = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = mask[i] ? 0 : INF;
  const dt1 = (n) => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; }
  };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; dt1(h); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; dt1(w); for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]); }
  return g;
}

// Remove "saddles" (two cells of a level touching only at a corner) by raising one of the two others; a mesh built
// from columns would otherwise have edges shared by four faces. levels: the heights in use, ascending, > 0.
export function removeSaddles(hgt, w, h, levels) {
  for (let pass = 0; pass < 8; pass++) {
    let changed = 0;
    for (const L of levels) {
      for (let y = 0; y + 1 < h; y++) for (let x = 0; x + 1 < w; x++) {
        const a = y * w + x, b = a + 1, c = a + w, d = c + 1;
        const A = hgt[a] >= L, B = hgt[b] >= L, C = hgt[c] >= L, D = hgt[d] >= L;
        if (A === D && B === C && A !== B) { const t = A ? b : a; hgt[t] = L; changed++; }
      }
    }
    if (!changed) break;
  }
  return hgt;
}

// Grid of cell heights (mm, Float32Array) for a cutter around a 0/1 shape mask (row 0 = top of the picture).
// cell = mm per cell; wall, flangeW, height, flangeT in mm. Cells inside the shape stay 0 (the cookie).
export function cutterHeights(mask, w, h, { cell, wall = 1.2, height = 15, flangeW = 4, flangeT = 1.5 }) {
  const dist = distance(mask, w, h), out = new Float32Array(w * h);
  const rw = wall / cell, rf = (wall + Math.max(0, flangeW)) / cell;
  for (let i = 0; i < w * h; i++) {
    if (mask[i]) continue;
    const d = dist[i];
    if (d <= rw + 0.5) out[i] = height; else if (flangeW > 0 && d <= rf + 0.5) out[i] = flangeT;
  }
  const levels = flangeW > 0 ? [flangeT, height] : [height];
  return removeSaddles(out, w, h, levels);
}

// Columns → one closed triangle mesh. hgt: heights per cell (row 0 = top), cell size in mm. Returns positions/indices,
// x to the right, y up (row 0 at the top becomes the largest y), z up from 0.
export function columns(hgt, w, h, cell) {
  const lv = [0, ...new Set([...hgt].filter((v) => v > 0))].sort((a, b) => a - b);
  const li = new Map(lv.map((v, i) => [v, i]));
  const H = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? hgt[y * w + x] : 0);
  const pos = [], idx = [], ids = new Map();
  const vert = (gx, gy, L) => { const k = (L * (h + 1) + gy) * (w + 1) + gx; let v = ids.get(k); if (v === undefined) { v = pos.length / 3; ids.set(k, v); pos.push(gx * cell, (h - gy) * cell, lv[L]); } return v; };
  const quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const z = H(x, y); if (z <= 0) continue; const L = li.get(z);
    // top (seen from above: counter-clockwise in x right, y up → grid y grows downwards, so order (x,y+1),(x+1,y+1),(x+1,y),(x,y))
    quad(vert(x, y + 1, L), vert(x + 1, y + 1, L), vert(x + 1, y, L), vert(x, y, L));
    quad(vert(x, y, 0), vert(x + 1, y, 0), vert(x + 1, y + 1, 0), vert(x, y + 1, 0)); // bottom, facing down
    // side walls towards lower neighbours, split at every level in between so vertical edges match
    const sides = [[x, y - 1, [x + 1, y], [x, y]], [x + 1, y, [x + 1, y + 1], [x + 1, y]], [x, y + 1, [x, y + 1], [x + 1, y + 1]], [x - 1, y, [x, y], [x, y + 1]]];
    for (const [nx, ny, p, q] of sides) {
      const zn = H(nx, ny); if (zn >= z) continue;
      for (let k = li.get(zn); k < L; k++) quad(vert(p[0], p[1], k), vert(q[0], q[1], k), vert(q[0], q[1], k + 1), vert(p[0], p[1], k + 1));
    }
  }
  return { positions: new Float32Array(pos), indices: new Uint32Array(idx) };
}

// Built-in shapes drawn on a canvas-like 2D context (w × h px), filled black on white.
export const SHAPES = [['heart', 'Heart'], ['star', 'Star'], ['circle', 'Circle'], ['scalloped', 'Scalloped circle'], ['tree', 'Christmas tree'], ['egg', 'Egg']];
export function drawShape(ctx, name, w, h) {
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.45;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#000'; ctx.beginPath();
  if (name === 'circle') ctx.arc(cx, cy, r, 0, 2 * Math.PI);
  else if (name === 'egg') ctx.ellipse(cx, cy + r * 0.05, r * 0.75, r, 0, 0, 2 * Math.PI);
  else if (name === 'star') { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } ctx.closePath(); }
  else if (name === 'scalloped') { const n = 12; for (let k = 0; k <= 720; k++) { const a = k / 720 * 2 * Math.PI, rr = r * (0.88 + 0.12 * Math.abs(Math.cos(a * n / 2))); ctx.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } ctx.closePath(); }
  else if (name === 'tree') {
    const t = [[0, -1], [0.38, -0.45], [0.18, -0.45], [0.6, 0.15], [0.3, 0.15], [0.8, 0.7], [0.12, 0.7], [0.12, 1], [-0.12, 1], [-0.12, 0.7], [-0.8, 0.7], [-0.3, 0.15], [-0.6, 0.15], [-0.18, -0.45], [-0.38, -0.45]];
    for (const [px, py] of t) ctx.lineTo(cx + px * r, cy + py * r * 0.95); ctx.closePath();
  } else { // heart
    for (let k = 0; k <= 720; k++) { const t = k / 720 * 2 * Math.PI; const px = 16 * Math.sin(t) ** 3, py = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); ctx.lineTo(cx + px / 17 * r, cy - py / 17 * r + r * 0.08); }
    ctx.closePath();
  }
  ctx.fill();
}

// ---------- panel ----------
const CSS = `.ck .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(10rem,1fr));gap:.6rem .9rem}
.ck label{display:flex;flex-direction:column;gap:.2rem;font-size:.88rem}
.ck input,.ck select{font:inherit;padding:.4rem .5rem;border-radius:8px;border:1px solid var(--line);background:#fff;color:var(--ink);min-width:0}
.ck .check{flex-direction:row;align-items:center;gap:.4rem}.ck .check input{width:auto}
.ck .note{color:var(--muted);font-size:.85rem;margin:.4rem 0 0}.ck .warn{color:var(--err);font-size:.88rem;margin:.4rem 0 0}`;

export function init({ el, THREE, onChange }) {
  if (!document.getElementById('ck-css')) { const s = document.createElement('style'); s.id = 'ck-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="ck"><div class="grid">
    <label>Shape <select id="ckShape">${SHAPES.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}<option value="picture">My own picture…</option></select></label>
    <label id="ckFileWrap" hidden>Picture (PNG, JPG, SVG) <input id="ckFile" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"></label>
    <label>Cookie size, longest side (mm) <input id="ckSize" type="number" min="20" max="250" step="1" value="70"></label>
    <label>Cutting height (mm) <input id="ckHeight" type="number" min="5" max="40" step="0.5" value="15"></label>
    <label>Wall thickness (mm) <input id="ckWall" type="number" min="0.6" max="3" step="0.1" value="1.2"></label>
    <label>Flange width (mm, 0 = none) <input id="ckFlange" type="number" min="0" max="12" step="0.5" value="4"></label>
    <label>Flange thickness (mm) <input id="ckFlangeT" type="number" min="0.6" max="5" step="0.1" value="1.6"></label>
    <label class="check" id="ckInvWrap" hidden><input type="checkbox" id="ckInvert"> Light shape on a dark background</label>
    <label class="check" id="ckHolesWrap" hidden><input type="checkbox" id="ckHoles" checked> Outer outline only (ignore holes)</label>
    </div><p class="note" id="ckNote"></p></div>`;
  const $ = (id) => document.getElementById(id);
  let picture = null; // ImageBitmap or HTMLImageElement
  const num = (id, lo, hi, d) => { const v = Number($(id).value); return $(id).value !== '' && v >= lo && v <= hi ? v : d; };
  const ui = () => { const pic = $('ckShape').value === 'picture'; $('ckFileWrap').hidden = !pic; $('ckInvWrap').hidden = !pic; $('ckHolesWrap').hidden = !pic; };
  el.addEventListener('input', (e) => { if (e.target.id === 'ckFile') return; ui(); onChange(); });
  el.addEventListener('change', (e) => { if (e.target.id === 'ckShape') { ui(); onChange(); } });
  $('ckFile').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      if (/svg/.test(f.type) || /\.svg$/i.test(f.name)) { const img = new Image(); img.src = URL.createObjectURL(f); await img.decode(); picture = img; }
      else picture = await createImageBitmap(f);
      onChange();
    } catch (err) { console.warn(err); $('ckNote').textContent = 'Could not read that picture. Try a PNG or JPG with a dark shape on a light background.'; }
  });

  function shapeMaskFrom(src, cols) {
    // draw the source at a working size, threshold it, crop to the shape
    const W = 900, iw = src.naturalWidth || src.width || W, ih = src.naturalHeight || src.height || W;
    const k = Math.min(W / iw, W / ih, 4), w0 = Math.max(2, Math.round(iw * k)), h0 = Math.max(2, Math.round(ih * k));
    const c = document.createElement('canvas'); c.width = w0; c.height = h0; const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w0, h0); ctx.drawImage(src, 0, 0, w0, h0);
    return ctx.getImageData(0, 0, w0, h0);
  }

  async function makeMask() {
    const relief = await import('/relief.js');
    let img;
    if ($('ckShape').value === 'picture') {
      if (!picture) throw new Error('Choose a picture with a clear, dark shape on a light background (or a PNG with a transparent background).');
      img = shapeMaskFrom(picture);
    } else { const c = document.createElement('canvas'); c.width = c.height = 600; const ctx = c.getContext('2d', { willReadFrequently: true }); drawShape(ctx, $('ckShape').value, 600, 600); img = ctx.getImageData(0, 0, 600, 600); }
    const { mask } = relief.shapeMask(img.data, { invert: $('ckShape').value === 'picture' && $('ckInvert').checked });
    let m = mask; const W = img.width, Hh = img.height;
    if ($('ckShape').value !== 'picture' || $('ckHoles').checked) m = fillHoles(m, W, Hh);
    let x0 = W, x1 = -1, y0 = Hh, y1 = -1;
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) if (m[y * W + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) throw new Error('No shape found in the picture. Use a dark shape on a light background, or tick "Light shape on a dark background".');
    return { m, W, Hh, x0, x1, y0, y1 };
  }

  return {
    async build() {
      const size = num('ckSize', 20, 250, 70), height = num('ckHeight', 5, 40, 15), wall = num('ckWall', 0.6, 3, 1.2), flangeW = num('ckFlange', 0, 12, 4), flangeT = Math.min(num('ckFlangeT', 0.6, 5, 1.6), height);
      const { m, W, Hh, x0, x1, y0, y1 } = await makeMask();
      // resample the cropped shape to the working grid: ~0.25 mm cells, at most 520 cells on the long side
      const sw = x1 - x0 + 1, sh = y1 - y0 + 1, long = Math.max(sw, sh);
      const cells = Math.min(520, Math.max(120, Math.round(size / 0.25)));
      const cell = size / cells; const pad = Math.ceil((wall + flangeW) / cell) + 2;
      const gw = Math.round(sw / long * cells) + 2 * pad, gh = Math.round(sh / long * cells) + 2 * pad;
      const g = new Uint8Array(gw * gh);
      for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
        const sx = Math.floor(x0 + (x - pad + 0.5) * long / cells), sy = Math.floor(y0 + (y - pad + 0.5) * long / cells);
        if (sx >= x0 && sx <= x1 && sy >= y0 && sy <= y1 && m[sy * W + sx]) g[y * gw + x] = 1;
      }
      const hgt = cutterHeights(g, gw, gh, { cell, wall, height, flangeW, flangeT });
      const r = columns(hgt, gw, gh, cell);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(r.positions, 3)); geo.setIndex(new THREE.BufferAttribute(r.indices, 1));
      geo.translate(-gw * cell / 2, -gh * cell / 2, 0);
      const flat = geo.toNonIndexed(); flat.computeVertexNormals();
      const mesh = new THREE.Mesh(flat, new THREE.MeshStandardMaterial({ color: 0xe0a458, roughness: 0.7, side: THREE.DoubleSide }));
      mesh.name = 'cookie-cutter';
      const inner = [Math.round(sw / long * size * 10) / 10, Math.round(sh / long * size * 10) / 10];
      const outer = inner.map((v) => (v + 2 * (wall + flangeW)).toFixed(1));
      $('ckNote').textContent = `Cookie ${inner[0]} × ${inner[1]} mm · cutter about ${outer[0]} × ${outer[1]} mm with the flange, ${height} mm tall. Print it flange-down; no supports needed.`
        + (wall < 1 ? ' A wall under 1 mm can be fragile; 1.2 mm suits a 0.4 mm nozzle.' : '');
      return mesh;
    },
    fileName: () => 'cookie-cutter-' + ($('ckShape').value === 'picture' ? 'custom' : $('ckShape').value),
  };
}
