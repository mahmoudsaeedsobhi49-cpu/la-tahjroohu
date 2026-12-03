// لا تهجروه: خدمة تعمل بدون إنترنت بعد أول فتح
const CACHE = "lahatahjroohu-v17";
const FILES = ["./", "./index.html", "./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-512-maskable.png"]
  .concat(Array.from({length: 80}, (_, i) => "./p/" + String(i + 2).padStart(3, "0") + ".jpg"));

self.addEventListener("install", e => {
  // cache:"reload" يتخطى كاش المتصفح، فتتحمّل الصفحات الجديدة فعلاً مش نسخ قديمة
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  const same = url.origin === self.location.origin;
  // صفحة التطبيق نفسها: من النت أولاً لو متاح، وإلا من النسخة المحفوظة
  if (e.request.mode === "navigate" || (same && /\/(index\.html)?$/.test(url.pathname))) {
    e.respondWith(fetch(e.request, {cache: "no-store"}).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); }
      return res;
    }).catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok && same) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});
