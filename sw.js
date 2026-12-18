// SignHealth service worker: precache app shell + pack, cache-first. Real offline.
"use strict";
var CACHE = "signhealth-v0.8.0-clinical";
var PRECACHE = [
  "./",
  "index.html",
  "print_backup.html",
  "manifest.json",
  "sw.js",
  "css/tokens.css",
  "css/tablet.css",
  "css/phone.css",
  "js/pack_data.js",
  "js/store.js",
  "js/motion_engine.js",
  "js/pack_loader.js",
  "js/body_map.js",
  "js/shape_a.js",
  "js/shape_b.js",
  "js/offline_badge.js",
  "pack/manifest.json",
  "assets/pictograms.js",
  "assets/icon.svg",
  "assets/icon-192.png",
  "assets/icon-512.png"
];
self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(PRECACHE); })
      .then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request).then(function (res) {
        var copy = res.clone();
        if(res.ok)caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
        return res;
      }).catch(function () {
        if (event.request.mode === "navigate") return caches.match("index.html");
        throw new Error("offline and not cached");
      });
    })
  );
});
