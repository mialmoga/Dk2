// ═══ Demo Kit 2 · eco.js ═══  Ecosistema de melodías (sin pantalla). Nace del prototipo «Ecología de melodías» de Brujo.
// Cada criatura es una frase corta con un papel (bajo, melodía, ritmo…). Vive si cabe en el acorde, combina con sus vecinas y deja respirar.
// Compite solo contra las de su mismo papel: así nunca se come una familia a las demás y siempre hay capas.
// Tiempo en «tics» (1/4 de pulso, 16 por compás). Genes: 16 alturas (−1 = silencio) sobre la base de su papel, o 16 golpes si es ritmo.
const PAPELES = {
  bajo:    { nombre: 'Bajo',    color: '#ff8f5c', inst: ['bajo808', 'reese'], paso: 2, base: 28, alto: 12, dens: .3,  max: 7,  cupo: 10, raiz: true, salto: 5 },
  cama:    { nombre: 'Colchón', color: '#7f9bff', inst: ['pad', 'supersaw'],  paso: 2, base: 62, alto: 14, dens: .16, max: 16, cupo: 9, acorde: true, salto: 4 },
  cuerda:  { nombre: 'Cuerda',  color: '#e8c06a', inst: ['cuerda'],           paso: 2, base: 45, alto: 19, dens: .62, max: 5,  cupo: 10, salto: 6, tonos: 4 },
  pluck:   { nombre: 'Pluck',   color: '#63e0c0', inst: ['pluck'],            paso: 1, base: 67, alto: 17, dens: .55, max: 1,  cupo: 10, salto: 5, tonos: 4 },
  melodia: { nombre: 'Melodía', color: '#f584d4', inst: ['campana'],          paso: 2, base: 69, alto: 17, dens: .4,  max: 4,  cupo: 12, salto: 4, tonos: 4 },
  guitarra:{ nombre: 'Guitarrita', color: '#ff7d7d', inst: ['guitarra'],      paso: 2, golpes: [0, 0, 1, 2, 3, 3, 4, 5, 6, 7, 8, 9], mano: true, dens: .58, max: 8, cupo: 7 },
  ritmo:   { nombre: 'Ritmo',   color: '#c9d2e8', inst: ['bateria'],          paso: 1, golpes: [0, 1, 2, 3, 3, 4, 6, 7], dens: .62, max: 1, cupo: 9 } };
const GENES = 16, VECINO = .19;
// qué tan bien suenan dos notas a la vez, por distancia en semitonos (tabla del prototipo; el unísono rinde poco para evitar clones)
const CONSUENA = [.15, -1, -.35, .7, .8, .6, -.8, 1, .6, .7, 0, -.6];
// dónde le queda a cada golpe dentro del compás (tic 0–15)
const GUSTO = { 0: t => ({ 0: 1, 8: .6, 10: .55, 6: .35, 14: .2 })[t] ?? (t === 4 || t === 12 ? -.9 : -.45), 1: t => t === 4 || t === 12 ? 1 : t === 15 || t === 7 ? .05 : -.6, 2: t => t === 4 || t === 12 ? .75 : -.6, 3: t => t % 2 ? .22 : .5, 4: t => t === 14 || t === 6 ? .6 : t % 4 === 2 ? .45 : -.4, 6: t => t > 12 ? .3 : -.5, 7: t => t % 2 || t === 6 ? .38 : -.15 };

// golpes de la criatura guitarrista y dónde le quedan (i = corchea dentro del compás, 0–7)
const TOQUES = ['B', 'B5', 'D', 'U', 'C', 'S', 'M', 'X', 'N3', 'N21'];
const GUSTO_G = [i => ({ 0: 1, 4: .55 })[i] ?? -.4, i => ({ 4: .8, 0: .1 })[i] ?? -.35, i => i % 2 ? -.35 : i ? .5 : .8, i => i % 2 ? .6 : -.5, i => i === 2 || i === 6 ? .65 : i % 2 ? .25 : -.2, i => i % 2 ? .3 : .25, i => i === 2 || i === 6 ? .5 : i % 2 ? .3 : -.5, i => i === 2 || i === 6 ? .3 : -.4, i => i % 2 ? .45 : .15, i => i % 2 ? .35 : .3];

// El terreno: la progresión escrita, con la escala que le toca a cada acorde
function crearTerreno(texto) {
  const lim16 = progresion(texto, 1).acordes.length ? String(texto).split('|').filter(x => x.trim()).length : 0; if (!lim16) return null;
  let compases = lim16; if (compases % 2) compases *= 2; while (compases < 4) compases *= 2; compases = Math.min(16, compases);
  const A = progresion(texto, compases).acordes; if (!A.length) return null; const MAYOR = [0, 2, 4, 5, 7, 9, 11]; let mejor = -1, ton = 0;
  for (let r = 0; r < 12; r++) { let s = (A[0].root === r || A[0].root === (r + 9) % 12) ? .5 : 0; for (const a of A) for (const p of a.pcs) if (MAYOR.includes((p - r + 12) % 12)) s++; if (s > mejor) { mejor = s; ton = r; } }
  const tics = compases * 16, de = new Uint8Array(tics); A.forEach((a, k) => { for (let t = Math.round(a.b * 4); t < Math.min(tics, Math.round((a.b + a.l) * 4)); t++) de[t] = k;
    const E = new Set(MAYOR.map(x => (x + ton) % 12)); for (const p of a.pcs) if (!E.has(p)) { for (const v of [(p + 1) % 12, (p + 11) % 12]) if (!a.pcs.includes(v)) E.delete(v); E.add(p); }
    a.cerca = new Uint8Array(128); a.tono = new Uint8Array(128); for (let m = 0; m < 128; m++) { a.tono[m] = a.pcs.includes(m % 12) ? 1 : 0; for (let d = 0; d < 12; d++) { if (E.has(((m - d) % 12 + 12) % 12)) { a.cerca[m] = m - d; break; } if (E.has((m + d) % 12)) { a.cerca[m] = m + d; break; } } } });
  return { id: texto + '|' + compases, compases, tics, A, de, ton };
}

class Ecosistema {
  constructor(sem, terreno) { this.terreno = terreno; this.caos(sem); }
  r() { let t = (this.est = (this.est + 0x6D2B79F5) | 0); t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  azar(n) { return Math.floor(this.r() * n); }
  gen1(P) { return this.r() > P.dens * 1.15 ? -1 : P.golpes ? P.golpes[this.azar(P.golpes.length)] : this.azar(P.alto + 1); }
  cria(papel, x, y, g) { const P = PAPELES[papel]; return Object.assign({ id: ++this.ids, papel, x, y, vx: (this.r() - .5) * .012, vy: (this.r() - .5) * .012, e: 1, edad: 0, max: 40 + this.azar(70), apt: 0, arm: 0, mimo: 0, fijo: false, tuya: 0 }, g || { n: Array.from({ length: GENES }, () => this.gen1(P)), inst: P.inst[this.azar(P.inst.length)], lin: ++this.lins }); }
  caos(sem) { this.sem = sem; this.est = Math.imul(sem, 2654435761) | 0; this.ids = 0; this.lins = 0; this.gen = 0; this.hist = []; this.orgs = []; this.muros = this.muros || []; for (const p in PAPELES) for (let i = 0; i < PAPELES[p].cupo; i++) this.orgs.push(this.cria(p, this.r(), this.r())); this.evalua(); }

  // de genes a notas reales sobre el terreno: [{t, m, l}] y qué suena en cada tic
  lee(o) {
    const T = this.terreno; if (o.leido === T.id) return o; const P = PAPELES[o.papel], N = T.tics, ev = [], son = new Int16Array(N).fill(-1);
    for (let t = 0; t < N; t += P.paso) { const g = o.n[(t / P.paso) % GENES]; if (g < 0) continue; if (P.golpes) { let l = P.paso; if (P.mano) while (l < 16 && t + l < N && T.de[t + l] === T.de[t]) l += P.paso; ev.push({ t, m: g, l }); son[t] = g; continue; }
      const a = T.A[T.de[t]], b = P.raiz ? P.base + ((a.root - P.base) % 12 + 12) % 12 - (g > 7 ? 12 : 0) : P.base; let l = P.paso; while (l < P.max && t + l < N && o.n[((t + l) / P.paso) % GENES] < 0 && T.de[t + l] === T.de[t]) l += P.paso;
      const m = a.cerca[b + g]; ev.push({ t, m, l }); for (let k = 0; k < l && t + k < N; k++) son[t + k] = m; }
    o.ev = ev; o.son = son; o.ini = new Uint8Array(N); for (const e of ev) o.ini[e.t] = 1; o.leido = T.id; return o;
  }
  cruza(a, b) { const L = (p, q, c) => (q.x - p.x) * (c.y - p.y) - (q.y - p.y) * (c.x - p.x); for (const m of this.muros) for (let i = 1; i < m.length; i++) { const c = m[i - 1], d = m[i]; if (L(a, b, c) * L(a, b, d) < 0 && L(c, d, a) * L(c, d, b) < 0) return true; } return false; }

  propio(o) {   // lo que depende solo de ella
    const P = PAPELES[o.papel], T = this.terreno, n = o.n; let k = 0, rep = 0, mitad = 0; for (let i = 0; i < GENES; i++) if (n[i] >= 0) k++; if (!k) return -1.5;
    const d = k / GENES, aire = 1 - Math.min(1.6, Math.abs(d - P.dens) / (P.dens * .55)); let s = .3 * aire;
    for (let i = 0; i < 8; i++) { if (n[i] >= 0 || n[i + 8] >= 0) { mitad++; if (n[i] === n[i + 8]) rep++; } } rep = mitad ? rep / mitad : 0; s += .16 * (1 - Math.abs(rep - .6) / .6);      // que se recuerde, sin ser un disco rayado
    if (P.mano) { let g = 0; const dis = new Set(); for (let i = 0; i < GENES; i++) if (n[i] >= 0) { g += GUSTO_G[n[i]](i % 8); dis.add(n[i]); } return s + g / k + (n[0] === 0 || n[0] === 2 ? .3 : -.2) - .1 * Math.max(0, 3 - dis.size) - .1 * Math.max(0, dis.size - 5); }
    if (P.golpes) { let g = 0; for (let i = 0; i < GENES; i++) if (n[i] >= 0) g += GUSTO[n[i]](i); return s + g / k + (n[0] === 0 ? .15 : 0); }
    let ac = 0, w = 0, sal = 0, ns = 0, pv = null; const dist = new Set();
    for (const e of o.ev) { const p = e.t % 16, f = p === 0 ? 1 : p === 8 ? .75 : p % 4 === 0 ? .5 : .2, ton = T.A[T.de[e.t]].tono[e.m]; ac += f * (ton ? 1 : p % 4 === 0 ? -.8 : 0); w += f; if (pv != null) { const x = Math.abs(e.m - pv); sal += x > P.salto ? Math.min(2, (x - P.salto) / 5) : 0; ns++; } pv = e.m; dist.add(e.m); }
    s += .55 * ac / w - .22 * (ns ? sal / ns : 0); if (P.tonos && dist.size < P.tonos) s -= .14 * (P.tonos - dist.size); if (P.raiz) s += n[0] === 0 ? .4 : n[0] < 0 ? -.3 : 0; if (o.papel === 'cama') s += n[0] >= 0 ? .2 : -.2; return s;
  }
  par(o, b) {   // cómo se llevan dos vecinas
    const T = this.terreno, A = PAPELES[o.papel], B = PAPELES[b.papel]; let s = 0, k = 0, junto = 0, tot = 0;
    if (A.mano || B.mano) { for (let t = 0; t < T.tics; t++) if (o.ini[t]) { tot++; if (b.ini[t]) junto++; } if (!tot) return { v: 0, c: null }; const f = junto / tot, rit = A.golpes && !A.mano || B.golpes && !B.mano; return { v: o.papel === b.papel ? .1 - .2 * f : rit ? .22 * f : .26 * (1 - f), c: null }; }      // la guitarra se amarra al ritmo y le deja huecos a las demás
    if (A.golpes || B.golpes) { if (A.golpes && B.golpes) { for (let t = 0; t < 16; t++) if (o.son[t] >= 0) { tot++; if (o.son[t] === b.son[t]) junto++; } return { v: tot ? .15 - .5 * junto / tot : 0, c: null }; }
      const r = A.golpes ? o : b, m = A.golpes ? b : o; for (let t = 0; t < T.tics; t++) if (m.ini[t]) { tot++; if (r.son[t] === 0 || r.son[t] === 1) junto++; } return { v: tot ? (m.papel === 'bajo' ? .5 : .1) * junto / tot : 0, c: null }; }
    for (let t = 0; t < T.tics; t++) { if (o.ini[t]) { tot++; if (b.ini[t]) junto++; } const x = o.son[t], y = b.son[t]; if (x < 0 || y < 0) continue; if (!o.ini[t] && !b.ini[t]) continue; const d = Math.abs(x - y); let v = CONSUENA[d % 12]; if (d < 3 && o.papel !== b.papel) v -= .3; s += v; k++; }
    const c = k ? s / k : 0, hueco = tot ? 1 - junto / tot : 0; return { v: .6 * c * Math.min(1, k / 6) + .28 * hueco, c: k ? c : null };       // premia entrar en los huecos de la otra
  }
  evalua() {
    const O = this.orgs; for (const o of O) this.lee(o); let ga = 0;
    for (const o of O) { let s = 0, w = 0, c = 0, nc = 0, pj = null, dj = 9; for (const b of O) { if (b === o) continue; const d = Math.hypot(o.x - b.x, o.y - b.y); if (d > VECINO * 1.7 || this.cruza(o, b)) continue; if (b.papel === o.papel && d - b.e * .05 < dj) { dj = d - b.e * .05; pj = b; } if (d > VECINO) continue; const q = this.par(o, b); s += q.v; w++; if (q.c != null) { c += q.c; nc++; } }
      o.pareja = pj; o.arm = nc ? c / nc : 0; ga += o.arm; o.apt = this.propio(o) + (w ? s / w : 0) + (o.mimo > 0 ? .5 : 0); }
    this.arm = ga / O.length;
  }
  hijo(a, b) {
    const P = PAPELES[a.papel], c = 1 + this.azar(GENES - 1), n = a.n.map((v, i) => i < c ? v : b.n[i]); let tu = a.tuya * c / GENES + b.tuya * (1 - c / GENES);
    for (let i = 0; i < GENES; i++) if (this.r() < .045) { n[i] = this.r() < .5 && n[i] >= 0 && !P.golpes ? lim(n[i] + this.azar(7) - 3, 0, P.alto) : this.gen1(P); tu *= 1 - 1 / GENES; }
    const q = this.r(); if (q < .05) for (let i = 0; i < 8; i++) n[i + 8] = n[i]; else if (q < .08) n.unshift(n.pop()); else if (q < .12 && !P.golpes) { const k = this.azar(5) - 2; for (let i = 0; i < GENES; i++) if (n[i] >= 0) n[i] = lim(n[i] + k, 0, P.alto); }
    return { n, inst: this.r() < .06 ? P.inst[this.azar(P.inst.length)] : a.inst, lin: a.lin, tuya: tu };
  }
  junto(o, g) { const c = this.cria(o.papel, lim(o.x + (this.r() - .5) * .16, .02, .98), lim(o.y + (this.r() - .5) * .16, .02, .98), g); if (this.cruza(o, c)) { c.x = o.x; c.y = o.y; } return c; }
  generacion() {
    this.gen++; this.evalua(); const nuevas = [];
    for (const p in PAPELES) {
      const P = PAPELES[p]; let F = this.orgs.filter(o => o.papel === p); const media = F.reduce((s, o) => s + o.apt, 0) / (F.length || 1);
      for (const o of F) { o.edad++; if (o.mimo > 0) o.mimo--; o.e = Math.min(2.2, o.e + (o.apt - media) * .42 - .006); if (o.fijo) o.e = Math.max(o.e, .9); if (o.e > 1.55) { o.e -= .75; nuevas.push(this.junto(o, this.hijo(o, o.pareja || o))); } }
      F = F.filter(o => o.fijo || o.e > 0 && o.edad < o.max).concat(nuevas.splice(0)); const tope = Math.round(P.cupo * 1.35);
      if (F.length > tope) F = F.sort((a, b) => (b.fijo - a.fijo) || (b.e - a.e)).slice(0, Math.max(tope, F.filter(o => o.fijo).length));
      while (F.length < P.cupo * .85) { const a = F.length ? F.reduce((m, o) => { const q = F[this.azar(F.length)]; return q.apt > m.apt ? q : m; }, F[this.azar(F.length)]) : null; F.push(a && this.r() < .8 ? this.cria(p, this.r(), this.r(), this.hijo(a, F[this.azar(F.length)])) : this.cria(p, this.r(), this.r())); }
      this.orgs = this.orgs.filter(o => o.papel !== p).concat(F);
    }
    // espacio personal: las del mismo papel se apartan un poco, así cada zona del mapa tiene de todo
    for (const o of this.orgs) { let ax = 0, ay = 0; for (const b of this.orgs) { if (b === o || b.papel !== o.papel) continue; const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy); if (d < .26 && d > 1e-6) { ax += dx / d * (1 - d / .26); ay += dy / d * (1 - d / .26); } } ax += (o.x < .1) - (o.x > .9); ay += (o.y < .1) - (o.y > .9); o.vx = lim(o.vx * .96 + ax * .0012, -.012, .012); o.vy = lim(o.vy * .96 + ay * .0012, -.012, .012); }
    for (const o of this.orgs) { if (o.fijo) continue; const q = { x: o.x + o.vx, y: o.y + o.vy }; if (this.cruza(o, q)) { o.vx *= -1; o.vy *= -1; } else { o.x = q.x; o.y = q.y; } if (o.x < .02 || o.x > .98) { o.vx *= -1; o.x = lim(o.x, .02, .98); } if (o.y < .02 || o.y > .98) { o.vy *= -1; o.y = lim(o.y, .02, .98); } }
    for (const o of this.orgs) this.lee(o); this.hist.push(this.arm); if (this.hist.length > 400) this.hist = this.hist.filter((_, i) => i % 2);
  }
  // quién suena: por papel, la más cercana al oído; si ya sonaba y sigue dentro, se queda (para que la música no brinque)
  oye(oido) { const v = {}; for (const o of this.orgs) { const d = Math.hypot(o.x - oido.x, o.y - oido.y); if (d > oido.r) { o.suena = false; continue; } const q = d - (o.suena ? .1 : 0) - (o.fijo ? .05 : 0); if (!v[o.papel] || q < v[o.papel].q) v[o.papel] = { o, q }; } for (const o of this.orgs) o.suena = false; const L = Object.values(v).map(x => x.o); for (const o of L) o.suena = true; return L; }
  // criaturas → pistas de notas (pulsos), listas para tocar, cosechar o exportar
  partitura(L, manos) {
    const T = this.terreno, S = {}; for (const o of L) { this.lee(o); const P = PAPELES[o.papel], A = S[o.inst] = S[o.inst] || [];
      if (P.mano) { const pf = PERF[MANOS[(manos || {}).mano] || 'infante']; for (const e of o.ev) { const i = e.t % 16; A.push(nota1(e.t / 4 + (e.t % 4 ? .012 : 0), golpe(TOQUES[e.m], voicingChord(T.A[T.de[e.t]], 6), i === 0 ? 1 : i % 4 === 0 ? .85 : .68, pf, e.l / 4, .5))); } continue; }
      for (const e of o.ev) { const p = e.t % 16, v = P.golpes ? (e.m === 3 ? (p % 4 ? .55 : .8) : p % 8 === 0 || p === 4 || p === 12 ? 1 : .75) : p % 8 === 0 ? 1 : p % 4 === 0 ? .85 : .68, b = e.t / 4, l = P.golpes ? .25 : redondea(e.l / 4 * (o.papel === 'cama' ? .98 : .92));
        A.push({ b, l, m: e.m, v }); if (P.acorde) { const a = T.A[T.de[e.t]]; let k = 0; for (let m = e.m - 3; m > e.m - 20 && k < 3; m--) if (a.tono[m]) { A.push({ b, l, m, v: v * .85 }); k++; m -= 2; } } } }
    for (const k in S) S[k].sort((a, b) => a.b - b.b || a.m - b.m); return S;
  }
  cambiaTerreno(T) { this.terreno = T; this.evalua(); }
  foto() { const c = o => { const q = Object.assign({}, o); for (const k of ['pareja', 'ev', 'son', 'ini', 'leido', 'suena']) delete q[k]; return q; }; return { v: 1, sem: this.sem, est: this.est, ids: this.ids, lins: this.lins, gen: this.gen, hist: this.hist, muros: this.muros, orgs: this.orgs.map(c) }; }
  revela(f) { if (!f || f.v !== 1 || !Array.isArray(f.orgs) || !f.orgs.every(o => PAPELES[o.papel] && Array.isArray(o.n) && o.n.length === GENES)) throw new Error('ese mundo no se puede leer'); Object.assign(this, JSON.parse(JSON.stringify(f))); this.evalua(); }
}
