# Translation check (must be done by native speakers before launch)

All words are in `public/js/i18n.js`, one entry per line, with `en`, `am`, `om` and `ti` side by side.

| Language | Status | Who checks |
|---|---|---|
| English | Final | — |
| Amharic (አማርኛ) | **Checked by a native Amharic speaker**, including the recorded clips. Uses the informal feminine "you" (አንቺ). | Team |
| Afaan Oromoo | **Draft.** Needs a native speaker | A native speaker the team trusts |
| Tigrinya (ትግርኛ) | **Draft.** Needs a native speaker | A native speaker the team trusts |

## How to check

1. Open `public/js/i18n.js`.
2. For each line, read the English, then the translation. Is it natural, kind, and correct? Does it blame her in any way? Would a woman who reads little understand it?
3. Fix the text in place. Keep `{service}` exactly as it is.
4. If you change an Amharic line that is read aloud, regenerate its clip (see `tools/generate-audio.py`), or delete the old `.mp3` so it is not played with the wrong words.
5. Run `npm test` and `npm run audio:check`.

## Words to check first (safety-critical)

`dangerNow`, `selfHarm`, `welcome1`, `welcome2`, `consentQ`, `locked`, `agree`, `deleteAll`, `deleteSure`, `exitTip`, `close`.

The needs sorter's word lists (`public/js/needs.js`) also need native review for Afaan Oromoo and Tigrinya.
