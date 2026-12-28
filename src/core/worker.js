// ═══ Demo Kit 2 · worker.js ═══  Trabajador: recibe notas y devuelve audio sin tocar la pantalla.
if (typeof importScripts === 'function' && typeof document === 'undefined') {
  if (typeof renderNota === 'undefined') importScripts('dsp.js', 'flavors.js', 'engine.js', 'voz.js', '../instrumentos/esenciales.js', '../instrumentos/guitarra.js', '../instrumentos/transicion.js', '../instrumentos/voz.js', '../../referencia/dk1.js');
  self.onmessage = e => { const d = e.data; try {
    if (d.op === 'plugin') { instalaPlugin(d.codigo); self.postMessage({ id: d.id }); return; }
    if (d.op === 'sala') { const o = crearSala(SABORES[d.sabor] || SABORES.cristal, d.sr); self.postMessage({ id: d.id, L: o[0], R: o[1] }, [o[0].buffer, o[1].buffer]); return; }
    const t = performance.now(), o = renderNota(d.nota, d.sr); self.postMessage({ id: d.id, L: o.L, R: o.R, malo: o.malo, ms: performance.now() - t }, o.R ? [o.L.buffer, o.R.buffer] : [o.L.buffer]);
  } catch (x) { self.postMessage({ id: d.id, error: x.message }); } };
}
