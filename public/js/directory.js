// Service directory for frontline workers: the same verified list the survivor sees,
// filterable by region and need, printable, and available offline.
const $ = (s) => document.querySelector(s);
const REGIONS = { all: 'All regions', addis: 'Addis Ababa', amhara: 'Amhara', oromia: 'Oromia', tigray: 'Tigray', afar: 'Afar', south: 'South Ethiopia', sidama: 'Sidama' };
const NEEDS = { all: 'Any need', danger: 'Danger now', medical: 'Medical', legal: 'Legal', safe: 'Safe place / shelter', talk: 'Someone to talk to', child: 'Child' };

function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : String(c));
  return e;
}
function options(select, map) {
  select.replaceChildren(...Object.entries(map).map(([v, label]) => el('option', { value: v }, label)));
}

let data = { services: [], checkedOn: '' };

function render() {
  const region = $('#f-region').value;
  const need = $('#f-need').value;
  const q = $('#f-q').value.trim().toLowerCase();
  const onlyConfirmed = $('#f-confirmed').checked;
  const list = data.services
    .filter((s) => region === 'all' || s.regions.includes('*') || s.regions.includes(region))
    .filter((s) => need === 'all' || s.needs.includes(need))
    .filter((s) => !onlyConfirmed || s.status === 'confirmed')
    .filter((s) => !q || JSON.stringify([s.name, s.offers, s.phone, s.alt]).toLowerCase().includes(q))
    .sort((a, b) => (b.status === 'confirmed') - (a.status === 'confirmed') || (b.regions.includes('*')) - (a.regions.includes('*')));
  $('#count').textContent = `${list.length} service${list.length === 1 ? '' : 's'}`;
  $('#list').replaceChildren(...list.map((s) => el('li', { class: 'dir-item' },
    el('div', { class: 'dir-head' },
      el('h2', {}, s.name.en, el('span', { class: 'dir-am', lang: 'am' }, s.name.am)),
      el('span', { class: `pill ${s.status === 'confirmed' ? 'st-contacted' : 'st-sent'}` }, s.status === 'confirmed' ? 'Confirmed' : 'Not yet confirmed: call first')),
    el('p', { class: 'dir-phone' },
      s.phone ? el('a', { href: `tel:${s.phone.replace(/\s/g, '')}` }, s.phone) : el('span', {}, 'Walk in'),
      s.alt ? el('span', { class: 'note' }, ` · also ${s.alt}`) : '',
      s.tollFree ? el('span', { class: 'tag' }, 'Free') : ''),
    el('p', {}, s.offers.en),
    el('p', { class: 'dir-am-offers', lang: 'am' }, s.offers.am),
    el('p', { class: 'note' },
      `Regions: ${s.regions.includes('*') ? 'all of Ethiopia' : s.regions.map((r) => REGIONS[r] || r).join(', ')}`,
      ` · Needs: ${s.needs.map((n) => NEEDS[n] || n).join(', ')}`,
      ` · Source: ${s.source}`))));
}

async function init() {
  options($('#f-region'), REGIONS);
  options($('#f-need'), NEEDS);
  const res = await fetch('/data/services.json');
  data = await res.json();
  $('#checked-on').textContent = `List checked on ${data.checkedOn}`;
  for (const id of ['#f-region', '#f-need', '#f-q', '#f-confirmed']) $(id).addEventListener('input', render);
  $('#filters').addEventListener('submit', (e) => e.preventDefault());
  $('#print').addEventListener('click', () => window.print());
  render();
  // Keep the directory usable without internet once it has been opened.
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
}
init();
