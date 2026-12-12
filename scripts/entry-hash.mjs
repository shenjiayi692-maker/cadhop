// Hash of one page entry (as parsed from src/pages.json or src/pages.d/*.json). Used for the sitemap's <lastmod>, see src/updated.json.
import { createHash } from 'node:crypto';
export const entryHash = (p) => createHash('sha256').update(JSON.stringify(p)).digest('hex').slice(0, 12);
