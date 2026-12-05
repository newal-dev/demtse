# Privacy

| Data | Where | Protected how | Kept how long |
|---|---|---|---|
| Her needs, region, language | Page memory on her phone, then sent only if she ticks consent | Encrypted on the phone with the chosen service's public key | Server: 30 days, then deleted |
| What she typed or said | Page memory on her phone only | Never sent to us; never stored | Gone when the page closes |
| Voice recording | Not made by us | The browser's speech service turns it into text (we say so first) | Never stored by us |
| Call-back time and phone number | Inside the encrypted request, only if she asks for a call-back | Encrypted | 30 days |
| Receipt code | Shown to her once | Server keeps only a keyed hash (HMAC-SHA-256) | Until she deletes, max 30 days |
| Secret number (optional) | Typed by her | Server keeps only a keyed hash | Same as the request |
| Name, ID, address | Not collected | — | — |
| IP addresses, request logs | Not kept | Rate limiting uses a keyed hash held only in memory and cleared every 15 minutes | — |
| Service staff passwords | Server | scrypt hash | Until changed |
| Service private key | Server, wrapped | Encrypted with the staff passphrase (PBKDF2, 600,000 rounds); unwrapped only in the staff browser | Until rotated |
| Page text (for the browser's translator) | Not sent | Every page is marked `translate="no"`, so the browser does not offer to send it to an online translator. The site has its own Amharic, Afaan Oromoo, Tigrinya and English | — |

## Her choices

- **Nothing is sent** until she ticks "I agree. Send it." She sees exactly what will be shared first.
- **Delete everything** at once, on the web (receipt screen or the "Recipe code" box) or by USSD.
- **No call** is an option; then nothing is sent at all and she simply sees the services list.

## Demo data

The 10 requests in the demo inbox are **synthetic** (Appendix O of our playbook) and marked "Synthetic demo data". The phone numbers are made up (`0900 000 0xx`). Per the hackathon rules, no real survivor information is collected or processed.
