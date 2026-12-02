// Live check: /step-file-viewer/ parts panel with the CAx-IF assembly (18 parts, same file as the STEP to STL check):
// part list, hide by search, export only visible parts (smaller valid STL), highlight does not leak into GLB, isolate.
module.exports = async (c) => {
  const { page, BASE, step, ok, L, loaded, download, stl, info, fs, path } = c;
  const T = path.resolve(__dirname, '../../node_modules/occt-import-js/test/testfiles/cax-if/as1-oc-214.stp');
  const rows = () => page.$$eval('.parts .row', (r) => r.map((x) => ({ name: x.querySelector('.nm').textContent, on: x.querySelector('input').checked, tris: Number((x.querySelector('.dim').textContent.match(/([\d,]+) triangles/) || [0, '0'])[1].replace(/,/g, '')), dim: x.querySelector('.dim').textContent })));
  const exp = () => page.$eval('#pExp', (e) => (e.hidden ? '' : e.textContent));
  const valid = (file) => { const b = fs.readFileSync(file); const n = b.readUInt32LE(80); if (b.length !== 84 + 50 * n) throw new Error(`STL length ${b.length} ≠ 84 + 50 × ${n}`); return stl(file); };
  const bar = (a) => page.click(`.parts .bar [data-a=${a}]`);

  await step('STEP viewer: parts panel', async () => {
    const r = await page.goto(BASE + '/step-file-viewer/'); if (r.status() !== 200) throw new Error('status ' + r.status());
    await page.setInputFiles('#file', T); await loaded();
    await page.waitForSelector('#pCount', { timeout: 30000 });
    const n = Number(await page.getAttribute('#pCount', 'data-n')); const list = await rows();
    if (n !== 18 || list.length !== 18) throw new Error(`parts ${n}, rows ${list.length}`);
    if (!list.every((x) => x.on && x.tris > 0 && /mm/.test(x.dim))) throw new Error('row: ' + JSON.stringify(list[0]));
    const names = list.map((x) => x.name);
    for (const w of ['nut #1', 'bolt #1', 'plate', 'rod', 'l-bracket #2']) if (!names.includes(w)) throw new Error('missing part name ' + w + ' in ' + names.join(','));
    if (!/200 × 150 × 84/.test(await page.textContent('#pSum'))) throw new Error('summary: ' + (await page.textContent('#pSum')));
    if (!(await page.isVisible('#pSearch'))) throw new Error('no search box with 18 parts');
    if (await exp()) throw new Error('export note shown with nothing hidden');
    const all = valid(await download('stl'));
    const total = list.reduce((s, x) => s + x.tris, 0);
    if (all.tris !== total) throw new Error(`full STL ${all.tris} triangles, panel says ${total}`);

    // hide the 8 nuts through the search box
    await page.fill('#pSearch', 'nut'); await page.waitForFunction(() => document.querySelectorAll('.parts .row').length === 8, null, { timeout: 5000 });
    await bar('hide'); await page.fill('#pSearch', ''); await page.waitForFunction(() => document.querySelectorAll('.parts .row').length === 18, null, { timeout: 5000 });
    const after = await rows(); const vis = after.filter((x) => x.on);
    if (vis.length !== 10 || vis.some((x) => /^nut/.test(x.name))) throw new Error('visible after hiding nuts: ' + vis.map((x) => x.name).join(','));
    if (!/Exporting 10 of 18 parts/.test(await exp())) throw new Error('export note: ' + (await exp()));
    if (!/\b10 parts/.test(await info())) throw new Error('size line not updated: ' + (await info()));
    const sub = valid(await download('stl'));
    const want = vis.reduce((s, x) => s + x.tris, 0);
    if (sub.tris !== want || sub.tris >= all.tris) throw new Error(`STL with nuts hidden: ${sub.tris} triangles, want ${want} (< ${all.tris})`);
    if (all.open === 0 && sub.open !== 0) throw new Error(`STL with nuts hidden has ${sub.open} open edges`);
    ok(L('STEP viewer: parts panel'), `18 parts listed, nuts hidden → STL ${sub.tris} of ${all.tris} triangles, valid${sub.open === 0 ? ', closed' : ''}`);
  });

  await step('STEP viewer: highlight and isolate', async () => {
    await bar('show');
    if (await exp()) throw new Error('export note after Show all: ' + (await exp()));
    // highlight the plate: the others turn see-through on screen, but a GLB download keeps all 18 parts opaque
    await page.click('.parts .row:has-text("plate") .nm');
    if (!(await page.$('.parts .row.sel'))) throw new Error('no highlighted row');
    const g = fs.readFileSync(await download('glb')); const json = JSON.parse(g.toString('utf8', 20, 20 + g.readUInt32LE(12)));
    if ((json.meshes || []).length !== 18) throw new Error('GLB meshes ' + (json.meshes || []).length);
    if (JSON.stringify(json.materials || []).includes('BLEND')) throw new Error('highlight transparency leaked into the GLB');
    const plate = (await rows()).find((x) => x.name === 'plate');
    await bar('iso');
    const vis = (await rows()).filter((x) => x.on);
    if (vis.length !== 1 || vis[0].name !== 'plate') throw new Error('isolate left visible: ' + vis.map((x) => x.name).join(','));
    const s = valid(await download('stl'));
    const size = plate.dim.match(/[\d.]+/g).slice(0, 3).map(Number);
    if (s.tris !== plate.tris || size.some((v, i) => Math.abs(v - s.size[i]) > 0.15)) throw new Error(`isolated STL ${JSON.stringify(s)} vs plate ${plate.dim}`);
    await bar('show');
    ok(L('STEP viewer: highlight and isolate'), `GLB with highlight: 18 opaque parts; isolate plate → STL ${s.tris} triangles, ${s.size.join(' × ')} mm`);
  });
};
