// Live check: /cookie-cutter-generator/ — default heart: closed STL of the right size; star with no flange;
// a picture upload (generated PNG of a dark disc) gives a cutter around a 50 mm cookie.
module.exports = async (c) => {
  const { page, BASE, step, ok, L, download, stl, fs, path, out } = c;
  await step('Cookie cutter generator', async () => {
    const r = await page.goto(BASE + '/cookie-cutter-generator/'); if (r.status() !== 200) throw new Error('status ' + r.status());
    await page.waitForFunction(() => /Cookie [\d.]+ ×/.test((document.getElementById('ckNote') || {}).textContent || ''), null, { timeout: 30000 });
    let s = stl(await download('stl'));
    if (s.open !== 0) throw new Error('heart cutter not closed');
    const sz = s.size; // heart 70 mm long side + 2 × (1.2 + 4) = 80.4 mm, 15 mm tall
    if (Math.abs(Math.max(sz[0], sz[1]) - 80.4) > 1 || Math.abs(sz[2] - 15) > 0.01) throw new Error('heart size ' + sz);
    await page.selectOption('#ckShape', 'star'); await page.fill('#ckFlange', '0'); await page.fill('#ckHeight', '12');
    await page.waitForTimeout(900);
    s = stl(await download('stl'));
    if (s.open !== 0 || Math.abs(s.size[2] - 12) > 0.01 || Math.abs(Math.max(s.size[0], s.size[1]) - 72.4) > 1.5) throw new Error('star ' + JSON.stringify(s.size) + ' open ' + s.open);
    // picture: dark disc on white, 200 × 200 px PNG (written with the browser's canvas)
    const png = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 200, 200); x.fillStyle = '#111'; x.beginPath(); x.arc(100, 100, 80, 0, 7); x.fill(); return c.toDataURL('image/png').split(',')[1]; });
    const f = path.join(out, 'disc.png'); fs.writeFileSync(f, Buffer.from(png, 'base64'));
    await page.selectOption('#ckShape', 'picture'); await page.fill('#ckSize', '50'); await page.fill('#ckFlange', '3');
    await page.setInputFiles('#ckFile', f);
    await page.waitForFunction(() => /Cookie 50 × 50 mm/.test(document.getElementById('ckNote').textContent), null, { timeout: 30000 });
    s = stl(await download('stl'));
    if (s.open !== 0 || Math.abs(s.size[0] - (50 + 2 * 4.2)) > 1) throw new Error('picture cutter ' + JSON.stringify(s.size));
    ok(L('Cookie cutter generator'), `heart closed ${sz.map((v) => v.toFixed(1)).join(' × ')} mm; star no flange 12 mm; picture disc → 50 mm cookie, cutter ${s.size[0].toFixed(1)} mm`);
  });
};
