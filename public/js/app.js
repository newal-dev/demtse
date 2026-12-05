// Demtse: the help flow hidden behind "Tips" on a recipe site.
//
// Safety rules this file keeps (Appendix F of the playbook):
//  - Nothing is written to the phone: no cookies, localStorage, sessionStorage,
//    IndexedDB, and no change to the address bar or history.
//  - Quick exit on every screen (button or Esc) jumps to /exit, which wipes this
//    site's storage and lands on a recipe; location.replace means Back won't return.
//  - Nothing is sent until she ticks consent, and it is locked on the phone first.
//  - The phone never makes a sound unless she presses "Read aloud".

import { T, t, LANGS } from './i18n.js';
import { sortNeeds, matchServices } from './needs.js';
import { seal, formatCode, normaliseCode } from './envelope.js';
import { speak, stop, canSpeak, listen, canListen } from './voice.js';

const NEEDS = ['medical', 'legal', 'safe', 'talk'];

// Picture icons for the needs buttons, for women who read little. Static markup only.
const ICONS = {
  medical: '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><rect x="9" y="3" width="6" height="18" rx="1.5" fill="currentColor"/><rect x="3" y="9" width="18" height="6" rx="1.5" fill="currentColor"/></svg>',
  legal: '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v17M6 20h12M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/></svg>',
  safe: '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  talk: '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
};
const STEPS = ['welcome1', 'dangerQ', 'needsQ', 'regionQ', 'resultTitle', 'callbackQ', 'willShare'];
const REGIONS = ['addis', 'amhara', 'oromia', 'tigray', 'afar', 'south', 'sidama', 'other'];

// Everything lives in memory only, and is gone when the page closes.
const state = {
  lang: 'am',
  needs: new Set(),
  flags: {},
  replies: [],
  region: null,
  areaNote: '', // typed town or area, only when she picks "Somewhere else"
  callback: null, // { when, phone }
  pin: '',
  services: null,
  partners: null,
  code: null,
  pendingSend: null,
  referral: false, // her request goes to a service that will refer her on (e.g. medical only)
  lastList: null,
};

const $ = (sel, root = document) => root.querySelector(sel);
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : String(c));
  return el;
}
const tr = (key, vars) => t(key, state.lang, vars);

// ---------- quick exit ----------
export function quickExit() {
  stop();
  window.location.replace('/exit');
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('#help').hidden) { e.preventDefault(); quickExit(); }
});

// ---------- data ----------
async function loadData() {
  if (!state.services) {
    const res = await fetch('/data/services.json');
    state.services = (await res.json()).services;
  }
  if (!state.partners) {
    try { state.partners = await (await fetch('/api/partners')).json(); } catch { state.partners = []; }
  }
}

// ---------- screens ----------
function screen(titleKey, body, { listenKeys = [], backTo = null } = {}) {
  stop();
  const main = $('#screen');
  main.replaceChildren();
  main.lang = state.lang;
  const title = h('h1', { id: 'screen-title', tabindex: '-1' }, tr(titleKey));
  const stepIndex = STEPS.indexOf(titleKey);
  const step = stepIndex >= 0 && !(titleKey === 'resultTitle' && !listenKeys.includes('callbackOffer'))
    ? h('div', { class: 'steps-bar' },
      h('span', { class: 'step-text' }, tr('step', { n: String(stepIndex + 1), t: String(STEPS.length) })),
      h('span', { class: 'dots', 'aria-hidden': 'true' }, STEPS.map((_, i) => h('i', { class: i <= stepIndex ? 'on' : '' }))))
    : null;
  const tools = h('div', { class: 'tools' });
  if (backTo) tools.append(h('button', { type: 'button', class: 'ghost', onclick: backTo }, '‹ ', tr('back')));
  if (listenKeys.length) {
    const btn = h('button', { type: 'button', class: 'ghost listen', hidden: true }, '🔊 ', tr('listen'));
    btn.addEventListener('click', () => speak([titleKey, ...listenKeys], state.lang));
    canSpeak(state.lang).then((ok) => { btn.hidden = !ok; });
    tools.append(btn);
  }
  main.append(...(step ? [step] : []), title, tools, ...[].concat(body));
  $('[data-t="close"]').textContent = tr('close');
  document.documentElement.lang = state.lang;
  title.focus();
}

function choice(label, onclick, extra = {}) {
  return h('button', { type: 'button', class: 'choice', onclick, ...extra }, label);
}

function showLang() {
  const main = $('#screen');
  stop();
  main.replaceChildren(
    h('h1', { id: 'screen-title', tabindex: '-1' }, 'ቋንቋ · Afaan · ቋንቋ · Language'),
    h('div', { class: 'grid' }, LANGS.map((l) => choice(l.name, () => { state.lang = l.code; showWelcome(); }, { lang: l.code }))),
  );
  $('[data-t="close"]').textContent = 'ዝጋ · Close';
  $('#screen-title').focus();
}

function showWelcome() {
  screen('welcome1', [
    h('p', { class: 'big' }, tr('welcome2')),
    h('p', {}, tr('helper')),
    h('p', { class: 'note' }, tr('exitTip')),
    h('p', { class: 'note' }, tr('privateTip')),
    h('button', { type: 'button', class: 'primary', onclick: showDanger }, tr('start')),
  ], { listenKeys: ['welcome2', 'helper', 'exitTip'], backTo: showLang });
}

function showDanger() {
  screen('dangerQ', h('div', { class: 'grid two' },
    choice(tr('yes'), showDangerNow, { class: 'choice urgent' }),
    choice(tr('no'), showNeeds),
  ), { listenKeys: ['yes', 'no'], backTo: showWelcome });
}

function showDangerNow() {
  state.flags.danger = true;
  screen('dangerNow', [
    h('div', { class: 'grid' },
      h('a', { class: 'choice urgent', href: 'tel:991' }, tr('callPolice')),
      h('a', { class: 'choice', href: 'tel:7711' }, tr('call7711')),
    ),
    h('button', { type: 'button', class: 'secondary', onclick: showNeeds }, tr('safeForNow')),
  ], { listenKeys: ['safeForNow'], backTo: showDanger });
}

function showNeeds() {
  const toggles = NEEDS.map((n) => {
    const icon = h('span', { class: 'ico' });
    icon.innerHTML = ICONS[n];
    const b = choice([icon, h('span', {}, tr(n))], () => {
      if (state.needs.has(n)) state.needs.delete(n); else state.needs.add(n);
      b.setAttribute('aria-pressed', String(state.needs.has(n)));
      next.disabled = state.needs.size === 0;
    }, { 'aria-pressed': String(state.needs.has(n)) });
    return b;
  });
  const replies = h('div', { class: 'replies', role: 'status', 'aria-live': 'polite' });
  const next = h('button', { type: 'button', class: 'primary', onclick: showRegion, disabled: state.needs.size === 0 }, tr('next'));

  function understand(text) {
    const r = sortNeeds(text);
    Object.assign(state.flags, r.flags);
    state.replies = r.replies;
    if (r.route === 'danger') {
      // Danger and self-harm go straight to emergency contacts.
      replies.replaceChildren(...r.replies.map((k) => h('p', { class: 'reply urgent' }, tr(k))));
      replies.append(h('div', { class: 'grid' },
        h('a', { class: 'choice urgent', href: 'tel:991' }, tr('callPolice')),
        h('a', { class: 'choice', href: 'tel:7711' }, tr('call7711'))));
    } else {
      replies.replaceChildren(
        r.understood && r.needs.length ? h('p', {}, tr('understood'), ' ', r.needs.filter((n) => NEEDS.includes(n)).map((n) => tr(n)).join(' · ')) : '',
        ...r.replies.map((k) => h('p', { class: 'reply' }, tr(k))),
      );
    }
    // Includes needs without a button (e.g. "child"), so child-protection services are matched.
    for (const n of r.needs) state.needs.add(n);
    if (r.needs.includes('child')) state.needs.add('talk');
    toggles.forEach((b, i) => b.setAttribute('aria-pressed', String(state.needs.has(NEEDS[i]))));
    next.disabled = state.needs.size === 0;
  }

  const typed = h('input', { id: 'say', type: 'text', autocomplete: 'off', spellcheck: 'false', lang: state.lang });
  const typeForm = h('form', { class: 'say', onsubmit: (e) => { e.preventDefault(); understand(typed.value); typed.value = ''; } },
    h('label', { for: 'say' }, tr('orType')), h('div', { class: 'row' }, typed, h('button', { type: 'submit', class: 'secondary' }, tr('next'))));

  const speakBtn = h('button', { type: 'button', class: 'secondary mic', hidden: !canListen }, '🎙 ', tr('speak'));
  const voiceNote = h('p', { class: 'note', hidden: !canListen }, tr('voiceNotice'));
  speakBtn.addEventListener('click', async () => {
    stop();
    speakBtn.disabled = true;
    speakBtn.textContent = `🎙 ${tr('speakNow')}…`;
    try {
      const lang = LANGS.find((l) => l.code === state.lang).speech;
      const heard = await listen(lang);
      understand(heard);
    } catch (err) {
      replies.replaceChildren(h('p', { class: 'reply' }, tr(/not-allowed|unsupported|language-not-supported|service-not-allowed/.test(err.message) ? 'noVoice' : 'notUnderstood')));
    } finally {
      speakBtn.disabled = false;
      speakBtn.textContent = `🎙 ${tr('speak')}`;
    }
  });

  screen('needsQ', [
    h('p', {}, tr('needsHint')),
    h('div', { class: 'grid two' }, toggles),
    h('div', { class: 'voice' }, speakBtn, voiceNote),
    typeForm,
    replies,
    next,
  ], { listenKeys: ['needsHint', 'medical', 'legal', 'safe', 'talk'], backTo: showDanger });
}

function showRegion() {
  const other = state.region === 'other';
  // "Somewhere else" opens a box for her town or area (optional). It travels inside the locked request.
  const area = h('input', { id: 'area', type: 'text', autocomplete: 'off', spellcheck: 'false', maxlength: '60', lang: state.lang, 'aria-describedby': 'area-hint', value: state.areaNote || null });
  const areaForm = other ? h('form', { class: 'say area', onsubmit: (e) => { e.preventDefault(); state.areaNote = area.value.trim().slice(0, 60); showResults(); } },
    h('label', { for: 'area' }, tr('areaQ')),
    h('p', { class: 'note', id: 'area-hint' }, tr('areaHint')),
    h('div', { class: 'row' }, area, h('button', { type: 'submit', class: 'primary' }, tr('next')))) : null;
  screen('regionQ', [
    h('div', { class: 'grid two' }, REGIONS.map((r) => choice(tr(r), () => {
      state.region = r;
      if (r === 'other') { showRegion(); return; }
      state.areaNote = '';
      showResults();
    }, { 'aria-pressed': String(state.region === r) }))),
    ...(areaForm ? [areaForm] : []),
  ], { listenKeys: other ? [...REGIONS, 'areaQ', 'areaHint'] : REGIONS, backTo: showNeeds });
  if (other) area.focus();
}

function serviceCard(s) {
  const name = s.name[state.lang] || s.name.en;
  const offers = s.offers[state.lang] || s.offers.en;
  return h('li', { class: 'service' },
    h('h2', {}, name),
    h('p', {}, offers),
    h('p', { class: 'badges' },
      s.tollFree ? h('span', { class: 'badge free' }, tr('free')) : '',
      s.walkIn ? h('span', { class: 'badge' }, tr('walkIn')) : '',
      h('span', { class: `badge ${s.status}` }, s.status === 'confirmed' ? `${tr('confirmed')} ✓` : tr('unconfirmed'))),
    s.phone ? h('a', { class: 'call', href: `tel:${s.phone.replace(/\s/g, '')}` }, `${tr('call')} ${s.phone}`) : '');
}

function partnerFor(list) {
  return (state.partners || []).find((p) => list.some((s) => s.id === p.directoryId)) || null;
}

async function showResults() {
  await loadData();
  const needs = [...state.needs];
  const list = matchServices(state.services, {
    needs, region: state.region, danger: Boolean(state.flags.danger), noPolice: Boolean(state.flags.noPolice),
  });
  // A service with an inbox that offers what she asked for; if none does (e.g. medical only), the demo
  // inbox still takes her request, calls her and refers her on. No one is left without a call-back.
  const direct = partnerFor(list);
  const partner = direct || (state.partners || [])[0] || null;
  state.referral = Boolean(partner && !direct);
  state.lastList = list;
  const notes = [];
  if (state.flags.child) notes.push('childNote');
  if (state.flags.onlineAbuse) notes.push('onlineAbuse');
  if (state.flags.noPolice) notes.push('policeOptional');
  // Plain-language legal information and a safety plan, shown only when they fit her needs.
  const rights = state.needs.has('legal')
    ? h('section', { class: 'info-card rights' }, h('h2', {}, tr('rightsTitle')), h('p', {}, tr('rights1')), h('p', {}, tr('rights2')))
    : null;
  const plan = (state.needs.has('safe') || state.flags.danger)
    ? h('details', { class: 'info-card plan' },
      h('summary', {}, tr('planTitle')),
      h('ol', {}, ['plan1', 'plan2', 'plan3', 'plan4'].map((k) => h('li', {}, tr(k)))),
      h('p', { class: 'note' }, tr('planNote')))
    : null;
  screen('resultTitle', [
    ...notes.map((k) => h('p', { class: 'reply' }, tr(k))),
    rights,
    plan,
    h('ul', { class: 'services' }, list.map(serviceCard)),
    partner ? h('section', { class: 'offer' },
      h('h2', {}, tr('callbackOffer')),
      state.referral ? h('p', { class: 'refer-note' }, tr('referNote')) : '',
      h('div', { class: 'grid' },
        choice(tr('callbackYes'), () => showCallback(partner), { class: 'choice primary-ish' }),
        choice(tr('callbackNo'), showFinish))) : h('button', { type: 'button', class: 'primary', onclick: showFinish }, tr('done')),
  ].filter(Boolean), {
    listenKeys: [...notes,
      ...(rights ? ['rightsTitle', 'rights1', 'rights2'] : []),
      ...(plan ? ['planTitle', 'plan1', 'plan2', 'plan3', 'plan4'] : []),
      'callbackOffer', ...(state.referral ? ['referNote'] : [])],
    backTo: showRegion,
  });
}

function showCallback(partner) {
  const phone = h('input', { id: 'phone', type: 'tel', inputmode: 'tel', autocomplete: 'off', maxlength: '20', required: true });
  const pin = h('input', { id: 'pin', type: 'password', inputmode: 'numeric', autocomplete: 'off', maxlength: '4', pattern: '[0-9]{4}' });
  let when = state.callback?.when || null;
  const times = ['morning', 'afternoon'].map((w) => {
    const b = choice(tr(w), () => { when = w; times.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }, { 'aria-pressed': String(when === w) });
    return b;
  });
  const err = h('p', { class: 'error', role: 'alert' });
  const form = h('form', { class: 'stack', onsubmit: (e) => {
    e.preventDefault();
    const digits = phone.value.replace(/[^\d+]/g, '');
    if (!when) { err.textContent = tr('callbackQ'); return; }
    if (digits.replace('+', '').length < 9) { err.textContent = tr('phoneQ'); phone.focus(); return; }
    if (pin.value && !/^\d{4}$/.test(pin.value)) { err.textContent = tr('pinQ'); pin.focus(); return; }
    state.callback = { when, phone: digits };
    state.pin = pin.value;
    showConsent(partner);
  } },
  h('fieldset', {}, h('legend', {}, tr('callbackQ')), h('div', { class: 'grid two' }, times)),
  h('label', { for: 'phone' }, tr('phoneQ')), phone, h('p', { class: 'note' }, tr('phoneHint')),
  h('label', { for: 'pin' }, tr('pinQ')), pin, h('p', { class: 'note' }, tr('pinHint')),
  err,
  h('button', { type: 'submit', class: 'primary' }, tr('next')));
  screen('callbackQ', form, { listenKeys: ['morning', 'afternoon', 'phoneQ', 'phoneHint', 'pinQ', 'pinHint'], backTo: showResults });
}

function showConsent(partner) {
  const name = partner.name;
  const tick = h('input', { type: 'checkbox', id: 'agree' });
  const send = h('button', { type: 'button', class: 'primary', disabled: true }, tr('agree'));
  const status = h('p', { class: 'note', role: 'status', 'aria-live': 'polite' });
  tick.addEventListener('change', () => { send.disabled = !tick.checked; });
  send.addEventListener('click', () => doSend(partner, send, status));
  const shared = [
    `${tr('shareNeeds')}: ${[...state.needs].filter((n) => NEEDS.includes(n)).map((n) => tr(n)).join(', ')}`,
    `${tr('shareRegion')}: ${tr(state.region)}${state.region === 'other' && state.areaNote ? ` (${state.areaNote})` : ''}`,
    `${tr('shareCall')}: ${tr(state.callback.when)}, ${state.callback.phone}`,
  ];
  screen('willShare', [
    h('p', { class: 'big' }, tr('consentQ', { service: name })),
    h('ul', { class: 'shared' }, shared.map((s) => h('li', {}, s))),
    state.referral ? h('p', { class: 'refer-note' }, tr('referNote')) : '',
    h('p', {}, tr('noName')),
    h('p', { class: 'lock-note' }, tr('locked', { service: name })),
    h('div', { class: 'tick' }, tick, h('label', { for: 'agree' }, tr('agree'))),
    send, status,
  ], { listenKeys: ['noName', ...(state.referral ? ['referNote'] : [])], backTo: () => showCallback(partner) });
}

async function doSend(partner, button, status) {
  button.disabled = true;
  status.textContent = tr('sending');
  const payload = {
    v: 1, channel: 'web', lang: state.lang,
    needs: [...state.needs], region: state.region, danger: Boolean(state.flags.danger),
    areaNote: state.region === 'other' && state.areaNote ? state.areaNote : undefined,
    callback: state.callback, createdAt: new Date().toISOString(),
  };
  try {
    const envelope = await seal(payload, partner.publicJwk); // locked here, on the phone
    const body = JSON.stringify({ partnerId: partner.id, envelope, pin: state.pin || undefined });
    const attempt = async () => {
      const res = await fetch('/api/reports', { method: 'POST', headers: { 'content-type': 'application/json' }, body });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    };
    if (!navigator.onLine) {
      status.textContent = tr('offlineQueued');
      // Kept in memory only; if she closes the page it is gone, which is safe.
      state.pendingSend = attempt;
      window.addEventListener('online', async function retry() {
        window.removeEventListener('online', retry);
        try { const r = await state.pendingSend(); state.pendingSend = null; showReceipt(r.code); } catch { status.textContent = tr('sendFailed'); button.disabled = false; }
      });
      return;
    }
    const r = await attempt();
    showReceipt(r.code);
  } catch {
    status.textContent = tr('sendFailed');
    button.disabled = false;
  }
}

function deleteButton(code, pin, onDone) {
  const b = h('button', { type: 'button', class: 'danger-outline' }, tr('deleteAll'));
  b.addEventListener('click', async () => {
    if (!window.confirm(tr('deleteSure'))) return;
    const res = await fetch('/api/receipt/delete', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, pin }) });
    const out = await res.json().catch(() => ({}));
    if (out.deleted) onDone();
  });
  return b;
}

function showReceipt(code) {
  state.code = code;
  // Forget the call-back details in memory now that they are sent.
  const pin = state.pin;
  state.callback = null;
  state.pin = '';
  screen('receiptTitle', [
    h('p', { class: 'code', 'aria-label': code.split('').join(' ') }, formatCode(code)),
    h('p', {}, tr('receiptHow')),
    deleteButton(code, pin, showDeleted),
    h('button', { type: 'button', class: 'primary', onclick: quickExit }, tr('done')),
  ], { listenKeys: ['receiptHow'] });
}

function showDeleted() {
  screen('deleted', h('button', { type: 'button', class: 'primary', onclick: quickExit }, tr('done')), { listenKeys: [] });
}

function showFinish() {
  // Her own matches first (e.g. medical numbers for a medical need); 7711 only if none has a phone.
  const phones = (state.lastList || []).filter((s) => s.phone).slice(0, 3);
  screen('resultTitle', [
    h('p', {}, tr('welcome1')),
    ...(phones.length
      ? phones.map((s) => h('a', { class: 'choice', href: `tel:${s.phone.replace(/\s/g, '')}` }, `${tr('call')} ${s.phone} · ${s.name[state.lang] || s.name.en}`))
      : [h('a', { class: 'choice', href: 'tel:7711' }, tr('call7711'))]),
    h('button', { type: 'button', class: 'primary', onclick: quickExit }, tr('done')),
  ], { listenKeys: ['welcome1'], backTo: showResults });
}

// ---------- "Recipe code" on the recipe page ----------
async function lookUpCode(e) {
  e.preventDefault();
  const code = normaliseCode($('#code-in').value);
  const pin = $('#pin-in').value;
  const msg = $('#code-msg');
  msg.textContent = '';
  let r = { found: false };
  if (code.length === 8) {
    try {
      r = await (await fetch('/api/receipt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code, pin }) })).json();
    } catch { r = { found: false }; }
  }
  $('#code-in').value = '';
  $('#pin-in').value = '';
  if (!r.found) { msg.textContent = 'የምግብ አሰራሩ አልተገኘም።'; return; }
  openHelp();
  screen('codeTitle', [
    h('p', { class: 'big' }, tr(`status_${r.status}`)),
    h('p', { class: 'note' }, `${r.partnerName} · ${new Date(r.createdAt).toLocaleDateString()}`),
    r.suggestNext ? h('p', { class: 'reply' }, tr('noReply48')) : '',
    r.suggestNext ? h('a', { class: 'choice', href: 'tel:7711' }, tr('call7711')) : '',
    deleteButton(code, pin, showDeleted),
    h('button', { type: 'button', class: 'primary', onclick: quickExit }, tr('done')),
  ], { listenKeys: [`status_${r.status}`, ...(r.suggestNext ? ['noReply48'] : [])] });
}

// ---------- open the help flow ----------
function openHelp() {
  $('#recipes').hidden = true;
  $('#help').hidden = false;
  window.scrollTo(0, 0);
}

function init() {
  $('#open-tips').addEventListener('click', () => { openHelp(); showLang(); loadData(); });
  $('#exit-btn').addEventListener('click', quickExit);
  $('#code-form').addEventListener('submit', lookUpCode);
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

// For tests only: which strings exist.
export const _T = T;
