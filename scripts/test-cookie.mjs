// Unit test of the cookie cutter geometry (src/gen/cookie.js). Run: node scripts/test-cookie.mjs
import { fillHoles, distance, removeSaddles, cutterHeights, columns } from '../src/gen/cookie.js';
import { meshStats } from '../src/gen/cost.js';

let fails = 0;
const is = (name, cond, detail = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); if (!cond) fails++; };
const near = (a, b, t) => Math.abs(a - b) <= t;

// distance transform: single cell in the middle
let w = 9, h = 9, m = new Uint8Array(w * h); m[4 * w + 4] = 1;
let d = distance(m, w, h);
is('distance 0 at the shape', d[4 * w + 4] === 0);
is('distance 1 next to it', near(d[4 * w + 5], 1, 1e-12));
is('distance √2 diagonal', near(d[5 * w + 5], Math.SQRT2, 1e-12));
is('distance 4 at the edge', near(d[4 * w + 0], 4, 1e-12));

// fill holes: a ring becomes a disc
w = 7; h = 7; m = new Uint8Array(w * h);
for (let y = 1; y < 6; y++) for (let x = 1; x < 6; x++) if (x === 1 || x === 5 || y === 1 || y === 5) m[y * w + x] = 1;
const f = fillHoles(m, w, h);
is('hole filled', f[3 * w + 3] === 1 && f[0] === 0, [...f].join(''));

// saddle removal
w = 2; h = 2; let hg = new Float32Array([5, 0, 0, 5]);
removeSaddles(hg, w, h, [5]);
is('saddle removed', !((hg[0] >= 5) === (hg[3] >= 5) && (hg[1] >= 5) === (hg[2] >= 5) && (hg[0] >= 5) !== (hg[1] >= 5)), [...hg].join(','));

// square cookie 20 × 20 cells (cell 0.5 mm → 10 mm), wall 1 mm, flange 2 mm × 1.5 mm, height 12 mm
const cell = 0.5; w = 40; h = 40; m = new Uint8Array(w * h);
for (let y = 10; y < 30; y++) for (let x = 10; x < 30; x++) m[y * w + x] = 1;
hg = cutterHeights(m, w, h, { cell, wall: 1, height: 12, flangeW: 2, flangeT: 1.5 });
is('inside the shape stays empty', hg[20 * w + 20] === 0);
is('wall right next to the shape', hg[20 * w + 9] === 12 && hg[20 * w + 8] === 12, `${hg[20 * w + 9]},${hg[20 * w + 8]}`);
is('flange further out', hg[20 * w + 6] === 1.5 && hg[20 * w + 4] === 1.5, `${hg[20 * w + 6]},${hg[20 * w + 4]}`);
is('nothing beyond the flange', hg[20 * w + 2] === 0, String(hg[20 * w + 2]));
let r = columns(hg, w, h, cell);
let st = meshStats(r.positions, r.indices);
is('square cutter is one closed solid', st.open === 0, 'open edges ' + st.open);
// expected volume: sum of cell heights × cell area
let want = 0; for (const v of hg) want += v * cell * cell;
is('volume = sum of columns', near(Math.abs(st.volume), want, 1e-3), `${st.volume} vs ${want}`);
is('outward normals (positive volume)', st.volume > 0, String(st.volume));

// a circle, no flange, and a ragged blob with diagonal contacts (saddles) — all must be closed
for (const [name, make, opt] of [
  ['circle without flange', (x, y) => (x - 50) ** 2 + (y - 50) ** 2 < 30 ** 2, { flangeW: 0 }],
  ['star-ish blob with saddles', (x, y) => ((x * 7 + y * 13) % 5 === 0 && Math.hypot(x - 50, y - 50) < 35) || Math.hypot(x - 50, y - 50) < 15, {}],
]) {
  w = 100; h = 100; m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (make(x, y)) m[y * w + x] = 1;
  hg = cutterHeights(m, w, h, { cell: 0.3, wall: 1.2, height: 15, flangeW: 3, flangeT: 1.6, ...opt });
  r = columns(hg, w, h, 0.3); st = meshStats(r.positions, r.indices);
  is(`${name}: closed`, st.open === 0, 'open edges ' + st.open);
  is(`${name}: positive volume`, st.volume > 0);
}

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
