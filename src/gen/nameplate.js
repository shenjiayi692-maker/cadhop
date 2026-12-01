// 3D Name Plate Generator page (/3d-name-plate-generator/). Geometry and form helpers: ./text-engine.js
const ENGINE = import(`./text-engine.js${new URL(import.meta.url).search}`); // same ?v= as this file (cache busting)

export function init({ el, THREE, onChange }) {
  let E = null, values = null;
  const tag = (v) => v.style === 'tag';
  const ready = ENGINE.then((m) => {
    E = m;
    values = E.form(el, 'np', [
      { id: 'name', label: 'Name', type: 'text', value: 'Alex', maxLength: 60 },
      { id: 'line2', label: 'Second line (optional)', type: 'text', value: '', maxLength: 80, placeholder: 'e.g. job title or room' },
      { id: 'style', label: 'Style', type: 'select', value: 'desk', options: [['desk', 'Desk name plate (standing)'], ['tag', 'Flat name tag / keychain']] },
      { id: 'font', label: 'Font', type: 'select', value: 'roboto', options: E.fontOptions() },
      { id: 'height', label: 'Text height (mm)', type: 'number', value: 14, min: 3, max: 200, step: 1 },
      { id: 'raise', label: 'Text raised by (mm)', type: 'number', value: 1.5, min: 0.4, max: 20, step: 0.1 },
      { id: 'thickness', label: 'Plate thickness (mm)', type: 'number', value: 3, min: 0.8, max: 30, step: 0.2 },
      { id: 'margin', label: 'Margin around text (mm)', type: 'number', value: 6, min: 1, max: 100, step: 0.5 },
      { id: 'tilt', label: 'Face angle (°)', type: 'number', value: 65, min: 50, max: 80, step: 1, when: (v) => !tag(v) },
      { id: 'radius', label: 'Corner radius (mm)', type: 'number', value: 3, min: 0, max: 50, step: 0.5, when: tag },
      { id: 'hole', label: 'Key ring hole', type: 'check', value: false, when: tag },
      { id: 'holeD', label: 'Hole diameter (mm)', type: 'number', value: 5, min: 2, max: 30, step: 0.5, when: (v) => tag(v) && v.hole },
    ], onChange);
  });
  return {
    async build() {
      await ready; const v = values();
      return E.toObject(THREE, E.buildNamePlate(await E.fontsFor(v.font), v));
    },
    fileName: () => (E && values().style === 'tag' ? 'name-tag-' : 'name-plate-') + (E ? E.slug(values().name || values().line2, 'name') : 'name'),
  };
}
