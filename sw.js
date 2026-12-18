// Offline support: serve from cache first, refresh in the background.
var CACHE = 'europe-trip-v10';
var TICKETS = ["tk/manifest.json", "tk/hf-nagarajan.bin", "tk/hf-nirupama.bin", "tk/hf-kannan.bin", "tk/hf-subha.bin", "tk/hf-deekshita.bin", "tk/hf-kavya.bin", "tk/t1-1.bin", "tk/t1-2.bin", "tk/t1-3.bin", "tk/t1-4.bin", "tk/t1-5.bin", "tk/t1-6.bin", "tk/t2-1.bin", "tk/t2-2.bin", "tk/t2-3.bin", "tk/t2-4.bin", "tk/t2-5.bin", "tk/t2-6.bin", "tk/t3-1.bin", "tk/t3-2.bin", "tk/t3-3.bin", "tk/t3-4.bin", "tk/t3-5.bin", "tk/t3-6.bin", "tk/t4-1.bin", "tk/t4-2.bin", "tk/t4-3.bin", "tk/t4-4.bin", "tk/t4-5.bin", "tk/t4-6.bin", "tk/t4-7.bin"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-180.png']).then(function () {
      // ticket files: best effort, one by one, so a slow connection cannot block the install
      return Promise.all(TICKETS.map(function (f) { return c.add(f).catch(function () {}); }));
    });
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  var own = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || !(own || font)) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request, { ignoreSearch: own }).then(function (hit) {
      if (hit && own && u.pathname.indexOf('/tk/') >= 0) return hit; // tickets never change: no refetch
      var net = fetch(e.request).then(function (r) { if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone()); return r; }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
