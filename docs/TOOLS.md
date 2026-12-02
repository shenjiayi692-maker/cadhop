# Adding a tool (third batch and later)

Each tool family owns its own files, so several can be built at the same time without touching shared code:

| What | Where |
|---|---|
| Pages | `src/pages.d/<name>.json` — an array of page entries, same fields as `src/pages.json`. Generator pages: `"kind": "generate"`, `"gen": "<module>"` (no drop box). Panel on a file page: `"addon": "<module>"`. Start values for existing controls: `"defaults": { "<element id>": value }`. |
| Code | `src/gen/<module>.js` (ES module, may import `three` and `/vendor/...`; copied to `/gen/`, cache-busted). |
| Third-party files | `src/gen/<module>.vendor.json` = `{ "files": [{ "from": "<path in node_modules>", "to": "<path under /vendor/>" }], "licenses": [{ "name": "...", "file": "<path in node_modules>" }] }`. Put a version in the `to` file name (`/vendor/*` is cached as immutable). Licenses appear on /licenses/. |
| Daily live check | `scripts/checks/<name>.cjs`: `module.exports = async (c) => { await c.step('name', async () => { ...; c.ok(c.L('name'), 'detail'); }); }` with `c = { page, BASE, step, ok, bad, L, download, stl, out, info, loaded, shown, overflow, near, fs, path }`. New sitemap pages are HTTP-checked automatically. |

Module interfaces (see the end of `src/app.js`):
- Generator: `export function init({ el, THREE, T, onChange })` → `{ build: async () => THREE.Object3D, fileName?: () => string }`. Draw the form into `el`; call `onChange()` on every input change. The model is in **millimetres, Z up, sitting on z = 0**, and must be a closed solid. The app shows it, fills size/triangle info and exports STL / 3MF / OBJ / GLB like an opened file. Usage counts: first edit = `open gen:<module>`, export = `export_ok gen:<fmt>`.
- Panel: `export function init({ el, THREE, T, track, refresh })` → `{ update(model, src), prepareExport?(copy) }`. `update` is called with every model shown (`src.ext` = file type; model in file units, STL/STEP usually mm). Optional `prepareExport(copy)` may change the copy used for download and for the size line (e.g. remove hidden parts, see `src/gen/parts.js`); call `refresh()` after changing what it would do. Pages without it export `model.clone()` unchanged.
