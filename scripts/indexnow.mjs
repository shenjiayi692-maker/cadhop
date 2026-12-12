// IndexNow: tells Bing, Yandex, Seznam, Naver and other IndexNow engines about CadHop's URLs right away.
// The key file public/<KEY>.txt is copied to dist by the build and must be live at https://cadhop.com/<KEY>.txt first.
// Usage (after a deploy):  npm run build && node scripts/indexnow.mjs        -> POSTs every URL, prints the HTTP status
//                          node scripts/indexnow.mjs --dry                   -> prints the payload, sends nothing
// URLs come from dist/sitemap.xml; if it is not built, from src/pages.json. 200/202 = accepted.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const HOST = 'cadhop.com', SITE = `https://${HOST}`;
const KEY = '97b167e8ab121a23713224bdfd07d3ef';
const keyFile = path.join(root, 'public', `${KEY}.txt`);
if (!fs.existsSync(keyFile) || fs.readFileSync(keyFile, 'utf8') !== KEY) throw new Error(`public/${KEY}.txt missing or does not contain exactly the key`);

const sitemap = path.join(root, 'dist/sitemap.xml');
let urlList;
if (fs.existsSync(sitemap)) urlList = [...fs.readFileSync(sitemap, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
else urlList = JSON.parse(fs.readFileSync(path.join(root, 'src/pages.json'), 'utf8')).map((p) => `${SITE}/${p.slug ? p.slug + '/' : ''}`).concat(`${SITE}/privacy/`);
urlList = urlList.filter((u) => new URL(u).host === HOST); // a preview build with another SITE_URL would be rejected
if (!urlList.length) throw new Error(`no ${HOST} URLs found (was dist built with another SITE_URL?)`);

const payload = { host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList };
if (process.argv.includes('--dry')) { console.log(`dry run: would POST ${urlList.length} URLs to https://api.indexnow.org/indexnow`); console.log(JSON.stringify(payload, null, 2)); process.exit(0); }

const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify(payload) });
console.log(`IndexNow: HTTP ${res.status} ${res.statusText} for ${urlList.length} URLs`);
const text = await res.text(); if (text) console.log(text);
if (!res.ok) process.exit(1);
