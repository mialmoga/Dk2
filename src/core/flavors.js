// ═══ Demo Kit 2 · flavors.js ═══  Los SABORES: seis maneras de comportarse del mismo motor.
// osc:    drift y jit (cents que se mueve / que falla cada voz) · mas (voces extra) · max · abre · ancho · chip (32 pasos, 16 niveles) · sub (octava abajo)
// filtro: corte y res (multiplican lo que pide el instrumento) · fuerza (saturación propia) · paso (veces por segundo que se mueve; 0 = continuo)
// sat:    clase y fuerza     env: multiplicadores de a, d y r · paso (escalones por segundo)     ruido.paso: ruido de consola     modos: estira los parciales
// vari:   cuántas tomas distintas de la misma nota se alternan     fin: bits y muestras retenidas al terminar la nota
// pista:  color en vivo por tipo de instrumento (coro, wow, lp)     master: nivel (empareja el volumen entre sabores), ecualización, empuje, compresión y soplido     sala: la reverb
const SABORES = {
  cristal: { nombre: 'Cristal', color: '#5fe3f2', desc: 'Limpio, ancho y con detalle. La referencia.',
    osc: { drift: 1.5, jit: .6, mas: 0, max: 9, abre: 1, ancho: 1, sub: 0 }, filtro: { corte: 1, res: 1, fuerza: 0, paso: 0 }, sat: { clase: 'suave', fuerza: 1 }, env: { a: 1, d: 1, r: 1, paso: 0 }, ruido: { paso: 0 }, modos: 0, vari: 3, fin: {},
    pista: {}, master: { nivel: 1.15, graves: 1, agudos: 1.5, empuje: .15, umbral: -16, razon: 2 }, sala: { seg: 1.9, pre: .018, brillo: 9000, cola: 3800, nivel: 1 } },
  brasa: { nombre: 'Brasa', color: '#ff9b54', desc: 'Analógico: afinación que respira, filtro que se calienta, cinta.',
    osc: { drift: 7, jit: 3.5, mas: 0, max: 7, abre: 1.05, ancho: .8, sub: 0 }, filtro: { corte: .72, res: 1.25, fuerza: .45, paso: 0 }, sat: { clase: 'cinta', fuerza: 1.4 }, env: { a: 1.5, d: 1.1, r: 1.25, paso: 0 }, ruido: { paso: 0 }, modos: 0, vari: 4, fin: {},
    pista: {}, master: { nivel: 0.98, graves: 2.5, agudos: -1.5, empuje: .5, umbral: -20, razon: 2.5 }, sala: { seg: 1.5, pre: .01, brillo: 4800, cola: 1900, nivel: .9 } },
  neon: { nombre: 'Neón', color: '#ff5fc4', desc: 'Ochentero gigante: más voces, coro, brillo y sala grande.',
    osc: { drift: 3, jit: 1, mas: 2, max: 9, abre: 1.3, ancho: 1, sub: 0 }, filtro: { corte: 1.4, res: 1.3, fuerza: .08, paso: 0 }, sat: { clase: 'suave', fuerza: 1.3 }, env: { a: .7, d: 1.15, r: 1.4, paso: 0 }, ruido: { paso: 0 }, modos: .004, vari: 3, fin: {},
    pista: { mel: { coro: .5 }, acomp: { coro: .55 } }, master: { nivel: 1.05, graves: 1.5, agudos: 3, empuje: .3, umbral: -20, razon: 3 }, sala: { seg: 2.7, pre: .03, brillo: 11000, cola: 5200, nivel: 1.25 } },
  cartucho: { nombre: 'Cartucho', color: '#a6e34b', desc: 'Consola vieja: ondas en escalones, ruido digital y eco en vez de sala.',
    osc: { drift: 0, jit: 0, mas: -9, max: 2, abre: .7, ancho: .55, chip: true, sub: 0 }, filtro: { corte: 2.2, res: .75, fuerza: 0, paso: 60 }, sat: { clase: 'bits', fuerza: .7 }, env: { a: .5, d: .85, r: .5, paso: 60 }, ruido: { paso: 5 }, modos: 0, vari: 1, fin: { bits: 7, retiene: 2 },
    pista: {}, master: { nivel: 1.41, graves: 0, agudos: 0, empuje: .1, umbral: -12, razon: 2 }, sala: { eco: .19, seg: 1, brillo: 6000, cola: 3000, nivel: .75 } },
  casete: { nombre: 'Casete', color: '#e3c27a', desc: 'Lo-fi: cinta que ondula, agudos gastados y soplido.',
    osc: { drift: 4, jit: 4, mas: -2, max: 5, abre: .9, ancho: .55, sub: 0 }, filtro: { corte: .62, res: .9, fuerza: .25, paso: 0 }, sat: { clase: 'cinta', fuerza: 1.1 }, env: { a: 1.8, d: .95, r: 1.1, paso: 0 }, ruido: { paso: 0 }, modos: 0, vari: 4, fin: { bits: 11 },
    pista: { mel: { wow: 1, lp: 6500 }, acomp: { wow: 1, lp: 5200 }, bajo: { lp: 3500 }, perc: { lp: 7800 } }, master: { nivel: 1.06, graves: 2, agudos: -4, empuje: .6, umbral: -24, razon: 3.5, soplido: .0035 }, sala: { seg: .9, pre: .004, brillo: 3200, cola: 1500, nivel: .8 } },
  abismo: { nombre: 'Abismo', color: '#9d7bff', desc: 'Oscuro y enorme: octavas abajo, ondas plegadas, metal y catedral.',
    osc: { drift: 5, jit: 2, mas: 0, max: 7, abre: 1.5, ancho: 1, sub: .42 }, filtro: { corte: .5, res: 1.7, fuerza: .2, paso: 0 }, sat: { clase: 'pliega', fuerza: 1.2 }, env: { a: 1.3, d: 1.45, r: 2, paso: 0 }, ruido: { paso: 0 }, modos: .035, vari: 3, fin: {},
    pista: {}, master: { nivel: 0.93, graves: 3, agudos: -1, empuje: .4, umbral: -22, razon: 3 }, sala: { seg: 5, pre: .045, brillo: 3800, cola: 1100, nivel: 1.5 } } };

// Respuesta de la sala (reverb) o los ecos de cada sabor, como audio estéreo para un ConvolverNode.
function crearSala(F, sr) {
  const S = F.sala, rnd = semilla(77), seg = S.eco ? S.eco * 6 + .1 : S.seg + (S.pre || 0), n = Math.ceil(seg * sr), out = [new Float32Array(n), new Float32Array(n)];
  if (S.eco) for (let k = 1; k <= 5; k++) { const o = Math.floor(k * S.eco * sr), x = out[k & 1]; for (let i = 0; i < 24; i++) x[o + i] = Math.pow(.55, k) * .5 * (1 - i / 24); }
  else for (const x of out) {
    const pre = Math.floor(S.pre * sr); let y = 0, z = 0, hp = 0;
    for (let i = pre; i < n; i++) { const t = (i - pre) / sr, u = t / S.seg, fc = S.cola + (S.brillo - S.cola) * Math.exp(-t * 5 / S.seg), k = 1 - Math.exp(-TAU * fc / sr); y += k * ((rnd() * 2 - 1) - y); hp += .02 * (y - hp); z = y - hp; x[i] = z * Math.pow(10, -3 * u) * Math.min(1, t / (.004 + .012 * S.seg)) * (1 - u); }
    for (let k = 0; k < 7; k++) { const i = pre + Math.floor((.004 + rnd() * .055) * sr); if (i < n) x[i] += (rnd() * 2 - 1) * .9 * Math.pow(.8, k); }
  }
  let e = 0; for (const x of out) for (let i = 0; i < n; i++) e += x[i] * x[i]; const g = S.nivel / Math.sqrt(e / 2); for (const x of out) for (let i = 0; i < n; i++) x[i] *= g; return out;
}
