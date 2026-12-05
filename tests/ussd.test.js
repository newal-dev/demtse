import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, login, DEMO } from './helpers.js';
import { open, unwrapPrivateKey } from '../public/js/envelope.js';

let ctx;
before(async () => { ctx = await startServer(); });
after(async () => { await ctx.close(); });

const dial = async (text, phoneNumber = '+251900000099') => {
  const res = await fetch(`${ctx.base}/ussd`, {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ sessionId: 's1', serviceCode: '*7711#', phoneNumber, text }),
  });
  return res.text();
};

test('first screen looks like a recipe service, in Amharic', async () => {
  const r = await dial('');
  assert.match(r, /^CON /);
  assert.match(r, /የምግብ አሰራር/);
  assert.match(r, /ምክሮች/);
});

test('English menu and the danger answer', async () => {
  assert.match(await dial('9'), /1\. Recipes/);
  assert.match(await dial('9*2*1'), /^END Call 991 \(police\) or 7711/);
});

test('full help flow saves a sealed report the service can open, with the call-back phone', async () => {
  const r = await dial('9*2*2*2*1*1*1');
  const m = r.match(/Your code: (\d{4}) (\d{4})/);
  assert.ok(m, r);
  const code = m[1] + m[2];
  const dump = JSON.stringify(ctx.db.prepare('SELECT * FROM reports').all());
  assert.ok(!dump.includes('+251900000099'), 'phone number must not be readable in the database');

  const cookie = await login(ctx);
  const me = await (await fetch(`${ctx.base}/api/partner/me`, { headers: { cookie } })).json();
  const key = await unwrapPrivateKey(me.wrappedKey, DEMO.passphrase);
  const list = await (await fetch(`${ctx.base}/api/partner/reports`, { headers: { cookie } })).json();
  const ussd = list.find((x) => x.channel === 'ussd');
  const payload = await open(ussd.envelope, key);
  assert.deepEqual(payload.needs, ['legal']);
  assert.equal(payload.region, 'addis');
  assert.deepEqual(payload.callback, { when: 'morning', phone: '+251900000099' });

  // Check, then delete, by USSD.
  assert.match(await dial(`9*2*3*${code}`), /Status: Sent/);
  assert.match(await dial(`9*2*3*${code}*1`), /Deleted/);
  assert.match(await dial(`9*2*3*${code}`), /Recipe not found/);
});

test('"Do not call" keeps no phone number at all', async () => {
  const r = await dial('9*2*2*4*4*1*3');
  assert.match(r, /Your code/);
  const cookie = await login(ctx);
  const me = await (await fetch(`${ctx.base}/api/partner/me`, { headers: { cookie } })).json();
  const key = await unwrapPrivateKey(me.wrappedKey, DEMO.passphrase);
  const list = await (await fetch(`${ctx.base}/api/partner/reports`, { headers: { cookie } })).json();
  const payload = await open(list[0].envelope, key);
  assert.equal(payload.callback, null);
});

test('saying No to sending sends nothing', async () => {
  const before = ctx.db.prepare('SELECT COUNT(*) AS n FROM reports').get().n;
  assert.match(await dial('2*2*1*1*2'), /^END አልተላከም/);
  assert.equal(ctx.db.prepare('SELECT COUNT(*) AS n FROM reports').get().n, before);
});

test('wrong keys end politely', async () => {
  assert.match(await dial('7'), /^END /);
  assert.match(await dial('2*2*9'), /^END /);
});
