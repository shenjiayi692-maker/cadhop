// Live site check: opens https://cadhop.com in headless Chrome like a visitor and checks the core flows.
// Runs daily in GitHub Actions (.github/workflows/live-check.yml) and on demand. Exit code 1 = something is broken.
// Usage: BASE=https://cadhop.com node scripts/live-check.cjs      (needs playwright + chromium)
// Usage stats are blocked (requests to /api/e are aborted) so the check never adds fake visits to the counts.
const { chromium } = require(process.env.PW || 'playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const BASE = (process.env.BASE || 'https://cadhop.com').replace(/\/$/, '');
const T = path.resolve(__dirname, '../node_modules/occt-import-js/test/testfiles/cax-if/as1-oc-214.stp');
const DUCK = 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Duck/glTF-Binary/Duck.glb';
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'live-'));
const results = []; let failures = 0;
const ok = (name, detail = '') => { results.push(`PASS ${name}${detail ? ' — ' + detail : ''}`); };
const bad = (name, detail) => { failures++; results.push(`FAIL ${name} — ${detail}`); };
const near = (a, b, tol = 0.05) => Math.abs(a - b) <= tol;

// binary STL: size and closed-solid check (every edge shared by exactly two triangles, opposite directions)
function stl(file) {
  const b = fs.readFileSync(file); const n = b.readUInt32LE(80); const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  const ids = new Map(); let id = 0; const vid = (k) => { if (!ids.has(k)) ids.set(k, id++); return ids.get(k); }; const edges = new Map();
  for (let t = 0; t < n; t++) {
    const o = 84 + t * 50 + 12; const v = [];
    for (let k = 0; k < 3; k++) { const p = [0, 4, 8].map((d) => b.readFloatLE(o + k * 12 + d)); p.forEach((c, i) => { min[i] = Math.min(min[i], c); max[i] = Math.max(max[i], c); }); v.push(vid(p.map((c) => c.toFixed(4)).join())); }
    for (let e = 0; e < 3; e++) { const a = v[e], c = v[(e + 1) % 3]; const k = a < c ? a + ',' + c : c + ',' + a; const r = edges.get(k) || [0, 0]; r[0]++; r[1] += a < c ? 1 : -1; edges.set(k, r); }
  }
  let open = 0; for (const [, [c, d]] of edges) if (c !== 2 || d !== 0) open++;
  return { tris: n, size: max.map((m, i) => +(m - min[i]).toFixed(2)), open };
}

async function check(browser, label, viewport) {
  const ctx = await browser.newContext({ viewport, acceptDownloads: true, ...(viewport.width < 768 ? { isMobile: true, hasTouch: true } : {}) });
  await ctx.route('**/api/e', (r) => r.abort());
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/api\/e|ERR_FAILED/.test(m.text())) errs.push(m.text()); });
  const L = (s) => `[${label}] ${s}`;
  const shown = (id) => page.evaluate((i) => { const e = document.getElementById(i); return !!e && getComputedStyle(e).display !== 'none'; }, id);
  const loaded = () => page.waitForFunction(() => { const c = document.querySelector('#controls'); return (c && !c.hidden) || /err/.test(document.querySelector('#status').className); }, null, { timeout: 90000 });
  const info = () => page.textContent('#info');
  const download = async (fmt) => { await page.selectOption('#format', fmt); const [d] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.click('#download')]); const p = path.join(out, `${label}-${d.suggestedFilename()}`); await d.saveAs(p); return p; };
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  const step = async (name, fn) => { const n = errs.length; try { await fn(); } catch (e) { bad(L(name), e.message.split('\n')[0]); } if (errs.length > n) bad(L(name), 'page errors: ' + errs.slice(n).join(' | ')); };

  await step('home page, link to STEP to STL', async () => {
    const r = await page.goto(BASE + '/'); if (r.status() !== 200) throw new Error('status ' + r.status());
    await page.click('a[href="/step-to-stl/"]'); await page.waitForURL('**/step-to-stl/');
    ok(L('home page, link to STEP to STL'), 'loaded and navigated by a normal link');
  });

  await step('nothing shown before a file is opened', async () => {
    await page.goto(BASE + '/stl-viewer/');
    const vis = { controls: await shown('controls'), quality: await shown('qualityWrap'), relief: await shown('reliefWrap') };
    if (Object.values(vis).some(Boolean)) throw new Error('visible: ' + JSON.stringify(vis));
    ok(L('nothing shown before a file is opened'), 'no download button / quality / relief controls on /stl-viewer/');
  });

  await step('Image to STL (relief)', async () => {
    await page.goto(BASE + '/image-to-stl/');
    // a dark logo on a transparent background, drawn in the page
    const png = await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#222'; x.beginPath(); x.arc(100, 100, 70, 0, 7); x.fill(); x.fillRect(200, 60, 80, 80); const b = await new Promise((r) => c.toBlob(r, 'image/png')); return Array.from(new Uint8Array(await b.arrayBuffer())); });
    const f = path.join(out, 'logo.png'); fs.writeFileSync(f, Buffer.from(png));
    await page.setInputFiles('#file', f); await loaded();
    if (!(await shown('reliefWrap'))) throw new Error('relief controls not shown');
    if (await shown('qualityWrap')) throw new Error('STEP mesh quality shown on PNG page');
    if (!/100 × [\d.]+ × 3 mm/.test(await info())) throw new Error('size line: ' + (await info()));
    let s = stl(await download('stl'));
    if (s.open || !near(s.size[0], 100) || !near(s.size[2], 3)) throw new Error('STL ' + JSON.stringify(s));
    await page.fill('#rWidth', '50'); await page.waitForFunction(() => /50 × /.test(document.querySelector('#info').textContent), null, { timeout: 30000 });
    s = stl(await download('stl'));
    if (s.open || !near(s.size[0], 50)) throw new Error('STL after width 50: ' + JSON.stringify(s));
    ok(L('Image to STL (relief)'), `closed solid, 100 × ${s.size[1] * 2} × 3 mm; width change to 50 mm works`);
  });

  await step('JPG to STL (lithophane)', async () => {
    await page.goto(BASE + '/jpg-to-stl/');
    const jpg = await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 400; c.height = 300; const x = c.getContext('2d'); const g = x.createRadialGradient(200, 150, 10, 200, 150, 200); g.addColorStop(0, '#fff'); g.addColorStop(1, '#222'); x.fillStyle = g; x.fillRect(0, 0, 400, 300); const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9)); return Array.from(new Uint8Array(await b.arrayBuffer())); });
    const f = path.join(out, 'photo.jpg'); fs.writeFileSync(f, Buffer.from(jpg));
    await page.setInputFiles('#file', f); await loaded();
    await page.fill('#rBase', '0.8'); await page.fill('#rRelief', '2.4');
    await page.waitForFunction(() => /× 3\.2 mm/.test(document.querySelector('#info').textContent), null, { timeout: 30000 });
    const s = stl(await download('stl')); if (s.open || !near(s.size[2], 3.2)) throw new Error('STL ' + JSON.stringify(s));
    ok(L('JPG to STL (lithophane)'), `closed solid, ${s.size.join(' × ')} mm`);
  });

  await step('STEP to STL', async () => {
    await page.goto(BASE + '/step-to-stl/');
    const t0 = Date.now(); await page.setInputFiles('#file', T); await loaded();
    const i = await info(); if (!/200 × 150 × 84/.test(i) || !/18 parts/.test(i)) throw new Error('info: ' + i);
    const s = stl(await download('stl')); if (!near(s.size[0], 200, 0.5) || !near(s.size[1], 150, 0.5) || !near(s.size[2], 84, 0.5)) throw new Error('STL ' + JSON.stringify(s));
    ok(L('STEP to STL'), `CAx-IF assembly, 18 parts, 200 × 150 × 84 mm, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  });

  await step('GLB to OBJ (textures)', async () => {
    await page.goto(BASE + '/glb-to-obj/');
    const r = await fetch(DUCK); const f = path.join(out, 'Duck.glb'); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    await page.setInputFiles('#file', f); await loaded();
    const p = await download('obj'); const z = fs.readFileSync(p);
    if (!p.endsWith('.zip') || z.readUInt32LE(0) !== 0x04034b50) throw new Error('not a zip: ' + path.basename(p));
    const names = z.toString('latin1').match(/[\w.-]+\.(obj|mtl|png)/g) || [];
    for (const ext of ['obj', 'mtl', 'png']) if (!names.some((n) => n.endsWith('.' + ext))) throw new Error('zip lacks .' + ext);
    ok(L('GLB to OBJ (textures)'), 'zip with .obj, .mtl and texture PNG');
  });

  await step('German page (/de/)', async () => {
    const r = await page.goto(BASE + '/de/step-to-stl/'); if (r.status() !== 200) throw new Error('status ' + r.status());
    const lang = await page.getAttribute('html', 'lang'); if (lang !== 'de') throw new Error('html lang ' + lang);
    const alt = await page.$$eval('link[rel=alternate][hreflang]', (l) => l.map((x) => x.hreflang + '=' + new URL(x.href).pathname).sort().join(' '));
    if (alt !== 'de=/de/step-to-stl/ en=/step-to-stl/ x-default=/step-to-stl/') throw new Error('hreflang: ' + alt);
    await page.setInputFiles('#file', T); await loaded();
    const i = await info(); if (!/Voraussichtliche Abmessungen nach dem Export/.test(i) || !/200 × 150 × 84/.test(i) || !/18 Teile/.test(i)) throw new Error('info: ' + i);
    if (!/geladen/.test(await page.textContent('#status'))) throw new Error('status not German: ' + (await page.textContent('#status')));
    if ((await page.textContent('#download')) !== 'STL herunterladen') throw new Error('button: ' + (await page.textContent('#download')));
    await page.click('a.lang'); await page.waitForURL('**/step-to-stl/'); if ((await page.getAttribute('html', 'lang')) !== 'en') throw new Error('switch to English failed');
    await page.goto(BASE + '/de/'); const ov2 = await overflow(); if (ov2 > 2) throw new Error(`German home is ${ov2}px wider than the screen`);
    ok(L('German page (/de/)'), 'German UI and messages, hreflang both ways, STEP converts, language switch works');
  });

  // checks for newer tools: scripts/checks/<name>.cjs, each `module.exports = async (c) => {...}`
  // c = { page, BASE, step, ok, bad, L, download, stl, out, info, loaded, shown, overflow, near, fs, path }
  const cdir = path.join(__dirname, 'checks');
  for (const f of fs.existsSync(cdir) ? fs.readdirSync(cdir).filter((x) => x.endsWith('.cjs')).sort() : [])
    await require(path.join(cdir, f))({ page, BASE, step, ok, bad, L, download, stl, out, info, loaded, shown, overflow, near, fs, path });

  const ov = await overflow(); if (ov > 2) bad(L('layout'), `page is ${ov}px wider than the screen`); else ok(L('layout'), 'no sideways scrolling');
  await ctx.close();
}

(async () => {
  // plain HTTP checks
  const head = async (u, opt = {}) => fetch(BASE + u, { redirect: 'manual', ...opt });
  try {
    const fixed = ['/de/', '/de/stl-viewer/', '/de/3mf-to-stl/', '/de/stl-to-step/', '/de/step-to-stl/', '/', '/3mf-to-stl/', '/step-to-stl/', '/stl-to-step/', '/step-file-viewer/', '/stl-viewer/', '/obj-to-stl/', '/glb-to-stl/', '/glb-to-obj/', '/stl-to-obj/', '/image-to-stl/', '/png-to-stl/', '/jpg-to-stl/', '/stl-to-3mf/', '/privacy/', '/impressum/'];
    // plus every page in the sitemap, so new tool pages are checked without editing this list
    const smPaths = ((await (await head('/sitemap.xml')).text()).match(/<loc>[^<]+/g) || []).map((x) => new URL(x.slice(5)).pathname);
    const pages = [...new Set([...fixed, ...smPaths])];
    const bads = []; for (const u of pages) { const r = await head(u); if (r.status !== 200) bads.push(u + ' ' + r.status); }
    if (bads.length) bad('all pages return 200', bads.join(', ')); else ok('all pages return 200', pages.length + ' pages');
    const nf = await head('/nope-' + Date.now() + '/'); nf.status === 404 ? ok('unknown page returns 404') : bad('unknown page returns 404', 'got ' + nf.status);
    const sm = await (await head('/sitemap.xml')).text(); const n = (sm.match(/<loc>/g) || []).length; n >= 20 ? ok('sitemap', n + ' URLs') : bad('sitemap', n + ' URLs');
    if (BASE === 'https://cadhop.com') {
      const w = await fetch('https://www.cadhop.com/step-to-stl/?utm_source=check', { redirect: 'manual' });
      (w.status === 301 && w.headers.get('location') === 'https://cadhop.com/step-to-stl/?utm_source=check') ? ok('www redirects to cadhop.com', '301, path and utm kept') : bad('www redirects to cadhop.com', w.status + ' ' + w.headers.get('location'));
      // http must redirect to https, otherwise Google indexes http:// copies (seen in GSC 2026-12-02; fixed with Cloudflare "Always Use HTTPS")
      for (const u of ['http://cadhop.com/', 'http://cadhop.com/stl-viewer/']) {
        const h = await fetch(u, { redirect: 'manual' }); const loc = h.headers.get('location') || '';
        ([301, 308].includes(h.status) && loc === u.replace('http://', 'https://')) ? ok('http redirects to https: ' + u, h.status + ' → ' + loc) : bad('http redirects to https: ' + u, h.status + ' ' + loc);
      }
      const html = await (await head('/')).text(); const app = (html.match(/src="(\/app\.js\?v=[a-f0-9]+)"/) || [])[1];
      const cc = app && (await head(app)).headers.get('cache-control');
      (app && /max-age=0/.test(cc || '')) ? ok('scripts are versioned and revalidated', app) : bad('scripts are versioned and revalidated', `${app} ${cc}`);
    }
  } catch (e) { bad('HTTP checks', e.message); }

  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  await check(browser, 'desktop', { width: 1280, height: 800 });
  await check(browser, 'phone', { width: 375, height: 812 });
  await browser.close();

  const report = [`CadHop live check — ${BASE} — ${new Date().toISOString()}`, ...results, `failures: ${failures}`].join('\n');
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, '```\n' + report + '\n```\n');
  process.exit(failures ? 1 : 0);
})();
