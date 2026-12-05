// Check that every Amharic line read aloud has a clip, and the manifest lists it.
import { existsSync, readFileSync } from 'node:fs';
import { SPOKEN_KEYS } from '../public/js/i18n.js';

const dir = new URL('../public/audio/am/', import.meta.url);
const missing = SPOKEN_KEYS.filter((k) => !existsSync(new URL(`${k}.mp3`, dir)));
const manifest = existsSync(new URL('manifest.json', dir)) ? JSON.parse(readFileSync(new URL('manifest.json', dir))) : { keys: [] };
const unlisted = SPOKEN_KEYS.filter((k) => !manifest.keys.includes(k));
console.log(`${SPOKEN_KEYS.length - missing.length}/${SPOKEN_KEYS.length} clips present`);
if (missing.length) console.log('missing:', missing.join(', '));
if (unlisted.length) console.log('not in manifest:', unlisted.join(', '));
process.exit(missing.length || unlisted.length ? 1 : 0);
