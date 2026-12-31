# Estabilidad, memoria y recuperación de la imagen

[Volver al proyecto](../README.md) · [Medir la fluidez](hoja-de-ruta.md)

## Puerta de Purchena y el Paseo

Un jugador comunicó una recarga en Safari al subir al coche en Puerta de Purchena y salir por el Paseo de Almería. Estaba intentando grabar la pantalla. Desconocemos la versión del sistema, el modelo exacto y el motivo del reinicio. Hay dos mecanismos que pueden producir síntomas parecidos.

- **Se pierde el contexto gráfico y la página sigue viva.** En la versión de referencia `2af2259`, provocar la pérdida con `WEBGL_lose_context` y devolver el contexto provocaba una recarga explícita. Comprobado en Chromium y en WebKitGTK. Al volver el contexto, [WebGL exige reconstruir los recursos](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextrestored_event).
- **Desaparece el proceso de la página.** iOS puede [terminar procesos para liberar memoria](https://developer.apple.com/documentation/xcode/identifying-high-memory-use-with-jetsam-event-reports). Puede faltar cualquier aviso previo a JavaScript. Hay [informes similares en WebKit](https://bugs.webkit.org/show_bug.cgi?id=300782). La coincidencia con una grabación justifica repetir la prueba con y sin captura. Ninguno de estos indicios identifica por sí solo el motivo de la recarga.

En una partida normal, los primeros pasos para repetir el caso son ir a Puerta de Purchena, acercarse al coche, subir, conducir unos 260 m hacia el sur, pasar a la cabina, frenar y dar marcha atrás. Repetir con la misma orientación de pantalla, hora, tráfico y ajustes. Empezar sin grabar. Repetir con la grabadora de pantalla solo si se desea comparar. Anotar cuándo se inició la grabación. Abrir el centro de control y volver a Safari también puede interrumpir la partida. Los enlaces a un lugar y a una actividad dejan intacta la partida habitual.

## Qué se recupera

El juego detiene la simulación y el sonido, suelta los controles, intenta guardar y muestra la espera. Cuando el navegador devuelve WebGL se reconstruyen los cinco programas, las texturas, los destinos de dibujo y los búferes visibles. La ciudad, el jugador, el vehículo, la cámara, la actividad y el reloj permanecen en la misma sesión. Una nueva pérdida invalida el intento anterior. En segundo plano se espera al regreso antes de iniciar otro.

Los dos primeros cortes de la sesión permiten un intento automático por corte. A partir del tercero se espera a **Reintentar sin salir**. Un error de reconstrucción también requiere una acción. En Automático, una nueva pérdida justifica probar un paso menos de calidad. La elección guardada se conserva. **Reabrir por software** es una navegación solicitada por el jugador. Si el primer montaje de la ciudad no llegó a completarse o se estaba cambiando de plano, se ofrece reabrir el juego.

La partida habitual intenta guardar al subir y bajar, cada cuatro segundos mientras se conduce en movimiento, en el intervalo habitual de doce segundos y al ocultar o abandonar la página. [Ocultar el documento puede ser la última señal observable](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event). El almacenamiento puede estar bloqueado o lleno. Tras cerrar el proceso solo se recupera lo que se pudo guardar. Se mantiene el formato anterior, con sus reglas de reaparición para interiores, transporte y servicios.

## Medición de referencia

Se parte de `2af2259`, la integración de las mediciones de carga posterior a `aaddbe7`. Equipo de desarrollo Linux, Node 22.23.2, trabajo serializado a baja prioridad, con menos de un núcleo de CPU en total por prueba. La comparación de memoria usa el plano incluido y dos vueltas en Fluido con el mismo guion. El programa hace una foto completa en cada punto, prepara reflejos, visita el garaje, la vista aérea y todos los interiores.

| MiB en la prueba de Node | Antes | Con recuperación |
| --- | ---: | ---: |
| Mallas a la llegada | 81,18 | 71,15 |
| Pico de mallas | 296,98 | 287,65 |
| Mallas al regresar, primera vuelta | 256,41 | 246,38 |
| Mallas al regresar, segunda vuelta | 256,41 | 246,38 |
| De ellas, interiores | 72,39 | 72,39 |
| ArrayBuffer a la llegada | 160,49 | 88,77 |
| ArrayBuffer al regresar, segunda vuelta | 180,48 | 112,69 |
| Planos de edificios singulares | 131,55 | 51,16 |
| Copias de recuperación al regresar | 0 | 17,22 |
| Montón de JavaScript tras la segunda vuelta | 337,69 | 339,92 |

**Cómo leer la tabla.** Mallas es la suma lógica de vértices e índices con el formato de WebGL 2. El medidor de Node simula las reservas y liberaciones sin una GPU. El pico corresponde a subidas de mallas. Los demás valores son muestras tras la recogida de basura. Los planos y el respaldo se solapan con ArrayBuffer. Los planos también estiman 64 bytes por transformación. El montón, las reservas del controlador, la caché del navegador y la memoria total de un proceso son medidas diferentes. No se debe sumar la tabla ni usarla como límite de iOS.

En [almeria3d.es](https://almeria3d.es/) se contrastaron los 43 archivos del arranque ligero con las huellas SHA-256 de la versión de referencia. Se recibieron 9.320.785 bytes de contenido con la compresión negociada por curl (2.200.014 de las 38 imágenes WebP). En la web de referencia servida localmente con gzip de nivel 6 para HTML y JS hubo 43 respuestas y 9.278.388 bytes de contenido en el arranque ligero. En Chromium con ANGLE e Intel, 844 × 390 CSS, densidad 2 y 1356 × 627 internos, los arranques independientes en Purchena a pie y en coche usaron respectivamente 98,11 y 112,46 MiB de mallas y 73,67 MiB de texturas en ambos. Las texturas se cuentan con sus niveles y la profundidad con cuatro bytes por píxel. El tamaño transferido es otra magnitud.

### El recorrido con y sin captura de vídeo

En Chromium se repitió cuatro veces la salida hacia el Paseo con la versión de referencia. Se arrancó cada vez en una página nueva con la calidad y el ritmo automáticos, las texturas ligeras, el tráfico activo y el reloj a las 17 h. El guion va a Puerta de Purchena y sitúa el coche al principio del Paseo para repetir la misma maniobra. Sale del coche, vuelve a subir con la tecla de interacción y sigue el eje de la calle durante unos 260 m. La captura empieza antes de subir. Se usa `captureStream(30)` en el lienzo y MediaRecorder con VP8 a 4 Mbit/s sin audio, descartando cada fragmento. El orden de la segunda pareja se invirtió para comprobar que la diferencia se repetía.

| Orden | Captura | FPS | p95 ms | Intervalos > 100 ms | Máximo ms | Pico mallas MiB | Máximo muestreado del grupo MiB |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | No | 25,71 | 87,2 | 9 de 517 | 277,7 | 174,21 | 1.125 |
| 2 | Sí | 11,60 | 161,6 | 64 de 253 | 484,3 | 179,34 | 1.250 |
| 3 | Sí | 10,75 | 186,4 | 78 de 241 | 468,7 | 178,55 | 1.233 |
| 4 | No | 27,05 | 83,5 | 7 de 547 | 212,7 | 172,47 | 1.126 |

El grupo de Linux incluye el navegador, sus procesos auxiliares, el servidor local y el medidor. Se muestreó `memory.current` cada medio segundo desde la maniobra hasta el final de la conducción, sin incluir el arranque. El tiempo entre fotogramas se midió desde que se dio gas. El pico de mallas incluye la llegada. Las texturas se mantuvieron en 73,67 MiB. No hubo recarga espontánea ni pérdida de contexto en estas cuatro pruebas. La diferencia de 106 a 125 MiB del grupo al grabar es una pista para repetir el ensayo en el teléfono. El codificador, el sistema operativo y la limitación de CPU del equipo de pruebas influyen mucho y no permiten atribuir al grabador de iOS esa cifra o esa caída de FPS.

### Cambios de la primera iteración

- Se compactan por palabras de 32 bits las instrucciones y caras irregulares de los edificios. Los índices admiten codificación por diferencias. Si no se ahorra espacio, se conserva una copia ajustada. Los valores flotantes permanecen idénticos bit a bit.
- Se compararon los vértices e índices de 1.447 entradas singulares del plano real. No hubo diferencias. 93 mallas antes permanentes pasaron a construcción bajo demanda. También se compararon tres reconstrucciones de los 37 interiores, sus obstáculos y sus visitantes.
- WebGL guarda con cada malla estática irrepetible una copia compacta. Los búferes dinámicos usan su modelo de trabajo. Calles, reflejos, horizonte, interiores y modelos con plano vuelven a construirse desde el mundo. Al perder el contexto se invalidan los identificadores antiguos. Cuando un objeto reaparece, se sube una sola vez por contexto. Las imágenes de red se conservan como WebP comprimido. El HTML portátil ya incluye esos datos.
- Se forzaron cuatro pérdidas en una sola página de Chromium con la red desactivada tras la carga. Se comprobó la identidad de la simulación, del coche y del estado de actividad al circular, mirar desde la cabina, entrar en El Porrón y abrir el garaje. Una sola navegación y sin errores de WebGL. WebKitGTK 2.54.5 en Linux también recuperó dos cortes. Falta probar en Safari de iPhone y iPad físicos.
- La prueba de integración alterna conducción y vista interior del garaje. Comprueba que sus atajos no cambian la vista durante el corte. En el plano real, los tres intervalos entre la devolución solicitada y el primer dibujo fueron 2,58, 1,47 y 2,57 s. En el aproximado fueron 1,69, 1,36 y 1,33 s. El tercer intento incluye el clic de la prueba. El tiempo que el navegador tarde en ofrecer el contexto puede ser mayor.

Como contraste de la compactación, en Chromium se repitieron dos arranques independientes. Al volante en Puerta de Purchena, las mallas bajaron de 112,46 a 102,46 MiB, con 1.714 búferes frente a los 1.898 anteriores. En San Pedro (`?barrio=Centro&vista=CalleEsclavas`, Fluido, 960 × 600, 17 h) bajaron de 93,80 a 83,77 MiB. Las llamadas de sombra en San Pedro apenas cambiaron, de 206,30 a 205,24 por actualización. La tasa pasó de 52,12 a 51,80 FPS y la llegada de 27,97 a 29,10 s. Una muestra por versión no permite atribuir una diferencia de velocidad al cambio. Las sombras requieren una medición aparte.

### Cambios de la segunda iteración

Se parte de `c15843a`. Mismo equipo, mismas pruebas y el mismo guion. Las cifras de Node son de una pasada por versión, alternando versiones para descartar la carga del equipo.

| MiB en la prueba de Node, plano incluido | `c15843a` | Segunda iteración |
| --- | ---: | ---: |
| Mallas a la llegada | 71,15 | 63,46 |
| Pico de mallas | 287,65 | 258,39 |
| Mallas al regresar, segunda vuelta | 246,38 | 222,12 |
| De ellas, interiores | 72,39 | 64,01 |
| ArrayBuffer al regresar, segunda vuelta | 112,69 | 111,91 |
| Copias de recuperación al regresar | 17,22 | 15,50 |
| Montón de JavaScript a la llegada | 317,99 | 291,03 |
| Montón de JavaScript tras la segunda vuelta | 340,13 | 313,18 |

En el plano aproximado el pico de mallas pasó de 180,73 a 159,21 MiB, el regreso de 167,19 a 147,33 MiB y el montón tras la segunda vuelta de 142,45 a 135,92 MiB.

| Chromium, ANGLE e Intel, 844 × 390 CSS con tacto, Automático, 20 s acelerando desde Puerta de Purchena | `c15843a` | Segunda iteración |
| --- | ---: | ---: |
| Atlas de texturas (37 capas de 512 px con sus niveles) | 49,3 MiB | 5,6 MiB |
| Búferes de mallas al terminar | 103,4 y 104,8 MiB | 90,1 y 90,1 MiB |
| Pico de búferes | 113,8 y 115,2 MiB | 99,4 y 99,4 MiB |
| Montón de JavaScript del navegador | 201 a 203 MiB | 187 a 188 MiB |
| Carga hasta poder jugar | 7,38 y 7,39 s | 7,53 y 7,65 s |
| Llamadas de dibujo por fotograma, parada de la Rambla con tráfico a 960 × 600 | 352 | 343 |

Dos parejas alternadas. Los búferes se cuentan en las llamadas a `bufferData` y `deleteBuffer`. Las dos versiones mantuvieron 60 fotogramas por segundo con la sincronía vertical, sin intervalos de más de 50 ms y sin errores de WebGL. Con la sincronía desactivada tampoco hubo diferencia (86 a 87 llamadas por segundo en ambas). Esta gráfica no permite medir el efecto del programa opaco.

- **Posición en dos enteros.** Las mallas estáticas guardan cada eje en pasos de 1/4096 m desde un origen de metros enteros, con 22 bits para X y Z y 20 para la altura ([vertice.js](../src/vertice.js)). El vértice pasa de 28 a 24 bytes. La diferencia con el flotante original queda por debajo de 0,123 mm y es nula entre 2 y 4 km del origen del plano. Las mallas de más de 1 km o 256 m de alto y las animadas conservan los tres flotantes. El motor por software no cambia.
- **Texturas ASTC en el tamaño ligero.** Si la gráfica ofrece `WEBGL_compressed_texture_astc`, el modo ligero carga las capas ya comprimidas con bloques de 6 × 6 y sus niveles ([astc.js](../src/astc.js), [tools/astc.mjs](../tools/astc.mjs)). No se descodifican imágenes ni se generan niveles. Tras un corte, la extensión se vuelve a activar y se reutilizan los mismos bytes. En dos cortes seguidos a 960 × 600, la vuelta a la partida tardó 2,15 y 2,09 s con ASTC y 2,58 y 2,44 s con las imágenes. Si falta la extensión o falla una capa se usan las imágenes WebP, igual que en la copia portátil y con `?rgba`. **Coste:** la primera descarga del modo ligero crece de 2,15 a 5,86 MB de texturas (5,52 MB con gzip). A 1024 px ocuparían 23 MB frente a unos 9,7 MB de las imágenes, así que la calidad alta sigue con RGBA.
- **Programa opaco.** Los triángulos de materiales que pueden descartar fragmentos (copas, barandillas, rótulos, chorros, horizonte) pasan al final de cada malla al subirla, sin cambiar el orden dentro de cada clase. Los grupos opacos se dibujan primero con una copia del programa sin `discard` y los demás después con el programa habitual. En las sombras, los opacos usan un fragmento vacío. En el recorrido de la prueba de memoria, el 14,2 % de los triángulos puede descartar, y sin el horizonte el 4,4 %. Las llamadas de dibujo por fotograma subieron de 179 a 211 en Puerta de Purchena. Seis vistas (calle, playa, garaje, parada, conducción) se compararon con las de `c15843a`. Las diferencias se limitan al vaivén de las copas y al atuendo aleatorio del personaje. **Falta medirlo en un iPhone**, que es donde se espera el beneficio.
- **Montón de JavaScript.** Al terminar de nivelar, las rasantes de las calles pasan de un objeto por muestra a una sola tabla de números. Las listas de las rejillas espaciales y de los cruces se ajustan a su tamaño al final de la carga: una lista que crece con `push` reserva sitio para 17 elementos al recibir el segundo.
- **Coste en la carga y al circular.** La preparación del escenario pasó de unos 4,3 a unos 4,4 s de CPU en Node y la del coche de 87 a 100 ms. En `npm run fluidez -- --dos-vueltas`, la media por muestra pasó de 0,79 a 0,85 ms y el percentil 99 de 4,67 a 4,99 ms, sin muestras de más de 33,3 ms en ninguna versión. El máximo de mallas en esos recorridos bajó de 155,8 a 137,2 MiB.

- **Lotes de piezas repetidas.** Las mallas de hasta 3.000 triángulos que aparecen cuatro veces o más en una pasada con la misma tinta (ruedas, piezas del tráfico, mobiliario con matriz propia) se dibujan con una sola llamada por instancias. Las matrices viajan en un búfer que se rellena una vez por pasada y el atributo solo está activo durante el lote, así que la misma malla se puede seguir dibujando suelta. Con tráfico, a 960 × 600: en la parada de la Rambla se forman 14 lotes con 59 copias y las llamadas bajan de 352 a 343 pese a las dos pasadas del programa opaco. En Puerta de Purchena, 4 lotes con 17 copias en Fluido y 22 con 101 en Alto. Antes del cambio, todo el envío de dibujo ocupaba entre el 3 y el 4 % de la CPU de un fotograma en Chromium, de modo que la ganancia es pequeña. Las copas y las farolas ya van fundidas en la geometría de cada tesela y no se repiten.
- **Edificios singulares en otro hilo.** Los planos de más de 2.048 vértices y sin correcciones a medida se construyen en un `Worker` ([obrador.js](../src/obrador.js), [landmark-worker.js](../src/landmark-worker.js)), de uno en uno, y la malla vuelve sin copiarse. Se sube en el fotograma siguiente que la pide y se descarta si en 240 fotogramas nadie lo hace. La pantalla de carga, las peticiones urgentes, los planos pequeños y los navegadores sin `Worker` siguen en el hilo principal, igual que todo lo demás tras un primer fallo. El hilo no recibe la ciudad, solo el plano. En la medición previa, estos edificios eran 444 de los 6.130 ms de preparación de cuatro recorridos, con un máximo de 6,6 ms en un fotograma, y ninguna de las 12 muestras de más de 8 ms se debía a ellos. Ese es el margen que libera el cambio. Las teselas necesitan la ciudad completa y siguen en el hilo principal. Al arrancar en Puerta de Purchena se encargan 4 o 5 edificios y la carga no cambió (7,2 a 7,3 s). No se ha medido la memoria propia del hilo.

## Repetir las pruebas

Ejecutar por turnos. Las pruebas ordinarias usan Node. La última abre un Chromium temporal, usa la web compilada en `dist/`, corta la red tras el arranque y comprueba tres recuperaciones, la intervención manual en la tercera y una única navegación. Necesita un Chromium con WebGL 2 y la extensión de prueba. Puppeteer es opcional, solo para el equipo de desarrollo.

```sh
node --test --experimental-test-isolation=none tests/astc.test.mjs tests/compact.test.mjs tests/contexto.test.mjs tests/frustum.test.mjs tests/memoria.test.mjs tests/ortofoto.test.mjs
npm run memoria -- --json
npm run memoria -- --local --json
npm run fluidez -- --dos-vueltas --json
npm run web
npm install --prefix .cache/navegador --no-save --no-package-lock puppeteer-core@26.3.0
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-webgl.mjs
```

Para usar otro ejecutable, fijar `CHROMIUM` con su ruta. Añadir `--local` a la prueba del navegador para cambiar al plano aproximado. Las pruebas con gestos emulados en Chromium sirven para contrastar resoluciones y controles. No sustituyen a las pruebas en Safari.
