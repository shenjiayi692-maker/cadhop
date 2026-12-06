// Live check for the 3D text and name plate generators (src/gen/text.js, src/gen/nameplate.js).
// (Error messages such as missing letters are tested in scripts/test-text.mjs: the app logs them as console errors.)
// Types text, waits for the preview, downloads STL (closed, plausible size) and 3MF (each object a closed solid).
const zlib = require('zlib');

// 3MF objects → [{ name, open, size }]  (edges per object: used exactly twice, in opposite directions)
function threeMf(c, file) {
  const b = c.fs.readFileSync(file); let xml = null;
  for (let o = 0; o + 30 < b.length;) {
    if (b.readUInt32LE(o) !== 0x04034b50) break;
    const method = b.readUInt16LE(o + 8), csize = b.readUInt32LE(o + 18), nlen = b.readUInt16LE(o + 26), xlen = b.readUInt16LE(o + 28);
    const name = b.toString('utf8', o + 30, o + 30 + nlen), data = b.subarray(o + 30 + nlen + xlen, o + 30 + nlen + xlen + csize);
    if (name === '3D/3dmodel.model') xml = (method === 8 ? zlib.inflateRawSync(data) : data).toString('utf8');
    o += 30 + nlen + xlen + csize;
  }
  if (!xml) throw new Error('3MF: no 3D/3dmodel.model');
  return [...xml.matchAll(/<object id="\d+" name="([^"]*)"[^>]*><mesh><vertices>(.*?)<\/vertices><triangles>(.*?)<\/triangles>/g)].map(([, name, vs, ts]) => {
    const v = [...vs.matchAll(/x="([^"]+)" y="([^"]+)" z="([^"]+)"/g)].map((m) => [+m[1], +m[2], +m[3]]);
    const edges = new Map();
    for (const m of ts.matchAll(/v1="(\d+)" v2="(\d+)" v3="(\d+)"/g)) {
      const t = [+m[1], +m[2], +m[3]];
      for (let e = 0; e < 3; e++) { const a = t[e], d = t[(e + 1) % 3]; const k = a < d ? a + ',' + d : d + ',' + a; const r = edges.get(k) || [0, 0]; r[0]++; r[1] += a < d ? 1 : -1; edges.set(k, r); }
    }
    let open = 0; for (const [, [n, d]] of edges) if (n !== 2 || d !== 0) open++;
    const size = [0, 1, 2].map((i) => +(Math.max(...v.map((p) => p[i])) - Math.min(...v.map((p) => p[i]))).toFixed(2));
    return { name, open, size };
  });
}

module.exports = async (c) => {
  const { page, BASE, step, ok, L, download, stl, info, near } = c;
  const ready = () => page.waitForFunction(() => !(document.querySelector('#controls') || { hidden: true }).hidden && /×/.test(document.querySelector('#info').textContent), null, { timeout: 60000 });
  const changed = (before) => page.waitForFunction((b) => document.querySelector('#info').textContent !== b, before, { timeout: 30000 });

  await step('3D text generator', async () => {
    const r = await page.goto(BASE + '/3d-text-generator/'); if (r.status() !== 200) throw new Error('status ' + r.status());
    await ready();
    if (!(await page.isVisible('#viewer canvas'))) throw new Error('no preview');
    let before = await info();
    await page.fill('#tx-text', 'B8@ Hi'); await changed(before); // 25 mm capitals + 2 × 5 mm margin; @ reaches a little below the baseline
    before = await info();
    await page.fill('#tx-height', '25'); await page.fill('#tx-depth', '4'); await page.fill('#tx-thickness', '2'); await page.fill('#tx-margin', '5');
    await page.waitForFunction(() => /× 6 mm/.test(document.querySelector('#info').textContent), null, { timeout: 30000 });
    const s = stl(await download('stl'));
    if (s.open || !near(s.size[2], 6, 0.01) || s.size[1] < 34.9 || s.size[1] > 50 || s.size[0] < 60 || s.tris > 60000) throw new Error('STL ' + JSON.stringify(s));
    const parts = threeMf(c, await download('3mf'));
    if (parts.length !== 2 || parts.some((p) => p.open)) throw new Error('3MF ' + JSON.stringify(parts));
    // a script font and letters only
    await page.selectOption('#tx-font', 'pacifico'); await page.selectOption('#tx-base', 'none');
    await page.waitForFunction(() => /× 4 mm/.test(document.querySelector('#info').textContent), null, { timeout: 30000 });
    const s2 = stl(await download('stl')); if (s2.open) throw new Error('script STL ' + JSON.stringify(s2));
    ok(L('3D text generator'), `preview updates; STL closed ${s.size.join(' × ')} mm, ${s.tris} triangles; 3MF plate + text closed; script font closed`);
  });

  await step('3D name plate generator', async () => {
    const r = await page.goto(BASE + '/3d-name-plate-generator/'); if (r.status() !== 200) throw new Error('status ' + r.status());
    await ready();
    let before = await info();
    await page.fill('#np-name', 'Dr. Bea Ng'); await page.fill('#np-line2', 'Head of R&D'); await changed(before);
    const s = stl(await download('stl'));
    if (s.open || s.size[2] < 20 || s.size[0] < 80) throw new Error('desk STL ' + JSON.stringify(s));
    before = await info();
    await page.selectOption('#np-style', 'tag'); await page.check('#np-hole'); await changed(before);
    await page.waitForFunction(() => /× 4\.5 mm/.test(document.querySelector('#info').textContent), null, { timeout: 30000 });
    const t = stl(await download('stl'));
    if (t.open || !near(t.size[2], 4.5, 0.01)) throw new Error('tag STL ' + JSON.stringify(t));
    const parts = threeMf(c, await download('3mf'));
    if (parts.length !== 2 || parts.some((p) => p.open)) throw new Error('3MF ' + JSON.stringify(parts));
    ok(L('3D name plate generator'), `desk plate closed ${s.size.join(' × ')} mm; tag with hole closed ${t.size.join(' × ')} mm; 3MF plate + text closed`);
  });
};
