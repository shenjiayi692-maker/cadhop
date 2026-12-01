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
