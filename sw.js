const cache = "anomaly-m2-v1";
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
          "monitoring.js",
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
