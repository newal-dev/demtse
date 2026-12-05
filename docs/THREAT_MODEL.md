# Threat model

**Main danger:** an abuser or family member who checks her phone, or a phone the family shares. Second: someone who gets into our server. Third: someone who forces her to show what she did.

| What could expose her | What Demtse does | Checked by |
|---|---|---|
| The site's name or icon on her phone | Title, icon, app name and first screen are a recipe site ("የቤት ምግብ አሰራር · Home Recipes") | `tests/e2e.test.js`: first screen contains no help words |
| Browser history | During the whole flow the address never changes, so history keeps one recipe entry. Quick exit uses `location.replace`, so Back does not return. The welcome screen suggests a private tab | e2e: `history.length` unchanged, URL stays `/` |
| Data saved on the phone | No cookies, localStorage, sessionStorage or IndexedDB. Everything is in page memory and gone when the page closes | e2e: storage checked empty after sending |
| The offline cache | The service worker caches only the public site, code, fonts and clips; never API answers or anything she typed. Quick exit clears it (`Clear-Site-Data: "cache", "storage"`) | `public/sw.js`, API test for `/exit` |
| Someone walks in | **Close** button on every screen and the **Esc** key | e2e: Esc test |
| Sudden sound | Never speaks unless she presses Read aloud | `voice.js` (no autoplay) |
| Notifications or SMS | No notifications. No SMS is sent by the prototype. The service is told to say they are calling about a recipe | inbox shows this beside each number |
| A call at the wrong time | She chooses morning or afternoon, or no call at all | consent screen |
| Our server is hacked | Requests are encrypted on her phone with the service's public key. The database holds only sealed boxes, keyed hashes and times | API test: database dump has no phone number, region or code |
| The service's private key | Stored only wrapped with a passphrase (PBKDF2-SHA-256, 600,000 rounds); unwrapped in the caseworker's browser; never sent | envelope tests |
| Someone forces her to show the receipt | An optional 4-digit secret number. A wrong code and a wrong number look the same ("Recipe not found") | API test |
| Guessing receipt codes | 8-digit codes (100 million options), keyed hashes, 20 tries per 15 minutes per address | API test (429) |
| Server logs | No request logging; IP addresses are never stored. Rate limiting uses a keyed hash whose key lives only in memory | `server/app.js` |
| Records forgotten on the server | Deleted after 30 days, every hour; she can delete at once | API test (sweep) |
| Cross-site attacks on the inbox | HttpOnly, SameSite=Strict session cookie; strict Content-Security-Policy (no inline scripts); `frame-ancestors 'none'` | API test (headers) |
| Her voice | Speech recognition is done by the browser's service (Chrome sends audio to its provider). We say so before listening, never record, and typing always works | `voiceNotice` text |

## What we can't protect against

- A phone with spyware or screen recording installed.
- Someone watching her screen while she uses it.
- A browser that keeps history even for a page whose address doesn't change (rare). The private-tab tip covers this.
- A USSD request: the mobile network sees that the number dialled our short code. The menu looks like a recipe service, and the request is sealed the moment it reaches our server.
