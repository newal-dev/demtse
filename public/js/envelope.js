// Demtse envelope encryption. The same file runs in the browser and in Node 20+.
//
// A report is locked on the phone with the partner service's PUBLIC key, so our
// server only ever stores a sealed box it cannot open. Only the service, holding
// the PRIVATE key, can read it.
//
//   ECDH P-256 (fresh key pair per report) -> HKDF-SHA-256 -> AES-256-GCM
//
// The service's private key is itself kept "wrapped" (encrypted) with a key
// derived from a passphrase (PBKDF2-SHA-256, 600,000 rounds). The passphrase is
// typed in the caseworker's browser and never sent to the server.

const subtle = globalThis.crypto.subtle;
const enc = new TextEncoder();
const dec = new TextDecoder();

export const ALG = 'ECDH-P256+HKDF-SHA256+AES-256-GCM';
const INFO = enc.encode('demtse-report-v1');
const ECDH = { name: 'ECDH', namedCurve: 'P-256' };
export const PBKDF2_ROUNDS = 600000;

export function toB64(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = '';
  for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
  return btoa(s);
}
export function fromB64(b64) {
  const s = atob(b64);
  const u8 = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i);
  return u8;
}
export function randomBytes(n) {
  return globalThis.crypto.getRandomValues(new Uint8Array(n));
}

/** Make a key pair for a partner service. Returns JWKs. */
export async function generatePartnerKeys() {
  const kp = await subtle.generateKey(ECDH, true, ['deriveBits']);
  return {
    publicJwk: await subtle.exportKey('jwk', kp.publicKey),
    privateJwk: await subtle.exportKey('jwk', kp.privateKey),
  };
}

async function aesKeyFrom(sharedBits, salt) {
  const hk = await subtle.importKey('raw', sharedBits, 'HKDF', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: INFO }, hk,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/** Lock any JSON-able value for the holder of publicJwk. */
export async function seal(payload, publicJwk) {
  const recipient = await subtle.importKey('jwk', publicJwk, ECDH, false, []);
  const eph = await subtle.generateKey(ECDH, true, ['deriveBits']);
  const bits = await subtle.deriveBits({ name: 'ECDH', public: recipient }, eph.privateKey, 256);
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await aesKeyFrom(bits, salt);
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(payload)));
  const epk = await subtle.exportKey('jwk', eph.publicKey);
  return { v: 1, alg: ALG, epk: { kty: epk.kty, crv: epk.crv, x: epk.x, y: epk.y }, salt: toB64(salt), iv: toB64(iv), ct: toB64(ct) };
}

/** Open an envelope with the partner's private key (CryptoKey or JWK). */
export async function open(envelope, privateKey) {
  if (!envelope || envelope.v !== 1 || envelope.alg !== ALG) throw new Error('Unknown envelope format');
  const priv = privateKey instanceof CryptoKey ? privateKey
    : await subtle.importKey('jwk', privateKey, ECDH, false, ['deriveBits']);
  const epk = await subtle.importKey('jwk', { ...envelope.epk, ext: true }, ECDH, false, []);
  const bits = await subtle.deriveBits({ name: 'ECDH', public: epk }, priv, 256);
  const key = await aesKeyFrom(bits, fromB64(envelope.salt));
  const pt = await subtle.decrypt({ name: 'AES-GCM', iv: fromB64(envelope.iv) }, key, fromB64(envelope.ct));
  return JSON.parse(dec.decode(pt));
}

async function passKey(passphrase, salt, rounds) {
  const base = await subtle.importKey('raw', enc.encode(passphrase.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, base,
    { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/** Wrap a private JWK with a passphrase. The result is safe to store on the server. */
export async function wrapPrivateKey(privateJwk, passphrase, rounds = PBKDF2_ROUNDS) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = await passKey(passphrase, salt, rounds);
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(privateJwk)));
  return { v: 1, kdf: 'PBKDF2-SHA256', rounds, salt: toB64(salt), iv: toB64(iv), ct: toB64(ct) };
}

/** Unwrap in the caseworker's browser. Throws on a wrong passphrase. */
export async function unwrapPrivateKey(wrapped, passphrase) {
  const key = await passKey(passphrase, fromB64(wrapped.salt), wrapped.rounds);
  const pt = await subtle.decrypt({ name: 'AES-GCM', iv: fromB64(wrapped.iv) }, key, fromB64(wrapped.ct));
  const jwk = JSON.parse(dec.decode(pt));
  return subtle.importKey('jwk', jwk, ECDH, false, ['deriveBits']);
}

/** An 8-digit receipt code, shown as "4827 1150". Uniform, no modulo bias. */
export function newReceiptCode() {
  let out = '';
  while (out.length < 8) {
    const b = randomBytes(1)[0];
    if (b < 250) out += String(b % 10);
  }
  return out;
}
export function formatCode(code) {
  const d = String(code).replace(/\D/g, '');
  return d.length === 8 ? `${d.slice(0, 4)} ${d.slice(4)}` : d;
}
export function normaliseCode(input) {
  return String(input || '').replace(/[^0-9]/g, '').slice(0, 8);
}
