// 3D print cost calculator panel (addon "cost" on /3d-print-cost-calculator/).
// The pure maths at the top is exported for scripts/test-cost.mjs; the panel UI is init().
// Everything runs in the browser; nothing is sent anywhere except the anonymous track('cost_edit', ...) count.

// ---------- pure maths ----------
export const MATERIALS = [
  ['pla', 'PLA', 1.24], ['petg', 'PETG', 1.27], ['abs', 'ABS', 1.04], ['asa', 'ASA', 1.07],
  ['tpu', 'TPU', 1.21], ['nylon', 'Nylon', 1.14], ['custom', 'Custom', null],
];

// Grams per hour used only for the clearly labelled print-time guess when the user has not typed the slicer's time.
// (Typical 0.4 mm nozzle at normal speed: roughly 10-15 g/h on older printers, more on fast ones.)
export const GUESS_GRAMS_PER_HOUR = 12;

// Volume (signed, file units³), surface area (file units²), triangle count and an edge check of one triangle mesh.
// pos: flat xyz array; index: triangle vertex indices or null (non-indexed); m: 4×4 column-major matrix (16 numbers) or null.
// open = number of directed edges a→b without a matching b→a (0 = closed and consistently oriented).
// The edge check is skipped (open = -1) when checkEdges is false.
export function meshStats(pos, index, m = null, checkEdges = true) {
  const nv = pos.length / 3;
  const n = index ? index.length : nv;
  // world positions (doubles), relative to the first vertex to keep precision for models far from the origin
  const w = new Float64Array(nv * 3);
  for (let i = 0; i < nv; i++) {
    const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    if (m) {
      w[i * 3] = m[0] * x + m[4] * y + m[8] * z + m[12];
      w[i * 3 + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
      w[i * 3 + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    } else { w[i * 3] = x; w[i * 3 + 1] = y; w[i * 3 + 2] = z; }
  }
  const ox = w[0] || 0, oy = w[1] || 0, oz = w[2] || 0;
  let vol = 0, area = 0;
  for (let t = 0; t + 2 < n; t += 3) {
    const a = (index ? index[t] : t) * 3, b = (index ? index[t + 1] : t + 1) * 3, c = (index ? index[t + 2] : t + 2) * 3;
    const ax = w[a] - ox, ay = w[a + 1] - oy, az = w[a + 2] - oz;
    const bx = w[b] - ox, by = w[b + 1] - oy, bz = w[b + 2] - oz;
    const cx = w[c] - ox, cy = w[c + 1] - oy, cz = w[c + 2] - oz;
    vol += ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx);
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    area += Math.sqrt(nx * nx + ny * ny + nz * nz);
  }
  return { volume: vol / 6, area: area / 2, triangles: Math.floor(n / 3), open: checkEdges ? openEdges(pos, index) : -1 };
}

// Number of directed edges without an opposite partner. Vertices are merged by exact position (local coordinates),
// so split normals / non-indexed STL triangles still pair up.
export function openEdges(pos, index) {
  const nv = pos.length / 3;
  const id = new Int32Array(nv); const seen = new Map(); let next = 0;
  for (let i = 0; i < nv; i++) {
    const k = pos[i * 3] + ',' + pos[i * 3 + 1] + ',' + pos[i * 3 + 2];
    let v = seen.get(k); if (v === undefined) { v = next++; seen.set(k, v); }
    id[i] = v;
  }
  const n = index ? index.length : nv; const N = next + 1;
  const edges = new Map();
  for (let t = 0; t + 2 < n; t += 3) {
    for (let e = 0; e < 3; e++) {
      const a = id[index ? index[t + e] : t + e], b = id[index ? index[t + (e + 1) % 3] : t + (e + 1) % 3];
      if (a === b) continue; // degenerate edge
      const k = a * N + b; edges.set(k, (edges.get(k) || 0) + 1);
    }
  }
  let open = 0;
  for (const [k, c] of edges) { const a = Math.floor(k / N), b = k % N; const r = edges.get(b * N + a) || 0; if (r !== c) open += Math.max(0, c - r); }
  return open;
}

// Model units → millimetres. 'auto': glTF/GLB are metres, everything else (STL, 3MF, OBJ, STEP) millimetres.
export function unitToMm(ext, unit = 'auto') {
  if (unit === 'auto') return ['glb', 'gltf'].includes(ext) ? 1000 : 1;
  return { mm: 1, cm: 10, m: 1000, in: 25.4 }[unit] || 1;
}

// Filament estimate: solid walls/top/bottom (surface area × wall thickness, at most the whole volume)
// plus infill % of the rest. volumeCm3, areaCm2 in cm³ / cm², shellMm in mm, density in g/cm³, infill in %.
export function estimateGrams({ volumeCm3, areaCm2, density, infill = 15, shellMm = 1.2 }) {
  const v = Math.max(0, volumeCm3 || 0);
  const shell = Math.min(v, Math.max(0, areaCm2 || 0) * Math.max(0, shellMm || 0) / 10);
  const fill = Math.min(100, Math.max(0, infill || 0)) / 100;
  const cm3 = shell + fill * (v - shell);
  return { grams: Math.max(0, density || 0) * cm3, shellCm3: shell, plasticCm3: cm3 };
}

export function guessHours(grams) { return Math.max(0, grams || 0) / GUESS_GRAMS_PER_HOUR; }

// Cost breakdown. All money in the user's currency; hours as decimal hours.
export function costs({ grams = 0, pricePerKg = 0, hours = 0, watts = 0, kwhPrice = 0, wearPerHour = 0, failPct = 0, labourRate = 0, labourHours = 0, markupPct = 0, profitFixed = 0 }) {
  const pos = (x) => (Number.isFinite(x) && x > 0 ? x : 0);
  const material = pos(grams) / 1000 * pos(pricePerKg);
  const electricity = pos(hours) * pos(watts) / 1000 * pos(kwhPrice);
  const wear = pos(hours) * pos(wearPerHour);
  const failure = (material + electricity + wear) * pos(failPct) / 100;
  const cost = material + electricity + wear + failure;
  const labour = pos(labourRate) * pos(labourHours);
  // profit: a percentage of (cost + your work), or a fixed amount per print
  const profit = (cost + labour) * pos(markupPct) / 100 + pos(profitFixed);
  const price = cost + labour + profit;
  return { material, electricity, wear, failure, cost, labour, profit, price };
}

// ---------- panel ----------
const KEY = 'cadhop-cost-v1';
const DEFAULTS = { mat: 'pla', density: 1.24, ppk: 20, cur: '$', infill: 15, shell: 1.2, unit: 'auto', watts: 120, kwh: 0.15, wear: 0, fail: 10, lrate: 0, lmin: 0, profitOn: false, ptype: 'pct', markup: 30, pfixed: 5 };
const SAVED = ['mat', 'density', 'ppk', 'cur', 'infill', 'shell', 'unit', 'watts', 'kwh', 'wear', 'fail', 'lrate', 'lmin', 'profitOn', 'ptype', 'markup', 'pfixed'];

const CSS = `
.cost{border:1px solid var(--line);border-radius:12px;padding:1rem;background:#fff}
.cost h2{font-size:1.1rem;margin:0 0 .6rem}
.cost h3{font-size:.95rem;margin:1rem 0 .4rem;color:var(--ink)}
.cost .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(9rem,1fr));gap:.6rem .9rem}
.cost label{display:flex;flex-direction:column;gap:.2rem;font-size:.85rem;color:var(--muted);min-width:0}
.cost input,.cost select{font:inherit;padding:.45rem .5rem;border-radius:8px;border:1px solid var(--line);background:#fff;width:100%;min-width:0;color:var(--ink)}
.cost .two{display:flex;gap:.4rem}.cost .two input{flex:1}
.cost .model{background:var(--bg);border-radius:10px;padding:.7rem .8rem;margin:.2rem 0 .4rem;font-size:.95rem}
.cost .model b,.cost td{font-variant-numeric:tabular-nums}
.cost .note{color:var(--muted);font-size:.85rem;margin:.3rem 0 0}
.cost .warn{color:var(--err);font-size:.88rem;margin:.4rem 0 0}
.cost .link{background:none;border:0;color:var(--accent);padding:0;font-weight:400;font-size:.85rem;text-decoration:underline;cursor:pointer}
.cost table{border-collapse:collapse;width:100%;max-width:28rem;margin-top:.3rem}
.cost td{padding:.3rem 0;border-bottom:1px solid var(--line)}.cost td:last-child{text-align:right}
.cost tr.total td{font-weight:700;border-bottom:2px solid var(--ink)}
.cost .check{flex-direction:row;align-items:center;gap:.5rem;font-size:.95rem;color:var(--ink);margin:.2rem 0 .5rem}.cost .check input{width:auto}
.cost .price{margin:.8rem 0 0;font-size:1.15rem}.cost .price b{font-size:1.5rem;color:var(--ok)}
`;

export function init({ el, track }) {
  if (!document.getElementById('cost-css')) { const s = document.createElement('style'); s.id = 'cost-css'; s.textContent = CSS; document.head.appendChild(s); }
  let st = { ...DEFAULTS };
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k of SAVED) if (k in s) st[k] = s[k]; } catch (_) {}

  const num = (id, label, attrs = '') => `<label>${label}<input id="${id}" type="number" inputmode="decimal" min="0" ${attrs}></label>`;
  el.innerHTML = `<div class="cost">
  <h2>3D print cost</h2>
  <div id="cModel" class="model">No model yet: drop a file above to estimate the filament, or type the grams from your slicer below.</div>
  <h3>Filament</h3>
  <div class="grid">
    <label>Material<select id="cMat">${MATERIALS.map(([k, n, d]) => `<option value="${k}">${n}${d ? ` (${d} g/cm³)` : ''}</option>`).join('')}</select></label>
    ${num('cDensity', 'Density (g/cm³)', 'step="0.01"')}
    ${num('cPpk', 'Price per kg', 'step="0.5"')}
    <label>Currency<select id="cCur"><option>$</option><option>€</option><option>£</option></select></label>
    ${num('cInfill', 'Infill (%)', 'max="100" step="5"')}
    ${num('cShell', 'Wall thickness (mm)', 'step="0.1"')}
    <label>Model units<select id="cUnit"><option value="auto">Automatic</option><option value="mm">millimetres</option><option value="cm">centimetres</option><option value="m">metres</option><option value="in">inches</option></select></label>
    <label>Filament used (g)<input id="cGrams" type="number" inputmode="decimal" min="0" step="0.1" placeholder="e.g. 45"></label>
  </div>
  <p id="cGramsNote" class="note">Type the weight your slicer shows, or drop a model to estimate it.</p>
  <h3>Printing</h3>
  <div class="grid">
    <label>Print time (from slicer)<span class="two"><input id="cHours" type="number" inputmode="numeric" min="0" step="1" placeholder="h" aria-label="hours"><input id="cMins" type="number" inputmode="numeric" min="0" max="59" step="1" placeholder="min" aria-label="minutes"></span></label>
    ${num('cWatts', 'Printer power (W)', 'step="10"')}
    ${num('cKwh', 'Electricity per kWh', 'step="0.01"')}
    ${num('cWear', 'Machine wear per hour', 'step="0.05"')}
    ${num('cFail', 'Failed prints (%)', 'max="100" step="1"')}
  </div>
  <p id="cTimeNote" class="note"></p>
  <h3>Selling (optional)</h3>
  <div class="grid">
    ${num('cLrate', 'Your work, per hour', 'step="1"')}
    ${num('cLmin', 'Your work time (min)', 'step="5"')}
  </div>
  <label class="check"><input id="cProfitOn" type="checkbox"> Add a profit to the price</label>
  <div id="cProfitBox" class="grid" hidden>
    <label>Profit as<select id="cPtype"><option value="pct">% of cost</option><option value="fixed">fixed amount</option></select></label>
    <span id="cPctWrap">${num('cMarkup', 'Profit (%)', 'step="5"')}</span>
    <span id="cFixWrap" hidden>${num('cPfixed', 'Profit per print', 'step="0.5"')}</span>
  </div>
  <h3>Cost breakdown</h3>
  <table id="cTable"><tbody>
    <tr><td>Filament</td><td id="cMaterial"></td></tr>
    <tr><td>Electricity</td><td id="cElec"></td></tr>
    <tr><td>Machine wear</td><td id="cWearOut"></td></tr>
    <tr><td>Failed-print allowance</td><td id="cFailOut"></td></tr>
    <tr class="total"><td>Cost to print</td><td id="cTotal"></td></tr>
    <tr><td>Your work</td><td id="cLabour"></td></tr>
    <tr id="cProfitRow" hidden><td>Profit</td><td id="cProfit"></td></tr>
  </tbody></table>
  <p class="price"><span id="cPriceLabel">Price to charge</span>: <b id="cPrice"></b></p>
</div>`;
  const $ = (id) => el.querySelector('#' + id);
  const map = { mat: 'cMat', density: 'cDensity', ppk: 'cPpk', cur: 'cCur', infill: 'cInfill', shell: 'cShell', unit: 'cUnit', watts: 'cWatts', kwh: 'cKwh', wear: 'cWear', fail: 'cFail', lrate: 'cLrate', lmin: 'cLmin', ptype: 'cPtype', markup: 'cMarkup', pfixed: 'cPfixed' };
  for (const k in map) $(map[k]).value = st[k];
  $('cProfitOn').checked = !!st.profitOn;
  const profitUi = () => {
    $('cProfitBox').hidden = !st.profitOn;
    $('cPctWrap').hidden = st.ptype === 'fixed'; $('cFixWrap').hidden = st.ptype !== 'fixed';
    $('cProfitRow').hidden = !st.profitOn;
    $('cPriceLabel').textContent = st.profitOn ? 'Price to charge' : 'Price to charge (no profit added)';
  };
  profitUi();
  if (!$('cMat').value) $('cMat').value = 'custom';

  let geo = null; // { volume mm³, area mm², ext, open, triangles } of the current model in file units
  let gramsManual = false, estimate = null, counted = false;
  const val = (id) => { const v = Number(String($(id).value).replace(',', '.')); return Number.isFinite(v) ? v : 0; };
  const fmtN = (n, d = 1) => n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
  const money = (n) => { const s = n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); return st.cur + s; };

  function modelLine() {
    if (!geo) return;
    const k = unitToMm(geo.ext, st.unit);
    const volumeCm3 = Math.abs(geo.volume) * k ** 3 / 1000, areaCm2 = geo.area * k ** 2 / 100;
    estimate = estimateGrams({ volumeCm3, areaCm2, density: val('cDensity'), infill: val('cInfill'), shellMm: val('cShell') });
    if (!gramsManual) $('cGrams').value = estimate.grams >= 100 ? estimate.grams.toFixed(0) : estimate.grams.toFixed(1);
    const warn = geo.open > 0 ? '<p class="warn">This mesh is not closed (it has holes or flipped faces), so the volume and weight may be wrong. Use the slicer\'s weight.</p>' : '';
    const auto = st.unit === 'auto' ? ` (read as ${unitToMm(geo.ext, 'auto') === 1000 ? 'metres, as in glTF' : 'millimetres'})` : '';
    $('cModel').innerHTML = `Model volume: <b id="cVol" data-v="${volumeCm3}">${fmtN(volumeCm3, volumeCm3 < 10 ? 2 : 1)} cm³</b> · surface <b>${fmtN(areaCm2)} cm²</b>${auto}<br>`
      + `Estimated filament: <b id="cEst" data-v="${estimate.grams}">${fmtN(estimate.grams)} g</b> (${val('cInfill')}% infill, ${val('cShell')} mm walls)`
      + `<p class="note">An estimate from the shape. Your slicer's weight is the exact number; type it in "Filament used" if you have it.</p>${warn}`;
    $('cGramsNote').innerHTML = gramsManual
      ? 'Using the weight you typed. <button type="button" class="link" id="cUseEst">Use the estimate instead</button>'
      : 'Filled in from the model estimate. Type your slicer\'s weight to replace it.';
    const b = $('cUseEst'); if (b) b.addEventListener('click', () => { gramsManual = false; edited(); calc(); });
  }

  function calc() {
    modelLine();
    const grams = val('cGrams');
    const typedTime = $('cHours').value !== '' || $('cMins').value !== '';
    let hours = val('cHours') + val('cMins') / 60;
    if (!typedTime && grams > 0) {
      hours = guessHours(grams);
      $('cTimeNote').textContent = `No print time entered, so a rough guess is used: about ${fmtN(hours)} h (${GUESS_GRAMS_PER_HOUR} g of filament per hour). Enter the time your slicer shows for a real number.`;
    } else $('cTimeNote').textContent = '';
    const r = costs({ grams, pricePerKg: val('cPpk'), hours, watts: val('cWatts'), kwhPrice: val('cKwh'), wearPerHour: val('cWear'), failPct: val('cFail'), labourRate: val('cLrate'), labourHours: val('cLmin') / 60,
      markupPct: st.profitOn && st.ptype !== 'fixed' ? val('cMarkup') : 0, profitFixed: st.profitOn && st.ptype === 'fixed' ? val('cPfixed') : 0 });
    const out = { cMaterial: r.material, cElec: r.electricity, cWearOut: r.wear, cFailOut: r.failure, cTotal: r.cost, cLabour: r.labour, cProfit: r.profit, cPrice: r.price };
    for (const id in out) { $(id).textContent = money(out[id]); $(id).dataset.v = out[id]; }
  }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (_) {} }
  function edited() { if (!counted) { counted = true; try { track('cost_edit', geo ? 'file' : 'manual'); } catch (_) {} } }

  el.addEventListener('input', (ev) => {
    const t = ev.target; if (!t || !t.id) return;
    edited();
    if (t.id === 'cMat') { const m = MATERIALS.find((x) => x[0] === t.value); if (m && m[2]) $('cDensity').value = m[2]; }
    if (t.id === 'cDensity') { const m = MATERIALS.find((x) => x[2] === val('cDensity')); $('cMat').value = m ? m[0] : 'custom'; }
    if (t.id === 'cGrams') gramsManual = $('cGrams').value !== '';
    for (const k in map) st[k] = $(map[k]).tagName === 'SELECT' ? $(map[k]).value : val(map[k]);
    st.profitOn = $('cProfitOn').checked;
    profitUi(); save(); calc();
  });

  calc();
  return {
    update(model, src) {
      let volume = 0, area = 0, triangles = 0, open = 0;
      try {
        model.updateMatrixWorld(true);
        // positions relative to the model root (the viewer rotates its parent; rotation does not change volume, but keep it clean)
        const inv = model.parent ? model.parent.matrixWorld.clone().invert() : null;
        const meshes = []; model.traverse((m) => { if (m.isMesh && m.geometry && m.geometry.attributes.position) meshes.push(m); });
        let total = 0; for (const m of meshes) { const g = m.geometry; total += (g.index ? g.index.count : g.attributes.position.count) / 3; }
        const check = total <= 2e6; // edge check is skipped on huge meshes (speed)
        for (const m of meshes) {
          const g = m.geometry; const mat = inv ? inv.clone().multiply(m.matrixWorld) : m.matrixWorld;
          const p = g.attributes.position;
          const pos = p.isInterleavedBufferAttribute ? Float32Array.from({ length: p.count * 3 }, (_, i) => (i % 3 === 0 ? p.getX(i / 3) : i % 3 === 1 ? p.getY((i - 1) / 3) : p.getZ((i - 2) / 3))) : p.array;
          const s = meshStats(pos, g.index ? g.index.array : null, mat.elements, check);
          // a mirrored or inside-out part gives a negative volume: count each part as positive
          volume += Math.abs(s.volume); area += s.area; triangles += s.triangles; if (s.open > 0) open += s.open;
        }
      } catch (e) { console.error(e); }
      geo = { volume, area, triangles, open, ext: (src && src.ext) || 'stl' };
      gramsManual = false;
      calc();
    },
  };
}
