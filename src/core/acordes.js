// ═══ Demo Kit 2 · acordes.js ═══  Mapa hexagonal de notas y criadero de progresiones (sin pantalla).
// En el mapa, a la derecha de cada nota está su quinta y arriba a la derecha su tercera mayor. Así todo acorde mayor o menor
// son tres hexágonos que se tocan, y dos acordes cercanos comparten notas: por eso caminar corto suena suave.
// (Es la red de Euler, el Tonnetz; la idea de componer sobre hexágonos llegó por el trabajo de Áureo Puerta Carreño.)
const notaHex = (q, r) => ((q * 7 + r * 4) % 12 + 12) % 12;
function crearPanal(cols, filas, tono) {   // la tónica queda al centro
    // hexágonos de punta arriba; x,y en anchos de hexágono, con la fila 0 abajo
  const rc = Math.floor(filas / 2), qc = Math.floor(cols / 2) - Math.floor(rc / 2) - 1, mueve = (tono || 0) - notaHex(qc, rc) + 12, H = [], K = new Map(); for (let r = 0; r < filas; r++) for (let c = 0; c < cols; c++) { const q = c - Math.floor(r / 2) - 1, h = { q, r, pc: (notaHex(q, r) + mueve) % 12, x: c + (r % 2) / 2, y: (filas - 1 - r) * .866 }; H.push(h); K.set(q + ',' + r, h); }
  const T = []; for (const h of H) { const d = K.get((h.q + 1) + ',' + h.r), a = K.get(h.q + ',' + (h.r + 1)), b = K.get((h.q + 1) + ',' + (h.r - 1)); for (const [z, menor] of [[a, false], [b, true]]) if (d && z) T.push({ root: h.pc, menor, hex: [h, z, d], x: (h.x + d.x + z.x) / 3, y: (h.y + d.y + z.y) / 3 }); }
  return { H, T, ancho: cols + .5, alto: (filas - 1) * .866 + 1.155 };
}
const ESCALAS = { 'Mayor': [0, 2, 4, 5, 7, 9, 11], 'Menor': [0, 2, 3, 5, 7, 8, 10], 'Dórica': [0, 2, 3, 5, 7, 9, 10], 'Frigia': [0, 1, 3, 5, 7, 8, 10], 'Lidia': [0, 2, 4, 6, 7, 9, 11], 'Mixolidia': [0, 2, 4, 5, 7, 9, 10] };
const triada = a => [a.root, (a.root + (a.menor ? 3 : 4)) % 12, (a.root + 7) % 12];
// se escribe con bemoles si la escala mayor que tiene las mismas notas lleva bemoles
const esBemol = (tono, escala) => [1, 3, 5, 8, 10].includes((tono + ({ 'Menor': 3, 'Dórica': 10, 'Frigia': 8, 'Lidia': 7, 'Mixolidia': 5 }[escala] || 0)) % 12);
function nombra(a, tono, escala, riqueza) {    // riqueza 0 tríada · 1 séptima · 2 novena (solo si cabe en la escala)
  const S = new Set(ESCALAS[escala].map(x => (x + tono) % 12)), n = (esBemol(tono, escala) || !S.has(a.root) ? PC_FLAT : PC_NAMES)[a.root];      // lo que se sale de la escala, con bemol
  if (!riqueza) return n + (a.menor ? 'm' : '');
  const dom = !a.menor && !S.has((a.root + 11) % 12), nov = riqueza > 1 && S.has((a.root + 2) % 12); return n + (a.menor ? 'm' : dom ? '' : 'maj') + (nov ? '9' : '7');
}
// qué tan natural se siente cada salto de raíz (en semitonos hacia arriba)
const SALTOS = [-.7, .15, .55, .5, .35, 1, -.3, .5, .55, .6, .5, .1];

class Criadero {
  constructor(o) { this.gustan = []; this.fuera = []; Object.assign(this, { tono: 9, escala: 'Menor', largo: 4, aventura: .25, sem: 1 }); this.nace(o); }
  r() { let t = (this.est = (this.est + 0x6D2B79F5) | 0); t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  azar(n) { return Math.floor(this.r() * n); }
  nace(o) { Object.assign(this, o); this.est = Math.imul(this.sem, 2654435761) | 0; this.gen = 0; this.abc(); this.pob = Array.from({ length: 70 }, () => Array.from({ length: this.largo }, () => this.azar(this.A.length))); this.mide(); }
  abc() {   // el alfabeto: los 24 acordes, cada uno con cuánto se sale de la escala (0–3 notas)
    const S = new Set(ESCALAS[this.escala].map(x => (x + this.tono) % 12)); this.A = []; for (let r = 0; r < 12; r++) for (const menor of [false, true]) { const a = { root: r, menor }; a.pcs = triada(a); a.sale = a.pcs.filter(p => !S.has(p)).length; if (this.escala === 'Menor' && r === (this.tono + 7) % 12 && !menor) a.sale = .3; this.A.push(a); }
    const m = !['Mayor', 'Lidia', 'Mixolidia'].includes(this.escala); this.casa = this.A.findIndex(a => a.root === this.tono && a.menor === m); this.dentro = this.A.map((a, i) => a.sale < 1 ? i : -1).filter(i => i >= 0);
  }
  gen1() { return this.r() < .75 ? this.dentro[this.azar(this.dentro.length)] : this.azar(this.A.length); }
  juzga(g) {
    const n = g.length, av = this.aventura; let s = 0, fuera = 0; for (let i = 0; i < n; i++) { const a = this.A[g[i]], b = this.A[g[(i + 1) % n]], com = a.pcs.filter(p => b.pcs.includes(p)).length, d = (b.root - a.root + 12) % 12;
      s += (1 - .55 * av) * SALTOS[d] + (.35 + .5 * av) * (com / 2) * (com === 3 ? -.5 : 1); fuera += a.sale; if (com === 0 && d !== 2 && d !== 10) s -= .35; }
    s /= n; const f = fuera / n; s -= Math.abs(f - av * av * .75) * (1.7 - .9 * av); s += g[0] === this.casa ? .35 : 0; if (!g.includes(this.casa)) s -= .45;                    // que tenga casa
    const u = this.A[g[n - 1]], c = (u.root - this.tono + 12) % 12; if (g[0] === this.casa && g[n - 1] !== this.casa) s += { 7: u.menor ? .12 : .3, 5: .18, 10: .2, 1: .22, 2: .1, 8: .08 }[c] || 0;   // y que den ganas de volver
    const car = { 'Dórica': 9, 'Frigia': 1, 'Lidia': 6, 'Mixolidia': 10 }[this.escala]; if (car != null && g.some(i => this.A[i].pcs.includes((this.tono + car) % 12))) s += .28;      // que se oiga la nota que hace especial al modo
    const dis = new Set(g).size; s -= .22 * Math.max(0, (n === 4 ? 3.6 : 5) - dis); if (n === 8) s += (g[0] === g[4] ? .1 : 0) + (g[1] === g[5] ? .1 : 0) - (g[2] === g[6] && g[3] === g[7] ? .3 : 0);      // pregunta y respuesta
    for (const q of this.gustan) s += .3 * this.parecido(g, q) / this.gustan.length; for (const q of this.fuera) if (this.parecido(g, q) > .7) s -= .8; return s;
  }
  parecido(a, b) { let k = 0; const n = Math.min(a.length, b.length); for (let i = 0; i < n; i++) if (a[i] === b[i]) k++; return k / n; }
  mide() { this.n = this.pob.map(g => ({ g, s: this.juzga(g) })); for (const x of this.n) { let c = 0; for (const y of this.n) if (y !== x && this.parecido(x.g, y.g) >= .75) c++; x.f = x.s - .035 * c; } this.n.sort((a, b) => b.f - a.f); }        // las copias se estorban: se conserva la variedad
  generacion() {
    this.gen++; const V = this.n, el = () => { let m = V[this.azar(V.length)]; for (let i = 0; i < 2; i++) { const q = V[this.azar(V.length)]; if (q.f > m.f) m = q; } return m.g; }, N = V.slice(0, 8).map(x => x.g);
    while (N.length < 70) { const a = el(), b = el(), c = 1 + this.azar(this.largo - 1), g = a.map((v, i) => i < c ? v : b[i]); for (let i = 0; i < g.length; i++) if (this.r() < .09) g[i] = this.gen1(); if (this.r() < .06) g.push(g.shift()); if (this.r() < .05) { const i = this.azar(g.length), j = this.azar(g.length); [g[i], g[j]] = [g[j], g[i]]; } N.push(g); }
    this.pob = N; this.mide();
  }
  mejores(k) { const O = []; for (const x of this.n.slice().sort((a, b) => b.s - a.s)) { if (O.every(y => this.parecido(x.g, y) <= .5)) O.push(x.g); if (O.length === k) break; } return O; }
  escribe(g, riqueza) { return g.map(i => nombra(this.A[i], this.tono, this.escala, riqueza)).join(' | '); }
}
