/* ═══════════════════════════════════════════════════════════
   Empire Forge — UI wiring check (Node)
   Run:  node tools/check-ui-ids.js
   Verifies every element ID referenced in ui.js exists either
   in index.html or is created dynamically by buildSettings().
   ═══════════════════════════════════════════════════════════ */
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const ui = fs.readFileSync(path.join(root, 'js', 'ui.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));

const used = new Set();
for (const m of ui.matchAll(/\$\('([^']+)'\)/g)) used.add(m[1]);

/* IDs created dynamically inside buildSettings() — expected to be missing from HTML */
const dynamic = new Set([
  'seg-lang', 'sound-toggle', 'save-now', 'copy-btn', 'export-area',
  'download-btn', 'import-btn', 'import-area', 'reset-btn', 'autosave-note',
]);

const missing = [...used].filter((id) => !htmlIds.has(id) && !dynamic.has(id));

console.log('IDs referenced in ui.js:', used.size);
console.log('IDs present in index.html:', htmlIds.size);
if (missing.length) {
  console.error('MISSING element IDs:', missing);
  process.exit(1);
}
console.log('UI wiring OK: every referenced ID exists statically or is created by buildSettings()');
