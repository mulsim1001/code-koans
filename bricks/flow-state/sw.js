/* Flow State — Service Worker
   Aksiom 1: hanya cache yang benar-benar dibutuhkan.
   Aksiom 4: strategi cache eksplisit, tidak ada magic. */

const CACHE = "flow-state-v4"; /* v4: tambah engine.js (fix offline boot). */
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
  // Hapus cache lama (versi sebelumnya).
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      )
    )
  );
});

self.addEventListener("fetch", e => {
  // Cache-first: cocok untuk asset statis.
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request))
  );
});
