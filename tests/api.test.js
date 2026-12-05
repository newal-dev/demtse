import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, login, DEMO } from './helpers.js';
import { seal, open, unwrapPrivateKey } from '../public/js/envelope.js';
import { sweep, DAY } from '../server/app.js';

let ctx;
before(async () => { ctx = await startServer(); });
after(async () => { await ctx.close(); });

async function partner() {
  const list = await (await fetch(`${ctx.base}/api/partners`)).json();
  return list[0];
}
async function sendReport(payload = { needs: ['legal'], region: 'addis' }, pin) {
  const p = await partner();
  const envelope = await seal(payload, p.publicJwk);
  return ctx.post('/api/reports', { partnerId: p.id, envelope, pin });
}

test('the public partner list gives a public key and never a private one', async () => {
  const list = await (await fetch(`${ctx.base}/api/partners`)).json();
  assert.equal(list[0].id, DEMO.partnerId);
  assert.ok(list[0].publicJwk.x);
  assert.equal(list[0].publicJwk.d, undefined);
  assert.ok(!JSON.stringify(list).includes('wrapped'));
});

test('a locked report is accepted and returns an 8-digit receipt code', async () => {
  const res = await sendReport();
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.match(body.code, /^\d{8}$/);
  assert.equal(body.partnerName, DEMO.name);
  assert.ok(body.expiresAt > Date.now() + 29 * DAY);
});

test('an unlocked (plain) report is refused', async () => {
  const p = await partner();
  const res = await ctx.post('/api/reports', { partnerId: p.id, envelope: { needs: ['legal'] } });
  assert.equal(res.status, 400);
});

test('the database never holds readable report text or the receipt code', async () => {
  const res = await sendReport({ needs: ['safe'], region: 'addis', callback: { when: 'morning', phone: '0911223344' } });
  const { code } = await res.json();
  const dump = JSON.stringify(ctx.db.prepare('SELECT * FROM reports').all());
  assert.ok(!dump.includes('0911223344'));
  assert.ok(!dump.includes('addis'));
  assert.ok(!dump.includes(code));
});

test('receipt: status lookup, then delete everything', async () => {
  const { code } = await (await sendReport()).json();
  const r1 = await (await ctx.post('/api/receipt', { code })).json();
  assert.equal(r1.found, true);
  assert.equal(r1.status, 'sent');
  assert.equal(r1.suggestNext, false);
  const d = await (await ctx.post('/api/receipt/delete', { code })).json();
  assert.equal(d.deleted, true);
  const r2 = await (await ctx.post('/api/receipt', { code })).json();
  assert.equal(r2.found, false);
});

test('secret number: wrong or missing number looks exactly like a wrong code', async () => {
  const { code } = await (await sendReport(undefined, '2580')).json();
  const wrongPin = await (await ctx.post('/api/receipt', { code, pin: '1111' })).json();
  const noPin = await (await ctx.post('/api/receipt', { code })).json();
  const wrongCode = await (await ctx.post('/api/receipt', { code: '00000000', pin: '2580' })).json();
  assert.deepEqual(wrongPin, { found: false });
  assert.deepEqual(noPin, { found: false });
  assert.deepEqual(wrongCode, { found: false });
  assert.equal((await (await ctx.post('/api/receipt', { code, pin: '2580' })).json()).found, true);
  assert.equal((await (await ctx.post('/api/receipt/delete', { code, pin: '9999' })).json()).deleted, false);
  assert.equal((await (await ctx.post('/api/receipt/delete', { code, pin: '2580' })).json()).deleted, true);
});

test('a bad secret number format is refused', async () => {
  const res = await sendReport(undefined, '12ab');
  assert.equal(res.status, 400);
});

test('after 48 hours with no reply, she is told to also call 7711', async () => {
  const { code } = await (await sendReport()).json();
  ctx.clock.t += 2 * DAY + 1000;
  const r = await (await ctx.post('/api/receipt', { code })).json();
  assert.equal(r.suggestNext, true);
  ctx.clock.t -= 2 * DAY + 1000;
});

test('reports are deleted automatically after 30 days', async () => {
  const before = ctx.db.prepare('SELECT COUNT(*) AS n FROM reports').get().n;
  assert.ok(before > 0);
  const removed = sweep(ctx.db, ctx.clock.t + 31 * DAY);
  assert.equal(removed, before);
  assert.equal(ctx.db.prepare('SELECT COUNT(*) AS n FROM reports').get().n, 0);
});

test('staff: wrong password refused; inbox needs a login', async () => {
  const bad = await ctx.post('/api/partner/login', { partnerId: DEMO.partnerId, password: 'nope' });
  assert.equal(bad.status, 401);
  const anon = await fetch(`${ctx.base}/api/partner/reports`);
  assert.equal(anon.status, 401);
});

test('staff: log in, unlock the key with the passphrase in the browser, read and update a report', async () => {
  await sendReport({ needs: ['medical'], region: 'amhara' });
  const cookie = await login(ctx);
  assert.match(cookie, /^dsess=/);
  const me = await (await fetch(`${ctx.base}/api/partner/me`, { headers: { cookie } })).json();
  const key = await unwrapPrivateKey(me.wrappedKey, DEMO.passphrase);
  const reports = await (await fetch(`${ctx.base}/api/partner/reports`, { headers: { cookie } })).json();
  assert.ok(reports.length >= 1);
  const opened = await open(reports[0].envelope, key);
  assert.deepEqual(opened.needs, ['medical']);
  const upd = await ctx.post(`/api/partner/reports/${reports[0].id}/status`, { status: 'contacted' }, { cookie });
  assert.equal(upd.status, 200);
  const bad = await ctx.post(`/api/partner/reports/${reports[0].id}/status`, { status: 'hacked' }, { cookie });
  assert.equal(bad.status, 400);
  await ctx.post('/api/partner/logout', {}, { cookie });
  assert.equal((await fetch(`${ctx.base}/api/partner/reports`, { headers: { cookie } })).status, 401);
});

test('security headers, no caching of API answers, no server fingerprint', async () => {
  const res = await fetch(`${ctx.base}/api/partners`);
  assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
  assert.match(res.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(res.headers.get('x-powered-by'), null);
  const page = await fetch(`${ctx.base}/`);
  assert.equal(page.headers.get('cache-control'), 'no-store');
});

test('quick exit clears the site data and lands on a recipe', async () => {
  const res = await fetch(`${ctx.base}/exit`, { redirect: 'manual' });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/?r=shiro');
  assert.match(res.headers.get('clear-site-data'), /"storage"/);
  assert.match(res.headers.get('clear-site-data'), /"cache"/);
});

test('the 10 synthetic Appendix O reports can be looked up by code (e.g. 4827 2026)', async () => {
  const fresh = await startServer();
  try {
    const r = await (await fresh.post('/api/receipt', { code: '4827 2026' })).json();
    assert.equal(r.found, true);
    assert.equal(fresh.db.prepare('SELECT COUNT(*) AS n FROM reports').get().n, 10);
  } finally { await fresh.close(); }
});

test('too many receipt guesses are slowed down', async () => {
  const fresh = await startServer({ seed: false });
  try {
    let last;
    for (let i = 0; i < 25; i++) last = await fresh.post('/api/receipt', { code: String(10000000 + i) });
    assert.equal(last.status, 429);
  } finally { await fresh.close(); }
});

test('referral tracking: a service can mark a request referred, and her status shows it', async () => {
  const { code } = await (await sendReport()).json();
  const cookie = await login(ctx);
  const list = await (await fetch(`${ctx.base}/api/partner/reports`, { headers: { cookie } })).json();
  const res = await ctx.post(`/api/partner/reports/${list[0].id}/status`, { status: 'referred' }, { cookie });
  assert.equal(res.status, 200);
  const r = await (await ctx.post('/api/receipt', { code })).json();
  assert.equal(r.status, 'referred');
  assert.equal(r.suggestNext, false);
});

test('an old database without the referred status is upgraded and keeps its rows', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const { openDb } = await import('../server/db.js');
  const { mkdtempSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { tmpdir } = await import('node:os');
  const file = join(mkdtempSync(join(tmpdir(), 'demtse-')), 'old.db');
  const old = new DatabaseSync(file);
  old.exec(`CREATE TABLE partners (id TEXT PRIMARY KEY, directory_id TEXT NOT NULL, name TEXT NOT NULL, public_jwk TEXT NOT NULL, wrapped_private_key TEXT NOT NULL, password_hash TEXT NOT NULL, created_at INTEGER NOT NULL);
    CREATE TABLE reports (id TEXT PRIMARY KEY, partner_id TEXT NOT NULL REFERENCES partners(id), envelope TEXT NOT NULL, receipt_hmac TEXT NOT NULL UNIQUE, pin_hmac TEXT,
      status TEXT NOT NULL DEFAULT 'sent' CHECK (status IN ('sent','seen','contacted','closed')), channel TEXT NOT NULL CHECK (channel IN ('web','ussd')),
      created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, expires_at INTEGER NOT NULL);
    INSERT INTO partners VALUES ('p', 'd', 'P', '{}', '{}', 'x', 1);
    INSERT INTO reports VALUES ('r1', 'p', '{}', 'h1', NULL, 'seen', 'web', 1, 1, 9);`);
  old.close();
  const db = openDb(file);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM reports').get().n, 1);
  db.prepare("UPDATE reports SET status = 'referred' WHERE id = 'r1'").run();
  assert.equal(db.prepare("SELECT status FROM reports WHERE id = 'r1'").get().status, 'referred');
  db.close();
});
