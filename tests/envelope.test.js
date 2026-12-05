import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  generatePartnerKeys, seal, open, wrapPrivateKey, unwrapPrivateKey, newReceiptCode, formatCode, normaliseCode,
} from '../public/js/envelope.js';

test('a sealed report opens only with the right private key', async () => {
  const a = await generatePartnerKeys();
  const b = await generatePartnerKeys();
  const payload = { needs: ['legal'], region: 'addis', callback: { when: 'morning', phone: '0900 000 001' } };
  const env = await seal(payload, a.publicJwk);
  assert.deepEqual(await open(env, a.privateJwk), payload);
  await assert.rejects(() => open(env, b.privateJwk));
});

test('the envelope holds no readable words', async () => {
  const { publicJwk } = await generatePartnerKeys();
  const env = await seal({ secret: 'ጥቃት ደርሶብኛል', region: 'addis' }, publicJwk);
  const text = JSON.stringify(env);
  assert.ok(!text.includes('addis'));
  assert.ok(!text.includes('ጥቃት'));
});

test('two seals of the same report look different (fresh key every time)', async () => {
  const { publicJwk } = await generatePartnerKeys();
  const x = await seal({ a: 1 }, publicJwk);
  const y = await seal({ a: 1 }, publicJwk);
  assert.notEqual(x.ct, y.ct);
  assert.notEqual(x.epk.x, y.epk.x);
});

test('a tampered envelope is refused', async () => {
  const { publicJwk, privateJwk } = await generatePartnerKeys();
  const env = await seal({ a: 1 }, publicJwk);
  const bytes = Buffer.from(env.ct, 'base64');
  bytes[0] ^= 1;
  await assert.rejects(() => open({ ...env, ct: bytes.toString('base64') }, privateJwk));
});

test('the wrapped private key opens only with the passphrase', async () => {
  const { publicJwk, privateJwk } = await generatePartnerKeys();
  const wrapped = await wrapPrivateKey(privateJwk, 'correct horse', 1000);
  assert.ok(!JSON.stringify(wrapped).includes(privateJwk.d));
  const key = await unwrapPrivateKey(wrapped, 'correct horse');
  const env = await seal({ ok: true }, publicJwk);
  assert.deepEqual(await open(env, key), { ok: true });
  await assert.rejects(() => unwrapPrivateKey(wrapped, 'wrong horse'));
});

test('receipt codes are 8 digits and shown in two groups', () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const c = newReceiptCode();
    assert.match(c, /^\d{8}$/);
    seen.add(c);
  }
  assert.ok(seen.size > 195);
  assert.equal(formatCode('48272026'), '4827 2026');
  assert.equal(normaliseCode(' 4827-2026 '), '48272026');
});
