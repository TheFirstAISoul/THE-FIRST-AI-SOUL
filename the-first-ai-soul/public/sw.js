// Minimal offline-first service worker for The First AI Soul.
const CACHE = "ai-soul-v1.2.0";
const SCOPE = self.registration.scope; // ends with "/" (works under any sub-path)
const CORE = ["", "index.html", "manifest.json", "dr-aura.jpg", "icons/icon-192.png", "icons/icon-512.png"].map((p) => SCOPE + p);

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  if (new URL(req.url).pathname.includes("/api/")) return;
  // Network-first for navigations, cache-first for assets.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match(SCOPE + "index.html").then((r) => r || caches.match(SCOPE))));
    return;
  }
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
    )
  );
});
