// Image → printable relief (height map). Pure function, no three.js, so it can be unit-tested in Node.
// h[w*row + col] in 0..1 is the height factor of each sample (row 0 = top of the picture).
// Builds one closed, outward-facing solid: a top surface (base + relief × h), four side walls and a flat bottom.
// Units are millimetres; the model lies in the XY plane with Z up, picture upright when seen from above.
//
// Lithophane options (all off by default, so plain reliefs come out exactly as before):
//   shape: 'flat' | 'curved' | 'cylinder', angleDeg (curved only), frameMM (border at full thickness), upright (flat only).
//   See buildShaped() below.
export function buildRelief(h, w, rows, { widthMM = 100, baseMM = 1, reliefMM = 2, shape = 'flat', frameMM = 0, angleDeg = 120, upright = false } = {}) {
  if (shape !== 'flat' || frameMM > 0 || upright) return buildShaped(h, w, rows, { widthMM, baseMM, reliefMM, shape, frameMM, angleDeg, upright });
  if (w < 2 || rows < 2) throw new Error('image too small');
  const step = widthMM / (w - 1);
  const nTop = w * rows;
  // boundary loop (counter-clockwise seen from +Z): along y = 0, up x = max, back along y = max, down x = 0
  const loop = [];
  const at = (c, rFromBottom) => (rows - 1 - rFromBottom) * w + c; // grid index of column c, row counted from the bottom
  for (let c = 0; c < w - 1; c++) loop.push(at(c, 0));
  for (let r = 0; r < rows - 1; r++) loop.push(at(w - 1, r));
  for (let c = w - 1; c > 0; c--) loop.push(at(c, rows - 1));
  for (let r = rows - 1; r > 0; r--) loop.push(at(0, r));
  const nLoop = loop.length;

  // vertices: top grid, bottom copy of the boundary loop, one bottom centre point
  const pos = new Float32Array((nTop + nLoop + 1) * 3);
  for (let row = 0; row < rows; row++) {
    for (let c = 0; c < w; c++) {
      const i = row * w + c, k = i * 3;
      pos[k] = c * step; pos[k + 1] = (rows - 1 - row) * step; pos[k + 2] = baseMM + reliefMM * h[i];
    }
  }
  for (let j = 0; j < nLoop; j++) {
    const s = loop[j] * 3, k = (nTop + j) * 3;
    pos[k] = pos[s]; pos[k + 1] = pos[s + 1]; pos[k + 2] = 0;
  }
  const centre = nTop + nLoop;
  pos[centre * 3] = widthMM / 2; pos[centre * 3 + 1] = (rows - 1) * step / 2; pos[centre * 3 + 2] = 0;

  const idx = new Uint32Array(((w - 1) * (rows - 1) * 2 + nLoop * 2 + nLoop) * 3);
  let t = 0;
  const tri = (a, b, c) => { idx[t++] = a; idx[t++] = b; idx[t++] = c; };
  // top surface, normals +Z
  for (let rb = 0; rb < rows - 1; rb++) {
    for (let c = 0; c < w - 1; c++) {
      const a = at(c, rb), b = at(c + 1, rb), d = at(c + 1, rb + 1), e = at(c, rb + 1);
      tri(a, b, d); tri(a, d, e);
    }
  }
  // side walls, normals outward
  for (let j = 0; j < nLoop; j++) {
    const j2 = (j + 1) % nLoop;
    const T0 = loop[j], T1 = loop[j2], B0 = nTop + j, B1 = nTop + j2;
    tri(B0, B1, T1); tri(B0, T1, T0);
  }
  // bottom, normals -Z (fan from the centre; the outline is a rectangle, so the fan is valid)
  for (let j = 0; j < nLoop; j++) tri(centre, nTop + (j + 1) % nLoop, nTop + j);
  return { positions: pos, indices: idx, size: [widthMM, (rows - 1) * step, baseMM + reliefMM] };
}

// Lithophane shapes. The picture is first laid out as a height field in "panel" coordinates
// (u = across the picture, v = up the picture, t = thickness 0..base+relief), then bent:
//   flat:      lying in XY, relief up (+Z), as buildRelief(); with upright, standing in XZ with the relief facing -Y.
//   curved:    bent around a vertical cylinder axis over angleDeg. The inner (concave) face is a smooth arc of radius
//              R = width / angle; the relief is on the outer (convex) face at radius R + t.
//   cylinder:  the same over 360° (a closed tube, e.g. a lamp shade); the picture's left and right edges meet at the back.
// Viewing side: every shape is meant to be looked at from the relief side with the light behind the panel
// (inside the curve / tube). Seen from there, i.e. from -Y looking towards +Y, the picture reads correctly (not mirrored).
// The curved and upright shapes stand on z = 0 with the picture's top up, so they print upright as exported.
// frameMM: a border at full thickness (base + relief) around the picture (top and bottom only on a cylinder);
// widthMM is the overall width (arc length at the inner radius for curved / cylinder) including the border.
function buildShaped(h, w, rows, { widthMM: W, baseMM, reliefMM, shape, frameMM, angleDeg, upright }) {
  const wrap = shape === 'cylinder', curved = shape === 'curved';
  if (w < 3 || rows < 2) throw new Error('image too small');
  const F = Math.min(Math.max(0, frameMM || 0), W / 4);
  // columns / rows of the height field: [position in mm, picture column/row or -1 for the frame]
  const xs = [], ys = [];
  let pix; // size of one picture pixel in mm
  if (wrap) { pix = W / w; for (let c = 0; c < w; c++) xs.push([c * pix, c]); }
  else if (F > 0) {
    pix = (W - 2 * F) / w;
    xs.push([0, -1], [F, -1]); for (let c = 0; c < w; c++) xs.push([F + (c + 0.5) * pix, c]); xs.push([W - F, -1], [W, -1]);
  } else { pix = W / (w - 1); for (let c = 0; c < w; c++) xs.push([c * pix, c]); }
  if (F > 0) {
    // rows counted from the bottom; picture row index counted from the top
    ys.push([0, -1], [F, -1]); for (let j = 0; j < rows; j++) ys.push([F + (j + 0.5) * pix, rows - 1 - j]); ys.push([F + rows * pix, -1], [2 * F + rows * pix, -1]);
  } else for (let j = 0; j < rows; j++) ys.push([j * pix, rows - 1 - j]);
  const nx = xs.length, ny = ys.length, nTop = nx * ny;
  const g = (i, j) => j * nx + i;

  // panel-coordinate vertices: top (relief) grid, then the back face vertices (t = 0)
  const U = [], V = [], Tt = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const [x, c] = xs[i], [y, r] = ys[j];
    U.push(x); V.push(y); Tt.push(baseMM + reliefMM * (c < 0 || r < 0 ? 1 : h[r * w + c]));
  }
  const back = new Int32Array(nTop).fill(-1); // top grid index -> back vertex
  const addBack = (k) => { if (back[k] < 0) { back[k] = U.length; U.push(U[k]); V.push(V[k]); Tt.push(0); } return back[k]; };
  const idx = [];
  const tri = (a, b, c) => idx.push(a, b, c);
  // relief face, normals +t (same diagonal as buildRelief)
  const cols = wrap ? nx : nx - 1;
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < cols; i++) {
    const i2 = (i + 1) % nx; const a = g(i, j), b = g(i2, j), d = g(i2, j + 1), e = g(i, j + 1);
    tri(a, b, d); tri(a, d, e);
  }
  const wall = (T0, T1) => { const B0 = addBack(T0), B1 = addBack(T1); tri(B0, B1, T1); tri(B0, T1, T0); };
  // back face strip between columns i and i2 (a planar rectangle after bending), normals -t
  const strip = (i, i2) => { const p00 = addBack(g(i, 0)), p10 = addBack(g(i2, 0)), p11 = addBack(g(i2, ny - 1)), p01 = addBack(g(i, ny - 1)); tri(p00, p11, p10); tri(p00, p01, p11); };
  if (wrap) {
    for (let i = 0; i < nx; i++) { const i2 = (i + 1) % nx; wall(g(i, 0), g(i2, 0)); wall(g(i2, ny - 1), g(i, ny - 1)); strip(i, i2); }
  } else {
    // boundary loop, counter-clockwise seen from +t
    const loop = [];
    for (let i = 0; i < nx - 1; i++) loop.push(g(i, 0));
    for (let j = 0; j < ny - 1; j++) loop.push(g(nx - 1, j));
    for (let i = nx - 1; i > 0; i--) loop.push(g(i, ny - 1));
    for (let j = ny - 1; j > 0; j--) loop.push(g(0, j));
    for (let k = 0; k < loop.length; k++) wall(loop[k], loop[(k + 1) % loop.length]);
    for (let i = 1; i < nx - 2; i++) strip(i, i + 1);
    // end strips also hold the side walls' vertices: fan from a corner that is not on that side
    const fan = (apex, seq) => { for (let k = 0; k < seq.length - 1; k++) tri(apex, seq[k + 1], seq[k]); };
    const left = [g(1, ny - 1)]; for (let j = ny - 1; j >= 0; j--) left.push(g(0, j));
    fan(back[g(1, 0)], left.map(addBack));
    const right = []; for (let j = 0; j < ny; j++) right.push(g(nx - 1, j)); right.push(g(nx - 2, ny - 1));
    fan(back[g(nx - 2, 0)], right.map(addBack));
  }

  // bend
  const n = U.length, pos = new Float32Array(n * 3);
  const A = wrap ? 2 * Math.PI : curved ? Math.min(Math.max(angleDeg, 10), 350) * Math.PI / 180 : 0;
  const R = A ? W / A : 0;
  for (let k = 0; k < n; k++) {
    let x, y, z;
    if (A) { const th = -Math.PI / 2 - A / 2 + U[k] / R, r = R + Tt[k]; x = r * Math.cos(th); y = r * Math.sin(th); z = V[k]; }
    else if (upright) { x = U[k]; y = -Tt[k]; z = V[k]; } // rotated 90° about X: picture up = +Z, relief towards -Y
    else { x = U[k]; y = V[k]; z = Tt[k]; }
    pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z;
  }
  // move to x, y >= 0 (z already starts at 0)
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < n * 3; k++) { const a = k % 3; if (pos[k] < min[a]) min[a] = pos[k]; if (pos[k] > max[a]) max[a] = pos[k]; }
  for (let k = 0; k < n * 3; k += 3) { pos[k] -= min[0]; pos[k + 1] -= min[1]; }
  return { positions: pos, indices: Uint32Array.from(idx), size: [max[0] - min[0], max[1] - min[1], max[2] - min[2]], radius: R };
}

// RGBA pixels → height factors. darkHigh: dark pixels become the raised part (logos on white, lithophanes).
// Transparent pixels are treated as background (height 0). The result is stretched to 0..1.
export function heights(rgba, darkHigh = true) {
  const n = rgba.length / 4, h = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = rgba[i * 4], g = rgba[i * 4 + 1], b = rgba[i * 4 + 2], a = rgba[i * 4 + 3] / 255;
    const light = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    h[i] = a * (darkHigh ? 1 - light : light);
  }
  // Stretch to the full range so the most raised pixel reaches exactly base + relief height
  // (a logo drawn in dark grey should still be as tall as the user asked).
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < n; i++) { if (h[i] < lo) lo = h[i]; if (h[i] > hi) hi = h[i]; }
  if (hi - lo > 1e-3) for (let i = 0; i < n; i++) h[i] = (h[i] - lo) / (hi - lo);
  return h;
}

// ---------- outline extrude (png-to-stl) ----------
// A logo / icon / silhouette becomes a solid of even height: flat bottom, flat top, vertical walls along the outline.

// Otsu's threshold of a 256-bin histogram: the level t that best splits it into two classes (≤ t and > t).
export function otsu(hist) {
  let total = 0, sum = 0;
  for (let i = 0; i < 256; i++) { total += hist[i]; sum += i * hist[i]; }
  let wB = 0, sumB = 0, best = -1, t = 127;
  for (let i = 0; i < 256; i++) {
    wB += hist[i]; if (!wB) continue;
    const wF = total - wB; if (!wF) break;
    sumB += i * hist[i];
    const v = wB * wF * (sumB / wB - (sum - sumB) / wF) ** 2;
    if (v > best) { best = v; t = i; }
  }
  return t;
}

// RGBA pixels → shape mask (1 = part of the shape). A pixel belongs to the shape if it is opaque (alpha ≥ 50 %) and
// darker than the threshold (lighter with invert). threshold null = automatic: a picture with transparent pixels is
// cut along its transparency alone (invert then takes the transparent part, e.g. for a stencil); otherwise Otsu's
// threshold of the opaque pixels' brightness is used. alpha: force (true / false) or detect (null) transparency.
// Returns { mask, threshold (null when cut by transparency), alpha (picture has transparency) }.
export function shapeMask(rgba, { threshold = null, invert = false, alpha = null } = {}) {
  const n = rgba.length / 4, mask = new Uint8Array(n);
  let transparent = 0; for (let i = 0; i < n; i++) if (rgba[i * 4 + 3] < 128) transparent++;
  const hasAlpha = alpha === null ? transparent > 0 : alpha;
  if (hasAlpha && threshold === null) {
    for (let i = 0; i < n; i++) mask[i] = (rgba[i * 4 + 3] >= 128) !== invert ? 1 : 0;
    return { mask, threshold: null, alpha: true };
  }
  const lum = new Uint8Array(n);
  for (let i = 0; i < n; i++) lum[i] = Math.round(0.2126 * rgba[i * 4] + 0.7152 * rgba[i * 4 + 1] + 0.0722 * rgba[i * 4 + 2]);
  let t = threshold;
  if (t === null) { const hist = new Float64Array(256); for (let i = 0; i < n; i++) if (rgba[i * 4 + 3] >= 128) hist[lum[i]]++; t = otsu(hist); }
  for (let i = 0; i < n; i++) mask[i] = rgba[i * 4 + 3] >= 128 && (invert ? lum[i] > t : lum[i] <= t) ? 1 : 0;
  return { mask, threshold: t, alpha: hasAlpha };
}

// Number of separate parts (4-connected groups of shape pixels; pixels touching only at a corner are separate,
// as in the extruded solid).
export function countParts(mask, w, rows) {
  const seen = new Uint8Array(mask.length), stack = new Int32Array(mask.length); let parts = 0;
  for (let s = 0; s < mask.length; s++) {
    if (!mask[s] || seen[s]) continue;
    parts++; let top = 0; stack[top++] = s; seen[s] = 1;
    while (top) {
      const i = stack[--top], x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < mask.length && mask[j] && !seen[j]) { seen[j] = 1; stack[top++] = j; }
    }
  }
  return parts;
}

// Share (0..1) of shape pixels that lie in no k × k square of shape pixels, i.e. in lines thinner than k pixels
// (a morphological opening). Used to warn about lines too thin to print.
export function thinShare(mask, w, rows, k) {
  if (k <= 1) return 0;
  const W = w + 1, S = new Int32Array(W * (rows + 1));
  for (let y = 0; y < rows; y++) for (let x = 0; x < w; x++) S[(y + 1) * W + x + 1] = mask[y * w + x] + S[y * W + x + 1] + S[(y + 1) * W + x] - S[y * W + x];
  const box = (A, x0, y0, x1, y1) => A[y1 * W + x1] - A[y0 * W + x1] - A[y1 * W + x0] + A[y0 * W + x0];
  // full squares, by their top-left pixel, as a second integral image
  const F = new Int32Array(W * (rows + 1));
  for (let y = 0; y < rows; y++) for (let x = 0; x < w; x++) {
    const f = x + k <= w && y + k <= rows && box(S, x, y, x + k, y + k) === k * k ? 1 : 0;
    F[(y + 1) * W + x + 1] = f + F[y * W + x + 1] + F[(y + 1) * W + x] - F[y * W + x];
  }
  let total = 0, thin = 0;
  for (let y = 0; y < rows; y++) for (let x = 0; x < w; x++) {
    if (!mask[y * w + x]) continue; total++;
    if (!box(F, Math.max(0, x - k + 1), Math.max(0, y - k + 1), x + 1, y + 1)) thin++;
  }
  return total ? thin / total : 0;
}

// Shape mask (w × rows, row 0 = top of the picture) → one closed, outward-facing mesh.
// The shape is cropped to its bounding box and scaled to widthMM wide; it stands from z = 0 (or on the plate) to
// heightMM above that. Holes stay open; separate islands are separate closed solids in the same mesh.
// plate: a rectangular plate (plateMM thick, marginMM around the shape) under everything, fused with the shape
// into one solid, so separate islands become one piece.
//
// Faces are built row by row from runs of equal cells (no T-junctions: each run's top and bottom edges are split
// wherever a run of the neighbouring row starts or ends, and the two rows share exactly those points). Where two
// shape pixels touch only at a corner, each gets its own copy of that corner pulled 0.01 mm towards its centre
// (as in src/gen/qr.js), so every edge is shared by exactly two triangles.
const EXTRUDE_EPS = 0.01; // mm
export function buildExtrude(mask, w, rows, { widthMM = 80, heightMM = 3, plate = false, plateMM = 1, marginMM = 3 } = {}) {
  // cells (cx, cy), cy counted from the bottom; M = 1 for shape cells
  const M = (cx, cy) => (cx >= 0 && cy >= 0 && cx < w && cy < rows && mask[(rows - 1 - cy) * w + cx] === 1 ? 1 : 0);
  let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
  for (let cy = 0; cy < rows; cy++) for (let cx = 0; cx < w; cx++) if (M(cx, cy)) { if (cx < bx0) bx0 = cx; if (cx + 1 > bx1) bx1 = cx + 1; if (cy < by0) by0 = cy; if (cy + 1 > by1) by1 = cy + 1; }
  if (bx0 === Infinity) throw new Error('no shape found in the picture');
  const s = widthMM / (bx1 - bx0);
  const m = plate ? Math.max(1, Math.round(marginMM / s)) : 0;
  const X0 = bx0 - m, X1 = bx1 + m, Y0 = by0 - m, Y1 = by1 + m;
  const e = Math.min(EXTRUDE_EPS, 0.1 * s) / s; // corner pull-back in cell units
  const Z = plate ? [0, plateMM, plateMM + heightMM] : [0, 0, heightMM]; // levels: bottom, plate top / shape bottom, top

  // runs per row (cy = Y0 … Y1 − 1): [x0, x1, isShape], covering X0 … X1; and the sorted run ends of each row
  const runs = [], ends = [];
  for (let cy = Y0; cy < Y1; cy++) {
    const r = []; let x = X0;
    while (x < X1) { const v = M(x, cy); let x2 = x + 1; while (x2 < X1 && M(x2, cy) === v) x2++; r.push([x, x2, v]); x = x2; }
    runs.push(r); ends.push(r.map((q) => q[0]).concat(X1));
  }
  const endsOf = (cy) => (cy >= Y0 && cy < Y1 ? ends[cy - Y0] : []);
  const inside = (arr, a, b) => { const o = []; for (const x of arr) if (x > a && x < b) o.push(x); return o; };

  const pos = [], idx = [], ids = new Map();
  const NX = X1 - X0 + 1, NY = Y1 - Y0 + 1;
  const saddle = (gx, gy) => { const ll = M(gx - 1, gy - 1), lr = M(gx, gy - 1), ul = M(gx - 1, gy), ur = M(gx, gy); return ll === ur && lr === ul && ll !== lr; };
  // vertex at grid point (gx, gy) on level L; at a saddle, the copy that belongs to shape cell (cx, cy)
  const vert = (gx, gy, cx, cy, L) => {
    const sd = saddle(gx, gy), q = sd ? 1 + (cx >= gx ? 1 : 0) + (cy >= gy ? 2 : 0) : 0;
    const key = (((L * NY) + gy - Y0) * NX + gx - X0) * 5 + q;
    let v = ids.get(key);
    if (v === undefined) {
      let x = gx, y = gy;
      if (sd) { x += cx >= gx ? e : -e; y += cy >= gy ? e : -e; }
      v = pos.length / 3; ids.set(key, v); pos.push((x - X0) * s, (y - Y0) * s, Z[L]);
    }
    return v;
  };
  // vertices at a corner of a run whose corner cell is (cx, cy). A shape cell has one; an empty (plate) cell at a
  // saddle touches the copies of both shape cells: [horizontal neighbour, vertical neighbour] on the left end of a
  // run, [vertical, horizontal] on the right end (that is the left-to-right order along the edge).
  const corner = (gx, gy, cx, cy, isShape, L) => {
    if (isShape || !saddle(gx, gy)) return [vert(gx, gy, cx, cy, L)];
    const h = vert(gx, gy, gx > cx ? cx + 1 : cx - 1, cy, L), v = vert(gx, gy, cx, gy > cy ? cy + 1 : cy - 1, L);
    return gx > cx ? [v, h] : [h, v];
  };
  // face of one run: zig-zag strip between its bottom edge B and top edge T (both left to right)
  const face = (x0, x1, cy, isShape, L, up) => {
    const B = [...corner(x0, cy, x0, cy, isShape, L), ...inside(endsOf(cy - 1), x0, x1).map((gx) => vert(gx, cy, gx, cy, L)), ...corner(x1, cy, x1 - 1, cy, isShape, L)];
    const T = [...corner(x0, cy + 1, x0, cy, isShape, L), ...inside(endsOf(cy + 1), x0, x1).map((gx) => vert(gx, cy + 1, gx, cy, L)), ...corner(x1, cy + 1, x1 - 1, cy, isShape, L)];
    const tri = up ? (a, b, c) => idx.push(a, b, c) : (a, b, c) => idx.push(a, c, b);
    let i = 0, j = 0;
    while (i < B.length - 1 || j < T.length - 1) {
      if (j === T.length - 1 || (i < B.length - 1 && pos[B[i + 1] * 3] <= pos[T[j + 1] * 3])) { tri(B[i], B[i + 1], T[j]); i++; }
      else { tri(B[i], T[j + 1], T[j]); j++; }
    }
  };
  // vertical wall under the directed edge a → b (shape on its left), from level L0 to L1
  const wall = (a, b, L0, L1) => {
    const a0 = vert(...a, L0), b0 = vert(...b, L0), b1 = vert(...b, L1), a1 = vert(...a, L1);
    idx.push(a0, b0, b1, a0, b1, a1);
  };
  const SB = plate ? 1 : 0; // level of the shape's bottom
  for (let k = 0; k < runs.length; k++) {
    const cy = Y0 + k;
    for (const [x0, x1, isShape] of runs[k]) {
      if (!isShape) { if (plate) face(x0, x1, cy, false, 1, true); continue; }
      face(x0, x1, cy, true, 2, true);
      if (!plate) face(x0, x1, cy, true, 0, false);
      // walls: left and right ends, and the parts of the bottom / top edge that border empty cells
      wall([x0, cy + 1, x0, cy], [x0, cy, x0, cy], SB, 2);
      wall([x1, cy, x1 - 1, cy], [x1, cy + 1, x1 - 1, cy], SB, 2);
      const P = (gx, gy) => [gx, gy, gx === x1 ? x1 - 1 : gx, cy];
      const bp = [x0, ...inside(endsOf(cy - 1), x0, x1), x1], tp = [x0, ...inside(endsOf(cy + 1), x0, x1), x1];
      for (let i = 0; i < bp.length - 1; i++) if (!M(bp[i], cy - 1)) wall(P(bp[i], cy), P(bp[i + 1], cy), SB, 2);
      for (let i = 0; i < tp.length - 1; i++) if (!M(tp[i], cy + 1)) wall(P(tp[i + 1], cy + 1), P(tp[i], cy + 1), SB, 2);
    }
  }
  if (plate) {
    // plate outline (counter-clockwise), its walls and its bottom (fan from the centre)
    const loop = [[X0, Y0], [X1, Y0]];
    for (let gy = Y0 + 1; gy <= Y1; gy++) loop.push([X1, gy]);
    loop.push([X0, Y1]);
    for (let gy = Y1 - 1; gy > Y0; gy--) loop.push([X0, gy]);
    const P = ([gx, gy]) => [gx, gy, gx, gy];
    for (let k = 0; k < loop.length; k++) wall(P(loop[k]), P(loop[(k + 1) % loop.length]), 0, 1);
    const c = pos.length / 3; pos.push((X1 - X0) * s / 2, (Y1 - Y0) * s / 2, 0);
    for (let k = 0; k < loop.length; k++) idx.push(c, vert(...P(loop[(k + 1) % loop.length]), 0), vert(...P(loop[k]), 0));
  }
  return { positions: new Float32Array(pos), indices: new Uint32Array(idx), size: [(X1 - X0) * s, (Y1 - Y0) * s, Z[2]], cell: s };
}
