// ═══ Demo Kit 2 · engine.js ═══  Registro de instrumentos y render de UNA nota. Corre igual en la página y en los trabajadores.
const INSTR = {}, ORDEN = [];
const CATS = { perc: 'Percusión', bajo: 'Bajo', acomp: 'Acompañamiento', mel: 'Melódico' };
function registerInstrument(d) {
  if (!d || typeof d.play !== 'function' || !d.id) throw new Error('Un instrumento necesita id y play(dk, n, p)');
  d.nombre = d.nombre || d.id; d.cat = CATS[d.cat] ? d.cat : 'mel'; d.params = (d.params || []).map(p => Object.assign({ min: 0, max: 1, def: .5, nombre: p.k }, p)); d.rev = (INSTR[d.id] ? INSTR[d.id].rev : 0) + 1;
  if (!INSTR[d.id]) ORDEN.push(d.id); INSTR[d.id] = d; for (const k of CAL.keys()) if (k.startsWith(d.id + '|')) CAL.delete(k); return d;
}
const CAL = new Map();
const porDefecto = I => { const o = {}; for (const p of I.params) o[p.k] = p.def; return o; };
function hash(s) { let a = 0x811c9dc5; for (let i = 0; i < s.length; i++) { a ^= s.charCodeAt(i); a = Math.imul(a, 16777619); } return a >>> 0; }

// j = {inst, p, m, largo (s), vel 0–1, toma, sabor, pulso (s), de (nota anterior ligada o null)}
function sintetiza(j, sr) {
  const I = INSTR[j.inst]; if (!I) throw new Error('No existe el instrumento ' + j.inst); if (j.sabor === 'dk1' && LEGADO.tiene(j.inst)) return LEGADO.render(j, sr);   // un plugin nuevo no existe en DK 1: suena en Cristal
  const F = SABORES[j.sabor] || SABORES.cristal, p = Object.assign(porDefecto(I), j.p), cola = (typeof I.cola === 'function' ? I.cola(p, j) : I.cola || .3) * Math.max(F.env.r, F.env.d, 1);
  const dk = crearDK(sr, Math.min(I.frases ? 60 : 14, (I.golpe ? 0 : j.largo) + cola + .02), F, hash([j.inst, j.m, j.toma].join('|') + (j.x ? JSON.stringify(j.x) : '')));
  const s = I.play(dk, { m: j.m, f: mtof(j.m), largo: j.largo, vel: j.vel == null ? 1 : j.vel, pulso: j.pulso || .5, de: j.de, x: j.x }, p);
  if (!s || !s.L) throw new Error(I.nombre + ': play() debe devolver una señal');
  const X = F.fin; for (const x of s.R ? [s.L, s.R] : [s.L]) { if (X.bits || X.retiene) { let pk = 0; for (const v of x) if (v > pk) pk = v; else if (-v > pk) pk = -v; const q = Math.pow(2, X.bits - 1) / (pk || 1), H = X.retiene || 1; let v = 0; for (let i = 0; i < x.length; i++) { if (i % H === 0) v = Math.round(x[i] * q) / q; x[i] = v; } }
    const nf = Math.min(x.length, Math.round(.012 * sr)); for (let i = 0; i < nf; i++) x[x.length - 1 - i] *= i / nf; }
  return s;
}
// Volumen parejo: cada instrumento, con sus valores de fábrica, se lleva al mismo nivel en todos los sabores. Así comparas timbre y no volumen.
function nivelDe(inst, lane, sabor, sr) {
  const I = INSTR[inst], k = inst + '|' + (I.golpe ? lane : 0) + '|' + sabor; if (CAL.has(k)) return CAL.get(k);
  const s = sintetiza({ inst, p: {}, m: I.golpe ? lane : (I.ref || 60), largo: I.fijo || 1, vel: 1, toma: 0, sabor, pulso: .5, de: null }, sr), W = Math.round(.12 * sr), R = s.R || s.L; let mx = 0, e = 0, c = 0, h0 = 0, h1 = 0; const kk = 1 - Math.exp(-TAU * 40 / sr);
  for (let i = 0; i < s.L.length; i++) { h0 += kk * (s.L[i] - h0); h1 += kk * (R[i] - h1); const a = s.L[i] - h0, b = R[i] - h1; e += a * a + b * b; if (++c === W) { mx = Math.max(mx, e / c / 2); e = 0; c = 0; } } if (c > W / 4) mx = Math.max(mx, e / W / 2);
  const g = mx > 1e-10 ? .12 * (I.niveles ? I.niveles[lane] || 1 : I.nivel || 1) / Math.sqrt(mx) : 0; CAL.set(k, g); return g;
}
function renderNota(j, sr) {
  const g = nivelDe(j.inst, j.m, j.sabor, sr), s = sintetiza(j, sr), R = s.R || s.L; let fin = s.L.length, malo = 0;
  for (const x of s.R ? [s.L, s.R] : [s.L]) for (let i = 0; i < x.length; i++) { const v = x[i] * g; if (v !== v || v > 1e3 || v < -1e3) { x[i] = 0; malo++; } else x[i] = v; }
  while (fin > 64 && Math.abs(s.L[fin - 1]) < 8e-5 && Math.abs(R[fin - 1]) < 8e-5) fin--;
  return { L: s.L.slice(0, fin), R: s.R ? s.R.slice(0, fin) : null, malo };
}
function instalaPlugin(codigo) { let d = null; new Function('registerInstrument', codigo)(x => { d = x; return x; }); if (!d) throw new Error('El archivo no llamó a registerInstrument({ … })'); return registerInstrument(d); }
