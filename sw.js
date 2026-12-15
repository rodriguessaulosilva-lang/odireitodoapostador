// Service worker do Inglês Intensivo 2000 — cache para funcionar offline
const CACHE = "ingles2000-v2";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js",
  "https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // adiciona um a um para não falhar tudo se um recurso externo falhar
    await Promise.all(SHELL.map((u) => c.add(u).catch(() => null)));
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

function isPageRequest(req) {
  return req.mode === "navigate" || (req.destination === "document");
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;

  // PÁGINA (index.html): network-first — sempre pega a versão mais nova quando
  // há internet; usa o cache só quando está offline. É isso que faz o app se
  // atualizar sozinho assim que a nova versão chega ao servidor.
  if (isPageRequest(req)) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        const c = await caches.open(CACHE);
        c.put("./index.html", res.clone()).catch(() => {});
        return res;
      } catch (err) {
        const cached = (await caches.match(req)) || (await caches.match("./index.html"));
        if (cached) return cached;
        throw err;
      }
    })());
    return;
  }

  // DEMAIS RECURSOS (ícones, React do CDN, manifest): cache-first (rápido + offline)
  e.respondWith((async () => {
    const cached = await caches.match(req);
    if (cached) return cached;
    try {
      const res = await fetch(req);
      if (res && (res.ok || res.type === "opaque")) {
        const c = await caches.open(CACHE);
        c.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch (err) {
      throw err;
    }
  })());
});
