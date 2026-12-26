/* Tiene una copia della pagina di accesso, così il gestionale si apre anche senza rete. Programma e dati non passano da qui. */
const NOME = 'gourmet-156585cd80', FILE = ['./', 'config.js', 'manifest.json', 'icona-180.png', 'icona-192.png', 'icona-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('gourmet-') && n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  // Lettore di PDF: la versione sta nel nome della cartella, quindi basta scaricarlo una volta
  if (u.pathname.includes('/pdfjs-')) return e.respondWith(caches.open('lettore-pdf').then(async c => {
    const x = await c.match(e.request.url);
    if (x) return x;
    const r = await fetch(e.request.url);
    if (r.ok) await c.put(e.request.url, r.clone());
    return r;
  }));
  const copia = () => caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true, cacheName: NOME });
  e.respondWith((async () => {
    try {
      const r = await fetch(e.request.url, { cache: 'no-cache', signal: AbortSignal.timeout(5000) });
      if (r.ok) { const c = await caches.open(NOME); await c.put(e.request.mode === 'navigate' ? './' : e.request.url, r.clone()); return r; }
      return (await copia()) || r;
    } catch (_) { return (await copia()) || Response.error(); }
  })());
});
