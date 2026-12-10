/* Al-Furqan service worker: оболочка офлайн, данные Корана в кэше */
const V = 'af-v27';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/data.js', 'js/names.js', 'js/adhan.umd.min.js', 'js/tajweed.js', 'js/tj-worker.js', 'js/rec-worklet.js', 'data/tajweed-lessons.json', 'data/tajweed-lessons.en.json', 'data/tajweed-lessons.ar.json', 'js/i18n.js', 'js/i18n-data.js', 'js/names-i18n.js', 'js/quiz-i18n.js', 'manifest.webmanifest', 'img/mark.png','img/mark-ink.png',
  'img/ic/quran.png', 'img/ic/listen.png', 'img/ic/tasbih.png', 'img/ic/names.png', 'img/ic/kaaba.png', 'img/ic/quiz.png', 'img/ic/tajweed.png', 'img/ic/find.png',
  'img/walls/w6.jpg', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/manrope-cyrillic-400-normal.woff2', 'fonts/manrope-cyrillic-500-normal.woff2', 'fonts/manrope-cyrillic-600-normal.woff2', 'fonts/manrope-cyrillic-700-normal.woff2',
  'fonts/manrope-latin-400-normal.woff2', 'fonts/manrope-latin-500-normal.woff2', 'fonts/manrope-latin-600-normal.woff2', 'fonts/manrope-latin-700-normal.woff2',
  'fonts/amiri-arabic-400-normal.woff2', 'fonts/amiri-arabic-700-normal.woff2', 'fonts/amiri-quran-arabic-400-normal.woff2', 'fonts/scheherazade-new-arabic-400-normal.woff2', 'fonts/scheherazade-new-arabic-700-normal.woff2'];
const IMGS = ['img/rec/afs.jpg', 'img/rec/ajm.jpg', 'img/rec/bst.jpg', 'img/rec/dsr.jpg', 'img/rec/gmd.jpg', 'img/rec/hsr.jpg', 'img/rec/lhd.jpg', 'img/rec/mhr.jpg', 'img/rec/mns.jpg', 'img/rec/qtm.jpg', 'img/rec/sds.jpg', 'img/rec/shr.jpg', 'img/rec/shtr.jpg', 'img/rec/sld.jpg', 'img/rec/sqr.jpg', 'img/ic/kaaba.png', 'img/ic/listen.png', 'img/ic/names.png', 'img/ic/quiz.png', 'img/ic/quran.png', 'img/ic/tasbih.png', 'img/ic/tajweed.png', 'img/ic/find.png'];
const KEEP = [V, 'af-api', 'af-run', 'af-tj'];
// модуль проверки чтения (модель ~23 МБ, движок, эталоны аятов) хранится отдельно и не перекачивается при обновлениях приложения
const TJ = /\/(models|vendor\/ort|data\/qps)\//;
const key = u => { const x = new URL(u, self.location.href); x.search = ''; x.hash = ''; return x.href; };
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.concat(IMGS).map(p => fetch(new Request(p, { cache: 'reload' })).then(r => { if (r.ok) return c.put(key(p), r); })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    if (/\/sw\.js$/.test(u.pathname) || /\.apk$/.test(u.pathname) || /\/audio\//.test(u.pathname)) return; // файл приложения и аудио — напрямую (поток с перемоткой, без сбоев кэша) // файл приложения скачивается напрямую
    // свои файлы: мгновенно из кэша (обновления приходят с новой версией sw.js), чего нет — из сети и в кэш
    const k = e.request.mode === 'navigate' ? key('index.html') : key(u.href);
    e.respondWith(caches.match(k).then(hit => hit || fetch(e.request).then(r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(TJ.test(u.pathname) ? 'af-tj' : /\.(jpg|png|webp|mp3)$/.test(u.pathname) ? 'af-run' : V).then(x => x.put(k, c)); } return r; }).catch(() => e.request.mode === 'navigate' ? caches.match(key('index.html')) : Response.error())));
  } else if (u.hostname === 'api.alquran.cloud') {
    e.respondWith(caches.open('af-api').then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
  }
});
