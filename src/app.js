import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { ThreeMFLoader } from 'three/addons/loaders/3MFLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';
import { OBJExporter } from 'three/addons/exporters/OBJExporter.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { zipSync, strToU8 } from '/vendor/fflate.module.js';
import { buildRelief, heights } from '/relief.js';
import { UI, fmt as F, ERR } from '/i18n.js';
import { weld, write3mf, writeStep } from '/exporters.js';

const $ = (id) => document.getElementById(id);
const tool = $('tool');
const ACCEPT = tool.dataset.accept.split(',');
const ALL = ['step', 'stp', 'iges', 'igs', 'brep', 'stl', '3mf', 'obj', 'glb', 'gltf', 'png', 'jpg', 'jpeg', 'webp', 'bmp'];
const CAD = ['step', 'stp', 'iges', 'igs', 'brep'];
const IMG = ['png', 'jpg', 'jpeg', 'webp', 'bmp'];
const LABEL = { stl: 'STL', '3mf': '3MF', obj: 'OBJ', glb: 'GLB', step: 'STEP' };
const QUALITY = { coarse: [0.003, 0.8], normal: [0.001, 0.5], fine: [0.0001, 0.15] };

const VQ = ''; // replaced at build time with ?v=<hash> (cache busting for /gen/ modules)
const GEN = tool.dataset.gen || '', ADDON = tool.dataset.addon || '';
// per-page start values for controls, e.g. { "rBase": 0.8 } (pages.json "defaults")
try { const d = JSON.parse(tool.dataset.defaults || '{}'); for (const k in d) { const el = document.getElementById(k); if (el) el.value = d[k]; } } catch (_) {}

let src = null; // { name, ext, buf }   ext 'gen' = model made by a generator module
let model = null; // THREE.Object3D in file units
let view = null;

// interface language of this page (<html lang>); English is the fallback
const LANG = UI[document.documentElement.lang] ? document.documentElement.lang : 'en';
const T = UI[LANG];
const errText = (e) => { const m = String((e && e.message) || e); for (const k in ERR) if (ERR[k].test(m)) return T[k]; return m; };
const status = (msg, cls = '') => { const s = $('status'); s.textContent = msg; s.className = 'status ' + cls; };
const tick = () => new Promise((r) => setTimeout(r, 30));
// Anonymous usage count (functions/api/e.js → shared D1 "site-events"): event name, a short category and the page path.
// No file names, file contents, cookies or IP addresses are sent or stored.
const track = (e, d = '') => { try { navigator.sendBeacon('/api/e', JSON.stringify({ t: 'cadhop', e, d, p: location.pathname })); } catch (_) {} };
// Source of the visit: utm_source if present, else the referring site, else direct.
(() => {
  let d = 'direct';
  try {
    const utm = new URLSearchParams(location.search).get('utm_source');
    const ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : '';
    if (utm) d = 'utm:' + utm; else if (ref) d = ref === location.hostname.replace(/^www\./, '') ? 'internal' : ref;
  } catch (_) {}
  track('view', d);
})();

// ---------- file input ----------
const drop = $('drop');
['dragenter', 'dragover'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', (ev) => ev.dataTransfer.files[0] && open(ev.dataTransfer.files[0]));
$('file').addEventListener('change', (ev) => ev.target.files[0] && open(ev.target.files[0]));
$('reset').addEventListener('click', () => { $('file').value = ''; $('file').click(); });

async function open(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!ALL.includes(ext)) { track('open_fail', 'unsupported:' + ext); return status(F(T.unsupported, { ext }), 'err'); }
  track('open', ext);
  status(F(T.reading, { name: file.name, mb: (file.size / 1048576).toLocaleString(T.locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) }));
  src = { name: file.name.replace(/\.[^.]+$/, ''), ext, buf: await file.arrayBuffer() };
  $('scale').value = 'auto';
  await load();
}

async function load() {
  try {
    await tick();
    model = await parse(src);
    show(model);
    const file = `${src.name}.${src.ext}`;
    status(ACCEPT.includes(src.ext) ? F(T.loaded, { file }) : F(T.loadedOther, { file, types: ACCEPT.slice(0, 2).join('/').toUpperCase() }), 'ok');
    track('open_ok', src.ext);
  } catch (e) {
    console.error(e); model = null;
    status(F(T.cannotRead, { msg: errText(e) }), 'err');
    track('open_fail', src.ext);
  }
}

// ---------- parsing ----------
// CAD files are meshed by Open CASCADE in a Web Worker (src/cad-worker.js) so the page stays responsive.
let worker = null, jobId = 0;
const jobs = new Map();
function cadWorker() {
  if (!worker) {
    worker = new Worker('/cad-worker.js');
    worker.onmessage = ({ data }) => {
      const job = jobs.get(data.id); if (!job) return;
      if (data.stage) return job.stage(data.stage);
      jobs.delete(data.id);
      data.error ? job.reject(new Error(data.error)) : job.resolve(data.meshes);
    };
    worker.onerror = (e) => { for (const j of jobs.values()) j.reject(new Error('CAD engine failed to load')); jobs.clear(); worker = null; e.preventDefault(); };
  }
  return worker;
}
function meshCad(ext, buf, params, stage) {
  return new Promise((resolve, reject) => {
    const id = ++jobId; jobs.set(id, { resolve, reject, stage });
    cadWorker().postMessage({ id, ext, buf: buf.slice(0), params }); // copy: the original stays for re-meshing at another quality
  });
}

async function parse({ ext, buf }) {
  if (CAD.includes(ext)) {
    const [lin, ang] = QUALITY[$('quality').value] || QUALITY.normal;
    const params = { linearUnit: 'millimeter', linearDeflectionType: 'bounding_box_ratio', linearDeflection: lin, angularDeflection: ang };
    status(T.readingCad);
    const meshes = await meshCad(ext, buf, params, (st) => status(st === 'engine' ? T.engine : T.meshing));
    const g = new THREE.Group();
    for (const m of meshes) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(m.pos, 3));
      if (m.nrm) geo.setAttribute('normal', new THREE.BufferAttribute(m.nrm, 3));
      geo.setIndex(new THREE.BufferAttribute(m.idx, 1));
      if (!m.nrm) geo.computeVertexNormals();
      const color = m.color ? new THREE.Color(m.color[0], m.color[1], m.color[2]) : new THREE.Color(0x8aa4c8);
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, metalness: 0.1, roughness: 0.6, side: THREE.DoubleSide }));
      mesh.name = m.name || 'part'; g.add(mesh);
    }
    return g;
  }
  if (IMG.includes(ext)) return relief(src);
  if (ext === 'stl') {
    const geo = new STLLoader().parse(buf); geo.computeVertexNormals();
    return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x8aa4c8, roughness: 0.6, side: THREE.DoubleSide }));
  }
  if (ext === 'obj') return new OBJLoader().parse(new TextDecoder().decode(buf));
  if (ext === '3mf') return new ThreeMFLoader().parse(buf);
  if (ext === 'glb' || ext === 'gltf') return (await new GLTFLoader().parseAsync(buf, '')).scene;
  throw new Error('unsupported');
}

// ---------- picture → relief (image-to-stl pages) ----------
async function relief(s) {
  if (!s.bitmap) s.bitmap = await createImageBitmap(new Blob([s.buf]));
  const bm = s.bitmap;
  const cols = Math.max(2, Math.min(Number($('rDetail').value) || 300, bm.width));
  const rows = Math.max(2, Math.round(cols * bm.height / bm.width));
  const c = document.createElement('canvas'); c.width = cols; c.height = rows;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bm, 0, 0, cols, rows);
  const h = heights(ctx.getImageData(0, 0, cols, rows).data, $('rMode').value === 'dark');
  const num = (id, lo, hi, d) => { const v = Number($(id).value); return v >= lo && v <= hi ? v : d; };
  const opt = { widthMM: num('rWidth', 10, 500, 100), baseMM: num('rBase', 0.2, 20, 1), reliefMM: num('rRelief', 0.2, 50, 2) };
  // lithophane page: shape and frame; every shape is exported standing upright (picture top = +Z, relief facing -Y)
  if (SHAPES) Object.assign(opt, { shape: $('rShape').value, frameMM: num('rFrame', 0, 20, 0), angleDeg: num('rAngle', 30, 300, 120), upright: true });
  const r = buildRelief(h, cols, rows, opt);
  if (SHAPES) {
    const mm = (x) => x.toLocaleString(T.locale, { maximumFractionDigits: 1 });
    $('rRadius').hidden = !r.radius;
    if (r.radius) $('rRadius').textContent = opt.shape === 'cylinder' ? F(T.diameterNote, { d: mm(2 * r.radius) }) : F(T.radiusNote, { r: mm(r.radius) });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(r.positions, 3));
  geo.setIndex(new THREE.BufferAttribute(r.indices, 1));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xd9dde3, roughness: 0.7, side: THREE.DoubleSide }));
  mesh.name = 'relief';
  return mesh;
}
let reliefTimer = 0;
// Shape / angle / frame controls (lithophane page): shown only when the page's "defaults" set rShape.
const SHAPES = (() => { try { return 'rShape' in JSON.parse(tool.dataset.defaults || '{}'); } catch (_) { return false; } })();
const shapeControls = () => { $('rAngleWrap').hidden = !SHAPES || $('rShape').value !== 'curved'; };
if (SHAPES) { $('rShapeWrap').hidden = false; $('rFrameWrap').hidden = false; shapeControls(); }
for (const id of ['rWidth', 'rBase', 'rRelief', 'rMode', 'rDetail', 'rShape', 'rAngle', 'rFrame']) {
  $(id).addEventListener(['rMode', 'rDetail', 'rShape'].includes(id) ? 'change' : 'input', () => {
    if (id === 'rShape') shapeControls();
    if (!src || !IMG.includes(src.ext)) return;
    clearTimeout(reliefTimer); reliefTimer = setTimeout(async () => { model = await parse(src); show(model, true); }, 250);
  });
}

// ---------- viewer ----------
function show(obj, keepCamera = false) {
  $('viewer').hidden = false; $('info').hidden = false; $('controls').hidden = false;
  $('reliefWrap').hidden = !IMG.includes(src.ext);
  if (!view) {
    const el = $('viewer');
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 1e7);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 2.2));
    const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(1, 2, 3); camera.add(d); scene.add(camera);
    const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true;
    const resize = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
    new ResizeObserver(resize).observe(el); resize();
    const loop = () => { controls.update(); renderer.render(scene, camera); requestAnimationFrame(loop); }; loop();
    view = { scene, camera, controls, holder: new THREE.Group() }; scene.add(view.holder);
  }
  view.holder.clear(); view.holder.add(obj);
  // CAD and STL are usually Z-up; glTF is Y-up. Show Z-up files standing upright.
  view.holder.rotation.x = ['glb', 'gltf', 'obj'].includes(src.ext) ? 0 : -Math.PI / 2;
  view.holder.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(view.holder), c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2 || 1;
  if (addon) { try { addon.update(obj, src); } catch (e) { console.error(e); } }
  if (keepCamera) { fillFormats(); info(); return; }
  view.controls.target.copy(c); view.camera.position.copy(c).add(new THREE.Vector3(r * 1.8, r * 1.4, r * 2.3)); view.camera.near = r / 1000; view.camera.far = r * 100; view.camera.updateProjectionMatrix();
  fillFormats();
  info();
}

function stats(obj) {
  obj.updateMatrixWorld(true);
  let tris = 0, parts = 0;
  obj.traverse((m) => { if (m.isMesh) { parts++; const g = m.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  const box = new THREE.Box3().setFromObject(obj); const s = box.getSize(new THREE.Vector3());
  return { tris, parts, s };
}
function exportScale() {
  const selected = $('scale').value;
  if (selected !== 'auto') return Number(selected);
  const format = $('format').value;
  const sourceInMetres = ['glb', 'gltf'].includes(src.ext);
  if (sourceInMetres && ['stl', '3mf', 'step'].includes(format)) return 1000;
  // Interpret STL coordinates as millimetres, following the slicer convention.
  if (format === 'glb' && (CAD.includes(src.ext) || IMG.includes(src.ext) || ['3mf', 'stl', 'gen'].includes(src.ext))) return 0.001;
  return 1;
}

function info() {
  let copy; try { copy = exportCopy(); } catch (_) { copy = model.clone(); }
  const { tris, parts, s } = stats(copy); const k = exportScale();
  const f = (n) => (n * k).toLocaleString(T.locale, { maximumSignificantDigits: 6 });
  const format = $('format').value;
  const unit = format === 'stl' ? T.unitStl : format === 'glb' ? T.unitM : ['step', '3mf'].includes(format) ? T.unitMm : T.unitNone;
  $('info').innerHTML = `${T.size}: <b>${f(s.x)} × ${f(s.y)} × ${f(s.z)}</b> ${unit} · <b>${tris.toLocaleString(T.locale)}</b> ${T.triangles} · <b>${parts}</b> ${parts === 1 ? T.part : T.parts}`;
}

function fillFormats() {
  const sel = $('format'); const list = tool.dataset.outputs.split(','); const cur = sel.value;
  sel.innerHTML = list.map((x) => `<option value="${x}">${LABEL[x]}</option>`).join('');
  sel.value = list.includes(cur) ? cur : tool.dataset.out;
  $('download').textContent = F(T.downloadFmt, { fmt: LABEL[sel.value] });
}
$('format').addEventListener('change', () => { $('download').textContent = F(T.downloadFmt, { fmt: LABEL[$('format').value] }); if (model) info(); });
$('scale').addEventListener('change', () => model && info());
if (tool.dataset.quality === 'true') $('qualityWrap').hidden = false;
$('quality').addEventListener('change', () => src && CAD.includes(src.ext) && load());

// ---------- export ----------
// copy of the model as it will be exported; a panel may change it (parts.js leaves hidden parts out)
function exportCopy() { const c = model.clone(); if (addon && addon.prepareExport) addon.prepareExport(c); return c; }
function scaled() {
  const g = new THREE.Group(); const k = exportScale(); g.scale.setScalar(k);
  g.add(exportCopy()); g.updateMatrixWorld(true); return g;
}
function worldParts(root) {
  const parts = []; const v = new THREE.Vector3();
  root.traverse((m) => {
    if (!m.isMesh) return;
    const p = m.geometry.attributes.position, idx = m.geometry.index; const soup = [];
    const n = idx ? idx.count : p.count;
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, idx ? idx.getX(i) : i).applyMatrix4(m.matrixWorld); soup.push(v.x, v.y, v.z); }
    parts.push({ name: m.name, ...weld(soup) });
  });
  return parts;
}
// OBJ export. Plain .obj when the model has no materials worth keeping (e.g. STL);
// otherwise a .zip with model.obj + model.mtl + texture PNGs, which Blender, Maya and game engines import with textures.
async function exportObj(root) {
  const base = (src.name || 'model').replace(/[^\w.-]+/g, '_');
  const copy = root.clone(true); copy.updateMatrixWorld(true);
  const mats = new Map(); // original material -> { name, mtl lines }
  const files = {};
  let textured = false; const colors = new Set();
  const texPng = async (tex) => {
    const img = tex && tex.image; if (!img || !img.width) return null;
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    c.getContext('2d').drawImage(img, 0, 0);
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    return new Uint8Array(await blob.arrayBuffer());
  };
  const meshes = []; copy.traverse((m) => { if (m.isMesh) meshes.push(m); });
  for (const m of meshes) {
    const mat = Array.isArray(m.material) ? m.material[0] : m.material;
    if (!mats.has(mat)) {
      const name = 'material_' + (mats.size + 1);
      const c = mat && mat.color ? mat.color : new THREE.Color(0.8, 0.8, 0.8);
      colors.add(c.getHexString());
      const lines = [`newmtl ${name}`, `Kd ${c.r.toFixed(4)} ${c.g.toFixed(4)} ${c.b.toFixed(4)}`, 'Ka 0 0 0', 'Ks 0 0 0', `d ${mat && mat.transparent ? (mat.opacity ?? 1).toFixed(3) : '1'}`, 'illum 1'];
      const png = mat && mat.map ? await texPng(mat.map) : null;
      if (png) { const f = `${name}.png`; files[f] = png; lines.push(`map_Kd ${f}`); textured = true; }
      mats.set(mat, { name, lines, flipV: !!(mat && mat.map && mat.map.flipY === false) });
    }
    const info = mats.get(mat);
    m.material = new THREE.MeshBasicMaterial({ name: info.name });
    // glTF textures use v pointing down (flipY = false); OBJ uses v pointing up.
    const uv = m.geometry.attributes.uv;
    if (uv && info.flipV) {
      m.geometry = m.geometry.clone(); const u2 = m.geometry.attributes.uv;
      for (let i = 0; i < u2.count; i++) u2.setY(i, 1 - u2.getY(i));
    }
  }
  const needMtl = textured || colors.size > 1;
  if (!needMtl || src.ext === 'stl') {
    copy.traverse((m) => { if (m.isMesh) m.material = new THREE.MeshBasicMaterial(); });
    return { data: new OBJExporter().parse(copy), ext: 'obj', mime: 'text/plain' };
  }
  const obj = `# ${BRAND_NOTE}\nmtllib ${base}.mtl\n` + new OBJExporter().parse(copy);
  const mtl = [...mats.values()].map((x) => x.lines.join('\n')).join('\n\n') + '\n';
  files[`${base}.obj`] = strToU8(obj); files[`${base}.mtl`] = strToU8(mtl);
  return { data: zipSync(files), ext: 'zip', mime: 'application/zip' };
}
const BRAND_NOTE = 'Converted with CadHop (cadhop.com) in the browser';
let lastSaved = '';
function save(data, ext, mime, name = `${src.name}.${ext}`) {
  lastSaved = name;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: mime }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$('download').addEventListener('click', async () => {
  if (!model) return;
  const fmt = $('format').value; const btn = $('download'); btn.disabled = true;
  status(F(T.writing, { fmt: LABEL[fmt] })); await tick();
  try {
    const root = scaled();
    if (fmt === 'stl') save(new STLExporter().parse(root, { binary: true }), 'stl', 'model/stl');
    else if (fmt === 'obj') { const r = await exportObj(root); save(r.data, r.ext, r.mime); }
    else if (fmt === 'glb') save(await new GLTFExporter().parseAsync(root, { binary: true }), 'glb', 'model/gltf-binary');
    else if (fmt === '3mf') save(write3mf(worldParts(root), zipSync, strToU8), '3mf', 'model/3mf');
    else if (fmt === 'step') {
      const parts = worldParts(root); const all = { positions: [], indices: [] };
      for (const p of parts) { const o = all.positions.length / 3; all.positions.push(...p.positions); for (const i of p.indices) all.indices.push(i + o); }
      if (all.indices.length / 3 > 300000) throw new Error('more than 300,000 triangles — simplify the mesh first');
      save(writeStep(all, src.name.replace(/[^\w-]/g, '_')), 'step', 'application/step');
    }
    status(F(T.done, { file: lastSaved }), 'ok');
    track('export_ok', src.ext + ':' + fmt);
  } catch (e) { console.error(e); status(F(T.exportFailed, { msg: errText(e) }), 'err'); track('export_fail', src.ext + ':' + fmt); }
  btn.disabled = false;
});

// ---------- tool modules (src/gen/<name>.js) ----------
// Generator page ("gen"): the module draws its own form and builds a model in millimetres, Z up.
//   export function init({ el, THREE, T, onChange }) -> { build: async () => THREE.Object3D, fileName?: () => string }
//   Call onChange() whenever an input changes; the app rebuilds, shows and exports the model like an opened file.
// Panel on a file page ("addon"): shown below the controls, told about every model shown.
//   export function init({ el, THREE, T, track, refresh }) -> { update(model, src), prepareExport?(copy) }   (model in file units, src.ext = file type)
//   prepareExport(copy) may change the copy that is exported and measured (it throws to stop a download); call refresh() after such a change.
let addon = null;
const loadMod = (n) => import(`/gen/${n}.js${VQ}`);
if (ADDON) loadMod(ADDON).then((m) => { addon = m.init({ el: $('addonWrap'), THREE, T, track, refresh: () => model && info() }); $('addonWrap').hidden = false; if (model) addon.update(model, src); })
  .catch((e) => { console.error(e); });
if (GEN) (async () => {
  $('reset').hidden = true;
  let gen = null, first = true, edited = false, timer = 0, lastSize = 0;
  const run = async () => {
    try {
      const obj = await gen.build();
      model = obj; src = { name: (gen.fileName && gen.fileName()) || GEN, ext: 'gen', buf: null };
      // keep the camera while editing, but re-frame when the model got much bigger or smaller (e.g. longer text)
      const sz = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3()).length();
      show(model, !first && sz < lastSize * 1.25 && sz > lastSize * 0.75); first = false; lastSize = sz;
      status('', '');
      if (edited) { track('open_ok', 'gen:' + GEN); edited = false; }
    } catch (e) { console.warn(e); model = null; $('controls').hidden = true; $('info').hidden = true; status(errText(e), 'err'); if (edited) { track('open_fail', 'gen:' + GEN); edited = false; } }
  };
  let counted = false;
  const onChange = () => { if (!counted) { counted = true; edited = true; track('open', 'gen:' + GEN); } clearTimeout(timer); timer = setTimeout(run, 200); };
  try { const m = await loadMod(GEN); gen = m.init({ el: $('genWrap'), THREE, T, onChange }); $('genWrap').hidden = false; await run(); }
  catch (e) { console.error(e); status(errText(e), 'err'); }
})();
