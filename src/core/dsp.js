// ═══ Demo Kit 2 · dsp.js ═══  La caja de herramientas que recibe cada instrumento (dk).
// Todo trabaja sobre la nota completa: cada herramienta crea o transforma una señal {L, R}. R es null mientras la señal es mono.
// Un control puede ser un número o una función del tiempo en segundos: cut: t => 400 + 3000*Math.exp(-t*6)
// El SABOR (flavors.js) vive aquí adentro: osciladores, filtros, saturación, envolventes y ruido cambian de comportamiento,
// así que cualquier plugin hecho con estas piezas cambia de sonido sin saberlo.
const BL = 32, TAU = Math.PI * 2, SINE = new Float32Array(4098);      // un punto de más: una fase negativa minúscula redondea a 1 exacto
for (let i = 0; i < 4098; i++) SINE[i] = Math.sin(TAU * i / 4096);
const sin1 = p => { p -= Math.floor(p); const x = p * 4096, i = x | 0; return SINE[i] + (SINE[i + 1] - SINE[i]) * (x - i); };
const val = (v, t) => typeof v === 'function' ? v(t) : v;
const lim = (x, a, b) => x < a ? a : x > b ? b : x;
const redondea = x => Math.round(x * 1e6) / 1e6;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const suave = x => x < -3 ? -1 : x > 3 ? 1 : x * (27 + x * x) / (27 + 9 * x * x);        // tanh barata
const blep = (p, h) => p < h ? (p /= h, p + p - p * p - 1) : p > 1 - h ? (p = (p - 1) / h, p * p + p + p + 1) : 0;
function semilla(s) { let a = (s >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function crearDK(sr, seg, F, seed) {
  const n = Math.max(BL, Math.ceil(seg * sr)), rnd = semilla(seed), nueva = est => ({ L: new Float32Array(n), R: est ? new Float32Array(n) : null });
  const canales = s => s.R ? [s.L, s.R] : [s.L], estereo = s => { if (!s.R) s.R = s.L.slice(); return s; };

  // ── oscilador ── onda: 'sierra' | 'cuadrada' | 'triangulo' | 'seno'
  // f (Hz o función) · voces · abre (cents) · ancho 0–1 · pulso (ancho de pulso) · fase · fm (señal) + fmCant (índice en vueltas)
  function osc(o) {
    const O = F.osc, tipo = o.onda || 'sierra', pide = o.voces || 1, V = pide > 1 ? lim(Math.round(pide + O.mas), 1, O.max) : 1;
    const abre = (o.abre || 0) * O.abre, ancho = V > 1 ? lim((o.ancho == null ? .8 : o.ancho) * O.ancho, 0, 1) : 0, s = nueva(ancho > 0), L = s.L, R = s.R;
    const nivel = (tipo === 'cuadrada' ? .62 : tipo === 'sierra' ? 1 : tipo === 'seno' ? .8 : 1.05) / Math.sqrt(V), chip = O.chip;
    for (let v = 0; v < V; v++) {
      const pos = V > 1 ? v / (V - 1) * 2 - 1 : 0, det = pos * abre * (1 + .16 * (rnd() - .5)) + (rnd() - .5) * 2 * O.jit, th = (pos * ancho * (v & 1 ? -1 : 1) + 1) * Math.PI / 4;
      const gl = (ancho > 0 ? Math.cos(th) * 1.4142 : 1) * nivel, gr = Math.sin(th) * 1.4142 * nivel, vel = .13 + rnd() * .35, fd = rnd(), vals = O.sub > 0 && v === 0;
      let p = o.fase == null ? rnd() : (o.fase + (V > 1 ? v * .37 : 0)) % 1, ps = 0;
      for (let b = 0; b < n; b += BL) {
        const t = b / sr, e = Math.min(n, b + BL), f = val(o.f, t) * Math.pow(2, (det + O.drift * sin1(t * vel + fd)) / 1200), h = Math.min(.45, f / sr);
        if (o.fm) { const A = o.fm.L, k = val(o.fmCant == null ? 1 : o.fmCant, t); for (let i = b; i < e; i++) { p += h; if (p >= 1) p--; let x = sin1(p + k * A[i]); if (chip) x = Math.round(x * 7) / 7; L[i] += x * gl; if (R) R[i] += x * gr; } }
        else if (chip) { const pw = val(o.pulso == null ? .5 : o.pulso, t);          // consola: 32 pasos y 16 niveles, con toda su mugre
          for (let i = b; i < e; i++) { p += h; if (p >= 1) p--; const q = ((p * 32) | 0) / 32; let x = tipo === 'cuadrada' ? (q < pw ? 1 : -1) : tipo === 'sierra' ? 2 * q - 1 : 1 - 4 * Math.abs(q - .5); x = Math.round(x * 7.5) / 7.5; L[i] += x * gl; if (R) R[i] += x * gr; } }
        else if (tipo === 'sierra') for (let i = b; i < e; i++) { p += h; if (p >= 1) p--; let x = 2 * p - 1; if (p < h || p > 1 - h) x -= blep(p, h); L[i] += x * gl; if (R) R[i] += x * gr; }
        else if (tipo === 'cuadrada') { const pw = lim(val(o.pulso == null ? .5 : o.pulso, t), .05, .95); for (let i = b; i < e; i++) { p += h; if (p >= 1) p--; let q = p - pw; if (q < 0) q++; const x = (p < pw ? 1 : -1) + blep(p, h) - blep(q, h) - (2 * pw - 1); L[i] += x * gl; if (R) R[i] += x * gr; } }
        else if (tipo === 'triangulo') for (let i = b; i < e; i++) { p += h; if (p >= 1) p--; const x = 1 - 4 * Math.abs(p - .5); L[i] += x * gl; if (R) R[i] += x * gr; }
        else for (let i = b; i < e; i++) { p += h; if (p >= 1) p--; const x = sin1(p); L[i] += x * gl; if (R) R[i] += x * gr; }
        if (vals && f > 100) { const hs = h * .5, g = O.sub * nivel * Math.sqrt(V); for (let i = b; i < e; i++) { ps += hs; if (ps >= 1) ps--; const x = sin1(ps) * g; L[i] += x; if (R) R[i] += x; } }
      }
    }
    return s;
  }

  // ── filtro ── tipo: 'lp' | 'hp' | 'bp' · corte (Hz o función) · q · polos: 2 | 4 · fuerza (saturación de entrada, 0–1)
  function filtro(s, o) {
    const C = F.filtro, m = o.tipo === 'hp' ? 2 : o.tipo === 'bp' ? 1 : 0, esLp = m === 0, etapas = o.polos === 4 ? 2 : 1, q = lim((o.q || .707) * (m === 2 ? 1 : C.res), .5, 14);
    const dr = 1 + 3 * ((o.fuerza || 0) + (esLp ? C.fuerza : 0)), sat = dr > 1.01, comp = 1 / Math.sqrt(dr), paso = C.paso;
    for (const x of canales(s)) for (let et = 0; et < etapas; et++) {
      const k = 1 / (etapas === 2 ? (et ? q : .6) : q); let a = 0, c = 0;
      for (let b = 0; b < n; b += BL) {
        let t = b / sr; if (paso) t = Math.floor(t * paso) / paso;
        const fc = lim(val(o.corte, t) * (esLp ? C.corte : 1), 18, sr * .44), g = Math.tan(Math.PI * fc / sr), a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2, e = Math.min(n, b + BL);
        if (esLp && sat) for (let i = b; i < e; i++) { const y = et ? x[i] : suave(x[i] * dr) * comp, v3 = y - c, v1 = a1 * a + a2 * v3, v2 = c + a2 * a + a3 * v3; a = suave(2 * v1 - a); c = 2 * v2 - c; x[i] = v2; }
        else for (let i = b; i < e; i++) { const y = x[i], v3 = y - c, v1 = a1 * a + a2 * v3, v2 = c + a2 * a + a3 * v3; a = 2 * v1 - a; c = 2 * v2 - c; x[i] = m === 0 ? v2 : m === 1 ? k * v1 : y - k * v1 - v2; }
      }
    }
    return s;
  }

  // ── saturación ── cant 0–1. El sabor decide la clase (o pídela: 'suave' | 'cinta' | 'pliega' | 'bits'). Promedia dos puntos por muestra para ensuciar menos.
  const CLASES = { suave: x => suave(x), cinta: x => suave(x + .22) - .2165, pliega: x => sin1(x * .23), bits: x => Math.round(lim(x, -1, 1) * 7) / 7 };
  function satura(s, cant, clase) {
    const f = CLASES[clase || F.sat.clase], g = 1 + 7 * cant * F.sat.fuerza, k = 1 / Math.pow(g, .55); if (cant <= 0) return s;
    for (const x of canales(s)) { let z = 0; for (let i = 0; i < n; i++) { const y = x[i] * g; x[i] = (f((y + z) * .5) + f(y)) * .5 * k; z = y; } } return s;
  }

  // ── envolvente ── a, d, s, r en segundos (s = nivel 0–1) · largo = cuánto dura presionada la nota
  function env(s, o) {
    const E = F.env, a = Math.max(.0006, (o.a == null ? .004 : o.a) * E.a), d = Math.max(.004, (o.d == null ? .2 : o.d) * E.d), S = o.s == null ? 0 : o.s, r = Math.max(.004, (o.r == null ? .1 : o.r) * E.r), G = o.largo == null ? 1e9 : Math.max(a, o.largo);
    const kd = Math.exp(-3.2 / (d * sr)), kr = Math.exp(-4.6 / (r * sr)), nA = Math.ceil(a * sr), nG = Math.min(n, Math.round(G * sr)), L = s.L, R = s.R, cada = E.paso ? Math.round(sr / E.paso) : 0; let e = 0, y = 0;
    for (let i = 0; i < n; i++) {
      if (i < nA) { const u = 1 - i / nA; e = 1 - u * u; } else if (i < nG) e = S + (e - S) * kd; else e *= kr;
      if (cada) { if (i % cada === 0) y = Math.ceil(e * 15 - .3) / 15; } else y = e;
      L[i] *= y; if (R) R[i] *= y;
    }
    return s;
  }

  // ── ruido ── estereo 0–1 · color: 'blanco' | 'rosa'
  function ruido(o) {
    o = o || {}; const w = o.estereo || 0, s = nueva(w > 0), H = F.ruido.paso; let a = 0, b = 0, p0 = 0, p1 = 0;
    for (let i = 0; i < n; i++) { if (!H || i % H === 0) { a = rnd() * 2 - 1; b = w > 0 ? rnd() * 2 - 1 : 0; if (H) { a = a < 0 ? -.7 : .7; b = b < 0 ? -.7 : .7; } if (o.color === 'rosa') { p0 += .06 * (a - p0); p1 += .06 * (b - p1); a = a * .16 + p0 * 3; b = b * .16 + p1 * 3; } }
      s.L[i] = a; if (s.R) s.R[i] = a * (1 - w) + b * w; }
    return s;
  }

  // ── cuerda pulsada (Karplus-Strong) ── f · dura (s hasta apagarse) · brillo 0–1 · pua (posición 0.05–0.5)
  // Para varias cuerdas en una nota: desde (s en que entra) · nivel · pan · en (señal estéreo donde se suma) · yema (0 uña – 1 carne) · una (soplo de la uña)
  function cuerda(o) {
    const s = o.en || nueva(false), f = o.f, br = lim(o.brillo == null ? .6 : o.brillo, 0, 1), b = .5 - .42 * br, T = sr / f - b, N = Math.max(2, Math.floor(T - .3)), fr = T - N, ap = (1 - fr) / (1 + fr), g = Math.pow(10, -3 / (f * (o.dura || 2)));
    const buf = new Float32Array(N), pos = Math.max(1, Math.round(N * (o.pua || .2))), cr = new Float32Array(N), k = o.yema == null ? .12 + .8 * br : 1 - .93 * o.yema; let y = 0; for (let i = 0; i < N; i++) { y += k * ((rnd() * 2 - 1) - y); cr[i] = y; } let m = 0; for (const v of cr) m += v / N;
    let e = 0; for (let i = 0; i < N; i++) { buf[i] = (cr[i] - m) - .85 * (cr[(i - pos + N) % N] - m); e += buf[i] * buf[i]; } if (o.yema != null) { const q = .5 / Math.sqrt(e / N + 1e-12); for (let i = 0; i < N; i++) buf[i] *= q; }
    const i0 = Math.round((o.desde || 0) * sr), nv = o.nivel == null ? 1 : o.nivel, th = ((o.pan || 0) + 1) * Math.PI / 4, gl = s.R ? Math.cos(th) * 1.4142 * nv : nv, gr = Math.sin(th) * 1.4142 * nv, L = s.L, R = s.R; let j = 0, z = 0, ax = 0, ay = 0;
    for (let i = i0; i < n; i++) { const u = buf[j], v = g * ((1 - b) * u + b * z); z = u; const w = ap * v + ax - ap * ay; ax = v; ay = w; buf[j] = w; if (++j >= N) j = 0; L[i] += u * gl; if (R) R[i] += u * gr; }
    if (o.una > 0) { let c0 = 0; const nu = Math.min(n - i0, Math.round(.012 * sr)); for (let i = 0; i < nu; i++) { const c = rnd() * 2 - 1, v = (c - c0) * o.una * .35 * Math.exp(-i / (.0025 * sr)); c0 = c; L[i0 + i] += v * gl; if (R) R[i0 + i] += v * gr; } }
    return s;
  }

  // ── modos ── golpe de campana, madera o vidrio: parciales [[razón, nivel, segundos], …]
  function modos(o) {
    const s = nueva(true), P = o.parciales, w = (o.ancho == null ? .5 : o.ancho) * F.osc.ancho;
    P.forEach(([r, a, T], q) => { const f = o.f * Math.pow(r, 1 + F.modos), h = TAU * f / sr; if (h > 2.7) return; const d = Math.exp(-6.9 / (T * F.env.d * sr)), c = 2 * Math.cos(h) * d, d2 = d * d, th = ((q ? (q & 1 ? 1 : -1) * w : 0) + 1) * Math.PI / 4, gl = Math.cos(th) * a, gr = Math.sin(th) * a; let y1 = 0, y0 = Math.sin(h);
      for (let i = 0; i < n; i++) { s.L[i] += y1 * gl; s.R[i] += y1 * gr; const y = c * y0 - d2 * y1; y1 = y0; y0 = y; } });
    return s;
  }

  // ── metal ── seis cuadradas inarmónicas: platillos y hi-hats
  function metal(o) {
    const s = nueva(false), x = s.L, k = (o && o.f || 1); for (const f0 of [205.3, 304.4, 369.6, 522.7, 540, 800]) { const h = f0 * k * (1 + (rnd() - .5) * .006) / sr; let p = rnd(); for (let i = 0; i < n; i++) { p += h; if (p >= 1) p--; let q = p + .5; if (q >= 1) q--; x[i] += ((p < .5 ? 1 : -1) + (F.osc.chip ? 0 : blep(p, h) - blep(q, h))) * .17; } } return s;
  }

  function mezcla(a, b, g) { g = g == null ? 1 : g; if (b.R && !a.R) estereo(a); const B = b.R || b.L; for (let i = 0; i < n; i++) a.L[i] += b.L[i] * g; if (a.R) for (let i = 0; i < n; i++) a.R[i] += B[i] * g; return a; }
  function gana(s, v) { for (const x of canales(s)) for (let b = 0; b < n; b += BL) { const g0 = val(v, b / sr), dg = (val(v, (b + BL) / sr) - g0) / BL, e = Math.min(n, b + BL); for (let i = b; i < e; i++) x[i] *= g0 + dg * (i - b); } return s; }
  function anillo(s, f, cant) { for (const x of canales(s)) { let p = 0; for (let i = 0; i < n; i++) { p += f / sr; x[i] *= 1 - cant + cant * sin1(p); } } return s; }
  const copia = s => ({ L: s.L.slice(), R: s.R ? s.R.slice() : null });
  return { sr, n, sabor: F, rnd, mtof, osc, filtro, satura, env, ruido, cuerda, modos, metal, mezcla, gana, anillo, copia, estereo };
}
