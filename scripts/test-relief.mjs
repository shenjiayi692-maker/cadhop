// Unit test for src/relief.js: closed (every edge shared by exactly two triangles, opposite directions),
// outward-facing (positive volume = width × depth × base + relief volume), correct size and orientation.
import { buildRelief, heights, buildExtrude, shapeMask, otsu, countParts, thinShare } from '../src/relief.js';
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

// ---------- outline extrude (buildExtrude / shapeMask) ----------
{
  // mask from rows of text, '#' = shape, first string = top of the picture
  const grid = (...lines) => ({ mask: Uint8Array.from(lines.join('').split('').map((c) => (c === '#' ? 1 : 0))), w: lines[0].length, rows: lines.length });
  const saddles = ({ mask, w, rows }) => { let n = 0; const M = (x, y) => (x >= 0 && y >= 0 && x < w && y < rows ? mask[y * w + x] : 0);
    for (let y = 0; y <= rows; y++) for (let x = 0; x <= w; x++) { const a = M(x - 1, y - 1), b = M(x, y - 1), c = M(x - 1, y), d = M(x, y); if (a === d && b === c && a !== b) n++; } return n; };
  // expected volume: shape area × height + plate. Where two shape pixels touch only at a corner (a saddle), each of the two
  // gets its corner pulled back diagonally by e, losing a sliver of at most e × (cell + run length) / 2: so the
  // volume is exact without saddles and within that bound with them.
  const expectVol = (g, o, r) => {
    const s = r.cell; let n = 0; for (const v of g.mask) n += v;
    const v0 = n * s * s * (o.heightMM ?? 3) + (o.plate ? r.size[0] * r.size[1] * (o.plateMM ?? 1) : 0);
    const e = Math.min(0.01, 0.1 * s), loss = 2 * saddles(g) * e * (s + g.w * s) / 2 * (o.heightMM ?? 3);
    return { v0, loss };
  };
  // up-facing top triangles above point (x, y) at height z
  const cover = ({ positions: p, indices: ix }, x, y, z) => { let n = 0; for (let t = 0; t < ix.length; t += 3) {
    const [a, b, c] = [ix[t] * 3, ix[t + 1] * 3, ix[t + 2] * 3]; if (![a, b, c].every((k) => Math.abs(p[k + 2] - z) < 1e-5)) continue;
    const d = (P, Q) => (p[Q] - p[P]) * (y - p[P + 1]) - (p[Q + 1] - p[P + 1]) * (x - p[P]);
    const d1 = d(a, b), d2 = d(b, c), d3 = d(c, a); if ((d1 > 0 && d2 > 0 && d3 > 0) || (d1 < 0 && d2 < 0 && d3 < 0)) n++; } return n; };
  const ext = (name, g, o, quiet = false) => {
    const r = buildExtrude(g.mask, g.w, g.rows, o); const sv = solid('extrude ' + name, r); const { v0, loss } = expectVol(g, o, r);
    if (!(sv.vol <= v0 * (1 + 1e-5) && sv.vol >= (v0 - loss) * (1 - 1e-5))) fail(`extrude ${name}: volume ${sv.vol}, expected ${loss ? `between ${v0 - loss} and ` : ''}${v0}`);
    if (!quiet) report('extrude ' + name, sv, ` (expected volume ${loss ? `${(v0 - loss).toFixed(3)} … ` : ''}${v0.toFixed(3)})`);
    return { r, sv };
  };
  let failsBefore = failures;
  // ring (hole in the middle): closed, hole open, size from the shape's bounding box
  const ring = grid('.......', '.#####.', '.#...#.', '.#...#.', '.#...#.', '.#####.', '.......');
  let { r, sv } = ext('ring 5×5 with hole', ring, { widthMM: 50, heightMM: 3 });
  if (Math.abs(sv.size[0] - 50) > 1e-4 || Math.abs(sv.size[1] - 50) > 1e-4 || Math.abs(sv.size[2] - 3) > 1e-5) fail('ring size ' + sv.size);
  if (cover(r, 23.3, 26.1, 3) !== 0) fail('ring: hole is covered at the top'); if (cover(r, 3.3, 26.1, 3) !== 1) fail('ring: wall top not covered exactly once');
  if (cover(r, 23.3, 26.1, 0) !== 0) fail('ring: hole has a bottom');
  // the same with a plate: hole floor at plate height, plate margin around the shape
  ({ r, sv } = ext('ring + plate', ring, { widthMM: 50, heightMM: 3, plate: true, plateMM: 1, marginMM: 10 }));
  if (Math.abs(sv.size[0] - 70) > 1e-4 || Math.abs(sv.size[2] - 4) > 1e-5) fail('ring + plate size ' + sv.size);
  if (cover(r, 33.3, 36.1, 1) !== 1 || cover(r, 33.3, 36.1, 4) !== 0) fail('ring + plate: hole floor not at plate height');
  // two islands: two parts; with a plate one piece
  const two = grid('##....###', '##....###', '......###');
  if (countParts(two.mask, two.w, two.rows) !== 2) fail('two islands: parts ' + countParts(two.mask, two.w, two.rows));
  ({ sv } = ext('two islands', two, { widthMM: 90, heightMM: 2 }));
  if (Math.abs(sv.size[0] - 90) > 1e-4 || Math.abs(sv.size[1] - 30) > 1e-4) fail('two islands size ' + sv.size);
  ext('two islands + plate', two, { widthMM: 90, heightMM: 2, plate: true, plateMM: 1.2, marginMM: 3 });
  // corner-touching pixels (checkerboard, diagonal line, ring touching itself at a corner)
  const checker = grid('#.#.', '.#.#', '#.#.', '.#.#');
  if (countParts(checker.mask, 4, 4) !== 8) fail('checkerboard parts');
  ext('checkerboard (corner-touching)', checker, { widthMM: 20, heightMM: 3 });
  ext('checkerboard + plate', checker, { widthMM: 20, heightMM: 3, plate: true });
  ext('diagonal + pinched ring', grid('#....###', '.#...#.#', '..#..##.', '...#....'), { widthMM: 40, heightMM: 3 });
  ext('pinched ring + plate', grid('###..', '#.#..', '###..', '...##', '...##'), { widthMM: 25, heightMM: 2, plate: true, marginMM: 1 });
  // random masks of many densities and sizes, with and without plate: always closed, outward, exact volume
  let n = 0; const t0 = Date.now();
  for (let k = 0; k < 300; k++) {
    const w = 2 + Math.floor(Math.random() * 30), rows = 2 + Math.floor(Math.random() * 20), d = Math.random();
    const mask = new Uint8Array(w * rows).map(() => (Math.random() < d ? 1 : 0)); if (!mask.some((v) => v)) mask[0] = 1;
    const o = { widthMM: 5 + Math.random() * 100, heightMM: 0.5 + Math.random() * 5, plate: k % 2 === 1, plateMM: 0.6 + Math.random(), marginMM: Math.random() * 6 };
    ext('random ' + k, { mask, w, rows }, o, true); n++;
  }
  if (failures === failsBefore) console.log(`PASS extrude: ${n} random masks (with and without plate) closed, outward, volume = area × height (+ plate) (${Date.now() - t0} ms)`);
  // tiny cells: the pull-back stays below a tenth of a cell
  ext('fine cells (0.02 mm)', checker, { widthMM: 0.08, heightMM: 1 }, true);
  // big picture speed and size
  { const w = 400, rows = 300, mask = new Uint8Array(w * rows); for (let y = 0; y < rows; y++) for (let x = 0; x < w; x++) { const dx = x - 200, dy = y - 150; mask[y * w + x] = dx * dx + dy * dy < 140 ** 2 && dx * dx + dy * dy > 60 ** 2 ? 1 : 0; }
    const t1 = Date.now(); ({ r, sv } = ext('ring 400×300 px', { mask, w, rows }, { widthMM: 80, heightMM: 3 }, true));
    report('extrude ring 400×300 px', sv, `, ${Date.now() - t1} ms`); if (Math.abs(sv.size[0] - 80) > 1e-3 || Math.abs(sv.size[1] - 80) > 0.6) fail('big ring size ' + sv.size); }
  // orientation: the picture's top-left pixel ends up at high y, low x
  { const g = grid('#..', '...', '..#'); const q = buildExtrude(g.mask, 3, 3, { widthMM: 30 }); let hy = 0; const p = q.positions;
    for (let k = 0; k < p.length; k += 3) if (p[k] < 10 && p[k + 2] > 0) hy = Math.max(hy, p[k + 1]); if (Math.abs(hy - 30) > 1e-4) fail('extrude orientation: top-left pixel at y ' + hy); }
  // empty mask
  try { buildExtrude(new Uint8Array(4), 2, 2, {}); fail('empty mask accepted'); } catch (e) { if (!/no shape found/.test(e.message)) fail('empty mask error: ' + e.message); }

  // shapeMask: transparency alone decides by default; Otsu threshold; invert; manual threshold
  const px = (...p) => Uint8ClampedArray.from(p.flat());
  const T = [0, 0, 0, 0], K = [20, 20, 20, 255], Wt = [250, 250, 250, 255], G = [140, 140, 140, 255];
  const str = (m) => Array.from(m.mask).join('');
  let r1 = shapeMask(px(T, Wt, K, T)); if (str(r1) !== '0110' || r1.threshold !== null || !r1.alpha) fail('alpha mode ' + JSON.stringify(r1));
  r1 = shapeMask(px(T, Wt, K, T), { invert: true }); if (str(r1) !== '1001') fail('alpha mode inverted (stencil) ' + str(r1));
  r1 = shapeMask(px(T, Wt, K, T), { threshold: 128 }); if (str(r1) !== '0010') fail('manual threshold on transparent picture ' + str(r1));
  r1 = shapeMask(px(T, Wt, K, T), { threshold: 128, invert: true }); if (str(r1) !== '0100') fail('manual threshold inverted ' + str(r1));
  r1 = shapeMask(px(K, Wt, K, Wt, G)); if (r1.alpha || !(r1.threshold >= 20 && r1.threshold < 140) || str(r1) !== '10100') fail('otsu on opaque picture ' + JSON.stringify({ t: r1.threshold, m: str(r1) }));
  r1 = shapeMask(px(K, Wt, K, Wt, G), { invert: true }); if (str(r1) !== '01011') fail('otsu inverted ' + str(r1));
  r1 = shapeMask(px(K, Wt, K, Wt, G), { threshold: 200 }); if (str(r1) !== '10101') fail('threshold 200 ' + str(r1));
  r1 = shapeMask(px(K, Wt, K, Wt, G), { threshold: 10 }); if (str(r1) !== '00000') fail('threshold 10 ' + str(r1));
  r1 = shapeMask(px(T, Wt, K, T), { threshold: 128, alpha: true }); if (str(r1) !== '0010') fail('forced alpha + threshold ' + str(r1));
  { const h = new Float64Array(256); h[30] = 100; h[200] = 300; const t = otsu(h); if (!(t >= 30 && t < 200)) fail('otsu bimodal ' + t); }
  // thin lines: a 1-pixel line is thin for k = 3, a 4-pixel bar is not
  { const g = grid('#.####', '#.####', '#.####', '#.####'); const sh = thinShare(g.mask, 6, 4, 3); if (Math.abs(sh - 4 / 20) > 1e-9) fail('thinShare ' + sh); if (thinShare(g.mask, 6, 4, 1) !== 0) fail('thinShare k=1'); }
  if (failures === failsBefore) console.log('PASS extrude: ring hole open, islands, plate, corner-touching pixels, orientation, shapeMask (transparency, Otsu, invert, threshold), thin-line share');
}
console.log('failures:', failures);
