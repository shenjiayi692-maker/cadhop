// Checks for the 2026-12-12 fixes (docs/HANDOFF.md):
// - desktop: after a sample opens, the download button is on screen (window 1280 × 900: before the fix the preview
//   was on screen but the button under it was not, and nothing scrolled);
// - a browser without WebGL still reads and converts: a note replaces the 3D preview, the size line and the download work;
// - the home page drop box does not name only three formats; one triangle is "1 triangle"; a cut-off STL gets a plain message;
// - the sitemap gives a last-changed date for every tool page;
// - phone: the menu stays on one line.
module.exports = async ({ page, BASE, step, ok, L, loaded, shown, download, stl, near, fs, path, out }) => {
  const desktop = (page.viewportSize() || {}).width >= 768;

  if (desktop) await step('download button on screen after a sample (1280 × 900)', async () => {
    const old = page.viewportSize(); await page.setViewportSize({ width: 1280, height: 900 });
    try {
      await page.goto(BASE + '/stl-to-step/');
      await page.click('#samples button[data-sample]'); await loaded();
      const pos = () => page.evaluate(() => { const r = document.getElementById('download').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: innerHeight, y: Math.round(scrollY) }; });
      await page.waitForFunction(() => { const r = document.getElementById('download').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, null, { timeout: 5000 })
        .catch(async () => { throw new Error('download button not on screen: ' + JSON.stringify(await pos())); });
      const v = await pos();
      ok(L('download button on screen after a sample (1280 × 900)'), `/stl-to-step/ sample: button bottom ${v.bottom}px of ${v.h}px (scrolled ${v.y}px)`);
    } finally { await page.setViewportSize(old); }
  });

  if (desktop) await step('no WebGL: file still converts', async () => {
    // a second page in the same context (stats stay blocked) where WebGL contexts cannot be created
    const p2 = await page.context().newPage();
    try {
      await p2.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/i.test(t) ? null : g.call(this, t, ...a); }; });
      await p2.goto(BASE + '/step-to-stl/');
      await p2.click('#samples button[data-sample="/samples/bracket.step"]');
      await p2.waitForFunction(() => { const c = document.querySelector('#controls'); return (c && !c.hidden) || /err/.test(document.querySelector('#status').className); }, null, { timeout: 90000 });
      const st = await p2.textContent('#status'); if (!/Loaded/.test(st)) throw new Error('status: ' + st);
      const note = await p2.textContent('#viewer'); if (!/cannot show the 3D preview/.test(note)) throw new Error('no note in place of the preview: ' + note);
      if (await p2.$('#viewer canvas')) throw new Error('canvas present although WebGL is off');
      const i = await p2.textContent('#info'); if (!/40 × 20 × 30/.test(i)) throw new Error('info: ' + i);
      const [d] = await Promise.all([p2.waitForEvent('download', { timeout: 60000 }), p2.click('#download')]);
      const f = path.join(out, 'nogl-' + d.suggestedFilename()); await d.saveAs(f); const s = stl(f);
      if (s.open || !near(s.size[0], 40, 0.1) || !near(s.size[1], 20, 0.1) || !near(s.size[2], 30, 0.1)) throw new Error('STL ' + JSON.stringify(s));
      ok(L('no WebGL: file still converts'), `note shown, size line shown, closed STL ${s.size.join(' × ')} mm`);
    } finally { await p2.close(); }
  });

  if (desktop) await step('sitemap: last-changed dates', async () => {
    const sm = await (await page.request.get(BASE + '/sitemap.xml')).text();
    const urls = sm.match(/<url>.*?<\/url>/g) || []; const dates = urls.map((u) => (u.match(/<lastmod>([^<]+)/) || [])[1]).filter(Boolean);
    const today = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    const wrong = dates.filter((d) => !/^\d{4}-\d{2}-\d{2}$/.test(d) || d > today || d < '2026-11-01');
    if (dates.length < urls.length - 1 || wrong.length) throw new Error(`${dates.length} of ${urls.length} URLs have a date; wrong: ${wrong.join(', ') || 'none'}`);
    ok(L('sitemap: last-changed dates'), `${dates.length} of ${urls.length} URLs, newest ${dates.slice().sort().pop()}`);
  });

  if (desktop) await step('texts: home drop box, one triangle, cut-off STL', async () => {
    await page.goto(BASE + '/');
    const title = await page.textContent('#drop strong'); if (title.trim() !== 'Drop your 3D file here') throw new Error('home drop box: ' + title);
    // binary STL with exactly one triangle
    const one = Buffer.alloc(84 + 50); one.writeUInt32LE(1, 80); [[0, 0, 1], [0, 0, 0], [10, 0, 0], [0, 10, 0]].flat().forEach((v, k) => one.writeFloatLE(v, 84 + k * 4));
    const f1 = path.join(out, 'one.stl'); fs.writeFileSync(f1, one);
    await page.goto(BASE + '/stl-viewer/'); await page.setInputFiles('#file', f1); await loaded();
    const i = await page.textContent('#info'); if (!/\b1 triangle ·/.test(i)) throw new Error('info: ' + i);
    // the same file cut off in the middle of the triangle, with a header that promises 1,000 triangles
    const cut = Buffer.from(one.subarray(0, 100)); cut.writeUInt32LE(1000, 80);
    const f2 = path.join(out, 'cut.stl'); fs.writeFileSync(f2, cut);
    // on a page of its own: the app also writes the raw error to the console on purpose, and the main page counts console errors as failures
    const p2 = await page.context().newPage(); let st;
    try {
      await p2.goto(BASE + '/stl-viewer/'); await p2.setInputFiles('#file', f2);
      await p2.waitForFunction(() => /err/.test(document.querySelector('#status').className), null, { timeout: 30000 });
      st = await p2.textContent('#status');
      // an empty file: also a plain message, no browser error text
      const f3 = path.join(out, 'empty.stl'); fs.writeFileSync(f3, Buffer.alloc(0));
      await p2.goto(BASE + '/stl-viewer/'); await p2.setInputFiles('#file', f3);
      await p2.waitForFunction(() => /err/.test(document.querySelector('#status').className), null, { timeout: 30000 });
      const st0 = await p2.textContent('#status');
      if (/DataView|RangeError|TypeError|undefined|\.\./.test(st0)) throw new Error('empty file status: ' + st0);
    } finally { await p2.close(); }
    if (!/incomplete or damaged/.test(st) || /\.\./.test(st) || /DataView|RangeError/.test(st)) throw new Error('status: ' + st);
    ok(L('texts: home drop box, one triangle, cut-off STL'), '"Drop your 3D file here"; "1 triangle"; cut-off STL: plain message');
  });

  if (!desktop) await step('phone: menu on one line', async () => {
    for (const slug of ['/', '/de/']) {
      await page.goto(BASE + slug);
      const m = await page.evaluate(() => { const h = document.querySelector('header.top'), b = h.querySelector('.brand'), n = h.querySelector('nav'), l = n.querySelector('.lang'); const r = (e) => e && e.getBoundingClientRect();
        return { header: Math.round(r(h).height), brand: Math.round(r(b).height), spread: (() => { const t = [...n.querySelectorAll('a')].map((a) => r(a).top + r(a).height / 2); return Math.round(Math.max(...t) - Math.min(...t)); })(), lang: l ? Math.round(r(l).right) : null, w: innerWidth }; });
      if (m.spread > 8 || m.header > m.brand + 40) throw new Error(slug + ' menu wraps: ' + JSON.stringify(m));
      if (m.lang !== null && (m.lang > m.w || m.lang < m.w * 0.6)) throw new Error(slug + ' language link not at the right edge: ' + JSON.stringify(m));
    }
    ok(L('phone: menu on one line'), 'home and German home: one line, language link visible at the right');
  });
};
