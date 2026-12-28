<img src="assets/logo.svg" width="96" alt="Logo dk">

# Demo Kit 2

Motor de síntesis en JavaScript puro, sin samples ni librerías. Es la segunda generación de [demo-kit](https://github.com/mialmoga/demo-kit), que se conserva intacto como referencia.

**Estado:** cabina de prueba. Motor, seis sabores, nueve instrumentos, progresiones, guitarrita acompañante, ecosistema de melodías y una página para tocarlos. Todavía no hay piano roll ni proyectos guardados.

## Abrirlo

- `index.html` funciona en GitHub Pages o con doble clic.
- `python3 build.py` genera `dist/demokit2.html`: todo en un archivo, sin conexión.

## Cómo está armado

| Archivo | Qué hace |
|---|---|
| `src/core/dsp.js` | La caja de herramientas (`dk`): osciladores, filtros, saturación, cuerda, modos, metal, envolventes |
| `src/core/flavors.js` | Los sabores: cómo se comporta cada herramienta |
| `src/core/engine.js` | Registro de instrumentos, render de una nota y volumen parejo |
| `src/core/worker.js` | Calcula notas fuera de la pantalla |
| `src/core/music.js` | Acordes, conducción de voces (de Demo Kit 1) y arreglo con semilla |
| `src/core/eco.js` | Ecosistema de melodías: criaturas, evolución y partitura |
| `src/core/acordes.js` | Mapa hexagonal y criadero de progresiones |
| `src/instrumentos/esenciales.js` | Los ocho esenciales |
| `src/instrumentos/guitarra.js` | La guitarrita: patrones, intérpretes, acordes en el diapasón y sonido |
| `src/ui/player.js` | Caché de notas y mezclador en vivo |
| `src/ui/app.js` | La página de prueba |
| `src/ui/eco-ui.js` | El mapa, la partitura y las cosechas |
| `src/ui/acordes-ui.js` | El mapa de acordes en pantalla |
| `src/ui/guitarra-ui.js` | Estilos y patrón escrito de la guitarrita |
| `referencia/dk1.js` | Kit Ultimate, solo para el botón «DK 1» |

Tres ideas sostienen el diseño:

1. **La unidad es la nota, no la pista.** Cada nota distinta se calcula una vez, con hasta 4 tomas que se alternan. Editar una nota no toca las demás.
   La memoria sigue a la música: lo que ya no está en la partitura espera unos 30 segundos y se suelta (`limpia()` en `player.js`).
2. **La mezcla es en vivo.** Volumen, paneo, silencio, sala y bombeo son nodos de Web Audio. El WAV sale del mismo mezclador.
3. **El sabor vive en las herramientas.** Los instrumentos no saben cuál está puesto, así que los plugins también cambian.

## Sabores

| Sabor | Carácter |
|---|---|
| Cristal | Limpio y ancho; la referencia |
| Brasa | Analógico: deriva, filtro que satura, cinta |
| Neón | Más voces, coro, brillo, sala grande |
| Cartucho | Ondas de 32 pasos, ruido digital, envolventes en escalones, eco en vez de sala |
| Casete | Cinta que ondula, agudos gastados, soplido |
| Abismo | Octava abajo, ondas plegadas, parciales estirados, catedral |

Una pista puede llevar un sabor distinto al del proyecto.

## Ecosistema

Nació del prototipo «Ecología de melodías» de Brujo. Cada criatura es una frase corta con un papel: bajo, colchón, cuerda, pluck, melodía, guitarrita o ritmo.

- **Vive** si cabe en el acorde, combina con sus vecinas, entra en los huecos que dejan y respira. Compite solo con las de su papel.
- **El terreno** es la progresión escrita. El bajo sigue la raíz de cada acorde; las demás se acomodan a la escala.
- **Se oye** lo que cae dentro del círculo, una criatura por papel.
- **Las barreras** aíslan regiones: evolucionan aparte.
- **Se puede** alimentar, proteger, quitar y sembrar.
- **Cosechar** guarda lo que suena como partitura fija, exportable a WAV y a MIDI (Demo Kit 1 abre el MIDI).

El azar tiene semilla: un mundo guardado continúa igual si no lo tocas.

## Mapa de acordes

Cada hexágono es una nota: a la derecha está su quinta y arriba a la derecha su tercera mayor. Todo acorde mayor o menor son tres hexágonos que se tocan, y una progresión es un camino.

El **criadero** evoluciona progresiones completas de 4 u 8 acordes. Viven las que se mueven con naturalidad, comparten notas, tienen casa y dan ganas de volver. «Aventura» deja entrar acordes de fuera de la escala. Las que marcas con ♥ tiran de la evolución hacia ellas, y las que descartas la alejan. La elegida se vuelve el terreno del ecosistema de melodías.

La red de notas es la de Euler (Tonnetz). La idea de componer sobre hexágonos llegó por el trabajo de Áureo Puerta Carreño, «El Patrón Secreto de la Música».

## Guitarrita

Acompaña la progresión con un intérprete y un patrón de mano derecha. Cada golpe (rasgueo, cuerda, muteo, tapa) es una nota que se calcula una vez. La notación escrita es la de Demo Kit 1: `6- 3- 2- 1-`, `D D- U- U-`, `@bossa`, y `;` para cambiar de patrón en cada acorde. También vive en el ecosistema, donde inventa sus propios patrones.

Los patrones de bossa se midieron contra [GuitarSet](https://doi.org/10.5281/zenodo.3371780) (Xi, Bittner, Pauwels, Ye y Bello, ISMIR 2018; CC BY 4.0).

Para escribir un plugin: [docs/PLUGINS.md](docs/PLUGINS.md). Lo que sigue: [PENDIENTES.md](PENDIENTES.md).

Licencia MIT.
