# Escribir un plugin para Demo Kit 2

Un plugin es un archivo `.js` que llama a `registerInstrument({...})`. Puedes darle esta página y `plugins/vidrio_soplado.js` a tu IA como referencia.

```js
registerInstrument({
  id: 'mi-sinte', nombre: 'Mi sinte', cat: 'mel',   // perc | bajo | acomp | mel
  ref: 60,                                          // nota con la que se empareja su volumen
  cola: p => p.suelta + .1,                         // segundos que suena después de soltar
  params: [{ k: 'brillo', nombre: 'Brillo', def: .5 }, { k: 'suelta', nombre: 'Soltar (s)', min: .05, max: 2, def: .4 }],
  play(dk, n, p) {
    const s = dk.osc({ onda: 'sierra', f: n.f, voces: 5, abre: 18 });
    dk.filtro(s, { corte: t => 400 + 6000 * p.brillo * Math.exp(-t * 6), q: 1.2, polos: 4 });
    return dk.env(s, { a: .005, d: .4, s: .6, r: p.suelta, largo: n.largo });
  }
});
```

`play` devuelve una señal `{L, R}` (`R` es `null` si es mono). No hace falta cuidar el volumen: el motor lo empareja.

## La nota `n`

`f` frecuencia en Hz · `m` nota MIDI o número de carril · `largo` segundos presionada · `vel` fuerza 0–1 · `pulso` segundos por pulso · `de` nota anterior ligada (por ahora solo en `bajo808`)

## Herramientas

Los controles marcados con ƒ aceptan un número o una función del tiempo en segundos.

| Crean señal | Opciones |
|---|---|
| `dk.osc` | `onda` (sierra, cuadrada, triangulo, seno), `f` ƒ, `voces`, `abre` (cents), `ancho`, `pulso` ƒ, `fase`, `fm` (señal), `fmCant` ƒ |
| `dk.ruido` | `estereo` 0–1, `color` (blanco, rosa) |
| `dk.cuerda` | `f`, `dura`, `brillo`, `pua`; para sumar varias en una nota: `en` (señal), `desde` (s), `nivel`, `pan`, `yema`, `una` |
| `dk.modos` | `f`, `parciales: [[razón, nivel, segundos]]`, `ancho` |
| `dk.metal` | `f` (multiplicador) |

| Transforman la misma señal | Opciones |
|---|---|
| `dk.filtro(s, o)` | `tipo` (lp, hp, bp), `corte` ƒ, `q`, `polos` (2, 4), `fuerza` |
| `dk.satura(s, cant, clase)` | `cant` 0–1; sin `clase` decide el sabor |
| `dk.env(s, o)` | `a`, `d`, `s`, `r`, `largo` |
| `dk.gana(s, g)` | `g` ƒ |
| `dk.anillo(s, f, cant)` | modulación en anillo |
| `dk.mezcla(a, b, g)` | suma `b` dentro de `a` |

También: `dk.copia(s)`, `dk.estereo(s)`, `dk.rnd()` y `dk.sabor`.

## Opciones útiles

- Un parámetro con `opts: ['Uno', 'Dos']` sale como lista y vale 0, 1, 2…
- `usaPulso: false` si `play` no usa `n.pulso`: así cambiar el tempo no recalcula nada.
- `fijo: 2.6` calcula siempre esos segundos y corta al tocar: ideal para cuerdas y golpes.

## Reglas

- Usa `dk.rnd()`, nunca `Math.random()`: el mismo proyecto debe sonar igual siempre.
- No guardes estado fuera de `play`: las notas se calculan en varios trabajadores y sin orden.
- Percusión: `golpe: true`, `carriles: ['Bombo', …]` y `cola: (p, j) => segundos según j.m`.
- Usa las herramientas en vez de sintetizar a mano. Lo que hagas a mano no cambia con el sabor.

Los plugins de Demo Kit 1 (`play(K, n)` con `K.add`) no cargan aquí: hay que reescribir su `play`.
