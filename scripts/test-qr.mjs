// Unit test for src/gen/qr.js (3D QR code generator).
// Checks for many texts and options: each part (plate, modules) is a closed, outward-facing solid (every edge
// shared by exactly two triangles in opposite directions, positive volume), the whole STL is closed too,
// the size is as requested and the module count matches the QR version.
// Decode round-trip (optional): the top faces of the modules are rasterised to a picture and decoded with jsQR.
// jsQR is not a dependency of the site; install it outside the repo and point QR_DECODER at it:
//   mkdir -p /tmp/qrdec && (cd /tmp/qrdec && npm i jsqr@1.4.0)
//   QR_DECODER=/tmp/qrdec/node_modules/jsqr/dist/jsQR.js node scripts/test-qr.mjs
import { createRequire } from 'node:module';
import * as THREE from 'three';
import qrcode from 'qrcode-generator';
import { qrMatrix, buildModules, plateOutline, extrude } from '../src/gen/qr.js';

const require = createRequire(import.meta.url);
const DEC = process.env.QR_DECODER || '/tmp/qrdec/node_modules/jsqr/dist/jsQR.js';
let jsQR = null; try { jsQR = require(DEC); jsQR = jsQR.default || jsQR; } catch { console.log(`NOTE decode round-trip skipped (no decoder at ${DEC})`); }

let failures = 0; const fail = (m) => { failures++; console.log('FAIL', m); };

// closed + oriented, by vertex position (like the STL check in scripts/live-check.cjs)
function solid(parts) {
  const ids = new Map(); let id = 0; const vid = (x, y, z) => { const k = x.toFixed(4) + ',' + y.toFixed(4) + ',' + z.toFixed(4); if (!ids.has(k)) ids.set(k, id++); return ids.get(k); };
  const edges = new Map(); let vol = 0, tris = 0; const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const { positions: p, indices: ix } of parts) for (let t = 0; t < ix.length; t += 3) {
    tris++;
    const c = [0, 1, 2].map((k) => [p[ix[t + k] * 3], p[ix[t + k] * 3 + 1], p[ix[t + k] * 3 + 2]]);
    for (const v of c) for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], v[i]); max[i] = Math.max(max[i], v[i]); }
    const [a, b, d] = c;
    vol += (a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0])) / 6;
    const v = c.map((q) => vid(...q));
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) { fail('degenerate triangle'); continue; }
    for (let e = 0; e < 3; e++) { const x = v[e], y = v[(e + 1) % 3]; const k = x < y ? x + ',' + y : y + ',' + x; const r = edges.get(k) || [0, 0]; r[0]++; r[1] += x < y ? 1 : -1; edges.set(k, r); }
  }
  let open = 0; for (const [, [n, d]] of edges) if (n !== 2 || d !== 0) open++;
  return { open, vol, tris, size: max.map((m, i) => m - min[i]), min };
}

// top faces of the modules (z = top) → greyscale picture with a white border, decoded with jsQR
function decode(qr, mod, { sizeMM, margin }, top, ppm = 6) {
  const px = Math.round(mod.n * ppm), border = 4 * ppm, W = px + 2 * border, k = px / sizeMM;
  const img = new Uint8ClampedArray(W * W * 4).fill(255);
  const p = mod.positions, ix = mod.indices;
  for (let t = 0; t < ix.length; t += 3) {
    const c = [0, 1, 2].map((j) => [p[ix[t + j] * 3] * k, (sizeMM - p[ix[t + j] * 3 + 1]) * k, p[ix[t + j] * 3 + 2]]);
    if (c.some((q) => Math.abs(q[2] - top) > 1e-4)) continue;
    const [A, B, C] = c; const area = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(area) < 1e-9) continue;
    const x0 = Math.floor(Math.min(A[0], B[0], C[0])), x1 = Math.ceil(Math.max(A[0], B[0], C[0])), y0 = Math.floor(Math.min(A[1], B[1], C[1])), y1 = Math.ceil(Math.max(A[1], B[1], C[1]));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const X = x + 0.5, Y = y + 0.5;
      const w0 = ((B[0] - X) * (C[1] - Y) - (B[1] - Y) * (C[0] - X)) / area, w1 = ((C[0] - X) * (A[1] - Y) - (C[1] - Y) * (A[0] - X)) / area, w2 = 1 - w0 - w1;
      if (w0 >= 0 && w1 >= 0 && w2 >= 0) { const o = ((y + border) * W + x + border) * 4; img[o] = img[o + 1] = img[o + 2] = 0; }
    }
  }
  // orientation: seen from above (X right, Y up) every module must match the matrix, not mirrored
  // (jsQR also reads mirrored codes, so decoding alone would not catch a flipped model)
  let wrong = 0;
  for (let r = 0; r < qr.count; r++) for (let c = 0; c < qr.count; c++) {
    const x = Math.floor((c + margin + 0.5) * ppm) + border, y = Math.floor((r + margin + 0.5) * ppm) + border;
    if ((img[(y * W + x) * 4] === 0) !== qr.dark(r, c)) wrong++;
  }
  if (wrong) return `${wrong} modules differ from the matrix`;
  const res = jsQR(img, W, W, { inversionAttempts: 'dontInvert' });
  return res ? res.data : null;
}

const long = 'https://example.com/a-fairly-long-path/with/several/segments?utm_source=newsletter&utm_medium=email&id=1234567890';
const texts = ['https://cadhop.com', 'A', 'HELLO WORLD 123', 'WIFI:T:WPA;S:My Network;P:correct horse battery staple;;', long,
  'Grüße aus Zürich — 你好，世界 🙂', 'x'.repeat(300), 'mailto:hello@example.com?subject=3D%20printed%20QR'];
const opts = [
  { sizeMM: 60, margin: 2, baseMM: 2, heightMM: 1, rounded: false, keychain: false },
  { sizeMM: 40, margin: 1, baseMM: 1.2, heightMM: 0.6, rounded: true, keychain: true },
  { sizeMM: 100, margin: 4, baseMM: 3, heightMM: 2, rounded: true, keychain: false },
  { sizeMM: 25, margin: 0, baseMM: 0.8, heightMM: 0.4, rounded: true, keychain: true },
];
let runs = 0, decoded = 0;
for (const ecl of ['L', 'M', 'Q', 'H']) for (const text of texts) for (const o of opts) {
  runs++;
  const qr = qrMatrix(qrcode, text, ecl);
  const name = `${ecl} "${text.slice(0, 24)}" ${JSON.stringify(o)}`;
  if (qr.count !== 17 + 4 * qr.version || qr.version < 1 || qr.version > 40 || !Number.isInteger(qr.version)) fail(`${name}: version ${qr.version}, ${qr.count} modules`);
  const mod = buildModules(qr, o);
  if (mod.n !== qr.count + 2 * o.margin) fail(`${name}: grid ${mod.n}`);
  // dark module count in the mesh = dark cells in the matrix (each dark cell has exactly one top quad)
  let darkCells = 0; for (let r = 0; r < qr.count; r++) for (let c = 0; c < qr.count; c++) if (qr.dark(r, c)) darkCells++;
  let tops = 0; for (let t = 0; t < mod.indices.length; t += 3) if ([0, 1, 2].every((j) => Math.abs(mod.positions[mod.indices[t + j] * 3 + 2] - (o.baseMM + o.heightMM)) < 1e-5)) tops++;
  if (tops !== 2 * darkCells) fail(`${name}: ${tops} top triangles for ${darkCells} dark modules`);
  const plate = extrude(plateOutline({ ...o, n: mod.n }), o.baseMM, THREE);
  const sm = solid([mod]), sp = solid([plate]), sa = solid([mod, plate]);
  // expected module volume: dark cells × cell² × height, minus the corners pulled back 0.01 mm where two dark modules
  // touch only diagonally (each such corner loses a sliver of cell × 0.01 mm²)
  const D = (r, c) => r >= 0 && c >= 0 && r < qr.count && c < qr.count && qr.dark(r, c);
  let saddles = 0; for (let r = 0; r <= qr.count; r++) for (let c = 0; c <= qr.count; c++) { const a = D(r - 1, c - 1), b = D(r - 1, c), d = D(r, c - 1), e = D(r, c); if (a === e && b === d && a !== b) saddles++; }
  const cell = o.sizeMM / mod.n, expMod = (darkCells * cell * cell - saddles * 2 * cell * 0.01) * o.heightMM;
  if (sm.open || sp.open || sa.open) fail(`${name}: open edges modules ${sm.open}, plate ${sp.open}, together ${sa.open}`);
  if (Math.abs(sm.vol - expMod) / expMod > 1e-3) fail(`${name}: module volume ${sm.vol} expected ${expMod}`);
  if (!(sp.vol > 0)) fail(`${name}: plate volume ${sp.vol}`);
  const H = o.keychain ? o.sizeMM + 2.5 + 1 + 5.5 : o.sizeMM;
  const near = (a, b) => Math.abs(a - b) < 1e-3;
  if (!near(sa.size[0], o.sizeMM) || !near(sa.size[1], H) || !near(sa.size[2], o.baseMM + o.heightMM) || !near(sa.min[2], 0) || !near(sa.min[0], 0) || !near(sa.min[1], 0))
    fail(`${name}: size ${sa.size.map((x) => x.toFixed(3)).join(' × ')} from ${sa.min.join(',')}`);
  if (jsQR) { const d = decode(qr, mod, o, o.baseMM + o.heightMM); if (d === text) decoded++; else fail(`${name}: decoded ${JSON.stringify(d)}`); }
  if (o === opts[0] && ecl === 'M') console.log(`     ${ecl} v${qr.version} ${qr.count}×${qr.count} "${text.slice(0, 40)}": ${sa.tris} triangles, closed, ${sa.size.map((x) => +x.toFixed(2)).join(' × ')} mm`);
}
console.log(`${failures ? 'FAIL' : 'PASS'} ${runs} models (4 error-correction levels × ${texts.length} texts × ${opts.length} option sets): closed parts and whole, size, module count${jsQR ? `, top view matches the matrix (not mirrored) and decodes ${decoded}/${runs}` : ''}`);

// too long / empty → plain-English errors
for (const [t, ecl, re] of [['x'.repeat(2332), 'M', /too long.*limit at error correction M is 2,331/], ['x'.repeat(2953), 'L', null], ['', 'M', /Type a URL/], ['é'.repeat(1300), 'H', /too long/]]) {
  try { qrMatrix(qrcode, t, ecl); if (re) fail(`${t.length} chars at ${ecl}: no error`); else console.log(`PASS ${t.length} characters at L fits (version 40)`); }
  catch (e) { if (re && re.test(e.message)) console.log(`PASS error for ${t.length} chars at ${ecl}: ${e.message.slice(0, 90)}`); else fail(`${t.length} chars at ${ecl}: ${e.message}`); }
}
console.log(failures ? `${failures} failure(s)` : 'all passed');
process.exit(failures ? 1 : 0);
