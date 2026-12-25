const cache = "anomaly-m14-v1";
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
            "qualification.js",
            "torch-records.js",
            "isolation-records.js",
            "dbscan-records.js",
            "sklearn-records.js",
            "pandas-records.js",
            "library-records.js",
            "station.webp",
            "orbit.svg",
            "manifest.json",
            "icon-180.png",
            "icon-192.png",
            "icon-512.png",
            "worker.js",
            "runtime/micropython.mjs",
            "runtime/micropython.wasm",
          ].map((path) => new Request(path, { cache: "reload" })),
        ),
      ),
  );
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      const ownedAsset = new URL("app.js", self.registration.scope);
      for (const name of await caches.keys()) {
        if (name === cache || !/^anomaly-m[0-9]+-v[0-9]+$/.test(name)) continue;
        const old = await caches.open(name);
        if (await old.match(ownedAsset.href)) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
self.onfetch = (e) =>
  e.respondWith(
    caches
      .open(cache)
      .then(async (c) => (await c.match(e.request)) || fetch(e.request)),
  );
