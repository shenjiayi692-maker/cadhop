// Live check: German pages added 2026-12-12 (/de/step-file-viewer/, /de/obj-to-stl/): hreflang both ways, language switch,
// in the sitemap; the parts panel speaks German; OBJ sample converts to a closed STL.
module.exports = async (c) => {
  const { page, BASE, step, ok, L, loaded, download, stl, info, path } = c;
  const T = path.resolve(__dirname, '../../node_modules/occt-import-js/test/testfiles/cax-if/as1-oc-214.stp');
  const alts = () => page.$$eval('link[rel=alternate][hreflang]', (l) => l.map((x) => x.hreflang + '=' + new URL(x.href).pathname).sort().join(' '));

  await step('German pages: hreflang, switch, sitemap', async () => {
    const sm = await (await fetch(BASE + '/sitemap.xml')).text();
    for (const [de, en] of [['/de/step-file-viewer/', '/step-file-viewer/'], ['/de/obj-to-stl/', '/obj-to-stl/']]) {
      if (!sm.includes(de + '</loc>')) throw new Error(de + ' not in sitemap');
      const want = `de=${de} en=${en} x-default=${en}`;
      for (const u of [de, en]) {
        const r = await page.goto(BASE + u); if (r.status() !== 200) throw new Error(u + ' status ' + r.status());
        const a = await alts(); if (a !== want) throw new Error(`${u} hreflang: ${a}`);
      }
      await page.click('a.lang'); await page.waitForURL('**' + de); if ((await page.getAttribute('html', 'lang')) !== 'de') throw new Error('switch to German failed on ' + en);
      await page.click('a.lang'); await page.waitForURL((x) => new URL(x).pathname === en);
    }
    await page.goto(BASE + '/de/');
    if (!(await page.$('header nav a[href="/de/step-file-viewer/"]'))) throw new Error('STEP-Viewer missing from the German menu');
    ok(L('German pages: hreflang, switch, sitemap'), 'de/step-file-viewer and de/obj-to-stl: hreflang both ways, language switch both ways, in sitemap, viewer in German menu');
  });

  await step('German STEP viewer: parts panel in German', async () => {
    await page.goto(BASE + '/de/step-file-viewer/');
    await page.setInputFiles('#file', T); await loaded();
    await page.waitForSelector('#pCount', { timeout: 30000 });
    const head = await page.textContent('.parts h2'); if (head !== 'Teile') throw new Error('panel heading ' + head);
    const sum = await page.textContent('#pSum'); if (!/18 Teile · gesamt 200 × 150 × 84 mm/.test(sum)) throw new Error('summary: ' + sum);
    if ((await page.textContent('.parts [data-a=iso]')) !== 'Isolieren') throw new Error('isolate button not German');
    await page.fill('#pSearch', 'nut'); await page.waitForFunction(() => document.querySelectorAll('.parts .row').length === 8, null, { timeout: 5000 });
    if ((await page.textContent('.parts [data-a=hide]')) !== 'Treffer ausblenden') throw new Error('hide button not German while searching');
    await page.click('.parts .bar [data-a=hide]'); await page.fill('#pSearch', '');
    await page.waitForFunction(() => document.querySelectorAll('.parts .row').length === 18, null, { timeout: 5000 });
    const exp = await page.$eval('#pExp', (e) => e.textContent);
    if (!/^Für den Export ausgewählt: 10 von 18\./.test(exp)) throw new Error('export note: ' + exp);
    if (!/\b10 Teile/.test(await info())) throw new Error('size line: ' + (await info()));
    const s = stl(await download('stl')); if (s.tris >= 5040 || s.tris < 1000) throw new Error('STL ' + JSON.stringify(s));
    ok(L('German STEP viewer: parts panel in German'), `18 Teile, German buttons and notes; nuts hidden → STL ${s.tris} triangles`);
  });

  await step('German OBJ to STL: sample', async () => {
    await page.goto(BASE + '/de/obj-to-stl/');
    await page.click('#samples button[data-sample="/samples/bracket.obj"]'); await loaded();
    if (!/geladen/.test(await page.textContent('#status'))) throw new Error('status: ' + (await page.textContent('#status')));
    if ((await page.textContent('#download')) !== 'STL herunterladen') throw new Error('button: ' + (await page.textContent('#download')));
    const s = stl(await download('stl')); if (s.open || s.tris < 10) throw new Error('STL ' + JSON.stringify(s));
    ok(L('German OBJ to STL: sample'), `bracket.obj → closed STL ${s.size.join(' × ')}`);
  });
};
