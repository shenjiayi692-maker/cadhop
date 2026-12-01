// Unit test of the 3D print cost maths (src/gen/cost.js). Run: node scripts/test-cost.mjs
import { meshStats, openEdges, estimateGrams, costs, unitToMm, guessHours } from '../src/gen/cost.js';

let fails = 0;
const check = (name, got, want, tol = 1e-9) => {
  const ok = Math.abs(got - want) <= tol * Math.max(1, Math.abs(want));
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${got}${ok ? '' : ` (want ${want})`}`); if (!ok) fails++;
};
const is = (name, cond, detail = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); if (!cond) fails++; };

// closed box (indexed, outward faces)
function box(sx, sy, sz, x0 = 0, y0 = 0, z0 = 0) {
  const p = []; for (const z of [0, sz]) for (const y of [0, sy]) for (const x of [0, sx]) p.push(x0 + x, y0 + y, z0 + z);
  const i = [0, 2, 3, 0, 3, 1, 4, 5, 7, 4, 7, 6, 0, 1, 5, 0, 5, 4, 2, 6, 7, 2, 7, 3, 0, 4, 6, 0, 6, 2, 1, 3, 7, 1, 7, 5];
  return { pos: new Float32Array(p), idx: new Uint32Array(i) };
}
// non-indexed copy (like STLLoader output)
const soup = ({ pos, idx }) => { const o = new Float32Array(idx.length * 3); idx.forEach((v, k) => { o[k * 3] = pos[v * 3]; o[k * 3 + 1] = pos[v * 3 + 1]; o[k * 3 + 2] = pos[v * 3 + 2]; }); return o; };
// UV sphere
function sphere(r, seg = 128, rings = 64) {
  const p = [], i = [];
  for (let a = 0; a <= rings; a++) { const th = Math.PI * a / rings; for (let b = 0; b < seg; b++) { const ph = 2 * Math.PI * b / seg; p.push(...[r * Math.sin(th) * Math.cos(ph), r * Math.sin(th) * Math.sin(ph), r * Math.cos(th)].map((v) => (Math.abs(v) < 1e-9 ? 0 : v))); } }
  // merge poles: rows 0 and rings collapse to identical positions (fine for the volume; edges are degenerate and skipped)
  for (let a = 0; a < rings; a++) for (let b = 0; b < seg; b++) {
    const p0 = a * seg + b, p1 = a * seg + (b + 1) % seg, p2 = (a + 1) * seg + b, p3 = (a + 1) * seg + (b + 1) % seg;
    i.push(p0, p2, p3, p0, p3, p1);
  }
  return { pos: new Float64Array(p), idx: i };
}

const c = box(20, 20, 20);
let s = meshStats(c.pos, c.idx);
check('20 mm cube volume (mm³)', s.volume, 8000);
check('20 mm cube area (mm²)', s.area, 2400);
is('20 mm cube is closed', s.open === 0, 'open edges ' + s.open);
s = meshStats(soup(c), null);
check('cube as triangle soup (STL) volume', s.volume, 8000);
is('triangle soup cube is closed', s.open === 0);
const far = box(20, 20, 20, 100000, -50000, 3000);
check('cube far from origin volume', meshStats(far.pos, far.idx).volume, 8000, 1e-6);
// matrix: scale 2 in x, translate → 16000 mm³
const M = [2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 5, 6, 7, 1];
check('cube with matrix (×2 in x) volume', meshStats(c.pos, c.idx, M).volume, 16000);
// rotation 90° about z keeps the volume
const R = [0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
check('cube rotated 90° volume', meshStats(c.pos, c.idx, R).volume, 8000);
// inside-out cube: negative volume (panel takes the absolute value per part)
const flipped = Uint32Array.from(c.idx); for (let t = 0; t < flipped.length; t += 3) [flipped[t + 1], flipped[t + 2]] = [flipped[t + 2], flipped[t + 1]];
check('inside-out cube signed volume', meshStats(c.pos, flipped).volume, -8000);
// open box: remove the top two triangles
const openIdx = c.idx.slice(0, 30);
is('cube with a missing face is reported open', openEdges(c.pos, openIdx) > 0, 'open edges ' + openEdges(c.pos, openIdx));
// one flipped triangle → inconsistent orientation → open
const bad = Uint32Array.from(c.idx); [bad[1], bad[2]] = [bad[2], bad[1]];
is('cube with one flipped triangle is reported open', openEdges(c.pos, bad) > 0);

const sp = sphere(10);
s = meshStats(sp.pos, sp.idx);
const exact = 4 / 3 * Math.PI * 1000;
is('sphere r=10 volume within 1%', Math.abs(s.volume - exact) / exact < 0.01, `${s.volume.toFixed(1)} vs ${exact.toFixed(1)}`);
is('sphere r=10 area within 1%', Math.abs(s.area - 4 * Math.PI * 100) / (4 * Math.PI * 100) < 0.01, `${s.area.toFixed(1)} vs ${(4 * Math.PI * 100).toFixed(1)}`);
is('sphere is closed', s.open === 0, 'open edges ' + s.open);

check('units: STL auto = mm', unitToMm('stl'), 1);
check('units: GLB auto = metres', unitToMm('glb'), 1000);
check('units: inches', unitToMm('stl', 'in'), 25.4);

// 20 mm cube: 8 cm³, 24 cm², 1.2 mm walls → shell 2.88 cm³; 15% of 5.12 = 0.768 → 3.648 cm³ × 1.24 = 4.52352 g
let e = estimateGrams({ volumeCm3: 8, areaCm2: 24, density: 1.24, infill: 15, shellMm: 1.2 });
check('cube PLA estimate (g)', e.grams, 4.52352);
check('cube 100% infill = solid', estimateGrams({ volumeCm3: 8, areaCm2: 24, density: 1.24, infill: 100, shellMm: 1.2 }).grams, 9.92);
check('shell capped at full volume', estimateGrams({ volumeCm3: 1, areaCm2: 100, density: 1.24, infill: 0, shellMm: 1.2 }).grams, 1.24);
check('0% infill = shell only', estimateGrams({ volumeCm3: 8, areaCm2: 24, density: 1, infill: 0, shellMm: 1.2 }).grams, 2.88);

// 100 g at 20/kg = 2; 2 h × 120 W × 0.15 = 0.036; wear 2 × 0.1 = 0.2; failure 10% of 2.236 = 0.2236; total 2.4596
let r = costs({ grams: 100, pricePerKg: 20, hours: 2, watts: 120, kwhPrice: 0.15, wearPerHour: 0.1, failPct: 10 });
check('material cost', r.material, 2);
check('electricity cost', r.electricity, 0.036);
check('wear cost', r.wear, 0.2);
check('failure allowance', r.failure, 0.2236);
check('total cost', r.cost, 2.4596);
check('price, no labour, no markup = cost', r.price, 2.4596);
r = costs({ grams: 100, pricePerKg: 20, hours: 2, watts: 120, kwhPrice: 0.15, wearPerHour: 0.1, failPct: 10, labourRate: 30, labourHours: 0.25, markupPct: 50 });
check('labour', r.labour, 7.5);
check('price with labour and 50% markup', r.price, (2.4596 + 7.5) * 1.5);
check('profit amount with 50% markup', r.profit, (2.4596 + 7.5) * 0.5);
r = costs({ grams: 100, pricePerKg: 20, hours: 2, watts: 120, kwhPrice: 0.15, wearPerHour: 0.1, failPct: 10, profitFixed: 5 });
check('fixed profit of 5 is added once', r.price, 2.4596 + 5);
check('fixed profit reported', r.profit, 5);
r = costs({ grams: -5, pricePerKg: NaN, hours: 1, watts: 100, kwhPrice: 0.2 });
check('negative / missing inputs count as 0', r.cost, 0.02);
check('print-time guess 24 g → 2 h', guessHours(24), 2);

console.log(fails ? `${fails} FAILED` : 'all cost tests passed');
process.exit(fails ? 1 : 0);
