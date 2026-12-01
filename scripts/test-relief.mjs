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

// ---------- lithophane shapes (shape / frameMM / upright / angleDeg) ----------
// closed + outward check on indices and, like scripts/live-check.cjs, on welded positions (no duplicate or degenerate points)
const solid = (name, r) => {
  const { positions: p, indices: ix } = r;
  const edgeBad = (key) => {
    const edges = new Map();
    for (let t = 0; t < ix.length; t += 3) {
      const v = [key(ix[t]), key(ix[t + 1]), key(ix[t + 2])];
      if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) return Infinity;
      for (let e = 0; e < 3; e++) { const a = v[e], b = v[(e + 1) % 3]; const k = a < b ? a + ',' + b : b + ',' + a; const x = edges.get(k) || [0, 0]; x[0]++; x[1] += a < b ? 1 : -1; edges.set(k, x); }
    }
    let bad = 0; for (const [, [n, d]] of edges) if (n !== 2 || d !== 0) bad++; return bad;
  };
  const ids = new Map(); const weld = (i) => { const k = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]].map((c) => c.toFixed(4)).join(); if (!ids.has(k)) ids.set(k, ids.size); return ids.get(k); };
  const bad = edgeBad((i) => i), badW = edgeBad(weld);
  let vol = 0; for (let t = 0; t < ix.length; t += 3) {
    const [a, b, c] = [ix[t] * 3, ix[t + 1] * 3, ix[t + 2] * 3];
    vol += (p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c])) / 6;
  }
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < p.length; k++) { min[k % 3] = Math.min(min[k % 3], p[k]); max[k % 3] = Math.max(max[k % 3], p[k]); }
  if (bad || badW) fail(`${name}: open/misoriented edges ${bad} (welded ${badW})`);
  if (!(vol > 0)) fail(`${name}: volume ${vol} not positive (inside out)`);
  if (Math.abs(min[0]) > 1e-4 || Math.abs(min[1]) > 1e-4 || Math.abs(min[2]) > 1e-4) fail(`${name}: does not start at 0,0,0: ${min}`);
  return { vol, tris: ix.length / 3, size: max.map((m, i) => m - min[i]) };
};
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const report = (name, s, extra = '') => console.log(`     ${name}: ${s.tris} triangles, volume ${s.vol.toFixed(2)} mm³, size ${s.size.map((x) => x.toFixed(2)).join(' × ')} mm${extra}`);
// height-field volume of a flat panel lying in XY: projected area × mean height of each top triangle
const fieldVol = ({ positions: p, indices: ix }) => {
  let v = 0; for (let t = 0; t < ix.length; t += 3) {
    const [a, b, c] = [ix[t] * 3, ix[t + 1] * 3, ix[t + 2] * 3]; if (!(p[a + 2] > 0 && p[b + 2] > 0 && p[c + 2] > 0)) continue;
    v += ((p[b] - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (p[b + 1] - p[a + 1])) / 2 * (p[a + 2] + p[b + 2] + p[c + 2]) / 3;
  } return v;
};
{
  // default options give exactly the old output
  const a = buildRelief(rnd, 41, 23, { widthMM: 100, baseMM: 0.8, reliefMM: 2.4 }), b = buildRelief(rnd, 41, 23, { widthMM: 100, baseMM: 0.8, reliefMM: 2.4, shape: 'flat', frameMM: 0, angleDeg: 120, upright: false });
  if (a.positions.length !== b.positions.length || a.indices.length !== b.indices.length || a.positions.some((x, i) => x !== b.positions[i]) || a.indices.some((x, i) => x !== b.indices[i])) fail('flat without frame changed');
  else console.log('PASS flat, no frame: identical to the plain relief');

  const o = { widthMM: 100, baseMM: 0.8, reliefMM: 2.2 }, T = 3.0;
  const W = 61, H = 40; const img = new Float32Array(W * H).map(() => Math.random());
  // flat + frame
  let r = buildRelief(img, W, H, { ...o, frameMM: 4 }); let s = solid('flat + frame', r);
  const pix = (100 - 8) / W, height = 8 + H * pix;
  if (rel(s.vol, fieldVol(r)) > 1e-4) fail(`flat + frame: volume ${s.vol} vs height field ${fieldVol(r)}`);
  if (Math.abs(s.size[0] - 100) > 1e-3 || Math.abs(s.size[1] - height) > 1e-3 || Math.abs(s.size[2] - T) > 1e-4) fail('flat + frame size ' + s.size);
  // the border is at full thickness everywhere (outer ring of top vertices)
  { const p = r.positions; let low = 0; for (let k = 0; k < p.length; k += 3) { const onEdge = p[k] < 1e-4 || p[k] > 100 - 1e-4 || p[k + 1] < 1e-4 || p[k + 1] > height - 1e-4; if (onEdge && p[k + 2] > 0 && Math.abs(p[k + 2] - T) > 1e-5) low++; } if (low) fail('frame not at full thickness: ' + low); }
  const flatFrameVol = s.vol; report('flat + frame 4 mm', s);
    // upright flat: same solid rotated, standing in XZ
  r = buildRelief(img, W, H, { ...o, frameMM: 4, upright: true }); s = solid('upright flat + frame', r);
  if (rel(s.vol, flatFrameVol) > 1e-4) fail('upright volume ' + s.vol);
  if (Math.abs(s.size[0] - 100) > 1e-3 || Math.abs(s.size[1] - T) > 1e-4 || Math.abs(s.size[2] - height) > 1e-3) fail('upright size ' + s.size);
  report('upright flat + frame', s);

  // curved, uniform thickness: exact volume of the polygonal annulus sector
  const sector = (R, t, dths, h) => dths.reduce((v, d) => v + 0.5 * Math.sin(d) * ((R + t) ** 2 - R ** 2) * h, 0);
  const zero = new Float32Array(W * H);
  r = buildRelief(zero, W, H, { ...o, shape: 'curved', angleDeg: 120 }); s = solid('curved uniform', r);
  { const A = 120 * Math.PI / 180, R = 100 / A, hgt = (H - 1) * 100 / (W - 1);
    const ex = sector(R, 0.8, new Array(W - 1).fill(A / (W - 1)), hgt);
    if (rel(s.vol, ex) > 1e-4) fail(`curved uniform volume ${s.vol} vs ${ex}`);
    if (Math.abs(r.radius - R) > 1e-9 || Math.abs(s.size[2] - hgt) > 1e-3 || Math.abs(s.size[0] - 2 * (R + 0.8) * Math.sin(A / 2)) > 1e-3) fail('curved size ' + s.size);
    report('curved 120° uniform', s, `, inner radius ${R.toFixed(2)} mm (expected volume ${ex.toFixed(2)})`); }
  // curved + frame, random picture: closed, volume between all-thin and all-thick, size
  r = buildRelief(img, W, H, { ...o, shape: 'curved', angleDeg: 120, frameMM: 3 }); s = solid('curved + frame', r);
  { const A = 120 * Math.PI / 180, R = 100 / A, hgt = 6 + H * (94 / W);
    const lo = buildRelief(zero, W, H, { ...o, baseMM: 0.8, reliefMM: 0, shape: 'curved', angleDeg: 120, frameMM: 3 }), hi = buildRelief(zero.map(() => 1), W, H, { ...o, shape: 'curved', angleDeg: 120, frameMM: 3 });
    const vlo = solid('curved thin', lo).vol, vhi = solid('curved thick', hi).vol;
    if (!(s.vol > vlo && s.vol < vhi)) fail(`curved + frame volume ${s.vol} not between ${vlo} and ${vhi}`);
    if (Math.abs(s.size[2] - hgt) > 1e-3 || Math.abs(s.size[0] - 2 * (R + T) * Math.sin(A / 2)) > 1e-3) fail('curved + frame size ' + s.size);
    const depth = (R + T) - R * Math.cos(A / 2); if (Math.abs(s.size[1] - depth) > 0.05) fail(`curved depth ${s.size[1]} vs ${depth}`);
    report('curved 120° + frame 3 mm', s, `, volume between ${vlo.toFixed(0)} and ${vhi.toFixed(0)}`); }
  // other angles stay closed
  for (const a of [30, 180, 270, 350]) solid('curved ' + a + '°', buildRelief(img, W, H, { ...o, shape: 'curved', angleDeg: a, frameMM: 2 }));
  // cylinder: closed tube, exact volume for uniform thickness
  r = buildRelief(zero, W, H, { ...o, shape: 'cylinder' }); s = solid('cylinder uniform', r);
  { const R = 100 / (2 * Math.PI), hgt = (H - 1) * 100 / W, ex = sector(R, 0.8, new Array(W).fill(2 * Math.PI / W), hgt);
    if (rel(s.vol, ex) > 1e-4) fail(`cylinder volume ${s.vol} vs ${ex}`);
    if (Math.abs(s.size[2] - hgt) > 1e-3 || Math.abs(s.size[0] - 2 * (R + 0.8)) > 0.05) fail('cylinder size ' + s.size);
    report('cylinder uniform', s, `, diameter ${(2 * R).toFixed(2)} mm inside (expected volume ${ex.toFixed(2)})`); }
  r = buildRelief(img, W, H, { ...o, shape: 'cylinder', frameMM: 3 }); s = solid('cylinder + frame', r); report('cylinder + frame 3 mm', s);
  // orientation: seen from -Y (the relief side), the picture's top-left is up and on the left, for every shape
  // find the raised pixel's vertex: the one that moves most against an all-flat picture (relative to a far vertex, so the
  // final move to x, y >= 0 cancels out)
  const raised = (img1, opt) => {
    const q = buildRelief(img1, W, H, { ...o, ...opt }), z = buildRelief(new Float32Array(W * H), W, H, { ...o, ...opt }).positions, p = q.positions;
    const sz = solid('orientation', q).size; const ref = 0; let best = 0, d = -1; // vertex 0: bottom-left corner of the panel, never moved by the test pixels
    const rel3 = (P, k, a) => P[k + a] - P[ref + a];
    for (let k = 0; k < p.length; k += 3) { const dd = Math.hypot(rel3(p, k, 0) - rel3(z, k, 0), rel3(p, k, 1) - rel3(z, k, 1), rel3(p, k, 2) - rel3(z, k, 2)); if (dd > d) { d = dd; best = k; } }
    return { x: p[best] / sz[0], z: p[best + 2] / sz[2], dy: rel3(p, best, 1) - rel3(z, best, 1) };
  };
  const one = new Float32Array(W * H); one[0] = 1; // top-left pixel raised
  for (const opt of [{ shape: 'curved' }, { shape: 'curved', frameMM: 3 }, { upright: true }, { upright: true, frameMM: 3 }]) {
    const q = raised(one, opt); // left = low x, top = high z, relief towards -Y
    if (!(q.z > 0.9 && q.dy < 0 && q.x < 0.1)) fail(`orientation ${JSON.stringify(opt)}: ${JSON.stringify(q)}`);
  }
  { const r1 = new Float32Array(W * H); r1[W - 1] = 1; const q = raised(r1, { shape: 'curved' }); if (!(q.x > 0.9)) fail('top-right pixel not on the right: ' + JSON.stringify(q)); }
  // cylinder: the picture's left/right edges meet at the back (+Y); a quarter of the way across it is on the left (low x)
  { const q = raised(one, { shape: 'cylinder' }); if (!(q.z > 0.9 && q.dy > 0 && Math.abs(q.x - 0.5) < 0.1)) fail('cylinder seam not at the back: ' + JSON.stringify(q));
    const r1 = new Float32Array(W * H); r1[Math.round(W / 4)] = 1; const q2 = raised(r1, { shape: 'cylinder' }); if (!(q2.x < 0.1 && q2.z > 0.9)) fail('cylinder quarter not on the left: ' + JSON.stringify(q2)); }
  console.log('     orientation: top-left pixel is top-left seen from the relief side (-Y) for curved, cylinder and upright flat');
}
console.log('failures:', failures);
