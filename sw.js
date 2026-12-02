// خدمة تخزين مؤقت بسيطة تجعل الموقع يعمل كتطبيق (PWA) وبدون إنترنت للصفحات المحفوظة
const CACHE = "m5-v5";
const FILES = ["./", "index.html", "css/style.css", "js/config.js", "js/products.js", "js/app.js", "icons/icon.svg", "icons/logo.png", "manifest.webmanifest"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || e.request.url.includes("/api/") || e.request.url.includes("/admin")) return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
