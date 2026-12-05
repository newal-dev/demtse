// Demo partner + the 10 synthetic reports from Appendix O of the playbook.
// All made up: no real people. Turn off with SEED_DEMO=false.
import { randomBytes } from 'node:crypto';
import { generatePartnerKeys, wrapPrivateKey, seal } from '../public/js/envelope.js';
import { hashPassword, RETENTION_MS } from './app.js';
import { createHmac } from 'node:crypto';
import { getSetting } from './db.js';

export const DEMO = {
  partnerId: 'ewla-demo',
  directoryId: 'ewla-7711',
  name: 'EWLA 7711 (demo inbox)',
  password: process.env.DEMO_PASSWORD || 'demtse-demo-2026',
  passphrase: process.env.DEMO_PASSPHRASE || 'safe-voice-demo',
};

// Appendix O. Codes are the four digits from the playbook + "2026", so a judge
// can look one up: for example 4827 2026.
const REPORTS = [
  ['4827', 'am', ['legal', 'safe'], 'addis', 'morning', 1],
  ['3915', 'om', ['talk'], 'oromia', null, 2],
  ['7702', 'am', ['medical'], 'amhara', 'afternoon', 3, true],
  ['1268', 'ti', ['legal'], 'tigray', 'morning', 4],
  ['5540', 'am', ['safe'], 'amhara', 'afternoon', 5],
  ['6631', 'en', ['legal'], 'addis', 'afternoon', 6],
  ['2089', 'am', ['medical', 'legal'], 'addis', null, 7],
  ['8174', 'om', ['safe'], 'oromia', 'morning', 8],
  ['9356', 'am', ['talk'], 'sidama', 'afternoon', 9],
  ['4410', 'am', ['medical'], 'amhara', 'morning', 10],
];
const AREA_NOTE = { 1: 'Kolfe', 2: 'Adama', 3: 'Dessie', 4: 'Mekelle', 5: 'Bahir Dar', 6: 'Bole', 7: 'Yeka', 8: 'Jimma', 9: 'Hawassa', 10: 'Gondar' };

export async function seedDemo(db, { now = Date.now(), rounds } = {}) {
  if (db.prepare('SELECT COUNT(*) AS n FROM partners').get().n > 0) return false;
  const { publicJwk, privateJwk } = await generatePartnerKeys();
  const wrapped = await wrapPrivateKey(privateJwk, DEMO.passphrase, rounds);
  db.prepare(`INSERT INTO partners (id, directory_id, name, public_jwk, wrapped_private_key, password_hash, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).run(DEMO.partnerId, DEMO.directoryId, DEMO.name, JSON.stringify(publicJwk),
    JSON.stringify(wrapped), hashPassword(DEMO.password), now);

  const pepper = process.env.RECEIPT_PEPPER || getSetting(db, 'receipt_pepper');
  for (const [four, lang, needs, region, when, i, danger] of REPORTS) {
    const created = now - i * 5 * 60 * 60 * 1000;
    const payload = {
      v: 1, channel: 'web', lang, needs, region, danger: Boolean(danger),
      areaNote: AREA_NOTE[i],
      callback: when ? { when, phone: `0900 000 0${String(i).padStart(2, '0')}` } : null,
      createdAt: new Date(created).toISOString(), synthetic: true,
    };
    const code = `${four}2026`;
    db.prepare(`INSERT INTO reports (id, partner_id, envelope, receipt_hmac, pin_hmac, status, channel, created_at, updated_at, expires_at)
      VALUES (?, ?, ?, ?, NULL, ?, 'web', ?, ?, ?)`).run(
      randomBytes(12).toString('base64url'), DEMO.partnerId, JSON.stringify(await seal(payload, publicJwk)),
      createHmac('sha256', pepper).update(`receipt:${code}`).digest('base64url'),
      i <= 3 ? 'sent' : i <= 6 ? 'seen' : 'contacted', created, created, created + RETENTION_MS);
  }
  return true;
}
