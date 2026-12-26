// Service worker simples do Jogo da Fazenda (PWA / tela inicial do iPhone)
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
  // Rede primeiro (jogo sempre atualizado); cache só se estiver sem internet.
  e.respondWith(fetch(e.request).then(function (resp) {
    var copia = resp.clone();
    caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
    return resp;
  }).catch(function () { return caches.match(e.request); }));
});
