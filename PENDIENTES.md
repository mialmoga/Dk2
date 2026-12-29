# Pendientes

## Siguiente
1. **Oído de Brujo** sobre los 8 instrumentos y los 6 sabores. Nadie los ha escuchado todavía.
2. ✅ **Guitarrita** (28 dic): patrones, notación escrita, intérpretes, muteo, tapa y criatura del ecosistema. Falta el oído de Brujo contra la de Demo Kit 1.
3. **Mapa de acordes, segunda vuelta** (primera hecha el 28 dic): disminuidos y sus en el mapa, duración distinta por acorde, mover el oído del ecosistema por zonas de acordes.
4. **Ecosistema, segunda vuelta** (primera hecha el 28 dic): regiones para verso y coro, volumen por cercanía, que un plugin pueda ser una especie.

5. ✅ **Estudio, primera entrega** (28 dic): piano roll, proyectos, deshacer, bucle, mezcla, dos pieles y visores. Falta probarlo en un teléfono real.
6. ✅ **Secciones** (28 dic): orden de la rola, vueltas compartidas, quién toca en cada una, transiciones, marcas en WAV y MIDI. Falta: tempo y compás distintos por sección.
7. ✅ **Efectos y curvas** (28 dic): cinco efectos por pista y en la rola completa, curvas por sección, entrada y salida suave. Falta: curvas para las perillas propias de cada instrumento y grabar el movimiento de una perilla mientras suena.
8. ✅ **Voz, primera entrega** (28 dic): Autómata Vocal nuevo con letra sobre las notas, cantantes, armonías, élfico, modos Hablar y Rapear, ánimo con curvas y ADN por nombre. Falta: claridad al rapear y en voces muy agudas, y una melodía sugerida para la letra.

### Plan del 29 dic (orden propuesto; el 9 ya está)
9. ✅ **Tocar y grabar en el Estudio** (29 dic): teclado acostado a toda pantalla en el teléfono, pads, metrónomo, cuenta previa, vueltas encimadas y perillas que se graban como curva. Falta: probar el retraso y el ajuste en un teléfono real, fuerza según el toque y controlador MIDI.
10. **Espacio 3D.** Cada pista es una esfera alrededor de una cabeza; se arrastra, y su movimiento va al tempo y acepta curvas por sección. Cuidar:
    - Apagado por defecto: ningún proyecto existente cambia. Encendido, la posición sustituye al paneo.
    - Cabeza: la que trae el navegador (PannerNode HRTF; en Chrome, un compuesto de varias personas). Otro navegador puede traer otra, y el WAV sale con la de quien exporta.
    - Costo medido aquí: 10 pistas quietas 3 % de un núcleo, 10 girando 11 %. En teléfono será más: poner tope y modo ligero.
    - Graves al centro; distancia = menos volumen, menos agudos y más sala; los instrumentos anchos usan dos puntos.
    - Versión para bocinas (paneo normal calculado de la posición), en vivo y al exportar.
    - Una curva de ángulo cruza por el lado corto. Repartir las voces de un acorde o del coro, en una segunda vuelta.
11. **Forja, motor:** tres materiales por instrumento y una docena de fábrica, con audio comparado.
12. **Forja, taller:** pantalla con el teclado del punto 9, guardar y exportar como plugin.
13. **Forja, crianza y curvas** en las perillas de los instrumentos.
14. Melodía sugerida para una letra. Control de Xbox para mover esferas y perillas.
15. **Abrir proyectos `.demokit.json`** de Demo Kit 1 (sonarán distinto).

## Después
- Traer: Batería de 16 carriles, Aether Choir, Neuro Bloom, Theremin, Shepard-Risset.
- Mapa de tempo y compás, controlador MIDI, banco de sonidos, géneros.
- Guardar las notas calculadas en IndexedDB para que la segunda visita sea instantánea.

## Decidido para el estudio (Brujo, 28 dic; ya hecho)
- Se conservan las dos pieles de Demo Kit 1: **Cristal** (vistosa, más pesada) y **Clásica** (sobria, ligera).
- Las dos llevan el visor de **Onda** en la cabecera y la **onda/espectro de fondo en el piano roll**.
- Logo sin fondo dentro de la interfaz (`logo.svg`); con fondo pizarra solo en los iconos de app (`logo-fondo.svg`).

## Límites conocidos
- El volumen se empareja con los valores de fábrica; un ajuste extremo sí cambia el nivel.
- «DK 1» usa ajustes fijos, y en Cuerda suena su pluck porque no tenía una cuerda suelta.
- Cambiar el tempo con la música sonando tarda cerca de un segundo: espera a tener listos los sonidos nuevos.
- Probado en Chromium de escritorio, también emulando un teléfono. Falta un teléfono real, Firefox y Safari.
