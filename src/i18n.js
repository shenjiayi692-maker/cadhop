// Interface text for every language. Used by scripts/build.mjs (static page text) and by app.js in the
// browser (status messages). Page content (titles, FAQ) lives in pages.json. To add a language: add a block here
// with the same keys, then pages with "lang" and "pair" in pages.json.
export const UI = {
  en: {
    locale: 'en-US',
    dropTitle: 'Drop your {types} file here',
    uploadHint: 'or click to choose · free, no limits · files stay on your computer',
    width: 'Width (mm)', base: 'Base (mm)', relief: 'Relief height (mm)', raised: 'Raised part', dark: 'Dark areas', light: 'Light areas',
    detail: 'Detail', detailLow: 'Low (fast)', detailNormal: 'Normal', detailHigh: 'High (big file)',
    shape: 'Shape', shapeFlat: 'Flat', shapeCurved: 'Curved', shapeCylinder: 'Cylinder (360°)', angle: 'Curve (°)', frame: 'Frame (mm)',
    radiusNote: 'Inner radius {r} mm', diameterNote: 'Inner diameter {d} mm',
    quality: 'Mesh quality', coarse: 'Coarse (small file)', normal: 'Normal', fine: 'Fine (smooth curves)',
    scale: 'Scale', scaleAuto: 'Automatic', scaleKeep: 'Keep size', inToMm: 'inches → mm (×25.4)', mToMm: 'metres → mm (×1000)', cmToMm: 'cm → mm (×10)', mmToIn: 'mm → inches',
    format: 'Format', download: 'Download', downloadFmt: 'Download {fmt}', openAnother: 'Open another file',
    howto: 'How to use it', questions: 'Questions', otherTools: 'Other free tools',
    footer: 'All conversion happens in your browser. Built with <a href="https://threejs.org">three.js</a> and <a href="https://github.com/kovacsv/occt-import-js">occt-import-js</a> (Open CASCADE). <a href="/privacy/">Privacy</a> · <a href="/impressum/">Impressum</a> · <a href="/licenses/">Licenses</a> · Problem with a file? <a href="mailto:hello@cadhop.com?subject=%5BCadHop%20feedback%5D">hello@cadhop.com</a>',
    ogAlt: '{brand}: free STEP, STL, 3MF, OBJ and GLB converter that runs in your browser',
    otherLang: 'Deutsch',
    unsupported: '.{ext} files are not supported. Try STEP, STP, IGES, STL, 3MF, OBJ, GLB, or a PNG/JPG picture.',
    reading: 'Reading {name} ({mb} MB)…',
    loaded: 'Loaded {file}.', loadedOther: 'Loaded {file} (this page is for {types} files, but this one works too).',
    cannotRead: 'Could not read this file: {msg}. If it opens in other programs, please email hello@cadhop.com.',
    readingCad: 'Reading the CAD file…', engine: 'Loading the CAD engine (about 7 MB, only the first time)…',
    meshing: 'Turning the solid into a mesh… (large files can take a while; the page stays usable)',
    size: 'Estimated export size', unitStl: 'mm (slicer interpretation)', unitM: 'm', unitMm: 'mm', unitNone: 'units',
    triangles: 'triangles', part: 'part', parts: 'parts',
    writing: 'Writing {fmt}…', done: 'Done — {file} is in your downloads.', exportFailed: 'Export failed: {msg}',
    tooMany: 'more than 300,000 triangles — simplify the mesh first', engineFailed: 'CAD engine failed to load',
    noSolids: 'no solids or surfaces found', tooSmall: 'image too small',
  },
  de: {
    locale: 'de-DE',
    dropTitle: '{types}-Datei hier ablegen',
    uploadHint: 'oder klicken und auswählen · kostenlos, ohne Limit · Dateien bleiben auf Ihrem Computer',
    width: 'Breite (mm)', base: 'Sockel (mm)', relief: 'Reliefhöhe (mm)', raised: 'Erhaben', dark: 'Dunkle Bereiche', light: 'Helle Bereiche',
    detail: 'Detail', detailLow: 'Niedrig (schnell)', detailNormal: 'Normal', detailHigh: 'Hoch (große Datei)',
    shape: 'Form', shapeFlat: 'Flach', shapeCurved: 'Gebogen', shapeCylinder: 'Zylinder (360°)', angle: 'Biegung (°)', frame: 'Rahmen (mm)',
    radiusNote: 'Innenradius {r} mm', diameterNote: 'Innendurchmesser {d} mm',
    quality: 'Netzqualität', coarse: 'Grob (kleine Datei)', normal: 'Normal', fine: 'Fein (glatte Rundungen)',
    scale: 'Skalierung', scaleAuto: 'Automatisch', scaleKeep: 'Größe beibehalten', inToMm: 'Zoll → mm (×25,4)', mToMm: 'Meter → mm (×1000)', cmToMm: 'cm → mm (×10)', mmToIn: 'mm → Zoll',
    format: 'Format', download: 'Herunterladen', downloadFmt: '{fmt} herunterladen', openAnother: 'Andere Datei öffnen',
    howto: 'So funktioniert es', questions: 'Häufige Fragen', otherTools: 'Weitere kostenlose Tools',
    footer: 'Die gesamte Umwandlung läuft in Ihrem Browser. Erstellt mit <a href="https://threejs.org">three.js</a> und <a href="https://github.com/kovacsv/occt-import-js">occt-import-js</a> (Open CASCADE). <a href="/impressum/">Impressum</a> · <a href="/privacy/">Datenschutz (englisch)</a> · <a href="/licenses/">Lizenzen</a> · Problem mit einer Datei? <a href="mailto:hello@cadhop.com?subject=%5BCadHop%20Feedback%5D">hello@cadhop.com</a>',
    ogAlt: '{brand}: kostenloser STEP-, STL-, 3MF-, OBJ- und GLB-Konverter direkt im Browser',
    otherLang: 'English',
    unsupported: '.{ext}-Dateien werden nicht unterstützt. Möglich sind STEP, STP, IGES, STL, 3MF, OBJ, GLB oder ein PNG-/JPG-Bild.',
    reading: '{name} wird gelesen ({mb} MB)…',
    loaded: '{file} geladen.', loadedOther: '{file} geladen (diese Seite ist für {types}-Dateien gedacht, aber auch diese Datei funktioniert).',
    cannotRead: 'Diese Datei konnte nicht gelesen werden: {msg}. Wenn sie sich in anderen Programmen öffnen lässt, schreiben Sie bitte an hello@cadhop.com.',
    readingCad: 'CAD-Datei wird gelesen…', engine: 'CAD-Engine wird geladen (ca. 7 MB, nur beim ersten Mal)…',
    meshing: 'Volumenkörper wird in ein Netz umgewandelt… (große Dateien brauchen etwas Zeit; die Seite bleibt bedienbar)',
    size: 'Voraussichtliche Exportgröße', unitStl: 'mm (wie im Slicer)', unitM: 'm', unitMm: 'mm', unitNone: 'Einheiten',
    triangles: 'Dreiecke', part: 'Teil', parts: 'Teile',
    writing: '{fmt} wird geschrieben…', done: 'Fertig – {file} liegt in Ihren Downloads.', exportFailed: 'Export fehlgeschlagen: {msg}',
    tooMany: 'mehr als 300.000 Dreiecke – bitte das Netz zuerst vereinfachen', engineFailed: 'CAD-Engine konnte nicht geladen werden',
    noSolids: 'keine Volumenkörper oder Flächen gefunden', tooSmall: 'Bild zu klein',
  },
};

// fill "{name}" placeholders
export const fmt = (s, vars = {}) => s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
// error messages raised in English inside the tools, shown in the page language
export const ERR = { tooMany: /more than 300,000 triangles/, engineFailed: /CAD engine failed to load/, noSolids: /no solids or surfaces found/, tooSmall: /image too small/ };
