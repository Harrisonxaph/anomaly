const cache = "anomaly-m1-v1";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(cache)
      .then((c) =>
        c.addAll([
          "./",
          "index.html",
          "style.css",
          "app.js",
          "model.js",
          "station.webp",
          "orbit.svg",
          "manifest.json",
          "worker.js",
          "runtime/micropython.mjs",
          "runtime/micropython.wasm",
        ]),
      ),
  );
self.onactivate = (e) => e.waitUntil(self.clients.claim());
self.onfetch = (e) =>
  e.respondWith(
    caches
      .open(cache)
      .then(async (c) => (await c.match(e.request)) || fetch(e.request)),
  );
