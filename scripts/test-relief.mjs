// Unit test for src/relief.js: closed (every edge shared by exactly two triangles, opposite directions),
// outward-facing (positive volume = width × depth × base + relief volume), correct size and orientation.
import { buildRelief, heights } from '../src/relief.js';
let failures = 0; const fail = (m) => { failures++; console.log('FAIL', m); };
const check = (name, h, w, rows, o) => {
  const { positions: p, indices: ix, size } = buildRelief(h, w, rows, o);
  const edges = new Map();
  for (let t = 0; t < ix.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = ix[t + e], b = ix[t + (e + 1) % 3]; const k = a < b ? a + ',' + b : b + ',' + a; const dir = a < b ? 1 : -1;
    const v = edges.get(k) || [0, 0]; v[0]++; v[1] += dir; edges.set(k, v);
  }
  let bad = 0; for (const [, [n, d]] of edges) if (n !== 2 || d !== 0) bad++;
  let vol = 0; for (let t = 0; t < ix.length; t += 3) {
    const [a, b, c] = [ix[t] * 3, ix[t + 1] * 3, ix[t + 2] * 3];
    vol += (p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c])) / 6;
  }
  // expected volume: prism of base + integral of relief over the grid (bilinear, trapezoid rule = mean over triangles)
  let rel = 0; const step = o.widthMM / (w - 1);
  // same diagonal as the mesh: lower picture row r, upper row r - 1 (rows are counted from the top of the picture)
  for (let r = 1; r < rows; r++) for (let c = 0; c < w - 1; c++) {
    const H = (rr, cc) => h[rr * w + cc] * o.reliefMM; const a = H(r, c), b = H(r, c + 1), d = H(r - 1, c + 1), e = H(r - 1, c);
    rel += step * step * ((a + b + d) + (a + d + e)) / 6; // two triangles, each area step²/2 × mean height
  }
  const expect = size[0] * size[1] * o.baseMM + rel;
  const ok = bad === 0 && Math.abs(vol - expect) / expect < 1e-4;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${ix.length / 3} triangles, open/misoriented edges ${bad}, volume ${vol.toFixed(3)} (expected ${expect.toFixed(3)}), size ${size.map((x) => +x.toFixed(3)).join(' × ')}`);
  if (!ok) failures++;
  return { p, size };
};
// flat image → plain block
check('flat 3×2', new Float32Array(6), 3, 2, { widthMM: 10, baseMM: 2, reliefMM: 3 });
// gradient and random images, non-square
const g = new Float32Array(7 * 5).map((_, i) => (i % 7) / 6); check('gradient 7×5', g, 7, 5, { widthMM: 60, baseMM: 1, reliefMM: 2 });
const rnd = new Float32Array(41 * 23).map(() => Math.random()); check('random 41×23', rnd, 41, 23, { widthMM: 100, baseMM: 0.8, reliefMM: 2.4 });
// orientation: a dark pixel at the picture's top-left must end up at high y, low x
const img = new Uint8ClampedArray(4 * 4 * 3).fill(255); img[0] = img[1] = img[2] = 0; // pixel (row 0, col 0) black
const hh = heights(img, true); const near = (x, y) => Math.abs(x - y) < 1e-6;
if (!near(hh[0], 1) || !near(hh[5], 0)) fail('heights() dark/light mapping');
const { p } = check('orientation 4×3', hh, 4, 3, { widthMM: 30, baseMM: 1, reliefMM: 2 });
if (!(near(p[0], 0) && near(p[1], 20) && near(p[2], 3))) fail('top-left pixel not at (0, max y, base+relief): ' + [p[0], p[1], p[2]]);
// transparency counts as background, light mode inverts
const tr = new Uint8ClampedArray([0, 0, 0, 0, 255, 255, 255, 255]); const ht = heights(tr, true); if (!near(ht[0], 0) || !near(ht[1], 0)) fail('transparent / white not background');
if (!near(heights(tr, false)[1], 1)) fail('light-high mode');
// contrast stretch: dark grey logo on white still reaches full height
const grey = new Uint8ClampedArray([20, 20, 20, 255, 255, 255, 255, 255, 128, 128, 128, 255]); const hg = heights(grey, true);
if (!near(hg[0], 1) || !near(hg[1], 0) || !(hg[2] > 0.4 && hg[2] < 0.6)) fail('contrast stretch ' + Array.from(hg));
// uniform picture stays flat (no division by zero)
if (heights(new Uint8ClampedArray([90, 90, 90, 255, 90, 90, 90, 255]), true).some((x) => !Number.isFinite(x))) fail('uniform picture');
console.log('failures:', failures);
