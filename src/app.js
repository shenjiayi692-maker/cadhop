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
import { buildRelief, heights, buildExtrude, shapeMask, countParts, thinShare } from '/relief.js';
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
// per-page start values for controls, e.g. { "rBase": 0.8 } (pages.json "defaults"); applied when the controls are created
const DEFAULTS = (() => { try { return JSON.parse(tool.dataset.defaults || '{}'); } catch (_) { return {}; } })();

let src = null; // { name, ext, buf }   ext 'gen' = model made by a generator module
let model = null; // THREE.Object3D in file units
let view = null;

// interface language of this page (<html lang>); English is the fallback
const LANG = UI[document.documentElement.lang] ? document.documentElement.lang : 'en';
const T = UI[LANG];
const errText = (e) => { const m = String((e && e.message) || e); for (const k in ERR) if (ERR[k].test(m)) return T[k]; return m; };
// the same text for use inside a sentence that goes on after it ("…: {msg}. If it opens…"): no full stop of its own
const errMsg = (e) => errText(e).replace(/[.。]\s*$/, '');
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

// "No file? Try a sample": fetch a small file from /samples/ and open it like a dropped file
for (const b of document.querySelectorAll('#samples [data-sample]')) b.addEventListener('click', async () => {
  b.disabled = true;
  try {
    const r = await fetch(b.dataset.sample); if (!r.ok) throw new Error('HTTP ' + r.status);
    await open(new File([await r.blob()], b.dataset.sample.split('/').pop()), true);
  } catch (e) { console.error(e); status(F(T.cannotRead, { msg: errMsg(e) }), 'err'); }
  b.disabled = false;
});

// ---------- option panels ----------
// The relief and export options live in <template id="tplControls"> (src/template.html) so their text is not part of the
// page body before a file is open. ensureControls() puts them in place once: on the first file, or at startup on generator pages.
let controlsReady = false;
function ensureControls() {
  if (controlsReady) return; controlsReady = true;
  const t = $('tplControls'); if (t) t.replaceWith(t.content.cloneNode(true));
  for (const k in DEFAULTS) { const el = document.getElementById(k); if (el) el.value = DEFAULTS[k]; }
  wireControls();
}

async function open(file, sample = false) {
  ensureControls();
  const ext = file.name.split('.').pop().toLowerCase();
  if (!ALL.includes(ext)) { track('open_fail', 'unsupported:' + ext); return status(F(T.unsupported, { ext }), 'err'); }
  // sample files are counted under their own event so they never mix with real opens/exports
  const tag = sample ? 'sample:' : '';
  track(sample ? 'sample' : 'open', ext);
  status(F(T.reading, { name: file.name, mb: (file.size / 1048576).toLocaleString(T.locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }) }));
  src = { name: file.name.replace(/\.[^.]+$/, ''), ext, tag, buf: await file.arrayBuffer() };
  $('scale').value = 'auto';
  await load();
  if (model) revealPreview();
}

async function load() {
  try {
    await tick();
    model = await parse(src);
    if (!stats(model).tris) throw Object.assign(new Error('no solids or surfaces found'), { empty: true });
    show(model);
    const file = `${src.name}.${src.ext}`;
    status(ACCEPT.includes(src.ext) ? F(T.loaded, { file }) : F(T.loadedOther, { file, types: ACCEPT.slice(0, 2).join('/').toUpperCase() }), 'ok');
    track(src.tag ? 'sample_ok' : 'open_ok', src.ext);
  } catch (e) {
    console.error(e); model = null;
    status(F(T.cannotRead, { msg: errMsg(e) }), 'err');
    track(src.tag ? 'sample_fail' : 'open_fail', failReason(e) + ':' + src.ext);
  }
}
// Short reason for the usage count of a failed open: memory | empty | engine | parse (detail "<reason>:<ext>").
// memory = the browser ran out of memory (RangeError "Array buffer allocation failed" / "Invalid array|string length",
//   or the CAD engine's "OOM"/memory abort); other RangeErrors (DataView bounds, "Invalid typed array length" from a
//   corrupt STL header) are broken files → parse;
// empty = the file was read but holds no triangles / no solids or surfaces / no shape in the picture;
// engine = the CAD engine (wasm) could not be loaded; parse = anything else (the file could not be read).
function failReason(e) {
  const m = String((e && e.message) || e);
  if (/memory|alloc|\boom\b|invalid (array|string) length/i.test(m)) return 'memory';
  if ((e && e.empty) || ERR.noShape.test(m)) return 'empty';
  if (ERR.engineFailed.test(m)) return 'engine';
  return 'parse';
}

// After a file or sample opens, bring the preview up near the top when the visitor would otherwise miss the result:
// on phones the preview sits below the drop zone, often under the first screen; on laptop screens (window about
// 800–1050 px high) the preview is on screen but the download button under it is not.
// Instant when the user prefers reduced motion.
function revealPreview() {
  const el = $('viewer'); if (!el || el.hidden) return;
  const top = el.getBoundingClientRect().top; if (top <= 12) return;
  const btn = $('download'); const bottom = btn && btn.offsetParent ? btn.getBoundingClientRect().bottom : 0;
  if (top <= innerHeight * 0.6 && bottom <= innerHeight - 8) return;
  const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  scrollTo({ top: scrollY + top - 12, behavior: smooth ? 'smooth' : 'auto' });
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
      data.error ? job.reject(Object.assign(new Error(data.error), { empty: !!data.empty })) : job.resolve(data.meshes);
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
  if (STYLE && $('rStyle').value === 'extrude') return outline(s.bitmap);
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
// ---------- picture → outline extrude (png-to-stl): the shape as a solid of even height ----------
function outline(bm) {
  const pixels = (cols, rows, sx = 0, sy = 0, sw = bm.width, sh = bm.height) => {
    const c = document.createElement('canvas'); c.width = cols; c.height = rows;
    const ctx = c.getContext('2d', { willReadFrequently: true }); ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bm, sx, sy, sw, sh, 0, 0, cols, rows);
    return ctx.getImageData(0, 0, cols, rows).data;
  };
  const num = (id, lo, hi, d) => { const v = Number($(id).value); return $(id).value !== '' && v >= lo && v <= hi ? v : d; };
  const invert = $('rInvert').checked, auto = $('rAuto').checked;
  // 1) small copy: find the shape's bounding box and the automatic threshold
  const c1 = Math.max(2, Math.min(bm.width, 400)), r1 = Math.max(2, Math.round(c1 * bm.height / bm.width));
  const m1 = shapeMask(pixels(c1, r1), { threshold: auto ? null : Number($('rThreshold').value), invert });
  let x0 = c1, x1 = -1, y0 = r1, y1 = -1;
  for (let y = 0; y < r1; y++) for (let x = 0; x < c1; x++) if (m1.mask[y * c1 + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) throw new Error('no shape found in the picture');
  const kx = bm.width / c1, ky = bm.height / r1;
  const sx = Math.max(0, (x0 - 2) * kx), sy = Math.max(0, (y0 - 2) * ky), sw = Math.min(bm.width, (x1 + 3) * kx) - sx, sh = Math.min(bm.height, (y1 + 3) * ky) - sy;
  // 2) the cropped shape at the chosen detail (small pictures are enlarged, which smooths their edges)
  const detail = Number($('rDetail').value) || 300;
  let cols = detail, rows = Math.max(2, Math.round(cols * sh / sw));
  if (rows > 2 * detail) { rows = 2 * detail; cols = Math.max(2, Math.round(rows * sw / sh)); }
  const m2 = shapeMask(pixels(cols, rows, sx, sy, sw, sh), { threshold: m1.threshold, invert, alpha: m1.alpha });
  const opt = { widthMM: num('rWidth', 10, 500, 80), heightMM: num('rHeight', 0.2, 50, 3), plate: $('rPlate').checked, plateMM: num('rPlateT', 0.2, 20, 1), marginMM: num('rMargin', 0, 50, 3) };
  const r = buildExtrude(m2.mask, cols, rows, opt);
  // note: how the shape was cut, how many pieces, lines too thin to print (under 0.8 mm)
  if (auto && m1.threshold !== null) $('rThreshold').value = m1.threshold;
  const parts = countParts(m2.mask, cols, rows);
  const notes = [m1.threshold === null ? T.noteAlpha : F(auto ? T.noteThresholdAuto : T.noteThreshold, { t: m1.threshold })];
  notes.push(opt.plate || parts === 1 ? T.noteOnePart : F(T.noteParts, { n: parts.toLocaleString(T.locale) }) + ' (' + T.notePlateTip + ')');
  if (thinShare(m2.mask, cols, rows, Math.ceil(0.8 / r.cell - 1e-9)) > 0.03) notes.push(T.noteThin);
  $('rNote').textContent = notes.join(' · '); $('rNote').hidden = false;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(r.positions, 3));
  geo.setIndex(new THREE.BufferAttribute(r.indices, 1));
  const flat = geo.toNonIndexed(); flat.computeVertexNormals(); // flat shading: crisp walls
  const mesh = new THREE.Mesh(flat, new THREE.MeshStandardMaterial({ color: 0xd9dde3, roughness: 0.7, side: THREE.DoubleSide }));
  mesh.name = 'outline';
  return mesh;
}
let reliefTimer = 0;
// Shape / angle / frame controls (lithophane page): shown only when the page's "defaults" set rShape.
const SHAPES = 'rShape' in DEFAULTS;
const shapeControls = () => { $('rAngleWrap').hidden = !SHAPES || $('rShape').value !== 'curved'; };
// Style select (relief / outline extrude, png-to-stl page): shown only when the page's "defaults" set rStyle.
const STYLE = 'rStyle' in DEFAULTS;
const styleControls = () => {
  if (!STYLE) return;
  const ex = $('rStyle').value === 'extrude';
  for (const id of ['rHeightWrap', 'rThreshWrap', 'rAutoWrap', 'rInvertWrap', 'rPlateWrap']) $(id).hidden = !ex;
  for (const id of ['rBaseWrap', 'rReliefWrap', 'rModeWrap']) $(id).hidden = ex;
  $('rPlateTWrap').hidden = $('rMarginWrap').hidden = !ex || !$('rPlate').checked;
  if (!ex) $('rNote').hidden = true;
};
const EXTRUDE_IDS = ['rStyle', 'rHeight', 'rThreshold', 'rAuto', 'rInvert', 'rPlate', 'rPlateT', 'rMargin'];
// listeners and per-page set-up of the option panels; runs once, right after they are created
function wireControls() {
  $('reset').addEventListener('click', () => { $('file').value = ''; $('file').click(); });
  for (const k of ['rAuto', 'rInvert', 'rPlate']) if (k in DEFAULTS) $(k).checked = !!DEFAULTS[k];
  if (SHAPES) { $('rShapeWrap').hidden = false; $('rFrameWrap').hidden = false; shapeControls(); }
  if (STYLE) { $('rStyleWrap').hidden = false; styleControls(); }
  for (const id of ['rWidth', 'rBase', 'rRelief', 'rMode', 'rDetail', 'rShape', 'rAngle', 'rFrame', ...EXTRUDE_IDS]) {
    $(id).addEventListener(['rMode', 'rDetail', 'rShape', 'rStyle', 'rAuto', 'rInvert', 'rPlate'].includes(id) ? 'change' : 'input', () => {
      if (id === 'rShape') shapeControls();
      if (id === 'rStyle' || id === 'rPlate') styleControls();
      if (id === 'rThreshold') $('rAuto').checked = false; // moving the slider sets the threshold by hand
      if (!src || !IMG.includes(src.ext)) return;
      clearTimeout(reliefTimer); reliefTimer = setTimeout(async () => {
        if (!EXTRUDE_IDS.includes(id) && !(STYLE && $('rStyle').value === 'extrude')) { model = await parse(src); show(model, true); return; }
        try {
          model = await parse(src); show(model, true);
          if (/err/.test($('status').className)) status(F(T.loaded, { file: `${src.name}.${src.ext}` }), 'ok');
        } catch (e) { console.warn(e); status(errText(e), 'err'); }
      }, 250);
    });
  }
  $('format').addEventListener('change', () => { $('download').textContent = F(T.downloadFmt, { fmt: LABEL[$('format').value] }); if (model) info(); });
  $('scale').addEventListener('change', () => model && info());
  if (tool.dataset.quality === 'true') $('qualityWrap').hidden = false;
  $('quality').addEventListener('change', () => src && CAD.includes(src.ext) && load());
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
        for (const p of parts) { const o = all.positions.length / 3; for (const v of p.positions) all.positions.push(v); for (const i of p.indices) all.indices.push(i + o); } // no push(...spread): it overflows the call stack near 100,000 triangles
        if (all.indices.length / 3 > 300000) throw new Error('more than 300,000 triangles — simplify the mesh first');
        save(writeStep(all, src.name.replace(/[^\w-]/g, '_')), 'step', 'application/step');
      }
      status(F(T.done, { file: lastSaved }), 'ok');
      track('export_ok', (src.tag || '') + src.ext + ':' + fmt);
      askWant(fmt);
    } catch (e) { console.error(e); status(F(T.exportFailed, { msg: errText(e) }), 'err'); track('export_fail', (src.tag || '') + src.ext + ':' + fmt); }
    btn.disabled = false;
  });
}

// ---------- "Missing something?" ----------
// Shown once per page view, under the download button, after the first finished download. A press is counted
// anonymously as event "want" (detail "<choice>:<format>") and nothing else is sent: no form, no e-mail, no pop-up.
let asked = false;
function askWant(fmt) {
  if (asked) return; asked = true;
  const p = document.createElement('p'); p.id = 'ask'; p.className = 'ask';
  const lead = document.createElement('span'); lead.textContent = T.askLead; p.append(lead);
  const choices = [['batch', T.askBatch]]; if (fmt === 'step') choices.push(['surfaces', T.askSurfaces]);
  for (const [k, label] of choices) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.dataset.want = k; b.textContent = label;
    b.addEventListener('click', () => { track('want', k + ':' + fmt); p.textContent = T.askThanks; });
    p.append(' ', b);
  }
  $('controls').after(p);
}

// ---------- viewer ----------
// The 3D preview needs WebGL. Some browsers have none (old graphics drivers, remote desktops, locked-down work
// computers); three.js then throws while creating the renderer. Reading and converting a file does not need WebGL,
// so in that case the page shows a note in place of the preview and keeps the size line, the formats and the download.
let noGL = false;
function makeView(el) {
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
  const v = { scene, camera, controls, holder: new THREE.Group() }; scene.add(v.holder);
  return v;
}
function show(obj, keepCamera = false) {
  ensureControls();
  const el = $('viewer');
  el.hidden = false; $('info').hidden = false; $('controls').hidden = false;
  $('reliefWrap').hidden = !IMG.includes(src.ext);
  if (!view && !noGL) {
    try { view = makeView(el); } catch (e) {
      console.warn(e); noGL = true;
      el.classList.add('nogl'); el.textContent = T.noPreview;
      // counted once per page view, apart from failed opens: the file itself was read
      track('nogl', src.ext === 'gen' ? 'gen:' + GEN : (src.tag || '') + src.ext);
    }
  }
  if (view) {
    view.holder.clear(); view.holder.add(obj);
    // CAD and STL are usually Z-up; glTF is Y-up. Show Z-up files standing upright.
    view.holder.rotation.x = ['glb', 'gltf', 'obj'].includes(src.ext) ? 0 : -Math.PI / 2;
    view.holder.updateMatrixWorld(true);
  }
  if (addon) { try { addon.update(obj, src); } catch (e) { console.error(e); } }
  fillFormats();
  info();
  if (!view || keepCamera) return;
  const box = new THREE.Box3().setFromObject(view.holder), c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2 || 1;
  view.controls.target.copy(c); view.camera.position.copy(c).add(new THREE.Vector3(r * 1.8, r * 1.4, r * 2.3)); view.camera.near = r / 1000; view.camera.far = r * 100; view.camera.updateProjectionMatrix();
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
  $('info').innerHTML = `${T.size}: <b>${f(s.x)} × ${f(s.y)} × ${f(s.z)}</b> ${unit} · <b>${tris.toLocaleString(T.locale)}</b> ${tris === 1 ? T.triangle : T.triangles} · <b>${parts}</b> ${parts === 1 ? T.part : T.parts}`;
}

function fillFormats() {
  const sel = $('format'); const list = tool.dataset.outputs.split(','); const cur = sel.value;
  sel.innerHTML = list.map((x) => `<option value="${x}">${LABEL[x]}</option>`).join('');
  sel.value = list.includes(cur) ? cur : tool.dataset.out;
  $('download').textContent = F(T.downloadFmt, { fmt: LABEL[sel.value] });
}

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
  ensureControls(); // a generator page shows its model (and the export options) without a file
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
