// Unit test of the STL dimensions helpers (src/gen/measure.js). Run: node scripts/test-measure.mjs
import { PRINTERS, fit, maxScale, filamentMetres } from '../src/gen/measure.js';

let fails = 0;
const is = (name, cond, detail = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); if (!cond) fails++; };
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

const bambu = [256, 256, 256], mk4s = [250, 210, 220], mini = [180, 180, 180];
is('small cube fits as it stands', fit([20, 20, 20], mini).result === 'asis');
is('exact build volume fits', fit([180, 180, 180], mini).result === 'asis');
is('x/y swap counts as "as it stands" (turn on the plate)', fit([210, 250, 100], mk4s).result === 'asis');
is('tall part fits only on its side', fit([100, 100, 240], mk4s).result === 'rotate', JSON.stringify(fit([100, 100, 240], mk4s)));
const big = fit([300, 100, 100], bambu);
is('300 mm long part is too big for 256³', big.result === 'no');
is('… by 44 mm on one axis', near(big.over.reduce((a, b) => a + b, 0), 44), JSON.stringify(big.over));
is('max scale for 300 mm in 256³ is 256/300', near(maxScale([300, 100, 100], bambu), 256 / 300));
is('max scale is capped at 100%', maxScale([10, 10, 10], bambu) === 1);
is('max scale uses the best axis order', near(maxScale([400, 300, 100], mk4s), Math.max(250 / 400, 220 / 400)), String(maxScale([400, 300, 100], mk4s)));
// 1.75 mm filament: π·(0.0875 cm)² ≈ 0.02405 cm² per cm → 1 cm³ ≈ 41.58 cm = 0.4158 m
is('filament length for 1 cm³', near(filamentMetres(1), 1 / (Math.PI * 0.0875 ** 2) / 100, 1e-12), String(filamentMetres(1)));
is('PLA 1 kg spool ≈ 335 m of 1.75 mm', Math.abs(filamentMetres(1000 / 1.24) - 335) < 5, String(filamentMetres(1000 / 1.24)));
is('printer list: 10 printers, every volume positive', PRINTERS.length === 10 && PRINTERS.every((p) => p.slice(1).every((v) => v > 0)));
is('printer list: names unique', new Set(PRINTERS.map((p) => p[0])).size === PRINTERS.length);

console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
