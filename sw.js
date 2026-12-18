// Service worker do Projeto Línguas do Saulo v40 — atualização automática + modo offline completo
const CACHE = "linguas-v40";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.production.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.production.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.24.7/babel.min.js"
];

const API_HOSTS = [
  "supabase.co",
  "generativelanguage.googleapis.com",
  "translate.googleapis.com",
  "api.dictionaryapi.dev",
  "api.mymemory.translated.net"
];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => null)));
  })());
});

self.addEventListener("message", (e) => {
  if (e.data && e.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

function isPageRequest(req) {
  return req.mode === "navigate" || req.destination === "document";
}

function isApiRequest(url) {
  return API_HOSTS.some((h) => url.indexOf(h) !== -1);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (isApiRequest(req.url)) return;

  // PÁGINA: network-first sem cache HTTP obsoleto — sempre entrega a versão nova online e funciona offline
  if (isPageRequest(req)) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req, { cache: "no-cache" });
        if (res && res.ok) {
          const c = await caches.open(CACHE);
          c.put("./index.html", res.clone()).catch(() => {});
        }
        return res;
      } catch (err) {
        const cached = (await caches.match(req)) || (await caches.match("./index.html"));
        if (cached) return cached;
        throw err;
      }
    })());
    return;
  }

  // RECURSOS ESTÁTICOS (React, Babel, ícones, manifest): cache-first rápido + atualização em segundo plano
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
