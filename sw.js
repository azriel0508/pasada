/* Pasada service worker: faster repeat visits and a fallback on bad wifi. (c) 2026 Felix Azriel Elmido
   - Pages (HTML): always asked from the network first, so a new deploy shows up right away.
     If the network fails, or takes longer than WAIT ms and we have a saved copy, the saved copy is shown
     (the download keeps going in the background and replaces the saved copy for next time).
   - Fonts, scripts, styles, icons (same site only): shown from the saved copy at once, refreshed in the background.
   - Nothing is downloaded ahead of time, so the first visit costs no extra data.
   Bump V to throw every saved copy away. */
"use strict";
const V = "pasada-v1", WAIT = 4000;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
  await self.clients.claim();
})()));

async function save(req, res) {
  if (res && res.ok && res.type === "basic") { const c = await caches.open(V); await c.put(req, res.clone()); }
  return res;
}

async function page(e) {
  const c = await caches.open(V);
  const saved = await c.match(e.request, { ignoreSearch: true });
  const net = fetch(e.request).then(r => save(e.request, r));
  e.waitUntil(net.catch(() => {}));
  if (!saved) return net;
  return Promise.race([
    net.catch(() => saved),
    new Promise(r => setTimeout(() => r(saved), WAIT)),
  ]);
}

async function asset(e) {
  const c = await caches.open(V);
  const saved = await c.match(e.request);
  const net = fetch(e.request).then(r => save(e.request, r));
  e.waitUntil(net.catch(() => {}));
  return saved || net;
}

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;           // CDN scripts and PeerJS are left alone
  if (r.mode === "navigate") return e.respondWith(page(e));
  if (/\.(woff2|css|js|png|svg|ico|webmanifest)$/.test(u.pathname)) return e.respondWith(asset(e));
});
