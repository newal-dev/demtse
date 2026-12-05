// Demtse server. Build with createApp({ db }) so tests can use an in-memory database.
import express from 'express';
import { randomBytes, createHmac, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
import { getSetting, setSetting } from './db.js';
import { newReceiptCode, normaliseCode, seal } from '../public/js/envelope.js';
import { createUssd } from './ussd.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const PUBLIC_DIR = join(ROOT, 'public');
export const SERVICES = JSON.parse(readFileSync(join(PUBLIC_DIR, 'data', 'services.json'), 'utf8'));

export const DAY = 24 * 60 * 60 * 1000;
export const RETENTION_MS = 30 * DAY;      // reports are deleted after 30 days
const SESSION_MS = 8 * 60 * 60 * 1000;     // staff sessions last one working day
const MAX_ENVELOPE = 16 * 1024;
const STATUSES = ['sent', 'seen', 'contacted', 'referred', 'closed'];

// ---------- small helpers ----------
export function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = scryptSync(String(password), salt, 32, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString('base64')}$${hash.toString('base64')}`;
}
export function checkPassword(password, stored) {
  const [kind, saltB64, hashB64] = String(stored).split('$');
  if (kind !== 'scrypt') return false;
  const want = Buffer.from(hashB64, 'base64');
  const got = scryptSync(String(password), Buffer.from(saltB64, 'base64'), want.length, { N: 16384, r: 8, p: 1 });
  return timingSafeEqual(want, got);
}
const sha256 = (s) => createHash('sha256').update(s).digest('base64url');

function pepperFor(db) {
  if (process.env.RECEIPT_PEPPER) return process.env.RECEIPT_PEPPER;
  let p = getSetting(db, 'receipt_pepper');
  if (!p) { p = randomBytes(32).toString('base64'); setSetting(db, 'receipt_pepper', p); }
  return p;
}

function validEnvelope(e) {
  return e && typeof e === 'object' && e.v === 1 && typeof e.alg === 'string'
    && e.epk && typeof e.epk.x === 'string' && typeof e.epk.y === 'string'
    && typeof e.salt === 'string' && typeof e.iv === 'string' && typeof e.ct === 'string'
    && JSON.stringify(e).length <= MAX_ENVELOPE;
}

/** A tiny in-memory rate limiter. Keys are keyed hashes of the client address,
 *  made with a key that only lives in memory, so no address is ever kept. */
function rateLimiter({ limit, windowMs }) {
  const key = randomBytes(32);
  const hits = new Map();
  const timer = setInterval(() => hits.clear(), windowMs);
  timer.unref();
  return (req, res, next) => {
    const id = createHmac('sha256', key).update(req.socket.remoteAddress || '').digest('base64url');
    const n = (hits.get(id) || 0) + 1;
    hits.set(id, n);
    if (n > limit) return res.status(429).json({ error: 'Too many tries. Please wait a few minutes.' });
    next();
  };
}

// ---------- the app ----------
export function createApp({ db, now = () => Date.now(), secureCookies = process.env.NODE_ENV === 'production' } = {}) {
  const app = express();
  const pepper = pepperFor(db);
  const receiptHmac = (code) => createHmac('sha256', pepper).update(`receipt:${normaliseCode(code)}`).digest('base64url');
  const pinHmac = (code, pin) => createHmac('sha256', pepper).update(`pin:${normaliseCode(code)}:${String(pin)}`).digest('base64url');

  app.disable('x-powered-by');
  app.set('trust proxy', false);

  // Security headers on every response. No request logging at all: we keep no IP addresses.
  app.use((req, res, next) => {
    res.set({
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Permissions-Policy': 'camera=(), geolocation=(), microphone=(self)',
    });
    if (secureCookies) res.set('Strict-Transport-Security', 'max-age=31536000');
    next();
  });

  app.use('/api', express.json({ limit: '32kb' }));
  app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

  app.get('/healthz', (req, res) => res.json({ ok: true }));

  // ---------- quick exit ----------
  // Wipes this site's storage and caches in the browser, then lands on a recipe.
  app.get('/exit', (req, res) => {
    res.set('Clear-Site-Data', '"cache", "storage"');
    res.set('Cache-Control', 'no-store');
    res.redirect(303, '/?r=shiro');
  });

  // ---------- public data ----------
  app.get('/api/partners', (req, res) => {
    const rows = db.prepare('SELECT id, directory_id, name, public_jwk FROM partners ORDER BY created_at').all();
    res.json(rows.map((r) => ({ id: r.id, directoryId: r.directory_id, name: r.name, publicJwk: JSON.parse(r.public_jwk) })));
  });

  // ---------- reports (from her phone) ----------
  const reportLimiter = rateLimiter({ limit: 10, windowMs: 15 * 60 * 1000 });
  app.post('/api/reports', reportLimiter, (req, res) => {
    const { partnerId, envelope, pin } = req.body || {};
    const partner = db.prepare('SELECT id, name FROM partners WHERE id = ?').get(String(partnerId || ''));
    if (!partner) return res.status(400).json({ error: 'Unknown service' });
    if (!validEnvelope(envelope)) return res.status(400).json({ error: 'The report must be locked before sending' });
    if (pin != null && pin !== '' && !/^\d{4}$/.test(String(pin))) return res.status(400).json({ error: 'The secret number must be 4 digits' });
    const created = saveReport({ partnerId: partner.id, envelope, pin: pin ? String(pin) : null, channel: 'web' });
    res.status(201).json({ code: created.code, expiresAt: created.expiresAt, partnerName: partner.name });
  });

  function saveReport({ partnerId, envelope, pin, channel }) {
    const t = now();
    for (let i = 0; i < 5; i++) {
      const code = newReceiptCode();
      try {
        db.prepare(`INSERT INTO reports (id, partner_id, envelope, receipt_hmac, pin_hmac, status, channel, created_at, updated_at, expires_at)
          VALUES (?, ?, ?, ?, ?, 'sent', ?, ?, ?, ?)`).run(
          randomBytes(12).toString('base64url'), partnerId, JSON.stringify(envelope), receiptHmac(code),
          pin ? pinHmac(code, pin) : null, channel, t, t, t + RETENTION_MS);
        return { code, expiresAt: t + RETENTION_MS };
      } catch (err) {
        if (!String(err.message).includes('UNIQUE')) throw err;
      }
    }
    throw new Error('Could not make a unique receipt code');
  }

  function findByReceipt(code, pin) {
    const c = normaliseCode(code);
    if (c.length !== 8) return null;
    const row = db.prepare(`SELECT r.id, r.status, r.pin_hmac, r.created_at, r.updated_at, r.expires_at, p.name AS partner_name
      FROM reports r JOIN partners p ON p.id = r.partner_id WHERE r.receipt_hmac = ?`).get(receiptHmac(c));
    if (!row) return null;
    if (row.pin_hmac) {
      const want = Buffer.from(row.pin_hmac);
      const got = Buffer.from(pinHmac(c, String(pin || '')));
      if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
    }
    return row;
  }

  // Wrong code or wrong secret number look exactly the same: { found: false }.
  // The phone then shows "recipe not found", so a forced look reveals nothing.
  const receiptLimiter = rateLimiter({ limit: 20, windowMs: 15 * 60 * 1000 });
  app.post('/api/receipt', receiptLimiter, (req, res) => {
    const row = findByReceipt(req.body?.code, req.body?.pin);
    if (!row) return res.json({ found: false });
    const waitedMs = now() - row.created_at;
    res.json({
      found: true, status: row.status, partnerName: row.partner_name,
      createdAt: row.created_at, updatedAt: row.updated_at, expiresAt: row.expires_at,
      suggestNext: row.status === 'sent' && waitedMs > 2 * DAY,
    });
  });

  app.post('/api/receipt/delete', receiptLimiter, (req, res) => {
    const row = findByReceipt(req.body?.code, req.body?.pin);
    if (!row) return res.json({ deleted: false });
    db.prepare('DELETE FROM reports WHERE id = ?').run(row.id);
    res.json({ deleted: true });
  });

  // ---------- service staff ----------
  const cookieName = secureCookies ? '__Host-dsess' : 'dsess';
  function readCookie(req) {
    const m = String(req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(`${cookieName}=`));
    return m ? decodeURIComponent(m.slice(cookieName.length + 1)) : null;
  }
  function requireStaff(req, res, next) {
    const token = readCookie(req);
    if (!token) return res.status(401).json({ error: 'Please log in' });
    const row = db.prepare('SELECT partner_id, expires_at FROM sessions WHERE token_hash = ?').get(sha256(token));
    if (!row || row.expires_at < now()) return res.status(401).json({ error: 'Please log in' });
    req.partnerId = row.partner_id;
    next();
  }
  const loginLimiter = rateLimiter({ limit: 10, windowMs: 15 * 60 * 1000 });
  app.post('/api/partner/login', loginLimiter, (req, res) => {
    const { partnerId, password } = req.body || {};
    const p = db.prepare('SELECT id, name, password_hash FROM partners WHERE id = ?').get(String(partnerId || ''));
    if (!p || !checkPassword(password || '', p.password_hash)) return res.status(401).json({ error: 'Wrong service or password' });
    const token = randomBytes(32).toString('base64url');
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now());
    db.prepare('INSERT INTO sessions (token_hash, partner_id, expires_at) VALUES (?, ?, ?)').run(sha256(token), p.id, now() + SESSION_MS);
    res.set('Set-Cookie', `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_MS / 1000}${secureCookies ? '; Secure' : ''}`);
    res.json({ ok: true, name: p.name });
  });
  app.post('/api/partner/logout', (req, res) => {
    const token = readCookie(req);
    if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
    res.set('Set-Cookie', `${cookieName}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secureCookies ? '; Secure' : ''}`);
    res.json({ ok: true });
  });
  app.get('/api/partner/me', requireStaff, (req, res) => {
    const p = db.prepare('SELECT id, name, directory_id, public_jwk, wrapped_private_key FROM partners WHERE id = ?').get(req.partnerId);
    res.json({ id: p.id, name: p.name, directoryId: p.directory_id, publicJwk: JSON.parse(p.public_jwk), wrappedKey: JSON.parse(p.wrapped_private_key) });
  });
  app.get('/api/partner/reports', requireStaff, (req, res) => {
    const rows = db.prepare(`SELECT id, envelope, status, channel, created_at, updated_at, expires_at FROM reports
      WHERE partner_id = ? ORDER BY created_at DESC, rowid DESC`).all(req.partnerId);
    res.json(rows.map((r) => ({ id: r.id, envelope: JSON.parse(r.envelope), status: r.status, channel: r.channel,
      createdAt: r.created_at, updatedAt: r.updated_at, expiresAt: r.expires_at })));
  });
  app.post('/api/partner/reports/:id/status', requireStaff, (req, res) => {
    const status = String(req.body?.status || '');
    if (!STATUSES.includes(status)) return res.status(400).json({ error: 'Unknown status' });
    const r = db.prepare('UPDATE reports SET status = ?, updated_at = ? WHERE id = ? AND partner_id = ?')
      .run(status, now(), req.params.id, req.partnerId);
    if (r.changes === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true });
  });

  // ---------- USSD (Africa's Talking request format) ----------
  const ussd = createUssd({
    db, now,
    saveReport: async ({ partnerId, payload, channel }) => {
      const p = db.prepare('SELECT public_jwk FROM partners WHERE id = ?').get(partnerId);
      // Sealed the moment it arrives; the readable version is never written down.
      const envelope = await seal(payload, JSON.parse(p.public_jwk));
      return saveReport({ partnerId, envelope, pin: null, channel });
    },
    findByReceipt: (code) => findByReceipt(code, null),
    deleteReport: (id) => db.prepare('DELETE FROM reports WHERE id = ?').run(id),
  });
  app.post('/ussd', express.urlencoded({ extended: false, limit: '4kb' }), async (req, res, next) => {
    try {
      res.set('Content-Type', 'text/plain; charset=utf-8');
      res.set('Cache-Control', 'no-store');
      res.send(await ussd.handle(req.body || {}));
    } catch (err) { next(err); }
  });

  // ---------- static files ----------
  app.use(express.static(PUBLIC_DIR, {
    index: 'index.html',
    setHeaders(res, path) {
      if (path.endsWith('.html') || path.endsWith('sw.js') || path.endsWith('manifest.webmanifest')) res.set('Cache-Control', 'no-store');
      else res.set('Cache-Control', 'no-cache');
    },
  }));

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    // Never echo request bodies or stack traces.
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Too large' });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Bad request' });
    console.error('server error:', err.message);
    res.status(500).json({ error: 'Something went wrong. Nothing was saved.' });
  });

  return app;
}

/** Delete everything past its 30 days, and stale sessions. */
export function sweep(db, now = Date.now()) {
  const reports = db.prepare('DELETE FROM reports WHERE expires_at < ?').run(now).changes;
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
  return reports;
}
