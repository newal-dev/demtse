// The recipe site (the decoy). A real, working recipe site: search, categories,
// a recipe view with servings, an ingredient checklist and cooking timers.
// Amharic first; "English" switches the recipe site's language for this visit only.
// Nothing here is stored on the phone and the address bar never changes.
import { RECIPES, CATEGORIES, formatQty, unitLabel } from './recipes.js';
import { CREDITS } from './photo-credits.js';

const $ = (s, r = document) => r.querySelector(s);
const st = { lang: 'am', cat: 'all', q: '', open: null, serves: 0, checked: new Set(), timers: new Map() };

function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : String(c));
  return e;
}
const L = (o) => o[st.lang] ?? o.am;
const T = {
  minutes: { am: (n) => n >= 60 ? `${Math.floor(n / 60)} ሰዓት${n % 60 ? ` ${n % 60} ደቂቃ` : ''}` : `${n} ደቂቃ`, en: (n) => n >= 60 ? `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ''}` : `${n} min` },
  serves: { am: (n) => `${n} ሰው`, en: (n) => `Serves ${n}` },
  open: { am: 'አሰራሩን እይ', en: 'See the recipe' },
  back: { am: '‹ ሁሉም የምግብ አሰራሮች', en: '‹ All recipes' },
  youNeed: { am: 'የሚያስፈልጉ', en: 'You need' },
  method: { am: 'አሰራር', en: 'Method' },
  tip: { am: 'ምክር', en: 'Tip' },
  people: { am: 'ለስንት ሰው?', en: 'How many people?' },
  fewer: { am: 'ቀንስ', en: 'Fewer' },
  more: { am: 'ጨምር', en: 'More' },
  timer: { am: (n) => `ሰዓት ቆጣሪ ${n} ደቂቃ`, en: (n) => `Timer ${n} min` },
  done: { am: 'ደርሷል ✓', en: 'Done ✓' },
  none: { am: 'ምንም አልተገኘም።', en: 'No recipe found.' },
  today: { am: 'የዛሬው ምርጫ', en: 'Today’s pick' },
  step: { am: 'ደረጃ', en: 'Step' },
};
const t = (k, ...a) => { const v = T[k][st.lang]; return typeof v === 'function' ? v(...a) : v; };
const photo = (id, small) => RECIPES.find((r) => r.id === id)?.art || `/img/food/${id}${small ? '-s' : ''}.jpg`;
// If a photo can't load (e.g. offline before it was cached), show a drawn plate instead of a broken image.
function img(attrs) {
  const e = h('img', attrs);
  e.addEventListener('error', () => { if (!e.src.endsWith('/img/plate.svg')) e.src = '/img/plate.svg'; }, { once: true });
  return e;
}
const credit = (id) => CREDITS.find((c) => c.id === id);
const alt = (r) => credit(r.id) ? `${L(r.name)}` : '';

// Today's pick changes every day, the same for everyone.
function todaysPick() {
  const d = new Date();
  const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);
  return RECIPES[day % RECIPES.length];
}

function meta(r) {
  return h('p', { class: 'meta' },
    h('span', {}, h('span', { class: 'ic ic-clock', 'aria-hidden': 'true' }), t('minutes', r.minutes)),
    h('span', {}, h('span', { class: 'ic ic-serve', 'aria-hidden': 'true' }), t('serves', r.serves)),
    h('span', { class: 'tag' }, L(CATEGORIES.find((c) => c.id === r.cats[0]))));
}

function renderHero() {
  const r = todaysPick();
  $('#hero').replaceChildren(
    img({ class: 'hero-photo', src: photo(r.id), alt: alt(r), width: '900', height: '600' }),
    h('div', { class: 'hero-text' },
      h('p', { class: 'kicker' }, t('today')),
      h('h1', { id: 'hero-h' }, L(r.name)),
      h('p', {}, L(r.blurb)),
      meta(r),
      h('button', { type: 'button', class: 'btn', onclick: () => openRecipe(r.id) }, t('open'))));
}

function renderChips() {
  $('#chips').replaceChildren(...CATEGORIES.map((c) => h('button', {
    type: 'button', class: 'chip-btn', 'aria-pressed': String(st.cat === c.id),
    onclick: () => { st.cat = c.id; renderChips(); renderCards(); },
  }, L(c))));
}

function renderCards() {
  const q = st.q.trim().toLowerCase();
  const list = RECIPES.filter((r) => (st.cat === 'all' || r.cats.includes(st.cat))
    && (!q || `${r.name.am} ${r.name.en} ${r.aka || ''} ${r.blurb.am} ${r.blurb.en} ${r.ingredients.map((i) => `${i.am} ${i.en}`).join(' ')}`.toLowerCase().includes(q)));
  $('#cards').replaceChildren(...list.map((r) => h('article', { class: 'recipe', id: r.id },
    h('button', { type: 'button', class: 'card-link', onclick: () => openRecipe(r.id), tabindex: '-1', 'aria-hidden': 'true' },
      img({ src: photo(r.id, true), alt: '', width: '480', height: '320', loading: 'lazy' })),
    h('div', { class: 'recipe-body' },
      h('h3', {}, L(r.name)),
      meta(r),
      h('p', {}, L(r.blurb)),
      h('button', { type: 'button', class: 'link-btn', onclick: () => openRecipe(r.id) }, `${t('open')} ›`)))));
  $('#search-none').hidden = list.length > 0;
  $('#search-none').textContent = t('none');
}

function scaled(q, r) {
  return q == null ? null : (q * st.serves) / r.serves;
}

function renderRecipe() {
  const r = RECIPES.find((x) => x.id === st.open);
  if (!r) return;
  const c = credit(r.id);
  const ing = r.ingredients.map((i, n) => {
    const id = `ing-${r.id}-${n}`;
    const q = scaled(i.q, r);
    const label = i.q == null ? L(i) : `${formatQty(q)} ${unitLabel(i.u, st.lang)} ${L(i)}`.replace(/\s+/g, ' ').trim();
    const box = h('input', { type: 'checkbox', id });
    box.checked = st.checked.has(id);
    box.addEventListener('change', () => { if (box.checked) st.checked.add(id); else st.checked.delete(id); });
    return h('li', {}, box, h('label', { for: id }, label));
  });
  const steps = r.steps.map((s, n) => {
    const key = `${r.id}-${n}`;
    const timerBtn = s.min ? h('button', { type: 'button', class: 'timer', 'data-key': key }) : null;
    if (timerBtn) { paintTimer(timerBtn, key, s.min); timerBtn.addEventListener('click', () => toggleTimer(timerBtn, key, s.min)); }
    return h('li', {}, h('p', {}, L(s)), timerBtn);
  });
  $('#recipe-view').replaceChildren(
    h('button', { type: 'button', class: 'link-btn back', onclick: closeRecipe }, t('back')),
    h('div', { class: 'rv-head' },
      img({ class: 'rv-photo', src: photo(r.id), alt: alt(r), width: '900', height: '600' }),
      h('div', { class: 'rv-intro' },
        h('h1', { id: 'rv-title', tabindex: '-1' }, L(r.name)),
        h('p', {}, L(r.blurb)),
        meta(r),
        h('div', { class: 'serves' },
          h('span', { id: 'serves-l' }, t('people')),
          h('button', { type: 'button', class: 'step-btn', 'aria-label': t('fewer'), onclick: () => { st.serves = Math.max(1, st.serves - 1); renderRecipe(); } }, '−'),
          h('output', { 'aria-labelledby': 'serves-l', 'aria-live': 'polite' }, String(st.serves)),
          h('button', { type: 'button', class: 'step-btn', 'aria-label': t('more'), onclick: () => { st.serves = Math.min(20, st.serves + 1); renderRecipe(); } }, '+')))),
    h('div', { class: 'rv-body' },
      h('section', { class: 'rv-ing' }, h('h2', {}, t('youNeed')), h('ul', { class: 'checklist' }, ing)),
      h('section', { class: 'rv-steps' }, h('h2', {}, t('method')), h('ol', {}, steps),
        r.tip ? h('p', { class: 'tip' }, h('strong', {}, `${t('tip')}: `), L(r.tip)) : '')),
    c && !c.supplied ? h('p', { class: 'photo-credit' }, '📷 ', ...creditParts(c)) : '');
}

function paintTimer(btn, key, min) {
  const tm = st.timers.get(key);
  if (!tm) { btn.textContent = `⏱ ${t('timer', min)}`; btn.classList.remove('running', 'finished'); return; }
  if (tm.left <= 0) { btn.textContent = t('done'); btn.classList.add('finished'); btn.classList.remove('running'); return; }
  const m = Math.floor(tm.left / 60); const s = tm.left % 60;
  btn.textContent = `⏱ ${m}:${String(s).padStart(2, '0')}`;
  btn.classList.add('running');
}
function toggleTimer(btn, key, min) {
  const tm = st.timers.get(key);
  if (tm) { clearInterval(tm.id); st.timers.delete(key); paintTimer(btn, key, min); return; }
  const timer = { left: min * 60, id: 0 };
  timer.id = setInterval(() => {
    timer.left -= 1;
    const live = document.querySelector(`.timer[data-key="${key}"]`);
    if (live) paintTimer(live, key, min);
    if (timer.left <= 0) { clearInterval(timer.id); if (navigator.vibrate) navigator.vibrate(300); }
  }, 1000);
  st.timers.set(key, timer);
  paintTimer(btn, key, min);
}

function openRecipe(id) {
  const r = RECIPES.find((x) => x.id === id);
  st.open = id;
  st.serves = r.serves;
  $('#home').hidden = true;
  $('#recipe-view').hidden = false;
  renderRecipe();
  window.scrollTo(0, 0);
  $('#rv-title').focus();
}
function closeRecipe() {
  const id = st.open;
  st.open = null;
  $('#recipe-view').hidden = true;
  $('#home').hidden = false;
  document.getElementById(id)?.scrollIntoView({ block: 'center' });
  document.getElementById(id)?.querySelector('.link-btn')?.focus();
}

// A Commons photo links to its author and licence. Team-supplied photos carry no credit line.
const creditParts = (c) => [h('a', { href: c.page, target: '_blank', rel: 'noopener noreferrer' }, c.artist), ` · ${c.license}`];

function renderCredits() {
  $('#credits').replaceChildren(...CREDITS.filter((c) => !c.supplied).map((c) => h('li', {}, `${L(c.dish)}: `, ...creditParts(c))));
}

// Swap the fixed words on the page (marked data-en) between Amharic and English.
function applyLang() {
  document.documentElement.lang = st.lang;
  for (const el of document.querySelectorAll('#recipes [data-en]')) {
    if (!el.dataset.am) el.dataset.am = el.textContent;
    el.textContent = st.lang === 'en' ? el.dataset.en : el.dataset.am;
  }
  for (const el of document.querySelectorAll('#recipes [data-en-ph]')) {
    if (!el.dataset.amPh) el.dataset.amPh = el.placeholder;
    el.placeholder = st.lang === 'en' ? el.dataset.enPh : el.dataset.amPh;
  }
  $('#lang-toggle').textContent = st.lang === 'en' ? 'አማርኛ' : 'English';
  $('#lang-toggle').lang = st.lang === 'en' ? 'am' : 'en';
  renderHero(); renderChips(); renderCards(); renderCredits();
  if (st.open) renderRecipe();
}

function init() {
  $('#lang-toggle').addEventListener('click', () => { st.lang = st.lang === 'am' ? 'en' : 'am'; applyLang(); });
  $('#recipe-search').addEventListener('input', (e) => { st.q = e.target.value; renderCards(); });
  $('#nav-recipes').addEventListener('click', () => { if (st.open) closeRecipe(); $('#all-recipes').scrollIntoView(); });
  applyLang();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
