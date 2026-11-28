// Image → printable relief (height map). Pure function, no three.js, so it can be unit-tested in Node.
// h[w*row + col] in 0..1 is the height factor of each sample (row 0 = top of the picture).
// Builds one closed, outward-facing solid: a top surface (base + relief × h), four side walls and a flat bottom.
// Units are millimetres; the model lies in the XY plane with Z up, picture upright when seen from above.
export function buildRelief(h, w, rows, { widthMM = 100, baseMM = 1, reliefMM = 2 } = {}) {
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
