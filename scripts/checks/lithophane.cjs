// Live check for /lithophane-maker/: a generated photo becomes a flat lithophane with a frame (the page default)
// and a curved one; both STLs must be closed solids of the expected size. Also: the shape controls stay off
// the plain image pages.
module.exports = async (c) => {
  const { page, BASE, step, ok, L, download, stl, out, info, loaded, shown, near, fs, path } = c;
  const photo = async (type) => {
    const bytes = await page.evaluate(async (t) => {
      const cv = document.createElement('canvas'); cv.width = 400; cv.height = 300; const x = cv.getContext('2d');
      const g = x.createRadialGradient(200, 150, 10, 200, 150, 200); g.addColorStop(0, '#fff'); g.addColorStop(1, '#222');
      x.fillStyle = g; x.fillRect(0, 0, 400, 300); x.fillStyle = '#000'; x.fillRect(20, 20, 60, 40); // dark mark top-left
      const b = await new Promise((r) => cv.toBlob(r, t, 0.9)); return Array.from(new Uint8Array(await b.arrayBuffer()));
    }, type);
    const f = path.join(out, type === 'image/png' ? 'litho.png' : 'litho.jpg'); fs.writeFileSync(f, Buffer.from(bytes)); return f;
  };
  // 400 × 300 px at High detail: 400 columns; frame 3 mm → pixel (100 − 6) / 400 mm, height 6 + 300 × that
  const H = 6 + 300 * 94 / 400;

  await step('Lithophane: flat with frame', async () => {
    const r = await page.goto(BASE + '/lithophane-maker/'); if (r.status() !== 200) throw new Error('status ' + r.status());
    if (await shown('reliefWrap')) throw new Error('settings shown before a photo is opened');
    await page.setInputFiles('#file', await photo('image/jpeg')); await loaded();
    for (const id of ['reliefWrap', 'rShapeWrap', 'rFrameWrap']) if (!(await shown(id))) throw new Error(id + ' not shown');
    if (await shown('rAngleWrap')) throw new Error('curve angle shown for a flat lithophane');
    const v = await page.evaluate(() => ['rShape', 'rWidth', 'rFrame', 'rBase', 'rRelief', 'rDetail'].map((i) => document.getElementById(i).value).join(' '));
    if (v !== 'flat 100 3 0.8 2.2 500') throw new Error('defaults: ' + v);
    const s = stl(await download('stl'));
    if (s.open || !near(s.size[0], 100) || !near(s.size[1], 3) || !near(s.size[2], H, 0.1)) throw new Error('STL ' + JSON.stringify(s));
    ok(L('Lithophane: flat with frame'), `closed solid standing upright, ${s.size.join(' × ')} mm, ${s.tris} triangles`);
  });

  await step('Lithophane: curved', async () => {
    await page.selectOption('#rShape', 'curved');
    const sizeIs = (re) => page.waitForFunction((r) => new RegExp(r).test(document.querySelector('#info').textContent), re, { timeout: 60000 });
    await sizeIs(': 87[.,]\\d+ × 26[.,]\\d+ × 76[.,]5 '); // 2 (R + 3) sin 60° × (R + 3 − R cos 60°) × H, R = 100 / (2π/3)
    if (!(await shown('rAngleWrap'))) throw new Error('curve angle not shown');
    const A = 120 * Math.PI / 180, R = 100 / A, T = 3;
    const note = await page.textContent('#rRadius'); if (!note.includes('47.7')) throw new Error('radius note: ' + note);
    const s = stl(await download('stl'));
    const w = 2 * (R + T) * Math.sin(A / 2), d = (R + T) - R * Math.cos(A / 2);
    if (s.open || !near(s.size[0], w, 0.1) || !near(s.size[1], d, 0.2) || !near(s.size[2], H, 0.1)) throw new Error(`STL ${JSON.stringify(s)}, expected ${w.toFixed(2)} × ${d.toFixed(2)} × ${H.toFixed(2)}`);
    // a narrower curve changes the size
    await page.fill('#rAngle', '180');
    await page.waitForFunction(() => /31[.,]8/.test(document.getElementById('rRadius').textContent), null, { timeout: 60000 });
    ok(L('Lithophane: curved'), `closed solid, ${s.size.join(' × ')} mm (120°, inner radius ${R.toFixed(1)} mm); angle change works`);
  });

  await step('Lithophane: cylinder', async () => {
    await page.fill('#rWidth', '200'); await page.selectOption('#rShape', 'cylinder');
    await page.waitForFunction(() => /: 69[.,]\d+ × 69[.,]\d+ /.test(document.querySelector('#info').textContent), null, { timeout: 60000 });
    if (!/63[.,]7/.test(await page.textContent('#rRadius'))) throw new Error('diameter note: ' + (await page.textContent('#rRadius')));
    if (await shown('rAngleWrap')) throw new Error('curve angle shown for a cylinder');
    const s = stl(await download('stl')); const D = 200 / Math.PI + 2 * 3;
    if (s.open || !near(s.size[0], D, 0.3) || !near(s.size[1], D, 0.3)) throw new Error(`STL ${JSON.stringify(s)}, expected about ${D.toFixed(1)} wide`);
    ok(L('Lithophane: cylinder'), `closed tube, ${s.size.join(' × ')} mm`);
  });

  await step('Lithophane controls only on the lithophane page', async () => {
    await page.goto(BASE + '/png-to-stl/');
    await page.setInputFiles('#file', await photo('image/png')); await loaded();
    for (const id of ['rShapeWrap', 'rFrameWrap', 'rAngleWrap', 'rRadius']) if (await shown(id)) throw new Error(id + ' shown on /png-to-stl/');
    ok(L('Lithophane controls only on the lithophane page'), '/png-to-stl/ shows only the plain relief settings');
  });
};
