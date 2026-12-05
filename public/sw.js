// Offline support. Caches only the recipe site, the app code, the fonts and the
// Amharic clips: never anything she types, and never API answers.
// The quick exit (/exit) wipes this cache too (Clear-Site-Data: "storage").
const CACHE = 'recipes-v12';
const SHELL = [
  '/', '/index.html', '/css/style.css', '/icon.svg', '/manifest.webmanifest', '/data/services.json',
  '/js/app.js', '/js/i18n.js', '/js/needs.js', '/js/envelope.js', '/js/voice.js',
  '/js/site.js', '/js/recipes.js', '/js/photo-credits.js', '/img/plate.svg',
  '/directory.html', '/js/directory.js',
  ...['shiro', 'misir', 'atkilt', 'gomen', 'doro', 'tibs', 'firfir', 'genfo'].map((id) => `/img/food/${id}-s.jpg`),
  '/fonts/noto-sans-ethiopic-ethiopic-400-normal.woff2', '/fonts/noto-sans-ethiopic-ethiopic-700-normal.woff2',
  '/fonts/atkinson-hyperlegible-latin-400-normal.woff2', '/fonts/atkinson-hyperlegible-latin-700-normal.woff2',
  '/audio/am/manifest.json',
  '/img/shiro.svg', '/img/misir.svg', '/img/atkilt.svg', '/img/gomen.svg',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(SHELL);
    try {
      const { keys } = await (await fetch('/audio/am/manifest.json')).json();
      await c.addAll(keys.map((k) => `/audio/am/${k}.mp3`));
    } catch { /* clips are optional */ }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname === '/exit' || url.pathname === '/ussd' || url.pathname.startsWith('/inbox')) return;
  // Network first (so updates arrive), cache when offline.
  e.respondWith(fetch(e.request).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || caches.match('/')));
});
