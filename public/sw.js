// Guarda os arquivos no celular só para quando a internet cair.
// Código e páginas vêm sempre da rede (versão nova na hora); imagens e sons usam o guardado.
const V = 'mjf-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  const midia = /\.(png|webp|jpg|jpeg|gif|svg|mp3|ogg|wav)$/.test(u.pathname);
  if (midia) { // imagem/som: usa o guardado e atualiza por trás
    e.respondWith(caches.open(V).then(async (c) => { const h = await c.match(e.request); const n = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => h); return h || n; }));
  } else { // página e código: sempre a versão nova; sem internet, usa a guardada
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(V).then((c) => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request)));
  }
});
