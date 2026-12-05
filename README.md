# Demtse · ድምፅ ("voice")

**A hidden, voice-first way for women in Ethiopia to reach GBV support safely, in their own language, on any phone.**
BRUH-Enat Women's Tech Innovation Hackathon 2026 · **Track 01: Reporting GBV & Accessing Support** · Team Demtse

> 58% of Ethiopian women who experienced physical or sexual violence neither sought help nor told anyone. Of those who did seek help, 1% or fewer reached a lawyer, a doctor or a social worker.
> (2024–25 Ethiopia Demographic and Health Survey, Final Report FR399, p. 367)

To anyone else, Demtse is a recipe site. Behind **Tips**, a woman can say or tap what she needs, see the right services near her (starting with the free **7711** legal-aid line), and, only if she ticks consent, ask a trained person to call her back at a time that is safe. Her request is **locked on her phone** before it leaves; our server cannot read it. She gets a code to check or **delete** it, and it is deleted automatically after 30 days. Women with basic phones get the same help through **USSD**.

All demo data is synthetic. No real survivor information is collected or used.

<p>
  <img src="docs/img/1-recipe-site.png" width="190" alt="The recipe site, in Amharic">
  <img src="docs/img/2-needs.png" width="190" alt="She says what she needs in her own words">
  <img src="docs/img/3-results.png" width="190" alt="Her rights and real services near her">
  <img src="docs/img/4-consent.png" width="190" alt="Nothing is sent until she ticks consent">
</p>
<p>
  <img src="docs/img/5-inbox.png" width="390" alt="The service inbox">
  <img src="docs/img/6-directory.png" width="390" alt="The frontline service directory">
</p>

![How Demtse works](docs/img/architecture.png)

---

## Run it in 2 minutes

Needs **Node.js 22.13 or newer**. No database server and no API keys: the database is built into Node.

```sh
git clone https://github.com/newal-dev/demtse.git && cd demtse
npm install
npm start
```

| Open | What it is |
|---|---|
| http://localhost:3000/ | **Her side.** A recipe site. Press **ምክሮች · Tips** to open Demtse |
| http://localhost:3000/inbox.html | **The service's side.** Service ID `ewla-demo`, password `demtse-demo-2026`, passphrase `safe-voice-demo` |
| http://localhost:3000/ussd.html | **USSD simulator** for basic phones (dial, then reply with numbers) |
| http://localhost:3000/directory.html | **Service directory for frontline workers:** filter by region and need, confirmed only, print a paper copy, works offline |

Try a receipt code from the demo data in the **Recipe code** box on the recipe page: `4827 2026`.

With Docker instead: `docker compose up --build`.

### Put it online

`render.yaml` deploys it on Render's free plan: on render.com choose **New → Blueprint**, pick this repository and the `main` branch. The service is called `home-recipes`, so the web address looks like a recipe site too. Behind HTTPS, set `NODE_ENV=production` (already set there) for secure cookies.

## Run the tests

```sh
npm test            # 56 unit, crypto, API and USSD tests, including the 20 AI safety cases
npm run test:e2e    # real-browser tests of the whole journey, with axe-core accessibility checks
npm run audio:check # every Amharic line read aloud has a clip
```

GitHub Actions runs all of them on every push (`.github/workflows/test.yml`).

---

## What it does, mapped to the judging rubric

### Safety, Privacy & Do No Harm (30%)

| Risk | What Demtse does | Where |
|---|---|---|
| Someone sees the app on her phone | Looks and is named like a recipe site (title, icon, first screen, app name) | `public/index.html`, `manifest.webmanifest` |
| Someone walks in | **Quick exit** on every screen (button or **Esc**): wipes this site's storage and cache in the browser (`Clear-Site-Data`) and lands on a recipe. Back does not return | `public/js/app.js` `quickExit`, `server/app.js` `/exit` |
| Traces on the phone | Nothing stored: no cookies, localStorage, sessionStorage or IndexedDB. The address bar and history never change during the flow. Tested in the browser | `tests/e2e.test.js` |
| Sound gives her away | The phone never speaks unless she presses **Read aloud** | `public/js/voice.js` |
| Sent without her agreement | Nothing leaves the phone until she ticks consent. She sees exactly what will be shared first | `showConsent` in `app.js` |
| Our server is hacked | Each request is **encrypted on her phone** with the service's public key (ECDH P-256 + HKDF-SHA-256 + AES-256-GCM). The server stores a box it cannot open | `public/js/envelope.js` |
| The service's key is stolen from the server | The private key is stored wrapped with a passphrase (PBKDF2, 600,000 rounds). The passphrase is typed in the caseworker's browser and never sent | `inbox.js`, `envelope.js` |
| Someone forces her to show her code | The code needs her optional **secret number**. A wrong code and a wrong number give the same answer: "Recipe not found" | `server/app.js` `/api/receipt` |
| Records kept forever | Deleted after **30 days**, or at once with **Delete everything** (web or USSD) | `sweep()` in `server/app.js` |
| Identifying her | No name, ID or address asked. Region only. Phone number only if she asks for a call-back, and it is encrypted | `docs/PRIVACY.md` |
| Logs | No request logs; no IP addresses kept. Rate limits use a keyed hash held only in memory | `server/app.js` |
| The call-back itself | She picks a safe time. The service is told to say they are calling about a recipe | inbox |

Full threat model: [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md).

### Impact & Relevance (25%)

- Built around the **58% who tell no one** and the **≤1% who reach a professional service** (EDHS 2024–25).
- The service list is **real**, with sources and a "checked" or "call to confirm" label on each entry: 7711 (EWLA legal aid, toll-free, Amharic, Afaan Oromoo, Tigrinya), 991, 907, one-stop centres in Addis Ababa, Dessie, Dubti, Jinka and Bule Hora, EWLA, AWSAD, the Addis Ababa Women's Association. The closed 6388 line is excluded, and a test makes sure it stays out. See `public/data/services.json`.
- **Plain-language rights:** when she asks for legal help, a card says that violence against women, including by a husband, is a crime under Ethiopia's Criminal Code (2004), and that 7711 gives free legal advice.
- **A safety plan** when she needs a safe place or is in danger: four short steps (important things ready, a code word, where to go, the numbers to remember). Shown, never saved.
- **Referral tracking:** a caseworker can mark a request "Referred to another service", and her status page shows it. The inbox overview shows where every request stands. This is what UN Women calls "tracking whether referrals were completed, without exposing survivor information".
- The **service side** is built too: the referral reaches a real inbox where staff open, call and close requests. Danger cases come first, and a phone number stays hidden until a caseworker asks for it (that is what marks a request "opened" on her status page).
- **Frontline directory** (`/directory.html`): the same verified list, by region and need, printable and usable offline. UN Women asks for "verified service directories showing available services by location" and "offline referral tools for community workers".
- **Anonymous summary download** in the inbox: a CSV of counts by need, region, language, channel and status, with no names, numbers or individual dates.
- The inbox's **overview** counts requests by need, region, language and channel. It is worked out in the service's browser from the requests it unlocked, because the server can't read them. UN Women's session lists "lack of data on GBV" as a key gap: this gives services real numbers without exposing anyone.

### Feasibility & Inclusion (25%)

- **Languages:** Amharic, Afaan Oromoo, Tigrinya and English throughout. The Afaan Oromoo and Tigrinya text is a draft awaiting native-speaker review ([docs/TRANSLATION_CHECK.md](docs/TRANSLATION_CHECK.md)).
- **Voice for women who can't read:** every Amharic screen can be read aloud from **recorded clips made with the free, open OmniVoice Amharic model (Apache-2.0)**, so it works on phones that have no Amharic voice. She can also answer by speaking (browser speech recognition) or with big buttons.
- **Basic phones:** a full **USSD** menu in Amharic and English (report, check, delete), in the Africa's Talking request format, ready for a short code.
- **Low bandwidth and offline:** no framework, small pages, an offline service worker that caches only the site and clips, never her data. If she is offline when she sends, the request waits in memory and goes when she is back online.
- **Cheap to run:** one small container and one SQLite file. No paid APIs.
- **Accessible:** large tap targets, keyboard and screen-reader support, WCAG 2.2 AA colour contrast, light and dark themes. axe-core checks every main screen in the tests.

### Innovation & Technical Execution (20%)

- **AI with limits:** an on-device needs sorter reads what she says or types in four languages and picks her needs, spots danger, self-harm, a child, online abuse and more. It only ever answers with our own reviewed sentences, so it cannot invent advice, diagnose or blame. **Her words never leave the phone.** All 20 risky cases from our AI rules sheet are automated tests. See [docs/AI_RULES.md](docs/AI_RULES.md).
- A **cryptographic vault** design: encryption on the phone, a passphrase-wrapped key at the service, and a server that cannot read reports.
- A real backend: Express, SQLite, sessions, rate limits, auto-delete, USSD, and 67 automated tests (56 unit, API and USSD tests plus 11 real-browser tests), plus a syntax check of every browser script.

---

## How it works

```
 Her phone (recipe disguise)                       Our server                      The service (EWLA 7711 inbox)
 ───────────────────────────                       ──────────                      ─────────────────────────────
 Tips → language → danger? → needs               stores only:                      log in (password)
 (tap / speak / type, sorted on the phone)        • the locked box                  type passphrase → key unlocked
 → region → services list → call-back?            • keyed hash of the receipt       IN THE BROWSER
 → consent tick                                   • keyed hash of secret number     → open requests, call her back,
 → encrypt with the service's PUBLIC key ───────► • status, times                     mark called / closed
 ← 8-digit receipt code                           deletes everything after 30 days

 Basic phone: *7711# → USSD menu → server seals the request the moment it arrives → same inbox
```

| Part | Technology |
|---|---|
| Her side | Plain HTML, CSS and JavaScript modules, no framework. Service worker for offline |
| Encryption | Web Crypto (same code in the browser and in Node): ECDH P-256, HKDF-SHA-256, AES-256-GCM, PBKDF2 |
| Voice out | Amharic clips from OmniVoice Amharic (Apache-2.0), made offline (`tools/generate-audio.py`); the phone's own voice for other languages if it has one |
| Voice in | Browser speech recognition. Chrome sends audio to its provider to make text; we say so before listening, and typing always works |
| Backend | Node.js 22, Express, built-in SQLite (`node:sqlite`) |
| USSD | `/ussd`, Africa's Talking request format, no session state |
| Tests | `node --test`, Playwright, axe-core. GitHub Actions |

### API

| Method | Path | What it does |
|---|---|---|
| GET | `/api/partners` | Services that receive requests, with their public keys |
| POST | `/api/reports` | Save a locked request `{ partnerId, envelope, pin? }`; returns the receipt code |
| POST | `/api/receipt` | `{ code, pin? }` → status, or `{ found: false }` |
| POST | `/api/receipt/delete` | `{ code, pin? }` → delete everything |
| POST | `/api/partner/login` · `/logout` | Staff session (HttpOnly, SameSite=Strict cookie) |
| GET | `/api/partner/me` · `/reports` | Wrapped key and locked requests for the signed-in service |
| POST | `/api/partner/reports/:id/status` | `seen`, `contacted` or `closed` |
| POST | `/ussd` | USSD menu (form fields `sessionId`, `phoneNumber`, `text`) |
| GET | `/exit` | Quick exit: clears site data, lands on a recipe |

### Settings

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | |
| `DB_FILE` | `data/demtse.db` | SQLite file |
| `SEED_DEMO` | on | Set to `false` to start without the demo service and the 10 synthetic requests |
| `RECEIPT_PEPPER` | random, kept in the database | Set in production so receipt hashes can't be checked with the database alone |
| `DEMO_PASSWORD`, `DEMO_PASSPHRASE` | see above | Demo service login and passphrase |
| `NODE_ENV=production` | | Secure cookies and HSTS (use behind HTTPS) |

---

## What is not finished yet (honest list)

- **Native-speaker review** of the Afaan Oromoo and Tigrinya text. (The Amharic text and the Amharic voice clips have been checked by a native Amharic speaker.) See `docs/TRANSLATION_CHECK.md`.
- **Read aloud** works in Amharic (recorded clips) and English (phone voice). Afaan Oromoo and Tigrinya use the phone's voice only if it has one; there is no free voice model for them that we could use.
- **Speech input** depends on the browser. Chrome often has no Afaan Oromoo or Tigrinya recognition; buttons and typing always work.
- **Real SMS and a real USSD short code** need a mobile network partner (Ethio Telecom or Safaricom Ethiopia). This is part of the pilot.
- Services marked "Not yet confirmed" still need a phone call to check numbers and hours.
- The 7711 inbox is a **demo**: no service has agreed to use it yet. The pilot plan is to start with one one-stop centre and EWLA.

## Licences

Code: MIT ([LICENSE](LICENSE)). Fonts: SIL Open Font License. Amharic voice clips: made with OmniVoice Amharic (Apache-2.0). Details and caveats: [NOTICE.md](NOTICE.md).

## Team Demtse

- **Newal Elias**, team lead, full stack and pitch
- **Megdelawit Abrham**, AI and voice
- **Axumawit Hailay**, design (screens, disguise, deck)

BRUH-Enat Women's Tech Innovation Hackathon 2026, Track 01.
