const cache = "anomaly-m13-v1";
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(cache)
      .then((c) =>
        c.addAll(
          [
            "./",
            "index.html",
            "style.css",
            "app.js",
            "model.js",
            "monitoring.js",
            "functions.js",
            "statistics.js",
            "spread.js",
            "sensors.js",
            "evaluation.js",
            "learning.js",
            "clustering.js",
            "isolation.js",
            "reconstruction.js",
            "monitoring-change.js",
            "engineering.js",
            "engineering-cases.js",
            "engineering-language.js",
            "engineering-worker.js",
            "torch-records.js",
            "isolation-records.js",
            "dbscan-records.js",
            "sklearn-records.js",
            "pandas-records.js",
            "library-records.js",
            "station.webp",
            "orbit.svg",
            "manifest.json",
            "worker.js",
            "runtime/micropython.mjs",
            "runtime/micropython.wasm",
          ].map((path) => new Request(path, { cache: "reload" })),
        ),
      ),
  );
self.onactivate = (e) => e.waitUntil(self.clients.claim());
self.onfetch = (e) =>
  e.respondWith(
    caches
      .open(cache)
      .then(async (c) => (await c.match(e.request)) || fetch(e.request)),
  );
