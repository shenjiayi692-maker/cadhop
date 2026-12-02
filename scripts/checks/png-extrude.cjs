// Live check for /png-to-stl/ (outline extrude, the page default): a generated transparent PNG logo — a ring (one hole)
// and a separate square (two islands) — must give a closed solid of the expected size and volume (hole open), with
// and without the base plate. Also: switching Style back to Relief works, and /image-to-stl/ shows no Style control.
module.exports = async (c) => {
  const { page, BASE, step, ok, L, download, stl, out, info, loaded, shown, near, fs, path } = c;
  // signed volume of a binary STL (positive = outward-facing)
  const volume = (file) => {
    const b = fs.readFileSync(file), n = b.readUInt32LE(80); let v = 0;
    for (let t = 0; t < n; t++) {
      const o = 84 + t * 50 + 12, p = [0, 1, 2].map((k) => [0, 4, 8].map((d) => b.readFloatLE(o + k * 12 + d)));
      const [a, q, r] = p; v += (a[0] * (q[1] * r[2] - q[2] * r[1]) - a[1] * (q[0] * r[2] - q[2] * r[0]) + a[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
    }
    return v;
  };
  const logo = async () => {
    const bytes = await page.evaluate(async () => {
      const cv = document.createElement('canvas'); cv.width = 400; cv.height = 200; const x = cv.getContext('2d');
      x.fillStyle = '#c0392b'; x.beginPath(); x.arc(100, 100, 80, 0, 2 * Math.PI); x.arc(100, 100, 35, 0, 2 * Math.PI, true); x.fill('evenodd');
      x.fillRect(220, 40, 160, 120);
      const b = await new Promise((r) => cv.toBlob(r, 'image/png')); return Array.from(new Uint8Array(await b.arrayBuffer()));
    });
    const f = path.join(out, 'ring-and-square.png'); fs.writeFileSync(f, Buffer.from(bytes)); return f;
  };
  // shape: x 20 … 380, y 20 … 180 px → 360 × 160 px scaled to 80 mm wide; area = ring + square
  const k = 80 / 360, H = 160 * k, area = (Math.PI * (80 ** 2 - 35 ** 2) + 160 * 120) * k * k, hole = Math.PI * 35 ** 2 * k * k;

  await step('PNG outline extrude', async () => {
    const r = await page.goto(BASE + '/png-to-stl/'); if (r.status() !== 200) throw new Error('status ' + r.status());
    await page.setInputFiles('#file', await logo()); await loaded();
    for (const id of ['rStyleWrap', 'rHeightWrap', 'rThreshWrap', 'rInvertWrap', 'rPlateWrap', 'rNote']) if (!(await shown(id))) throw new Error(id + ' not shown');
    for (const id of ['rBaseWrap', 'rReliefWrap', 'rModeWrap', 'rShapeWrap', 'rFrameWrap', 'rPlateTWrap', 'rMarginWrap']) if (await shown(id)) throw new Error(id + ' shown in outline mode');
    const v = await page.evaluate(() => ['rStyle', 'rWidth', 'rHeight'].map((i) => document.getElementById(i).value).join(' ') + ' ' + document.getElementById('rPlate').checked);
    if (v !== 'extrude 80 3 false') throw new Error('defaults: ' + v);
    if (!/80 × [\d.]+ × 3 mm/.test(await info())) throw new Error('size line: ' + (await info()));
    const note = await page.textContent('#rNote'); if (!/2 separate parts/.test(note) || !/transparent/.test(note)) throw new Error('note: ' + note);
    const f = await download('stl'); const s = stl(f), vol = volume(f), ex = area * 3;
    if (s.open || !near(s.size[0], 80) || !near(s.size[1], H, 0.6) || !near(s.size[2], 3)) throw new Error(`STL ${JSON.stringify(s)}, expected 80 × ${H.toFixed(2)} × 3`);
    if (Math.abs(vol - ex) > 0.03 * ex) throw new Error(`volume ${vol.toFixed(0)} mm³, expected about ${ex.toFixed(0)} (hole filled would be ${(ex + 3 * hole).toFixed(0)})`);
    ok(L('PNG outline extrude'), `closed solid, ${s.size.join(' × ')} mm, ${vol.toFixed(0)} mm³ (expected ${ex.toFixed(0)}, hole open), 2 islands, ${s.tris} triangles`);
  });

  await step('PNG outline extrude: base plate', async () => {
    await page.check('#rPlate');
    await page.waitForFunction(() => /× 4 mm/.test(document.querySelector('#info').textContent), null, { timeout: 30000 });
    for (const id of ['rPlateTWrap', 'rMarginWrap']) if (!(await shown(id))) throw new Error(id + ' not shown');
    if (!/one piece/.test(await page.textContent('#rNote'))) throw new Error('note: ' + (await page.textContent('#rNote')));
    const f = await download('stl'); const s = stl(f), vol = volume(f);
    const ex = area * 3 + s.size[0] * s.size[1] * 1;
    if (s.open || !near(s.size[0], 86, 0.4) || !near(s.size[1], H + 6, 0.8) || !near(s.size[2], 4)) throw new Error(`STL ${JSON.stringify(s)}, expected about 86 × ${(H + 6).toFixed(1)} × 4`);
    if (Math.abs(vol - ex) > 0.03 * ex) throw new Error(`volume ${vol.toFixed(0)} mm³, expected about ${ex.toFixed(0)}`);
    ok(L('PNG outline extrude: base plate'), `one closed solid, ${s.size.join(' × ')} mm, ${vol.toFixed(0)} mm³`);
  });

  await step('PNG: Style back to Relief', async () => {
    await page.selectOption('#rStyle', 'relief');
    await page.waitForFunction(() => /^[^×]+: 80 × [\d.,]+ × 3 /.test(document.querySelector('#info').textContent) && !document.getElementById('rBaseWrap').hidden, null, { timeout: 30000 });
    for (const id of ['rHeightWrap', 'rThreshWrap', 'rPlateWrap', 'rNote']) if (await shown(id)) throw new Error(id + ' shown in relief mode');
    const s = stl(await download('stl')); if (s.open || !near(s.size[0], 80) || !near(s.size[2], 3)) throw new Error('STL ' + JSON.stringify(s));
    ok(L('PNG: Style back to Relief'), `relief controls back, closed solid ${s.size.join(' × ')} mm`);
  });

  await step('No Style control on /image-to-stl/', async () => {
    await page.goto(BASE + '/image-to-stl/');
    await page.setInputFiles('#file', await logo()); await loaded();
    for (const id of ['rStyleWrap', 'rHeightWrap', 'rThreshWrap', 'rAutoWrap', 'rInvertWrap', 'rPlateWrap', 'rNote']) if (await shown(id)) throw new Error(id + ' shown on /image-to-stl/');
    for (const id of ['rBaseWrap', 'rReliefWrap', 'rModeWrap']) if (!(await shown(id))) throw new Error(id + ' missing on /image-to-stl/');
    if (!/100 × [\d.]+ × 3 mm/.test(await info())) throw new Error('size line: ' + (await info()));
    ok(L('No Style control on /image-to-stl/'), 'plain relief settings only, 100 mm relief as before');
  });
};
