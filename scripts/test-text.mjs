// Tests for the 3D text / name plate engine (src/gen/text-engine.js), with the real font files from node_modules.
// Every shell must be a closed solid (each edge used by exactly two triangles, in opposite directions), finite,
// with positive volume, and the overall size must match the inputs.   Run: node scripts/test-text.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { FONTS, fontFiles, buildText, buildNamePlate } from '../src/gen/text-engine.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0, checks = 0;
const fail = (m) => { fails++; console.log('FAIL ' + m); };

function load(f) {
  const fonts = fontFiles(f).map((n) => { const b = fs.readFileSync(path.join(root, 'node_modules/@fontsource', f.pkg, 'files', n)); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); });
  fonts.label = f.name; return fonts;
}

// weld like the exporters (1e-4 mm), then check edges
function shellCheck(s) {
  const ids = new Map(); const vid = (i) => { const k = [0, 1, 2].map((d) => s.positions[3 * i + d].toFixed(4)).join(); if (!ids.has(k)) ids.set(k, ids.size); return ids.get(k); };
  const edges = new Map(); let vol = 0, nan = false;
  for (let t = 0; t < s.indices.length; t += 3) {
    const v = [0, 1, 2].map((k) => vid(s.indices[t + k]));
    const P = [0, 1, 2].map((k) => [0, 1, 2].map((d) => s.positions[3 * s.indices[t + k] + d]));
    if (P.flat().some((x) => !Number.isFinite(x))) nan = true;
    vol += (P[0][0] * (P[1][1] * P[2][2] - P[1][2] * P[2][1]) - P[0][1] * (P[1][0] * P[2][2] - P[1][2] * P[2][0]) + P[0][2] * (P[1][0] * P[2][1] - P[1][1] * P[2][0])) / 6;
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue; // degenerate after welding, dropped by the exporters too
    for (let e = 0; e < 3; e++) { const a = v[e], b = v[(e + 1) % 3]; const k = a < b ? a + ',' + b : b + ',' + a; const r = edges.get(k) || [0, 0]; r[0]++; r[1] += a < b ? 1 : -1; edges.set(k, r); }
  }
  let open = 0; for (const [, [c, d]] of edges) if (c !== 2 || d !== 0) open++;
  return { open, vol, nan };
}
function size(parts) {
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (const p of parts) for (const s of p.shells) for (let i = 0; i < s.positions.length; i += 3) for (let d = 0; d < 3; d++) { mn[d] = Math.min(mn[d], s.positions[i + d]); mx[d] = Math.max(mx[d], s.positions[i + d]); }
  return { size: mx.map((v, i) => v - mn[i]), min: mn, max: mx };
}
function verify(label, res) {
  let tris = 0, shells = 0;
  for (const p of res.parts) for (const [i, s] of p.shells.entries()) {
    checks++; shells++; tris += s.indices.length / 3;
    const c = shellCheck(s);
    if (c.nan) fail(`${label}: ${p.name} shell ${i} has NaN`);
    if (c.open) fail(`${label}: ${p.name} shell ${i} not closed (${c.open} bad edges)`);
    if (!(c.vol > 0)) fail(`${label}: ${p.name} shell ${i} volume ${c.vol} (inside out?)`);
  }
  return { tris, shells, ...size(res.parts) };
}
const near = (a, b, t = 0.02) => Math.abs(a - b) <= t;
const expect = (label, cond, detail) => { checks++; if (!cond) fail(`${label}: ${detail}`); };

const STRINGS = ['CadHop', 'B8@&%', 'Hello World', 'gjpqy', 'ÄÖÜ ßéçñ łŠž', 'Bob\nAlice', "Zoë's 42!", 'O0O0', 'Mississippi'];
for (const f of FONTS) {
  const fonts = load(f); let total = 0;
  for (const text of STRINGS) for (const base of ['plate', 'bar', 'none']) {
    const r = verify(`${f.id} "${text}" ${base}`, buildText(fonts, { text, height: 20, depth: 5, base, margin: 4, thickness: 2, radius: 3 }));
    total += r.tris;
    expect(`${f.id} "${text}" ${base}`, near(r.min[2], 0) && near(r.size[2], base === 'plate' ? 7 : 5), 'z range ' + r.min[2] + ' ' + r.size[2]);
  }
  // letter height = capital H
  let r = verify(`${f.id} HHH`, buildText(fonts, { text: 'HHH', height: 25, depth: 3, base: 'none' }));
  expect(`${f.id} HHH`, near(r.size[1], 25) && near(r.size[2], 3), 'size ' + r.size.map((x) => x.toFixed(3)));
  r = verify(`${f.id} HHH plate`, buildText(fonts, { text: 'HHH', height: 25, depth: 3, base: 'plate', margin: 5, thickness: 2 }));
  expect(`${f.id} HHH plate`, near(r.size[1], 35) && near(r.size[2], 5), 'size ' + r.size.map((x) => x.toFixed(3)));
  // negative spacing: overlapping letters stay separate closed shells
  verify(`${f.id} overlap`, buildText(fonts, { text: 'WAVE', height: 20, depth: 4, spacing: -4, base: 'none' }));
  // name plates
  for (const style of ['tag', 'desk']) for (const [name, line2] of [['Alex', ''], ['Dr. Bea Ng', 'Head of R&D'], ['', 'Zoë']]) for (const hole of [false, true]) {
    const L = `${f.id} ${style} "${name}/${line2}" hole=${hole}`;
    const res = buildNamePlate(fonts, { name, line2, style, hole, holeD: 5, height: 14, raise: 1.5, thickness: 3, margin: 6, radius: 3, tilt: 65 });
    r = verify(L, res);
    expect(L, near(r.min[2], 0), 'min z ' + r.min[2]);
    if (style === 'tag') expect(L, near(r.size[2], 4.5), 'height ' + r.size[2]);
    total += r.tris;
  }
  console.log(`${f.name}: ok so far, ${Math.round(total / 1000)}k triangles over all cases`);
}

// errors in plain English
const fonts = load(FONTS[0]);
const msg = (fn) => { try { fn(); return ''; } catch (e) { return e.message; } };
let m = msg(() => buildText(fonts, { text: '   ' })); expect('empty', /Type some text/.test(m), m);
m = msg(() => buildText(fonts, { text: 'Hi 你好 😀' })); expect('missing', /no letter for: 你 好 😀/.test(m), m);
m = msg(() => buildNamePlate(fonts, { name: '' })); expect('empty name', /Type a name/.test(m), m);
// triangle budget for a typical model
const t = verify('budget', buildText(fonts, { text: 'CadHop', height: 20, depth: 5 })).tris;
expect('budget', t < 20000, t + ' triangles for "CadHop"');
// key ring hole on a small tag: the plate grows to keep material above and below the hole
const k = verify('small tag', buildNamePlate(fonts, { name: 'Al', style: 'tag', hole: true, holeD: 8, height: 4, margin: 1, thickness: 2, raise: 1 }));
expect('small tag', k.size[1] >= 8 + 5 - 1e-6, 'tag height ' + k.size[1].toFixed(2));
// desk plate: stands on z = 0, letters face -Y
const d = verify('desk size', buildNamePlate(fonts, { name: 'Alex', style: 'desk', height: 14, margin: 6, thickness: 3, tilt: 65 }));
expect('desk size', d.size[2] > 20 && d.size[1] > 3 && d.min[2] > -1e-9, 'size ' + d.size.map((x) => x.toFixed(1)));

console.log(`${checks} checks, ${fails} failures; "CadHop" = ${t} triangles`);
process.exit(fails ? 1 : 0);
