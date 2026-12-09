/* Al-Furqan service worker: оболочка офлайн, данные Корана в кэше */
const V = 'af-v12';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/data.js', 'js/names.js', 'js/adhan.umd.min.js', 'manifest.webmanifest', 'img/mark.png',
  'img/ic/quran.png', 'img/ic/listen.png', 'img/ic/tasbih.png', 'img/ic/names.png', 'img/ic/kaaba.png', 'img/ic/quiz.png',
  'img/walls/w6.jpg', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/manrope-cyrillic-400-normal.woff2', 'fonts/manrope-cyrillic-500-normal.woff2', 'fonts/manrope-cyrillic-600-normal.woff2', 'fonts/manrope-cyrillic-700-normal.woff2',
  'fonts/manrope-latin-400-normal.woff2', 'fonts/manrope-latin-500-normal.woff2', 'fonts/manrope-latin-600-normal.woff2', 'fonts/manrope-latin-700-normal.woff2',
  'fonts/amiri-arabic-400-normal.woff2', 'fonts/amiri-arabic-700-normal.woff2', 'fonts/amiri-quran-arabic-400-normal.woff2', 'fonts/scheherazade-new-arabic-400-normal.woff2', 'fonts/scheherazade-new-arabic-700-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'af-api').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    // свои файлы: сначала сеть (чтобы обновления приходили сразу), при офлайне — кэш
    e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
  } else if (u.hostname === 'api.alquran.cloud') {
    e.respondWith(caches.open('af-api').then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
  }
});
