// Pure geometry → file writers. No DOM, so they run in the browser and in Node tests.
// Input everywhere: { positions: Float64Array|number[] (xyz…), indices: Uint32Array|number[] (abc…), parts: [{name, start, count}] }

export function weld(tris) {
  // tris: flat array of world-space triangle corners [x,y,z, x,y,z, x,y,z, ...]
  const map = new Map(); const pos = []; const idx = [];
  for (let i = 0; i < tris.length; i += 3) {
    const x = tris[i], y = tris[i + 1], z = tris[i + 2];
    const k = x.toFixed(5) + ',' + y.toFixed(5) + ',' + z.toFixed(5);
    let v = map.get(k);
    if (v === undefined) { v = pos.length / 3; map.set(k, v); pos.push(x, y, z); }
    idx.push(v);
  }
  // drop degenerate triangles (two corners welded together)
  const out = [];
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i], b = idx[i + 1], c = idx[i + 2];
    if (a !== b && b !== c && a !== c) out.push(a, b, c);
  }
  return { positions: pos, indices: out };
}

const num = (n) => { if (Math.abs(n) < 1e-12) n = 0; let s = String(Number(n.toFixed(6))); if (!s.includes('.') && !s.includes('e')) s += '.'; return s.replace('e', 'E'); };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));

// ---------- 3MF ----------
export function write3mfXml(parts) {
  // parts: [{name, positions, indices}] in millimetres
  let objs = '', items = '';
  parts.forEach((p, n) => {
    const id = n + 1;
    let v = '', t = '';
    for (let i = 0; i < p.positions.length; i += 3) v += `<vertex x="${num(p.positions[i])}" y="${num(p.positions[i + 1])}" z="${num(p.positions[i + 2])}"/>`;
    for (let i = 0; i < p.indices.length; i += 3) t += `<triangle v1="${p.indices[i]}" v2="${p.indices[i + 1]}" v3="${p.indices[i + 2]}"/>`;
    objs += `<object id="${id}" name="${esc(p.name || 'part ' + id)}" type="model"><mesh><vertices>${v}</vertices><triangles>${t}</triangles></mesh></object>`;
    items += `<item objectid="${id}"/>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources>${objs}</resources><build>${items}</build></model>`;
}
export function write3mf(parts, zipSync, strToU8) {
  const ct = '<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>';
  const rels = '<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>';
  return zipSync({ '[Content_Types].xml': strToU8(ct), '_rels/.rels': strToU8(rels), '3D/3dmodel.model': strToU8(write3mfXml(parts)) }, { level: 6 });
}

// ---------- STEP (AP214, planar triangle faces with shared edges) ----------
export function writeStep({ positions, indices }, name = 'converted') {
  const L = []; let id = 0;
  const add = (s) => { id++; L.push(`#${id}=${s};`); return id; };
  const P = (i) => [positions[3 * i], positions[3 * i + 1], positions[3 * i + 2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => { const l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; };
  const pt = (p) => `CARTESIAN_POINT('',(${num(p[0])},${num(p[1])},${num(p[2])}))`;
  const dir = (d) => `DIRECTION('',(${num(d[0])},${num(d[1])},${num(d[2])}))`;

  // keep only triangles with real area
  const tris = [];
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2];
    const n = cross(sub(P(b), P(a)), sub(P(c), P(a)));
    if (len(n) > 1e-12) tris.push([a, b, c, unit(n)]);
  }
  // edge usage → closed shell test
  const eKey = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
  const use = new Map();
  for (const [a, b, c] of tris) for (const [u, v] of [[a, b], [b, c], [c, a]]) { const k = eKey(u, v); use.set(k, (use.get(k) || 0) + 1); }
  let closed = tris.length > 0; for (const n of use.values()) if (n !== 2) { closed = false; break; }

  // geometry entities first
  const vtx = new Map();
  const vertex = (i) => { if (!vtx.has(i)) vtx.set(i, add(`VERTEX_POINT('',#${add(pt(P(i)))})`)); return vtx.get(i); };
  const edges = new Map(); // key -> {id, from}
  const edge = (u, v) => {
    const k = eKey(u, v);
    if (!edges.has(k)) {
      const pu = P(u), pv = P(v), d = sub(pv, pu), l = len(d);
      const line = add(`LINE('',#${add(pt(pu))},#${add(`VECTOR('',#${add(dir(unit(d)))},${num(l)})`)})`);
      edges.set(k, { id: add(`EDGE_CURVE('',#${vertex(u)},#${vertex(v)},#${line},.T.)`), from: u });
    }
    const e = edges.get(k);
    return add(`ORIENTED_EDGE('',*,*,#${e.id},${e.from === u ? '.T.' : '.F.'})`);
  };
  const faces = [];
  for (const [a, b, c, n] of tris) {
    const oe = [edge(a, b), edge(b, c), edge(c, a)];
    const loop = add(`EDGE_LOOP('',(${oe.map((x) => '#' + x).join(',')}))`);
    const bound = add(`FACE_OUTER_BOUND('',#${loop},.T.)`);
    const ref = unit(sub(P(b), P(a)));
    const ax = add(`AXIS2_PLACEMENT_3D('',#${add(pt(P(a)))},#${add(dir(n))},#${add(dir(ref))})`);
    const plane = add(`PLANE('',#${ax})`);
    faces.push(add(`ADVANCED_FACE('',(#${bound}),#${plane},.T.)`));
  }
  const fl = faces.map((x) => '#' + x).join(',');
  const shell = add(`${closed ? 'CLOSED_SHELL' : 'OPEN_SHELL'}('',(${fl}))`);
  const body = closed ? add(`MANIFOLD_SOLID_BREP('${name}',#${shell})`) : add(`SHELL_BASED_SURFACE_MODEL('${name}',(#${shell}))`);

  // context, units, product structure
  const lenU = add(`(LENGTH_UNIT()NAMED_UNIT(*)SI_UNIT(.MILLI.,.METRE.))`);
  const angU = add(`(NAMED_UNIT(*)PLANE_ANGLE_UNIT()SI_UNIT($,.RADIAN.))`);
  const solU = add(`(NAMED_UNIT(*)SI_UNIT($,.STERADIAN.)SOLID_ANGLE_UNIT())`);
  const unc = add(`UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-06),#${lenU},'distance_accuracy_value','confusion accuracy')`);
  const ctx = add(`(GEOMETRIC_REPRESENTATION_CONTEXT(3)GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT((#${unc}))GLOBAL_UNIT_ASSIGNED_CONTEXT((#${lenU},#${angU},#${solU}))REPRESENTATION_CONTEXT('Context #1','3D Context with UNIT and UNCERTAINTY'))`);
  const origin = add(`AXIS2_PLACEMENT_3D('',#${add(pt([0, 0, 0]))},#${add(dir([0, 0, 1]))},#${add(dir([1, 0, 0]))})`);
  const rep = add(`${closed ? 'ADVANCED_BREP_SHAPE_REPRESENTATION' : 'MANIFOLD_SURFACE_SHAPE_REPRESENTATION'}('',(#${origin},#${body}),#${ctx})`);
  const appCtx = add(`APPLICATION_CONTEXT('core data for automotive mechanical design processes')`);
  add(`APPLICATION_PROTOCOL_DEFINITION('international standard','automotive_design',2000,#${appCtx})`);
  const pc = add(`PRODUCT_CONTEXT('',#${appCtx},'mechanical')`);
  const prod = add(`PRODUCT('${name}','${name}','',(#${pc}))`);
  const pdf = add(`PRODUCT_DEFINITION_FORMATION('','',#${prod})`);
  const pdc = add(`PRODUCT_DEFINITION_CONTEXT('part definition',#${appCtx},'design')`);
  const pd = add(`PRODUCT_DEFINITION('design','',#${pdf},#${pdc})`);
  const pds = add(`PRODUCT_DEFINITION_SHAPE('','',#${pd})`);
  add(`SHAPE_DEFINITION_REPRESENTATION(#${pds},#${rep})`);

  const now = new Date().toISOString().slice(0, 19);
  return `ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('converted mesh'),'2;1');\nFILE_NAME('${name}.step','${now}',(''),(''),'','','');\nFILE_SCHEMA(('AUTOMOTIVE_DESIGN { 1 0 10303 214 1 1 1 1 }'));\nENDSEC;\nDATA;\n${L.join('\n')}\nENDSEC;\nEND-ISO-10303-21;\n`;
}
