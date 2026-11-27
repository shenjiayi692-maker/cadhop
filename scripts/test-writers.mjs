import { weld, writeStep, write3mf } from '../src/exporters.js';
import occtimportjs from 'occt-import-js';
import { zipSync, unzipSync, strToU8, strFromU8 } from 'fflate';
import fs from 'node:fs';
const occt = await occtimportjs();
let fail = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };

// 20x10x5 mm box as triangle soup
const v = [[0,0,0],[20,0,0],[20,10,0],[0,10,0],[0,0,5],[20,0,5],[20,10,5],[0,10,5]];
const f = [[0,2,1],[0,3,2],[4,5,6],[4,6,7],[0,1,5],[0,5,4],[1,2,6],[1,6,5],[2,3,7],[2,7,6],[3,0,4],[3,4,7]];
const soup = []; for (const t of f) for (const i of t) soup.push(...v[i]);
const m = weld(soup);
ok(m.positions.length === 24 && m.indices.length === 36, 'weld box -> 8 verts 12 tris');

const step = writeStep(m, 'box');
fs.mkdirSync('samples', { recursive: true }); fs.writeFileSync('samples/box-out.step', step);
ok(step.includes('CLOSED_SHELL') && step.includes('MANIFOLD_SOLID_BREP'), 'closed box -> solid');
const r = occt.ReadStepFile(new Uint8Array(Buffer.from(step)), null);
ok(r.success, 'OCCT reads our STEP back');
const pos = r.meshes.flatMap((x) => Array.from(x.attributes.position.array));
const xs = pos.filter((_, i) => i % 3 === 0), ys = pos.filter((_, i) => i % 3 === 1), zs = pos.filter((_, i) => i % 3 === 2);
const size = [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), Math.max(...zs) - Math.min(...zs)].map((n) => +n.toFixed(4));
ok(JSON.stringify(size) === '[20,10,5]', 'read-back size ' + size.join('x'));
const tri = r.meshes.reduce((s, x) => s + x.index.array.length / 3, 0);
ok(tri === 12, 'read-back triangles ' + tri);

// open surface (one triangle) -> surface model
const open = writeStep(weld([0,0,0, 1,0,0, 0,1,0]), 'tri');
ok(open.includes('OPEN_SHELL'), 'open mesh -> OPEN_SHELL');
ok(occt.ReadStepFile(new Uint8Array(Buffer.from(open)), null).success, 'OCCT reads open shell');

// 3MF
const z = write3mf([{ name: 'box & co', ...m }], zipSync, strToU8);
const files = unzipSync(z);
ok(Object.keys(files).sort().join() === '3D/3dmodel.model,[Content_Types].xml,_rels/.rels', '3mf parts');
const xml = strFromU8(files['3D/3dmodel.model']);
ok((xml.match(/<vertex /g) || []).length === 8 && (xml.match(/<triangle /g) || []).length === 12 && xml.includes('box &amp; co'), '3mf content');
console.log('failures:', fail);
