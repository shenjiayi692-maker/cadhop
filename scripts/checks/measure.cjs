// Live check: /stl-dimensions/ — a closed 20 mm cube STL: size, volume, closed mesh, weight, printer fit;
// then Scale inches → mm (508 mm cube: too big for every printer, scale hint shown); then an open mesh (warning).
module.exports = async (c) => {
  const { page, BASE, step, ok, L, loaded, near, fs, path, out } = c;
  const v = (id) => page.$eval('#' + id, (e) => Number(e.dataset.v));
  const cube = (name, open = false) => {
    const P = []; for (const z of [0, 20]) for (const y of [0, 20]) for (const x of [0, 20]) P.push([x, y, z]);
    let I = [0, 2, 3, 0, 3, 1, 4, 5, 7, 4, 7, 6, 0, 1, 5, 0, 5, 4, 2, 6, 7, 2, 7, 3, 0, 4, 6, 0, 6, 2, 1, 3, 7, 1, 7, 5];
    if (open) I = I.slice(6); // drop the bottom face: 10 triangles, a hole
    const n = I.length / 3; const b = Buffer.alloc(84 + n * 50); b.writeUInt32LE(n, 80);
    for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) P[I[t * 3 + k]].forEach((x, d) => b.writeFloatLE(x, 84 + t * 50 + 12 + k * 12 + d * 4));
    const f = path.join(out, name); fs.writeFileSync(f, b); return f;
  };

  await step('STL dimensions: 20 mm cube', async () => {
    const r = await page.goto(BASE + '/stl-dimensions/'); if (r.status() !== 200) throw new Error('status ' + r.status());
    await page.setInputFiles('#file', cube('dim-cube20.stl')); await loaded();
    await page.waitForSelector('#mSize', { timeout: 30000 });
    const size = await page.$eval('#mSize', (e) => [e.dataset.x, e.dataset.y, e.dataset.z].map(Number));
    if (!size.every((s) => near(s, 20, 1e-6))) throw new Error('size ' + size);
    const vol = await v('mVol'), area = await v('mArea');
    if (!near(vol, 8, 1e-6) || !near(area, 24, 1e-6)) throw new Error(JSON.stringify({ vol, area }));
    if (!(await page.$('#mClosed')) || (await page.$('#mOpen'))) throw new Error('closed cube not reported as closed');
    await page.waitForFunction(() => document.querySelectorAll('#mMat option').length > 3, null, { timeout: 10000 });
    await page.selectOption('#mMat', '1.24'); await page.fill('#mInfill', '15');
    const g = await v('mGrams'), solid = await v('mSolid');
    // shell 24 cm² × 0.12 cm = 2.88 cm³ + 15% of 5.12 → 3.648 cm³ × 1.24 = 4.5235 g; solid 8 × 1.24 = 9.92 g
    if (!near(g, 4.5235, 1e-3) || !near(solid, 9.92, 1e-6)) throw new Error(JSON.stringify({ g, solid }));
    const fits = await page.$$eval('#mFit tr[data-fit]', (r) => r.map((x) => x.dataset.fit));
    if (fits.length !== 10 || !fits.every((f) => f === 'asis')) throw new Error('fit ' + fits.join(','));
    ok(L('STL dimensions: 20 mm cube'), `20 × 20 × 20 mm, 8 cm³, 24 cm², closed, PLA 15% ${g.toFixed(2)} g, fits all ${fits.length} printers`);
  });

  await step('STL dimensions: inches → mm', async () => {
    await page.selectOption('#scale', '25.4');
    await page.waitForFunction(() => Number(document.getElementById('mSize').dataset.x) > 500, null, { timeout: 5000 });
    const x = Number(await page.getAttribute('#mSize', 'data-x'));
    if (!near(x, 508, 1e-6)) throw new Error('x ' + x);
    const fits = await page.$$eval('#mFit tr[data-fit]', (r) => r.map((t) => t.dataset.fit));
    if (!fits.every((f) => f === 'no')) throw new Error('508 mm cube should fit nowhere: ' + fits.join(','));
    if (!/fits at \d/.test(await page.textContent('#mFit'))) throw new Error('no "fits at N% scale" hint');
    if (!near(await v('mVol'), 8 * 25.4 ** 3, 1e-6)) throw new Error('volume not scaled');
    ok(L('STL dimensions: inches → mm'), `508 mm cube: too big for all 10 printers, scale hint shown, volume ${Math.round(await v('mVol'))} cm³`);
    await page.selectOption('#scale', 'auto');
  });

  await step('STL dimensions: open mesh warning', async () => {
    await page.setInputFiles('#file', cube('dim-open.stl', true)); await loaded();
    await page.waitForSelector('#mOpen', { timeout: 30000 });
    ok(L('STL dimensions: open mesh warning'), (await page.textContent('#mOpen')).slice(0, 70) + '…');
  });
};
