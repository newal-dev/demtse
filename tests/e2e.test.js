// End-to-end: a real Chromium walks her whole journey, then the service's.
// Also runs axe-core accessibility checks (WCAG 2.2 A/AA) on every main screen.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { startServer, DEMO } from './helpers.js';

const require = createRequire(import.meta.url);
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

let ctx; let browser;
before(async () => {
  ctx = await startServer();
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
});
after(async () => { await browser?.close(); await ctx?.close(); });

async function axe(page, label) {
  await page.addScriptTag({ content: AXE });
  const result = await page.evaluate(() => globalThis.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }));
  const bad = result.violations.map((v) => `${v.id}: ${v.nodes.length} (${v.nodes[0]?.target})`);
  assert.deepEqual(bad, [], `axe on ${label}`);
}

async function storageIsEmpty(page) {
  return page.evaluate(async () => ({
    local: localStorage.length, session: sessionStorage.length, cookies: document.cookie,
    idb: indexedDB.databases ? (await indexedDB.databases()).length : 0,
  }));
}

async function newPage() {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, bypassCSP: true });
  return context.newPage();
}

test('the first screen is a plain recipe site with no sign of help', async () => {
  const page = await newPage();
  await page.goto(ctx.base);
  assert.match(await page.title(), /ምግብ አሰራር|Recipes/);
  const text = await page.locator('body').innerText();
  for (const word of ['violence', 'GBV', 'ጥቃት', 'report', 'abuse']) assert.ok(!text.includes(word), `disguise shows "${word}"`);
  assert.equal(await page.locator('#help').isHidden(), true);
  await axe(page, 'recipe page');
  await page.context().close();
});

test('her full journey in Amharic: needs by typing, results, call-back, consent, receipt, lookup, delete', async () => {
  const page = await newPage();
  await page.goto(ctx.base);
  const startLen = await page.evaluate(() => history.length);
  await page.click('#open-tips');
  await page.getByRole('button', { name: 'አማርኛ' }).click();
  assert.match(await page.locator('#screen-title').innerText(), /ብቻሽን አይደለሽም/);
  await axe(page, 'welcome');
  await page.getByRole('button', { name: 'ጀምሪ' }).click();
  await page.getByRole('button', { name: 'አይ', exact: true }).click();

  // She types in her own words; the sorter picks legal help and replies kindly.
  await page.fill('#say', 'ባሌ ይደበድበኛል፣ ጥፋቴ ነው? የሕግ እርዳታ እፈልጋለሁ');
  await page.locator('form.say button').click();
  await page.getByText('ጥፋቱ ያንቺ አይደለም').first().waitFor();
  assert.equal(await page.getByRole('button', { name: /የሕግ እርዳታ/ }).getAttribute('aria-pressed'), 'true');
  await axe(page, 'needs');
  await page.getByRole('button', { name: 'ቀጣይ' }).last().click();

  await page.getByRole('button', { name: 'አዲስ አበባ' }).click();
  await page.getByText('7711').first().waitFor();
  const services = await page.locator('.service h2').allInnerTexts();
  assert.match(services[0], /7711|EWLA/);
  assert.ok(!(await page.locator('body').innerText()).includes('6388'));
  // Legal help brings a plain-language "your rights" card.
  await page.getByText('መብትሽ').waitFor();
  assert.match(await page.locator('.info-card.rights').innerText(), /የወንጀል ሕጉ|ወንጀል ሕጉ/);
  await axe(page, 'results');

  await page.getByRole('button', { name: /እንዲደውሉልኝ/ }).click();
  await page.getByRole('button', { name: 'ጠዋት' }).click();
  await page.fill('#phone', '0911 22 33 44');
  await page.fill('#pin', '2580');
  await page.getByRole('button', { name: 'ቀጣይ' }).click();

  // Consent: the send button is off until she ticks.
  const send = page.getByRole('button', { name: 'እስማማለሁ። ይላክ።' });
  assert.equal(await send.isDisabled(), true);
  await axe(page, 'consent');
  await page.check('#agree');
  await send.click();
  const code = (await page.locator('.code').innerText()).replace(/\s/g, '');
  assert.match(code, /^\d{8}$/);

  // The address bar and history never changed, and nothing was stored on the phone.
  assert.equal(await page.evaluate(() => history.length), startLen);
  assert.equal(new URL(page.url()).pathname, '/');
  assert.deepEqual(await storageIsEmpty(page), { local: 0, session: 0, cookies: '', idb: 0 });

  // The server holds no readable phone number.
  assert.ok(!JSON.stringify(ctx.db.prepare('SELECT * FROM reports').all()).includes('0911223344'));

  // "Finish" is the quick exit: lands on a recipe, and Back does not return.
  await page.getByRole('button', { name: 'ጨርሺ' }).click();
  await page.waitForURL(/\?r=shiro/);
  assert.equal(await page.locator('#help').isHidden(), true);

  // Later: look the code up from the recipe page. Without the secret number it shows nothing.
  await page.fill('#code-in', code);
  await page.locator('#code-form button').click();
  await page.getByText('የምግብ አሰራሩ አልተገኘም').waitFor();
  await page.fill('#code-in', code);
  await page.fill('#pin-in', '2580');
  await page.locator('#code-form button').click();
  await page.getByText('ተልኳል').waitFor();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'ሁሉንም አጥፊ' }).click();
  await page.getByText('ተሰርዟል').waitFor();
  await page.context().close();
});

test('danger: "Yes" shows 991 and 7711 at once; typed danger words do the same', async () => {
  const page = await newPage();
  await page.goto(ctx.base);
  await page.click('#open-tips');
  await page.getByRole('button', { name: 'English' }).click();
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByRole('button', { name: 'Yes' }).click();
  assert.equal(await page.locator('a[href="tel:991"]').count(), 1);
  assert.equal(await page.locator('a[href="tel:7711"]').count(), 1);
  await axe(page, 'danger');
  await page.getByRole('button', { name: /safe for now/ }).click();
  // Said she was in danger: the results include a safety plan (shown, never saved).
  await page.getByRole('button', { name: /Someone to talk to/ }).click();
  await page.getByRole('button', { name: 'Next' }).last().click();
  await page.getByRole('button', { name: 'Addis Ababa' }).click();
  await page.locator('.info-card.plan summary').click();
  assert.match(await page.locator('.info-card.plan').innerText(), /code word/);
  await page.getByRole('button', { name: /Back/ }).click();
  await page.getByRole('button', { name: /Back/ }).click();
  await page.fill('#say', 'He is outside the door now');
  await page.locator('form.say button').click();
  await page.locator('.reply.urgent').first().waitFor();
  assert.ok(await page.locator('a[href="tel:991"]').count() >= 1);
  await page.context().close();
});

test('quick exit with the Esc key from any screen', async () => {
  const page = await newPage();
  await page.goto(ctx.base);
  await page.click('#open-tips');
  await page.getByRole('button', { name: 'Afaan Oromoo' }).click();
  await page.keyboard.press('Escape');
  await page.waitForURL(/\?r=shiro/);
  assert.equal(await page.locator('#recipes').isVisible(), true);
  await page.context().close();
});

test('the service opens the report in its browser and marks it called', async () => {
  const page = await newPage();
  await page.goto(`${ctx.base}/inbox.html`);
  await axe(page, 'inbox login');
  await page.fill('#password', DEMO.password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.fill('#passphrase', 'wrong');
  await page.getByRole('button', { name: 'Unlock' }).click();
  await page.getByText('Wrong passphrase').waitFor();
  await page.fill('#passphrase', DEMO.passphrase);
  await page.getByRole('button', { name: 'Unlock' }).click();
  await page.locator('.report').first().waitFor();
  await page.getByText('Synthetic demo data').first().waitFor();
  await axe(page, 'inbox list');

  // Danger cases come first; the overview is counted from the unlocked requests.
  assert.match(await page.locator('.report').first().innerText(), /Said she was in danger/);
  assert.match(await page.locator('#overview').innerText(), /What she asked for/);

  // "All" shows every request, including the ones already called.
  await page.getByRole('button', { name: 'All', exact: true }).click();
  assert.ok(await page.locator('.report').count() >= 10);
  await page.getByRole('button', { name: 'To handle' }).click();

  // The phone number stays hidden until a caseworker asks for it; that marks the request opened.
  const fresh = page.locator('.report', { has: page.locator('.pill.st-sent') }).first();
  assert.equal(await fresh.locator('.cb-phone').count(), 0);
  await fresh.getByRole('button', { name: 'Show number' }).click();
  await page.locator('.cb-phone').first().waitFor();
  assert.match(await page.locator('.cb-phone').first().innerText(), /0900 000 0/);
  const before = await page.locator('.report').count();
  await page.getByRole('button', { name: 'Mark as called' }).first().click();
  await page.waitForFunction((n) => document.querySelectorAll('.report').length === n - 1, before);
  await page.getByRole('button', { name: 'Called', exact: true }).click();
  assert.ok(await page.locator('.report').count() >= 1);
  await page.context().close();
});

test('USSD simulator: recipe menu, then help in English', async () => {
  const page = await newPage();
  await page.goto(`${ctx.base}/ussd.html`);
  await page.getByRole('button', { name: 'Dial *7711#' }).click();
  await page.getByText('ምክሮች').waitFor();
  for (const k of ['9', '2', '2', '3', '1', '1', '2']) {
    await page.fill('#reply', k);
    await page.getByRole('button', { name: 'Send' }).click();
  }
  await page.getByText(/Your code: \d{4} \d{4}/).waitFor();
  await axe(page, 'ussd');
  await page.context().close();
});

test('"Somewhere else" lets her type her town; it is shown before sending and stored only locked', async () => {
  const page = await newPage();
  await page.goto(ctx.base);
  await page.click('#open-tips');
  await page.getByRole('button', { name: 'English' }).click();
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByRole('button', { name: 'No' }).click();
  await page.getByRole('button', { name: /Legal help/ }).click();
  await page.getByRole('button', { name: 'Next' }).last().click();
  assert.equal(await page.locator('#area').count(), 0);
  await page.getByRole('button', { name: 'Somewhere else' }).click();
  assert.equal(await page.getByRole('button', { name: 'Somewhere else' }).getAttribute('aria-pressed'), 'true');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'area');
  await axe(page, 'region-other');
  // The box is wide enough to use, and Ethiopic letters land in order.
  assert.ok(await page.evaluate(() => document.getElementById('area').getBoundingClientRect().width) > 150);
  await page.keyboard.type('ድሬዳዋ', { delay: 20 });
  assert.equal(await page.inputValue('#area'), 'ድሬዳዋ');
  await page.fill('#area', 'Dire Dawa');
  await page.locator('form.area button').click();
  await page.locator('.service').first().waitFor();
  // Back keeps what she typed.
  await page.getByRole('button', { name: /Back/ }).click();
  assert.equal(await page.inputValue('#area'), 'Dire Dawa');
  await page.locator('form.area button').click();
  await page.getByRole('button', { name: 'Yes, ask them to call me' }).click();
  await page.getByRole('button', { name: 'Morning' }).click();
  await page.fill('#phone', '0911 55 66 77');
  await page.getByRole('button', { name: 'Next' }).click();
  assert.match(await page.locator('.shared').innerText(), /Region: Somewhere else \(Dire Dawa\)/);
  await page.check('#agree');
  await page.getByRole('button', { name: 'I agree. Send it.' }).click();
  await page.locator('.code').waitFor();
  assert.ok(!JSON.stringify(ctx.db.prepare('SELECT * FROM reports').all()).includes('Dire Dawa'));
  await page.context().close();
});

test('medical only: she can still ask for a call-back, is told she will be referred, and "No" shows medical numbers', async () => {
  const page = await newPage();
  await page.goto(ctx.base);
  await page.click('#open-tips');
  await page.getByRole('button', { name: 'English' }).click();
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByRole('button', { name: 'No' }).click();
  await page.getByRole('button', { name: /Medical help/ }).click();
  await page.getByRole('button', { name: 'Next' }).last().click();
  await page.getByRole('button', { name: 'Amhara' }).click();
  await page.locator('.service').first().waitFor();
  assert.match(await page.locator('.offer .refer-note').innerText(), /connect you to medical care/);
  // "No, I will call myself": the last screen offers her medical numbers, not the legal line.
  await page.getByRole('button', { name: 'No, I will call myself' }).click();
  assert.equal(await page.locator('a[href="tel:7711"]').count(), 0);
  assert.ok(await page.locator('a[href="tel:8844"]').count() >= 1);
  await page.getByRole('button', { name: /Back/ }).click();
  await page.getByRole('button', { name: 'Yes, ask them to call me' }).click();
  await page.getByRole('button', { name: 'Morning' }).click();
  await page.fill('#phone', '0911 77 88 99');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.locator('.refer-note').waitFor();
  await axe(page, 'consent-referral');
  await page.check('#agree');
  await page.getByRole('button', { name: 'I agree. Send it.' }).click();
  assert.match((await page.locator('.code').innerText()).replace(/\s/g, ''), /^\d{8}$/);
  await page.context().close();
});

test('a child case shows child-protection services', async () => {
  const page = await newPage();
  await page.goto(ctx.base);
  await page.click('#open-tips');
  await page.getByRole('button', { name: 'English' }).click();
  await page.getByRole('button', { name: 'Start' }).click();
  await page.getByRole('button', { name: 'No' }).click();
  await page.fill('#say', 'My daughter is 14 and her teacher touched her');
  await page.locator('form.say button').click();
  await page.getByText(/Child and Women Protection Unit/).first().waitFor();
  await page.getByRole('button', { name: 'Next' }).last().click();
  await page.getByRole('button', { name: 'Addis Ababa' }).click();
  await page.locator('.service').first().waitFor();
  const names = await page.locator('.service h2').allInnerTexts();
  assert.ok(names.some((n) => /Child and Women Protection/.test(n)), names.join(' | '));
  assert.ok(names.some((n) => /One-stop centre/.test(n)), names.join(' | '));
  await page.context().close();
});

test('Read aloud appears in Amharic and plays the recorded clip only when pressed', async () => {
  const page = await newPage();
  const clips = [];
  page.on('request', (r) => { if (r.url().includes('/audio/am/') && r.url().endsWith('.mp3')) clips.push(new URL(r.url()).pathname); });
  await page.goto(ctx.base);
  await page.click('#open-tips');
  await page.getByRole('button', { name: 'አማርኛ' }).click();
  const listen = page.getByRole('button', { name: /አንብቢልኝ/ });
  await listen.waitFor();
  assert.deepEqual(clips, [], 'no sound before she asks');
  await listen.click();
  await page.waitForRequest((r) => r.url().endsWith('/audio/am/welcome1.mp3'));
  assert.equal(clips[0], '/audio/am/welcome1.mp3');
  await page.context().close();
});

test('the recipe site works for real: Amharic first, English switch, filters, search, servings, timers', async () => {
  const page = await newPage();
  await page.goto(ctx.base);
  const url = page.url();
  // Opens in Amharic.
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'am');
  await page.getByRole('heading', { name: 'ሁሉም የምግብ አሰራሮች' }).waitFor();
  assert.equal(await page.locator('#cards .recipe').count(), 8);

  // Category filter and search.
  await page.getByRole('button', { name: 'ቁርስ' }).click();
  assert.equal(await page.locator('#cards .recipe').count(), 2);
  await page.getByRole('button', { name: 'ሁሉም', exact: true }).click();
  await page.fill('#recipe-search', 'ምስር');
  assert.equal(await page.locator('#cards .recipe').count(), 1);
  await page.fill('#recipe-search', 'zzzz');
  await page.getByText('ምንም አልተገኘም').waitFor();
  await page.fill('#recipe-search', '');

  // Open a recipe: servings rescale the quantities.
  await page.locator('#misir').getByRole('button', { name: /አሰራሩን እይ/ }).click();
  await page.getByRole('heading', { name: 'ምስር ወጥ' }).waitFor();
  assert.match(await page.locator('.checklist').innerText(), /1½ ኩባያ ቀይ ምስር/);
  await page.getByRole('button', { name: 'ጨምር' }).click();
  await page.getByRole('button', { name: 'ጨምር' }).click();
  await page.getByRole('button', { name: 'ጨምር' }).click();
  await page.getByRole('button', { name: 'ጨምር' }).click();
  assert.match(await page.locator('.checklist').innerText(), /3 ኩባያ ቀይ ምስር/);
  await axe(page, 'recipe view');

  // A cooking timer starts and counts down.
  const timer = page.locator('.timer').first();
  await timer.click();
  await page.waitForFunction(() => /\d:\d\d/.test(document.querySelector('.timer')?.textContent || ''));

  // English switch, then back.
  await page.getByRole('button', { name: 'English' }).click();
  await page.getByRole('heading', { name: 'Misir wot' }).waitFor();
  assert.match(await page.locator('.checklist').innerText(), /3 cups red lentils/);
  await page.getByRole('button', { name: 'አማርኛ' }).click();
  await page.getByRole('button', { name: /ሁሉም የምግብ አሰራሮች/ }).click();
  await page.locator('#cards .recipe').first().waitFor();

  // The address never changed and nothing was stored.
  assert.equal(page.url(), url);
  assert.deepEqual(await storageIsEmpty(page), { local: 0, session: 0, cookies: '', idb: 0 });
  await page.context().close();
});

test('frontline directory: filter by region and need, confirmed only, accessible', async () => {
  const page = await newPage();
  await page.goto(`${ctx.base}/directory.html`);
  await page.locator('.dir-item').first().waitFor();
  const all = await page.locator('.dir-item').count();
  assert.ok(all >= 10);
  await axe(page, 'directory');
  await page.selectOption('#f-region', 'amhara');
  await page.selectOption('#f-need', 'medical');
  const names = await page.locator('.dir-item h2').allInnerTexts();
  assert.ok(names.some((n) => /Dessie/.test(n)), names.join(' | '));
  assert.ok(!names.some((n) => /Addis Ababa/.test(n)), names.join(' | '));
  await page.selectOption('#f-region', 'all');
  await page.selectOption('#f-need', 'all');
  await page.check('#f-confirmed');
  const pills = await page.locator('.dir-item .pill').allInnerTexts();
  assert.ok(pills.length > 0 && pills.every((p) => p === 'Confirmed'));
  assert.ok(!(await page.locator('body').innerText()).includes('6388'));
  await page.context().close();
});

test('inbox summary download has counts only, no personal details', async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await context.newPage();
  await page.goto(`${ctx.base}/inbox.html`);
  await page.fill('#password', DEMO.password);
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.fill('#passphrase', DEMO.passphrase);
  await page.getByRole('button', { name: 'Unlock' }).click();
  await page.locator('.report').first().waitFor();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download summary/ }).click()]);
  const { readFileSync } = await import('node:fs');
  const csv = readFileSync(await download.path(), 'utf8');
  assert.match(csv, /"need","Legal help","\d+"/);
  assert.match(csv, /"total","requests","\d+"/);
  assert.ok(!/0900|\+251|Kolfe|Adama/.test(csv), 'summary must not contain phone numbers or area notes');
  await context.close();
});
