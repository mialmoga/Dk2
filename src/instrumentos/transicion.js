// ═══ Demo Kit 2 · instrumentos/transicion.js ═══  La subida: ruido y tono que crecen hasta el final de la nota. Es una nota como cualquier otra: alárgala y tarda más en llegar.
registerInstrument({ id: 'subida', nombre: 'Subida', cat: 'mel', ref: 60, nivel: .8, cola: .25, estudio: true, usaPulso: true,
  params: [{ k: 'brillo', nombre: 'Brillo', def: .6 }, { k: 'tono', nombre: 'Tono', def: .4 }, { k: 'sube', nombre: 'Cuánto sube (octavas)', min: 0, max: 3, def: 1.5 }, { k: 'pulsa', nombre: 'Latido', def: .35 }],
  play(dk, n, p) {
    const T = Math.max(.1, n.largo), x = t => Math.min(1, t / T), s = dk.ruido({ estereo: 1 }), hi = 2500 + 9500 * p.brillo; dk.filtro(s, { tipo: 'bp', corte: t => 260 * Math.pow(hi / 260, x(t)), q: 1.1 });
    if (p.tono > 0) { const o = dk.osc({ onda: 'sierra', f: t => n.f * Math.pow(2, p.sube * (x(t) - 1)), voces: 5, abre: 24, ancho: .9 }); dk.filtro(o, { corte: t => 300 * Math.pow(hi / 300, x(t)), q: 1, polos: 4 }); dk.mezcla(s, o, .5 * p.tono); }
    // el latido va a corcheas y se dobla en la segunda mitad y otra vez al final
    const la = t => { const k = x(t), f = (k < .5 ? 2 : k < .8 ? 4 : 8) / n.pulso; return 1 - p.pulsa * .8 * (.5 - .5 * Math.cos(TAU * f * t)); };
    dk.gana(s, t => (.05 + .95 * Math.pow(x(t), 1.8)) * la(t)); return dk.env(s, { a: .02, d: .1, s: 1, r: .06, largo: n.largo }); } });
