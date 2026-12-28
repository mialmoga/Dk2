// ═══ Demo Kit 2 · music.js ═══  Acordes, conducción de voces y arreglo de prueba.
// parseChord y voiceChord vienen de Demo Kit 1 sin cambios: ya funcionaban muy bien.
const PC_NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'], PC_FLAT=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
const PC_OF={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function parseChord(sym){
  let m=/^([A-G])([#b♯♭]?)(.*?)(?:\/([A-G])([#b♯♭]?))?$/.exec(String(sym).trim()); if(!m) return null;
  const acc=a=>a==='#'||a==='♯'?1:a==='b'||a==='♭'?-1:0, root=((PC_OF[m[1]]+acc(m[2]))%12+12)%12, bass=m[4]?((PC_OF[m[4]]+acc(m[5]))%12+12)%12:null;
  let rest=m[3].replace(/[()\s,]/g,''), third=4, fifth=7, seventh=null, sixth=false, ext=[], adds=[], maj=false, dim=false, power=false, alt=false;
  const T=[ // [regex, acción]; el orden importa (los más largos primero)
    [/^(maj|Maj|MAJ|Δ|∆|M)(?=\d)/,()=>{ maj=true; }], [/^(maj|Maj|MAJ|Δ|∆)/,()=>{}],
    [/^(min|mi|m|-)/,()=>{ third=3; }], [/^(dim|°|o)/,()=>{ third=3; fifth=6; dim=true; }], [/^(ø|half)/,()=>{ third=3; fifth=6; seventh=10; }],
    [/^(aug|\+)/,()=>{ fifth=8; }], [/^sus(2|4)?/,(x)=>{ third=x[1]==='2'?2:5; }], [/^add(2|4|6|9|11|13)/,(x)=>{ adds.push({2:2,4:5,6:9,9:14,11:17,13:21}[x[1]]); }],
    [/^(b5|♭5|-5)/,()=>{ fifth=6; }], [/^(#5|♯5|\+5)/,()=>{ fifth=8; }], [/^(b9|♭9)/,()=>{ ext.push(13); }], [/^(#9|♯9)/,()=>{ ext.push(15); }],
    [/^(#11|♯11)/,()=>{ ext.push(18); }], [/^(b13|♭13)/,()=>{ ext.push(20); }], [/^alt/,()=>{ alt=true; }],
    [/^69/,()=>{ sixth=true; ext.push(14); }], [/^6/,()=>{ sixth=true; }],
    [/^(13|11|9|7)/,(x)=>{ const n=+x[1]; seventh=maj?11:dim&&n===7?9:10; if(n>=9) ext.push(14); if(n===11) ext.push(17); if(n===13) ext.push(21); }],
    [/^5/,()=>{ power=true; }] ];
  while(rest){ let ok=false; for(const [re,fn] of T){ const x=re.exec(rest); if(x){ fn(x); rest=rest.slice(x[0].length); ok=true; break; } } if(!ok) return null; }
  if(alt){ seventh=10; ext.push(13,15); fifth=6; }
  const ivs=new Set([0]); if(!power) ivs.add(third); ivs.add(fifth); if(seventh!=null) ivs.add(seventh); if(sixth) ivs.add(9); for(const e of ext) ivs.add(e); for(const a of adds) ivs.add(a);
  const arr=[...ivs].sort((a,b)=>a-b); return {sym:String(sym).trim(),root,bass,ivs:arr,pcs:[...new Set(arr.map(i=>(root+i)%12))]};
}
const VOICINGS=[['suave','Cerrado suave'],['fijo','Cerrado fijo'],['drop2','Abierto (drop 2)'],['drop24','Abierto (drop 2+4)'],['amplio','Amplio (orquestal)'],['alterna','Alternar cerrado/abierto']];
// Un acorde → notas MIDI. `mode` (ver VOICINGS):
//   suave   cerrado, con la inversión y octava más cercanas al acorde anterior (conducción de voces suave)
//   fijo    cerrado, siempre en estado fundamental y cerca de do central: cada acorde y cada vuelta salen idénticos
//   drop2   como «suave», pero la segunda nota desde arriba baja una octava
//   drop24  la segunda y la cuarta desde arriba bajan una octava (con tríadas solo la segunda)
//   amplio  notas del acorde repartidas en dos octavas (alternas suben una octava); con `noRoot` quita la fundamental, que ya toca el bajo
//   alterna cerrado en los compases impares y drop 2 en los pares
// Devuelve {ms, mean}: `mean` es el centro de la versión cerrada, para que la conducción de voces no se desvíe al abrir.
function voiceChord(c,prev,mode,noRoot){
  mode=mode||'suave'; let iv=c.ivs.slice(); if(iv.length>4){ const k=iv.findIndex(x=>x===7||x===6||x===8); if(k>0&&iv.length>4) iv.splice(k,1); } if(iv.length>5){ const k=iv.indexOf(17); if(k>0) iv.splice(k,1); }
  const mean=v=>v.reduce((a,b)=>a+b,0)/v.length, closed=(ivs,r)=>ivs.map((x,i)=>c.root+x+(i<r?12:0)).sort((a,b)=>a-b);
  let cl;
  if(mode==='fijo'){ const v=closed(iv,0), sh=Math.round((prev-mean(v))/12)*12; cl=v.map(m=>m+sh); }
  else { const cands=[]; for(let r=0;r<iv.length;r++){ const v=closed(iv,r), sh=Math.round((prev-mean(v))/12)*12; const ms=v.map(m=>m+sh); cands.push({ms,d:Math.abs(mean(ms)-prev)}); } cands.sort((a,b)=>a.d-b.d); cl=cands[0].ms; }
  while(Math.min(...cl)<48) cl=cl.map(m=>m+12); while(Math.max(...cl)>84) cl=cl.map(m=>m-12);
  const mc=mean(cl); let ms=cl.slice(), open=mode==='drop2'||mode==='drop24'||mode==='amplio'||(mode==='alterna'&&(c.bar||0)%2===1);
  if(open){ const n=ms.length;
    if(mode==='amplio'){ let pool=ms.slice(); if(noRoot){ const rp=((c.root%12)+12)%12, r=pool.filter(m=>((m%12)+12)%12!==rp); if(r.length>=2) pool=r; } ms=pool.map((m,i)=>i%2?m+12:m); }
    else { if(n>=2) ms[n-2]-=12; if(mode==='drop24'&&n>=4) ms[n-4]-=12; }
    ms.sort((a,b)=>a-b); while(Math.min(...ms)<40) ms=ms.map(m=>m+12); while(Math.max(...ms)>96) ms=ms.map(m=>m-12); }
  return {ms,mean:mc};
}

const redondea = x => Math.round(x * 1e6) / 1e6;
// «Am9 | Dm7 G7 | Cmaj7» → [{b (pulso), l, root, ivs, …}] para tantos compases de 4/4
function progresion(texto, compases) {
  const malos = [], T = String(texto).split('|').map(x => x.trim().split(/\s+/).filter(Boolean)).filter(x => x.length), out = []; if (!T.length) return { acordes: [], malos };
  for (let c = 0; c < compases; c++) { const f = T[c % T.length]; f.forEach((s, i) => { const h = s === '%' ? null : parseChord(s); if (!h && s !== '%' && c < T.length) malos.push(s); const l = 4 / f.length; if (h) out.push(Object.assign({}, h, { b: c * 4 + i * l, l, bar: c })); else if (out.length) out[out.length - 1].l += l; }); }
  return { acordes: out, malos };
}
// Arreglo de 16 compases con los ocho instrumentos, calculado a partir de los acordes. La misma semilla da siempre la misma versión.
function arregla(texto, sem) {
  const { acordes, malos } = progresion(texto, 16), r = semilla(sem * 7919 + 13), P = { supersaw: [], pad: [], reese: [], bajo808: [], campana: [], pluck: [], cuerda: [], bateria: [] };
  const elige = a => a[Math.floor(r() * a.length)], nota = (q, b, l, m, v) => P[q].push({ b: redondea(b), l: redondea(l), m, v: v == null ? 1 : v }); if (!acordes.length) return { pistas: P, malos };
  // motivo: un ritmo y un contorno que se repiten; el tercer compás responde al revés y el cuarto descansa
  const ritmo = elige([[0, .75, 1.5, 2.5], [0, 1, 1.5, 2.25, 3], [.5, 1, 1.75, 2.5], [0, .5, 1.5, 2, 3]]), cont = ritmo.map(() => Math.floor(r() * 5) - 1), sube = elige([1, -1]), arp = elige([[0, 2, 1, 3, 2, 4, 3, 1], [0, 1, 2, 3, 4, 3, 2, 1], [4, 2, 3, 1, 2, 0, 1, 3]]), sinc = elige([[0, 1.5, 2.5], [0, .75, 2.5], [0, 1.5, 3]]), bombo = elige([[0, 2.5], [0, 1.75, 2.5], [0, .75, 2.5]]);
  let prev = 62, mel = 74;
  for (const c of acordes) {
    const fuerte = c.bar >= 8, ritmico = c.bar >= 4, v = voiceChord(c, prev, 'suave'), ab = voiceChord(c, prev, 'amplio', true); prev = v.mean; const raiz = 28 + ((c.root - 4 + 12) % 12), fin = c.b + c.l;
    if (!fuerte || c.bar >= 12) for (const m of ab.ms) nota('pad', c.b, c.l * .97, m, .8);
    if (fuerte) for (const s of sinc) { const b = c.bar * 4 + s; if (b >= c.b && b < fin) for (const m of v.ms) nota('supersaw', b, Math.min(s === 0 ? 1.2 : .8, fin - b), m, s ? .85 : 1); }
    const hu = [c.root % 12 + 40 - (c.root % 12 > 7 ? 12 : 0)], cu = [hu[0]].concat(ab.ms.map(m => m - 0)).slice(0, 5); if (!fuerte || c.bar % 4 === 3) for (let i = 0; i < c.l * 2; i++) nota('cuerda', c.b + i / 2, 1.4, cu[[0, 2, 3, 1, 4, 3, 2, 3][i % 8] % cu.length], i % 4 ? .65 : .95);
    if (ritmico && !fuerte) { nota('bajo808', c.b, Math.min(2.2, c.l), raiz); if (c.l > 2.5) nota('bajo808', c.b + 2.5, 1.4, raiz + elige([0, 0, 12, 7]), .9); }
    if (fuerte) { nota('reese', c.b, Math.min(1.4, c.l), raiz); if (c.l > 2) { nota('reese', c.b + 1.5, .9, raiz, .9); nota('reese', c.b + 2.5, 1.4, raiz + (c.bar % 4 === 3 ? 12 : 0)); } }
    if (ritmico) { const e = v.ms.map(m => m + 12); for (let i = 0; i < c.l * 4; i++) if (fuerte || i % 4 !== 1) nota('pluck', c.b + i / 4, .22, e[arp[i % 8] % e.length] + (arp[i % 8] >= e.length ? 12 : 0), i % 4 ? .55 : .9); }
    // melodía: en cada golpe del motivo, la nota del acorde más cercana a donde va el contorno
    const q = c.bar % 4; if (q !== 3 || c.bar === 15) ritmo.forEach((t, i) => { const b = c.bar * 4 + t; if (b < c.b || b >= fin) return; const meta = 74 + (q === 2 ? -1 : 1) * sube * cont[i] * 3 + (q === 1 ? 2 : 0); let mejor = 0, d = 99; for (let m = 64; m < 89; m++) if (c.pcs.includes(m % 12)) { const x = Math.abs(m - meta) + .35 * Math.abs(m - mel); if (x < d) { d = x; mejor = m; } } mel = mejor; nota('campana', b, .5, mejor, i ? .75 : 1); });
  }
  for (let k = 4; k < 16; k++) { const o = k * 4, llena = k >= 8; for (const p of bombo) nota('bateria', o + p, .25, 0); nota('bateria', o + 1, .25, 1); nota('bateria', o + 3, .25, 1); if (llena) { nota('bateria', o + 1, .25, 2, .7); nota('bateria', o + 3, .25, 2, .8); }
    for (let i = 0; i < 8; i++) nota('bateria', o + i / 2, .25, i === 7 && k % 2 ? 4 : 3, i % 2 ? .9 : .55); if (llena && k % 2) { nota('bateria', o + 3.25, .25, 3, .5); nota('bateria', o + 1.75, .25, 7, .6); } if (k % 4 === 3) { nota('bateria', o + 3.5, .25, 6, .8); nota('bateria', o + 3.75, .25, 6, .9); } if (k === 4 || k === 8 || k === 12) nota('bateria', o, .25, 5, .9); }
  for (const k in P) P[k].sort((a, b) => a.b - b.b || a.m - b.m); return { pistas: P, malos };
}
