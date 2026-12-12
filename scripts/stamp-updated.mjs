// Records in src/updated.json the day each page's entry last changed (for <lastmod> in the sitemap).
// Run after changing a page's text:  node scripts/stamp-updated.mjs            (uses today's date)
//                                    node scripts/stamp-updated.mjs 2026-12-20 (uses the given date)
// Pages whose entry is unchanged keep their date.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { entryHash } from './entry-hash.mjs';

const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const day = process.argv[2] || new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('date must be YYYY-MM-DD');
const pagesD = path.join(src, 'pages.d');
const pages = [JSON.parse(fs.readFileSync(path.join(src, 'pages.json'), 'utf8')),
  ...(fs.existsSync(pagesD) ? fs.readdirSync(pagesD).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(fs.readFileSync(path.join(pagesD, f), 'utf8'))) : [])].flat();
const file = path.join(src, 'updated.json');
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
const out = {}; let n = 0;
for (const p of pages) {
  const hash = entryHash(p);
  if (old[p.slug] && old[p.slug].hash === hash) out[p.slug] = old[p.slug];
  else { out[p.slug] = { date: day, hash }; n++; console.log(`${p.slug || '/'}: ${day}`); }
}
fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
console.log(n ? `${n} page(s) stamped` : 'nothing changed');
