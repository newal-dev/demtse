// Service inbox: log in, unlock the private key in this browser, then work through requests.
// Everything shown is computed here from the requests this browser unlocked; nothing is invented.
import { unwrapPrivateKey, open } from './envelope.js';

const $ = (s) => document.querySelector(s);
const NEED = { medical: 'Medical help', legal: 'Legal help', safe: 'A safe place', talk: 'Someone to talk to', child: 'A child is involved' };
const REGION = { addis: 'Addis Ababa', amhara: 'Amhara', oromia: 'Oromia', tigray: 'Tigray', afar: 'Afar', south: 'South Ethiopia', sidama: 'Sidama', other: 'Somewhere else' };
const LANG = { am: 'Amharic', om: 'Afaan Oromoo', ti: 'Tigrinya', en: 'English' };
const WHEN = { morning: 'Morning', afternoon: 'Afternoon' };
const STATUS = { sent: 'New', seen: 'Opened', contacted: 'Called', referred: 'Referred', closed: 'Closed' };
const ICON = {
  medical: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="9" y="3" width="6" height="18" rx="1.5" fill="currentColor"/><rect x="3" y="9" width="18" height="6" rx="1.5" fill="currentColor"/></svg>',
  legal: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v17M6 20h12M5 7h14"/><path d="M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/></svg>',
  safe: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  talk: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  child: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="7" r="3"/><path d="M7 21v-5a5 5 0 0 1 10 0v5"/></svg>',
};

let privateKey = null; // lives only in this tab's memory
let items = [];        // [{ r, p }] request + its unlocked contents
let filter = 'open';
const revealed = new Set(); // requests whose number was shown in this tab (memory only)

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : String(c));
  return e;
}
const api = async (path, opts = {}) => {
  const res = await fetch(path, { credentials: 'same-origin', headers: { 'content-type': 'application/json' }, ...opts });
  if (res.status === 401) { show('login'); throw new Error('login'); }
  return res.json();
};
function show(which) {
  $('#login-panel').hidden = which !== 'login';
  $('#unlock-panel').hidden = which !== 'unlock';
  $('#list-panel').hidden = which !== 'list';
  $('#logout').hidden = which === 'login';
  $('#lock-pill').hidden = which !== 'list';
  const h = { login: '#login-h', unlock: '#unlock-h', list: '#list-h' }[which];
  $(h).setAttribute('tabindex', '-1');
  $(h).focus();
}
const ago = (ms) => {
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
};
const isOpen = ({ r }) => r.status === 'sent' || r.status === 'seen';
const needsOf = ({ p }) => (p?.needs || []);

// Danger first, then new before opened, then newest.
function order(a, b) {
  const da = (a.p?.danger && isOpen(a)) ? 1 : 0;
  const db = (b.p?.danger && isOpen(b)) ? 1 : 0;
  if (da !== db) return db - da;
  const sa = a.r.status === 'sent' ? 1 : 0;
  const sb = b.r.status === 'sent' ? 1 : 0;
  if (sa !== sb) return sb - sa;
  return b.r.createdAt - a.r.createdAt;
}

async function setStatus(id, status) {
  await api(`/api/partner/reports/${id}/status`, { method: 'POST', body: JSON.stringify({ status }) });
  const it = items.find((x) => x.r.id === id);
  if (it) { it.r.status = status; it.r.updatedAt = Date.now(); }
  render();
}

function stat(label, value, cls = '') {
  return el('div', { class: `stat-tile ${cls}` }, el('span', { class: 'stat-n' }, String(value)), el('span', { class: 'stat-l' }, label));
}

function bars(title, counts, labels) {
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...entries.map(([, n]) => n));
  return el('div', { class: 'ov-block' },
    el('h3', {}, title),
    entries.length === 0 ? el('p', { class: 'note' }, 'No requests yet.') : el('ul', { class: 'ov-bars' },
      entries.map(([k, n]) => el('li', {},
        el('span', { class: 'ov-label' }, labels[k] || k),
        el('span', { class: 'ov-track', 'aria-hidden': 'true' }, width(el('i'), (n / max) * 100)),
        el('span', { class: 'ov-n' }, String(n))))));
}

// Set through the CSSOM: the Content-Security-Policy blocks inline style attributes.
function width(node, pct) { node.style.width = `${pct}%`; return node; }

function countBy(list, fn) {
  const out = {};
  for (const it of list) for (const k of [].concat(fn(it))) if (k) out[k] = (out[k] || 0) + 1;
  return out;
}

function render() {
  const unlocked = items.filter((x) => x.p);
  const open = items.filter(isOpen);
  $('#stats').replaceChildren(
    stat('New, not yet opened', items.filter((x) => x.r.status === 'sent').length, 'new'),
    stat('Waiting for a call', open.filter((x) => x.p?.callback).length),
    stat('Said she was in danger', open.filter((x) => x.p?.danger).length, 'urgent'),
    stat('Referred on', items.filter((x) => x.r.status === 'referred').length, 'ok'),
    stat('Called or closed', items.filter((x) => x.r.status === 'contacted' || x.r.status === 'closed').length));

  $('#overview').replaceChildren(
    bars('What she asked for', countBy(unlocked, needsOf), NEED),
    bars('Region', countBy(unlocked, (x) => x.p.region), REGION),
    bars('Language', countBy(unlocked, (x) => x.p.lang), LANG),
    bars('Came by', countBy(unlocked, (x) => x.r.channel), { web: 'Web', ussd: 'USSD (basic phone)' }),
    bars('Where each request stands', countBy(items, (x) => x.r.status), STATUS));

  const shown = items.filter((x) => (filter === 'all' ? true : filter === 'open' ? isOpen(x) : x.r.status === filter)).sort(order);
  $('#reports').replaceChildren(...shown.map(card));
  $('#empty').hidden = shown.length > 0;
  $('#list-note').textContent = `${items.length} request${items.length === 1 ? '' : 's'} · ${unlocked.length} unlocked in this browser · each is deleted 30 days after it arrives`;
  for (const b of document.querySelectorAll('[data-filter]')) b.setAttribute('aria-pressed', String(b.dataset.filter === filter));
}

function card(it) {
  const { r, p } = it;
  if (!p) {
    return el('li', { class: 'report' }, el('p', {}, el('strong', {}, 'This request could not be unlocked with this key.')));
  }
  const daysLeft = Math.max(0, Math.ceil((r.expiresAt - Date.now()) / 86400000));
  const phoneBox = el('div', { class: 'callback' });
  const when = p.callback ? `${WHEN[p.callback.when] || p.callback.when} call-back` : '';
  if (p.callback && revealed.has(r.id)) {
    phoneBox.append(
      el('span', { class: 'cb-when' }, when),
      el('a', { class: 'cb-phone', href: `tel:${p.callback.phone.replace(/\s/g, '')}` }, p.callback.phone),
      el('span', { class: 'cb-hint' }, 'Say you are calling about a recipe.'));
  } else if (p.callback) {
    const reveal = el('button', { type: 'button', class: 'secondary small' }, 'Show number');
    reveal.addEventListener('click', async () => {
      revealed.add(r.id);
      if (r.status === 'sent') await setStatus(r.id, 'seen'); else render();
    });
    phoneBox.append(el('span', { class: 'cb-when' }, when), reveal);
  } else {
    phoneBox.append(el('span', { class: 'cb-when muted' }, 'Do not call. She will call a service herself.'));
  }
  return el('li', { class: `report${p.danger && isOpen(it) ? ' danger' : ''}${!isOpen(it) ? ' done' : ''}` },
    el('div', { class: 'report-top' },
      el('div', { class: 'chips' }, needsOf(it).map((n) => el('span', { class: 'chip' }, el('span', { class: 'chip-ico', html: ICON[n] || '' }), NEED[n] || n))),
      el('div', { class: 'pills' },
        p.danger ? el('span', { class: 'pill urgent' }, 'Said she was in danger') : '',
        el('span', { class: `pill st-${r.status}` }, STATUS[r.status]))),
    phoneBox,
    el('p', { class: 'report-meta' },
      [`${REGION[p.region] || p.region}${p.areaNote ? ` (${p.areaNote})` : ''}`, LANG[p.lang] || p.lang,
        r.channel === 'ussd' ? 'USSD' : 'Web', `Received ${ago(r.createdAt)}`, `Deleted in ${daysLeft} days`].join(' · '),
      p.synthetic ? el('span', { class: 'pill' }, 'Synthetic demo data') : ''),
    el('div', { class: 'actions' },
      isOpen(it) ? el('button', { type: 'button', onclick: () => setStatus(r.id, 'contacted') }, 'Mark as called') : '',
      r.status !== 'referred' && r.status !== 'closed' ? el('button', { type: 'button', onclick: () => setStatus(r.id, 'referred') }, 'Referred to another service') : '',
      r.status !== 'closed' ? el('button', { type: 'button', onclick: () => setStatus(r.id, 'closed') }, 'Close') : '',
      !isOpen(it) ? el('button', { type: 'button', onclick: () => setStatus(r.id, 'seen') }, 'Reopen') : ''));
}

async function loadReports() {
  const list = await api('/api/partner/reports');
  items = [];
  for (const r of list) {
    let p = null;
    try { p = await open(r.envelope, privateKey); } catch { p = null; }
    items.push({ r, p });
  }
  render();
}

// An anonymous summary for reporting: counts only, built here from the unlocked requests.
function summaryCsv() {
  const unlocked = items.filter((x) => x.p);
  const rows = [['section', 'item', 'count']];
  const add = (section, counts, labels) => {
    for (const [k, n] of Object.entries(counts).sort((a, b) => b[1] - a[1])) rows.push([section, labels[k] || k, n]);
  };
  rows.push(['total', 'requests', items.length]);
  add('need', countBy(unlocked, needsOf), NEED);
  add('region', countBy(unlocked, (x) => x.p.region), REGION);
  add('language', countBy(unlocked, (x) => x.p.lang), LANG);
  add('came by', countBy(unlocked, (x) => x.r.channel), { web: 'Web', ussd: 'USSD' });
  add('status', countBy(items, (x) => x.r.status), STATUS);
  rows.push(['flag', 'said she was in danger', unlocked.filter((x) => x.p.danger).length]);
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  return rows.map((r) => r.map(esc).join(',')).join('\r\n');
}
function downloadSummary() {
  const blob = new Blob([summaryCsv()], { type: 'text/csv;charset=utf-8' });
  const a = el('a', { href: URL.createObjectURL(blob), download: `demtse-summary-${new Date().toISOString().slice(0, 10)}.csv` });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
document.getElementById('export').addEventListener('click', downloadSummary);

for (const b of document.querySelectorAll('[data-filter]')) {
  b.addEventListener('click', () => { filter = b.dataset.filter; render(); });
}

$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#login-err').textContent = '';
  const res = await fetch('/api/partner/login', { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ partnerId: $('#partner').value.trim(), password: $('#password').value }) });
  $('#password').value = '';
  if (!res.ok) { $('#login-err').textContent = (await res.json().catch(() => ({}))).error || 'Could not log in'; return; }
  show('unlock');
});

$('#unlock-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#unlock-err').textContent = 'Unlocking…';
  try {
    const me = await api('/api/partner/me');
    privateKey = await unwrapPrivateKey(me.wrappedKey, $('#passphrase').value);
    $('#passphrase').value = '';
    $('#unlock-err').textContent = '';
    $('#service-name').textContent = me.name;
    show('list');
    await loadReports();
  } catch (err) {
    if (err.message !== 'login') $('#unlock-err').textContent = 'Wrong passphrase.';
  }
});

$('#logout').addEventListener('click', async () => {
  privateKey = null;
  items = [];
  revealed.clear();
  await fetch('/api/partner/logout', { method: 'POST' });
  $('#reports').replaceChildren();
  $('#service-name').textContent = 'Service inbox';
  show('login');
});

// Already logged in from earlier in this tab?
fetch('/api/partner/me', { credentials: 'same-origin' }).then((r) => { if (r.ok) show('unlock'); });
