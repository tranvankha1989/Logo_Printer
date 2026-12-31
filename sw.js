// Dùng được khi mất mạng; có mạng thì luôn lấy bản mới nhất
const C = 'printer-logo-f46530be', F = ['./', 'bantin.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(F))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('printer-logo-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\/(ocr|fonts)\//.test(e.request.url)) return e.respondWith(caches.open('pl-ocr-1').then(c => c.match(e.request).then(m => m || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })))); // bộ đọc chữ: nặng, tải một lần rồi giữ lại
  const old = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()));
  e.respondWith(Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(no, 4000))]).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(old));
});
