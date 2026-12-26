// Service worker do Jogo da Fazenda (PWA / tela inicial do iPhone)
// Partes do jogo com ?v=<versão> nunca mudam: cache primeiro (abre rápido).
// O resto: rede primeiro (sempre atualizado), cache só sem internet.
var CACHE = "jogo-da-fazenda-v1";
var ESSENCIAIS = ["./", "index.html", "baixar.html", "manifest.webmanifest", "icone.svg"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ESSENCIAIS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (nomes) {
    return Promise.all(nomes.map(function (n) { return n === CACHE ? null : caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  var parteVersionada = /\/partes\/index\.html\.b64\.\d+$/.test(url.pathname) && url.search.indexOf("v=") !== -1;
  if (parteVersionada) {
    e.respondWith(caches.match(e.request).then(function (guardada) {
      if (guardada) return guardada;
      return fetch(e.request).then(function (resp) {
        if (resp.ok) {
          var copia = resp.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
        }
        return resp;
      });
    }));
    return;
  }
  e.respondWith(fetch(e.request).then(function (resp) {
    if (resp.ok && url.origin === self.location.origin) {
      var copia = resp.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
    }
    return resp;
  }).catch(function () { return caches.match(e.request); }));
});
