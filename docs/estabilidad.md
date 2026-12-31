# Estabilidad, memoria y recuperación de la imagen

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

Los dos primeros cortes de la sesión permiten un intento automático por corte. A partir del tercero se espera a **Reintentar sin salir**. Un error de reconstrucción también requiere una acción. En Automático, el segundo corte da paso a Estable. La elección guardada se conserva. **Reabrir por software** es una navegación solicitada por el jugador. Si el primer montaje de la ciudad no llegó a completarse o se estaba cambiando de plano, se ofrece reabrir el juego.

La partida habitual intenta guardar al subir y bajar, cada segundo en marcha y al parar, cada doce segundos el resto del tiempo y al perder el foco durante el juego, ocultar o abandonar la página. Si la escritura falla o tarda más de un fotograma al ritmo elegido (hasta 60 FPS), en marcha se vuelve a esperar cuatro segundos antes del siguiente intento periódico. No se repite una escritura sin cambios. [Ocultar el documento puede ser la última señal observable](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event). El almacenamiento puede estar bloqueado o lleno. Tras cerrar el proceso solo se recupera lo que se pudo guardar. Se mantiene el formato anterior, con sus reglas de reaparición para interiores, transporte y servicios.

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

### Cambios de la primera iteración

- Se compactan por palabras de 32 bits las instrucciones y caras irregulares de los edificios. Los índices admiten codificación por diferencias. Si no se ahorra espacio, se conserva una copia ajustada. Los valores flotantes permanecen idénticos bit a bit.
- Se compararon los vértices e índices de 1.447 entradas singulares del plano real. No hubo diferencias. 93 mallas antes permanentes pasaron a construcción bajo demanda. También se compararon tres reconstrucciones de los 37 interiores, sus obstáculos y sus visitantes.
- WebGL guarda con cada malla estática irrepetible una copia compacta. Los búferes dinámicos usan su modelo de trabajo. Calles, reflejos, horizonte, interiores y modelos con plano vuelven a construirse desde el mundo. Al perder el contexto se invalidan los identificadores antiguos. Cuando un objeto reaparece, se sube una sola vez por contexto. Las imágenes de red se conservan como WebP comprimido. El HTML portátil ya incluye esos datos.
- Se forzaron cuatro pérdidas en una sola página de Chromium con la red desactivada tras la carga. Se comprobó la identidad de la simulación, del coche y del estado de actividad al circular, mirar desde la cabina, entrar en El Porrón y abrir el garaje. Una sola navegación y sin errores de WebGL. WebKitGTK 2.54.5 en Linux también recuperó dos cortes. Falta probar en Safari de iPhone y iPad físicos.
- La prueba de integración alterna conducción y vista interior del garaje. Comprueba que sus atajos no cambian la vista durante el corte. En el plano real, los tres intervalos entre la devolución solicitada y el primer dibujo fueron 2,58, 1,47 y 2,57 s. En el aproximado fueron 1,69, 1,36 y 1,33 s. El tercer intento incluye el clic de la prueba. El tiempo que el navegador tarde en ofrecer el contexto puede ser mayor.

Como contraste de la compactación, en Chromium se repitieron dos arranques independientes. Al volante en Puerta de Purchena, las mallas bajaron de 112,46 a 102,46 MiB, con 1.714 búferes frente a los 1.898 anteriores. En San Pedro (`?barrio=Centro&vista=CalleEsclavas`, Fluido, 960 × 600, 17 h) bajaron de 93,80 a 83,77 MiB. Las llamadas de sombra en San Pedro apenas cambiaron, de 206,30 a 205,24 por actualización. La tasa pasó de 52,12 a 51,80 FPS y la llegada de 27,97 a 29,10 s. Una muestra por versión no permite atribuir una diferencia de velocidad al cambio. Las sombras requieren una medición aparte.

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

## Repetir las pruebas

Ejecutar por turnos. Las pruebas ordinarias usan Node. Las de navegador abren un perfil temporal y usan la web compilada en `dist/`. Puppeteer es opcional, solo para el equipo de desarrollo. Para los cortes se necesita un navegador con WebGL 2 y la extensión de prueba.

```sh
node --test --experimental-test-isolation=none tests/compact.test.mjs tests/contexto.test.mjs tests/diagnostico.test.mjs tests/calidad.test.mjs tests/memoria.test.mjs tests/ortofoto.test.mjs
npm run memoria -- --json
npm run memoria -- --local --json
npm run fluidez -- --dos-vueltas --json
npm run web
npm install --prefix .cache/navegador --no-save --no-package-lock puppeteer-core@26.3.0
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-webgl.mjs
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-estabilidad.mjs
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-estabilidad.mjs --cpu
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --captura
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --desde-plaza --guardado
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --desde-plaza --captura
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --desde-plaza --captura --recuperar
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --interrumpir
NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/prueba-recorridos.mjs --vueltas=2
```

Para usar otro ejecutable, fijar `CHROMIUM` con su ruta. Las pruebas de WebGL y la interfaz aceptan `--local` para cambiar al plano aproximado. La primera desconecta la red tras el arranque y comprueba tres recuperaciones, la intervención manual en la tercera y una única navegación. Con `--portatil` abre `Almeria.html` ya sin red. La segunda verifica la copia y la descarga en memoria, los cambios de calidad y el inicio protegido.

La prueba de recorridos usa viajes rápidos y compara paradas en una sola página. Escribe una línea JSON por medición. Añadir `--cpu` para software, `--estable` para el perfil conservador y `--solo-ruta` para excluir los menús, las actividades y la ronda de interiores. Solicita recogida de basura antes de medir el montón en cada regreso. La opción `--procesos` añade una lectura de PSS en ese momento.

Con `--vueltas=1 --cortes` se interrumpe WebGL en el mapa, el garaje, la cámara aérea, el álbum y las tres actividades. Se comprueba que las referencias de la simulación, el panel, el reloj y las posiciones coinciden justo antes de pausar y de reanudar. Desde el tercer corte se usa el botón de reintento de la pantalla de recuperación.

La prueba de Purchena añade instrumentación a las fuentes en memoria, solo en su servidor temporal. Usa el plano incluido. Añadir `--estable` para comparar ese ajuste. Repetir con y sin `--captura`, alternando el orden. `--interrumpir` abre otra pestaña, comprueba la pausa, reanuda, interrumpe el proceso de la partida de prueba mediante `Page.crash` y la vuelve a abrir en ese perfil. El servidor local vuelve a estar accesible para la recarga. Compara el resultado con la última partida escrita, que puede ir unos metros por detrás. Las lecturas de JavaScript y almacenamiento externo de V8 se muestran por separado.

Con `--desde-plaza`, comenzar a pie en la posición que da el juego, buscar el coche aparcado, subir con F, salir marcha atrás, girar y conducir hacia el sur. La prueba dirige el movimiento a pie y el volante mediante las mismas acciones que recibe la simulación. No recoloca el vehículo. La captura empieza antes de caminar y las estadísticas de fotogramas empiezan al conducir. Es un trayecto diferente al de la serie de 260 m. La opción `--guardado` mide las operaciones que cambian la partida desde la preparación hasta la vuelta de la escritura síncrona y el tramo máximo entre ellas. El sistema puede dejar de ejecutar el proceso durante una medición. El tiempo observado incluye esas esperas y no acredita que el almacenamiento físico haya terminado de escribir.

Con `--recuperar`, provocar dos pérdidas de WebGL durante la marcha. Comprobar la posición, la velocidad, la orientación y el reloj durante la pausa, la ausencia de errores gráficos y la llegada al destino con una sola navegación. Los tiempos incluyen la espera impuesta por la prueba y la reconstrucción. Excluir estas pasadas de las comparaciones de fluidez.

En Linux, `--grupo` añade el máximo muestreado de `memory.current` durante la maniobra y el trayecto. Solo tiene sentido en un grupo aislado de cgroup v2. Para repetir la cuota del ensayo se puede ejecutar cada variante con `systemd-run --user --scope -p CPUQuota=95% -p MemorySwapMax=0 nice -n 16 env NODE_PATH="$PWD/.cache/navegador/node_modules" node tools/medir-purchena.mjs --grupo`. Comprobar antes la memoria disponible y la carga. Descartar los tiempos de las ejecuciones en las que coincidan otros trabajos intensivos.

También en Linux, `--procesos` pide a [DevTools](https://chromedevtools.github.io/devtools-protocol/tot/SystemInfo/#method-getProcessInfo) la lista de procesos de esa instancia de Chromium y lee [la memoria residente proporcional de cada uno](https://docs.kernel.org/filesystems/proc.html) en `smaps_rollup`. La PSS reparte las páginas compartidas. Se indica cuántos procesos se pudieron leer. La suma incluye el propio navegador, los procesos de renderizado y el proceso gráfico. Este último tampoco equivale a la memoria de vídeo. Son tres muestras fuera del cronometraje, al empezar, al llegar y tras parar la captura y solicitar la recogida de basura. No sumar estos datos al montón, los recursos del juego ni la medida del grupo. No se hace esta lectura en el juego publicado.

En Linux con Python 3, PyGObject, GTK 3 y WebKit2 4.1 se puede ejecutar `python3 tools/prueba-webkit.py` para dos pérdidas y `python3 tools/prueba-webkit.py --cpu` para el motor por software. La variante `python3 tools/prueba-webkit.py --paseo` emplea Node para preparar el mismo recorrido desde la plaza. Fuerza la pérdida de contexto dos veces ya en marcha. Se necesita una pantalla con aceleración gráfica o un servidor X virtual compatible. Ni WebKitGTK ni los gestos emulados en Chromium sustituyen las pruebas de Safari en dispositivos físicos.
