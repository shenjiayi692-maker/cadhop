// Live check for /3d-qr-code-generator/: preview appears without any file, typing a URL rebuilds it,
// the STL download is a closed solid of the requested size, the keychain option keeps it closed.
// (The too-long-text message is covered by scripts/test-qr.mjs: app.js logs generator errors with console.error,
// which this check would count as a page error.)
module.exports = async (c) => {
  const { page, BASE, step, ok, L, download, stl, info, near } = c;
  await step('3D QR code generator', async () => {
    await page.goto(BASE + '/3d-qr-code-generator/');
    await page.waitForFunction(() => !(document.querySelector('#controls') || { hidden: true }).hidden && /60 × 60 × 3/.test(document.querySelector('#info').textContent), null, { timeout: 30000 });
    await page.fill('#qrText', 'https://example.com/live-check');
    await page.waitForFunction(() => /Version 3 · 29 × 29/.test(document.querySelector('#qrNote').textContent), null, { timeout: 30000 });
    if (!/\b2 parts\b/.test(await info())) throw new Error('info: ' + (await info()));
    let s = stl(await download('stl'));
    if (s.open || !near(s.size[0], 60) || !near(s.size[1], 60) || !near(s.size[2], 3)) throw new Error('STL ' + JSON.stringify(s));
    await page.fill('#qrSize', '40'); await page.check('#qrKey'); await page.check('#qrRound');
    await page.waitForFunction(() => /40 × 49 × 3/.test(document.querySelector('#info').textContent), null, { timeout: 30000 });
    s = stl(await download('stl'));
    if (s.open || !near(s.size[0], 40) || !near(s.size[1], 49)) throw new Error('STL with keychain: ' + JSON.stringify(s));
    ok(L('3D QR code generator'), `version 3 (29 × 29), closed STL 60 × 60 × 3 mm, ${s.tris} triangles with keychain 40 × 49 mm`);
  });
};
