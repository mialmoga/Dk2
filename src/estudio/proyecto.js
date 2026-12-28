// ═══ Demo Kit 2 · estudio/proyecto.js ═══  El proyecto: qué contiene, cómo se cambia, se deshace y se guarda. Sin pantalla.
// Formato «dk2-proyecto» v1: { nombre, sabor, bpm, bombea, sig:[4,4], compases, prog, tono:{raiz, escala, ajusta}, repite, pistas:[…], notas:{idPista:[{b, l, m, v, x?}]}, plugins:{id:código} }
// b y l van en pulsos (negras). Regla de oro: un arreglo de notas nunca se modifica, se reemplaza. Así deshacer es barato y nada se pisa.
const EST = window.EST = { S: null, sel: new Set(), pistaId: null };
{
const { R, VOL, SALA, PAN } = CAB, num = (v, a, b, d) => Number.isFinite(+v) && v !== null && v !== '' ? lim(+v, a, b) : d, txt = (v, n, d) => typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : d;
EST.ESC = Object.assign({ 'Ninguna': null }, ESCALAS, { 'Menor armónica': [0, 2, 3, 5, 7, 8, 11], 'Pentatónica mayor': [0, 2, 4, 7, 9], 'Pentatónica menor': [0, 3, 5, 7, 10], 'Blues': [0, 3, 5, 6, 7, 10] });
EST.SIGS = [[4, 4], [3, 4], [2, 4], [5, 4], [6, 8], [7, 8]];
EST.COLOR = { campana: '#f584d4', pluck: '#63e0c0', cuerda: '#e8c06a', pad: '#7f9bff', supersaw: '#58c4ff', bajo808: '#ff8f5c', reese: '#ffb18c', bateria: '#c9d2e8', guitarra: '#ff7d7d' };
const PAL = ['#8fd3a0', '#d8a7ff', '#ffd36b', '#6fc7ff', '#ff9fb0', '#b7e06a', '#9fe0e0', '#e6b88f'];
let ids = 0; const nid = () => 't' + Date.now().toString(36) + (++ids).toString(36);
const ppcDe = s => s[0] * 4 / s[1]; EST.ppc = () => ppcDe(EST.S.sig); EST.largo = () => EST.S.compases * EST.ppc();

EST.creaPista = (inst, S, o) => { const usados = new Set((S ? S.pistas : []).map(t => t.color)), c = EST.COLOR[inst]; return Object.assign({ id: nid(), inst, nombre: INSTR[inst] ? INSTR[inst].nombre : inst, color: c && !usados.has(c) ? c : PAL.find(x => !usados.has(x)) || PAL[0], p: INSTR[inst] ? porDefecto(INSTR[inst]) : {}, vol: VOL[inst] || .6, sala: SALA[inst] == null ? .2 : SALA[inst], pan: PAN[inst] || 0, mudo: false, solo: false, sabor: null }, o); };
const tonoDe = prog => { const T = crearTerreno(prog); if (!T) return { raiz: 0, escala: 'Ninguna', ajusta: false }; const a = T.A[0], men = a.root === (T.ton + 9) % 12; return { raiz: men ? a.root : T.ton, escala: men ? 'Menor' : 'Mayor', ajusta: false }; }; EST.tonoDe = tonoDe;
EST.vacio = nombre => { const S = { formato: 'dk2-proyecto', v: 1, id: nid(), nombre: nombre || 'Rola nueva', sabor: 'cristal', bpm: 112, bombea: .5, sig: [4, 4], compases: 8, prog: 'Am9 | Fmaj7 | C | G6', repite: true, pistas: [], notas: {}, plugins: {} }; S.tono = tonoDe(S.prog); for (const i of ['campana', 'pad', 'bajo808', 'bateria']) { const t = EST.creaPista(i, S); S.pistas.push(t); S.notas[t.id] = []; } return S; };
// lo que suena en la cabina → un proyecto con sus pistas
EST.desdeCabina = (F, nombre) => { const S = Object.assign(EST.vacio(nombre), { sabor: SABORES[F.sabor] ? F.sabor : 'cristal', bpm: F.bpm, bombea: F.bombea, compases: F.compases, prog: F.prog, pistas: [], notas: {} }); S.tono = tonoDe(S.prog);
  for (const t of F.pistas) { const N = F.notas[t.id] || []; if (!N.length || t.mudo) continue; const q = EST.creaPista(t.inst, S, { p: Object.assign({}, t.p), vol: t.vol, sala: t.sala, pan: t.pan, sabor: t.sabor }); S.pistas.push(q); S.notas[q.id] = N.map(n => Object.assign({}, n)); if (R.codigos.has(t.inst)) S.plugins[t.inst] = R.codigos.get(t.inst); } return S; };
// un archivo de fuera pasa por aquí: solo entra lo que tiene sentido
EST.sanea = o => {
  if (!o || o.formato !== 'dk2-proyecto') throw new Error(o && String(o.format || '').startsWith('demokit') ? 'es de Demo Kit 1; abrir esos proyectos viene más adelante' : 'no es un proyecto de Demo Kit 2');
  const S = EST.vacio(txt(o.nombre, 60, 'Sin nombre')); Object.assign(S, { id: txt(o.id, 40, S.id), sabor: SABORES[o.sabor] ? o.sabor : 'cristal', bpm: num(o.bpm, 40, 240, 112), bombea: num(o.bombea, 0, 1, .5), sig: EST.SIGS.find(s => Array.isArray(o.sig) && s[0] === o.sig[0] && s[1] === o.sig[1]) || [4, 4], compases: Math.round(num(o.compases, 1, 400, 8)), prog: typeof o.prog === 'string' ? o.prog.slice(0, 2000) : '', repite: o.repite !== false, pistas: [], notas: {} });
  const k = o.tono || {}; S.tono = { raiz: Math.round(num(k.raiz, 0, 11, 0)), escala: k.escala in EST.ESC ? k.escala : 'Ninguna', ajusta: !!k.ajusta };
  for (const [i, c] of Object.entries(o.plugins || {}).slice(0, 40)) if (typeof c === 'string' && c.length < 4e5) S.plugins[i] = c;
  for (const t of (Array.isArray(o.pistas) ? o.pistas : []).slice(0, 64)) { if (!t || typeof t.inst !== 'string') continue; const p = {}; for (const [a, v] of Object.entries(t.p || {})) if (Number.isFinite(v)) p[a] = v; const q = EST.creaPista(t.inst, S, { nombre: txt(t.nombre, 40, t.inst), vol: num(t.vol, 0, 1.4, .6), sala: num(t.sala, 0, 1, .2), pan: num(t.pan, -1, 1, 0), mudo: !!t.mudo, solo: !!t.solo, sabor: SABORES[t.sabor] ? t.sabor : null }); if (/^#[0-9a-f]{6}$/i.test(t.color)) q.color = t.color; Object.assign(q.p, p); S.pistas.push(q);
    S.notas[q.id] = ((o.notas || {})[t.id] || []).slice(0, 20000).filter(n => n && Number.isFinite(n.b) && n.b >= 0 && Number.isFinite(n.m)).map(n => { const z = { b: n.b, l: num(n.l, .02, 400, 1), m: Math.round(lim(n.m, 0, 127)), v: num(n.v, .05, 1.2, .8) }; if (n.x && Array.isArray(n.x.n)) { z.x = { g: ['R', 'M', 'X'].includes(n.x.g) ? n.x.g : 'R', n: n.x.n.filter(Number.isFinite).slice(0, 6) }; if (Number.isFinite(n.x.s)) z.x.s = n.x.s; } return z; }).sort((a, b) => a.b - b.b || a.m - b.m); }
  return S; };

// ── historial ── se guarda una foto ligera antes de cada cambio; los arreglos de notas se comparten porque nunca se tocan
const foto = () => { const S = EST.S; return Object.assign({}, S, { tono: Object.assign({}, S.tono), sig: S.sig.slice(), pistas: S.pistas.map(t => Object.assign({}, t, { p: Object.assign({}, t.p) })), notas: Object.assign({}, S.notas), plugins: Object.assign({}, S.plugins) }); };
let tx = null, atras = [], adelante = [], marca = '', cuando = 0;
EST.abre = () => { if (!tx) tx = foto(); };
EST.cierra = (que, etiqueta) => { if (!tx) return; const ya = performance.now(); if (!(etiqueta && etiqueta === marca && ya - cuando < 900)) { atras.push(tx); if (atras.length > 150) atras.shift(); } marca = etiqueta || ''; cuando = ya; adelante = []; tx = null; EST.toca(que); };
EST.aborta = () => { if (!tx) return; EST.S = tx; tx = null; EST.sel = new Set(); EST.pinta(); };
EST.cambia = (que, fn, etiqueta) => { EST.abre(); fn(EST.S); EST.cierra(que, etiqueta); };
const vuelve = (de, a) => { if (tx) EST.aborta(); if (!de.length) return false; a.push(foto()); const V = EST.S, N = EST.S = de.pop(); EST.sel = new Set(); marca = ''; if (!EST.pista()) EST.pistaId = N.pistas.length ? N.pistas[0].id : null; EST.toca(firmaDe(V) !== firmaDe(N) || V.bpm !== N.bpm || V.compases !== N.compases || String(V.sig) !== String(N.sig) ? 'todo' : 'notas'); EST.repinta(); return true; };
EST.deshacer = () => vuelve(atras, adelante); EST.rehacer = () => vuelve(adelante, atras); EST.puede = () => [atras.length > 0, adelante.length > 0]; EST.olvida = () => { atras = []; adelante = []; tx = null; marca = ''; };
EST.pista = () => EST.S.pistas.find(t => t.id === EST.pistaId) || null;
EST.notas = () => EST.S.notas[EST.pistaId] || [];
EST.pon = (arr, id) => { EST.S.notas[id || EST.pistaId] = arr.sort((a, b) => a.b - b.b || a.m - b.m); };
EST.crece = () => { let f = 0; for (const t of EST.S.pistas) for (const n of EST.S.notas[t.id] || []) if (n.b + .01 > f) f = n.b + .01; const c = Math.ceil(f / EST.ppc()); if (c > EST.S.compases) { EST.S.compases = Math.min(400, c); return true; } return false; };       // escribir más allá del final alarga la rola

// lo que oye el reproductor. Con tramo en bucle, solo ese pedazo
EST.bucle = null; EST.cursor = 0;
EST.foto = arranca => { const S = EST.S, q = EST.ppc(), T = S.compases * q, B = EST.bucle && EST.bucle[0] < T ? [EST.bucle[0], Math.min(T, EST.bucle[1])] : null, pistas = S.pistas.filter(t => INSTR[t.inst]), notas = {}; for (const t of pistas) { const N = S.notas[t.id] || []; notas[t.id] = B ? N.filter(n => n.b >= B[0] - 1e-6 && n.b < B[1] - 1e-6).map(n => Object.assign({}, n, { b: Math.max(0, n.b - B[0]) })) : N.filter(n => n.b < T); }
  const a = B ? B[0] : 0, L = B ? B[1] - B[0] : T, c = EST.cursor - a; return { sabor: S.sabor, bpm: S.bpm, bombea: S.bombea, compases: S.compases, largo: L, desde: a, arranca: arranca && c >= 0 && c < L ? c : 0, prog: S.prog, sig: S.sig, repite: B ? true : S.repite, pistas, notas }; };

// acordes en el compás del proyecto
let ck = '', ca = []; EST.acordes = () => { const S = EST.S, q = EST.ppc(), k = S.prog + '|' + S.compases + '|' + q; if (k !== ck) { ck = k; ca = progresion(S.prog, S.compases).acordes.map(a => Object.assign({}, a, { b: Math.floor(a.b / 4 + 1e-9) * q + (a.b % 4) * q / 4, l: a.l * q / 4 })); } return ca; };
EST.acordeEn = b => { for (const a of EST.acordes()) if (b >= a.b - 1e-6 && b < a.b + a.l - 1e-6) return a; return null; };
EST.enEscala = () => { const e = EST.ESC[EST.S.tono.escala]; return e ? new Set(e.map(x => (x + EST.S.tono.raiz) % 12)) : null; };
EST.encaja = m => { const e = EST.S.tono.ajusta && EST.enEscala(); if (!e) return m; for (let d = 0; d < 7; d++) { if (e.has(((m - d) % 12 + 12) % 12)) return m - d; if (e.has((m + d) % 12)) return m + d; } return m; };
// una nota nueva en la guitarra es un rasgueo: el acorde de esa raíz que cabe en la escala (o el de la progresión, si coincide)
EST.rasgueo = (m, b) => { const a = EST.acordeEn(b); if (a && a.root === m % 12) return { g: 'R', n: voicingChord(a, 6) }; const e = EST.enEscala(); return { g: 'R', n: voicingChord({ root: m % 12, bass: null, ivs: [0, e && !e.has((m + 4) % 12) && e.has((m + 3) % 12) ? 3 : 4, 7] }, 6) }; };
// escribe en una pista algo que sigue la progresión: patrón de guitarra, raíces de bajo o acordes completos
EST.rellena = (t, patron) => { const I = INSTR[t.inst], A = EST.acordes(), N = []; if (!A.length || I.golpe) return 0; if (t.inst === 'guitarra') N.push(...acompana(A, { patron: patron || 'balada', hum: .5, retardo: 0, mano: Math.round(t.p.mano || 0), bpm: EST.S.bpm }).map(n => Object.assign({}, n))); else if (I.cat === 'bajo') for (const a of A) N.push({ b: redondea(a.b), l: redondea(a.l * .95), m: 28 + ((a.root - 4 + 12) % 12), v: 1 }); else { let pv = 62; for (const a of A) { const v = voiceChord(a, pv, 'suave'); pv = v.mean; for (const m of v.ms) N.push({ b: redondea(a.b), l: redondea(a.l * .97), m, v: .8 }); } } EST.pon(N, t.id); return N.length; };

// ── biblioteca ── cada proyecto se guarda solo en este navegador (IndexedDB)
const BD = { mem: new Map(), db: null, async listo() { if (this.db || this.falla) return this.db; try { this.db = await new Promise((ok, mal) => { const q = indexedDB.open('demokit2', 1); q.onupgradeneeded = () => q.result.createObjectStore('proyectos', { keyPath: 'id' }); q.onsuccess = () => ok(q.result); q.onerror = () => mal(q.error); q.onblocked = () => mal(new Error('ocupado')); }); } catch (x) { this.falla = true; } return this.db; },
  async op(modo, fn) { const d = await this.listo(); if (!d) return null; return new Promise((ok, mal) => { const t = d.transaction('proyectos', modo), q = fn(t.objectStore('proyectos')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => mal(t.error); }); },
  async pon(o) { if (await this.listo()) await this.op('readwrite', s => s.put(o)); else this.mem.set(o.id, o); }, async todos() { return (await this.listo()) ? this.op('readonly', s => s.getAll()) : [...this.mem.values()]; }, async lee(id) { return (await this.listo()) ? this.op('readonly', s => s.get(id)) : this.mem.get(id); }, async borra(id) { if (await this.listo()) await this.op('readwrite', s => s.delete(id)); else this.mem.delete(id); } };
EST.BD = BD; let tg, sucio = false; EST.guardado = 'Guardado';
EST.guarda = ya => { sucio = true; EST.guardado = 'Guardando…'; clearTimeout(tg); const va = async () => { if (!sucio || !EST.S) return; sucio = false; const S = EST.S; try { await BD.pon({ id: S.id, nombre: S.nombre, fecha: Date.now(), S: JSON.parse(JSON.stringify(S)) }); EST.guardado = BD.falla ? 'Solo en memoria' : 'Guardado'; try { localStorage.setItem('demokit2-ultimo', S.id); } catch (x) {} } catch (x) { EST.guardado = 'No se pudo guardar'; } if (EST.pintaGuardado) EST.pintaGuardado(); }; if (ya) return va(); tg = setTimeout(va, 700); if (EST.pintaGuardado) EST.pintaGuardado(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && EST.S) EST.guarda(true); });
}
