// Demo Kit 2 · service worker ·  Para que la app instalada abra al instante y sin conexión.
// No hay versión que subir a mano: guarda todo lo que pide index.html como un paquete completo y, cada vez que abres la app, compara en segundo plano
// con lo que hay en línea. Si algo cambió baja otro paquete entero y avisa; el cambio entra cuando la persona acepta o la próxima vez que abra.
// Un paquete nunca se mezcla con otro. Los nombres empiezan con «demokit2-»: Demo Kit 1 vive en el mismo dominio y borra lo que empieza con «dk-».
const PRE = 'demokit2-', GUIA = PRE + 'guia', BASE = new URL('./', self.location).href, PAGINA = BASE + 'index.html';
const EXTRA = ['src/core/worker.js', 'plugins/vidrio_soplado.js', 'assets/logo.svg', 'assets/android-chrome-192x192.png', 'assets/android-chrome-512x512.png'];
const lee = async k => { const r = await (await caches.open(GUIA)).match(BASE + '__' + k); return r ? r.text() : null; };
const anota = async (k, v) => { const c = await caches.open(GUIA); if (v == null) await c.delete(BASE + '__' + k); else await c.put(BASE + '__' + k, new Response(v)); };
const trae = u => fetch(u, { cache: 'no-cache' }), listaDe = html => [...new Set([...html.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<(?:script|link|img)\b[^>]*?\b(?:src|href)="([^"#]+)"/g)].map(m => m[1]).filter(u => !/^(?:[a-z]+:|\/\/)/i.test(u)).concat(EXTRA).map(u => new URL(u, BASE).href))];
const iguales = (a, b) => { if (a.byteLength !== b.byteLength) return false; const x = new Uint8Array(a), y = new Uint8Array(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false; return true; };

// baja el paquete completo. Si es idéntico al que ya hay (viejo), no hace nada y devuelve null
async function baja(viejo) {
  const p = await trae(PAGINA); if (!p.ok) throw new Error('sin página'); const U = listaDe(await p.clone().text()), R = [[PAGINA, p]];
  for (const [u, r] of await Promise.all(U.map(async u => [u, await trae(u)]))) { if (r.ok) R.push([u, r]); else if (/\.(js|css)$/.test(new URL(u).pathname)) throw new Error('falta ' + u); }
  if (viejo) { const c = await caches.open(viejo), n = (await c.keys()).length; let igual = n === R.length; for (const [u, r] of R) { if (!igual) break; const v = await c.match(u); igual = !!v && iguales(await v.arrayBuffer(), await r.clone().arrayBuffer()); } if (igual) return null; }
  const nom = PRE + Date.now().toString(36), c = await caches.open(nom); await Promise.all(R.map(([u, r]) => c.put(u, r))); return nom;
}
async function limpia() { const deja = [GUIA, await lee('actual'), await lee('siguiente')]; for (const k of await caches.keys()) if (k.startsWith(PRE) && !deja.includes(k)) await caches.delete(k); }
async function pasa() { const s = await lee('siguiente'); if (!s) return; await anota('actual', s); await anota('siguiente', null); await limpia(); }
let en = null; const revisa = () => en = en || (async () => { try { const a = await lee('actual'), s = await lee('siguiente'), n = await baja(s || a); if (n) { await anota(a ? 'siguiente' : 'actual', n); await limpia(); } return !!(a && (n || s)); } catch (x) { return false; } finally { en = null; } })();      // sin red no pasa nada

self.addEventListener('install', e => e.waitUntil((async () => { const a = await lee('actual'), n = await baja(a); if (n) await anota(a ? 'siguiente' : 'actual', n); await self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil(limpia().then(() => self.clients.claim())));
self.addEventListener('message', e => { const d = e.data || {}, di = m => e.source && e.source.postMessage(m); if (d.op === 'revisa') e.waitUntil(revisa().then(hay => { if (hay) di({ dk2: 'nueva' }); })); else if (d.op === 'pasa') e.waitUntil(pasa().then(() => di({ dk2: 'lista' }))); });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || !q.url.startsWith(BASE) || q.headers.has('range')) return; u.search = u.hash = ''; const nav = q.mode === 'navigate', cual = u.href === BASE ? PAGINA : u.href; if (nav && cual !== PAGINA) return;
  e.respondWith((async () => {
    // al abrir la app sin otra ventana abierta entra lo nuevo que estuviera esperando
    if (nav && await lee('siguiente') && !(await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).some(c => c.url.startsWith(BASE) && c.id !== e.resultingClientId && c.id !== e.clientId)) await pasa();
    const a = await lee('actual'), r = a && await (await caches.open(a)).match(cual); return r || fetch(q);
  })());
});
