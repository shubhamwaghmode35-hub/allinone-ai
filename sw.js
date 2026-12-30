const CACHE = "allinone-v2";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith("allinone-") && k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Saved copy opens at once; a fresh copy is fetched for next time
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;

  const cache = caches.open(CACHE);
  const fresh = cache.then(c => fetch(e.request).then(async res => {
    if (res.ok) await c.put(e.request, res.clone());
    return res;
  }));
  e.waitUntil(fresh.catch(() => {}));

  e.respondWith(
    cache.then(c => c.match(e.request, { ignoreSearch: true }))
      .then(saved => saved || fresh)
  );
});
