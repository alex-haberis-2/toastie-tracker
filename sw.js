/*
 * Offline support for Phil's Toastie Tracker.
 * Bump CACHE_VERSION whenever you change any file (e.g. after adding a review
 * to data.js) so installed copies fetch the new version.
 */
var CACHE_VERSION = "v2";
var CACHE = "toastie-tracker-" + CACHE_VERSION;

var ASSETS = [
  "./",
  "index.html",
  "styles.css",
  "app.js",
  "data.js",
  "manifest.json",
  "icons/favicon.svg",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "fonts/alfa-slab-one-latin.woff2",
  "fonts/ibm-plex-mono-400-latin.woff2",
  "fonts/ibm-plex-mono-400i-latin.woff2",
  "fonts/ibm-plex-mono-700-latin.woff2"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      // Bypass the HTTP cache so a new version really fetches fresh files.
      return cache.addAll(ASSETS.map(function (url) { return new Request(url, { cache: "reload" }); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        if (key.indexOf("toastie-tracker-") === 0 && key !== CACHE) return caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Stale-while-revalidate for this site's own files; everything else is left alone.
self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    // Network first (so new versions show up), but give up after 3s on a weak signal.
    var fromCache = function () {
      return caches.match("./").then(function (r) { return r || caches.match("index.html"); });
    };
    var network = fetch(req).then(function (res) {
      var copy = res.clone();
      if (res.ok) caches.open(CACHE).then(function (c) { c.put("./", copy); });
      return res;
    });
    var timeout = new Promise(function (resolve, reject) { setTimeout(reject, 3000); });
    event.respondWith(
      Promise.race([network, timeout]).catch(function () {
        return fromCache().then(function (r) { return r || network; });
      })
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(req, { ignoreSearch: true }).then(function (cached) {
        var network = fetch(req).then(function (res) {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(function () { return cached; });
        return cached || network;
      });
    })
  );
});
