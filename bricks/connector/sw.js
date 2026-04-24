/* Connector — Service Worker
   Aksiom 1: hanya cache yang benar-benar dibutuhkan.
   Aksiom 4: strategi cache eksplisit, tidak ada magic. */

const CACHE = "connector-v3"; /* v3: tambah engine.js (fix offline boot). */
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg",
  "./levels.json",
  "../../engine/engine.js"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS))
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      )
    )
  );
});

self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
