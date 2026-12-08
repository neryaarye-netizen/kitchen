// אפליקציית הזמנות מזון – תמיד טוען את הגרסה העדכנית מהרשת; בלי רשת מציג את הגרסה האחרונה ששמורה
const CACHE = 'kitchen-v20';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'icon-192.png']))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // ההזמנות עצמן הולכות ישר לגוגל
  e.respondWith(fetch(e.request).then(r => { if (r.ok && e.request.mode === 'navigate') { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./', cp)); } return r; })
    .catch(() => caches.match(e.request).then(m => m || caches.match('./'))));
});
