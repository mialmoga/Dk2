// ═══ Demo Kit 2 · ui/paneles.js ═══  Los paneles de la cabina se pliegan tocando su título y se acomodan arrastrando su asa.
// Al arrastrar, todos se encogen a su título para que la lista quepa en la pantalla. El orden y lo plegado se guardan en este navegador.
{
const { $, nuevo } = CAB, caja = $('paneles'), LS = 'demokit2-paneles', todos = () => [...caja.querySelectorAll(':scope>section')], FABRICA = todos().map(s => s.dataset.p), ancho = matchMedia('(min-width:900px)'), SEP = 14;
const orden = () => todos().map(s => s.dataset.p), guarda = () => { try { localStorage.setItem(LS, JSON.stringify({ orden: orden(), pleg: todos().filter(s => s.classList.contains('pleg')).map(s => s.dataset.p) })); } catch (x) {} };
const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';

// cada panel recibe su encabezado: título que pliega, los botones que ya tenía y el asa
for (const s of todos()) { let c = s.firstElementChild; const h = c.matches('h2') ? c : c.querySelector('h2'); if (c === h) { c = nuevo('div', {}); s.prepend(c); c.append(h); } c.className = 'pcab'; h.className = ''; const t = nuevo('span', { texto: h.textContent }); if (h.id) { t.id = h.id; h.removeAttribute('id'); }
  const b = nuevo('button', { clase: 'ptit', 'aria-expanded': 'true', onclick: () => { pliega(s, !s.classList.contains('pleg')); tras(); } }); b.innerHTML = svg('<path d="M5 9l7 7 7-7"/>'); b.append(t); h.replaceChildren(b);
  const a = nuevo('button', { clase: 'asa', title: 'Arrastra para acomodar', 'aria-label': 'Mover panel. Arrastra, o usa las flechas arriba y abajo' }); a.innerHTML = svg([6, 12, 18].map(y => `<circle cx="9" cy="${y}" r="1.7"/><circle cx="15" cy="${y}" r="1.7"/>`).join('')); a.onpointerdown = e => toma(e, s, a); a.onkeydown = e => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault(); const V = vis(), i = V.indexOf(s) + d; if (!V[i]) return; pone(s, i); a.focus(); tras(); }; c.append(a); }

const vis = () => todos().filter(s => !s.hidden);
function pliega(s, si) { s.classList.toggle('pleg', si); s.querySelector('.ptit').setAttribute('aria-expanded', !si); if (!si) dispatchEvent(new Event('resize')); }      // el teclado se mide al volver a verse
// deja el panel en el lugar i de los que se ven; los ocultos conservan a su vecino
function pone(s, i) { const V = vis().filter(x => x !== s); if (V[i]) V[i].before(s); else V[V.length - 1].after(s); }
function tras() { guarda(); pinta(); acomoda(); }
function pinta() { const alguno = vis().some(s => !s.classList.contains('pleg')); $('pplega').textContent = alguno ? 'Plegar todo' : 'Desplegar todo'; $('poriginal').hidden = orden().join() === FABRICA.join(); }
$('pplega').onclick = () => { const si = vis().some(s => !s.classList.contains('pleg')); for (const s of todos()) pliega(s, si); tras(); };
$('poriginal').onclick = () => { for (const k of FABRICA) caja.append(caja.querySelector(`:scope>[data-p="${k}"]`)); tras(); };

// en pantallas anchas: los paneles medianos van en dos columnas, cada uno a la que esté más arriba; los demás, o uno mediano que quede solo, ocupan todo el ancho
function acomoda() { if (!ancho.matches || caja.classList.contains('orden')) return; const y = [SEP, SEP], V = vis(), medio = s => s && s.classList.contains('medio'), par = V.map((s, i) => medio(s) && (medio(V[i - 1]) || medio(V[i + 1]))); V.forEach((s, i) => { if (!par[i]) s.style.gridColumn = '1 / -1'; }); for (const [i, s] of V.entries()) { const h = Math.ceil(s.getBoundingClientRect().height) + SEP, m = par[i], c = m && y[1] < y[0] ? 1 : 0, a = m ? y[c] : Math.max(...y); s.style.gridColumn = m ? c + 1 : '1 / -1'; s.style.gridRow = `${a + 1} / span ${h}`; if (m) y[c] = a + h; else y[0] = y[1] = a + h; } }
const ro = new ResizeObserver(() => acomoda()); for (const s of todos()) ro.observe(s); ancho.addEventListener('change', () => { for (const s of todos()) s.style.gridColumn = s.style.gridRow = ''; acomoda(); });
new MutationObserver(() => { pinta(); acomoda(); }).observe($('eco'), { attributes: true, attributeFilter: ['hidden'] });

// ── arrastrar ── nada cambia de lugar en el documento hasta soltar; mientras, solo se desplazan a la vista
let M = null;
function toma(e, s, a) { if (M || e.button) return; e.preventDefault(); a.focus({ preventScroll: true }); try { a.setPointerCapture(e.pointerId); } catch (x) {} M = { s, a, id: e.pointerId, y0: e.clientY, y: e.clientY, agarre: e.clientY - s.getBoundingClientRect().top, vivo: false }; a.onpointermove = mueve; a.onpointerup = suelta; a.onpointercancel = () => fin(false); addEventListener('keydown', escapa, true); }
const escapa = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fin(false); } };
function empieza() { M.vivo = true; M.sube = scrollY; const top = M.y0 - M.agarre; caja.style.minHeight = ''; caja.classList.add('orden'); M.s.classList.add('lleva'); scrollBy(0, M.s.getBoundingClientRect().top - top); M.V = vis(); M.de = M.a0 = M.V.indexOf(M.s); const y = scrollY; M.R = M.V.map(x => { const b = x.getBoundingClientRect(); return { t: b.top + y, h: b.height }; }); M.agarre = Math.min(M.agarre, M.R[M.de].h - 8); M.paso = M.R[M.de].h + SEP; M.raf = requestAnimationFrame(sigue); }
function mueve(e) { if (!M || e.pointerId !== M.id) return; M.y = e.clientY; if (!M.vivo) { if (Math.abs(M.y - M.y0) < 5) return; empieza(); } lugar(); }
function lugar() { const { R, V, de } = M, t = M.y - M.agarre + scrollY, c = t + R[de].h / 2; let a = 0; for (let i = 0; i < V.length; i++) if (i !== de && c > R[i].t + R[i].h / 2 - (i > de ? M.paso / 2 : -M.paso / 2)) a++; M.a0 = a; V.forEach((s, i) => { s.style.transform = i === de ? `translateY(${t - R[de].t}px)` : i > de && i <= a ? `translateY(${-M.paso}px)` : i < de && i >= a ? `translateY(${M.paso}px)` : ''; }); }
// cerca del borde, la página avanza sola
function sigue() { if (!M || !M.vivo) return; const z = 80, arriba = z + 40 - M.y, abajo = M.y - innerHeight + z, v = arriba > 0 ? -Math.min(14, arriba / 5) : abajo > 0 ? Math.min(14, abajo / 5) : 0; if (v) { const y = scrollY; scrollBy(0, v); if (scrollY !== y) lugar(); } M.raf = requestAnimationFrame(sigue); }
const suelta = e => { if (M && e.pointerId === M.id) fin(true); };
function fin(vale) { const m = M; if (!m) return; M = null; cancelAnimationFrame(m.raf); removeEventListener('keydown', escapa, true); m.a.onpointermove = m.a.onpointerup = m.a.onpointercancel = null; if (!m.vivo) return; caja.classList.remove('orden'); m.s.classList.remove('lleva'); for (const s of m.V) s.style.transform = ''; if (vale && m.a0 !== m.de) { pone(m.s, m.a0); tras(); } else { vale = false; acomoda(); }
  if (vale) { const t = m.s.getBoundingClientRect().top, alto = document.querySelector('header').offsetHeight; scrollBy(0, t - Math.max(alto + 14, Math.min(m.y - m.agarre, innerHeight * .5))); } else scrollTo(0, m.sube); }

// lo guardado; un panel nuevo que no estuviera en la lista queda en su lugar de fábrica
try { const o = JSON.parse(localStorage.getItem(LS) || 'null'); if (o && Array.isArray(o.orden)) { const L = o.orden.filter((k, i) => FABRICA.includes(k) && o.orden.indexOf(k) === i); FABRICA.forEach((k, i) => { if (!L.includes(k)) L.splice(i ? L.indexOf(FABRICA[i - 1]) + 1 : 0, 0, k); }); for (const k of L) caja.append(caja.querySelector(`:scope>[data-p="${k}"]`)); for (const s of todos()) if ((o.pleg || []).includes(s.dataset.p)) pliega(s, true); } } catch (x) {}
pinta(); acomoda();
}
