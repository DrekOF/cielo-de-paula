/* El cielo de Paula: modo sin señal.
   Si cambias fotos, fuente o canción, sube el número de VERSION para que los teléfonos descarguen todo de nuevo. */
const VERSION = 'cielo-1';
const BASE = ['./', 'img/luna.jpg', 'img/nosotros.jpg', 'img/recuerdo.jpg', 'img/cumple.jpg', 'img/sobrina.jpg', 'img/juntos.jpg', 'fonts/fraunces.woff2', 'fonts/fraunces-cursiva.woff2'];
const CANCION = 'audio/cancion.mp3';
const abs = u => new URL(u, self.registration.scope).href;

async function completar() {
  const c = await caches.open(VERSION);
  for (const u of [...BASE, CANCION]) {
    if (await c.match(abs(u))) continue;
    try { const r = await fetch(abs(u), { cache: 'no-store' }); if (r.status === 200) await c.put(abs(u), r); } catch (_) {}
  }
  let listo = true; for (const u of BASE) if (!(await c.match(abs(u)))) listo = false;
  return { cielo: 1, listo, cancion: !!(await c.match(abs(CANCION))) };
}
self.addEventListener('install', e => { e.waitUntil(completar().then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
  await self.clients.claim(); })()); });
self.addEventListener('message', e => { if (e.data === 'completar') e.waitUntil(completar().then(d => e.source && e.source.postMessage(d))); });

/* Los reproductores piden el audio por trozos; se los servimos desde la copia guardada. */
async function trozo(req, res) {
  const h = req.headers.get('range'); if (!h) return res;
  const m = /bytes=(\d*)-(\d*)/.exec(h); if (!m) return res;
  const buf = await res.arrayBuffer(), n = buf.byteLength;
  let a = m[1] ? +m[1] : n - (+m[2] || 0), b = m[1] && m[2] ? +m[2] : n - 1; b = Math.min(b, n - 1); a = Math.max(0, a);
  if (a > b) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
  return new Response(buf.slice(a, b + 1), { status: 206, statusText: 'Partial Content', headers: {
    'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${a}-${b}/${n}`, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes' } });
}
const conTope = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('lento')), ms))]);

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const clave = req.mode === 'navigate' || url.pathname.endsWith('/index.html') ? abs('./') : url.origin + url.pathname;
    const guardada = await c.match(clave);
    if (url.pathname.endsWith('/' + CANCION)) return guardada ? trozo(req, guardada) : fetch(req);
    if (clave === abs('./')) {
      /* La página: primero la red (para ver tus cambios); si no hay señal o va lenta, la copia guardada. */
      try { const r = await conTope(fetch(req, { cache: 'no-store' }), guardada ? 2500 : 20000); if (r.status === 200) c.put(clave, r.clone()); return r; }
      catch (_) { if (guardada) return guardada; throw _; }
    }
    if (guardada) return guardada;
    const r = await fetch(req); if (r.status === 200) c.put(clave, r.clone()); return r;
  })());
});
