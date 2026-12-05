// Write the Amharic lines that are read aloud to a JSON file for tools/generate-audio.py.
// Usage: node tools/export-lines.mjs lines.json
import { writeFileSync } from 'node:fs';
import { T, SPOKEN_KEYS } from '../public/js/i18n.js';

const out = process.argv[2] || 'lines.json';
writeFileSync(out, JSON.stringify(Object.fromEntries(SPOKEN_KEYS.map((k) => [k, T[k].am])), null, 1));
console.log(`${SPOKEN_KEYS.length} lines written to ${out}`);
