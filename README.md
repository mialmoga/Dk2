<img src="assets/logo.svg" width="96" alt="Logo dk">

# Demo Kit 2

Motor de síntesis en JavaScript puro, sin samples ni librerías. Es la segunda generación de [demo-kit](https://github.com/mialmoga/demo-kit), que se conserva intacto como referencia.

**Estado:** dos espacios. La **Cabina**, para descubrir ideas (sabores, progresiones, guitarrita, ecosistema), y el **Estudio**, para convertirlas en rola: piano roll, secciones, efectos con curvas, mezcla y proyectos guardados.

## Abrirlo

- `index.html` funciona en GitHub Pages o con doble clic.
- `python3 build.py` genera `dist/demokit2.html`: todo en un archivo, sin conexión.

## Instalarlo

En Chrome, abre la página y elige **Instalar app** (o «Agregar a pantalla principal»). Instalada abre al instante y funciona sin conexión. Mantén presionado el icono para entrar directo al Estudio o a la Cabina.

Las actualizaciones son automáticas: `sw.js` compara lo guardado con lo que hay en línea y avisa con «Hay una versión nueva». **No hay número de versión que subir.** Si agregas un archivo que no esté enlazado en `index.html`, añádelo a `EXTRA` en `sw.js` para que también funcione sin conexión.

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
| `src/instrumentos/transicion.js` | La subida, para los cambios de sección |
| `src/core/voz.js` | Autómata Vocal: letras, sílabas, garganta, boca y nariz |
| `src/instrumentos/voz.js` | La voz como instrumento y sus cantantes |
| `src/core/efectos.js` | Los efectos en vivo y su carácter según el sabor |
| `src/core/espacio.js` | Espacio 3D: posiciones, movimientos y cómo se oye desde ahí |
| `src/ui/player.js` | Caché de notas y mezclador en vivo |
| `src/ui/app.js` | La página de prueba |
| `src/ui/eco-ui.js` | El mapa, la partitura y las cosechas |
| `src/ui/acordes-ui.js` | El mapa de acordes en pantalla |
| `src/ui/guitarra-ui.js` | Estilos y patrón escrito de la guitarrita |
| `src/ui/paneles.js` | Plegar y acomodar los paneles de la cabina |
| `sw.js` · `site.webmanifest` · `src/ui/instalada.js` | La app instalada: sin conexión, iconos y aviso de versión nueva |
| `src/estudio/proyecto.js` | El proyecto: formato, deshacer, guardado y biblioteca |
| `src/estudio/letra.js` | La letra sobre las notas y los cantantes guardados |
| `src/estudio/espacio.js` | La vista de la cabeza y las esferas |
| `src/estudio/teclado.js` | Teclado, pads, metrónomo y grabación |
| `src/estudio/curvas.js` | Los efectos en los paneles y el carril donde se dibujan las curvas |
| `src/estudio/secciones.js` | La tira con el orden de la rola y el panel de cada sección |
| `src/estudio/rollo.js` | El piano roll: dibujo y gestos |
| `src/estudio/visores.js` | La Onda y la silueta detrás de las notas, traídas de Demo Kit 1 |
| `src/estudio/estudio.js` | Pistas, sonido, proyecto, pieles y teclado |
| `src/estudio/estudio.css` | Las dos pieles y el acomodo en teléfono y PC |
| `referencia/dk1.js` | Kit Ultimate, solo para el botón «DK 1» |

Tres ideas sostienen el diseño:

1. **La unidad es la nota, no la pista.** Cada nota distinta se calcula una vez, con hasta 4 tomas que se alternan. Editar una nota no toca las demás.
   La memoria sigue a la música: lo que ya no está en la partitura espera unos 30 segundos y se suelta (`limpia()` en `player.js`).
2. **La mezcla es en vivo.** Volumen, paneo, silencio, sala y bombeo son nodos de Web Audio. El WAV sale del mismo mezclador.
3. **El sabor vive en las herramientas.** Los instrumentos no saben cuál está puesto, así que los plugins también cambian.

## Cabina

Toca el título de un panel para plegarlo y arrastra sus puntitos para cambiarlo de lugar (con teclado, flechas arriba y abajo). El orden y lo plegado se guardan en el navegador; «Orden original» lo regresa.

## Estudio

Se entra con el botón de arriba, o con «Abrir en el estudio» para llevarse el arreglo o una cosecha como pistas editables.

| Gesto | Qué hace |
|---|---|
| Tocar vacío con el lápiz | Pone una nota; si arrastras hacia un lado, la alarga |
| Tocar una nota | La elige. Ya elegida, se arrastra para moverla o desde su orilla derecha para alargarla |
| Dos dedos | Mueven y acercan, con cualquier herramienta |
| Tocar los números de compás | Pone el cursor; arrastrar ahí marca un bucle |
| Tocar la Onda | Cambia entre onda y espectro |
| Tocar el logo | Pantalla completa, también en la Cabina |

En PC: `espacio` toca, `1`–`4` cambian de herramienta, `Ctrl`+`Z`/`Y`/`A`/`C`/`X`/`V`/`D`, `Supr` y flechas; la rueda desplaza, con `Shift` va de lado y con `Ctrl` acerca.

- El proyecto se guarda solo en el navegador (IndexedDB). «Descargar» da un `.dk2.json` para respaldarlo o moverlo a otro equipo.
- Un proyecto que trae plugins pregunta antes de ejecutarlos.
- Hay dos pieles: **Cristal** y **Clásica**, sin resplandor. Si el equipo no alcanza a dibujar mientras suena, los visores bajan su ritmo solos.

### Secciones

Una rola es una lista de vueltas: Intro, Verso, Coro, Verso, Coro. Cada sección guarda sus notas, acordes, escala y largo. Si el Coro sale dos veces, es el mismo Coro: editarlo lo cambia en las dos.

- **Tocar un bloque** lo abre en el piano roll; tocarlo otra vez muestra su panel.
- **Acomodar:** con el dedo, deja presionado un bloque y arrástralo; con ratón, arrástralo directo.
- **«Rola»** prendido toca todo; apagado, repite solo la sección abierta.
- **Separar esta vuelta** la vuelve una sección aparte.
- **Quién toca aquí** calla pistas solo en esa sección, sin borrar sus notas.
- **Cambio de sección** escribe redoble, subida, silencio o platillo como notas normales.
- **«+»** agrega una vacía, una copia, otra vuelta o algo de la cabina, con sus cosechas. Desde la cabina, «Agregar a mi rola» hace lo mismo.

El WAV y el MIDI salen con la rola completa y una marca en cada sección.

### Efectos y curvas

Cada pista lleva filtro, distorsión, coro, compresor y eco, en el orden que quieras (panel Sonido). La rola completa tiene los mismos, más entrada y salida suave (panel Proyecto). Son nodos en vivo: mover una perilla no recalcula notas. La distorsión, el coro y el eco cambian de carácter con el sabor.

El botón de la ondita, junto a cada perilla, abre su **curva**:

- Arrastrar dibuja; tocar pone un punto; arrastrar un punto lo mueve; la goma los borra.
- «Sube», «Baja» y «Ola» llenan la sección, o el bucle si hay uno.
- Las curvas son de cada sección. Donde no hay curva, manda la perilla.

### Teclado y grabar

**Teclado** abre las teclas de la pista elegida, o pads si es batería. En un teléfono parado sale **acostado a toda pantalla sin girar la app**: voltea el teléfono y toca. En pantallas grandes es una franja bajo el piano roll.

- **Arriba:** octavas, Tocar, Grabar, metrónomo, pista, Perilla y ajustes. La cinta muestra las notas de la sección; tócala para elegir desde dónde empieza.
- **Grabar:** detenido, da un compás de cuenta y empieza; sonando, entra en ese momento. En bucle cada vuelta suma notas. Una toma completa se deshace de una vez.
- **Ajustes:** cuenta previa, cuadrar a la rejilla, tamaño de las teclas y «Adelantar», por si lo grabado queda tarde (pasa con Bluetooth).
- **Perillas:** mientras grabas, mover volumen, sala, paneo, un efecto o el ánimo de la voz queda como curva. En el teléfono, «Perilla» cambia la cinta por un control grande.
- **Compu:** `Z S X D C…` y `Q 2 W 3 E…` son dos octavas, `,` y `.` cambian de octava, Intro graba.

### Espacio 3D

**Espacio** muestra una cabeza y cada pista como una esfera a su alrededor. Al encenderlo, el lugar de la esfera sustituye al paneo; apagado, todo suena como siempre.

- **Mover:** arrastra una esfera. El fondo gira la cámara y con dos dedos te acercas. En las vistas «Frente» y «Lado» el arrastre también cambia la altura.
- **Movimientos:** quieta, órbita, péndulo, ocho (cruza la cabeza), paseo, o un camino dibujado con el dedo. Van al tempo: eliges cuántos compases dura la vuelta.
- **Acomodos:** Escenario, Círculo, Carrusel y Frente reparten todas las pistas.
- **Curvas y Grabar:** dirección, distancia, altura y tamaño aceptan curvas. «Grabar» guarda por dónde arrastras la esfera mientras suena.
- **Audífonos o Bocinas:** decide cómo se prepara el sonido, también en el WAV. Para bocinas queda de lado a lado y la distancia.
- **Ligero:** un solo punto por pista, para equipos lentos.

La cabeza es la que trae el navegador (HRTF), así que puede sonar un poco distinta en otro. Los graves (menos de 150 Hz) se quedan al centro. A un metro el sonido no cambia de volumen; más lejos baja, se opaca y gana sala. Hay más detalle en los comentarios de `src/core/espacio.js`.

### Voz

El **Autómata Vocal** canta lo que escribas sobre las notas, en español o en élfico. Canta por frases: las notas seguidas son una sola respiración, la consonante cae antes del pulso y la vocal, justo en él.

- **Escribir:** doble toque en una nota. Espacio pasa a la siguiente; el guion une la sílaba con la que sigue (`me- lo- día`); una nota vacía o con `~` alarga la vocal anterior.
- **Pegar una letra completa:** en Sonido, y se reparte sola en sílabas. Los renglones como `[Coro]` se saltan.
- **Armonías:** las notas que empiezan juntas son voces distintas que cantan lo mismo.
- **Hablar:** cada nota dice una oración completa con su ritmo natural. Los signos `¿? ¡! , .` cambian la entonación.
- **Rapear:** «Armar el flow» convierte tus barras en notas, un renglón por compás, con las sílabas fuertes en los golpes. Luego se mueven como cualquier nota.
- **Ánimo:** Energía, Sorpresa y Cansancio aceptan curvas, así que la voz puede empezar cansada y acabar gritando.
- **Cantantes:** trae varios de fábrica y puedes guardar los tuyos en el navegador. «ADN» cambia de persona sin cambiar los ajustes, y puede salir de un nombre. En «Boca y garganta a detalle» están las resonancias, el brillo y el soplo.
- El sabor también lo colorea, y el MIDI sale con la letra.

No usa grabaciones ni redes entrenadas: es un modelo de pulso glotal y resonancias que se mueven. Las consonantes se afinaron con un reconocedor de voz como juez.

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
