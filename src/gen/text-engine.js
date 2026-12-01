// Shared engine for the 3D text and name plate generators (src/gen/text.js, src/gen/nameplate.js).
// Pure geometry: no DOM. Runs in the browser and in Node tests (scripts/test-text.mjs).
//
// How the model stays printable without a boolean (CSG) library:
//  - Every glyph outline becomes one or more closed solids: each outer contour of a glyph, with the holes inside it
//    (the counters of B, 8, @), is extruded on its own. Overlapping contours (script fonts, accents, overlapping
//    letters with negative spacing) give overlapping closed shells; slicers fill the union of overlapping shells.
//  - All letter shells go into one mesh ("text"), the plate is a second mesh ("plate"). The letters sit exactly on the
//    plate surface (touching, not overlapping), so the two parts can be given two filaments in a 3MF without
//    double extrusion, and an STL is still one printable object.
//  - Model in millimetres, Z up, standing on z = 0.
import { ShapeUtils, Vector2 } from 'three';

// Fonts (all OFL-1.1 or Apache-2.0, from @fontsource on npm). Each font = Latin + Latin Extended subset files.
export const FONTS = [
  { id: 'roboto', name: 'Sans (Roboto Bold)', pkg: 'roboto', base: 'roboto', weight: 700 },
  { id: 'archivo', name: 'Heavy (Archivo Black)', pkg: 'archivo-black', base: 'archivo-black', weight: 400 },
  { id: 'slab', name: 'Serif (Roboto Slab Bold)', pkg: 'roboto-slab', base: 'roboto-slab', weight: 700 },
  { id: 'fredoka', name: 'Rounded (Fredoka SemiBold)', pkg: 'fredoka', base: 'fredoka', weight: 600 },
  { id: 'pacifico', name: 'Script (Pacifico)', pkg: 'pacifico', base: 'pacifico', weight: 400 },
];
export const FONT_VERSION = '5.3.0';
export const fontFiles = (f) => ['latin', 'latin-ext'].map((s) => `${f.base}-${s}-${f.weight}-normal.woff`);
const OPENTYPE = '/vendor/opentype-1.3.4.module.js';

// Browser: load and parse a font's files from /vendor/fonts/ (cached per font).
const cache = new Map();
export function loadFont(id) {
  if (!cache.has(id)) {
    const f = FONTS.find((x) => x.id === id) || FONTS[0];
    cache.set(id, (async () => {
      const ot = await import(OPENTYPE);
      const bufs = await Promise.all(fontFiles(f).map(async (n) => {
        const r = await fetch(`/vendor/fonts/${f.base}-${FONT_VERSION}/${n}`);
        if (!r.ok) throw new Error('Could not load the font file ' + n);
        return r.arrayBuffer();
      }));
      return bufs.map((b) => ot.parse(b));
    })());
    cache.get(id).catch(() => cache.delete(id));
  }
  return cache.get(id);
}

// ---------- outlines ----------
const area = (p) => { let a = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) a += (p[j][0] - p[i][0]) * (p[j][1] + p[i][1]); return a / 2; };
function inside(pt, poly) {
  let c = false; const [x, y] = pt;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const EPS = 0.01; // mm: points closer than this are merged (exporters weld at 1e-4..1e-5)
function clean(pts) {
  let p = [];
  for (const q of pts) { const l = p[p.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > EPS) p.push(q); }
  while (p.length > 1 && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) <= EPS) p.pop();
  // remove spikes (a, b, a) and points on a straight line between their neighbours
  let changed = true;
  while (changed && p.length >= 3) {
    changed = false;
    for (let i = 0; i < p.length && p.length >= 3; i++) {
      const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length];
      const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const dot = (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]);
      if (Math.hypot(c[0] - a[0], c[1] - a[1]) <= EPS || (Math.abs(cr) < 1e-7 && dot <= 0)) { p.splice(i, 1); changed = true; i--; }
      else if (Math.abs(cr) < 1e-9) { p.splice(i, 1); changed = true; i--; }
    }
  }
  return p.length >= 3 && Math.abs(area(p)) > 1e-4 ? p : null;
}

// glyph path commands (font units, y up) → contours in mm, shifted by (ox, oy)
function flatten(cmds, s, ox, oy) {
  const out = []; let cur = null, x = 0, y = 0;
  const P = (px, py) => [ox + px * s, oy + py * s];
  const n = (len) => Math.max(2, Math.min(16, Math.ceil((len * s) / 0.6)));
  for (const c of cmds) {
    if (c.type === 'M') { if (cur) out.push(cur); cur = [P(c.x, c.y)]; x = c.x; y = c.y; }
    else if (c.type === 'L') { cur.push(P(c.x, c.y)); x = c.x; y = c.y; }
    else if (c.type === 'Q') {
      const k = n(Math.hypot(c.x1 - x, c.y1 - y) + Math.hypot(c.x - c.x1, c.y - c.y1));
      for (let i = 1; i <= k; i++) { const t = i / k, u = 1 - t; cur.push(P(u * u * x + 2 * u * t * c.x1 + t * t * c.x, u * u * y + 2 * u * t * c.y1 + t * t * c.y)); }
      x = c.x; y = c.y;
    } else if (c.type === 'C') {
      const k = n(Math.hypot(c.x1 - x, c.y1 - y) + Math.hypot(c.x2 - c.x1, c.y2 - c.y1) + Math.hypot(c.x - c.x2, c.y - c.y2));
      for (let i = 1; i <= k; i++) {
        const t = i / k, u = 1 - t;
        cur.push(P(u * u * u * x + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x, u * u * u * y + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y));
      }
      x = c.x; y = c.y;
    } else if (c.type === 'Z') { if (cur) out.push(cur); cur = null; }
  }
  if (cur) out.push(cur);
  return out.map(clean).filter(Boolean);
}

// One glyph's contours → shapes [{ outer (CCW), holes (CW) }]. Outer contours are the ones turning the same way as
// the largest contour (works for TrueType and CFF outlines); each hole goes to the smallest outer that contains it.
export function shapesOf(contours) {
  if (!contours.length) return [];
  const a = contours.map(area);
  let big = 0; a.forEach((v, i) => { if (Math.abs(v) > Math.abs(a[big])) big = i; });
  const sgn = Math.sign(a[big]);
  const outers = [], holes = [];
  contours.forEach((c, i) => (Math.sign(a[i]) === sgn ? outers : holes).push({ c, a: Math.abs(a[i]) }));
  const shapes = outers.map((o) => ({ outer: sgn > 0 ? o.c : o.c.slice().reverse(), holes: [], a: o.a }));
  for (const h of holes) {
    let best = null;
    for (const s of shapes) if (s.a > h.a && inside(h.c[0], s.outer) && (!best || s.a < best.a)) best = s;
    if (best) best.holes.push(sgn > 0 ? h.c : h.c.slice().reverse()); // stored CW
  }
  return shapes.map(({ outer, holes }) => ({ outer, holes }));
}

// ---------- solids ----------
// Extrude a 2D shape: map(u, v) → [x, y, z] places the base, d = [dx, dy, dz] is the extrusion vector.
// Returns one closed, consistently oriented shell { positions, indices }.
export function extrude({ outer, holes = [] }, map, d) {
  const rings = [outer, ...holes];
  const flat = []; for (const r of rings) for (const p of r) flat.push(p);
  const n = flat.length;
  const pos = new Array(n * 6);
  flat.forEach((p, i) => { const q = map(p[0], p[1]); pos[3 * i] = q[0]; pos[3 * i + 1] = q[1]; pos[3 * i + 2] = q[2]; pos[3 * (n + i)] = q[0] + d[0]; pos[3 * (n + i) + 1] = q[1] + d[1]; pos[3 * (n + i) + 2] = q[2] + d[2]; });
  const faces = ShapeUtils.triangulateShape(outer.map((p) => new Vector2(p[0], p[1])), holes.map((h) => h.map((p) => new Vector2(p[0], p[1]))));
  // keep the cap winding counter-clockwise in (u, v)
  let tot = 0; for (const [a, b, c] of faces) tot += (flat[b][0] - flat[a][0]) * (flat[c][1] - flat[a][1]) - (flat[b][1] - flat[a][1]) * (flat[c][0] - flat[a][0]);
  const idx = [];
  for (const [a0, b0, c0] of faces) { const [a, b, c] = tot >= 0 ? [a0, b0, c0] : [a0, c0, b0]; idx.push(a + n, b + n, c + n, a, c, b); }
  let o = 0;
  for (const r of rings) { for (let i = 0; i < r.length; i++) { const a = o + i, b = o + ((i + 1) % r.length); idx.push(a, b, b + n, a, b + n, a + n); } o += r.length; }
  // if map + d form a left-handed frame, every face is inside out: flip
  const m0 = map(0, 0), mu = map(1, 0), mv = map(0, 1);
  const U = [mu[0] - m0[0], mu[1] - m0[1], mu[2] - m0[2]], V = [mv[0] - m0[0], mv[1] - m0[1], mv[2] - m0[2]];
  const det = (U[1] * V[2] - U[2] * V[1]) * d[0] + (U[2] * V[0] - U[0] * V[2]) * d[1] + (U[0] * V[1] - U[1] * V[0]) * d[2];
  if (det < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  return { positions: pos, indices: idx };
}

export function roundedRect(x0, y0, x1, y1, r, seg = 8) {
  r = Math.max(0, Math.min(r, (x1 - x0) / 2 - 0.01, (y1 - y0) / 2 - 0.01));
  if (r < 0.05) return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const p = [];
  const corner = (cx, cy, a0) => { for (let i = 0; i <= seg; i++) { const a = a0 + (i / seg) * (Math.PI / 2); p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
  corner(x1 - r, y0 + r, -Math.PI / 2); corner(x1 - r, y1 - r, 0); corner(x0 + r, y1 - r, Math.PI / 2); corner(x0 + r, y0 + r, Math.PI);
  return clean(p);
}
export const circle = (cx, cy, r, seg = 40) => Array.from({ length: seg }, (_, i) => [cx + r * Math.cos((-i / seg) * 2 * Math.PI), cy + r * Math.sin((-i / seg) * 2 * Math.PI)]); // clockwise

// ---------- text layout ----------
// fonts: parsed opentype fonts of one family (subset files). Returns glyph shapes in mm with the baseline of the
// first line at y = 0, or throws an Error with a plain-English message.
export function layoutText(fonts, lines, { height, spacing = 0, lineGap = 1.5, align = 'center' }) {
  const main = fonts[0];
  const H = main.charToGlyph('H').getBoundingBox();
  const s = height / (H.y2 - H.y1 || main.unitsPerEm * 0.7); // letter height = height of a capital H
  const missing = new Set();
  const pick = (ch) => { for (const f of fonts) { const i = f.charToGlyphIndex(ch); if (i > 0) return { f, g: f.glyphs.get(i) }; } return null; };
  const rows = lines.map((line, li) => {
    const shapes = []; let x = 0, prev = null;
    for (const ch of Array.from(line)) {
      if (ch === '\t') { x += height * 0.5; prev = null; continue; }
      const gg = pick(ch);
      if (!gg) { if (/\s/.test(ch)) { x += height * 0.3; prev = null; } else missing.add(ch); continue; }
      if (prev && prev.f === gg.f) { try { x += gg.f.getKerningValue(prev.g, gg.g) * s; } catch (_) {} }
      const cs = flatten(gg.g.path.commands, s, x, -li * height * lineGap);
      shapes.push(...shapesOf(cs));
      x += (gg.g.advanceWidth || 0) * s + spacing;
      prev = gg;
    }
    return { shapes, width: Math.max(0, x - spacing) };
  });
  if (missing.size) throw new Error(`The font "${fonts.label || 'selected'}" has no letter for: ${[...missing].join(' ')} — remove ${missing.size === 1 ? 'it' : 'them'} or pick another font.`);
  // align each line on its advance width
  const maxW = Math.max(...rows.map((r) => r.width));
  const shapes = [];
  for (const r of rows) {
    const dx = align === 'left' ? 0 : align === 'right' ? maxW - r.width : (maxW - r.width) / 2;
    for (const sh of r.shapes) shapes.push({ outer: sh.outer.map(([u, v]) => [u + dx, v]), holes: sh.holes.map((h) => h.map(([u, v]) => [u + dx, v])) });
  }
  if (!shapes.length) throw new Error('Type at least one letter or number.');
  return { shapes, bounds: boundsOf(shapes), scale: s };
}
export function boundsOf(shapes) {
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const s of shapes) for (const [u, v] of s.outer) { if (u < b.x0) b.x0 = u; if (u > b.x1) b.x1 = u; if (v < b.y0) b.y0 = v; if (v > b.y1) b.y1 = v; }
  return b;
}
export const splitLines = (text) => String(text || '').replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).filter((l, i, a) => l || (i > 0 && i < a.length - 1));
const num = (v, lo, hi, def) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; };

// ---------- 3D text ----------
// opts: { text, height, depth, spacing, align, base: 'plate'|'bar'|'none', margin, thickness, radius }
// → { parts: [{ name, shells: [{positions, indices}] }] }
export function buildText(fonts, o) {
  const lines = splitLines(o.text);
  if (!lines.length || !lines.join('').trim()) throw new Error('Type some text first.');
  const height = num(o.height, 2, 500, 20), depth = num(o.depth, 0.2, 200, 5);
  const L = layoutText(fonts, lines, { height, spacing: num(o.spacing, -height, height * 2, 0), align: o.align, lineGap: 1.5 });
  const b = L.bounds, base = o.base || 'plate';
  const T = base === 'plate' ? num(o.thickness, 0.4, 50, 2) : 0;
  const text = L.shapes.map((sh) => extrude(sh, (u, v) => [u - b.x0, v - b.y0, T], [0, 0, depth]));
  const parts = [];
  if (base === 'plate') {
    const m = num(o.margin, 0, 200, 4);
    const outer = roundedRect(-m, -m, b.x1 - b.x0 + m, b.y1 - b.y0 + m, num(o.radius, 0, 100, 3));
    parts.push({ name: 'plate', shells: [extrude({ outer }, (u, v) => [u, v, 0], [0, 0, T])] });
  } else if (base === 'bar') {
    // a bar along the baseline of each line joins the letters into one piece
    const bh = Math.max(1.5, height * 0.18);
    lines.forEach((_, li) => {
      const y = -li * height * 1.5 - b.y0;
      text.push(extrude({ outer: [[0, y - bh * 0.4], [b.x1 - b.x0, y - bh * 0.4], [b.x1 - b.x0, y + bh * 0.6], [0, y + bh * 0.6]] }, (u, v) => [u, v, 0], [0, 0, depth]));
    });
  }
  parts.push({ name: 'text', shells: text });
  return { parts };
}

// ---------- name plate ----------
// opts: { name, line2, height, raise, thickness, margin, radius, style: 'desk'|'tag', hole, holeD, tilt }
export function buildNamePlate(fonts, o) {
  const l1 = String(o.name || '').trim(), l2 = String(o.line2 || '').trim();
  if (!l1 && !l2) throw new Error('Type a name first.');
  const height = num(o.height, 3, 200, 14), raise = num(o.raise, 0.4, 20, 1.5), T = num(o.thickness, 0.8, 30, 3);
  const m = num(o.margin, 1, 100, 6), r = num(o.radius, 0, 50, 3);
  // line 1 at full height, line 2 at 55 %
  const a = l1 ? layoutText(fonts, [l1], { height }) : null;
  const h2 = height * 0.55;
  const bb = l2 ? layoutText(fonts, [l2], { height: h2 }) : null;
  const shapes = [];
  const add = (lay, dy) => { const c = (lay.bounds.x0 + lay.bounds.x1) / 2; for (const sh of lay.shapes) shapes.push({ outer: sh.outer.map(([u, v]) => [u - c, v + dy]), holes: sh.holes.map((h) => h.map(([u, v]) => [u - c, v + dy])) }); };
  if (a) add(a, 0);
  if (bb) add(bb, a ? a.bounds.y0 - bb.bounds.y1 - height * 0.35 : 0);
  const b = boundsOf(shapes);
  const W = b.x1 - b.x0 + 2 * m, Hh = b.y1 - b.y0 + 2 * m;
  const at = (sh, dx, dy) => ({ outer: sh.outer.map(([u, v]) => [u + dx, v + dy]), holes: sh.holes.map((h) => h.map(([u, v]) => [u + dx, v + dy])) });
  const parts = [];
  if (o.style === 'desk') {
    // A solid wedge standing on its base: the front face leans back, `tilt` = angle between face and table (e.g. 65°).
    // Cross-section in (y, z): front face from (0, 0) up to (c, H), flat top `thickness` wide, vertical back.
    const th = (num(o.tilt, 50, 80, 65) * Math.PI) / 180;
    const L = Hh, c = L * Math.cos(th), H = L * Math.sin(th);
    const sec = [[0, 0], [c + T, 0], [c + T, H], [c, H]]; // CCW in (y, z)
    parts.push({ name: 'plate', shells: [extrude({ outer: sec }, (u, v) => [0, u, v], [W, 0, 0])] });
    // text on the face: (u, v) → x = u, slope position v; raised along a direction 45° above horizontal (no overhang
    // steeper than 45°, so the letters print without supports), sized so the letters stand `raise` mm off the face.
    const n = [0, -Math.sin(th), Math.cos(th)], dir = [0, -Math.SQRT1_2, Math.SQRT1_2];
    const k = raise / (n[1] * dir[1] + n[2] * dir[2]);
    const face = (u, v) => [u, v * Math.cos(th), v * Math.sin(th)];
    parts.push({ name: 'text', shells: shapes.map((sh) => extrude(at(sh, m - b.x0, m - b.y0), face, [0, dir[1] * k, dir[2] * k])) });
  } else {
    const hole = !!o.hole, hd = num(o.holeD, 2, 30, 5);
    const wall = Math.max(2.5, m * 0.5); // material left of the key ring hole
    const extra = hole ? hd + wall : 0; // the plate grows to the left to make room for the hole
    const PH = hole ? Math.max(Hh, hd + 2 * wall) : Hh, up = (PH - Hh) / 2; // tall enough to keep material above and below the hole
    const outer = roundedRect(-extra, 0, W, PH, r);
    const holes = hole ? [circle(-extra + wall + hd / 2, PH / 2, hd / 2)] : [];
    parts.push({ name: 'plate', shells: [extrude({ outer, holes }, (u, v) => [u + extra, v, 0], [0, 0, T])] });
    parts.push({ name: 'text', shells: shapes.map((sh) => extrude(at(sh, m - b.x0 + extra, m - b.y0 + up), (u, v) => [u, v, T], [0, 0, raise])) });
  }
  return { parts };
}

// merge shells → one { positions, indices }
export function merge(shells) {
  let np = 0, ni = 0; for (const s of shells) { np += s.positions.length; ni += s.indices.length; }
  const positions = new Float32Array(np), indices = new Uint32Array(ni); let po = 0, io = 0;
  for (const s of shells) { positions.set(s.positions, po); for (let i = 0; i < s.indices.length; i++) indices[io + i] = s.indices[i] + po / 3; po += s.positions.length; io += s.indices.length; }
  return { positions, indices };
}

// THREE group with one mesh per part (used by text.js and nameplate.js). The part colours are vertex colours on one
// white material, so OBJ export stays a single plain .obj (with per-vertex colours) instead of a .zip with .mtl.
export function toObject(THREE, { parts }) {
  const g = new THREE.Group();
  const colors = { plate: 0xd9dde3, text: 0x1f6feb };
  for (const p of parts) {
    const { positions, indices } = merge(p.shells);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setIndex(new THREE.BufferAttribute(indices, 1));
    // no normals: flat shading in the preview, and glTF viewers compute flat normals themselves (keeps OBJ/GLB small)
    const c = new THREE.Color(colors[p.name] || 0x8aa4c8), col = new Float32Array(positions.length);
    for (let i = 0; i < col.length; i += 3) { col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.6, flatShading: true }));
    mesh.name = p.name; g.add(mesh);
  }
  return g;
}

// ---------- form (browser only) ----------
// fields: [{ id, label, type: 'text'|'textarea'|'number'|'select'|'check', value, options: [[value, label]], min, max, step, when: (vals) => bool }]
export function form(el, key, fields, onChange) {
  if (!document.getElementById('tg-style')) {
    const st = document.createElement('style'); st.id = 'tg-style';
    st.textContent = '.tg{display:flex;flex-wrap:wrap;gap:.6rem 1rem;align-items:flex-end;width:100%}.tg label{display:flex;flex-direction:column;gap:.2rem;font-size:.85rem;color:var(--muted)}'
      + '.tg input,.tg select,.tg textarea{font:inherit;color:var(--ink);padding:.45rem .5rem;border-radius:8px;border:1px solid var(--line);background:#fff}.tg input[type=number]{width:6.5rem}'
      + '.tg .tg-wide{flex:1 1 16rem;min-width:0}.tg .tg-wide input,.tg .tg-wide textarea{width:100%;min-width:0;resize:vertical}.tg label.tg-check{flex-direction:row;align-items:center;gap:.4rem;padding-bottom:.5rem}'
      + '@media(max-width:640px){.tg input[type=number]{width:5.6rem}.tg select{max-width:100%}}';
    document.head.appendChild(st);
  }
  const box = document.createElement('div'); box.className = 'tg';
  const els = {};
  for (const f of fields) {
    const lab = document.createElement('label');
    let inp;
    if (f.type === 'select') { inp = document.createElement('select'); inp.innerHTML = f.options.map(([v, t]) => `<option value="${v}">${t}</option>`).join(''); inp.value = f.value; }
    else if (f.type === 'textarea') { inp = document.createElement('textarea'); inp.rows = 2; inp.value = f.value; }
    else { inp = document.createElement('input'); inp.type = f.type === 'check' ? 'checkbox' : f.type; if (f.type === 'check') inp.checked = !!f.value; else inp.value = f.value; for (const k of ['min', 'max', 'step', 'maxLength', 'placeholder']) if (f[k] !== undefined) inp[k] = f[k]; }
    inp.id = key + '-' + f.id;
    if (f.type === 'check') { lab.className = 'tg-check'; lab.append(inp, document.createTextNode(f.label)); }
    else { if (f.type === 'text' || f.type === 'textarea') lab.className = 'tg-wide'; lab.append(document.createTextNode(f.label), inp); }
    els[f.id] = { f, inp, lab };
    box.appendChild(lab);
  }
  el.appendChild(box);
  const values = () => { const v = {}; for (const k in els) { const { f, inp } = els[k]; v[k] = f.type === 'check' ? inp.checked : f.type === 'number' ? Number(inp.value) : inp.value; } return v; };
  const sync = () => { const v = values(); for (const k in els) if (els[k].f.when) els[k].lab.hidden = !els[k].f.when(v); };
  for (const k in els) els[k].inp.addEventListener(['select', 'check'].includes(els[k].f.type) ? 'change' : 'input', () => { sync(); onChange(); });
  sync();
  return values;
}
export const fontOptions = () => FONTS.map((f) => [f.id, f.name]);
export async function fontsFor(id) { const fonts = await loadFont(id); fonts.label = (FONTS.find((f) => f.id === id) || FONTS[0]).name; return fonts; }
export const slug = (s, d) => (String(s || '').normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).toLowerCase() || d);
