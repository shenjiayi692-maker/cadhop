// Runs Open CASCADE (occt-import-js, wasm) off the main thread so large STEP/IGES files don't freeze the page.
// Message in:  { id, ext, buf (ArrayBuffer), params }
// Messages out: { id, stage: 'engine' | 'mesh' } progress, then { id, meshes } or { id, error, empty? }.
importScripts('/vendor/occt-import-js.js');
let occt = null;

self.onmessage = async ({ data: { id, ext, buf, params } }) => {
  try {
    if (!occt) {
      self.postMessage({ id, stage: 'engine' });
      occt = await self.occtimportjs({ locateFile: (f) => '/vendor/' + f });
    }
    self.postMessage({ id, stage: 'mesh' });
    const d = new Uint8Array(buf);
    const r = ext === 'brep' ? occt.ReadBrepFile(d, params)
      : (ext === 'iges' || ext === 'igs') ? occt.ReadIgesFile(d, params)
      : occt.ReadStepFile(d, params);
    // read but nothing to mesh: flagged "empty" so the usage count can tell it from a file that could not be read
    if (r.success && !r.meshes.length) return self.postMessage({ id, error: 'no solids or surfaces found', empty: true });
    if (!r.success) throw new Error('no solids or surfaces found');
    const meshes = r.meshes.map((m) => ({
      name: m.name,
      color: m.color,
      pos: new Float32Array(m.attributes.position.array),
      nrm: m.attributes.normal ? new Float32Array(m.attributes.normal.array) : null,
      idx: new Uint32Array(m.index.array),
    }));
    const transfer = [];
    for (const m of meshes) { transfer.push(m.pos.buffer, m.idx.buffer); if (m.nrm) transfer.push(m.nrm.buffer); }
    self.postMessage({ id, meshes }, transfer);
  } catch (e) {
    self.postMessage({ id, error: String((e && e.message) || e) });
  }
};
