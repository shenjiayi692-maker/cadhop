// 3D Text Generator page (/3d-text-generator/). Geometry and form helpers: ./text-engine.js
const ENGINE = import(`./text-engine.js${new URL(import.meta.url).search}`); // same ?v= as this file (cache busting)

export function init({ el, THREE, onChange }) {
  let E = null, values = null;
  const ready = ENGINE.then((m) => {
    E = m;
    values = E.form(el, 'tx', [
      { id: 'text', label: 'Text (Enter for a new line)', type: 'textarea', value: 'CadHop', maxLength: 200 },
      { id: 'font', label: 'Font', type: 'select', value: 'roboto', options: E.fontOptions() },
      { id: 'height', label: 'Letter height (mm)', type: 'number', value: 20, min: 2, max: 500, step: 1 },
      { id: 'depth', label: 'Letter depth (mm)', type: 'number', value: 5, min: 0.2, max: 200, step: 0.5 },
      { id: 'spacing', label: 'Letter spacing (mm)', type: 'number', value: 0, min: -50, max: 100, step: 0.5 },
      { id: 'align', label: 'Line alignment', type: 'select', value: 'center', options: [['center', 'Centered'], ['left', 'Left'], ['right', 'Right']], when: (v) => /\n\s*\S/.test(v.text.trim()) },
      { id: 'base', label: 'Base', type: 'select', value: 'plate', options: [['plate', 'Letters on a base plate'], ['bar', 'Letters joined by a bar'], ['none', 'Letters only']] },
      { id: 'margin', label: 'Plate margin (mm)', type: 'number', value: 4, min: 0, max: 200, step: 0.5, when: (v) => v.base === 'plate' },
      { id: 'thickness', label: 'Plate thickness (mm)', type: 'number', value: 2, min: 0.4, max: 50, step: 0.2, when: (v) => v.base === 'plate' },
      { id: 'radius', label: 'Corner radius (mm)', type: 'number', value: 3, min: 0, max: 100, step: 0.5, when: (v) => v.base === 'plate' },
    ], onChange);
  });
  return {
    async build() {
      await ready; const v = values();
      return E.toObject(THREE, E.buildText(await E.fontsFor(v.font), v));
    },
    fileName: () => '3d-text-' + (E ? E.slug(values().text, 'model') : 'model'),
  };
}
