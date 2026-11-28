// E2E in headless Chrome: open samples on their pages, export every format, verify outputs.
// Usage: OUT=dist NOINDEX=1 node scripts/build.mjs && node scripts/smoke-browser.cjs
const { chromium } = require(process.env.PW || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const dist = path.resolve(__dirname, '../dist'), out = path.resolve(__dirname, '../samples/_out');
const T = path.resolve(__dirname, '../node_modules/occt-import-js/test/testfiles');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
const events = []; // beacons to /api/e (the Pages Function is emulated here)
const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/e') { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => { try { events.push(JSON.parse(b)); } catch (_) {} res.writeHead(204); res.end(); }); return; }
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(dist, p); if (!f.startsWith(dist) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(8799);
const cases = [
  ['step-to-stl', path.join(T, 'rounded-cube/rounded-cube.step'), ['stl', '3mf', 'obj', 'glb']],
  ['step-file-viewer', path.join(T, 'cax-if/as1-tu-203.stp'), ['stl', 'glb']],
  ['', path.join(T, 'cube-10x10mm/Cube 10x10.igs'), ['stl', 'step']],
];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let failures = 0; const fail = (m) => { failures++; console.log('  FAIL ' + m); };
  const run = async (slug, file, fmts, scale) => {
    const ctx = await browser.newContext({ acceptDownloads: true }); const page = await ctx.newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    await page.goto(`http://localhost:8799/${slug}${slug ? '/' : ''}`);
    const t = Date.now();
    await page.setInputFiles('#file', file);
    await page.waitForFunction(() => /\b(ok|err)\b/.test(document.querySelector('#status').className), null, { timeout: 120000 });
    const st = await page.textContent('#status'), info = await page.textContent('#info');
    console.log(`[${slug || 'home'}] ${path.basename(file)} → ${st} | ${info} | ${Date.now() - t} ms`);
    if (!/Loaded/.test(st)) fail('load ' + file);
    if (scale) { await page.selectOption('#scale', scale); }
    const outs = {};
    for (const f of fmts) {
      await page.selectOption('#format', f);
      const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 120000 }), page.click('#download')]);
      const dest = path.join(out, `${slug || 'home'}__${dl.suggestedFilename()}`); await dl.saveAs(dest); outs[f] = dest;
      console.log(`   ${f}: ${fs.statSync(dest).size} bytes`);
    }
    if (errs.length) fail('page errors: ' + errs.join(' | '));
    await page.screenshot({ path: path.join(out, `${slug || 'home'}.png`), fullPage: false });
    await ctx.close(); return { info, outs };
  };
  const res = [];
  for (const c of cases) res.push(await run(...c));
  // round trip: the STL we produced → 3MF on stl-to-3mf → back to STL → STEP
  const stl = res[0].outs.stl;
  const r2 = await run('stl-to-3mf', stl, ['3mf']);
  const r3 = await run('3mf-to-stl', r2.outs['3mf'], ['stl', 'glb']);
  const r4 = await run('stl-to-step', r3.outs.stl, ['step']);
  const r5 = await run('glb-to-stl', r3.outs.glb, ['stl']);
  // Inspect vertices after STL → 3MF → GLB → STL to catch unit drift.
  function dimensions(file) {
    const bytes = fs.readFileSync(file);
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (let face = 84; face < bytes.length; face += 50) {
      for (let vertex = 0; vertex < 3; vertex++) {
        for (let axis = 0; axis < 3; axis++) {
          const value = bytes.readFloatLE(face + 12 + vertex * 12 + axis * 4);
          min[axis] = Math.min(min[axis], value);
          max[axis] = Math.max(max[axis], value);
        }
      }
    }
    return max.map((v, axis) => v - min[axis]);
  }
  const before = dimensions(stl), after = dimensions(r5.outs.stl);
  console.log('Round-trip dimensions (mm):', before, after);
  if (!after.every((v, i) => Math.abs(v - before[i]) < 0.0001)) fail('round-trip size');
  res.push(r2, r3, r4, r5);
  fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(res, null, 1));
  // usage counts: every page view, open and export sends one beacon
  const kinds = events.reduce((m, e) => ((m[e.e] = (m[e.e] || 0) + 1), m), {});
  console.log('Events:', kinds, 'e.g.', events.find((e) => e.e === 'export_ok'));
  for (const k of ['view', 'open', 'open_ok', 'export_ok']) if (!kinds[k]) fail('no ' + k + ' event');
  if (events.some((e) => e.t !== 'cadhop' || /\.(step|stp|stl|3mf|obj|glb|igs)$/i.test(e.d))) fail('event carries a file name or wrong tool');
  console.log('failures:', failures);
  process.exitCode = failures ? 1 : 0;
  await browser.close(); server.close();
})();
