// אפליקציית המטבח – service worker: התראות + עבודה בלי רשת לקובץ הבסיס
var API_URL = 'https://script.google.com/macros/s/AKfycby7c3L6vjqJX3nAkV_DFC405Nywbr7bxiZzNt9TMDDUCBs4f5ftvPOa1hT7RLrNME4/exec';
var CACHE = 'kapp-v9';
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(['./', 'index.html', 'icon-192.png', 'manifest.webmanifest']); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(CACHE).then(function (ca) { ca.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match('index.html'); }); }));
});
// הפוש מגיע בלי תוכן – שואלים את השרת מה להציג
self.addEventListener('push', function (e) {
  e.waitUntil((async function () {
    var m = { title: 'מטבח מאירים ביפו', body: 'יש עדכון חדש באפליקציה', tag: 'k' };
    try {
      var sub = await self.registration.pushManager.getSubscription();
      var r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'kNotif', args: [sub ? sub.endpoint : ''] }) });
      var j = await r.json(); if (j && j.ok && j.data) m = j.data;
    } catch (x) { }
    // silent = עדכון שקט של התראה קיימת (למשל "כבר טופל ע"י רועי") – מחליף אותה באותו tag, בלי צלצול
    await self.registration.showNotification(m.title, { body: m.body, tag: m.tag, renotify: !m.silent, silent: !!m.silent, icon: 'icon-192.png', badge: 'icon-192.png', dir: 'rtl', lang: 'he', data: { url: './' } });
    if (m.autoClose) {
      await new Promise(function (r) { setTimeout(r, Math.min(m.autoClose, 20000)); });
      var ns = await self.registration.getNotifications({ tag: m.tag });
      ns.forEach(function (n) { n.close(); });
    }
    var cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    cs.forEach(function (c) { c.postMessage('refresh'); });
  })());
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if ('focus' in cs[i]) { cs[i].postMessage('refresh'); return cs[i].focus(); }
    return self.clients.openWindow('./');
  }));
});
