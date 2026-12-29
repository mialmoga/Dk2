// ═══ Demo Kit 2 · core/espacio.js ═══  El espacio 3D: dónde está cada pista alrededor de la cabeza, cómo se mueve y cómo se oye desde ahí.
// Cada pista lleva esp:{ ang, dist, alt, amp, ancho, mov, ciclo, rev, camino }. Ejes como en Web Audio: x derecha, y arriba, −z al frente. ang en grados: 0 al frente, 90 a la derecha.
// El movimiento sale solo del pulso de la rola: en vivo y al exportar es idéntico.
const MOVS = ['Quieta', 'Órbita', 'Péndulo', 'Ocho', 'Paseo', 'Camino'], CICLOS = [.25, .5, 1, 2, 4, 8, 16], CABEZA = { retraso: .0068, lista: null };
const deGrados = v => { const a = Math.round(Math.abs(v)); return a < 3 ? 'al frente' : a > 177 ? 'atrás' : a + '° ' + (v < 0 ? 'izq.' : 'der.'); };
const ESPACIO = { ang: { k: 'ang', nombre: 'Dirección', min: -180, max: 180, paso: 1, def: 0, ver: deGrados }, dist: { k: 'dist', nombre: 'Distancia', min: 0, max: 4, def: 1, ver: v => v < .25 ? 'adentro' : v < .5 ? 'al oído' : v.toFixed(1) + ' m' }, alt: { k: 'alt', nombre: 'Altura', min: -1.5, max: 1.5, def: 0, ver: v => Math.abs(v) < .06 ? 'al oído' : Math.abs(v).toFixed(1) + (v > 0 ? ' arriba' : ' abajo') }, amp: { k: 'amp', nombre: 'Tamaño', min: 0, max: 1, def: .4 } };
const creaEsp = o => Object.assign({ ang: 0, dist: 1, alt: 0, amp: .4, ancho: 0, mov: 0, ciclo: 4, rev: false, camino: null }, o);
const gira180 = a => ((a + 180) % 360 + 360) % 360 - 180;
// una curva de dirección cruza por el lado corto: de 170° a −170° pasa por atrás, no por enfrente
const enCurvaAng = (C, b) => { const n = C.length; if (b <= C[0][0]) return C[0][1]; if (b >= C[n - 1][0]) return C[n - 1][1]; let a = 0, z = n - 1; while (z - a > 1) { const m = a + z >> 1; if (C[m][0] <= b) a = m; else z = m; } const [x, u] = C[a], [y, v] = C[z]; return y > x ? gira180(u + gira180(v - u) * (b - x) / (y - x)) : v; };
// ruido suave que no se repite, pero siempre igual en el mismo pulso
const paseoN = (c, s) => .55 * Math.sin(TAU * (c * 1 + s)) + .3 * Math.sin(TAU * (c * 1.618 + s * 3.1)) + .15 * Math.sin(TAU * (c * 2.71 + s * 7.7));
// un camino cerrado se recorre en círculo; uno abierto, de ida y vuelta
function enCamino(P, c) { const n = P.length; if (n < 2) return P[0] || [0, -1]; const cer = Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) < .45; let u = ((c % 1) + 1) % 1; if (!cer) u = u < .5 ? u * 2 : 2 - u * 2; const Q = cer ? P.concat([P[0]]) : P; let L = 0; for (let i = 1; i < Q.length; i++) L += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); let q = u * L; for (let i = 1; i < Q.length; i++) { const l = Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); if (q <= l || i === Q.length - 1) { const k = l ? Math.min(1, q / l) : 0; return [Q[i - 1][0] + (Q[i][0] - Q[i - 1][0]) * k, Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * k]; } q -= l; } return Q[0]; }
// E: lo que se eligió · v: {ang, dist, alt, amp} en este instante · c: vueltas del ciclo que van · s: semilla de la pista
function dondeEsp(E, v, c, s) { if (E.rev) c = -c; const r = Math.PI / 180, d = v.dist; let a = v.ang * r, x, y = v.alt, z;
  switch (E.mov) {
    case 1: { a += TAU * c; x = d * Math.sin(a); z = -d * Math.cos(a); y += v.amp * d * .9 * Math.sin(TAU * c); break; }
    case 2: { a += v.amp * Math.PI * Math.sin(TAU * c); x = d * Math.sin(a); z = -d * Math.cos(a); break; }
    case 3: { const u = d * Math.sin(TAU * c), w = d * (.15 + .7 * v.amp) * Math.sin(2 * TAU * c); x = u * Math.cos(a) + w * Math.sin(a); z = u * Math.sin(a) - w * Math.cos(a); break; }
    case 4: { a += v.amp * 2.6 * paseoN(c, s); const e = Math.max(.3, d * (1 + .55 * v.amp * paseoN(c * .8, s + .37))); x = e * Math.sin(a); z = -e * Math.cos(a); y += v.amp * .8 * paseoN(c * .9, s + .71); break; }
    case 5: { const p = enCamino(E.camino || [[0, -1]], c), q = Math.cos(a), w = Math.sin(a); x = (p[0] * q - p[1] * w) * d; z = (p[0] * w + p[1] * q) * d; break; }
    default: x = d * Math.sin(a); z = -d * Math.cos(a); }
  return [x, y, z]; }
const semEsp = id => (hash(id) % 997) / 997;
// lo que se oye según la distancia. A 1 m nada cambia: ni volumen ni brillo
const ganaEsp = d => 1.6 / (1 + .323 * (Math.max(d, .35) - .35) / .35), NIVESP = 1.2;
const adentro = d => { const u = lim((.42 - d) / .32, 0, 1); return u * u * (3 - 2 * u); };

// una etapa por pista: los graves van al centro, lo demás pasa por la cabeza (o por un paneo normal, para bocinas)
function creaEspacial(ctx, bocinas, doble) {
  const g = v => { const x = ctx.createGain(); x.gain.value = v; return x; }, bq = (t, f, q) => { const b = ctx.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; }, ent = g(1), sal = g(1), lejos = g(0), bajos = g(1), fuera = g(1), dentro = g(0), aire = bq('lowpass', 20000, -3), XO = 150; ent.channelCount = 2; ent.channelCountMode = 'explicit';
  const espera = () => { if (bocinas) return g(1); const d = ctx.createDelay(.05); d.delayTime.value = CABEZA.retraso; return d; };      // la cabeza tarda unos milisegundos: lo que no pasa por ella se espera
  ent.connect(bq('lowpass', XO, -3.01)).connect(bq('lowpass', XO, -3.01)).connect(bajos).connect(espera()).connect(sal); ent.connect(bq('highpass', XO, -3.01)).connect(bq('highpass', XO, -3.01)).connect(aire); if (bocinas) aire.connect(fuera); else { const m = bq('peaking', 270, .7), h = bq('highshelf', 3600, 1); m.gain.value = -3; h.gain.value = 2.2; aire.connect(m).connect(h).connect(fuera); }      // la cabeza engorda los medios graves y apaga el brillo: se le devuelve
   aire.connect(dentro).connect(espera()).connect(sal); ent.connect(lejos);
  const P = [], nuevoP = () => { if (bocinas) { const p = ctx.createStereoPanner(); p.channelCount = 1; p.channelCountMode = 'explicit'; P.push([p.pan]); return p; } const p = ctx.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'linear'; p.rolloffFactor = 0; p.channelCount = 1; p.channelCountMode = 'explicit'; P.push([p.positionX, p.positionY, p.positionZ]); return p; };
  if (doble) { const sp = ctx.createChannelSplitter(2); fuera.connect(sp); for (const c of [0, 1]) { const p = nuevoP(); sp.connect(p, c); p.connect(sal); } } else fuera.connect(nuevoP()).connect(sal);
  const ps = [...P.flat(), bajos.gain, fuera.gain, dentro.gain, aire.frequency, lejos.gain], V = new Float64Array(ps.length);
  // posición → valor de cada control
  const valores = (p, ancho) => { const [x, y, z] = p, d = Math.hypot(x, y, z), h = Math.hypot(x, z), G = ganaEsp(d), D = adentro(d), n = d > 1e-3 ? 1 / d : 0; let i = 0; for (let k = 0; k < P.length; k++) { let X = n ? x * n : 0, Y = n ? y * n : 0, Z = n ? z * n : -1; if (doble) { const a = (k ? 1 : -1) * ancho * .7, c = Math.cos(a), s = Math.sin(a), X0 = X; X = X0 * c - Z * s; Z = X0 * s + Z * c; } if (bocinas) V[i++] = lim(X * 1.05, -1, 1) * (1 - D); else { V[i++] = X; V[i++] = Y; V[i++] = Z; } }
    V[i++] = G; V[i++] = G * (1 - D) * (bocinas ? 1.41 : NIVESP) * (doble ? .64 : 1); V[i++] = G * D; V[i++] = Math.max(1500, (d > 1 ? 20000 * Math.pow(d, -.9) : 20000) * (bocinas && z > 0 && h > 0 ? 1 - .55 * z / h : 1)); V[i++] = Math.min(.3, .09 * Math.max(0, d - 1)); return V; };
  return { ent, sal, lejos, ps, valores, doble, muere() { ent.disconnect(); sal.disconnect(); lejos.disconnect(); } };
}
// el navegador carga su cabeza la primera vez que se usa; aquí se espera y se mide cuánto tarda en salir un sonido
function mideCabeza(sr) { return CABEZA.lista = CABEZA.lista || (async () => { try { const c = new OfflineAudioContext(2, 4096, sr), b = c.createBuffer(1, 1, sr), s = c.createBufferSource(), p = c.createPanner(); b.getChannelData(0)[0] = 1; s.buffer = b; p.panningModel = 'HRTF'; p.positionZ.value = -1; s.connect(p).connect(c.destination); s.start(0); const x = (await c.startRendering()).getChannelData(0); let i = 0; for (let k = 0; k < x.length; k++) if (Math.abs(x[k]) > Math.abs(x[i])) i = k; CABEZA.retraso = lim(i / sr, 0, .03); } catch (x) {} })(); }
