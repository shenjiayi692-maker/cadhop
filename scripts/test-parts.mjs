// Unit test of the parts panel helpers (src/gen/parts.js). Run: node scripts/test-parts.mjs
import { partLabels, boxOf, unionBox, sizeOf, matchParts, exportNote, TEXT } from '../src/gen/parts.js';

let fails = 0;
const is = (name, cond, detail = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); if (!cond) fails++; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const L = partLabels(['nut', 'nut', 'rod', '', 'part', 'bolt', 'nut', '  ']);
is('labels: names kept, repeats numbered, empty → Part n', same(L, ['nut #1', 'nut #2', 'rod', 'Part 4', 'Part 5', 'bolt', 'nut #3', 'Part 8']), L.join(', '));
is('labels: single unnamed mesh (STL)', same(partLabels([undefined]), ['Part 1']));

const cube = new Float32Array([0, 0, 0, 10, 0, 0, 10, 20, 0, 0, 20, 30]);
const b = boxOf(cube);
is('box without matrix', same(sizeOf(b), [10, 20, 30]), sizeOf(b).join(' × '));
// rotate 90° about Z and move by (5,0,0): x' = -y + 5, y' = x
const m = [0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 5, 0, 0, 1];
const r = boxOf(cube, m);
is('box with matrix (rotation + move)', same(sizeOf(r).map((v) => +v.toFixed(6)), [20, 10, 30]) && r.min[0] === -15, JSON.stringify(r));
const u = unionBox([b, { min: [-5, 0, 0], max: [1, 1, 40] }]);
is('union of boxes', same(sizeOf(u), [15, 20, 40]));
is('empty box size is 0', same(sizeOf(unionBox([])), [0, 0, 0]));

is('search: case-insensitive substring', same(matchParts(L, 'NUT'), [0, 1, 6]));
is('search: all words must match', same(matchParts(L, 'nut 2'), [1]));
is('search: empty = all', matchParts(L, '  ').length === L.length);

is('export note: nothing hidden', exportNote(18, 18) === '');
is('export note: some hidden', exportNote(5, 18) === 'Exporting 5 of 18 parts: hidden parts are left out of the download.');
is('export note: all hidden', /All parts are hidden/.test(exportNote(0, 18)));
is('export note: single part', exportNote(1, 1) === '');

// German panel (/de/step-file-viewer/): same keys as English, German words
is('German text: same keys as English', same(Object.keys(TEXT.de).sort(), Object.keys(TEXT.en).sort()));
is('German labels: Teil n', same(partLabels(['', 'nut'], TEXT.de.part), ['Teil 1', 'nut']));
is('German export note: some hidden', exportNote(5, 18, TEXT.de) === 'Exportiert werden 5 von 18 Teilen. Ausgeblendete Teile sind im Download nicht enthalten.');
is('German export note: all hidden', /^Alle Teile sind ausgeblendet/.test(exportNote(0, 18, TEXT.de)));

console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
