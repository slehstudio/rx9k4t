// Fonte : fonctionne hors connexion (l'app se charge même sans réseau).
const CACHE = "fonte-v5";
const SHELL = ["./", "index.html", "config.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  // Les échanges avec la base Firebase ne passent pas par le cache.
  if (u.hostname.endsWith("googleapis.com") && !u.hostname.startsWith("fonts.")) return;
  const isApp = u.origin === location.origin;
  const cacheable = isApp || u.hostname === "www.gstatic.com" || u.hostname.startsWith("fonts.");
  if (!cacheable) return;
  // Réseau d'abord pour l'app (pour recevoir les mises à jour), cache si hors ligne.
  if (isApp) {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { const c = n.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return n; })));
  }
});
