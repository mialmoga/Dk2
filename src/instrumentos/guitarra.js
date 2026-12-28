// ═══ Demo Kit 2 · guitarra.js ═══  La guitarrita acompañante, sobre la cuerda del motor nuevo.
// Patrones, notación escrita, armado de acordes e intérpretes vienen de Demo Kit 1 (Ámbar con Brujo; la idea nació de la «guitarrita» de Éter).
// Los de bossa se afinaron contra GuitarSet (Xi et al., ISMIR 2018; CC BY 4.0). Aquí cada golpe de mano es una nota: se calcula una vez y se reutiliza.
const clamp = lim;

// patrones de mano derecha: [pulso dentro del acorde, golpe, fuerza]
// D rasgueo abajo · U arriba · C golpe corto · B bajo · B5 bajo en la quinta · Bs bajo corto · S golpe seco · M muteo · X golpe en la tapa · A0…A5 una cuerda
const PAT = {
  abajo:     { per: 4, ev: [[0, 'D', 1], [1, 'D', .8], [2, 'D', .9], [3, 'D', .8]] },
  balada:    { per: 4, ev: [[0, 'D', 1], [1, 'D', .75], [1.5, 'U', .6], [2.5, 'U', .65], [3, 'D', .8], [3.5, 'U', .6]] },
  idavuelta: { per: 4, ev: [[0, 'D', 1], [.5, 'U', .55], [1, 'D', .8], [1.5, 'U', .55], [2, 'D', .9], [2.5, 'U', .55], [3, 'D', .8], [3.5, 'U', .55]] },
  arpegio:   { per: 4, ev: [[0, 'A0', 1], [.5, 'A2', .7], [1, 'A3', .75], [1.5, 'A4', .7], [2, 'A1', .85], [2.5, 'A3', .7], [3, 'A4', .75], [3.5, 'A2', .65]] },
  bossa:     { per: 4, ev: [[0, 'B', 1], [1.5, 'C', .7], [2, 'B5', .85], [3, 'C', .7], [3.5, 'C', .6]] },
  // clave de bossa de 2 compases, medida en GuitarSet (guitarristas 03 y 04): acordes en 1, 2, 3y, 4y | 1y, 3, 4 y el bajo (raíz) entre ellos.
  // glob: la fase del patrón corre desde el inicio del pasaje (no se reinicia en cada acorde), así el compás B cae donde debe.
  bossaclave: { per: 8, glob: true, ev: [[0, 'S', .8], [1, 'S', .8], [1.5, 'Bs', .85], [2, 'Bs', .85], [2.5, 'S', .9], [3.5, 'S', .8],
                                          [4.5, 'S', .8], [5.5, 'Bs', .85], [6, 'S', .8], [7, 'S', .8], [7.5, 'Bs', .8]] },
  ranchera:  { per: 4, ev: [[0, 'B', 1], [1, 'C', .85], [2, 'B5', .9], [3, 'C', .85]] },
  // percusivos: M = muteo (la palma apaga las cuerdas: «chk» seco con el acorde ahogado) · X = golpe en la tapa (grave y seco). Ver «Muteo» en los parámetros.
  ranchachk: { per: 4, ev: [[0, 'B', 1], [1, 'C', .85], [1.5, 'M', .6], [2, 'B5', .9], [3, 'C', .85], [3.5, 'M', .6]] },
  baladaperc: { per: 4, ev: [[0, 'D', 1], [1, 'D', .75], [1.5, 'U', .6], [2, 'X', .6], [2.5, 'U', .65], [3, 'D', .8], [3.5, 'U', .6]] },
  vals:      { per: 3, ev: [[0, 'B', 1], [1, 'C', .8], [2, 'C', .75]] },
  flamenco:  { per: 4, ev: [[0, 'D', 1], [.75, 'U', .6], [1, 'D', .9], [1.5, 'U', .6], [2, 'D', 1], [2.5, 'D', .8], [2.75, 'U', .55], [3, 'D', .9], [3.5, 'U', .6]] }
};

// patrones escritos: cuerdas 1–6 (6 = grave; «321» juntas), D U C S B B5 Bs M X, «.» silencio, «-» mitad, «+» doble, «>» acento, «~» suave, «@nombre» y «;» para uno distinto por acorde
const parsePat = (txt) => {
  const ev = []; let pos = 0;
  for (const raw of String(txt || '').split(/[\s|]+/)) {
    const m = /^(@[a-z0-9_]+|B5|BS|[DUCSMXB]|[1-6]{1,6}|\.)([-+]*)([>~]?)$/i.exec(raw); if (!m) continue;
    let dur = 1; for (const ch of m[2]) dur = ch === '-' ? dur / 2 : dur * 2; dur = clamp(dur, .125, 16);
    const acc = m[3] === '>' ? 1.25 : m[3] === '~' ? .7 : 1, tk = m[1].toUpperCase(), on = pos % 1 < 1e-6;
    if (tk[0] === '@') { const q = PAT[m[1].slice(1).toLowerCase()]; if (q) { for (const [p, k, v] of q.ev) ev.push([pos + p, k, v * acc]); pos += q.per; } continue; }
    if (tk !== '.') {
      if (/^[1-6]+$/.test(tk)) ev.push([pos, 'N' + [...new Set(tk)].sort((a, b) => b - a).join(''), (on ? .9 : .72) * acc]);
      else { const k = tk === 'BS' ? 'Bs' : tk, base = { D: on ? .9 : .7, U: .6, C: .75, S: .8, B: 1, B5: .9, Bs: .85, M: .6, X: .6 }[k] || .8; ev.push([pos, k, base * acc]); }
    }
    pos += dur; if (ev.length > 160 || pos > 64) break;
  }
  return ev.length ? { per: Math.max(.25, pos), ev } : null;
};
Object.assign(PAT, {
  arpasc:   parsePat('6- 3- 2- 1- 2- 3- 2- 3-'),
  travis:   parsePat('6- 3- 4- 2- 5- 3- 4- 2-'),
  arpvals:  parsePat('6- 3- 2- 1- 2- 3-'),
  arppop:   parsePat('6- 2- 3- 2- 1- 2- 3- 2-'),
  arpclas:  parsePat('6- 3- 2- 1- 5- 3- 2- 1-')
});

const NOMBRES_PAT = [['balada', 'Balada'], ['abajo', 'Abajo (negras)'], ['idavuelta', 'Ida y vuelta'], ['bossaclave', 'Bossa (clave de 2 compases)'], ['bossa', 'Bossa sencilla'], ['ranchera', 'Ranchera'], ['ranchachk', 'Ranchera chuntata'], ['flamenco', 'Flamenco'], ['baladaperc', 'Balada con golpe en la tapa'], ['arpegio', 'Arpegio'], ['arpasc', 'Arpegio ascendente'], ['travis', 'Travis (pulgar alternado)'], ['arppop', 'Balada pop arpegiada'], ['arpclas', 'Clásico (p-i-m-a)'], ['vals', 'Vals (3 pulsos)'], ['arpvals', 'Arpegio de vals (3 pulsos)'], ['custom', 'Escrito por mí']];
function revisaPat(txt) { const mal = [], no = []; let n = 0; for (const t of String(txt || '').split(/[\s|;]+/)) { if (!t) continue; const m = /^(@[a-z0-9_]+|B5|BS|[DUCSMXB]|[1-6]{1,6}|\.)([-+]*)([>~]?)$/i.exec(t); if (!m) mal.push(t); else { n++; if (m[1][0] === '@' && !PAT[m[1].slice(1).toLowerCase()]) no.push(m[1]); } } return (mal.length ? 'Ignoro: ' + [...new Set(mal)].slice(0, 5).join('  ') + '. ' : '') + (no.length ? 'No existe ' + no[0] + '. ' : '') + (n ? '' : 'Escribe algo como: 6- 3- 2- 1- 2- 3- 2- 3-'); }

// intérpretes: delay = segundos entre cuerdas del rasgueo · s = qué tan opaca · t60 = cuánto suena la grave · pos = dónde pica · exLP = yema (1) o uña (0)
// click = uña · lp = tope de agudos · sat = madera al límite · timing/vel = cuánto varía la mano
const PERF = {
  infante:  { delay: .028,  s: .44, t60: 3.0, pos: .30, exLP: .80, click: .04, lp: 4200, sat: 0,  timing: .008, vel: .10 },
  flamenco: { delay: .0065, s: .20, t60: 2.2, pos: .12, exLP: .15, click: .55, lp: 9000, sat: .3, timing: .003, vel: .12 },
  bossa:    { delay: .016,  s: .38, t60: 2.6, pos: .24, exLP: .60, click: .12, lp: 5200, sat: 0,  timing: .006, vel: .08 },
  bossa2:   { delay: .004,  s: .38, t60: 2.6, pos: .24, exLP: .60, click: .12, lp: 1300, sat: 0,  timing: .006, vel: .08, tc: .02, late: .018, lowb: 3.2, sring: 1.2, ssus: .5 },   // como bossa, pero con el rasgueo casi en bloque (≈ 4 ms entre cuerdas) y el color de la grabación: tope de agudos bajo (lp), graves de la caja más fuertes (lowb) y golpes que se apagan suave (sring, ssus); ajustado contra el micrófono del guitarrista 03 de GuitarSet (bandas de energía y caída del golpe)
  ranchera: { delay: .011,  s: .30, t60: 2.3, pos: .16, exLP: .35, click: .30, lp: 7000, sat: .1, timing: .005, vel: .10 },
  lofi:     { delay: .020,  s: .48, t60: 1.8, pos: .35, exLP: .90, click: .02, lp: 2600, sat: .12, timing: .010, vel: .12 }
};
const MANOS = ['infante', 'flamenco', 'bossa', 'ranchera', 'lofi', 'bossa2'];

// acorde → notas de las cuerdas, de grave a aguda, armado como lo haría la mano izquierda
function voicingChord(c, strings) {
  const place = pc => { let m = 40 + ((((pc) % 12) - 40) % 12 + 12) % 12; return m > 51 ? m - 12 : m; };
  const above = (pc, cur) => { let m = cur + 1; while (((m % 12) + 12) % 12 !== pc) m++; return m; };
  const iv = c.ivs, third = iv.find(i => i >= 2 && i <= 5), fifth = iv.find(i => i === 6 || i === 7 || i === 8);
  const rest = iv.filter(i => i !== 0 && i !== third && i !== fifth), pcOf = i => (c.root + i) % 12;
  const bass = place(c.bass != null ? c.bass : c.root), out = [bass]; let cur = bass;
  const push = pc => { cur = above(pc, cur); out.push(cur); };
  if (fifth != null) push(pcOf(fifth));
  if (rest.length) rest.forEach(i => push(pcOf(i))); else push(c.root);
  if (third != null) push(pcOf(third));
  const all = [0, third, fifth, ...rest].filter(i => i != null).map(pcOf);
  for (let k = 0; out.length < strings && k < 12; k++) push(all[k % all.length]);
  return out.filter((m, i) => m <= 82 || i === 0).slice(0, strings);
}

// un golpe de mano sobre un acorde → la nota que entiende el instrumento: {g: tipo, n: alturas en orden, s: apagado} + cuánto suena (pulsos) y su fuerza
function golpe(kind, notas, fz, pf, resta, pu) {
  const ns = notas.length, c = (n, g, l, f, s) => ({ x: s ? { g, n, s } : { g, n }, l: Math.min(resta, l), v: f });
  if (kind === 'D') return c(notas, 'R', resta, fz);
  if (kind === 'U') return c(notas.slice(-Math.ceil(ns * .65)).reverse(), 'R', resta, fz * .78);
  if (kind === 'C') return c(notas.slice(-4), 'R', .24 / pu, fz * .9);
  if (kind === 'S') { const sh = 47 + (((notas[0] - 47) % 12) + 12) % 12 - notas[0]; return c(notas.slice(0, 4).map(m => m + sh), 'R', pf.sring || .5, fz * .9, pf.ssus); }
  if (kind === 'M') return c(notas.slice(-4).reverse(), 'M', .5, fz);
  if (kind === 'X') return c([], 'X', .5, fz);
  if (kind === 'Bs') return c([notas[0]], 'R', .85, fz); if (kind === 'B') return c([notas[0]], 'R', resta, fz); if (kind === 'B5') return c([notas[Math.min(1, ns - 1)]], 'R', resta, fz * .95);
  if (kind[0] === 'A') return c([notas[Math.min(+kind[1], ns - 1)]], 'R', resta, fz); return c([...kind.slice(1)].map(d => notas[lim(ns - +d, 0, ns - 1)]), 'R', resta, fz);
}
const nota1 = (b, q) => ({ b: Math.max(0, redondea(b)), l: redondea(Math.max(.05, q.l)), m: q.x.n.length ? Math.min(...q.x.n) : 40, v: lim(q.v, .1, 1.1), x: q.x });
// la progresión + un patrón → la parte de guitarra completa. o = {patron, txt, retardo, hum, mano, cuerdas, bpm}
function acompana(acordes, o) {
  const pf = PERF[MANOS[o.mano] || 'infante'], pu = 60 / o.bpm, r = semilla(4242), out = [], partes = o.patron === 'custom' ? String(o.txt || '').split(';').map(parsePat) : [], base = PAT[o.patron] || PAT.balada, fin = acordes.length ? acordes[acordes.length - 1].b + acordes[acordes.length - 1].l : 0, S = acordes.map(a => ({ cs: a.b, ce: a.b + a.l, n: voicingChord(a, o.cuerdas || 6) }));
  for (let k = 1; k < S.length; k++) { const b = lim(S[k].cs + (o.retardo || 0), S[k - 1].cs + .1, fin - .05); S[k - 1].ce = b; S[k].cs = b; }
  S.forEach(({ cs, ce, n }, i) => { const pat = partes.length && partes[i % partes.length] || base, gl = !!pat.glob; for (let rep = gl ? Math.floor(cs / pat.per + 1e-9) : 0; (gl ? 0 : cs) + rep * pat.per < ce - 1e-6; rep++) for (const [pos, kind, fz] of pat.ev) { const t = (gl ? 0 : cs) + rep * pat.per + pos; if (t < cs - 1e-6 || t >= ce - 1e-6) continue; const h = o.hum == null ? .5 : o.hum, d = (pf.tc ? h * (pf.late + pf.tc * (2 * r() - 1)) : h * pf.timing * r()) / pu, q = golpe(kind, n, fz, pf, ce - t, pu); q.v *= 1 + h * pf.vel * (2 * r() - 1); out.push(nota1(t + d, q)); } });
  return out.sort((a, b) => a.b - b.b);
}

registerInstrument({ id: 'guitarra', nombre: 'Guitarrita', cat: 'acomp', ref: 45, fijo: 2.6, usaPulso: false, nivel: 1.7, cola: .3,
  params: [{ k: 'mano', nombre: 'Intérprete', def: 0, min: 0, max: 5, opts: ['Pedro Infante', 'Flamenco', 'Bossa suave', 'Ranchera', 'Lo-fi', 'Bossa de disco'] }, { k: 'brillo', nombre: 'Brillo', min: .4, max: 2, def: 1 }, { k: 'caja', nombre: 'Caja', def: .6 }, { k: 'sustain', nombre: 'Sustain', min: .4, max: 2.5, def: 1 }, { k: 'velo', nombre: 'Rapidez del rasgueo', min: .4, max: 2.5, def: 1 }, { k: 'muteo', nombre: 'Muteo y golpes', min: 0, max: 1.5, def: 1 }, { k: 'mugre', nombre: 'Amplificador', def: 0 }],
  play(dk, n, p) {
    const pf = PERF[MANOS[Math.round(p.mano)] || 'infante'], x = n.x || { g: 'R', n: [n.m, n.m + 7, n.m + 12, n.m + 16, n.m + 19, n.m + 24] }, s = { L: new Float32Array(dk.n), R: new Float32Array(dk.n) }, d = pf.delay / p.velo * (1 + .25 * (dk.rnd() - .5)), N = x.n.length;
    const cu = (m, i, amp, o) => { const f = n.f && dk.mtof(m) * Math.pow(2, (dk.rnd() - .5) * (1.5 + dk.sabor.osc.jit) / 1200); dk.cuerda(Object.assign({ f, dura: Math.max(.25, pf.t60 * p.sustain * (x.s || 1) * Math.pow(110 / f, .35)), brillo: (.5 - pf.s) / .42, pua: pf.pos, yema: lim(pf.exLP * (1.25 - .35 * n.vel), 0, 1), una: pf.click * n.vel, desde: i * d, nivel: amp * (1 + .1 * (dk.rnd() - .5)), en: s, pan: lim((m - 55) / 60, -.35, .35) }, o)); };
    const soplo = (corte, q, dur, g) => { const r = dk.ruido({ estereo: .3 }); dk.filtro(r, { tipo: 'bp', corte, q }); dk.env(r, { a: .0006, d: dur }); dk.mezcla(s, r, g); };
    if (x.g === 'M') { soplo(2600, 1.1, .05, 1.7 * p.muteo); x.n.forEach((m, i) => cu(m, i * .5, .32 * p.muteo, { dura: .12 })); }
    else if (x.g === 'X') { const t = dk.osc({ onda: 'seno', fase: 0, f: t => 120 + 110 * Math.exp(-t / .018) }); dk.env(t, { a: .0008, d: .075 }); dk.mezcla(s, t, 1.5 * p.muteo); soplo(900, .9, .045, 1.4 * p.muteo); }
    else x.n.forEach((m, i) => cu(m, i, 1 - .03 * i));
    const seco = dk.copia(s); for (const [f, q, g] of [[98, 5, .55 * (pf.lowb || 1)], [205, 4, .45 * (pf.lowb || 1)], [395, 3, .22], [2400, 1.2, .12]]) { const c = dk.copia(seco); dk.filtro(c, { tipo: 'bp', corte: f, q }); dk.mezcla(s, c, g * p.caja); }
    dk.filtro(s, { corte: lim(pf.lp * p.brillo * 1.25, 700, 15000), q: .6 }); if (pf.sat > 0) dk.satura(s, pf.sat * .35); if (p.mugre > 0) { dk.satura(s, p.mugre * 1.3); dk.filtro(s, { corte: 4300, polos: 4 }); } return dk.gana(s, [1, 1.25, 1, 1.2, 1.2, 1.2][Math.round(p.mano)] || 1);      // intérpretes parejos de volumen
  } });
