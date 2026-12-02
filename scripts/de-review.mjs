// Writes docs/de-review.md: every German text on the site, for a native speaker to check.
// Run: node scripts/de-review.mjs
import fs from 'node:fs';
import { UI } from '../src/i18n.js';
const pages = JSON.parse(fs.readFileSync('src/pages.json', 'utf8')).filter((p) => p.lang === 'de');
let md = `# Deutsche Texte von CadHop – zur Durchsicht\n\nBitte lesen Sie die Texte wie ein deutscher Nutzer, der eine 3D-Datei umwandeln möchte. Markieren Sie alles, was holprig, falsch oder unüblich klingt, und schreiben Sie Ihren Vorschlag direkt dahinter (z. B. „→ besser: …“). Fachbegriffe (STL, STEP, Slicer) dürfen englisch bleiben, wenn man sie in Deutschland so sagt.\n\nPlease read these as a German user who wants to convert a 3D file. Mark anything that sounds awkward, wrong or unusual and write your suggestion right after it.\n\n`;
for (const p of pages) {
  md += `## https://cadhop.com/${p.slug}/\n\n**Titel (Browser-Tab, Google):** ${p.title}\n\n**Beschreibung (Google):** ${p.description}\n\n**Überschrift:** ${p.h1}\n\n**Einleitung:** ${p.lead}\n\n**Schritte:**\n${p.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n**Häufige Fragen:**\n\n${p.faq.map(([q, a]) => `- **${q}**\n  ${a}`).join('\n')}\n\n`;
}
md += `## Bedienoberfläche (Knöpfe, Hinweise, Fehlermeldungen; gilt für alle deutschen Seiten)\n\n| Schlüssel | Deutsch | Englisch (zum Vergleich) |\n|---|---|---|\n`;
const strip = (s) => String(s).replace(/<[^>]+>/g, '').replace(/\|/g, '\\|');
for (const k of Object.keys(UI.de)) if (k !== 'locale') md += `| ${k} | ${strip(UI.de[k])} | ${strip(UI.en[k] ?? '')} |\n`;
fs.writeFileSync('docs/de-review.md', md);
console.log('docs/de-review.md written:', pages.length, 'pages,', Object.keys(UI.de).length - 1, 'UI strings');
