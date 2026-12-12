// Parts panel (addon "parts" on /step-file-viewer/ and /de/step-file-viewer/): list of the model's parts (bodies) with colour, size and
// triangle count; show/hide, highlight, isolate, search. Downloads contain only the visible parts (prepareExport).
// The pure helpers at the top are exported for scripts/test-parts.mjs; the panel UI is init().
// Everything runs in the browser; nothing is sent anywhere except the anonymous track('parts_edit', ...) count.

// ---------- panel text (English; German for pages with <html lang="de">) ----------
export const TEXT = {
  en: {
    part: 'Part', title: 'Parts', empty: 'Drop a STEP file above to list its parts.', searchPh: 'Search parts by name', searchLabel: 'Search parts',
    showAll: 'Show all', hideAll: 'Hide all', showMatches: 'Show matches', hideMatches: 'Hide matches',
    iso: 'Isolate', isoTitle: 'Show only the highlighted part (or the search matches)',
    showOne: 'Show {name}', clickOne: '{name}: click to highlight', triangles: 'triangles', units: 'units',
    noMatch: 'No part matches.', more: 'Show {k} more ({left} not listed)',
    highlighted: 'Highlighted: <b>{name}</b>, {dims} {unit}. Click its name again to clear.',
    visibleSize: 'Size of the visible parts: {dims} {unit}.',
    sumOne: 'part', sumMany: 'parts', overall: 'overall', noParts: 'This file has no parts with surfaces.',
    allHidden: 'All parts are hidden: show at least one part to download.',
    exporting: 'Exporting {v} of {t} parts: hidden parts are left out of the download.',
  },
  de: {
    part: 'Teil', title: 'Teile', empty: 'Ziehen Sie oben eine STEP-Datei in das Feld, um ihre Teile aufzulisten.', searchPh: 'Teile nach Namen suchen', searchLabel: 'Teile suchen',
    showAll: 'Alle einblenden', hideAll: 'Alle ausblenden', showMatches: 'Treffer einblenden', hideMatches: 'Treffer ausblenden',
    iso: 'Isolieren', isoTitle: 'Nur das hervorgehobene Teil (oder die Suchtreffer) anzeigen',
    showOne: '{name} anzeigen', clickOne: '{name}: zum Hervorheben anklicken', triangles: 'Dreiecke', units: 'Einheiten',
    noMatch: 'Kein Teil passt zur Suche.', more: '{k} weitere anzeigen ({left} noch nicht aufgeführt)',
    highlighted: 'Hervorgehoben: <b>{name}</b>, {dims} {unit}. Klicken Sie erneut auf den Namen, um die Hervorhebung aufzuheben.',
    visibleSize: 'Abmessungen der sichtbaren Teile: {dims} {unit}.',
    sumOne: 'Teil', sumMany: 'Teile', overall: 'gesamt', noParts: 'Diese Datei enthält keine Teile mit Flächen.',
    allHidden: 'Alle Teile sind ausgeblendet. Blenden Sie mindestens ein Teil ein, um etwas herunterzuladen.',
    exporting: 'Exportiert werden {v} von {t} Teilen. Ausgeblendete Teile sind im Download nicht enthalten.',
  },
};
const fill = (str, vars) => str.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));

// ---------- pure helpers ----------
// Display names: the CAD name when there is one, else "Part 1, 2 …" ("Teil 1, 2 …" in German); repeated names get " #1, #2 …".
export function partLabels(names, word = TEXT.en.part) {
  const base = names.map((n, i) => { const s = String(n || '').trim(); return !s || s === 'part' ? `${word} ${i + 1}` : s; });
  const total = new Map(); for (const b of base) total.set(b, (total.get(b) || 0) + 1);
  const seen = new Map();
  return base.map((b) => { if (total.get(b) < 2) return b; const k = (seen.get(b) || 0) + 1; seen.set(b, k); return `${b} #${k}`; });
}

// Axis-aligned box of a triangle mesh's vertices after a 4×4 column-major matrix (or none): { min: [x,y,z], max: [x,y,z] }.
export function boxOf(pos, m = null) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i + 2 < pos.length; i += 3) {
    let x = pos[i], y = pos[i + 1], z = pos[i + 2];
    if (m) { const a = x, b = y, c = z; x = m[0] * a + m[4] * b + m[8] * c + m[12]; y = m[1] * a + m[5] * b + m[9] * c + m[13]; z = m[2] * a + m[6] * b + m[10] * c + m[14]; }
    if (x < min[0]) min[0] = x; if (y < min[1]) min[1] = y; if (z < min[2]) min[2] = z;
    if (x > max[0]) max[0] = x; if (y > max[1]) max[1] = y; if (z > max[2]) max[2] = z;
  }
  return { min, max };
}
// Union of boxes (skips empty ones); size of a box ([0,0,0] when empty).
export function unionBox(boxes) {
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
  for (const b of boxes) for (let k = 0; k < 3; k++) { if (b.min[k] < min[k]) min[k] = b.min[k]; if (b.max[k] > max[k]) max[k] = b.max[k]; }
  return { min, max };
}
export const sizeOf = (b) => b.min.map((v, k) => (Number.isFinite(v) && Number.isFinite(b.max[k]) ? b.max[k] - v : 0));

// Indices of the parts whose label contains the search text (case-insensitive; several words must all match).
export function matchParts(labels, query) {
  const words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
  const out = []; labels.forEach((l, i) => { const s = l.toLowerCase(); if (words.every((w) => s.includes(w))) out.push(i); });
  return out;
}

// Line about what a download will contain.
export function exportNote(visible, total, S = TEXT.en) {
  if (total < 2 || visible === total) return '';
  if (visible === 0) return S.allHidden;
  return fill(S.exporting, { v: visible, t: total });
}

// ---------- panel ----------
const PAGE = 100; // rows rendered at a time (assemblies can have thousands of parts)
const SEARCH_FROM = 16; // search box when there are more parts than this

const CSS = `
.parts{border:1px solid var(--line);border-radius:12px;padding:1rem;background:#fff}
.parts h2{font-size:1.1rem;margin:0 0 .4rem}
.parts .sum{margin:0 0 .6rem;font-size:.95rem}.parts .sum b{font-variant-numeric:tabular-nums}
.parts .bar{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;margin:0 0 .5rem}
.parts .bar button{padding:.35rem .65rem;font-size:.88rem}
.parts .bar input{font:inherit;font-size:.9rem;padding:.35rem .55rem;border:1px solid var(--line);border-radius:8px;flex:1 1 12rem;min-width:0}
.parts .note{margin:.2rem 0 .5rem;font-size:.88rem;color:var(--muted)}.parts .note.warn{color:var(--err)}.parts .note.exp{color:var(--accent)}
.parts .list{max-height:24rem;overflow:auto;border-top:1px solid var(--line)}
.parts .row{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;gap:.2rem .55rem;align-items:center;padding:.3rem .3rem;border-bottom:1px solid var(--line)}
.parts .row.sel{background:#eaf2ff}.parts .row.off .nm,.parts .row.off .dim{color:#9aa3af}
.parts .row input{width:1.05rem;height:1.05rem;margin:0}
.parts .sw{width:.95rem;height:.95rem;border-radius:3px;border:1px solid rgba(0,0,0,.2)}
.parts .nm{background:none;border:0;padding:.15rem 0;color:var(--ink);font-weight:400;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer;min-width:0}
.parts .nm:hover,.parts .row.sel .nm{color:var(--accent);text-decoration:underline}
.parts .dim{font-size:.84rem;color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.parts .more{margin:.5rem 0 0}
@media(max-width:640px){.parts .row{grid-template-columns:auto auto minmax(0,1fr)}.parts .dim{grid-column:3;white-space:normal}}
`;

export function init({ el, THREE, T, track, refresh }) {
  const LOC = (T && T.locale) || 'en-US', S = TEXT[LOC.slice(0, 2)] || TEXT.en;
  if (!document.getElementById('parts-css')) { const s = document.createElement('style'); s.id = 'parts-css'; s.textContent = CSS; document.head.appendChild(s); }
  el.innerHTML = `<div class="parts">
  <h2>${S.title}</h2>
  <p id="pSum" class="sum">${S.empty}</p>
  <div id="pBar" class="bar" hidden>
    <input id="pSearch" type="search" placeholder="${S.searchPh}" aria-label="${S.searchLabel}" hidden>
    <button type="button" class="ghost" data-a="show">${S.showAll}</button>
    <button type="button" class="ghost" data-a="hide">${S.hideAll}</button>
    <button type="button" class="ghost" data-a="iso" title="${S.isoTitle}">${S.iso}</button>
  </div>
  <p id="pNote" class="note" hidden></p>
  <p id="pExp" class="note exp" hidden></p>
  <div id="pList" class="list" role="list"></div>
  <button id="pMore" type="button" class="ghost more" hidden></button>
</div>`;
  const $ = (id) => el.querySelector('#' + id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => n.toLocaleString(LOC, { maximumFractionDigits: Math.abs(n) < 10 ? 2 : 1 });
  const int = (n) => n.toLocaleString(LOC);
  const dims = (s) => s.map(fmt).join(' × ');

  let parts = []; // { mesh, label, color, size, box, tris, orig (material), ghost }
  let unit = 'mm', sel = -1, matches = [], shown = PAGE;
  const used = new Set();
  const edited = (a) => { if (!used.has(a)) { used.add(a); try { track('parts_edit', a); } catch (_) {} } };

  const ghostOf = (p) => {
    if (!p.ghost) {
      const g = (m) => { const c = m.clone(); c.transparent = true; c.opacity = 0.12; c.depthWrite = false; return c; };
      p.ghost = Array.isArray(p.orig) ? p.orig.map(g) : g(p.orig);
    }
    return p.ghost;
  };
  // others semi-transparent while a part is highlighted (display only: prepareExport puts the real materials back)
  const look = () => { parts.forEach((p, i) => { p.mesh.material = sel >= 0 && i !== sel ? ghostOf(p) : p.orig; }); };
  const visibleCount = () => parts.reduce((n, p) => n + (p.mesh.visible ? 1 : 0), 0);
  const searching = () => !$('pSearch').hidden && $('pSearch').value.trim() !== '';

  function row(i) {
    const p = parts[i];
    return `<div class="row${p.mesh.visible ? '' : ' off'}${i === sel ? ' sel' : ''}" data-i="${i}" role="listitem">`
      + `<input type="checkbox" ${p.mesh.visible ? 'checked' : ''} aria-label="${fill(S.showOne, { name: esc(p.label) })}">`
      + `<span class="sw" style="background:#${p.color}"></span>`
      + `<button type="button" class="nm" title="${fill(S.clickOne, { name: esc(p.label) })}">${esc(p.label)}</button>`
      + `<span class="dim">${dims(p.size)} ${unit} · ${int(p.tris)} ${S.triangles}</span></div>`;
  }

  function render() {
    const list = $('pList'), more = $('pMore');
    list.innerHTML = matches.slice(0, shown).map(row).join('') || (parts.length ? `<p class="note">${S.noMatch}</p>` : '');
    const left = matches.length - Math.min(shown, matches.length);
    more.hidden = left <= 0; if (left > 0) more.textContent = fill(S.more, { k: Math.min(PAGE, left), left: int(left) });
    const s = searching();
    el.querySelector('[data-a=show]').textContent = s ? S.showMatches : S.showAll;
    el.querySelector('[data-a=hide]').textContent = s ? S.hideMatches : S.hideAll;
    el.querySelector('[data-a=iso]').disabled = sel < 0 && !s;
    notes();
  }

  function notes() {
    const vis = visibleCount(), n = $('pNote'), x = $('pExp');
    n.hidden = sel < 0;
    if (sel >= 0) n.innerHTML = fill(S.highlighted, { name: esc(parts[sel].label), dims: dims(parts[sel].size), unit });
    const t = exportNote(vis, parts.length, S);
    x.hidden = !t; x.className = 'note ' + (vis === 0 ? 'warn' : 'exp');
    if (t) x.textContent = vis > 0 ? `${t} ${fill(S.visibleSize, { dims: dims(sizeOf(unionBox(parts.filter((p) => p.mesh.visible).map((p) => p.box)))), unit })}` : t;
    x.dataset.visible = vis; x.dataset.total = parts.length;
  }

  // after a visibility or highlight change: viewer look, list, and the app's size line (export size)
  const changed = () => { look(); render(); try { refresh && refresh(); } catch (e) { console.error(e); } };
  const setVis = (idx, v) => { for (const i of idx) parts[i].mesh.visible = v; if (sel >= 0 && !parts[sel].mesh.visible) sel = -1; };

  $('pList').addEventListener('change', (ev) => {
    const r = ev.target.closest('.row'); if (!r) return;
    setVis([Number(r.dataset.i)], ev.target.checked); edited('toggle'); changed();
  });
  $('pList').addEventListener('click', (ev) => {
    const b = ev.target.closest('.nm'); if (!b) return;
    const i = Number(b.closest('.row').dataset.i);
    if (sel === i) sel = -1; else { sel = i; parts[i].mesh.visible = true; }
    edited('highlight'); changed();
  });
  $('pBar').addEventListener('click', (ev) => {
    const a = ev.target.dataset && ev.target.dataset.a; if (!a) return;
    const all = parts.map((_, i) => i), target = searching() ? matches : all;
    if (a === 'show') setVis(target, true);
    else if (a === 'hide') setVis(target, false);
    else if (a === 'iso') { const keep = sel >= 0 ? [sel] : matches; setVis(all, false); setVis(keep, true); }
    edited(a); changed();
  });
  let timer = 0;
  $('pSearch').addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { matches = matchParts(parts.map((p) => p.label), $('pSearch').value); shown = PAGE; edited('search'); render(); }, 120);
  });
  $('pMore').addEventListener('click', () => { shown += PAGE; render(); });

  return {
    update(model, src) {
      for (const p of parts) if (p.ghost) (Array.isArray(p.ghost) ? p.ghost : [p.ghost]).forEach((m) => m.dispose());
      parts = []; sel = -1; shown = PAGE;
      const ext = (src && src.ext) || '';
      unit = ['glb', 'gltf'].includes(ext) ? 'm' : ext === 'obj' ? S.units : 'mm';
      try {
        model.updateMatrixWorld(true);
        // sizes in the model's own coordinates (the viewer turns its parent to stand Z-up files upright)
        const inv = model.parent ? model.parent.matrixWorld.clone().invert() : new THREE.Matrix4();
        const meshes = []; model.traverse((m) => { if (m.isMesh && m.geometry && m.geometry.attributes.position) meshes.push(m); });
        const labels = partLabels(meshes.map((m) => m.name), S.part);
        const tmp = new THREE.Vector3();
        meshes.forEach((mesh, i) => {
          const g = mesh.geometry, p = g.attributes.position, mat = inv.clone().multiply(mesh.matrixWorld).elements;
          let box;
          if (p.isInterleavedBufferAttribute) { const a = new Float32Array(p.count * 3); for (let k = 0; k < p.count; k++) { tmp.fromBufferAttribute(p, k); a[k * 3] = tmp.x; a[k * 3 + 1] = tmp.y; a[k * 3 + 2] = tmp.z; } box = boxOf(a, mat); }
          else box = boxOf(p.array, mat);
          const m0 = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
          parts.push({ mesh, label: labels[i], color: m0 && m0.color ? m0.color.getHexString() : 'cccccc', box, size: sizeOf(box), tris: Math.floor((g.index ? g.index.count : p.count) / 3), orig: mesh.material, ghost: null });
        });
      } catch (e) { console.error(e); }
      const n = parts.length, tris = parts.reduce((s, p) => s + p.tris, 0);
      $('pSum').innerHTML = n
        ? `<b id="pCount" data-n="${n}">${int(n)}</b> ${n === 1 ? S.sumOne : S.sumMany} · ${S.overall} <b>${dims(sizeOf(unionBox(parts.map((p) => p.box))))}</b> ${unit} · ${int(tris)} ${S.triangles}`
        : S.noParts;
      $('pBar').hidden = n < 2;
      $('pSearch').hidden = n < SEARCH_FROM; $('pSearch').value = '';
      matches = parts.map((_, i) => i);
      render();
    },
    // Called by the app on the copy of the model that is about to be exported (or measured for the size line):
    // same tree as the shown model, so meshes pair up in traversal order. Hidden parts are removed, highlight undone.
    prepareExport(copy) {
      if (!parts.length) return;
      const meshes = []; copy.traverse((m) => { if (m.isMesh && m.geometry && m.geometry.attributes.position) meshes.push(m); });
      if (meshes.length !== parts.length) return; // not the model this panel knows: leave it alone
      if (!visibleCount()) throw new Error('all parts are hidden — show at least one part to download');
      meshes.forEach((m, i) => { if (!parts[i].mesh.visible) m.removeFromParent(); else m.material = parts[i].orig; });
    },
  };
}
