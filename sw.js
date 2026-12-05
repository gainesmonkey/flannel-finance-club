const CACHE_NAME = "ffc-static-v1.3";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./privacy.html",
  "./terms.html",
  "./styles.css",
  "./app.js",
  "./characters.js",
  "./missions.js",
  "./adults.js",
  "./daily.js",
  "./gift-cert.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./assets/characters/montey.jpg",
  "./assets/characters/chico.jpg",
  "./assets/characters/ollie.jpg",
  "./assets/characters/mina.jpg",
  "./assets/characters/syd.jpg",
  "./assets/characters/gabe.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== "basic") return response;
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      });
    })
  );
});
