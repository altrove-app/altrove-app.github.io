/* Altrove: service worker minimo, serve solo a rendere il sito installabile come app.
   - La pagina si prende SEMPRE dalla rete (cosi' ogni aggiornamento arriva subito); la copia salvata si usa solo se manca la rete.
   - Non tocca nient'altro: Supabase, login, mappe e librerie passano come prima, senza cache del service worker.
   Se lo cambi, alza V. */
var V = "altrove-sw-1";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || r.mode !== "navigate" || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(function (res) {
    if (res.ok && !res.redirected) { var c = res.clone(); caches.open(V).then(function (ca) { ca.put("/", c); }); }
    return res;
  }).catch(function () {
    return caches.match("/").then(function (m) { return m || Response.error(); });
  }));
});
