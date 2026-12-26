// Static site generator: one working tool page per entry in src/pages.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UI, fmt } from '../src/i18n.js';
import { entryHash } from './entry-hash.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NOINDEX = process.env.NOINDEX === '1';
const SITE = (process.env.SITE_URL || 'https://cadhop.com').replace(/\/$/, '');
const BRAND = process.env.BRAND || 'CadHop';
const src = path.join(root, 'src'), dist = path.resolve(process.env.OUT || path.join(root, 'dist')), nm = path.join(root, 'node_modules');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// pages: src/pages.json plus one file per tool family in src/pages.d/*.json (each an array of page entries)
const pagesD = path.join(src, 'pages.d');
const pages = [JSON.parse(fs.readFileSync(path.join(src, 'pages.json'), 'utf8')),
  ...(fs.existsSync(pagesD) ? fs.readdirSync(pagesD).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(fs.readFileSync(path.join(pagesD, f), 'utf8'))) : [])].flat();
// hashes of the entries exactly as read, before anything below touches them (for <lastmod>, see the sitemap)
const entryHashes = new Map(pages.map((p) => [p.slug, entryHash(p)]));
// tool modules: src/gen/<name>.js (generator pages: "gen": name; panels on file pages: "addon": name)
const genDir = path.join(src, 'gen');
const genFiles = fs.existsSync(genDir) ? fs.readdirSync(genDir).filter((f) => f.endsWith('.js')).sort() : [];
// a module's third-party files: src/gen/<name>.vendor.json = { "files": [{ "from": "<path in node_modules>", "to": "<path under dist/vendor/>" }], "licenses": [{ "name": "...", "file": "<path in node_modules>" }] }
const genVendor = fs.existsSync(genDir) ? fs.readdirSync(genDir).filter((f) => f.endsWith('.vendor.json')).sort().map((f) => JSON.parse(fs.readFileSync(path.join(genDir, f), 'utf8'))) : [];
for (const p of pages) for (const k of ['gen', 'addon']) if (p[k] && !genFiles.includes(p[k] + '.js')) throw new Error(`${p.slug}: src/gen/${p[k]}.js missing`);
const tpl = fs.readFileSync(path.join(src, 'template.html'), 'utf8');

// optional page fields: "h2": { "howto": "...", "faq": "..." } replaces the standard headings;
// "sections": [{ "h2": "...", "html": "..." }] adds info blocks between "How to use it" and the FAQ (html is inserted as is)
const SECTION_TAGS = new Set(['p', 'ul', 'li', 'strong', 'em', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'a']);
// The only outside addresses a page body may link to: our own open-source code, and our own related site
// (SKP Older, linked once from /obj-to-stl/; one contextual link, never site-wide).
const OWN_LINKS = ['https://github.com/shenjiayi692-maker/stl-to-step', 'https://skpolder.com/'];
// Source links: the official specification behind a fact the page states (at most one per page, on the existing words).
const SOURCE_LINKS = [
  'https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#coordinate-system-and-units', // glTF units are metres (/glb-to-stl/)
  'https://github.com/3MFConsortium/spec_core/blob/master/3MF%20Core%20Specification.md', // 3MF model unit attribute (/stl-to-3mf/)
];
for (const p of pages) {
  if (p.h2 !== undefined && (typeof p.h2 !== 'object' || Object.keys(p.h2).some((k) => !['howto', 'faq'].includes(k)))) console.warn(`warning: ${p.slug || '/'}: "h2" takes only "howto" and "faq"`);
  if (p.sections === undefined) continue;
  if (!Array.isArray(p.sections)) throw new Error(`${p.slug}: "sections" must be an array`);
  p.sections.forEach((x, i) => {
    if (!x || !x.h2 || typeof x.html !== 'string') throw new Error(`${p.slug}: sections[${i}] needs "h2" and "html"`);
    for (const [, tag, attrs] of x.html.matchAll(/<\s*([a-zA-Z][\w-]*)([^>]*)>/g)) {
      const t = tag.toLowerCase();
      if (!SECTION_TAGS.has(t)) console.warn(`warning: ${p.slug || '/'}: sections[${i}] uses <${t}> (allowed: ${[...SECTION_TAGS].join(', ')})`);
      else if (t === 'a' && !/^\s*$/.test(attrs) && !/\shref="\/(?!\/)[^"]*"/.test(attrs) && ![...OWN_LINKS, ...SOURCE_LINKS].some((u) => attrs === ` href="${u}"`)) console.warn(`warning: ${p.slug || '/'}: sections[${i}] link must be internal (href="/..."): <a${attrs}>`);
    }
  });
}

// "No file? Try a sample": files in public/samples/ (made by scripts/make-samples.mjs), chosen by the page's accept list.
// File and picture pages (not generators); home pages offer STEP and STL, other pages the first match.
// Picture pages: medal.png (grey picture for a relief), landscape.jpg (drawn scene for a lithophane); a page can name
// its own file with "sample": "<file>" in pages.json (png-to-stl: gear.png, a shape on a transparent background).
const SAMPLE = { step: 'bracket.step', stp: 'bracket.step', iges: 'bracket.step', igs: 'bracket.step', brep: 'bracket.step', stl: 'bracket.stl', '3mf': 'two-parts.3mf', obj: 'bracket.obj', glb: 'bracket.glb', gltf: 'bracket.glb',
  png: 'medal.png', jpg: 'landscape.jpg', jpeg: 'landscape.jpg' };
const samplesOf = (p) => {
  if (p.gen) return [];
  if (p.sample) { if (!fs.existsSync(path.join(root, 'public/samples', p.sample))) throw new Error(`${p.slug}: public/samples/${p.sample} missing`); return [p.sample]; }
  const list = [...new Set(p.accept.map((x) => SAMPLE[x]).filter(Boolean))].filter((f) => fs.existsSync(path.join(root, 'public/samples', f)));
  return list.slice(0, p.slug === '' || p.slug === p.lang ? 2 : 1);
};

try { fs.rmSync(dist, { recursive: true, force: true }); } catch { /* no delete permission: overwrite in place */ }
const cp = (from, to) => { fs.mkdirSync(path.dirname(path.join(dist, to)), { recursive: true }); fs.copyFileSync(from, path.join(dist, to)); };
const t = path.join(nm, 'three');
cp(path.join(t, 'build/three.module.js'), 'vendor/three/three.module.js');
cp(path.join(t, 'build/three.core.js'), 'vendor/three/three.core.js');
for (const f of ['controls/OrbitControls.js', 'loaders/STLLoader.js', 'loaders/OBJLoader.js', 'loaders/3MFLoader.js', 'loaders/GLTFLoader.js',
  'exporters/STLExporter.js', 'exporters/OBJExporter.js', 'exporters/GLTFExporter.js', 'libs/fflate.module.js', 'utils/BufferGeometryUtils.js', 'utils/SkeletonUtils.js'])
  cp(path.join(t, 'examples/jsm', f), 'vendor/three/addons/' + f);
cp(path.join(nm, 'three/examples/jsm/libs/fflate.module.js'), 'vendor/fflate.module.js');
for (const f of ['occt-import-js.js', 'occt-import-js.wasm']) cp(path.join(nm, 'occt-import-js/dist', f), 'vendor/' + f);
for (const f of ['app.js', 'cad-worker.js', 'exporters.js', 'relief.js', 'i18n.js', 'styles.css']) cp(path.join(src, f), f);
fs.cpSync(path.join(root, 'public'), dist, { recursive: true }); // includes public/samples/
for (const f of genFiles) cp(path.join(genDir, f), 'gen/' + f);
for (const v of genVendor) for (const f of v.files || []) cp(path.join(nm, f.from), 'vendor/' + f.to);

const url = (p) => `${SITE}/${p.slug ? p.slug + '/' : ''}`;
const langOf = (p) => p.lang || 'en';
const href = (p) => `/${p.slug ? p.slug + '/' : ''}`;
// navigation per language (German labels follow German search wording)
const NAV = {
  en: [['3mf-to-stl', '3MF To STL'], ['step-to-stl', 'STEP To STL'], ['stl-to-step', 'STL To STEP'], ['step-file-viewer', 'STEP File Viewer'], ['stl-viewer', 'STL Viewer']],
  de: [['de/3mf-to-stl', '3MF in STL'], ['de/step-to-stl', 'STEP in STL'], ['de/stl-to-step', 'STL in STEP'], ['de/stl-viewer', 'STL-Viewer']],
};
const navHtml = (lang) => NAV[lang].map(([slug, label]) => { const p = pages.find((x) => x.slug === slug); if (!p) throw new Error('nav page missing: ' + slug); return `<a href="${href(p)}">${esc(label)}</a>`; }).join('');
// language versions: English page slug -> { en: page, de: page }. A non-English page names its English page in "pair".
const versions = new Map();
for (const p of pages) { const key = langOf(p) === 'en' ? p.slug : p.pair; if (key === undefined) throw new Error(`${p.slug}: non-English page without "pair"`); if (!versions.has(key)) versions.set(key, {}); versions.get(key)[langOf(p)] = p; }
for (const [key, v] of versions) if (!v.en) throw new Error(`"pair": "${key}" has no English page`);

// who runs the site: one Organization and one WebSite entity on every page; each page's WebApplication points to them by @id
const ORG_ID = `${SITE}/#organization`, SITE_ID = `${SITE}/#website`;
const ORG = { '@context': 'https://schema.org', '@type': 'Organization', '@id': ORG_ID, name: BRAND, url: `${SITE}/`, logo: `${SITE}/favicon.svg`, email: 'hello@cadhop.com',
  founder: { '@type': 'Person', name: 'Jiayi' }, sameAs: ['https://github.com/shenjiayi692-maker/stl-to-step', 'https://www.saashub.com/cadhop'] };
const WEBSITE = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE_ID, name: BRAND, url: `${SITE}/`, publisher: { '@id': ORG_ID } };

for (const p of pages) {
  const jsonld = [
    ORG, WEBSITE,
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: p.h1, url: url(p), inLanguage: langOf(p), isPartOf: { '@id': SITE_ID }, publisher: { '@id': ORG_ID }, provider: { '@id': ORG_ID }, applicationCategory: 'MultimediaApplication', operatingSystem: 'Any (web browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: langOf(p) === 'de' ? 'EUR' : 'USD' }, description: p.description },
    { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: langOf(p), mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  const accLabel = [...new Set(p.accept.map((x) => ({ stp: 'step', igs: 'iges' }[x] || x)))].slice(0, 3).map((x) => x.toUpperCase()).join(' / ');
  const lang = langOf(p), L = UI[lang];
  // every format the tool opens (src/app.js ALL), grouped; this page's own formats first
  const GROUPS = [['step', 'STEP/STP'], ['iges', 'IGES/IGS'], ['brep', 'BREP'], ['stl', 'STL'], ['3mf', '3MF'], ['obj', 'OBJ'], ['glb', 'GLB/glTF'], ['png', 'PNG/JPG/WebP/BMP']];
  const norm = (x) => ({ stp: 'step', igs: 'iges', gltf: 'glb', jpg: 'png', jpeg: 'png', webp: 'png', bmp: 'png' }[x] || x);
  const own = new Set(p.accept.map(norm));
  const fmtList = [...GROUPS.filter(([k]) => own.has(k)), ...GROUPS.filter(([k]) => !own.has(k))].map(([, l]) => l).join(', ');
  const formatsLine = fmt(L.formatsLine, { list: fmtList }) + (p.dropNote ? ' · ' + p.dropNote : '');
  const v = versions.get(lang === 'en' ? p.slug : p.pair);
  const langs = Object.keys(v);
  const alternates = langs.length > 1 ? [...langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${url(v[l])}">`), `<link rel="alternate" hreflang="x-default" href="${url(v.en)}">`].join('\n') : '';
  const other = langs.find((l) => l !== lang);
  const u = Object.fromEntries(Object.entries(L).map(([k, val]) => [`u_${k}`, k === 'footer' || k === 'credit' ? val : esc(val)]));
  const vars = {
    ...u, lang, alternates, ogLocale: L.locale.replace('-', '_'), home: lang === 'en' ? '/' : `/${lang}/`,
    // home pages open every format, so their drop box does not name three of them
    u_dropTitle: esc(p.slug === '' || p.slug === lang ? L.dropTitleAny : fmt(L.dropTitle, { types: accLabel })), u_ogAlt: esc(fmt(L.ogAlt, { brand: BRAND })),
    langSwitch: other ? `<a class="lang" href="${href(v[other])}" hreflang="${other}" lang="${other}">${esc(UI[lang].otherLang)}</a>` : '',
    title: esc(p.title), description: esc(p.description), canonical: url(p), brand: esc(BRAND), nav: navHtml(lang), ogImage: SITE + '/og.png',
    robots: NOINDEX ? '<meta name="robots" content="noindex,nofollow">' : '',
    jsonld: JSON.stringify(jsonld).replace(/</g, '\\u003c'),
    h1: esc(p.h1), h1lower: esc(p.h1.charAt(0).toLowerCase() + p.h1.slice(1)), lead: esc(p.lead),
    accept: p.accept.join(','), acceptAttr: p.accept.map((x) => '.' + x).join(','), acceptLabel: accLabel,
    out: p.out, outputs: p.outputs.join(','), kind: p.kind, quality: p.quality ? 'true' : 'false',
    gen: esc(p.gen || ''), addon: esc(p.addon || ''), defaults: esc(JSON.stringify(p.defaults || {})), dropHidden: p.gen ? 'hidden' : '',
    uploadHint: esc(p.uploadHint || L.uploadHint), formatsLine: esc(formatsLine),
    steps: p.steps.map((s) => `<li>${esc(s)}</li>`).join(''),
    h2howto: esc((p.h2 && p.h2.howto) || L.howto), h2faq: esc((p.h2 && p.h2.faq) || L.questions),
    sections: (p.sections || []).map((x) => `<section class="info-section"><h2>${esc(x.h2)}</h2>${x.html.replace(/<table\b/g, '<div class="table-wrap"><table').replace(/<\/table>/g, '</table></div>')}</section>`).join('\n  '),
    samples: (() => { const s = samplesOf(p); return s.length ? `<p id="samples" class="samples">${esc(L.sampleLead)} ${s.map((f) => `<button type="button" class="ghost" data-sample="/samples/${f}">${esc(f)}</button>`).join(' ')}</p>` : ''; })(),
    faq: p.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join(''),
    related: pages.filter((x) => x !== p && langOf(x) === lang).map((x) => `<li><a href="${href(x)}">${esc(x.h1)}</a></li>`).join(''),
  };
  const html = tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : ''));
  const dir = path.join(dist, p.slug); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// licenses page
const lic = ['three/LICENSE', 'occt-import-js/LICENSE.md', 'occt-import-js/dist/license.occt.txt', 'fflate/LICENSE']
  .map((f) => path.join(nm, f)).filter(fs.existsSync).map((f) => `<h2>${esc(path.relative(nm, f))}</h2><pre>${esc(fs.readFileSync(f, 'utf8'))}</pre>`).join('')
  + genVendor.flatMap((v) => v.licenses || []).map((l) => `<h2>${esc(l.name)}</h2><pre>${esc(fs.readFileSync(path.join(nm, l.file), 'utf8'))}</pre>`).join('');
fs.mkdirSync(path.join(dist, 'licenses'), { recursive: true });
fs.writeFileSync(path.join(dist, 'licenses/index.html'), `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Open-source licenses | ${esc(BRAND)}</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/styles.css"><main><h1>Open-source licenses</h1><p>This site runs three.js (MIT), occt-import-js (LGPL-2.1, built on Open CASCADE Technology, LGPL-2.1 with exception), fflate (MIT), opentype.js (MIT) and qrcode-generator (MIT), loaded unmodified as separate files. The 3D text tools use free fonts under the SIL Open Font License or Apache License 2.0. All licences are listed below.</p>${lic}<p><a href="/">Back</a></p></main>`);

// privacy page (indexable, linked from the footer)
fs.mkdirSync(path.join(dist, 'privacy'), { recursive: true });
fs.writeFileSync(path.join(dist, 'privacy/index.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Privacy | ${esc(BRAND)}</title><meta name="description" content="How ${esc(BRAND)} handles your files and data: files are converted in your browser and never uploaded."><link rel="canonical" href="${SITE}/privacy/"><link rel="stylesheet" href="/styles.css"><header class="top"><a class="brand" href="/">${esc(BRAND)}</a></header><main><h1>Privacy</h1><p><strong>Your files never leave your device.</strong> STEP, STL, 3MF, OBJ and GLB files are opened and converted by code running in your browser. Nothing about a file's content or name is sent to us or to anyone else.</p><h2>Anonymous usage counts</h2><p>To learn which conversions work and where visitors come from, each page sends anonymous counts: that the page was viewed and the referring site (for example "google.com" or "direct"), that a file was opened, whether it loaded, whether the browser could show the 3D preview, which formats an export went from and to (for example "step:stl"), and a press on one of the "Missing something?" buttons shown after a download. Only daily totals are stored. File names, file contents, IP addresses and cookies are not recorded.</p><h2>Hosting</h2><p>The site is hosted on Cloudflare. As with any website, Cloudflare processes technical request data such as IP addresses to deliver pages.</p><h2>Contact</h2><p>A file that does not convert correctly, or anything else: <a href="mailto:hello@cadhop.com?subject=%5B${encodeURIComponent(BRAND)}%20feedback%5D">hello@cadhop.com</a>. If you attach a file, it is used only to fix the tool and deleted afterwards.</p></main><footer><p><a href="/">Back to the converter</a></p></footer></html>`);

// 404 page: its presence makes Cloudflare Pages return real 404s instead of serving the home page for unknown paths
fs.writeFileSync(path.join(dist, '404.html'), `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | ${esc(BRAND)}</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/styles.css"><header class="top"><a class="brand" href="/">${esc(BRAND)}</a></header><main><h1>Page not found</h1><p>This page doesn't exist. Try one of the free converters:</p><ul>${pages.filter((p) => langOf(p) === 'en').map((p) => `<li><a href="${href(p)}">${esc(p.h1)}</a></li>`).join('')}</ul></main></html>`);

fs.writeFileSync(path.join(dist, 'robots.txt'), NOINDEX ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
// Impressum (operator details; German + English; not in sitemap)
fs.mkdirSync(path.join(dist, 'impressum'), { recursive: true });
fs.writeFileSync(path.join(dist, 'impressum/index.html'), `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Impressum | ${esc(BRAND)}</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="${SITE}/impressum/"><link rel="stylesheet" href="/styles.css"><header class="top"><a class="brand" href="/de/">${esc(BRAND)}</a></header><main><h1>Impressum</h1><h2>Anbieter</h2><p>Jiayi Shen</p><h2>Kontakt</h2><p>E-Mail: <a href="mailto:hello@cadhop.com">hello@cadhop.com</a></p><p>${esc(BRAND)} ist ein kostenloses Werkzeug ohne Anmeldung. Alle Dateien werden in Ihrem Browser verarbeitet und nicht hochgeladen.</p><h2 lang="en">Legal notice (English)</h2><p lang="en">Operator: Jiayi Shen. Contact: <a href="mailto:hello@cadhop.com">hello@cadhop.com</a>.</p></main><footer><p><a href="/de/">Zurück zum Konverter</a> · <a href="/">Back to the converter</a></p></footer></html>`);

// <lastmod>: src/updated.json holds, per page, the day its entry in src/pages.json / src/pages.d last changed, and a hash of that entry.
// After changing a page's text run `node scripts/stamp-updated.mjs` and commit the file. If that was forgotten, the hash no longer
// matches and the page gets today's date here (it did change, and this build publishes it), so the sitemap never claims an older date.
const updated = JSON.parse(fs.readFileSync(path.join(src, 'updated.json'), 'utf8'));
const today = new Date().toISOString().slice(0, 10);
const lastmod = (p) => { const u = updated[p.slug]; if (u && u.hash === entryHashes.get(p.slug)) return u.date; console.warn(`warning: ${p.slug || '/'}: changed since src/updated.json was stamped; sitemap uses ${today}. Run: node scripts/stamp-updated.mjs`); return today; };
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => `<url><loc>${url(p)}</loc><lastmod>${lastmod(p)}</lastmod></url>`).join('')}<url><loc>${SITE}/privacy/</loc></url></urlset>\n`);
// Cache busting: our own scripts and styles are requested with ?v=<content hash>, so a visitor never gets
// a new page with an old cached script (Cloudflare adds a browser cache time to them).
{
  const crypto = await import('node:crypto');
  const own = ['app.js', 'cad-worker.js', 'exporters.js', 'relief.js', 'i18n.js', 'styles.css', ...genFiles.map((f) => 'gen/' + f)];
  const v = crypto.createHash('sha1').update(own.map((f) => fs.readFileSync(path.join(src, f))).join('\0')).digest('hex').slice(0, 10);
  const appPath = path.join(dist, 'app.js');
  let app = fs.readFileSync(appPath, 'utf8');
  for (const f of ['relief.js', 'exporters.js', 'i18n.js']) app = app.replace(`from '/${f}'`, `from '/${f}?v=${v}'`);
  app = app.replace("new Worker('/cad-worker.js')", `new Worker('/cad-worker.js?v=${v}')`);
  app = app.replace("const VQ = '';", `const VQ = '?v=${v}';`); // tool modules in /gen/ are imported with this suffix
  if (!app.includes(`?v=${v}`) || app.split(`?v=${v}`).length !== 6) throw new Error('cache-busting: app.js imports not found');
  fs.writeFileSync(appPath, app);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (e.name === 'vendor' ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []);
  for (const f of walk(dist)) {
    const html = fs.readFileSync(f, 'utf8').replace('href="/styles.css"', `href="/styles.css?v=${v}"`).replace('src="/app.js"', `src="/app.js?v=${v}"`);
    fs.writeFileSync(f, html);
  }
}
console.log(`built ${pages.length} pages → dist/ (SITE=${SITE}${NOINDEX ? ', noindex' : ''})`);
