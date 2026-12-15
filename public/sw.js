// Guarda os arquivos dos jogos no celular: abre rápido e funciona até com internet fraca.
const V = 'mjf-v1';
self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const estatico = /\.(js|css|png|webmanifest)$/.test(u.pathname);
  if (estatico) { // arquivo de jogo: usa o guardado e atualiza por trás
    e.respondWith(caches.open(V).then(async (c) => { const h = await c.match(e.request); const n = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => h); return h || n; }));
  } else { // página: tenta a rede, se cair usa a guardada
    e.respondWith(fetch(e.request).then((r) => { const cp = r.clone(); caches.open(V).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
  }
});
