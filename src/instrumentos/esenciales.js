// ═══ Demo Kit 2 · los ocho esenciales ═══  Están escritos con el mismo contrato que un plugin: sirven de ejemplo.
registerInstrument({ id: 'supersaw', nombre: 'Supersaw', cat: 'acomp', ref: 60, cola: p => p.suelta + .1,
  params: [{ k: 'brillo', nombre: 'Brillo', def: .55 }, { k: 'abre', nombre: 'Apertura', def: .5 }, { k: 'golpe', nombre: 'Golpe del filtro', def: .55 }, { k: 'cuerpo', nombre: 'Sostén', def: .5 }, { k: 'ataca', nombre: 'Ataque (s)', min: .002, max: .6, def: .006 }, { k: 'suelta', nombre: 'Soltar (s)', min: .03, max: 2, def: .35 }],
  play(dk, n, p) {
    const s = dk.osc({ onda: 'sierra', f: n.f, voces: 7, abre: 6 + 38 * p.abre, ancho: .9 }), c = 350 * Math.pow(26, p.brillo) * (.55 + .45 * n.vel);
    dk.filtro(s, { tipo: 'hp', corte: Math.min(240, n.f * .7) }); dk.filtro(s, { corte: t => c * (1 + 3.2 * p.golpe * Math.exp(-t * 7)), q: .9, polos: 4 });
    return dk.env(s, { a: p.ataca, d: .5, s: .25 + .65 * p.cuerpo, r: p.suelta, largo: n.largo }); } });

registerInstrument({ id: 'pad', nombre: 'Pad', cat: 'acomp', ref: 60, cola: p => p.suelta + .1,
  params: [{ k: 'brillo', nombre: 'Brillo', def: .4 }, { k: 'mueve', nombre: 'Movimiento', def: .5 }, { k: 'aire', nombre: 'Aire', def: .3 }, { k: 'ataca', nombre: 'Ataque (s)', min: .01, max: 3, def: .5 }, { k: 'suelta', nombre: 'Soltar (s)', min: .1, max: 4, def: 1.3 }],
  play(dk, n, p) {
    const fa = dk.rnd(), s = dk.osc({ onda: 'sierra', f: n.f, voces: 4, abre: 15, ancho: 1 }); dk.mezcla(s, dk.osc({ onda: 'cuadrada', f: n.f * 1.0015, voces: 2, abre: 7, ancho: .7, pulso: t => .5 + .32 * p.mueve * sin1(t * .31 + fa) }), .55); dk.mezcla(s, dk.osc({ onda: 'triangulo', f: n.f / 2 }), .35);
    const c = 260 * Math.pow(20, p.brillo); dk.filtro(s, { corte: t => c * (1 + .75 * p.mueve * sin1(t * .17 + fa) + .5 * Math.min(1, t / 1.5)), q: .8, polos: 4 });
    if (p.aire > 0) { const r = dk.ruido({ estereo: 1 }); dk.filtro(r, { tipo: 'bp', corte: n.f * 6, q: 1.2 }); dk.mezcla(s, r, .13 * p.aire); }
    return dk.env(s, { a: p.ataca, d: 1, s: .85, r: p.suelta, largo: n.largo }); } });

registerInstrument({ id: 'reese', nombre: 'Bajo Reese', cat: 'bajo', ref: 36, cola: .15,
  params: [{ k: 'brillo', nombre: 'Brillo', def: .45 }, { k: 'wob', nombre: 'Wobble (por pulso)', min: 0, max: 4, paso: .25, def: 1 }, { k: 'abre', nombre: 'Gruñido', def: .5 }, { k: 'mugre', nombre: 'Saturación', def: .4 }, { k: 'sub', nombre: 'Sub', def: .6 }],
  play(dk, n, p) {
    const s = dk.osc({ onda: 'sierra', f: n.f, voces: 4, abre: 8 + 26 * p.abre, ancho: .75 }), hi = 260 * Math.pow(14, p.brillo), w = p.wob / n.pulso;
    dk.filtro(s, { corte: t => 170 + hi * (w > 0 ? Math.pow(.5 - .5 * Math.cos(TAU * w * t + 1.2), 1.5) : .5), q: 1.5, polos: 4 }); dk.satura(s, p.mugre); dk.filtro(s, { tipo: 'hp', corte: 95 });
    const b = dk.osc({ onda: 'seno', f: n.f, fase: 0 }); dk.satura(b, .12, 'suave'); dk.mezcla(s, b, 1.5 * p.sub);        // el sub va aparte, mono y limpio
    return dk.env(s, { a: .005, d: .4, s: .9, r: .07, largo: n.largo }); } });

registerInstrument({ id: 'bajo808', nombre: 'Bajo 808', cat: 'bajo', ref: 33, cola: .2,
  params: [{ k: 'cae', nombre: 'Golpe', def: .45 }, { k: 'dura', nombre: 'Caída (s)', min: .15, max: 4, def: 1.6 }, { k: 'mugre', nombre: 'Saturación', def: .35 }, { k: 'liga', nombre: 'Deslizar (s)', min: 0, max: .5, def: .08 }],
  play(dk, n, p) {
    const de = n.de != null && p.liga > 0 ? n.de - n.m : 0, s = dk.osc({ onda: 'seno', fase: 0, f: t => n.f * Math.pow(2, (de * Math.exp(-4 * t / (p.liga || 1)) + (de ? 0 : 26 * p.cae * Math.exp(-t * 38))) / 12) });
    dk.satura(s, p.mugre); dk.filtro(s, { corte: 2600, q: .7 }); if (!de) { const c = dk.ruido(); dk.filtro(c, { tipo: 'bp', corte: 1900, q: .8 }); dk.env(c, { a: .0006, d: .012 }); dk.mezcla(s, c, .5 * p.cae); }
    dk.gana(s, t => Math.exp(-2.6 * t / p.dura)); return dk.env(s, { a: .003, d: 1, s: 1, r: .07, largo: n.largo }); } });

registerInstrument({ id: 'campana', nombre: 'Campana', cat: 'mel', ref: 72, golpe: false, cola: p => p.dura,
  params: [{ k: 'metal', nombre: 'Metal', def: .4 }, { k: 'dura', nombre: 'Duración (s)', min: .3, max: 5, def: 2.2 }, { k: 'golpe', nombre: 'Golpe', def: .5 }],
  play(dk, n, p) {
    const T = p.dura, m = dk.osc({ onda: 'seno', f: n.f * 3.5, fase: 0 }), s = dk.osc({ onda: 'seno', f: n.f, voces: 2, abre: 3.5, ancho: .8, fase: 0, fm: m, fmCant: t => p.metal * n.vel * (.55 * Math.exp(-t * 9) + .13 * Math.exp(-t * 1.5)) });
    dk.env(s, { a: .001, d: T * .8 }); dk.mezcla(s, dk.modos({ f: n.f, ancho: .8, parciales: [[2.003, .3, T * .6], [2.76, .2 * p.metal, T * .35], [5.4, .16 * p.golpe, T * .16], [8.93, .1 * p.golpe * n.vel, T * .08]] })); return s; } });

registerInstrument({ id: 'pluck', nombre: 'Pluck', cat: 'mel', ref: 60, cola: p => p.dura + .15,
  params: [{ k: 'brillo', nombre: 'Brillo', def: .5 }, { k: 'dura', nombre: 'Duración (s)', min: .08, max: 1.5, def: .4 }, { k: 'reson', nombre: 'Resonancia', def: .3 }, { k: 'abre', nombre: 'Apertura', def: .35 }],
  play(dk, n, p) {
    const s = dk.osc({ onda: 'sierra', f: n.f, voces: 3, abre: 3 + 16 * p.abre, ancho: .8 }); dk.mezcla(s, dk.osc({ onda: 'cuadrada', f: n.f, pulso: .3 }), .45); const c = 700 * Math.pow(18, p.brillo) * (.4 + .6 * n.vel);
    dk.filtro(s, { corte: t => n.f * 1.1 + c * Math.exp(-t * 5.5 / p.dura), q: .7 + 4 * p.reson, polos: 4 }); return dk.env(s, { a: .0015, d: p.dura, s: 0, r: .18, largo: Math.max(n.largo, p.dura * .6) }); } });

registerInstrument({ id: 'cuerda', nombre: 'Cuerda', cat: 'mel', ref: 52, cola: .35,
  params: [{ k: 'brillo', nombre: 'Brillo', def: .55 }, { k: 'dura', nombre: 'Resonancia (s)', min: .3, max: 7, def: 3.2 }, { k: 'pua', nombre: 'Posición de la púa', min: .05, max: .5, def: .19 }, { k: 'caja', nombre: 'Caja', def: .5 }, { k: 'mugre', nombre: 'Amplificador', def: 0 }],
  play(dk, n, p) {
    const br = p.brillo * (.6 + .4 * n.vel), k = Math.pow(110 / n.f, .35), s = dk.cuerda({ f: n.f * Math.pow(2, (dk.rnd() - .5) * dk.sabor.osc.jit / 1200), dura: p.dura * k, brillo: br, pua: p.pua * (1 + .12 * (dk.rnd() - .5)) });
    dk.estereo(s); for (const [f, g, w] of [[104, .8, 0], [212, .7, .5], [405, .38, -.5]]) { const c = dk.copia({ L: s.L, R: null }); dk.filtro(c, { tipo: 'bp', corte: f, q: 3 }); dk.estereo(c); for (let i = 0; i < dk.n; i++) { c.L[i] *= 1 - w; c.R[i] *= 1 + w; } dk.mezcla(s, c, g * p.caja * 1.6); }
    if (p.mugre > 0) { dk.satura(s, p.mugre * 1.4); dk.filtro(s, { corte: 4300, polos: 4 }); } else dk.filtro(s, { corte: 9500 });
    return dk.env(s, { a: .0008, d: 1, s: 1, r: .16, largo: n.largo }); } });

registerInstrument({ id: 'bateria', nombre: 'Batería', cat: 'perc', golpe: true, cola: (p, j) => [.7, .5, .45, .16, .6, 2.6, .8, .2][j.m] || .5,
  carriles: ['Bombo', 'Caja', 'Palma', 'Hi-hat', 'Abierto', 'Crash', 'Tom', 'Rim'], niveles: [1.75, 1.25, .8, .3, .32, .42, 1.1, .5],
  params: [{ k: 'tono', nombre: 'Tono', min: .6, max: 1.6, def: 1 }, { k: 'cuerpo', nombre: 'Cuerpo', min: .4, max: 2, def: 1 }, { k: 'pega', nombre: 'Pegada', def: .45 }, { k: 'brillo', nombre: 'Brillo', def: .5 }],
  play(dk, n, p) {
    const T = p.tono * (1 + (dk.rnd() - .5) * .004 * dk.sabor.osc.jit), D = p.cuerpo, br = .5 + p.brillo;
    const rui = (tipo, corte, d, q, w) => { const r = dk.ruido({ estereo: w || 0 }); dk.filtro(r, { tipo, corte: corte * br, q: q || .8 }); return dk.env(r, { a: .0006, d }); };
    const tambor = (f, sube, vel, d) => dk.env(dk.osc({ onda: 'seno', fase: 0, f: t => f * T * (1 + sube * Math.exp(-t * vel) + sube * 1.6 * Math.exp(-t * vel * 5)) }), { a: .0008, d: d * D });
    if (n.m === 0) { const s = tambor(48, 1.9, 27, .42); dk.satura(s, .2 + .5 * p.pega); return dk.mezcla(s, rui('bp', 3400, .011), .55 * p.pega + .15); }
    if (n.m === 1) { const s = tambor(186, .5, 60, .16); dk.mezcla(s, tambor(322, .3, 60, .09), .45); dk.satura(s, .3 * p.pega); dk.mezcla(s, rui('hp', 1500, .24 * D, .8, .45), .5); return dk.mezcla(s, rui('bp', 4600, .05, .8), .7 * p.pega + .2); }
    if (n.m === 2) { const r = dk.ruido({ estereo: .5 }), h = [0, .0105, .021, .033]; dk.filtro(r, { tipo: 'bp', corte: 1350 * br, q: 1.3 }); let i = 0; for (const x of [r.L, r.R]) for (i = 0; i < dk.n; i++) { const t = i / dk.sr; let e = t > .033 ? .75 * Math.exp(-(t - .033) * 17 / D) : 0; for (const a of h) if (t >= a) e = Math.max(e, Math.exp(-(t - a) * 210)); x[i] *= e; } return r; }
    if (n.m === 3 || n.m === 4) { const ab = n.m === 4, s = dk.metal({ f: 2.05 * T }); dk.mezcla(s, dk.ruido({ estereo: .6 }), .3); dk.filtro(s, { tipo: 'hp', corte: 6200 * br, q: .9, polos: 4 }); return dk.env(s, { a: .0006, d: (ab ? .42 : .055) * D * (.7 + .3 * n.vel) }); }
    if (n.m === 5) { const s = dk.metal({ f: 2.6 * T }); dk.mezcla(s, dk.metal({ f: 1.73 * T }), .7); dk.mezcla(s, dk.ruido({ estereo: 1 }), .75); dk.filtro(s, { tipo: 'hp', corte: 3600 * br, q: .7 }); return dk.env(s, { a: .0015, d: 1.7 * D }); }
    if (n.m === 6) { const s = tambor(112, .55, 22, .42); dk.satura(s, .25 * p.pega); return dk.mezcla(s, rui('bp', 1500, .05), .2); }
    return dk.mezcla(dk.env(dk.modos({ f: 830 * T, parciales: [[1, 1, .09], [2.13, .55, .05]] }), { a: .0006, d: .08 }), rui('bp', 3900, .02), .5); } });
