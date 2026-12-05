import { openDb } from '../server/db.js';
import { createApp } from '../server/app.js';
import { seedDemo, DEMO } from '../server/seed.js';

/** Start a fresh server on a random port with an in-memory database. */
export async function startServer({ seed = true, now } = {}) {
  const db = openDb(':memory:');
  const clock = { t: Date.now() };
  const app = createApp({ db, now: now || (() => clock.t) });
  if (seed) await seedDemo(db, { now: clock.t, rounds: 1000 });
  const server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (path, body, headers = {}) => fetch(base + path, {
    method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body),
  });
  return { db, base, clock, post, close: () => new Promise((r) => server.close(r)) };
}

export async function login(ctx) {
  const res = await ctx.post('/api/partner/login', { partnerId: DEMO.partnerId, password: DEMO.password });
  return res.headers.get('set-cookie').split(';')[0];
}

export { DEMO };
