# Estabilidad, memoria y recuperación de la imagen

[Comparativa de las seis iteraciones y prioridades de rendimiento](mediciones-motor.md)

[Volver al proyecto](../README.md) · [Medir la fluidez](hoja-de-ruta.md)

## Puerta de Purchena y el Paseo

Un jugador comunicó una recarga en Safari al subir al coche en Puerta de Purchena y salir por el Paseo de Almería. Estaba intentando grabar la pantalla. Desconocemos la versión del sistema, el modelo exacto y el motivo del reinicio. Hay dos mecanismos que pueden producir síntomas parecidos.

- **Se pierde el contexto gráfico y la página sigue viva.** En la versión de referencia `2af2259`, provocar la pérdida con `WEBGL_lose_context` y devolver el contexto provocaba una recarga explícita. Comprobado en Chromium y en WebKitGTK. Al volver el contexto, [WebGL exige reconstruir los recursos](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/webglcontextrestored_event).
- **Desaparece el proceso de la página.** iOS puede [terminar procesos para liberar memoria](https://developer.apple.com/documentation/xcode/identifying-high-memory-use-with-jetsam-event-reports). Puede faltar cualquier aviso previo a JavaScript. Hay [informes similares en WebKit](https://bugs.webkit.org/show_bug.cgi?id=300782). La coincidencia con una grabación justifica repetir la prueba con y sin captura. Ninguno de estos indicios identifica por sí solo el motivo de la recarga.

Para repetir el caso en una partida normal, ir a Puerta de Purchena, acercarse al coche, subir, conducir unos 260 m hacia el sur, pasar a la cabina, frenar y dar marcha atrás. Mantener la misma orientación de pantalla, hora, tráfico y ajustes. Los enlaces a un lugar o una actividad dejan intacta la partida habitual.

1. Hacer el recorrido sin grabar. Si hay una interrupción, anotar el momento y abrir el diagnóstico en la misma pestaña antes de recargarla de nuevo.
2. Abrir y cerrar el Centro de control al llegar al coche, sin iniciar la captura. Repetir por separado bloqueando el dispositivo y cambiando de aplicación. Observar si vuelve a la pausa, aparece la recuperación de la imagen o se reinicia la web.
3. Solo si se quiere comparar, [iniciar la grabación de pantalla](https://support.apple.com/es-es/102653) y esperar a que termine la cuenta atrás antes de subir. Anotar si el fallo ocurre antes o después de empezar a grabar. No hace falta enviar el vídeo.

Si está disponible, un [informe de jetsam de iOS](https://developer.apple.com/documentation/xcode/identifying-high-memory-use-with-jetsam-event-reports) puede aclarar qué proceso terminó el sistema y por qué. Hay que contrastar tanto el proceso con motivo de terminación como la hora del incidente. El informe del juego no tiene acceso a esos registros. Evitar pedir el registro completo del teléfono, que puede incluir datos de otras aplicaciones.

Para comprobarlo en el propio teléfono, buscar **Ajustes → Privacidad y seguridad → Análisis y mejoras → Datos del análisis**. [Apple muestra dónde se encuentran esos registros](https://developer.apple.com/videos/play/wwdc2022/10119/?time=614). Los nombres pueden variar con el idioma y la versión. Si hay un `JetsamEvent` a la hora del problema, mirar qué entrada tiene `reason`. Que Safari o un proceso de WebKit figure en la lista, o incluso como el de mayor consumo, no demuestra que iOS lo haya terminado. Si no hay datos, basta con el informe del juego y estos detalles voluntarios.

> Modelo de iPhone o iPad y versión de iOS o iPadOS. Minutos que llevaba jugando. Si la captura estaba sin iniciar, en la cuenta atrás o grabando. Si estaba subiendo al coche, arrancando o ya conduciendo. Último mensaje que vio antes de volver a jugar.

## Qué se recupera

El juego detiene la simulación y el sonido, suelta los controles, intenta guardar y muestra la espera. Cuando el navegador devuelve WebGL se reconstruyen los cinco programas, las texturas, los destinos de dibujo y los búferes visibles. La ciudad, el jugador, el vehículo, la cámara, la actividad y el reloj permanecen en la misma sesión. Una nueva pérdida invalida el intento anterior. En segundo plano se espera al regreso antes de iniciar otro.

Antes de quitar la pausa, se comprueban las reservas y se dibuja la primera imagen sin avanzar la simulación. Así se incluye el coste de las mallas que permanecían comprimidas hasta el primer dibujo, también dentro del garaje. Si falla, se liberan las reservas de ese intento y se ofrecen alternativas.

Los dos primeros cortes de la sesión permiten un intento automático por corte. A partir del tercero se espera a **Reintentar sin salir**. Un error de reconstrucción también requiere una acción. En Automático, el segundo corte da paso a Estable. La elección guardada se conserva. **Reabrir por software en Estable** es una navegación solicitada por el jugador. En esa reapertura se usa el atlas pequeño para limitar la memoria de las imágenes en la CPU. El motor por software puede necesitar más RAM que WebGL para la geometría. Si el primer montaje de la ciudad no llegó a completarse o se estaba cambiando de plano, se ofrece reabrir el juego.

Los enlaces de visita (un lugar, un barrio, un plan, una búsqueda, el garaje o un vuelo) mantienen su comportamiento. Permiten recuperar la imagen en el sitio sin escribir encima de la partida habitual. Al **reabrir** por software desde un enlace se vuelve al destino del enlace. En una partida habitual que ya arrancó se retira la opción de empezar de cero (`?inicio`) para leer el último guardado.

La partida habitual intenta guardar al subir y bajar, al entrar en un interior y al salir, antes de cambiar de plano, en el segundo siguiente a un viaje, cada cinco segundos o sesenta metros en marcha y al parar, cada doce segundos el resto del tiempo y al perder el foco durante el juego, ocultar o abandonar la página. Un cierre sin aviso al volante deja sin registrar, como mucho, cinco segundos de recorrido. Si el almacenamiento falla o dos escrituras seguidas tardan cada una más de un fotograma al ritmo elegido (hasta 60 FPS), el intento periódico en marcha se rige solo por los cinco segundos. No se repite una escritura sin cambios. [Ocultar el documento puede ser la última señal observable](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event). El almacenamiento puede estar bloqueado o lleno. Tras cerrar el proceso solo se recupera lo que se pudo guardar. Se mantiene el formato anterior, con sus reglas de reaparición para interiores, transporte y servicios.

Al forzar el cierre del proceso local de Chromium en el Paseo, el coche reapareció a 82,74 m del punto guardado. La búsqueda de calzada descartaba el tramo peatonal y lo desplazaba a otra calle. Ahora, si el jugador ya conducía allí, se comprueba la plataforma completa, incluso en los cruces con otras calles. Si la posición sigue libre, recupera el vehículo detenido. En un barrido de 131 posiciones cada dos metros en cada plano se conservó el punto guardado en las 262 comprobaciones. No cambia dónde se puede aparcar o por dónde circulan el tráfico y las rutas del GPS.

Con el cambio de posición ya aplicado se separaron tres pruebas durante el mismo recorrido.

1. Enviar al juego la señal de pérdida de foco con la página todavía visible dejó 13,59 m entre el coche y el último guardado. Tras añadir el guardado al perder el foco, la diferencia fue inferior a un centímetro. Esta señal se simuló con `blur`, sin intentar detectar si hay un grabador activo.
2. Abrir otra pestaña de Chromium detuvo el reloj de simulación. Al volver, el juego esperaba en pausa y se pudo seguir conduciendo.
3. Terminar el proceso de la página de prueba sin avisar al juego y reabrirla conservó el coche, la cámara y la distancia del último guardado. El informe leyó la actividad «coche» de la sesión anterior y señaló la interrupción de causa desconocida. Según el momento en que cayó el último guardado de cuatro segundos, quedaron sin guardar 5,37 y 38,79 m en dos pasadas.

Se ensayaron dos intervalos fijos alternando el orden en la salida de 260 m. Cada escritura guardó hasta 188 caracteres en esta partida. Los datos son de Chromium con la CPU limitada. Un segundo de reloj del navegador puede abarcar más de un segundo real si el sistema aplaza la ejecución.

| Intervalo de prueba | Escrituras | Tramo máximo sin guardar | p95 por escritura | Máximo |
| --- | ---: | ---: | ---: | ---: |
| 4 s | 5 | 56,12 m | 0,7 ms | 0,7 ms |
| 1 s | 20 | 14,28 m | 1,3 ms | 71,9 ms |
| 1 s | 20 | 14,53 m | 1,0 ms | 4,0 ms |
| 4 s | 6 | 56,53 m | 0,6 ms | 0,6 ms |

El margen de progreso mejoró en ambas pasadas de un segundo. Una de las 40 operaciones tardó más de 70 ms. De ahí que se compruebe el tiempo real de cada intento antes de decidir el siguiente. Las señales de pausa y de salida siguen siendo independientes.

Al repetir el cierre en la versión con ese mecanismo, la última escritura válida conservó 131 m de conducción y quedaron 11,23 m desde el guardado hasta el corte. Se recuperó la posición escrita con el vehículo parado y la cámara elegida. Es un resultado de esa pasada. No hay un límite garantizado de distancia o tiempo perdido.

## Diagnóstico en la misma pestaña

En **Pausa → Diagnóstico de la partida** se puede revisar el JSON, copiarlo o descargarlo. La pantalla de recuperación también permite descargarlo. Esta herramienta no realiza envíos ni accede a sensores, cuentas, cámara o micrófono. Si el portapapeles no está disponible, se selecciona el texto para copiarlo manualmente. El informe no forma parte de la partida guardada.

La aplicación escribe un resumen de hasta 4.096 caracteres en [sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage). Cuando se vuelve a abrir en la misma pestaña, mantiene en memoria el último resumen que pudo leer. Puede faltar al cerrar la pestaña, si el navegador no conserva los datos o si se bloquea el almacenamiento. En el informe se ve lo que se conoce de la sesión anterior y la actual.

- La versión es una huella abreviada del contenido común de la compilación. Al servir las fuentes aparece «desarrollo». Se estiman sistema y familia del navegador mediante la información que este publica. Pueden estar ocultos o ser imprecisos.
- Se usan etiquetas conocidas para los últimos 12 sucesos. Se incluyen barrio aproximado del juego, actividad, número de sala y vista si procede. Se excluyen coordenadas, calles, búsquedas, texto libre de errores, identificadores y contenido de la partida.
- Los tiempos de los sucesos se dan en segundos de juego activo. Los FPS, el percentil 95 y el máximo usan los últimos 180 intervalos disponibles, incluyendo la espera del limitador. Se excluyen las pausas de menú y las interrupciones. Las llamadas y triángulos de WebGL cuentan geometría indexada. El motor por software cuenta los triángulos que llegan al rasterizador y no tiene llamadas WebGL.
- Las mallas incluyen vértices e índices. Se indican por separado los índices, los límites de visibilidad, las copias, los planos y el WebP comprimido. Calles, edificios e interiores son subconjuntos de las mallas. En WebGL el total de texturas incluye el atlas con sus niveles, la pantalla, las sombras, los reflejos, los espejos y la ortofoto. La profundidad incluye las partes correspondientes de esos destinos de dibujo. En software se cuentan una vez los materiales compartidos y la profundidad está dentro de las superficies de dibujo. No se deben sumar las categorías. El informe no estima la memoria total de Safari.
- Una [navegación de tipo recarga](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceNavigationTiming/type) no permite saber por sí sola quién la inició. Se registra el botón de reintento del juego y se distinguen los cortes de WebGL, la salida, la vuelta desde la caché y el [descarte indicado por el navegador](https://developer.chrome.com/docs/web-platform/page-lifecycle-api) cuando existe esa señal. [Puede faltar el evento de salida](https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event). Dos recargas sucesivas sin aviso en la misma pestaña ofrecen un inicio protegido antes de crear el contexto, decodificar imágenes y construir la ciudad. Es una precaución ante la repetición, sin atribuir una causa.

## Cuándo utilizar Estable

| Ajuste | Qué cambia |
| --- | --- |
| Automático | Parte del tipo de puntero y de los núcleos anunciados. Reduce detalle y después resolución con lentitud sostenida. Recupera pasos al mejorar el ritmo. |
| Fluido | Mantiene las distancias cortas y las sombras de 1.024 píxeles. Limita la imagen a unos 850.000 píxeles. |
| Estable | Usa Fluido con el primer paso de reducción de Automático, 85 % de cada dimensión. Puede bajar dos pasos más. Reduce el atlas a 256 píxeles por lado de cada capa. |
| Ahorro | Limita a 30 FPS en movimiento y 15 en reposo. Se elige por separado en Fotogramas. |
| `?ligero` | Usa imágenes ligeras si están disponibles y capas de 512 píxeles al arrancar. No cambia la distancia de visión. |
| `?cpu` | Activa el motor por software. Las mallas, texturas y superficies de dibujo ocupan memoria de la CPU. |

Las 37 capas con sus niveles de detalle ocupan 197,33 MiB en RGBA8 a 1.024, 49,33 MiB a 512 y 12,33 MiB a 256. Estable reutiliza las descargas ligeras y ajusta las capas en el dispositivo. En WebGL se puede cambiar en caliente desde la pausa. Se prepara el nuevo atlas y se libera el anterior al comprobar que funciona. Durante ese cambio ambos coexisten brevemente. El tamaño de referencia al salir de Estable depende del juego de imágenes descargado al abrir. En software la resolución cambia al seleccionar y el atlas se prepara al iniciar.

El enlace `?estable`, la elección en el inicio protegido y la reducción al segundo corte en Automático duran solo esa sesión. La opción de la pausa sí guarda la elección del jugador. La plataforma no decide por sí sola si se aplica Estable.

En Automático, una llegada con calles en preparación interrumpe la cuenta de fotogramas lentos cuando el jugador está parado. Al conducir, el juego sigue midiendo durante la carga de calles. Puede reducir el detalle si la lentitud se mantiene, primero en la distancia y las sombras y después en la resolución. Para recuperar detalle espera a que termine la carga. Los perfiles elegidos manualmente mantienen su ajuste.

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

En un segundo ensayo se muestrearon las asignaciones de V8 con el inspector de Node, a intervalos de 32 KiB. Se usó el plano incluido, sin preparar el coche, el garaje ni los personajes comunes. Después de recoger la basura se midieron 91,04 MiB de montón al leer el plano, 210,34 tras preparar la ciudad, 316,49 al completar la primera vista y 322,86 después de visitar los 37 interiores. Los ArrayBuffer crecieron de 82,59 a 82,69 MiB en esas visitas, mientras las mallas de las salas sumaban 72,39 MiB. Medir solo el montón ocultaría buena parte de ese aumento. En la primera vista destacaron las asignaciones del lector, de los edificios y objetos de la ciudad y de la red de calles. La atribución por muestreo es aproximada.

En [almeria3d.es](https://almeria3d.es/) se contrastaron los 43 archivos del arranque ligero con las huellas SHA-256 de la versión de referencia. Se recibieron 9.320.785 bytes de contenido con la compresión negociada por curl (2.200.014 de las 38 imágenes WebP). En la web de referencia servida localmente con gzip de nivel 6 para HTML y JS hubo 43 respuestas y 9.278.388 bytes de contenido en el arranque ligero. En Chromium con ANGLE e Intel, 844 × 390 CSS, densidad 2 y 1356 × 627 internos, los arranques independientes en Purchena a pie y en coche usaron respectivamente 98,11 y 112,46 MiB de mallas y 73,67 MiB de texturas en ambos. Las texturas se cuentan con sus niveles y la profundidad con cuatro bytes por píxel. El tamaño transferido es otra magnitud.

### El recorrido con y sin captura de vídeo

En Chromium se repitió cuatro veces la salida hacia el Paseo con la versión de referencia. Se arrancó cada vez en una página nueva con la calidad y el ritmo automáticos, las texturas ligeras, el tráfico activo y el reloj a las 17 h. El guion va a Puerta de Purchena y sitúa el coche al principio del Paseo para repetir la misma maniobra. Sale del coche, vuelve a subir con la tecla de interacción y sigue el eje de la calle durante unos 260 m. La captura empieza antes de subir. Se usa `captureStream(30)` en el lienzo y MediaRecorder con VP8 a 4 Mbit/s sin audio, descartando cada fragmento. El orden de la segunda pareja se invirtió para comprobar que la diferencia se repetía.

| Orden | Captura | FPS | p95 ms | Intervalos > 100 ms | Máximo ms | Pico mallas MiB | Máximo muestreado del grupo MiB |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | No | 25,71 | 87,2 | 9 de 517 | 277,7 | 174,21 | 1.125 |
| 2 | Sí | 11,60 | 161,6 | 64 de 253 | 484,3 | 179,34 | 1.250 |
| 3 | Sí | 10,75 | 186,4 | 78 de 241 | 468,7 | 178,55 | 1.233 |
| 4 | No | 27,05 | 83,5 | 7 de 547 | 212,7 | 172,47 | 1.126 |

El grupo de Linux incluye el servidor local, el medidor y los procesos de Chromium que permanecen en ese grupo. El escritorio puede separar el proceso principal del navegador. Se muestreó `memory.current` cada medio segundo desde la maniobra hasta el final de la conducción, sin incluir el arranque. El tiempo entre fotogramas se midió desde que se dio gas. El pico de mallas incluye la llegada. Las texturas se mantuvieron en 73,67 MiB. No hubo recarga espontánea ni pérdida de contexto en estas cuatro pruebas. La diferencia de 106 a 125 MiB del grupo al grabar es una pista para repetir el ensayo en el teléfono. El codificador, el sistema operativo y la limitación de CPU del equipo de pruebas influyen mucho y no permiten atribuir al grabador de iOS esa cifra o esa caída de FPS.

Después se repitió la misma maniobra de 260 m sobre `bccd27e`. Se usaron dos tandas con cuatro combinaciones cada una y se invirtió el orden en la segunda. Cada celda muestra la primera y la segunda pasada, en ese orden.

| Perfil | Captura | FPS | p95 en ms | Intervalos > 100 ms | Pico de mallas en MiB | Máximo muestreado del grupo en MiB |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Automático | No | 28,78 / 28,02 | 82,6 / 83,0 | 6 / 8 | 162,12 / 163,41 | 1.090,09 / 1.059,79 |
| Automático | Sí | 11,41 / 10,82 | 177,3 / 182,9 | 76 / 82 | 167,79 / 172,86 | 1.168,35 / 1.180,80 |
| Estable | No | 28,77 / 30,73 | 82,7 / 79,3 | 5 / 6 | 163,16 / 163,12 | 1.061,93 / 999,37 |
| Estable | Sí | 13,23 / 13,50 | 180,9 / 156,4 | 64 / 58 | 171,30 / 167,95 | 1.144,06 / 1.145,99 |

En Automático, con la captura del lienzo, la diferencia del grupo fue de +78,26 y +121,01 MiB. En Estable las texturas ocuparon 34,88 MiB frente a 73,67 MiB y la grabación también elevó la memoria del grupo. No hubo recargas ni pérdidas de WebGL en las ocho pasadas. El codificador, el sistema de captura y la GPU del teléfono pueden comportarse de otra manera.

### Grabar la pantalla virtual completa

En WebKitGTK se repitió la salida desde el aparcamiento con el código de `2af2259`. Un servidor X privado mostró únicamente la prueba en 844 × 390. FFmpeg codificó en memoria la pantalla de ese servidor desde el comienzo del trayecto, con H.264 por software a 30 FPS y 4 Mbit/s, sin sonido. Se descartó la salida. El servidor gráfico, el juego, la grabadora y el medidor compartieron un grupo de Linux limitado al 92 % de un núcleo. Tanto la competencia por la CPU como el ajuste automático del juego influyen en las medidas.

| Orden | Grabación | FPS | p95 (ms) | Más de 100 ms | Pico de mallas (MiB) | Texturas al llegar (MiB) | Pico de grupo muestreado (MiB) |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | No | 23,79 | 86 | 14 | 275,54 | 84,04 | 1.609,21 |
| 2 | Sí | 14,82 | 120 | 49 | 251,03 | 75,56 | 1.668,07 |
| 3 | Sí | 14,50 | 152 | 62 | 249,39 | 75,56 | 1.590,20 |
| 4 | No | 24,03 | 87 | 10 | 277,79 | 84,04 | 1.708,17 |

El pico de memoria proporcional de FFmpeg fue 48,67 y 49,93 MiB. Se incluye en el grupo y no hay que volver a sumarlo. El pico muestreado del grupo aumentó 58,86 MiB en la primera pareja y disminuyó 117,97 MiB en la segunda. Ambas grabaciones terminaron con menos recursos gráficos del juego y con peor fluidez. No se reprodujo una recarga. Estos ensayos no permiten estimar cuánto ocupa la grabadora de iOS ni qué proceso pudo terminar el teléfono.

### Tres salidas en cabina sin reiniciar la página

En `0a3c118` repetimos el paseo de unos 307 m en Chromium a partir de la plaza, con el tráfico activado. Se buscó el vehículo a pie y se cambió de vista con V para conducir desde el interior. Se repitió por separado con captura del lienzo desde la web. Cada grupo de tres salidas mantuvo una misma página, sin forzar la recogida de basura. Se volvió a colocar al jugador en la plaza entre salidas. Las vueltas consecutivas no son muestras independientes.

| Captura | Pasada | FPS | p95 (ms) | Más de 100 ms | Mallas al llegar (MiB) | Pico de mallas acumulado (MiB) | Resolución al llegar |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| No | 1 | 22,67 | 93,3 | 13 | 146,12 | 154,88 | 1.356 × 627 |
| No | 2 | 27,42 | 80,6 | 4 | 143,90 | 159,24 | 1.153 × 533 |
| No | 3 | 27,32 | 79,4 | 1 | 146,68 | 159,24 | 1.153 × 533 |
| Sí | 1 | 12,69 | 180,5 | 99 | 147,34 | 160,23 | 980 × 453 |
| Sí | 2 | 14,81 | 105,7 | 55 | 148,06 | 160,23 | 833 × 385 |
| Sí | 3 | 14,75 | 111,4 | 66 | 149,18 | 160,23 | 833 × 385 |

La resolución cambió durante ambas series en Automático. La diferencia de FPS incluye esa adaptación y el trabajo de grabar. El pico acumulado de mallas no subió en la tercera vuelta. Para buscar una fuga hacen falta más recorridos y medidas de otras clases de memoria.

### Cambios de la primera iteración

- Se compactan por palabras de 32 bits las instrucciones y caras irregulares de los edificios. Los índices admiten codificación por diferencias. Si no se ahorra espacio, se conserva una copia ajustada. Los valores flotantes permanecen idénticos bit a bit.
- Se compararon los vértices e índices de 1.447 entradas singulares del plano real. No hubo diferencias. 93 mallas antes permanentes pasaron a construcción bajo demanda. También se compararon tres reconstrucciones de los 37 interiores, sus obstáculos y sus visitantes.
- WebGL guarda con cada malla estática irrepetible una copia compacta. Los búferes dinámicos usan su modelo de trabajo. Calles, reflejos, horizonte, interiores y modelos con plano vuelven a construirse desde el mundo. Al perder el contexto se invalidan los identificadores antiguos. Cuando un objeto reaparece, se sube una sola vez por contexto. Las imágenes de red se conservan como WebP comprimido. El HTML portátil ya incluye esos datos.
- Se forzaron cuatro pérdidas en una sola página de Chromium con la red desactivada tras la carga. Se comprobó la identidad de la simulación, del coche y del estado de actividad al circular, mirar desde la cabina, entrar en El Porrón y abrir el garaje. Una sola navegación y sin errores de WebGL. WebKitGTK 2.54.5 en Linux también recuperó dos cortes. Falta probar en Safari de iPhone y iPad físicos.
- La prueba de integración alterna conducción y vista interior del garaje. Comprueba que sus atajos no cambian la vista durante el corte. En el plano real, los tres intervalos entre la devolución solicitada y el primer dibujo fueron 2,58, 1,47 y 2,57 s. En el aproximado fueron 1,69, 1,36 y 1,33 s. El tercer intento incluye el clic de la prueba. El tiempo que el navegador tarde en ofrecer el contexto puede ser mayor.

Como contraste de la compactación, en Chromium se repitieron dos arranques independientes. Al volante en Puerta de Purchena, las mallas bajaron de 112,46 a 102,46 MiB, con 1.714 búferes frente a los 1.898 anteriores. En San Pedro (`?barrio=Centro&vista=CalleEsclavas`, Fluido, 960 × 600, 17 h) bajaron de 93,80 a 83,77 MiB. Las llamadas de sombra en San Pedro apenas cambiaron, de 206,30 a 205,24 por actualización. La tasa pasó de 52,12 a 51,80 FPS y la llegada de 27,97 a 29,10 s. Una muestra por versión no permite atribuir una diferencia de velocidad al cambio. Las sombras requieren una medición aparte.

### Vértice compacto, texturas ASTC, programa opaco, lotes y edificios en otro hilo

Estas medidas se tomaron en la rama `memoria-y-dibujo` antes de unirla con las entregas del 1 de enero. Se parte de `c15843a`. Mismo equipo, mismas pruebas y el mismo guion. Las cifras de Node son de una pasada por versión, alternando versiones para descartar la carga del equipo.

| MiB en la prueba de Node, plano incluido | `c15843a` | Rama |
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

| Chromium, ANGLE e Intel, 844 × 390 CSS con tacto, Automático, 20 s acelerando desde Puerta de Purchena | `c15843a` | Rama |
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

### Desde el aparcamiento de Puerta de Purchena

Se repitió la salida con el plano incluido y las acciones normales desde la plaza en la segunda iteración, antes de acortar el intervalo de guardado de cuatro segundos. El personaje caminó algo más de 21 m, subió, salió marcha atrás y giró para entrar en el Paseo. Automático con tráfico a las 17 h, 844 × 390 con densidad 2, cuota del 92 % de un núcleo. Una pasada válida por condición. La primera maniobra de ensayo con un desvío lateral no llegó al destino y se descartó. Se comprobó la maniobra corregida en la simulación con tráfico a 10, 15, 30 y 60 Hz y dos series de intervalos variables.

| Captura | Coche, m | FPS | p95 ms | Intervalos > 100 ms | Máximo ms | Llamadas por fotograma | Triángulos por fotograma | Pico mallas MiB | Máximo muestreado del grupo MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| No | 307,18 | 26,88 | 85,3 | 9 de 758 | 313,3 | 319,20 | 994.220 | 163,45 | 1.132,72 |
| Sí | 306,96 | 10,82 | 190,8 | 111 de 349 | 624,7 | 306,55 | 852.529 | 164,91 | 1.275,67 |

Una navegación y cero pérdidas de contexto en ambas. En la pasada sin captura se cronometró también el guardado. Con captura, Automático terminó a 1153 × 533 y sin ella a 1356 × 627. La diferencia de 142,95 MiB en el grupo de Linux se produjo con apenas 1,46 MiB de diferencia en el pico de mallas. Hay que medir la captura y la aplicación juntas. El recuento de triángulos por sí solo no explica los tirones.

Como prueba aparte, se activó la captura antes de caminar y se provocaron dos pérdidas de WebGL en marcha con la red desactivada. El personaje recorrió 21,18 m a pie y 307,13 m en coche. La captura seguía activa al llegar, con 10.246.376 bytes de vídeo descartados. Hubo dos recuperaciones en la misma página. El juego terminó en Estable a 1153 × 533 con 94,88 MiB de mallas y 34,88 MiB de texturas. La pausa más larga entre imágenes fue de 4,11 s, incluidos los 800 ms de espera forzada. Esta pasada solo comprueba la recuperación.

### Diagnóstico y perfil Estable

En Chromium, con el plano aproximado y la red desactivada, se alternaron Automático, Estable, Fluido, Estable y Automático. El total estimado de texturas de WebGL pasó de 73,67 a 34,88 MiB y volvió al mismo valor al desactivar Estable. Los cambios mantuvieron el número de texturas activas y no dieron errores de WebGL. Se probaron la pausa táctil, el teclado y el mando simulado, la copia y la descarga en memoria, la recarga con salida registrada y dos sin señal de salida. El inicio protegido se mostró antes de pedir las texturas. En WebKitGTK 2.54.5 con el plano incluido, las dos pérdidas desde el coche se recuperaron en el mismo documento. En la segunda se activó Estable.

También se completó el trayecto desde la plaza en WebKitGTK 2.54.5 con un perfil temporal, ventana de 844 × 390 y ahorro a 30 FPS. Se recorrieron 21,18 m a pie y 308,40 m al volante. Se forzaron dos cortes gráficos durante la marcha. El reloj de la simulación se detuvo en ambos. El último fotograma llegó con WebGL 2 y 95,57 MiB de mallas. Esta prueba usó el motor de WebKit de escritorio en Linux, sin grabador.

### Dos vueltas por la ciudad en el navegador

En Chromium, con Fluido, ritmo libre, tráfico, plano incluido y el servidor desconectado tras arrancar, se completaron dos vueltas en la misma página. Se visitaron Puerta de Purchena a pie y en coche, Paseo de Almería, San Pedro, Calle Real, Trajano, Alcazaba, Catedral, El Zapillo, paseo marítimo, Puerto, Club de Mar, Torrecárdenas, Universidad, Costacabana y de nuevo Purchena.

En cada vuelta se movió el mapa, se cambió de coche en el garaje, se abrieron la cámara aérea y el álbum, se alternaron día y noche y se desactivó y reactivó el tráfico. Se iniciaron cometa, rayuela y dardos y se entró y salió de los 37 interiores. La prueba duró 214 s incluido el arranque. No hubo errores del motor ni cortes gráficos.

| Regreso a Purchena | Mallas MiB | Pico acumulado MiB | Interiores MiB | Texturas MiB | Montón V8 MiB | Almacenamiento externo V8 MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Primera vuelta | 245,94 | 246,11 | 72,39 | 74,01 | 211,81 | 125,94 |
| Segunda vuelta | 246,87 | 267,84 | 72,39 | 74,01 | 215,84 | 126,02 |

En los dos regresos había 13 texturas, 5 programas y 5 destinos de dibujo. Las 37 salas seguían cargadas. Esta retención es reproducible. Dos vueltas no bastan para descartar una fuga. En San Pedro se midieron 217 llamadas por actualización de sombras en las dos vueltas. Cada muestra de fluidez se inicia tras preparar la vista y dura 2,3 s. Las esperas al llegar se recogen por separado.

En una vuelta independiente se pudo reanudar en el mapa, el garaje, la cámara aérea, el álbum, cometa, rayuela y dardos tras un corte en cada escena. Se mantuvo una única navegación. En la copia portátil abierta sin conexión y con el plano aproximado, las tres recuperaciones tardaron 2,62, 2,34 y 2,49 s desde la devolución del contexto solicitada en la prueba. En la tercera se pulsó el botón de reintento.

## Uso de la memoria durante la partida

Se midieron por separado los cambios sobre la versión `bccd27e`. La prueba de vídeo reproduce el giro en la plaza. Los ensayos de giro de pantalla, garaje, mapa y cambios de calidad aíslan otros picos que se pueden producir en esa misma sesión.

### La primera imagen en coche

En el plano incluido se arrancó en Puerta de Purchena con el coche, sin vídeo y con tráfico. El perfil Automático empleó en los dos casos un atlas de 512 píxeles por capa y una resolución interna de 1.356 × 627. La primera columna usa `bccd27e` y pide el atlas ligero explícitamente. En la segunda se comprobó también que el ajuste automático táctil escogía ese mismo atlas. La muestra de WebGL corresponde a la vista ya cargada. El tiempo de arranque llega hasta que el juego avisa de que se puede jugar.

| Chromium en Linux, una ejecución por versión | Antes | Con subidas aplazadas y sombras por instancias |
| --- | ---: | ---: |
| Respuestas con contenido | 43 | 43 |
| Arranque en segundos | 28,80 | 27,79 |
| Mallas subidas | 857 | 216 |
| Mallas en WebGL, MiB | 102,46 | 78,83 |
| Texturas en WebGL, MiB | 73,67 | 73,67 |
| Copias compactas en CPU, MiB | 13,56 | 13,56 |
| Montón de V8 tras recoger basura, MiB | 187,21 | 187,18 |
| Almacenamiento externo de V8, MiB | 109,20 | 109,20 |
| PSS leída en los siete procesos de Chromium, MiB | 675,77 | 663,28 |
| Llamadas por fotograma | 240,66 | 205,81 |
| Llamadas por actualización de sombras | 193,98 | 122,53 |
| Triángulos por fotograma | 1.127.948 | 1.130.354 |

La reserva de mallas se puede comprobar en el contador del motor. El tráfico y los tiempos cambian entre pasadas. Una lectura de PSS incluye partes compartidas de los procesos y no equivale al pico del grupo de Linux ni a la memoria de un iPhone.

### Escritorio en Automático

Se arrancó tres veces por versión en el coche de Puerta de Purchena, con perfiles vacíos de Chromium. Se alternaron los dos ejecutables. Estos son los valores centrales de las tres lecturas de cada indicador.

| Arranque a 1.280 × 720 | `bccd27e` | Subidas diferidas y sombras agrupadas |
| --- | ---: | ---: |
| Tiempo hasta poder jugar, s | 30,50 | 30,29 |
| Mallas subidas | 985 | 366 |
| Mallas en WebGL, MiB | 147,14 | 123,55 |
| Copias compactas en CPU, MiB | 14,33 | 14,33 |
| PSS de Chromium, MiB | 701,74 | 691,21 |
| Montón de V8, MiB | 188,81 | 189,42 |
| Almacenamiento externo de V8, MiB | 118,75 | 118,83 |
| Llamadas por fotograma | 433,12 | 344,38 |
| Llamadas por actualización de sombras | 236,36 | 141,49 |
| Triángulos por fotograma | 1.668.985 | 1.688.185 |
| FPS medios | 42,35 | 43,90 |
| p95 en ms | 50 | 50 |

Las mallas ocuparon de 145,42 a 149,89 MiB antes y de 123,53 a 126,06 MiB después. Los intervalos de arranque se solaparon, entre 29,74 y 30,58 s en la referencia y entre 29,37 y 31,18 s después. La cuota de CPU del ensayo incluye todo el navegador.

Se salió de la misma plaza con tráfico y el reloj fijo a las 17 h. La ventana y la imagen interna eran de 1.280 × 720, con una densidad de 1 y capas de 1.024 píxeles. En ambas pasadas se midieron 228,08 MiB de texturas en WebGL. Se contabilizaron los siete procesos de Chromium en las tres lecturas de PSS de cada pasada.

| Conducción sin grabar en Chromium | `bccd27e` | Subidas diferidas y sombras agrupadas |
| --- | ---: | ---: |
| Metros en coche | 306,90 | 306,66 |
| Pico de mallas en MiB | 244,86 | 224,39 |
| Mallas a la llegada en MiB | 236,22 | 222,85 |
| PSS a la llegada en MiB | 821,11 | 790,51 |
| PSS tras recoger basura en MiB | 747,35 | 712,62 |
| Llamadas por fotograma | 543,38 | 460,71 |
| Triángulos por fotograma | 1.590.995 | 1.592.436 |
| FPS medios | 27,79 | 28,65 |
| p95 en ms | 87 | 83,9 |
| Intervalos de más de 100 ms | 10 | 8 |
| Intervalo máximo en ms | 587,4 | 485,1 |

En este recorrido bajaron los recursos y las llamadas por fotograma. Una sola pareja de trayectos con tráfico resulta insuficiente para atribuir un cambio de FPS a la optimización.

### Guardar al conducir

En una pasada de 308,46 m con Estable y captura, el p95 de las 28 escrituras fue 0,7 ms. Una duró 47,8 ms. El juego aplazó cuatro segundos el siguiente intento y se recorrieron hasta 54,40 m sin guardar. Por eso se mantiene el intervalo corto ante una demora aislada. El reloj tiene pruebas con esa misma pausa, con dos demoras seguidas y con almacenamiento bloqueado.

### Vídeo, profundidad y giro de pantalla

- En una serie controlada de 260 m por el Paseo, subir las mallas fijas solo en su primer dibujo dejó los picos en 140,92 y 140,49 MiB sin vídeo y en 127,22 y 149,05 MiB con vídeo. Son datos de la variante de prueba con respaldo compacto. La referencia inicial dio 174,21 y 172,47 MiB sin vídeo y 179,34 y 178,55 MiB con él. La comparación completa incluye también los cambios de la primera entrega.
- **Qué se cuenta.** `npm run memoria` suma el tamaño lógico de las mallas aunque esté pendiente la primera subida. El contador de WebGL mide solo las que tienen búferes en el contexto actual. El respaldo compacto y los límites de los grupos permanecen en la CPU. El motor por software utiliza su propia representación.
- Al rotar cuatro veces el lienzo en Chromium con el plano aproximado, la superficie transitoria máxima pasó de 1.838.736 a 850.212 píxeles. La pantalla final solo recibe el triángulo a pantalla completa. En 158 y 160 presentaciones no se utilizó el test de profundidad en ese destino. Se solicitó sin profundidad y el navegador pasó de 24 a 0 bits en pantalla. El color y la profundidad de la propia escena siguen en sus texturas.
- Al cambiar de tamaño y de calidad se elimina la textura anterior con su framebuffer enlazado. La prueba de reservas consultó los enlaces de WebGL en Chromium. Suma el tamaño estimado de los adjuntos, incluidos los que seguían asociados a un destino tras llamar a `deleteTexture`. No mide cuándo el controlador reutiliza la memoria.

| Cambio en la misma secuencia | Pico anterior de adjuntos en MiB | Pico al separar antes de reservar en MiB |
| --- | ---: | ---: |
| Horizontal a vertical | 17,50 | 11,01 |
| Alto | 27,01 | 25,35 |
| Ultra | 61,35 | 48,16 |
| Foto | 63,98 | 57,49 |
| Vuelta a Fluido | 61,49 | 57,49 |
| Fin de la secuencia | 26,83 | 20,34 |

### Conducir en WebKitGTK con y sin captura del lienzo

Se alternaron cuatro combinaciones en una compilación intermedia con las subidas diferidas y las sombras agrupadas. Se invirtió el orden en la segunda serie. Las ventanas de WebKitGTK 2.54.5 en Linux medían 844 × 390, con el atlas ligero en Automático. En cada fila se dan las dos pasadas de entre 306 y 310 m. La captura empezó a pie. Los tiempos se midieron desde la salida en coche de la plaza. No se provocaron pérdidas del contexto.

| Gráficos | Vídeo | FPS medios | p95 en ms | Intervalos de más de 100 ms | Máximo del grupo en MiB |
| --- | --- | ---: | ---: | ---: | ---: |
| Automático | Sin captura | 26,64 y 25,32 | 74 y 82 | 4 y 6 | 1.546 y 1.783 |
| Automático | Con captura | 10,79 y 12,31 | 162 y 108 | 97 y 56 | 1.714 y 1.580 |
| Estable | Sin captura | 28,24 y 28,23 | 64 y 65 | 2 y 3 | 1.621 y 1.555 |
| Estable | Con captura | 15,15 y 15,83 | 103 y 102 | 39 y 27 | 1.736 y 1.701 |

Al grabar, Estable terminó con una imagen de 610 × 282 y 31,50 MiB de texturas. En Automático se llegó con 844 × 390 y 75,56 o 69,70 MiB. En esta máquina Estable redujo los tirones con captura. El máximo de todo el grupo de Linux incluye el arranque y varió en ambas direcciones. No se puede deducir de él la causa de la recarga ni el coste del grabador de iOS.

### Salir de la plaza, ocultar la ventana y recuperar la imagen

En WebKitGTK 2.54.5 se recorrieron 21,35 m a pie y 309,23 m en coche con la grabación del lienzo activa. Se forzaron dos pérdidas de contexto, una a cada lado del cambio a segundo plano. Se comprobó que la simulación y el coche permanecieron detenidos durante la ocultación, que al volver apareció la pausa y que se pudo reanudar la marcha. Se descartaron los 20.831.205 bytes de vídeo en el propio ensayo. La prueba terminó en Estable temporal. Incluye las esperas provocadas y no sirve para calcular los FPS de una partida ordinaria.

Este ensayo reproduce una interrupción de visibilidad en una ventana de Linux. Queda por verificar el bloqueo del teléfono y la grabación del sistema en un dispositivo iOS. En una pasada anterior el coche se quedó quieto en la plaza antes de llegar al punto donde se iba a ocultar la ventana. Seguían avanzando tanto la simulación como el dibujo. La prueba de WebKit ahora anota la fase de la maniobra y se detiene si el vehículo no avanza durante más de quince segundos de juego.

En Chromium sin red y con el plano aproximado, los tres controles de aceleración (teclado, eventos táctiles y mando virtual) respondieron al soltar y volver a pulsar. Se forzó una pérdida de contexto por control en WebGL 2 y se probó la misma maniobra por software sin cortes.

En la copia portátil de Chromium, sin red y con el plano aproximado, se comprobó el botón de reapertura tras un cuarto corte sin devolución del contexto. Solo tras pulsarlo se navegó a la copia por software en Estable. La preferencia del jugador se conserva.

En otra prueba de Chromium se salió de la plaza a pie y se subió al coche. Se simuló la pérdida de foco, se pasó a otra pestaña y se cortó WebGL durante la marcha por el Paseo. Al pulsar la opción por software, reapareció el coche parado, en la vista guardada y a menos de un centímetro del lugar del corte. El contador de recorrido marcaba 189 m. El diagnóstico reconoció la reapertura solicitada. Para la segunda navegación se habilitó el servidor local de pruebas.

En la variante que termina el proceso de la página de Chromium con `Page.crash`, el coche recorrió 1,17 m desde la última escritura válida. Al volver a abrir el documento se recuperaron el coche parado, la vista y los 188 m de recorrido guardados. Se comprobó que el informe indicaba una posible interrupción sin señal de salida. La distancia pendiente depende del momento del cierre, la velocidad y la disponibilidad del almacenamiento.

Con el plano incluido y sin red tras arrancar en Chromium, se devolvió el primer contexto con la pestaña oculta. No se crearon texturas, programas ni búferes hasta regresar. Se simularon cuatro errores de reserva entre las tres recuperaciones, incluso después de enviar la primera imagen. Al fallar se comprobaron tanto los contadores de creación y borrado como los objetos aún enlazados. Los tres intervalos hasta recuperar la imagen fueron 5,08, 2,98 y 3,58 segundos. Incluyen los errores provocados y las pulsaciones de reintento. En el primero se empieza a contar al regresar a la pestaña.

Se forzaron también siete cortes a lo largo de una vuelta con las 37 salas y un cambio de vehículo. Las interrupciones se hicieron en el mapa, el garaje, la cámara aérea, el álbum y durante las partidas de cometa, rayuela y dardos. Cada vez se compararon el jugador, el coche, la vista, el reloj y el modo antes de pausar y de reanudar. A partir del tercer corte se pulsó el botón de reintento. Se llegó de vuelta a Purchena en el mismo documento, con cinco programas, cinco destinos de dibujo, 73,67 MiB de texturas y sin errores pendientes en WebGL.

En dos arranques separados del motor por software con `bccd27e`, el coche y el plano incluido, Automático preparó capas de 512 px, una imagen de 526 × 243 y 63,60 MiB de texturas. En Estable se midieron 256 px, 447 × 207 y 26,60 MiB. La PSS leída en los siete procesos de Chromium fue de 780,63 y 723,62 MiB respectivamente. De ahí que la reapertura voluntaria por software use Estable durante esa partida.

Se hicieron además dos pasadas de conducción por software en Chromium, sin vídeo, con una compilación intermedia y la misma cuota que en WebGL. En Automático se recorrieron 309,80 m a 9,73 FPS de media, con un p95 de 185,2 ms y 112 intervalos de más de 100 ms. En Estable se recorrieron 308,04 m a 10,77 FPS, con un p95 de 187,4 ms y 70 intervalos de más de 100 ms. La PSS a la llegada fue de 940,40 y 876,77 MiB respectivamente. El perfil pequeño ahorra memoria en esta vía de recuperación. Dibujar toda la ciudad en la CPU siguió siendo lento en este equipo con la cuota aplicada.

### Garaje, plano y espejos

Al recorrer el catálogo dos veces en Chromium se compararon 48 imágenes leídas de WebGL, una exterior y otra interior por modelo y vuelta. Las 48 coincidieron. Las vistas fijan el giro, la hora y la luz. Se usó Escape al cerrar la primera vuelta y se aplicó el último modelo en la segunda.

| Cierre del garaje | Antes, modelos y estudio en MiB | Después en MiB |
| --- | ---: | ---: |
| Sin aplicar | 9,01 + 0,54 | 0 + 0 |
| Con el coche 7 | 9,01 + 0,54 | 0,75 + 0 |

Las ruedas, el volante y otras piezas comunes se siguen compartiendo. Se conserva el modelo aplicado y se recuperan los demás a partir de sus copias compactas. Al final de las dos variantes, las copias de todo el motor sumaban 17,37 MiB. En la segunda vuelta, la mediana al enviar el dibujo exterior pasó de 0,4 a 3,1 ms y el máximo de 1,1 a 4,4 ms. La lectura de píxeles queda fuera de ese tiempo.

Para distinguir el crecimiento del catálogo de una fuga se hicieron otras cuatro vueltas cortas de seis paradas con todas las salas y el garaje. Con el mismo coche, el respaldo compacto se mantuvo en 19,04 MiB y el almacenamiento externo de V8 después de recoger basura pasó de 126,16 a 126,17 MiB. Al elegir otro coche en cada vuelta las copias pasaron de 19,04 a 20,38 MiB. En la prueba separada del catálogo completo el segundo recorrido acabó con los mismos 17,37 MiB de copias que el primero. Estas cantidades corresponden a escenas distintas. El resultado explica una parte del crecimiento inicial y conviene volver a medirlo al ampliar el catálogo.

Al arrastrar el mapa y alternar el zoom se simularon los lienzos de las teselas, con centro y escala controlados. La secuencia de entradas de dibujo coincidió y el número de lienzos creados pasó de 180 a 96. La suma máxima de superficies activas, a cuatro bytes por píxel, bajó de 30,94 a 10,13 MiB con densidad 1 y de 123,75 a 40,50 MiB con densidad 2. Al salir se cancelan los repintados y se reducen a un píxel los lienzos sin usuarios. Al cancelar una ortofoto se devuelve también el lienzo usado para componerla. Las superficies se estiman con las dimensiones de los lienzos. El navegador puede gestionarlas de otra forma.

En software se repitieron 180 actualizaciones del retrovisor de 128 píxeles, de la cámara trasera y del mapa del salpicadero de 256. Los seis niveles secundarios de cada imagen pasaron de 1.080 reservas de matrices por fuente a 6. Coincidieron los píxeles al recalcular cada nivel. Se evita la reserva repetida y se conserva la resolución.

### Sombras en San Pedro y el entorno de los pubs

Se repitió cada imagen dentro de un mismo fotograma. La referencia manda una matriz por objeto. La segunda pasada junta las piezas que usan la misma malla completa, tras comprobar la visibilidad de cada una. Usa [instancias de WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/drawElementsInstanced) en la profundidad. Las mallas parcialmente visibles conservan los mismos intervalos de índices. Las transparencias y el orden del dibujo de color se mantienen.

| Vista | Sombras antes | Sombras después | Total antes | Total después | Triángulos en ambas |
| --- | ---: | ---: | ---: | ---: | ---: |
| San Pedro | 209 | 104 | 367 | 262 | 797.912 |
| San Pedro tras recuperar WebGL | 209 | 104 | 367 | 262 | 797.912 |
| Calle Real | 78 | 63 | 162 | 147 | 754.881 |
| Trajano | 72 | 68 | 166 | 162 | 955.298 |
| Puerta de Purchena | 176 | 116 | 341 | 281 | 1.194.565 |
| En coche en Purchena | 182 | 115 | 314 | 247 | 1.317.459 |
| Catedral | 131 | 90 | 255 | 214 | 551.666 |
| Paseo marítimo | 145 | 85 | 357 | 297 | 643.603 |
| Paseo marítimo de noche | 147 | 87 | 342 | 282 | 639.306 |
| Interior | 114 | 75 | 201 | 162 | 174.693 |

Se compararon los cuatro canales de 5.760.000 píxeles en Chromium. No hubo diferencias en estas diez vistas ni errores de WebGL. Se forzó una actualización completa de las sombras en ambas pasadas. En Fluido se reutilizan entre fotogramas cuando la cámara y el sol lo permiten, así que los recuentos medios de una partida serán distintos. Leer los píxeles obliga a esperar a la GPU y se hizo fuera de las mediciones de FPS.

### Coste de la superficie del mar

La prueba `tools/medir-mar.mjs` conserva la geometría, los objetos y la hora de cada escena. Alterna cuatro grupos de seis dibujos completos y otros cuatro sin la superficie del agua. Fuerza una actualización de sombras en cada dibujo y lee un píxel después de cada grupo. La duración de la GPU viene de `EXT_disjoint_timer_query_webgl2`, sin la lectura. Si el navegador no entrega un resultado válido se omite esa columna de las muestras. La comparación del color a resolución completa se hace aparte.

En Chromium con Fluido, 1.356 × 627, la malla de 3.360 triángulos ocupa 49.392 bytes de vértices y 20.160 de índices de 16 bits. Añadió una llamada por dibujo. Se hicieron dos pasadas de ocho grupos por vista. El momento de quedar en reposo varía de una pasada a otra. La tabla da los triángulos adicionales tras descartar los grupos fuera de la vista, el intervalo de píxeles cuyo color cambió entre las dos variantes y las medianas de los tiempos por dibujo en los dos casos.

| Vista | Triángulos adicionales | Píxeles distintos | Sin superficie, ms de GPU | Con superficie, ms de GPU |
| --- | ---: | ---: | ---: | ---: |
| Coche en Puerta de Purchena | 2.304 | 0 | 9,85 | 9,90 |
| Paseo de Almería | 1.536 | 0 | 11,25 | 11,14 |
| San Pedro | 3.360 | 0 | 9,21 | 9,16 |
| Alcazaba | 2.304 | 0 | 7,41 | 7,38 |
| El Zapillo | 2.304 | 19.740–19.878 | 6,66 | 6,58 |
| El Zapillo mirando al sur | 2.592 | 52.402–52.405 | 2,98 | 2,93 |
| Puerto | 2.592 | 196.209–196.216 | 4,03 | 4,16 |

En Purchena los grupos con agua tardaron entre 9,27 y 11,37 ms, y los grupos sin agua entre 9,29 y 10,40 ms. Las diferencias del Centro quedan dentro de la variación de la prueba. Se mantiene la superficie completa. El resultado depende del encuadre y no aísla los efectos de otras superficies reflectantes.

### Diez vueltas en el navegador antes de ajustar las cachés

Con `bccd27e`, 16 paradas por vuelta, diez cambios de coche y 370 entradas a salas, la sesión completa de Chromium duró 933,5 segundos. No hubo recargas ni pérdidas de contexto. En los diez regresos se mantuvieron 13 texturas, cinco programas y cinco destinos de dibujo. El pico es el acumulado de las mallas hasta esa vuelta. Las dos últimas columnas proceden de V8 después de pedir la recogida de basura. Unidades en MiB.

| Vuelta | Pico | Mallas al regresar | De ellas, interiores | Montón JS | Almacenamiento externo |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 245,88 | 241,55 | 72,39 | 211,59 | 125,94 |
| 2 | 266,31 | 246,47 | 72,39 | 215,59 | 126,27 |
| 3 | 266,31 | 247,77 | 72,39 | 214,74 | 126,37 |
| 4 | 269,42 | 243,54 | 72,39 | 215 | 126,68 |
| 5 | 269,42 | 248,50 | 72,39 | 215,86 | 127 |
| 6 | 270,25 | 246,27 | 72,39 | 216,48 | 127,33 |
| 7 | 272,23 | 248,31 | 72,39 | 217,02 | 127,66 |
| 8 | 272,23 | 250,83 | 72,39 | 217,68 | 128,02 |
| 9 | 272,23 | 250,44 | 72,39 | 217,62 | 128,37 |
| 10 | 272,23 | 251,43 | 72,39 | 218,86 | 128,70 |

Las paradas sumaron 15.906 intervalos medidos, 17 por encima de 100 ms. Al preparar las vistas se contaron otros 148 intervalos por encima de 100 ms. El coste de la llegada incluye construir la zona. La muestra de FPS de la vista comienza después de ese trabajo.

## Cuando falla una reserva sin perder el contexto

Un fallo al preparar una textura o un búfer puede ocurrir con la página y el contexto aún activos. Esta señal identifica una operación del juego. No demuestra que el sistema haya agotado la memoria física ni que haya terminado un proceso.

- **En el arranque** se comprueba la reserva del atlas antes de solicitar las capas. Si falla con el contexto disponible y se había elegido una textura grande, se hace un solo intento en Estable. El motor alternativo puede aprovechar los WebP ya descargados. Pide las imágenes restantes con el tamaño del perfil de rescate y después suelta la caché comprimida. Si faltaba descargar alguna imagen, sigue haciendo falta que esté disponible.
- **Al girar o cambiar de calidad** se devuelven las reservas parciales. Se intenta una vez preparar la imagen en Estable. El ajuste anterior se conserva para la próxima visita. Si se estaba preparando otro atlas, se comprueba que aún sea el solicitado antes de instalarlo.
- **Al tomar una foto aérea** se conserva el encuadre y se usa el tamaño de pantalla si falla la ampliación. El aviso indica si la foto se guardó al tamaño de pantalla.
- **Si no cabe la geometría**, se intenta guardar la partida habitual y se ofrece volver a intentarlo o abrir por software. El juego distingue esta interrupción de una pérdida del contexto. Elegir uno de los botones es lo que inicia una nueva navegación.

Si WebGL devuelve `OUT_OF_MEMORY` más tarde, el motor consulta ese aviso con el juego en pausa, una vez preparada la vista, si se han subido mallas. El error puede proceder de una operación anterior. Por eso se registra separado del fallo al crear una malla. Una comprobación diferida requiere que el proceso siga vivo y que se llegue a abrir Pausa.

Descartamos hacer esa consulta periódicamente durante la marcha. En un ensayo de salida de la plaza en Chromium, siete lecturas de `getError` durante el recorrido ocuparon en conjunto 464 ms. Dos duraron más de 185 ms. La llamada puede esperar al dibujo pendiente y añadir tirones. En la versión que consulta al abrir Pausa se repitió la salida con captura y sin ella. El medidor registró cero consultas de ese tipo durante la marcha en ambas pasadas. Al inyectar el aviso con el garaje abierto siguió pendiente durante los 13 segundos de la prueba. Al cerrar el garaje y abrir Pausa se detectó, se guardó la partida y se mostró la opción por software.

### Medir una denegación de recursos

Se inyectan fallos solo en un perfil de pruebas. Los navegadores de ensayo conservan el contexto. Al cargar el plano aproximado en Chromium, con el atlas ligero, se simuló un destino incompleto justo después de preparar las texturas. Con `0a3c118` el motor alternativo volvía a solicitar los 38 WebP (capas y cielo) y dedicaba 63,60 MiB a texturas. En el ensayo corregido reutilizó los 38, sin repetir peticiones, y en Estable dedicó 26,60 MiB. Es una ruta de rescate y reduce la resolución.

En una segunda prueba se pidió el atlas de alta resolución y se rechazó su creación, o la asignación de su almacenamiento. En ambos casos siguió funcionando WebGL con 37 capas pequeñas y el cielo. Las 38 respuestas WebP sumaron 2.200.014 bytes. Si se rechazaban los dos intentos, el juego abría por software con la misma descarga. Si se interrumpía la carga con parte de las imágenes grandes ya descargadas, se aprovecharon las disponibles y se solicitaron 30 pequeñas. Sumaron 3.257.740 bytes. Son cifras del ensayo local con la compilación web.

En WebKitGTK 2.54.5 se repitieron los rechazos de un destino de imagen en una ventana de 844 × 390 con el plano aproximado. Durante el arranque se abrió por software con 26,60 MiB de texturas. Al cambiar de calidad se conservó WebGL 2 con 32,00 MiB de texturas. En ambas pruebas el perfil fue Estable, la preferencia siguió en Automático y hubo 38 descargas sin repeticiones.

La prueba de cambio de perfil fuerza un giro mientras todavía se está decodificando un atlas mayor. En el primer prototipo se instalaban texturas de 512 px cuando la recuperación ya había elegido 256 px. El ensayo espera a que acaben ambas operaciones y compara las texturas vivas con las que tiene registradas el motor.

### Al pasar a otra aplicación

La pausa conserva las calles y edificios de la última vista, sus reflejos y el interior que se está visitando. Libera mallas de salas vacías y de tramos que ya no están a la vista. Esto requiere que llegue el evento de [cambio de visibilidad](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event). Perder el foco mientras la página sigue visible solo anticipa el guardado.

Prueba en Chromium con cartografía incluida, sin red después del arranque. Se pasa a una segunda pestaña durante 1,3 s y se regresa. Se comprueba que el tiempo de simulación, vehículo, cámara y sala sigan en pausa. Después se reanuda el juego. La medida de mallas incluye vértices e índices que controla cada motor. Devolver una malla permite al navegador reutilizar la memoria. Su proceso puede conservar las páginas reservadas.


Con `0a3c118` los 124,17 MiB de mallas de San Pedro se conservaban al ocultar la página en WebGL 2. En la última de las 37 salas se conservaban 205,86 MiB. Estas son las lecturas con la liberación al ocultar activada, en el mismo orden de visita.

| Motor y parada | Antes de ocultar (MiB) | En pausa (MiB) | Al volver (MiB) | Mallas devueltas (MiB) |
| --- | ---: | ---: | ---: | ---: |
| WebGL 2 · San Pedro | 124,22 | 98,84 | 98,84 | 25,38 |
| WebGL 2 · Regreso a Purchena | 127,55 | 96,97 | 96,97 | 30,58 |
| WebGL 2 · Última de 37 salas | 175,39 | 103,55 | 103,55 | 71,84 |
| WebGL 2 · De vuelta al coche | 103,55 | 103,00 | 103,00 | 0,55 |
| Software · San Pedro | 124,54 | 89,18 | 89,18 | 35,36 |
| Software · Regreso a Purchena | 115,53 | 80,71 | 80,71 | 34,82 |
| Software · Última de 37 salas | 155,15 | 83,30 | 83,30 | 71,84 |
| Software · De vuelta al coche | 83,30 | 74,63 | 74,63 | 8,67 |

La diferencia en la última sala depende de lo devuelto en las paradas anteriores. No se deben sumar las filas para estimar la memoria simultánea. El proceso de Chromium siguió usando buena parte de su memoria al pausar. Se verificó la liberación de recursos del juego. Para estimar el efecto en un teléfono hay que repetir en él.

## Al sustituir el plano

Abrir el mapa, cerrarlo y pasar del plano incluido al aproximado dejaba en memoria objetos de la ciudad anterior. Se comprobó en Chromium con la versión `6792568`. Ocurría también sin mostrar la ortofoto. En otro ensayo se cargaron las fotos sin abrir la lista del mapa y no quedó ninguna de las referencias observadas.

El mapa conserva los resultados para volver desde el álbum o desde Hoy sin perder la búsqueda ni el foco. La lista se completa al desplazarla. Los botones y las funciones pendientes pueden seguir apuntando a datos antiguos después de cerrar el panel. Al **sustituir el plano** se vacían la lista y la ficha, se cancelan los avisos pendientes y se descartan sus marcas y vistas. El plano de origen sigue disponible para volver sin red.

La prueba abrió y cerró el garaje, la cámara aérea y el mapa. A continuación se activó el plano aproximado y se volvió al incluido, todo en el mismo documento sin red tras arrancar. Se usó Chromium en Linux a 844 × 390 con densidad 2, atlas ligero, Fluido y Ahorro. Una pasada por combinación. La tabla distingue el montón de JavaScript y la memoria externa de V8 en MiB después de solicitar la recogida de basura. Se probaron en orden inverso los dos motores.

| Motor | Tras el cambio | Montón antes | Montón después | Externa antes | Externa después |
| --- | --- | ---: | ---: | ---: | ---: |
| WebGL 2 | Aproximado | 242,38 | 142,17 | 142,89 | 75,30 |
| WebGL 2 | Vuelta al incluido | 302,05 | 203,73 | 177,87 | 110,64 |
| Software | Aproximado | 239,78 | 140,28 | 237,46 | 171,21 |
| Software | Vuelta al incluido | 300,04 | 201,62 | 294,07 | 227,81 |

Antes seguían accesibles el mundo, la ciudad, la red viaria, el terreno y el horizonte al entrar en el plano aproximado. Después se liberaron las cinco referencias en ambos motores. La prueba detecta retenciones en esta transición. Los valores dependen del recolector y no permiten atribuir el aviso de Safari en el Paseo a un cambio de plano.

Para repetir la prueba con las dependencias de navegador indicadas abajo, ejecutar por turnos los dos comandos. El medidor comprueba referencias débiles y distingue entre una muestra completa y la lectura parcial de procesos en Linux. Usar `--referencia` únicamente para medir una versión anterior que aún conserva referencias. No usar estos tiempos de espera como medida de fluidez.

```sh
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-planos.mjs --paneles --vueltas=2 --procesos
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-planos.mjs --paneles --vueltas=2 --procesos --cpu
```

## Repetir las pruebas

Ejecutar por turnos. Las pruebas ordinarias usan Node. Las de navegador abren un perfil temporal y usan la web compilada en `dist/`. Puppeteer es opcional, solo para el equipo de desarrollo. Para los cortes se necesita un navegador con WebGL 2 y la extensión de prueba.

```sh
node --test --experimental-test-isolation=none tests/astc.test.mjs tests/compact.test.mjs tests/contexto.test.mjs tests/frustum.test.mjs tests/diagnostico.test.mjs tests/calidad.test.mjs tests/memoria.test.mjs tests/ortofoto.test.mjs
npm run memoria -- --json
npm run memoria -- --local --json
npm run fluidez -- --dos-vueltas --json
npm run web
npm install --prefix .cache/navegador --no-save --no-package-lock puppeteer-core@26.3.0
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-webgl.mjs
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-estabilidad.mjs
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-estabilidad.mjs --cpu
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-controles.mjs --local
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-controles.mjs --local --cpu
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --captura
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --desde-plaza --guardado
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --desde-plaza --captura
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --desde-plaza --captura --recuperar
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --desde-plaza --interrumpir
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --desde-plaza --rescate
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-recorridos.mjs --vueltas=2
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-arranque.mjs --inicio=coche
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-sombras.mjs --recuperar
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-garaje.mjs
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-mar.mjs
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-reservas.mjs --local
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-segundo-plano.mjs --procesos
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-segundo-plano.mjs --cpu --procesos
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-webgl.mjs --fallo --rescate --portatil
```

Para usar otro ejecutable, fijar `CHROMIUM` con su ruta. Las pruebas de WebGL y la interfaz aceptan `--local` para cambiar al plano aproximado. La primera desconecta la red tras el arranque y comprueba tres recuperaciones, la intervención manual en la tercera y una única navegación. Con `--portatil` abre `Almeria.html` ya sin red. La segunda verifica la copia y la descarga en memoria, los cambios de calidad y el inicio protegido.

En `prueba-reservas` se deniega una operación de WebGL sin agotar la memoria del equipo. Sin filtros se prueban quince situaciones. Para seleccionar una, por ejemplo, usar `--giro` al cambiar la orientación, `--atlas` durante una sustitución o `--datos` al subir geometría. La prueba comprueba que las acciones de rescate no provocan una recarga automática.

En `prueba-segundo-plano` se alternan dos pestañas reales de Chromium. Añadir `--estable` para repetir con el perfil conservador. La opción `--referencia` permite medir una copia sin liberación al ocultar, manteniendo las comprobaciones del estado del jugador.

En `prueba-controles` se acelera en el coche con eventos táctiles, teclado y un mando virtual de disposición estándar. Se suelta el control y se vuelve a acelerar. En WebGL, durante la primera pulsación de cada control se pierde el contexto sin conexión y se mantienen las pulsaciones durante la recuperación. Se comprueba que la simulación se detiene y que la reanudación espera otra pulsación para acelerar. Se puede omitir `--local` para repetir con la ciudad incluida. Queda por probar el hardware físico.

En `prueba-webgl`, `--oculta` devuelve el contexto con otra pestaña delante. Comprueba que los contadores de recursos continúan a cero, que la imagen vuelve al regresar y que el juego espera en pausa.

La opción `--fallo` de la prueba de WebGL simula falta de memoria tras preparar la calle, un framebuffer incompleto en el garaje y dos errores al dibujar la primera imagen, en el garaje y en la calle. Se revisan las reservas al fallar, antes de pulsar el botón de reintento. Con `--rescate` se deja un cuarto corte sin restaurar y se comprueba la navegación voluntaria al motor por software. En el ensayo del servidor local esta navegación vuelve a habilitar el acceso a la copia local. En el portátil se mantiene desconectado.

`medir-arranque` abre una copia compilada con perfil vacío y admite `--inicio=purchena`, `coche`, `pedro`, `trajano` y `mar`. Comprime HTML y JavaScript en el servidor local de prueba. La cifra de contenido excluye cabeceras, peticiones posteriores y diferencias de compresión con el alojamiento. Mide el inicio hasta la señal de juego listo y deja doce segundos para preparar la escena antes de medir la memoria.

Tanto `medir-arranque` como `medir-purchena` usan una ventana táctil de 844 × 390 con densidad 2. Para repetir en ventana de escritorio de 1.280 × 720 con densidad 1, usar `--escritorio`. La calidad inicial es Automático. `--ligero` permite pedir la descarga de imágenes pequeñas en ambos casos. Comparar la resolución y el tamaño de capa que obtuvo cada ejecución. Cambiar la ventana no cambia el motor del navegador ni el hardware.

La prueba de recorridos usa viajes rápidos y compara paradas en una sola página. En los regresos recoge también el número de documentos, nodos y manejadores de eventos que comunica Chromium. Un aumento repetido después de cerrar los mismos paneles y recoger basura merece revisar las referencias a elementos retirados. Escribe una línea JSON por medición. Añadir `--cpu` para software, `--estable` para el perfil conservador y `--solo-ruta` para excluir los menús, las actividades y la ronda de interiores. Mide el montón en cada regreso antes y después de solicitar la recogida de basura. Con `--natural` omite esa solicitud y la segunda lectura. La opción `--procesos` añade una lectura de PSS en ese momento.

En una pasada aparte, `--llegadas` desglosa el peor intervalo al llegar a cada sitio. `visit` mide el viaje, `update` la simulación, `visible` la preparación de la vista y `render` el envío del dibujo. Las partidas `advance` y `loadLandmark` ya están dentro de `visible`. El resto puede incluir pausas del navegador, de la máquina o de la recogida de basura. Se mide tiempo transcurrido, sin esperar explícitamente a que la GPU termine. Repetir con `--mismo-coche` permite abrir y explorar el garaje y volver a elegir el modelo anterior. Así se comprueba cuánto se conserva al volver a usar los mismos recursos.

Con `--vueltas=1 --cortes` se interrumpe WebGL en el mapa, el garaje, la cámara aérea, el álbum y las tres actividades. Se comprueba que las referencias de la simulación, el panel, el reloj y las posiciones coinciden justo antes de pausar y de reanudar. Desde el tercer corte se usa el botón de reintento de la pantalla de recuperación.

La prueba de Purchena añade instrumentación a las fuentes en memoria, solo en su servidor temporal. Usa el plano incluido. Añadir `--estable` para comparar ese ajuste. Repetir con y sin `--captura`, alternando el orden. `--interrumpir` abre otra pestaña, comprueba la pausa, reanuda, interrumpe el proceso de la partida de prueba mediante `Page.crash` y la vuelve a abrir en ese perfil. El servidor local vuelve a estar accesible para la recarga. Compara el resultado con la última partida escrita, que puede ir unos metros por detrás. Las lecturas de JavaScript y almacenamiento externo de V8 se muestran por separado.

Con `--desde-plaza`, comenzar a pie en la posición que da el juego, buscar el coche aparcado, subir con F, salir marcha atrás, girar y conducir hacia el sur. La prueba dirige el movimiento a pie y el volante mediante las mismas acciones que recibe la simulación. No recoloca el vehículo. La captura empieza antes de caminar y las estadísticas de fotogramas empiezan al conducir. Es un trayecto diferente al de la serie de 260 m. La opción `--guardado` mide las operaciones que cambian la partida desde la preparación hasta la vuelta de la escritura síncrona y el tramo máximo entre ellas. El sistema puede dejar de ejecutar el proceso durante una medición. El tiempo observado incluye esas esperas y no acredita que el almacenamiento físico haya terminado de escribir.

Para buscar asignaciones temporales, usar `--asignaciones` con `medir-purchena`. Muestrea la memoria de V8 durante la conducción, incluidos objetos ya recogidos. Usar una pasada aparte porque el inspector cambia el coste de los fotogramas. Con `--cpu` se puede hacer el recorrido por software.

En `medir-purchena`, `--desde-plaza --rescate` abre una partida normal con `?inicio`. Tras probar la pérdida de foco y el cambio de pestaña, se corta WebGL en marcha. Se comprueba que la navegación solo ocurre al pulsar el botón de software y que se recuperan el coche parado, su ubicación, la vista y el recorrido del último guardado. El servidor de prueba vuelve a aceptar peticiones locales para la reapertura.

Con `--recuperar`, provocar dos pérdidas de WebGL durante la marcha. Comprobar la posición, la velocidad, la orientación y el reloj durante la pausa, la ausencia de errores gráficos y la llegada al destino con una sola navegación. Los tiempos incluyen la espera impuesta por la prueba y la reconstrucción. Excluir estas pasadas de las comparaciones de fluidez.

En Linux, `--grupo` añade el máximo muestreado de `memory.current` durante la maniobra y el trayecto. Solo tiene sentido en un grupo aislado de cgroup v2. Para repetir la cuota del ensayo se puede ejecutar cada variante con `systemd-run --user --scope -p CPUQuota=95% -p MemorySwapMax=0 nice -n 16 env NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --grupo`. Comprobar antes la memoria disponible y la carga. Descartar los tiempos de las ejecuciones en las que coincidan otros trabajos intensivos.

También en Linux, `--procesos` pide a [DevTools](https://chromedevtools.github.io/devtools-protocol/tot/SystemInfo/#method-getProcessInfo) la lista de procesos de esa instancia de Chromium y lee [la memoria residente proporcional de cada uno](https://docs.kernel.org/filesystems/proc.html) en `smaps_rollup`. La PSS reparte las páginas compartidas. Se indica cuántos procesos se pudieron leer. La suma incluye el propio navegador, los procesos de renderizado y el proceso gráfico. Este último tampoco equivale a la memoria de vídeo. Son tres muestras fuera del cronometraje, al empezar, al llegar y tras parar la captura y solicitar la recogida de basura. No sumar estos datos al montón, los recursos del juego ni la medida del grupo. No se hace esta lectura en el juego publicado.

En Linux con Python 3, PyGObject, GTK 3 y WebKit2 4.1 se puede ejecutar `python3 tools/prueba-webkit.py` para dos pérdidas y `python3 tools/prueba-webkit.py --cpu` para el motor por software. La variante `python3 tools/prueba-webkit.py --paseo` emplea Node para preparar el mismo recorrido desde la plaza. Fuerza la pérdida de contexto dos veces ya en marcha. Añadir `--ocultar` para ocultar la ventana y comprobar la pausa al volver, `--captura` para codificar vídeo del lienzo si el motor acepta VP8 en WebM, `--estable` para reducir el perfil o `--continuo` para recorrer la calle sin cortes forzados. Se necesita una pantalla con aceleración gráfica o un servidor X virtual compatible. Ni WebKitGTK ni los gestos emulados en Chromium sustituyen las pruebas de Safari en dispositivos físicos.

### Repetir y comparar las mediciones

Para conducir en cabina, usa `tools/medir-purchena.mjs --desde-plaza --cabina --pasadas=3 --guardado --procesos` con las dependencias de navegador indicadas arriba. Añade `--captura` en la segunda sesión. Se escribe un objeto JSON por vuelta en una línea. `--natural` omite la solicitud de recogida de basura incluso en una pasada suelta. Varias pasadas activan ese comportamiento por defecto.

En Linux con WebKitGTK, Xvfb y FFmpeg con x11grab y libx264, ejecuta por turnos `bash tools/prueba-pantalla.sh control`, `bash tools/prueba-pantalla.sh pantalla`, otra vez `pantalla` y de nuevo `control`. Usa `--estable` para repetir con Estable. La opción `--grupo` solo tiene sentido en un grupo cgroup v2 dedicado al ensayo. El modo `lienzo` sirve para contrastar la captura desde la web. El script usa una pantalla virtual nueva y descarta el vídeo.

Para comparar dos conjuntos del mismo medidor, guarda solo la salida JSON, sin las cabeceras de npm. Usa `node tools/comparar-consumo.mjs --antes antes1.json --antes antes2.json --despues ahora1.json --despues ahora2.json`. También admite una sola pasada por versión. En las series de cabina, cada fichero contiene todas las vueltas de una sesión y se compara por número de vuelta. Interpreta el intervalo mínimo y máximo como la variación observada. Para explicar un cambio revisa la resolución, la hora, el tráfico y la carga del equipo además de las medianas.

Para comparar dos vueltas completas en Chromium, ejecuta `node tools/prueba-recorridos.mjs --intervalos --procesos --vueltas=2 > antes.jsonl` y repite en la otra versión con `despues.jsonl`. Usa `node tools/comparar-consumo.mjs --antes antes.jsonl --despues despues.jsonl`. El comando comprueba el escenario, los regresos y los resultados de cada parada. Las opciones de motor, esperas, recorridos y recogida de memoria deben coincidir. Cada p95 agrupa los intervalos observados durante las 16 paradas de esa vuelta. Se informa aparte de los tirones al llegar y de la memoria tras regresar. El perfilador de pruebas copia los tiempos al terminar cada parada. El juego publicado conserva solo la ventana breve del diagnóstico.

Añade `--llegadas` a `tools/prueba-recorridos.mjs` para ver el reparto del intervalo más largo al cargar cada zona. Usa `--mismo-coche` para repetir sin cambiar de vehículo y `--natural` para observar el proceso sin pedir la recogida de basura al volver. Mide los FPS sin la instrumentación de llegadas.

Para comprobar la ortofoto, ejecuta `node tools/prueba-ortofoto.mjs` y luego añade `--cpu`. En WebKitGTK usa `python3 tools/prueba-webkit.py --ortofoto` y repite con `--cpu`. Se cotejan todos los niveles tras alternar los dos planos y, con WebGL, tras forzar una pérdida de contexto. La lectura de píxeles sirve para comprobar el contenido y se excluye de las medidas de fluidez.

Para revisar las reservas de interiores, ejecuta `node tools/prueba-geometria.mjs --reservas` y compara la salida con `src/room-size.js`. Repite la comprobación de geometría en el segundo plano con `--local`. Guarda la salida de una misma versión de la herramienta a ambos lados de cada cambio.
