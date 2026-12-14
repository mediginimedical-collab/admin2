self.addEventListener("install", e => {
  e.waitUntil(
    caches.open("apnataste-v1").then(cache =>
      cache.addAll([
        "/",
        "/index.html",
        "/products.html",
        "/cart.html"
      ])
    )
  );
});

self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request))
  );
});
