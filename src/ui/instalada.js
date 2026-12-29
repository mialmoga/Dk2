// ═══ Demo Kit 2 · ui/instalada.js ═══  La app instalada: registra sw.js, avisa cuando hay versión nueva y pide que el navegador no borre tus proyectos.
// Solo en la versión en línea: el archivo único de dist/ no trae manifiesto y aquí no hace nada.
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && window.top === window && document.querySelector('link[rel=manifest]')) {
  const { nuevo } = CAB, SW = navigator.serviceWorker, di = m => SW.ready.then(r => r.active && r.active.postMessage(m)); let aviso = null, ultima = 0;
  const revisa = () => { if (!navigator.onLine || Date.now() - ultima < 6e5) return; ultima = Date.now(); di({ op: 'revisa' }); };
  const cambia = async b => { b.disabled = true; b.textContent = 'Actualizando…'; CAB.para(); try { if (window.EST && EST.S) await EST.guarda(true); } catch (x) {} di({ op: 'pasa' }); };
  SW.addEventListener('message', e => { const m = e.data && e.data.dk2; if (m === 'lista') location.reload(); else if (m === 'nueva' && !aviso) { aviso = nuevo('div', { id: 'aversion', role: 'status' }, nuevo('span', { texto: 'Hay una versión nueva.' }), nuevo('button', { texto: 'Actualizar', clase: 'on', onclick: e => cambia(e.currentTarget) }), nuevo('button', { texto: 'Luego', onclick: () => { aviso.remove(); } })); document.body.append(aviso); } });
  addEventListener('load', () => { SW.register('sw.js', { updateViaCache: 'none' }).then(() => setTimeout(revisa, 5000), () => {}); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) revisa(); });
  if (matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
