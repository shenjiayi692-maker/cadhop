// STL dimensions panel (addon "measure" on /stl-dimensions/): size in mm and inches, volume, surface area,
// closed-mesh check, filament weight by material, and whether the model fits common 3D printers.
// The pure helpers at the top are exported for scripts/test-measure.mjs; the panel UI is init().
// Volume, area and the edge check reuse meshStats() from cost.js (the 3D print cost calculator).
// Everything runs in the browser; nothing is sent anywhere except the anonymous track('measure_edit', ...) count.

// ---------- pure helpers ----------
// Build volumes (width × depth × height, mm) as published by the makers (checked 2026-12-20:
// Bambu Lab wiki "print volume limitations", Prusa FAQ, Creality, Elegoo and Anycubic product pages).
export const PRINTERS = [
  ['Bambu Lab A1 mini', 180, 180, 180],
  ['Prusa MINI+', 180, 180, 180],
  ['Creality Ender-3 V3 SE', 220, 220, 250],
  ['Elegoo Neptune 4 Pro', 225, 225, 265],
  ['Prusa MK4S', 250, 210, 220],
  ['Prusa CORE One', 250, 220, 270],
  ['Anycubic Kobra 3', 250, 250, 260],
  ['Bambu Lab A1 / P1S / X1', 256, 256, 256],
  ['Creality K1 Max', 300, 300, 300],
  ['Prusa CORE One L', 300, 300, 330],
];

// Does a box (size in mm, [x, y, z] as the file stands) fit a build volume [w, d, h]?
// 'asis'   = fits standing as it is (x ≤ w, y ≤ d, z ≤ h, or x/y swapped: turning it on the plate is free);
// 'rotate' = fits only when laid on another side (some 90° turn of the axes);
// 'no'     = does not fit in any of the 6 axis orders. over = how much the best order is too big, in mm per axis.
// Only 90° turns are tried; a long part can sometimes still fit diagonally, which this check does not count.
export function fit(size, bed) {
  const [x, y, z] = size.map((v) => Math.max(0, v || 0));
  const [w, d, h] = bed;
  const ok = (a, b, c) => a <= w + 1e-9 && b <= d + 1e-9 && c <= h + 1e-9;
  if (ok(x, y, z) || ok(y, x, z)) return { result: 'asis', over: [0, 0, 0] };
  const orders = [[x, y, z], [y, x, z], [x, z, y], [z, x, y], [y, z, x], [z, y, x]];
  if (orders.some((o) => ok(...o))) return { result: 'rotate', over: [0, 0, 0] };
  let best = null, bestSum = Infinity;
  for (const o of orders) {
    const over = [Math.max(0, o[0] - w), Math.max(0, o[1] - d), Math.max(0, o[2] - h)];
    const s = over[0] + over[1] + over[2];
    if (s < bestSum) { bestSum = s; best = over; }
  }
  return { result: 'no', over: best };
}

// Largest uniform scale (≤ 1) at which the model fits a build volume, trying the 6 axis orders.
export function maxScale(size, bed) {
  const [x, y, z] = size.map((v) => Math.max(1e-12, v || 0));
  const orders = [[x, y, z], [y, x, z], [x, z, y], [z, x, y], [y, z, x], [z, y, x]];
  let best = 0;
  for (const o of orders) best = Math.max(best, Math.min(bed[0] / o[0], bed[1] / o[1], bed[2] / o[2]));
  return Math.min(1, best);
}

// Length of 1.75 mm (or other) filament for a plastic volume. cm³ → metres.
export function filamentMetres(cm3, diameterMm = 1.75) {
  const r = diameterMm / 20; // cm
  return Math.max(0, cm3 || 0) / (Math.PI * r * r) / 100;
}

// ---------- panel ----------
const CSS = `
.measure{border:1px solid var(--line);border-radius:12px;padding:1rem;background:#fff}
.measure h2{font-size:1.1rem;margin:0 0 .6rem}
.measure h3{font-size:.95rem;margin:1rem 0 .4rem}
.measure .big{display:grid;grid-template-columns:repeat(auto-fill,minmax(10rem,1fr));gap:.5rem .9rem;margin:0 0 .4rem}
.measure .big div{background:var(--bg);border-radius:10px;padding:.55rem .7rem}
.measure .big span{display:block;font-size:.8rem;color:var(--muted)}
.measure .big b{font-size:1.05rem;font-variant-numeric:tabular-nums}
.measure .note{color:var(--muted);font-size:.85rem;margin:.3rem 0 0}
.measure .warn{color:var(--err);font-size:.88rem;margin:.4rem 0 0}
.measure .okline{color:var(--ok);font-size:.88rem;margin:.4rem 0 0}
.measure label{display:inline-flex;flex-direction:column;gap:.2rem;font-size:.85rem;color:var(--muted);margin:0 .8rem .4rem 0}
.measure select,.measure input{font:inherit;padding:.4rem .5rem;border-radius:8px;border:1px solid var(--line);background:#fff;color:var(--ink);min-width:6rem}
.measure table{border-collapse:collapse;width:100%;max-width:36rem;margin-top:.3rem;font-size:.92rem}
.measure th,.measure td{padding:.3rem .4rem .3rem 0;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
.measure td.n{font-variant-numeric:tabular-nums;white-space:nowrap}
.measure .y{color:var(--ok);font-weight:600}.measure .r{color:var(--accent);font-weight:600}.measure .x{color:var(--err);font-weight:600}
.measure a{color:var(--accent)}
`;

export function init({ el, track }) {
  if (!document.getElementById('measure-css')) { const s = document.createElement('style'); s.id = 'measure-css'; s.textContent = CSS; document.head.appendChild(s); }
  const COST = import(`./cost.js${new URL(import.meta.url).search}`); // same ?v= as this file (cache busting)
  el.innerHTML = `<div class="measure" id="mPanel"><h2>Measurements</h2><div id="mOut"><p class="note">Open a file to see its measurements.</p></div>
    <h3>Filament weight</h3>
    <label>Material <select id="mMat"></select></label>
    <label>Infill % <input id="mInfill" type="number" min="0" max="100" step="5" value="15"></label>
    <div id="mWeight"></div>
    <h3>Does it fit my printer?</h3>
    <div id="mFit"></div></div>`;
  const $ = (id) => document.getElementById(id);
  let geo = null, counted = false; // geo: { volume, area, open, size:[x,y,z] } in file units, ext

  const num = (n, d = 1) => n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
  const mm = (n) => num(n, n < 100 ? 2 : 1);
  const inch = (n) => num(n / 25.4, 2);
  // the page's Scale menu: 'auto' or a factor (inches → mm = 25.4 …); 'auto' = millimetres, glTF = metres
  const scaleK = () => {
    const s = $('scale'); const v = s ? s.value : 'auto';
    if (v !== 'auto') return Number(v) || 1;
    return geo && ['glb', 'gltf'].includes(geo.ext) ? 1000 : 1;
  };
  const edited = () => { if (!counted) { counted = true; try { track('measure_edit', geo ? 'file' : 'none'); } catch (_) {} } };

  COST.then(({ MATERIALS }) => {
    $('mMat').innerHTML = MATERIALS.filter((m) => m[2]).map((m) => `<option value="${m[2]}">${m[1]} (${m[2]} g/cm³)</option>`).join('');
    render();
  }).catch((e) => console.error(e));

  async function render() {
    if (!geo) return;
    const { estimateGrams } = await COST;
    const k = scaleK();
    const size = geo.size.map((v) => v * k);
    const vol = Math.abs(geo.volume) * k ** 3 / 1000; // cm³
    const area = geo.area * k ** 2 / 100; // cm²
    const closed = geo.open === 0;
    $('mOut').innerHTML = `<div class="big">
      <div><span>Width × depth × height (mm)</span><b id="mSize" data-x="${size[0]}" data-y="${size[1]}" data-z="${size[2]}">${mm(size[0])} × ${mm(size[1])} × ${mm(size[2])}</b></div>
      <div><span>In inches</span><b>${inch(size[0])} × ${inch(size[1])} × ${inch(size[2])} in</b></div>
      <div><span>Volume</span><b id="mVol" data-v="${vol}">${num(vol, vol < 10 ? 2 : 1)} cm³</b><span>${num(vol / 16.387064, 2)} in³</span></div>
      <div><span>Surface area</span><b id="mArea" data-v="${area}">${num(area)} cm²</b><span>${num(area / 6.4516, 1)} in²</span></div></div>`
      + (geo.open < 0 ? '<p class="note">Very large mesh: the closed-mesh check was skipped, so the volume could be off if the mesh has holes.</p>'
        : closed ? '<p class="okline" id="mClosed">The mesh is closed (watertight), so the volume is exact for this mesh.</p>'
          : `<p class="warn" id="mOpen">The mesh is not closed: ${geo.open.toLocaleString('en-US')} edges have no matching neighbour (holes or flipped faces). The volume and weight below are only rough. Repair the mesh, or use your slicer's numbers.</p>`)
      + `<p class="note">STL files have no units; sizes are read as millimetres${k !== 1 ? ` × ${k} (Scale menu)` : ''}. If they look 25.4 times too small, set Scale to inches → mm above.</p>`;
    // weight: solid and with walls + infill (same estimate as the cost calculator)
    const density = Number($('mMat').value) || 1.24;
    const infill = Math.min(100, Math.max(0, Number($('mInfill').value) || 0));
    const solidG = vol * density;
    const est = estimateGrams({ volumeCm3: vol, areaCm2: area, density, infill, shellMm: 1.2 });
    $('mWeight').innerHTML = `<div class="big">
      <div><span>Printed at ${infill}% infill (1.2 mm walls)</span><b id="mGrams" data-v="${est.grams}">${num(est.grams)} g</b><span>≈ ${num(filamentMetres(est.plasticCm3), 2)} m of 1.75 mm filament</span></div>
      <div><span>Solid (100%)</span><b id="mSolid" data-v="${solidG}">${num(solidG)} g</b><span>≈ ${num(filamentMetres(vol), 2)} m of 1.75 mm filament</span></div></div>
      <p class="note">An estimate from the shape. Your slicer's weight is the exact number. For the cost of a print, open the file in the <a href="/3d-print-cost-calculator/">3D print cost calculator</a>.</p>`;
    // printer fit
    const rows = PRINTERS.map(([name, w, d, h]) => {
      const f = fit(size, [w, d, h]);
      let cell;
      if (f.result === 'asis') cell = '<span class="y">Fits</span>';
      else if (f.result === 'rotate') cell = '<span class="r">Fits on its side</span>';
      else {
        const s = maxScale(size, [w, d, h]);
        cell = `<span class="x">Too big</span> by ${f.over.filter((v) => v > 0).map((v) => num(v, 0) + ' mm').join(' / ')} · fits at ${num(Math.floor(s * 1000) / 10, 1)}% scale`;
      }
      return `<tr data-fit="${f.result}"><td>${name}</td><td class="n">${w} × ${d} × ${h}</td><td>${cell}</td></tr>`;
    }).join('');
    $('mFit').innerHTML = `<table><thead><tr><th>Printer</th><th>Build volume (mm)</th><th>Result</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="note">"Fits on its side" means the model has to be turned 90° (laid on another face) to fit, which can change where supports are needed. Only 90° turns are checked, and a slicer may keep a few millimetres free near the edges. Other printer? Compare its build volume with the size above.</p>`;
  }

  el.addEventListener('input', (ev) => { if (ev.target && (ev.target.id === 'mMat' || ev.target.id === 'mInfill')) { edited(); render(); } });
  // the Scale menu is created with the export controls on the first file, after this panel: listen once it exists
  let scaleHooked = false;
  const hookScale = () => { const sc = $('scale'); if (sc && !scaleHooked) { scaleHooked = true; sc.addEventListener('change', () => render()); } };

  return {
    update(model, src) { measureModel(model, src).catch((e) => console.error(e)); },
  };

  async function measureModel(model, src) {
      const { meshStats } = await COST;
      model.updateMatrixWorld(true);
      const inv = model.parent ? model.parent.matrixWorld.clone().invert() : null;
      const meshes = []; model.traverse((m) => { if (m.isMesh && m.geometry && m.geometry.attributes.position) meshes.push(m); });
      let total = 0; for (const m of meshes) { const g = m.geometry; total += (g.index ? g.index.count : g.attributes.position.count) / 3; }
      const check = total <= 2e6; // edge check is skipped on huge meshes (speed)
      let volume = 0, area = 0, open = 0;
      const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
      for (const m of meshes) {
        const g = m.geometry; const mat = inv ? inv.clone().multiply(m.matrixWorld) : m.matrixWorld;
        const s = meshStats(g.attributes.position.array, g.index ? g.index.array : null, mat.elements, check);
        volume += s.volume; area += s.area; open = check ? open + s.open : -1;
        const p = g.attributes.position.array, e = mat.elements;
        for (let i = 0; i + 2 < p.length; i += 3) {
          const x = p[i], y = p[i + 1], z = p[i + 2];
          const w = [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]];
          for (let a = 0; a < 3; a++) { if (w[a] < min[a]) min[a] = w[a]; if (w[a] > max[a]) max[a] = w[a]; }
        }
      }
      const size = min.map((v, a) => (Number.isFinite(v) ? max[a] - v : 0));
      geo = { volume, area, open, size, ext: src.ext };
      hookScale();
      render();
  }
}
