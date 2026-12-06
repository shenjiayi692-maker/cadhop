// Writes the small sample files offered under the drop box ("No file? Try a sample"): public/samples/*.
// All geometry is generated here (no downloaded files), with this site's own writers (src/exporters.js).
// Run: node scripts/make-samples.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync, strToU8 } from 'fflate';
import { weld, writeStep, write3mf } from '../src/exporters.js';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/samples');
fs.mkdirSync(dir, { recursive: true });

// Prism: a 2D profile (star-shaped from its first point, counter-clockwise in x/z) extruded along y.
function prism(profile, y0, y1, dx = 0, dz = 0) {
  const P = profile.map(([x, z]) => [x + dx, z + dz]);
  const tris = []; const n = P.length;
  const v = (p, y) => [p[0], y, p[1]];
  for (let i = 1; i < n - 1; i++) { tris.push([v(P[0], y0), v(P[i], y0), v(P[i + 1], y0)]); tris.push([v(P[0], y1), v(P[i + 1], y1), v(P[i], y1)]); }
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; tris.push([v(a, y0), v(b, y1), v(b, y0)], [v(a, y0), v(a, y1), v(b, y1)]); }
  // orient outward: positive signed volume
  let vol = 0; for (const [a, b, c] of tris) vol += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  if (vol < 0) for (const t of tris) [t[1], t[2]] = [t[2], t[1]];
  return weld(tris.flat(2));
}
// L-bracket with a gusset: 40 mm base, 30 mm upright, 4 mm thick, 20 mm wide (Z up)
const bracket = prism([[0, 0], [40, 0], [40, 4], [14, 4], [4, 14], [4, 30], [0, 30]], 0, 20);
// hex nut-like block, 10 mm across flats, 6 mm high, standing next to the bracket
const hex = (() => { const r = 10 / Math.sqrt(3); const pts = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
  // prism() extrudes along y; then swap y and z so the hexagon lies flat (z up)
  const m = prism(pts, 0, 6);
  const p = m.positions.slice(); for (let i = 0; i < p.length; i += 3) { const y = p[i + 1], z = p[i + 2]; p[i] += 55; p[i + 1] = z + 10; p[i + 2] = y; }
  // swapping y and z mirrors the solid: flip triangles to keep them facing outward
  const idx = m.indices.slice(); for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
  return { positions: p, indices: idx };
})();

// STEP (closed faceted solid)
fs.writeFileSync(path.join(dir, 'bracket.step'), writeStep(bracket, 'bracket'));

// binary STL
{
  const { positions: p, indices: ix } = bracket; const n = ix.length / 3;
  const b = Buffer.alloc(84 + 50 * n); b.write('CadHop sample: L-bracket (mm)', 0); b.writeUInt32LE(n, 80);
  for (let t = 0; t < n; t++) {
    const o = 84 + t * 50; const c = [0, 1, 2].map((k) => [0, 1, 2].map((d) => p[3 * ix[3 * t + k] + d]));
    const u = c[1].map((x, d) => x - c[0][d]), w = c[2].map((x, d) => x - c[0][d]);
    const nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...nn) || 1;
    nn.forEach((x, d) => b.writeFloatLE(x / l, o + 4 * d));
    c.forEach((pt, k) => pt.forEach((x, d) => b.writeFloatLE(x, o + 12 + 12 * k + 4 * d)));
  }
  fs.writeFileSync(path.join(dir, 'bracket.stl'), b);
}

// 3MF with two parts
fs.writeFileSync(path.join(dir, 'two-parts.3mf'), write3mf([{ name: 'bracket', ...bracket }, { name: 'nut', ...hex }], zipSync, strToU8));

// OBJ and GLB are Y-up: (x, y, z) -> (x, z, -y)
const yUp = (p, k = 1) => { const o = []; for (let i = 0; i < p.length; i += 3) o.push(p[i] * k, p[i + 2] * k, -p[i + 1] * k); return o; };

// OBJ (millimetres)
{
  const p = yUp(bracket.positions); let s = '# CadHop sample: L-bracket (mm, Y up)\no bracket\n';
  for (let i = 0; i < p.length; i += 3) s += `v ${+p[i].toFixed(4)} ${+p[i + 1].toFixed(4)} ${+p[i + 2].toFixed(4)}\n`;
  for (let i = 0; i < bracket.indices.length; i += 3) s += `f ${bracket.indices[i] + 1} ${bracket.indices[i + 1] + 1} ${bracket.indices[i + 2] + 1}\n`;
  fs.writeFileSync(path.join(dir, 'bracket.obj'), s);
}

// GLB (metres, one mesh, one material)
{
  const pos = new Float32Array(yUp(bracket.positions, 0.001)); const idx = new Uint16Array(bracket.indices);
  const min = [0, 1, 2].map((d) => Math.min(...pos.filter((_, i) => i % 3 === d))), max = [0, 1, 2].map((d) => Math.max(...pos.filter((_, i) => i % 3 === d)));
  const pad = (n) => (n + 3) & ~3;
  const posB = Buffer.from(pos.buffer), idxB = Buffer.alloc(pad(idx.byteLength)); Buffer.from(idx.buffer).copy(idxB);
  const bin = Buffer.concat([posB, idxB]);
  const json = {
    asset: { version: '2.0', generator: 'CadHop sample' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: 'bracket' }],
    meshes: [{ name: 'bracket', primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 0 }] }],
    materials: [{ name: 'steel', pbrMetallicRoughness: { baseColorFactor: [0.55, 0.64, 0.78, 1], metallicFactor: 0.1, roughnessFactor: 0.6 } }],
    buffers: [{ byteLength: bin.length }],
    bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: posB.length, target: 34962 }, { buffer: 0, byteOffset: posB.length, byteLength: idx.byteLength, target: 34963 }],
    accessors: [{ bufferView: 0, componentType: 5126, count: pos.length / 3, type: 'VEC3', min, max }, { bufferView: 1, componentType: 5123, count: idx.length, type: 'SCALAR' }],
  };
  let j = Buffer.from(JSON.stringify(json)); j = Buffer.concat([j, Buffer.alloc(pad(j.length) - j.length, 0x20)]);
  const head = Buffer.alloc(12); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + j.length + 8 + bin.length, 8);
  const ch = (len, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(len, 0); b.writeUInt32LE(type, 4); return b; };
  fs.writeFileSync(path.join(dir, 'bracket.glb'), Buffer.concat([head, ch(j.length, 0x4e4f534a), j, ch(bin.length, 0x004e4942), bin]));
}

for (const f of fs.readdirSync(dir).sort()) console.log(f, fs.statSync(path.join(dir, f)).size, 'bytes');
