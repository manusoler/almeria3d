# Memoria y fluidez al ampliar Almería

[Volver al proyecto](../README.md) · [Diagnóstico y pruebas reproducibles](estabilidad.md)

Los resultados describen los ensayos del equipo de desarrollo. Un iPhone puede disponer de un margen diferente incluso entre dos partidas en el mismo aparato. El sistema decide cuándo necesita recuperar memoria. La versión de iOS, el resto de aplicaciones, la temperatura y el grabador no se conocen en el incidente comunicado.

## Horizonte con menos vértices

Se compara `f554027` con el cambio de [horizon.js](../src/horizon.js). Los edificios lejanos comparten las esquinas de la azotea, que antes se repetían en cada triángulo, y pierden las esquinas de la planta que la desvían menos de medio metro respecto al contorno original. El material de la azotea no lee coordenadas de textura.

| | `f554027` | Con el cambio |
| --- | ---: | ---: |
| Los 389 sectores del horizonte construidos, MiB | 52,40 | 41,19 |
| Vértices | 2.039.120 | 1.576.993 |
| Triángulos | 1.001.364 | 889.788 |
| Tiempo total de construcción en Node, ms | 263 | 277 |
| Pico de mallas en `npm run memoria -- --json`, MiB | 196,98 | 189,64 |
| Mallas al volver, segunda vuelta, MiB | 166,85 | 159,28 |

Sin tolerancia en la planta, 56 sectores de muestra producen exactamente los mismos triángulos que antes. Con medio metro se simplifican 15.492 de los 36.392 edificios y se quitan 39.585 de 278.574 esquinas. En Chromium con calidad Alta se compararon las capturas de San Cristóbal, el mirador del cerro, la Rosa de los vientos, el mirador de la Unión y el Mirador Rojo. Cambian el atuendo aleatorio del personaje, las aves y unas decenas de píxeles en los edificios más lejanos del mirador del cerro, lo mismo en magnitud que entre dos capturas del mismo código. El banco de pruebas de navegador pasa completo sobre el cambio.

Antes se ensayó el simplificador de [meshoptimizer](https://github.com/zeux/meshoptimizer) 1.3 sobre las mallas estáticas del mismo recorrido, con los atributos ponderados para no mezclar materiales. En el horizonte no quitó nada, porque cada cara tiene sus vértices. Con 2 cm de error quitó el 1,5 % de los vértices de las teselas cercanas, el 0,2 % de las lejanas y el 3 % de edificios singulares e interiores. Con 10 cm, entre el 1,5 y el 15 %. Costó 24 ms por tesela cercana y entre 2 y 8 ms en el resto. No se ha incorporado.

## Vértice compacto, texturas ASTC y dibujo por lotes

Se compara `e03de57` con la misma versión tras unir la rama `memoria-y-dibujo`. Una pasada por versión, por turnos y sin límite de CPU, en el mismo equipo. Por eso los FPS no se pueden comparar con los de las tablas siguientes. El detalle de cada cambio está en [estabilidad](estabilidad.md#vértice-compacto-texturas-astc-programa-opaco-lotes-y-edificios-en-otro-hilo).

| `npm run memoria -- --json`, segunda vuelta, MiB | `e03de57` | Tras la unión |
| --- | ---: | ---: |
| Pico de mallas | 223,23 | 196,98 |
| Mallas al volver | 188,67 | 166,85 |
| De ellas, interiores | 72,39 | 64,01 |
| Copias de recuperación | 17,22 | 15,50 |
| Montón de JavaScript | 298,95 | 298,35 |
| ArrayBuffer | 106,31 | 104,59 |

| `node tools/prueba-recorridos.mjs --vueltas=2`, Chromium con ANGLE e Intel | `e03de57` | Tras la unión |
| --- | ---: | ---: |
| Texturas al volver, MiB | 74,01 | 30,26 |
| Pico de mallas, MiB | 219,48 | 195,64 |
| Mallas al volver, MiB | 206,10 | 176,53 |
| Mediana de FPS y de p95 en las 32 paradas | 60 y 18,4 ms | 60 y 18,4 ms |
| Pausas de más de 100 ms al llegar | 0 | 1, de 102 ms |
| Llamadas de dibujo en Puerta de Purchena, segunda vuelta | 246,5 | 272,2 |
| De ellas, por actualización de sombras | 124,1 | 140,1 |
| Programas de WebGL | 5 | 7 |

En `npm run fluidez -- --dos-vueltas --json`, la media por muestra pasó de 0,80 a 0,84 ms y el percentil 99 de 4,61 a 5,02 ms, sin muestras de más de 33,3 ms. El máximo de mallas de esos recorridos bajó de 152,3 a 134,3 MiB.

- El atlas ligero en ASTC ocupa 5,6 MiB frente a 49,3 y el de Estable 1,4 frente a 12,3. Estable usa los niveles pequeños del mismo fichero, sin otra descarga. La primera visita en el perfil ligero descarga 5,86 MB de capas en lugar de 2,15. Con `node tools/medir-arranque.mjs --inicio=trajano`, el inicio comprimido pasó de 9.294.137 a 13.011.189 bytes.
- Si WebGL falla al arrancar después de recibir las capas en ASTC, el motor por software tiene que pedir las imágenes WebP. Antes reutilizaba las que ya habían llegado. Sin conexión en ese momento, el arranque por software no puede continuar hasta recuperarla.
- El programa opaco y el de sombras sin textura añaden una pasada por cada uno. Las llamadas de dibujo suben en torno a un 10 %. El beneficio esperado está en las gráficas que sombrean por teselas, como las de iPhone, y sigue sin medirse en un dispositivo.
- Las sombras conservan la agrupación por matrices de `0a3c118`. Los lotes por instancias solo se usan en la escena.
- `node tools/prueba-webgl.mjs --fallo --rescate --portatil` termina con dos búferes más de los que declara el diagnóstico tras el perfil Estable temporal, igual que en `e03de57` (324 frente a 322 allí, 327 frente a 325 aquí). Queda pendiente de revisar.

## Qué cambió en las mediciones del 1 de enero de 2027

Se compara el punto de partida `2af2259`, que ya incluía `aaddbe7`, con las entregas de recuperación y con el código que acompaña a este informe. Las pruebas se hicieron por turnos en Linux, en grupos limitados a menos de un núcleo de CPU en total. Las pausas de planificación del sistema influyen en los tiempos. Para comparar dispositivos hay que repetir las dos versiones en el mismo aparato y con los mismos ajustes. La [guía de estabilidad](estabilidad.md) describe la recuperación de WebGL, los fallos de reserva y la diferencia entre la captura del lienzo y la grabación de la pantalla.

### Red y tiempo hasta que desaparece el indicador de carga

| Inicio local con compresión | Peticiones | Bytes recibidos | Trajano, s | Coche en Purchena, s | San Pedro, s | Mar, s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Referencia | 43 | 9.278.388 | 28,70 | 28,10 | 27,97 | 28,20 |
| Actual | 43 | 9.294.137 | 29,42 | 29,18 | 29,70 | 28,93 |

Una apertura por destino con el perfil táctil y caché nueva. La columna de red corresponde a Trajano. Las respuestas de la web pública pueden usar otra compresión. En la web de referencia fueron 9.320.785 bytes descargados. Estos tiempos incluyen la preparación del plano real y el primer dibujo, con los límites de la máquina de prueba. Una medición por punto no permite atribuir diferencias pequeñas al código.

### Memoria de la simulación

| Recorrido de Node en Fluido | Pico de mallas | Mallas al volver | Montón al volver | ArrayBuffer al volver |
| --- | ---: | ---: | ---: | ---: |
| Referencia | 296,98 | 256,41 | 337,69 | 180,48 |
| Recuperación y reservas · 6792568 | 287,65 | 246,38 | 340,55 | 112,69 |
| Actual | 223,23 | 188,67 | 299,33 | 106,31 |

MiB en la segunda vuelta de `npm run memoria -- --json`. El pico de mallas bajó un 24,8 % y al regreso quedaba un 26,4 % menos. El contador de geometría incluye los datos lógicos antes de enviarlos a WebGL. El montón y los búferes externos se miden por separado. El resultado depende del tamaño de la ciudad y, al descartar interiores, del trabajo observado al reconstruirlos.

### Recorrido con un mismo contador externo de WebGL

| Versión y vuelta | FPS | Mediana de p95, ms | Pausas en la muestra | Pausas al llegar | Pico de mallas | Mallas al volver | Texturas al volver | PSS al volver |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Referencia · 1 | 41,47 | 59,15 | 0 | 17 | 256,12 | 255,99 | 74,01 | 838,53 |
| Referencia · 2 | 44,35 | 56,30 | 0 | 12 | 277,51 | 255,99 | 74,01 | 869,97 |
| 6792568 · 1 | 44,94 | 56,65 | 0 | 10 | 224,60 | 224,38 | 74,01 | 766,96 |
| 6792568 · 2 | 45,49 | 53,50 | 0 | 20 | 244,85 | 224,27 | 74,01 | 798,81 |
| Actual · 1 | 41,38 | 59,70 | 0 | 20 | 192,03 | 192,03 | 74,01 | 748,57 |
| Actual · 2 | 44,14 | 54,65 | 0 | 19 | 216,59 | 181,27 | 74,01 | 781,78 |

Chromium, 844 × 390 con densidad 2, atlas ligero, Fluido, tráfico y peatones. Dos vueltas de 16 paradas en una misma pestaña, sin red después del inicio. Incluyen el garaje, los paneles, las actividades, un cambio de vehículo y las visitas a los interiores. Se midieron las reservas desde las llamadas de WebGL y se contrastaron con el contador interno cuando estaba disponible. Las pausas son intervalos de más de 100 ms. Los FPS ponderan el tiempo de las muestras de 2,3 s por parada. La mediana da el mismo peso al p95 de cada parada. Las pausas durante la preparación del barrio figuran aparte. La memoria se expresa en MiB. Una raya indica que no se pudo leer el conjunto completo de procesos.

### Por zona

| Parada | Llamadas por fotograma, antes y ahora | Por actualización de sombras, antes y ahora | Triángulos por fotograma, antes y ahora | Mallas actuales, MiB |
| --- | ---: | ---: | ---: | ---: |
| Puerta de Purchena | 276 / 246 | 183 / 121 | 1.014.139 / 1.015.527 | 119,54 |
| Coche en Purchena | 232 / 200 | 176 / 112 | 1.104.457 / 1.106.645 | 133,27 |
| Paseo de Almería | 332 / 298 | 201 / 135 | 1.189.463 / 1.186.007 | 155,75 |
| San Pedro | 285 / 232 | 217 / 112 | 788.775 / 787.945 | 168,36 |
| Calle Real | 137 / 129 | 79 / 64 | 606.876 / 606.619 | 161,86 |
| Trajano | 150 / 149 | 73 / 69 | 861.520 / 863.355 | 161,15 |
| Alcazaba | 312 / 255 | 282 / 165 | 851.477 / 854.549 | 156,42 |
| Catedral | 253 / 230 | 132 / 90 | 530.433 / 502.516 | 167,42 |
| El Zapillo | 290 / 260 | 145 / 85 | 604.624 / 604.608 | 103,16 |
| Paseo marítimo | 364 / 329 | 204 / 134 | 470.727 / 471.306 | 119,70 |
| Puerto | 225 / 203 | 104 / 59 | 390.333 / 390.975 | 98,33 |
| Club de Mar | 115 / 115 | 37 / 32 | 442.298 / 442.631 | 106,39 |
| Torrecárdenas | 317 / 269 | 223 / 115 | 488.997 / 496.719 | 96,03 |
| Universidad | 341 / 299 | 170 / 87 | 725.584 / 725.671 | 91,80 |
| Costacabana | 159 / 139 | 132 / 87 | 188.014 / 188.030 | 75,44 |
| Regreso a Purchena | 272 / 241 | 178 / 116 | 991.743 / 988.496 | 186,65 |

Son medianas de las dos visitas. Las actualizaciones de sombras pueden alternar entre fotogramas. En movimiento varían el tráfico y los peatones. Para aislar la agrupación de sombras se usa además una vista fija con `node tools/prueba-sombras.mjs --recuperar`. La prueba compara los píxeles finales con los del dibujo individual y comprueba el número de triángulos.

### p95 de todos los intervalos

| Serie y vuelta | Intervalos | FPS | p95, ms | Máximo, ms | Máximo al llegar, ms | Pausas al llegar |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 6792568 · 1 | 1.684 | 46,03 | 59,20 | 92,60 | 275,00 | 21 |
| 6792568 · 2 | 1.571 | 42,72 | 57,30 | 81,00 | 305,00 | 15 |
| Actual · 1 | 1.545 | 42,06 | 57,90 | 94,60 | 298,00 | 15 |
| Actual · 2 | 1.594 | 43,34 | 56,80 | 78,40 | 317,00 | 17 |

Estas sesiones independientes usan `tools/prueba-recorridos.mjs --intervalos --procesos` con los contadores del propio motor. El p95 se calcula ordenando todos los intervalos registrados durante las paradas de esa vuelta. Se excluye la carga de cada barrio, igual que en la tabla anterior.

### Coger el coche y salir de Puerta de Purchena

| Motor y versión | Perfil | Grabación | FPS | p95, ms | Pausas de más de 100 ms | Pico del grupo en Linux, MiB |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Chromium · referencia | Automático | sin grabar | 27,60 / 25,67 | 83,50 / 87,20 | 7 / 8 | 1.191,52 / 1.202,36 |
| Chromium · referencia | Automático | lienzo | 12,16 / 11,93 | 172,20 / 183 | 81 / 97 | 1.292,55 / 1.290,54 |
| Chromium · actual | Automático | sin grabar | 27,29 / 26,25 | 81,50 / 84,60 | 6 / 9 | 1.078,36 / 1.063,40 |
| Chromium · actual | Automático | lienzo | 12,63 / 13,79 | 189,60 / 177,70 | 84 / 77 | 1.047,76 / 1.041,77 |
| Chromium · actual | Estable | sin grabar | 28,49 / 30,64 | 81,50 / 81,60 | 4 / 7 | 1.009,21 / 983,46 |
| Chromium · actual | Estable | lienzo | 13,06 / 13,49 | 180,60 / 174 | 80 / 70 | 1.040,63 / 982,57 |
| WebKitGTK · referencia | Automático | sin grabar | 23,79 / 24,03 | 86 / 87 | 14 / 10 | 1.609,21 / 1.708,17 |
| WebKitGTK · referencia | Automático | pantalla | 14,82 / 14,50 | 120 / 152 | 49 / 62 | 1.668,07 / 1.590,20 |
| WebKitGTK · actual | Automático | sin grabar | 26,42 / 24,31 | 77 / 87 | 5 / 10 | 1.723,81 / 1.735,72 |
| WebKitGTK · actual | Automático | pantalla | 18,93 / 17,88 | 99 / 99 | 18 / 21 | 1.676,33 / 1.664,38 |
| WebKitGTK · actual | Estable | sin grabar | 26,11 / 27,13 | 81 / 75 | 6 / 4 | 1.564,71 / 1.546,37 |
| WebKitGTK · actual | Estable | pantalla | 16,43 / 15,05 | 104 / 111 | 36 / 49 | 1.594,96 / 1.579,24 |

Cada pareja recoge las dos pasadas en orden de serie. La segunda serie invierte el orden de los ensayos. Chromium codifica con VP8 a 30 FPS el lienzo del juego. En WebKitGTK el grabador externo lee una pantalla virtual de 844 × 390. El grupo incluye procesos auxiliares y puede variar por el perfil automático. No se puede deducir cuánta memoria consume la grabadora de iOS, ni establecer que el sistema cerrase la pestaña del jugador.

Al grabar con Automático en Chromium, la referencia terminó en 1.153 × 533 y la versión actual en 833 × 385. Sin grabación ambas terminaron en 1.356 × 627. La mejora con vídeo incluye una reducción de resolución bajo carga sostenida. En WebKitGTK con Automático, dos intentos adicionales del segundo trayecto grabado se detuvieron durante la maniobra. El coche seguía frenado tras 15 s de simulación y el documento seguía activo. Se repitió la prueba sin cambiar la ruta y la tabla incluye solo las salidas completas. La variabilidad y la selección de los recorridos completos limitan la comparación.

## Qué se gana y qué trabajo vuelve a hacerse

### Viajes largos y cambios de barrio

La preparación del plano reutiliza esquinas idénticas entre parcelas y ajusta el espacio reservado en las listas de cruces y celdas. La descompresión lee por tramos. En un salto de cámara se devuelven antes de la siguiente subida las calles que quedan fuera del margen visible. El horizonte conserva un sector de margen y reconstruye los que vuelven a hacer falta. Se devuelven también los borradores excepcionales que necesitaron índices de 32 bits. Se conservan el solape, los objetos visibles y el orden de dibujo.

En copias de ensayo se desactivó una parte cada vez. Al conservar calles y edificios lejanos durante el salto, el pico de Node subió de 223,23 a 282,35 MiB y el regreso de 188,67 a 241,07. Retener los borradores grandes elevó los ArrayBuffer al regresar de 106,31 a 122,33 MiB. Sin ajustar las listas de las celdas y los cruces quedaron 321,32 MiB de montón, unos 22 MiB más. Estas diferencias se solapan y dependen del recorrido.

El coste es volver a preparar sectores. Tres ejecuciones por versión de `npm run fluidez -- --dos-vueltas --json`, con 14.596 muestras por ejecución, dieron estas medianas. Se cronometra la preparación de la escena sin dibujar en la GPU. El reloj incluye las esperas provocadas por el límite de CPU.

| Versión | Media, ms | p95, ms | p99, ms | Más de 50 ms | p99 de CPU del hilo, ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 6792568 | 2,24 | 4,94 | 44,67 | 117 | 8 |
| Actual | 2,47 | 5,05 | 50,94 | 155 | 8 |

Se mantiene el cambio por la reducción de los picos de memoria y de los recursos que quedan al volver. Los FPS y el p95 de las paradas en el navegador varían en ambos sentidos según la prueba. El aumento de tirones al viajar merece seguimiento propio.

### Diez vueltas en una sola página

Se repitieron 160 paradas con tráfico, peatones, viajes, paneles y actividades. Se alternaron vehículos salvo en la última serie. Las medidas con recogida de basura al volver sirven para buscar referencias retenidas. El navegador decide cuándo recoger en una partida normal.

| WebGL 2 | FPS durante las muestras | Pausas en muestras | Pausas en llegadas | Peor llegada, ms | Pico de mallas, MiB | Mallas al final, MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| bccd27e | 43,34 | 17 | 148 | 1.012 | 272,23 | 251,43 |
| Actual | 42,81 | 6 | 240 | 496 | 216,95 | 177,32 |
| Actual, mismo coche | 43,31 | 0 | 183 | 795 | 216,28 | 181,53 |

Las pausas son intervalos de más de 100 ms. Con cambios de coche se contaron 59 en la llegada al Paseo y 42 en la de la Alcazaba. Esos viajes del medidor cambian la posición de golpe. Para la salida real desde el aparcamiento conviene usar la prueba de conducción de arriba.

En las dos series actuales el montón creció entre el primer regreso y el décimo, de 186,27 a 194,06 MiB cambiando de coche y de 187,23 a 194,07 MiB con el mismo. Las copias para recuperación pasaron de 19,54 a 22,55 MiB en la primera y se mantuvieron en 19,54 en la segunda. El número de mallas activas al principio y al final coincidió en cada serie, 1.040 y 1.027 respectivamente. La PSS al final fue 788,68 y 788,41 MiB. Queda por aislar el crecimiento del montón. Dos vueltas independientes con `--natural`, sin pedir recogida, acabaron en 991,61 MiB de PSS.

En otras dos vueltas por versión con `--llegadas` se registraron 28 pausas en 32 llegadas con `6792568` y 45 con el código actual. La preparación acumulada fue de 50,35 y 63,14 s. En los intervalos más largos de cada parada, el tiempo acumulado dentro de `world.visible` fue 2,48 y 2,43 s, el de simulación 0,33 y 0,57 y el tiempo fuera de las funciones instrumentadas 0,71 y 1,40. El muestreo de los peores intervalos no identifica una única causa. La traza anida la construcción de calles y edificios dentro de la preparación de la vista. No hay que sumar esos tiempos dos veces.

### Edificios, salas y mapa

- Los índices compactos, la reutilización de memoria temporal y la reconstrucción de mallas se comprobaron por huella del contenido. Coincidieron con el punto de partida los 1.447 modelos singulares, 37 interiores y 8 vistas del plano real, además de 803 modelos, 25 interiores y 8 vistas del aproximado.
- El tamaño inicial de cada sala corresponde a los vértices e índices medidos. Puede crecer si se cambia el modelo. Una sala en montaje conserva su propio espacio hasta terminar la subida. Las siguientes pueden reutilizarlo. Al ocultar la página se liberan el espacio de trabajo y las salas inactivas.
- Las salas inactivas se limitan según la suma de las reservas de calles y edificios singulares. Con el atlas de 256 de Estable comparten lo que queda de esa suma después de la vista exterior. Se sueltan también las salas distantes que se pudieron construir en menos de un turno de 50 ms. Se prioriza conservar las más costosas y la que se está visitando. Una prueba que expulsaba más salas llegó a tardar 595 ms al volver a entrar. Se descartó.
- El minimapa y el navegador del salpicadero conservan cada uno la última consulta de calles y manzanas. En una comparación aislada de 920 repintados de fondo en WebKitGTK, el tiempo acumulado bajó de 5.919 a 4.065 ms y el p95 de 13 a 9 ms. Coincidieron las 154 imágenes contrastadas. Al actualizar la pantalla del coche se reutiliza la textura si no cambian sus dimensiones.
- La ortofoto WebGL se transfiere por cuadrantes con un lienzo temporal de hasta 6 MiB en vez de uno de 24 MiB. La textura final con sus niveles mide 3072 × 2048 y 33.554.428 bytes con el atlas normal. Con el atlas ligero o en Estable mide 1536 × 1024 y 8.388.604 bytes, se compone con el mismo lienzo de 6 MiB y otro de 1,5 MiB que lo reduce a la mitad exacta, para que la textura salga idéntica al rehacerla tras un corte, y no se abre al arrancar: espera a que se abra el mapa o la vista aérea. Al entrar o salir de Estable desde el atlas normal se rehace con el nuevo tamaño. Las cuatro fotos decodificadas se sueltan al cerrar el mapa y se recuperan de las cadenas en memoria al volver, sin red. En software se libera el lienzo de 2.048 × 2.048 antes de crear los niveles. Ambos motores devuelven la ortofoto del terreno al pasar al plano aproximado. Las fotos del callejero siguen disponibles.

En Chromium se visitaron los 37 interiores tres veces con salida a la calle entre visitas. La prueba se repitió en tres sesiones independientes por versión. En las dos últimas se alternó el orden de las versiones.

| Tres sesiones por versión | Pico de mallas WebGL, MiB | p95 primera entrada, ms | p95 segunda vuelta, ms | p95 tercera vuelta, ms |
| --- | --- | --- | --- | --- |
| 6792568 | 219,71 / 220,71 / 219,06 | 208,6 / 199,4 / 294,3 | 109,8 / 115,0 / 112,7 | 83,9 / 120,3 / 89,8 |
| Actual | 190,35 / 195,27 / 188,68 | 175,6 / 195,2 / 173,6 | 95,6 / 101,5 / 114,8 | 187,8 / 79,4 / 199,4 |

Bajaron los tres picos de mallas y el p95 al entrar por primera vez. En dos sesiones empeoró el p95 de la tercera vuelta aunque las salas ya estaban preparadas. La medida incluye el cambio de vista. Con 37 entradas, la segunda más lenta determina el p95. Conviene separar el regreso a la calle, el dibujo y las esperas del sistema en la próxima comprobación.

## Prioridades para las próximas iteraciones

1. Repetir la salida del aparcamiento en un iPhone real con el protocolo de la [guía](estabilidad.md). Separar la apertura del Centro de control, la grabación nativa, el bloqueo y el regreso. Recoger el informe local solo si el jugador quiere compartirlo. Contrastar el momento de la recarga con los registros del dispositivo si están disponibles.
2. Reducir las pausas de llegada al Paseo y la Alcazaba. Separar los viajes del mapa de las transiciones en conducción. Medir por fases la simulación, la preparación de sectores, las esperas y la recogida de basura. Ensayar una reconstrucción más repartida manteniendo los picos de memoria y las vistas.
3. Prolongar la serie de diez vueltas desde una partida ya recorrida. Contrastar los mismos vehículos, las salas activas, los recursos de restauración y la memoria tras recoger. Revisar la lectura inicial en dispositivos con poca memoria y el caso de software, donde los píxeles y la geometría permanecen en RAM.
4. Antes de ampliar una zona, repetir el recorrido y su regreso, medir los nuevos interiores y comparar sombras por actualización, triángulos, memoria activa y pausas. Actualizar los tamaños iniciales a partir de las medidas. Evitar duplicar mallas comunes o guardar referencias a un plano sustituido. Revisar también el coste de regresar a un lugar recién liberado.

## Dónde está el coste

| Parte del motor | Recursos y vida útil | Qué vigilar al modificarla |
| --- | --- | --- |
| [Inicio y cambios de vista](../src/main.js) | La simulación se conserva durante un corte de WebGL. Se reconstruyen los recursos gráficos. El modo de inicio protegido requiere decidir cómo abrir la partida después de interrupciones repetidas sin salida observable. | Probar giro, segundo plano, vuelta, pérdida durante otra reconstrucción y apertura sin red. No crear un segundo bucle de dibujo. |
| [Lectura](../src/data.js), [plano por tramos](../src/leer-plano.js) y [ciudad](../src/city.js) | La versión web separa la ciudad, las alturas y la ortofoto. El archivo portátil incorpora el mapa. Las coordenadas, las calles y los objetos que necesita la simulación sobreviven a los cambios de barrio. | Medir el pico durante la lectura, el montón tras recoger la basura y la duración de cada tramo. El tamaño del gzip explica solo la transferencia. |
| [Vértices](../src/mesh.js) y [edificios singulares](../src/landmark-mesh.js) | El vértice empaquetado ocupa 28 bytes. Los índices ocupan cuatro bytes al construir. En WebGL se usan dos cuando caben sin tocar el valor reservado para reinicio de primitivas. Los planos diferidos conservan las instrucciones y caras necesarias para reconstruirlos. | Registrar el tamaño útil y la capacidad del borrador por separado. Verificar los bytes reconstruidos. Descartar a la vez el modelo y las referencias que lo retienen. |
| [Mundo](../src/world.js), [terreno](../src/ground.js) y [horizonte](../src/horizon.js) | Las calles tienen detalle por distancia, sectores con histéresis y vistas de reflejo. Una foto aérea puede necesitar objetos fuera del recorrido a pie. El horizonte mantiene la silueta lejana. | Repetir cámara aérea y viajes lejanos. El conjunto visible puede exceder el margen de la caché. Comprobar que se libera al regresar. |
| [Renderizado WebGL](../src/render.js), [visibilidad](../src/frustum.js) y [sombreadores](../src/shaders.js) | Las mallas fijas que carecen de otro origen guardan una copia compacta sin pérdida. La subida se difiere al primer uso. La geometría dinámica conserva su fuente. Las copias completas de una malla se agrupan en la profundidad. | Verificar sombras al sol y de noche, transparencias, objetos recortados y deformados, y recuentos tras recuperar. No basta con reducir llamadas si aumentan los triángulos o cambia la imagen. |
| [Motor por software](../src/software.js) | El procesador conserva vértices, índices, mapas de píxeles y la proyección de trabajo. Los retrovisores, la marcha atrás y el salpicadero reutilizan los niveles de sus texturas. | Comparar su RAM por separado. El acceso manual en Estable reduce el atlas. No equivale al presupuesto de WebGL. |
| [Garaje](../src/showroom.js), [carrocerías](../src/vehicle-view.js) y [coches aparcados](../src/parking.js) | Volante, ruedas y piezas comunes se reutilizan. Se devuelve la memoria gráfica de las carrocerías que se dejan de previsualizar y del escenario al cerrar el garaje. | Alternar selección y cancelación, ver exterior e interior. Repetir el catálogo completo antes de atribuir una subida a una fuga. |
| [Tráfico](../src/traffic.js), [peatones](../src/peatones.js) y [personajes](../src/people.js) | Cambiar de escena cambia las personas y los vehículos visibles. El dibujo de una segunda cámara no adelanta el tráfico. | Comparar con la misma hora y tráfico. Registrar ambos recuentos. Incluir la cabina y los espejos en el recorrido. Separar asignaciones breves del montón retenido. |
| [Interiores](../src/rooms.js), [actividades](../src/actividades.js) y [simulación](../src/simulation.js) | La sala se construye al entrar. La partida, los participantes, la cámara y los obstáculos activos deben seguir siendo coherentes aunque cambie la vista. | Visitar todas las salas dos veces. Comparar colisiones, posiciones, mallas y el tiempo de volver a entrar. Probar pérdida con minijuego activo. |
| [Mapa](../src/map.js), [teselas](../src/map-base.js) y [ortofoto](../src/aerial.js) | Al cambiar la escala, los dos juegos de teselas pueden compartir un lienzo. Se cancela el repintado y se reducen las superficies al salir. El mapa y el horizonte usan las mismas fotos originales. | Medir al invertir el zoom y al cerrar. Probar cancelación del montaje, cambio de plano y reapertura sin red. Distinguir las fotos de origen del mosaico que se envía al motor. |
| [Calidad](../src/calidad.js), [guardado](../src/partida.js) y [diagnóstico](../src/diagnostico.js) | El perfil elegido, el aplicado y la resolución se miden por separado. El diagnóstico usa un único registro por pestaña y una ventana móvil. La partida sigue en su almacén habitual. | Ensayar almacenamiento bloqueado y recuperación después de cerrar el proceso. No inferir por el diagnóstico qué componente agotó la memoria. |

### El mar

En [el plano de agua](../src/ground.js) la malla de WebGL 2 conserva 48 × 35 celdas, 3.360 triángulos y 1.764 vértices. Son 49.392 bytes de vértices y 20.160 bytes de índices al enviarlos. El borrador usa 40.320 bytes de índices. Las dos caras grandes de la alternativa por software se recortan en doble precisión. Usarlas también en WebGL puede tapar playas al cruzar el plano cercano. No hay motivo para cambiar esa geometría a partir del tamaño de sus búferes. El coste de sombrear el agua también depende de la superficie visible.

### Cómo comparar los resultados

- **Red** cuenta los cuerpos de las respuestas del arranque. MB se refiere a un millón de bytes. El resto de medidas se expresa en MiB, que equivale a 1.048.576 bytes.
- **JavaScript** separa el montón y el almacenamiento externo de V8. La lectura de los ArrayBuffer de Node y la de almacenamiento externo de Chromium tienen definiciones distintas.
- **Geometría** cuenta el contenido de mallas e índices. El simulador de Node incluye los modelos preparados pendientes de envío. En el navegador se cuentan los búferes en uso. Los índices son parte de cada total.
- **Texturas y destinos** cuentan el tamaño lógico de las imágenes y sus niveles. El recuento incluye las texturas de profundidad, las sombras, los espejos y los reflejos. El lienzo del navegador y las copias del compositor se gestionan aparte.
- **Procesos** usa en Linux la memoria residente proporcional (PSS) de los procesos observables de una instancia de Chromium. Una lectura parcial no se suma en las tablas. El máximo del grupo de Linux puede incluir también el servidor, el grabador y cachés. No equivale a la memoria de una pestaña de Safari. No sumar estas cinco categorías.

## Tras las mejoras de la auditoría del 1 de enero

Medido sobre `950658e` en el mismo equipo, una ejecución de cada herramienta. Las cifras anteriores de cada tabla se conservan como historia.

| Medida | Antes | `950658e` |
| --- | ---: | ---: |
| `npm run memoria`: pico de mallas, MiB | 189,64 | 189,64 |
| `npm run memoria`: mallas al volver, MiB | 159,28 | 159,28 |
| `npm run memoria`: montón al regreso, MiB | 299,33 | 290,71 |
| `npm run memoria`: ArrayBuffer al regreso, MiB | 106,31 | 101,94 |
| `tools/prueba-recorridos.mjs --vueltas=2`: pico de mallas WebGL, MiB | 195,64 | 190,09 |
| `tools/prueba-recorridos.mjs --vueltas=2`: mallas al volver, MiB | 176,53 | 172,81 |
| `tools/prueba-recorridos.mjs --vueltas=2`: texturas al volver, MiB | 30,26 | 22,26 |
| `tools/prueba-planos.mjs --paneles --procesos`: objetos retenidos de la escena anterior | 0 | 0 |

El montón y el ArrayBuffer de Node se tomaron con la sierra reconstruible ya aplicada, que no cambia las mallas. En una carga de escritorio la mayor tarea larga del arranque, la que evalúa el script y reserva el atlas, dura unos 280 ms (tres cargas de `?real&offline` a 1280 × 720 en Chromium sin ventana, leídas con el protocolo de DevTools sin activar su dominio `Runtime`: 280, 282 y 280 ms). Con ese dominio activo, como hace cualquier guion de Puppeteer, la misma tarea sube a 737–742 ms, porque V8 vuelve a recorrer el script de 8,3 MB para anotar las posiciones del código fuente. Esa diferencia es del instrumento y ningún jugador la paga, así que los 720–760 ms que figuraron aquí no sirven de presupuesto; tampoco los 372 ms medidos con el perfilador conectado. Para comparar, mide siempre sin `Runtime`. Con la red limitada a 10 Mbit/s la carga pasó de 21,0–21,4 s a 19,9 s. La memoria de la página en reposo no cambió de forma medible (398,5 y 400,5 MiB de PSS en tres cargas).

### Carga con una conexión lenta

Con WebGL el mundo se monta mientras bajan las texturas, igual que la ciudad. Antes el hilo principal terminaba la ciudad en el primer segundo de esa espera y quedaba ocioso hasta que llegaba la última capa. Medido el 2 de enero de 2027 en Chromium sin dominios de DevTools, con la web compilada servida en local, `?lugar=2`, la red limitada a 10 Mbit/s con 40 ms de latencia y la CPU sin limitar:

| Caso | Antes | Ahora |
| --- | ---: | ---: |
| Escritorio 1280 × 720, hasta poder jugar | 17,4–17,8 s | 14,4–14,5 s |
| Táctil 844 × 390 con densidad 2, hasta poder jugar | 15,2–15,3 s | 12,1–12,2 s |
| Escritorio a 30 Mbit/s | 9,3 s | 8,8 s |
| Pico de memoria de todo el navegador, escritorio | 898–913 MiB | 907–917 MiB |
| Pico de memoria de todo el navegador, táctil | 880–888 MiB | 876–878 MiB |

Sin límite de red no cambia: la mediana de cinco cargas alternas fue de 6,66 s antes y 6,61 s después. Con la CPU limitada a la cuarta parte tampoco (21,4 y 21,6 s en táctil; 28,1 y 28,2 s con la red a 10 Mbit/s): montar la ciudad ocupa ya toda la espera y el mundo apenas empieza. La ganancia es para equipos rápidos con mala conexión. No se ha medido en un teléfono.

Si una textura no se puede reservar o el contexto se pierde a mitad de la descarga, el mundo adelantado se descarta, la ciudad se monta de nuevo y el juego arranca por software como antes (15,8 s en ambos casos con el fallo a los 10,5 s; 17,3 s frente a 17,1 con el contexto cortado).


### Cascada de sombras lejanas en Alto y Ultra

Los perfiles Alto y Ultra reservan un segundo mapa de profundidad de 1024 × 1024 y 16 bits (2 MiB) con radio de 200 m y solo geometría estática. Se rehace al alejarse la cámara 8 m del centro anterior, al girar el sol 0,75° o al entrar una malla nueva en su radio; de noche, en interiores, en el garaje y en la vista aérea no actúa. Fluido, Equilibrado, Estable y el motor por software no reservan nada y su imagen no cambia (15 escenas comparadas). Conduciendo 25 s en Alto a 1280 × 720 en Chromium, dos pasadas de cada versión, el intervalo entre fotogramas fue de 16,7 ms en el p50, el p95 y el p99 con y sin la cascada; con ella hubo 7 fotogramas de más de 25 ms en una pasada (máximo 33,4) y ninguno en la otra, y unos 2.400 dibujos en el mapa lejano frente a unos 700.000 en total.

