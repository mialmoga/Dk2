// Plugin de ejemplo para Demo Kit 2. Súbelo con «Cargar plugin» y cámbiale el sabor: el código no cambia y el sonido sí.
registerInstrument({
  id: 'vidrio-soplado', nombre: 'Vidrio soplado', cat: 'mel', version: '1.0', ref: 67,
  cola: p => p.suelta + .1,
  params: [
    { k: 'aire', nombre: 'Aire', def: .5 },
    { k: 'vidrio', nombre: 'Vidrio', def: .5 },
    { k: 'suelta', nombre: 'Soltar (s)', min: .1, max: 3, def: .9 }
  ],
  play(dk, n, p) {
    const s = dk.osc({ onda: 'triangulo', f: t => n.f * (1 + .004 * Math.min(1, t) * Math.sin(t * 32)), voces: 3, abre: 8, ancho: .9 });
    const soplo = dk.ruido({ estereo: 1 });
    dk.filtro(soplo, { tipo: 'bp', corte: n.f * 2, q: 6 });
    dk.mezcla(s, soplo, 1.6 * p.aire);
    dk.filtro(s, { corte: t => n.f * (3 + 5 * Math.exp(-t * 4)), q: 1.4 });
    dk.env(s, { a: .06, d: .5, s: .75, r: p.suelta, largo: n.largo });
    const golpe = dk.modos({ f: n.f, parciales: [[2.32, .5, .5], [4.25, .35, .3], [6.63, .2, .18]] });
    return dk.mezcla(s, golpe, p.vidrio * n.vel);
  }
});
