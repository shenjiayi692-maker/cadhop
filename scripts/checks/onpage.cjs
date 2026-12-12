// On-page checks (哥飞 SEO tips #12 and #17):
// - the option panels (scale, mesh quality, format, download) are not in the static HTML of a converter page,
//   only in a <template>; after a file is opened they are in the page and work.
// - "No file? Try a sample" loads a sample file like a dropped one; the download button appears (file pages and picture pages).
module.exports = async ({ page, BASE, step, ok, L, loaded, shown, download, stl, near }) => {
  // the option controls themselves (and option labels that never appear in page copy) must not be in the static body;
  // page copy may legitimately explain "Mesh quality" or "Coarse", so only control markup and UI-only labels are checked
  const WORDS = ['id="scale"', 'id="quality"', 'id="rStyle"', 'id="download"', 'Keep size', 'm → mm (×1000)'];
  const bodyText = (html) => html.slice(html.indexOf('<body')).replace(/<template[\s\S]*?<\/template>/g, '');

  await step('option text not in the static page before a file', async () => {
    const html = await (await fetch(BASE + '/step-to-stl/')).text();
    const found = WORDS.filter((w) => bodyText(html).includes(w));
    if (found.length) throw new Error('static HTML body contains: ' + found.join(', '));
    if (!/<template id="tplControls">[\s\S]*Mesh quality[\s\S]*<\/template>/.test(html)) throw new Error('option panels not in a <template>');
    if (!/<small class="formats">Opens STEP\/STP, IGES\/IGS[^<]*no fixed file size limit/.test(html)) throw new Error('drop box does not list the supported formats and size');
    await page.goto(BASE + '/step-to-stl/');
    if (await page.$('#controls')) throw new Error('#controls in the DOM before a file is opened');
    ok(L('option text not in the static page before a file'), 'no ' + WORDS.join(' / ') + ' in /step-to-stl/ body; panels only in <template>');
  });

  const sample = async (slug, file, re, fmt = 'stl') => {
    await page.goto(BASE + slug);
    const btn = `#samples button[data-sample="/samples/${file}"]`;
    if (!(await page.isVisible(btn))) throw new Error('no visible sample button ' + file);
    await page.click(btn); await loaded();
    const st = await page.textContent('#status'); if (!/Loaded/.test(st)) throw new Error('status: ' + st);
    if (!(await shown('download'))) throw new Error('download button not shown');
    const i = await page.textContent('#info'); if (!re.test(i)) throw new Error('info: ' + i);
    return { i, s: stl(await download(fmt)) };
  };

  await step('sample on STEP to STL', async () => {
    const { s } = await sample('/step-to-stl/', 'bracket.step', /40 × 20 × 30/);
    if (!near(s.size[0], 40, 0.1) || !near(s.size[1], 20, 0.1) || !near(s.size[2], 30, 0.1) || s.open) throw new Error('STL ' + JSON.stringify(s));
    const inDom = await page.evaluate(() => ['scale', 'quality', 'format', 'download'].filter((id) => document.getElementById(id)) .length === 4 && document.querySelector('#controls').textContent.includes('Keep size'));
    if (!inDom) throw new Error('option controls missing from the page after a file was opened');
    ok(L('sample on STEP to STL'), `bracket.step → closed STL ${s.size.join(' × ')} mm; option panels now in the DOM`);
  });

  await step('sample on 3MF to STL', async () => {
    const { s } = await sample('/3mf-to-stl/', 'two-parts.3mf', /\b2 parts/);
    if (s.tris < 30 || s.open) throw new Error('STL ' + JSON.stringify(s));
    ok(L('sample on 3MF to STL'), `two-parts.3mf → 2 parts, STL ${s.tris} triangles, closed`);
  });

  // picture pages: a sample picture opens like a dropped file (medal.png relief, gear.png outline, landscape.jpg lithophane)
  await step('sample on picture pages', async () => {
    let r = await sample('/image-to-stl/', 'medal.png', /100 × [\d.]+ × [\d.]+ mm/);
    if (r.s.open || !near(r.s.size[0], 100) || r.s.size[2] < 2 || r.s.size[2] > 3.01) throw new Error('medal.png STL ' + JSON.stringify(r.s));
    r = await sample('/png-to-stl/', 'gear.png', /80 × [\d.]+ × 3 mm/);
    if (r.s.open || !near(r.s.size[0], 80) || !near(r.s.size[2], 3)) throw new Error('gear.png STL ' + JSON.stringify(r.s));
    for (const slug of ['/jpg-to-stl/', '/lithophane-maker/']) {
      r = await sample(slug, 'landscape.jpg', /\d × [\d.]+ × [\d.]+ mm/);
      if (r.s.open || r.s.tris < 1000) throw new Error(slug + ' landscape.jpg STL ' + JSON.stringify(r.s));
    }
    ok(L('sample on picture pages'), 'medal.png 100 mm wide relief, gear.png 80 mm wide outline, landscape.jpg on JPG and lithophane pages; all closed solids');
  });

  await step('no sample line on generator pages', async () => {
    for (const slug of ['/3d-text-generator/', '/3d-qr-code-generator/']) { await page.goto(BASE + slug); if (await page.$('#samples')) throw new Error('sample line on ' + slug); }
    ok(L('no sample line on generator pages'));
  });
};
