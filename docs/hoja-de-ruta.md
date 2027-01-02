# Hoja de ruta de Almería · A tu aire

[Volver al proyecto](../README.md) · [Guía del juego](../GUIA.md)

Queremos que recorrer Almería resulte fluido en un móvil de gama media y en un PC con pocos recursos. Cada mejora debe conservar la partida, el juego sin conexión y los controles de teclado, mando y pantalla táctil.

El objetivo de referencia son **30 fotogramas por segundo mientras se juega**. A ese ritmo disponemos de 33,3 ms para un fotograma completo. Importa especialmente lo que pasa al doblar una esquina, al entrar en un barrio o al cambiar de cámara.

| Orden | Objetivo | Cómo reconoceremos el avance |
| --- | --- | --- |
| 1 | [Rendimiento](#1-rendimiento) | Menos tirones al conducir, menos memoria retenida y menos espera al entrar. |
| 2 | [Jugabilidad](#2-jugabilidad) | Al terminar una actividad se puede continuar la historia o volver al paseo libre. |
| 3 | [Controles y conducción](#3-controles-y-conducción) | Girar, frenar, mirar e interactuar resulta cómodo con cada dispositivo. |
| 4 | [Gráficos](#4-gráficos) | Más detalle visible con el mismo presupuesto de dibujo. |
| 5 | [Vida y realismo de la ciudad](#5-vida-y-realismo-de-la-ciudad) | Cada zona se reconoce desde la calle y ofrece algo propio que hacer. |

Las casillas recogen trabajo comprobable. Al cerrar una, anotar en el [registro](#registro-de-mediciones) la versión, el equipo, el recorrido, los resultados y lo que quede por verificar. Si una mejora gana tiempo a costa de perder suelo, dejar huecos en primer plano o empeorar la respuesta de los controles, hay que revisarla antes de integrarla.

## 1. Rendimiento

Consultar la [comparación de memoria y recuperación de WebGL](estabilidad.md) para el caso de Puerta de Purchena y el Paseo. La prueba incluye pérdida real del contexto con la red desconectada.

### Estado al 31 de diciembre de 2026

| Comprobación | Resultado | Qué falta |
| --- | --- | --- |
| [Memoria al volver al mismo sitio](#santa-rita-la-plaza-del-zapillo-y-el-patio-de-altamira) | En WebGL, 40,85 MiB menos de búferes de JavaScript y 8,02 MiB menos de mallas. Ambas cifras se estabilizaron tras dos vueltas. | Contrastar el consumo total en un teléfono físico. |
| [Entrada en la partida](#aperturas-del-juego-con-el-mapa-incluido) | En frío, la lectura JSON más larga del HTML portátil pasó de 142,3 a 28,6 ms y la de la web de 78,0 a 21,6 ms. | La [primera respuesta a W](#primer-paso-tras-la-carga--30-de-diciembre-de-2026) con caché pasó de 133,3 a 78,3 ms. Revisar la segunda imagen y las pausas de más de 50 ms en un móvil físico. |
| [Partidas de 30 segundos](#cierre-de-los-gráficos-del-paseo) | En el paseo y Tiendas, por software, el promedio pasó de 28,56 a 29,78 fps. WebGL 2 con tacto emulado mantuvo unos 30 fps. | Probar en un móvil físico y comprobar los intervalos largos en el Anexo y en Manuel Azaña. |
| [Calidad automática](#calidad-automática--28-de-diciembre-de-2026) | Por software, de 26,3 a 28,6 fps y de 135 a 64 intervalos de más de 50 ms al pasar de la cabina a la playa. En WebGL con tacto emulado se recuperó la resolución inicial. | Comprobar la temperatura y la autonomía en un móvil de gama media. |
| [Vehículos cercanos](#dos-vueltas-por-el-centro-con-ambos-cambios) | Por software, el trabajo al ver de cerca el primer ejemplar de cada modelo pasó de 5,4 a 2,2 ms de mediana. En dos vueltas por el centro, de 15 a 4 dibujos de más de 50 ms. | En [Manuel Azaña](#objetos-tapados-por-software) se ganaron 4,2 fps con tráfico y todavía se queda en 26,9 fps. |
| [Calles y costa](#calles-sobre-el-agua-y-relleno-del-terreno--30-de-diciembre-de-2026) | La preparación del terreno usó 31,42 ms de CPU frente a 90,14 ms. Se conservaron las alturas y el perfil de la orilla. | Repetir la [entrada hasta el primer paso](#desde-que-se-abre-el-juego-hasta-el-primer-paso) en un móvil físico. |
| [Portales de los edificios](#portales-junto-a-la-calle--30-de-diciembre-de-2026) | La mediana de CPU para situar los portales pasó de 534,46 a 403,46 ms. | Verificar el efecto en móviles con poca memoria. |

### 1.1. Evitar tirones en movimiento

- [x] Repetir trayectos sobre la cartografía incluida. Separar el coste de preparar calles, edificios, horizonte y reflejos del tiempo de dibujar el fotograma.
- [x] Localizar las tareas que se pasan de tiempo y repartirlas entre fotogramas. Mantener el suelo bajo el jugador y la última versión completa de cada malla mientras se construye la siguiente.
- [x] Comprobar giros, cambios de sentido, marcha atrás, cambios de cámara, viajes rápidos y una foto durante la carga. Verificar que la escena termina de cargar al parar.
- [x] Preparar una copia portátil que permita medir una partida en el dispositivo sin instalar un depurador.
- [ ] Medir una partida en un teléfono físico y en un PC modesto. Incluir tráfico, faros, retrovisores y un giro hacia una calle que aún no se ha visto.

#### Cómo repetir las mediciones

Desde la raíz del proyecto, con Node.js 22.23 o posterior y las dependencias instaladas, ejecutar una prueba cada vez.

```bash
npm run fluidez
npm run fluidez -- --calidad 1
npm run fluidez -- --sin-reflejos
```

[La prueba](../tools/fluidez.mjs) usa el mapa incluido y tres tramos consecutivos de cada línea a partir de las paradas indicadas. Avanza medio metro por muestra, equivalente a 54 km/h a 30 fps. Omite la llegada inicial, prepara la ciudad con un presupuesto fijo de 3 ms y espera a que se complete la vista al parar. La cámara mantiene la proporción de 1357 × 627 y las 17 h.

| Recorrido | Línea | Parada inicial | Qué vigilar |
| --- | --- | --- | --- |
| Alcazaba | L1 | 408 | Pendiente, terreno de un metro de resolución y calles estrechas. |
| Centro | L1 | 273 | Cambios de sentido, cruces y edificios singulares. |
| Zapillo | L11 | 134 | Avenidas largas, playa y vistas abiertas. |
| Montserrat | L19 | 460 | Cambios de barrio y de nivel de detalle. |

El perfil predeterminado es Fluido. El valor `1` selecciona Equilibrado. Por defecto se prepara también el entorno de los espejos en cada muestra. Para conservar una tabla en JSON se puede ejecutar `npm run --silent fluidez -- --json`.

Los tiempos están en milisegundos. `p50`, `p95` y `p99` describen el tiempo total de preparación. `ciudad99` y `reflejos99` muestran sus componentes por separado. Sus picos pueden ocurrir en momentos distintos. `cpu99` mide el trabajo del hilo principal y `pendientes99` cuenta las tareas que quedan por terminar. Los umbrales de 33,3 y 50 ms cuentan muestras. La prueba excluye la simulación, la interfaz y el dibujo en la gráfica, así que los resultados no se pueden convertir en fps.

#### Cómo probarlo en un móvil o PC

1. Ejecutar `npm run medir` y abrir **Almeria-fluidez.html** en el navegador del dispositivo. La copia contiene el mapa, las texturas y el juego. El medidor queda fuera del HTML normal y de la web. Usar el mismo dispositivo, recorrido, hora, calidad y límite de fotogramas en ambas versiones.
2. Elegir destino y ajustar los gráficos antes de empezar. En la pausa, pulsar **Medir 30 s de juego**. La partida se reanuda. Conducir desde la calle de la Reina hacia la Alcazaba, girar, mirar atrás y cambiar de cámara. Mantener el tráfico y los faros encendidos en una segunda pasada nocturna.
3. Esperar al aviso y volver a la pausa. Consultar los fps, la mediana, los percentiles, el máximo y los intervalos de más de 50 ms. El informe indica el perfil y la resolución al terminar. Si cambiaron, muestra además cómo empezó la prueba, cuántos cambios hubo y el mínimo si fue inferior a ambos extremos. Evitar girar la pantalla durante la medición, porque eso también puede cambiar la resolución.
4. Pulsar **Guardar última medición (JSON)** para conservar el informe antes de cerrar la página o de terminar otra medición. La descarga es opcional y local. Incluye la posición de la cámara del juego en el peor intervalo. Una prueba interrumpida por un menú o un cambio de aplicación se cancela y sigue disponible el último informe completo.
5. Repetir tras un viaje rápido al Zapillo. Para probar una foto mientras carga el barrio, hacer una pasada aparte.
6. Abrir **Almeria-informes.html** y elegir los archivos A y B. El visor también funciona sin conexión con un solo informe. Pulsar **Ir al máximo** o arrastrar la guía para consultar las fases del mismo instante en ambos recorridos. Las flechas izquierda y derecha avanzan por los intervalos de la gráfica seleccionada. A igual tiempo de partida la cámara puede estar en sitios distintos.

El medidor registra el intervalo entre dos llamadas completadas al motor de dibujo. Incluye la simulación, la espera del limitador y los retrasos del navegador. La GPU puede seguir trabajando al volver de la llamada, así que no mide el instante exacto en que la pantalla presenta la imagen.

Para comprobar la imagen desde el servidor local, abrir `?real&offline&webgl` y repetir con `?real&offline&cpu`. Cambiar de cámara con **V** y guardar una foto con **K**. Comparar las imágenes ya cargadas y observar durante el movimiento si faltan fachadas próximas o persisten huecos en los espejos.

### 1.2. Acotar la memoria

- [x] Añadir `npm run fluidez -- --dos-vueltas` para repetir los trayectos sin reiniciar la ciudad. La columna `mallasMiB` estima el máximo de vértices e índices en memoria al terminar cada muestra. Quedan fuera las texturas, las copias del controlador y la memoria de JavaScript.
- [x] Hacer dos vueltas por el mismo recorrido y alternar entre el garaje, interiores, la calle y la vista aérea. Registrar por separado la memoria de JavaScript, las mallas y los recursos de la gráfica.
- [x] Revisar qué teselas y modelos siguen en memoria al alejarse. Reutilizar los búferes de trabajo y comprobar que cambiar de mapa libera los anteriores.
- [x] Comparar el pico y la memoria retenida tras cada vuelta. Aceptar cambios cuando la memoria se estabilice y volver a una zona visitada siga siendo fluido.
- [x] Reservar de una vez las mallas del [mar y las laderas de la sierra](#el-mar-y-las-laderas-de-la-sierra--31-de-diciembre-de-2026). Verificar la geometría de ambos sistemas de dibujo y comparar seis vistas por software.

#### Cómo repetir las dos vueltas

Ejecutar los comandos por separado. El primero usa la cartografía incluida y el segundo, el plano aproximado. Para guardar el resultado de una prueba en JSON, añadir `--json` después de `--`, como en la tercera línea.

```bash
npm run memoria
npm run memoria -- --local
npm run --silent memoria -- --json
```

[La prueba](../tools/memoria.mjs) prepara la ciudad en Fluido y completa cada vista como al hacer una foto. Pasa por seis puntos de la calle con reflejos, muestra el exterior y la cabina de cada coche del garaje, sube a una vista aérea, visita todos los interiores y regresa al inicio. Repite el recorrido sin reiniciar el juego. Al final descarta primero lo que se puede reconstruir si falla el cambio de plano y después libera el escenario entero.

| Columna | Qué mide en MiB |
| --- | --- |
| `js` y `búferes` | Objetos de JavaScript y memoria de los `ArrayBuffer` tras pedir a Node que recoja la basura. El mapa y los modelos comunes siguen disponibles al final. |
| `mallas` y `pico` | Vértices e índices que se enviarían a WebGL, con el mismo empaquetado. El pico se reinicia al empezar cada vuelta y cuenta también las asignaciones transitorias. |
| `teselas`, `edificios` e `interiores` | Partes de `mallas` que corresponden a calles, modelos singulares con carga diferida y salas visitadas. Ya están incluidas en el total. |

El medidor de Node omite el dibujo, las texturas y las copias del controlador. Para contrastarlo en el navegador, comprobar por separado el espacio reservado con `bufferData`, lo liberado con `deleteBuffer` y las capas del atlas de texturas. En una gráfica integrada estas cifras pueden compartir memoria física. **No se deben sumar como si fueran mediciones de RAM independientes.**

En **Almeria-fluidez.html**, abrir la pausa al regresar de cada vuelta y anotar **Mallas** y **Pico**. El primer valor recoge los vértices e índices activos al abrir el menú, además de las normales de la sierra por software. El segundo conserva el máximo desde el arranque, también si se cambia de mapa. Ambos funcionan en WebGL y por software. Las cifras excluyen texturas, memorias de trabajo y copias del controlador.

**Proyección por software** indica por separado el espacio reservado para proyectar los vértices en la pantalla. Se reutiliza entre dibujos y cámaras. Puede crecer al llegar a un edificio grande y mantenerse aunque se abandone la zona. Se mide en MiB y queda fuera de **Mallas** y **Pico**.

**Límites de visibilidad** suma los MiB que ocupa en ese momento la información de los grupos de triángulos del motor por software. Permite saltarse grupos tapados o fuera de cámara antes de proyectarlos. Es un dato aparte. Al comparar dos versiones en la misma parada, se pueden sumar **Mallas**, **Proyección por software** y **Límites de visibilidad**. Estos tres datos cubren parte de la memoria de dibujo y excluyen el resto de la partida y el navegador.

### 1.3. Entrar antes en la partida

- [x] Medir el tiempo hasta que se puede mover el personaje en la primera apertura y al repetir con caché. Separar descarga, lectura del mapa, texturas, construcción de la ciudad y primera vista.
- [x] Repartir la construcción de calles, pendientes, manzanas y recintos. Dar prioridad al suelo y a lo visible desde la posición inicial o recuperada.
- [x] Repartir la búsqueda de la [red principal de calles](#red-principal-de-calles--31-de-diciembre-de-2026) al enlazar las estaciones. Verificar que se conservan los accesos del GPS y el taxi en ambos planos.
- [x] Aislar el primer paso de simulación y dibujo por software en [la pista del Anexo](#dibujo-por-software-en-la-pista-del-anexo) y comprobar el resultado al abrir el HTML.
- [x] Validar el HTML portátil y la versión web, el mapa incluido y el plano aproximado. Comprobar que se puede actuar en cuanto desaparece la pantalla de carga.
- [ ] Seguir reduciendo los bloqueos de más de 50 ms. Medir por separado la lectura del mapa, el trabajo de los generadores y la primera vista, con el navegador en frío y con caché.
- [x] Probar [la ortofoto por partes](#ortofoto-de-la-partida-sin-conexión) y añadir el [desglose de la carga](#cómo-leer-el-desglose-de-la-carga) a los informes de fluidez. Se descartó adelantar la apertura de las fotos al escenario porque aumentó el tiempo hasta ver **1 m**.

Para medir la entrada, usar un perfil nuevo del navegador y abrir dos veces la misma dirección con `?real&offline&inicio`. Mantener pulsada **W** en cuanto desaparezca la pantalla de carga. Apuntar cuándo desaparece y cuándo el contador cambia de **0 m** a **1 m**. En coche, anotar cuándo el velocímetro deja el cero. Alternar el orden de las versiones entre pasadas. Repetir con `?local&offline&inicio` y comprobar aparte la recuperación de una partida.

El primer cambio de **0 m** a **1 m** mide una respuesta visible. La partida [redondea la distancia al metro más cercano](../src/simulation.js) y la [interfaz](../src/hud.js) actualiza el texto aproximadamente cada 150 ms. El contador puede marcar **1 m** desde los 50 cm recorridos. Para medir un metro de desplazamiento, comprobar por separado el primer dibujo en que `sim.distanceWalked` haya aumentado al menos 1.

En la copia de diagnóstico, **Carga inicial** indica los segundos desde que se abre la página hasta que desaparece la primera pantalla de carga. Para medir ese tiempo basta con abrir la pausa. No hace falta activar la prueba de 30 segundos. Mantener el navegador en primer plano durante la carga.

El [desglose de la carga](#cómo-leer-el-desglose-de-la-carga) permite separar la preparación inicial, la ciudad, el escenario y la primera vista. Si se juega una prueba de 30 segundos y se guarda el JSON, el visor muestra el desglose al desplegarlo bajo el resumen. Se pueden comparar archivos anteriores con los nuevos.

La tabla de preparación de `npm run memoria` permite localizar el coste de cada generador. `máximo` mide el paso más largo entre dos cesiones al navegador y `>50` cuenta los que rebasan 50 ms. Los descansos de la prueba quedan fuera. En el navegador se suman otras tareas, como leer el HTML, analizar el JSON, preparar los sombreadores y dibujar la primera imagen. Parte de la carga del mapa y de las texturas ocurre a la vez.

### 1.4. Ajustar la calidad automática

- [x] Medir cómo responde Automático al entrar en una escena costosa y al salir. Separar una carga puntual de una bajada sostenida de rendimiento.
- [x] Ensayar una recuperación gradual del detalle cuando sobre tiempo de forma sostenida. Evitar cambios repetidos entre dos niveles. Respetar los perfiles manuales y el ahorro al quedarse quieto.
- [x] Comparar la legibilidad de señales y caras y el tiempo de respuesta de los controles durante una sesión larga.

**Cómo se decide.** Automático parte de Fluido si el navegador identifica el tacto como control principal, de Equilibrado en un PC con menos de seis procesadores lógicos disponibles o de Alto en el resto. Si se usa el dibujo por software, empieza en Equilibrado. Ese perfil es el máximo de la partida. Los perfiles elegidos a mano mantienen su resolución y su distancia de dibujo al mismo tamaño de ventana.

- **Bajar.** Se necesitan dos tramos lentos de dos segundos. Se descarta el peor intervalo de cada tramo. Si los últimos 750 ms ya van bien, se espera un tramo más. En WebGL el umbral es de 42 fps por encima de Fluido y de 28 para reducir la resolución, o 24 en ambos casos con Ahorro. Por software se baja de Equilibrado a Fluido por debajo de 24 fps y se reduce la resolución por debajo de 15. Cada reducción de resolución conserva el 85 % de cada lado, con un máximo de tres reducciones.
- **Recuperar.** Se necesitan seis tramos seguidos con margen. Con Ahorro se exigen al menos 28,5 fps y con los demás límites, 48. Cuentan todos los intervalos y ninguno puede alcanzar 100 ms. La simulación y el envío del dibujo deben ocupar de media menos del 60 % del tiempo disponible para subir la resolución, o del 45 % para subir de perfil. Se toma como referencia un máximo de 60 fps. El dibujo de WebGL puede terminar más tarde.
- **Nitidez en táctil.** En una pantalla táctil el perfil automático no pasa de Fluido, pero con seis tramos seguidos con margen y sin el límite de Ahorro el lienzo puede crecer hasta el tope de píxeles de Equilibrado, sin cambiar distancias, sombras ni texturas. Vuelve al tope de Fluido si el ritmo baja de 42 fps, y deja de intentarlo durante la sesión tras una pérdida del contexto gráfico. En el ensayo de Chromium el lienzo pasó de 1356 × 627 a 1890 × 873 en 844 × 390 con densidad 3 y de 1065 × 798 a 1483 × 1112 en 1024 × 768 con densidad 2, a 60 fps.
- **Comprobar la subida.** Durante los tres tramos siguientes se comprueba la cadencia. Si baja de 27,6 fps con Ahorro, o con los demás límites de 45 al subir de perfil y de 40 al subir la resolución, se vuelve al escalón anterior. Para reintentar ese paso se espera un minuto de juego, dos tras el segundo fallo y cuatro a partir del tercero. Se puede recuperar antes un paso inferior.
- **Bordes en Ultra.** Ultra dibuja la escena con cuatro muestras por píxel, o dos por encima de 2,1 millones de píxeles, y la resuelve antes del humo y del acabado. A 1280 × 720 son unos 28 MiB más de memoria gráfica y hasta unos 80 MiB en el tope de píxeles del perfil. Los demás perfiles no reservan nada y, si la reserva falla, Ultra sigue sin ellas.

La pausa, el reposo del limitador y una foto interrumpen las rachas. Se omiten los intervalos con trabajo pendiente de la ciudad y se corta la racha de lentitud si la carga continúa más de medio segundo. La adaptación no se guarda en la partida. Para probar las decisiones con un reloj simulado, ejecutar `node --test tests/calidad.test.mjs tests/ritmo.test.mjs`.

### 1.5. Tráfico, peatones y edificios lejanos

- [x] Medir por separado la simulación, la animación y el dibujo en un cruce concurrido y en una calle vacía. [Resultados en Manuel Azaña y Montserrat](#manuel-azaña-y-montserrat).
- [x] Revisar el primer coche aparcado de cada modelo que pasa a detalle cercano. Comparar [la muestra 132 del centro de la L1](#primeros-coches-en-el-centro), junto a X = 509 y Z = 623, en el primer paso y la vuelta con y sin tráfico. Separar matrículas, carrocerías y ruedas.
- [x] Comprobar si compensa reutilizar poses o actualizar los detalles lejanos con menos frecuencia. En Manuel Azaña animar costó 0,28 ms por fotograma. Se mantiene la frecuencia. Se reducen las asignaciones al [colocar las extremidades](#movimiento-de-varias-personas--30-de-diciembre-de-2026) y se ahorra en [el dibujo de objetos tapados](#objetos-tapados-por-software).
- [x] Repetir [recorridos al volante del autobús y del taxi](#autobuses-taxis-y-peatones), con y sin tráfico. Comprobar que los vehículos y peatones que se acercan siguen apareciendo a tiempo.

#### Cómo aislar el coste del tráfico

1. Abrir la copia de `npm run medir` con `?real&offline&lugar=43&vista=Diagonal` para la calle de Manuel Azaña o `?real&offline&lugar=68&vista=Montserrat` para un cruce más tranquilo. En la pausa, elegir **Fluido**, las **17 h** y **Hasta 60 FPS**. Este límite evita que se active el ahorro por reposo con la cámara quieta. Desactivar el ciclo de día y noche.
2. Dejar **Tráfico y peatones** activado, esperar a que aparezca la calle y medir 30 segundos sin moverse. Apuntar los resultados. Repetir con la casilla desactivada, sin cambiar de sitio ni de cámara. Así se ven los mismos edificios, señales y coches aparcados en las dos pasadas.
3. Repetir con `&cpu` para el motor por software o con `&webgl` para WebGL 2. Al comparar dos versiones, alternar el orden de las pruebas. Apuntar siempre la resolución de dibujo y el motor que muestra el informe.

El informe da la **media y el p95 en milisegundos por fotograma**. Empieza a contar a partir del segundo dibujo. Al abrir un menú, cambiar de aplicación o completar la prueba, el medidor deja de cronometrar las tareas.

| Medida | Trabajo incluido |
| --- | --- |
| Tráfico | Pasos de simulación de los vehículos y peatones. Si hay varios pasos entre dibujos, suma su duración. |
| Animación | Selección y preparación de las poses y modelos del tráfico, paseantes y vecinos. |
| Ciudad | Preparación de la vista, incluidos los coches aparcados y el trabajo que se adelanta para el siguiente coche. |
| Dibujo o envío a WebGL | La escena entera. Por software incluye el dibujo de los píxeles. En WebGL mide el tiempo que tarda el hilo principal en enviar el trabajo a la gráfica. |

El manejo del jugador, la interfaz, el sonido y la espera hasta el siguiente fotograma quedan fuera de estas cuatro medidas. Los percentiles de distintas tareas pueden corresponder a imágenes distintas. Para valorar la fluidez de la partida, consultar también los intervalos completos.

## 2. Jugabilidad

La [Crónica del Zapillo](#cómo-probar-la-crónica-del-zapillo) se publicó el 31 de diciembre con los [controles de conducción](#3-controles-y-conducción), los [gráficos del paseo](#4-gráficos) y el [recorrido de Santa Clara](#5-vida-y-realismo-de-la-ciudad).

Para continuar, repetir el recorrido [desde la playa al muelle](#próxima-comprobación-de-la-crónica) en un móvil de gama media y en un PC modesto.

- [x] **Planes encadenados.** Probar un recorrido corto que empiece en tierra y termine en la faluca del Zapillo. Ofrecer el paso siguiente al acabar cada tramo, sin obligar a abrir el mapa. Permitir abandonar el plan y seguir explorando.
- [x] **Progresión.** Conectar el álbum, los lugares descubiertos y las marcas personales. Probar una recompensa opcional por completar la ruta y comprobar que no se concede dos veces al recargar.
- [x] **Vecinos y acontecimientos.** Dar a un vecino conocido una invitación corta que dependa de la zona y la hora. Comprobar qué ocurre al aceptar, ignorar, alejarse o regresar.
- [x] **Continuidad.** Retomar el recorrido después de cerrar el juego, cambiar de vehículo o usar transporte público. Leer partidas antiguas sin perder los logros previos.

### Cómo probar la Crónica del Zapillo

Desde **Pausa → Crónica del Zapillo**, elige **Empezar allí** o **Ruta GPS**. Con `npm start` también puedes abrir el plan en el [callejero incluido](http://127.0.0.1:4173/?real&offline&cronica) o en el [plano aproximado](http://127.0.0.1:4173/?local&offline&cronica). [Guía de juego y controles](../GUIA.md#crónica-del-zapillo).

1. Acércate a la playa a pie. Comprueba que se marca como descubierta y que el GPS sigue hasta Carmen de Burgos. Releer la ficha en el álbum deja el tramo pendiente. Abrirla junto al retrato ofrece **Al muelle**.
2. Embarca en El Palmeral y desembarca en el Auditorio. Deja la elección del titular para después, recarga y elige uno en el álbum. Repite el recorrido y comprueba que conservas un único recorte y el menor tiempo de navegación.
3. En una partida sin crónica, con las sugerencias activadas y el GPS libre, visita al vecino del reloj en Villa Pepita antes y después de las 16 h. Cierra la invitación, aléjate y vuelve antes de las 20 h. Elige **Ruta GPS** y sigue la acera junto al banco.
4. Cierra la partida en mitad del paseo y después a bordo. En tierra se conserva el tramo y en la faluca se vuelve al embarcadero para poder medir la travesía completa. Prueba también a alternar el plan con **Hoy en Almería** y a dejarlo mientras sigues otro destino del GPS.

Los [recorridos simulados](../tests/cronica.mjs) se ejecutan con los de los barrios para compartir la ciudad ya construida. Las [pruebas de guardado](../tests/cronica.test.mjs) se pueden repetir por separado con `node --test tests/cronica.test.mjs tests/partida.test.mjs tests/gente.test.mjs`.

## 3. Controles y conducción

- [x] Probar con dos dedos girar y frenar, mirar y acelerar, y cambiar de cámara en una pantalla pequeña. Revisar botones que se solapan y pulsaciones involuntarias.
- [x] Recorrer una curva, una rotonda y una maniobra de aparcamiento con teclado, mando y pantalla táctil. Comparar a 15, 30 y 60 fps antes de ajustar la dirección.
- [x] Revisar transiciones a pie, en bicicleta, en patinete y en coche. Mantener la opción de cámara tranquila. Confirmar que al perder el foco o desconectar el mando se sueltan los controles.
- [x] Resolver el [contacto del coche con los peatones](#contacto-del-coche-con-los-peatones--29-de-diciembre-de-2026). Probar velocidad, giro, marcha atrás, recuperación y vuelta a la acera a distintas tasas de fotogramas.
- [x] Probar [caídas junto a una pared](#caídas-junto-a-una-pared--30-de-diciembre-de-2026) con el morro y la zaga. Comprobar que hay sitio para extender los brazos y que se conserva parte del impulso a lo largo de la acera.
- [x] Mantener la postura [de la zancada al suelo](#de-la-zancada-al-suelo--31-de-diciembre-de-2026). Comprobar pies, codos y muñecas al recibir el golpe y al levantarse entre el coche y una fachada.

### Cómo repetir las pruebas de conducción

1. Abrir `?real&offline&lugar=36&vista=Cien&coche` en horizontal. Con un dedo en la palanca, frenar con otro. Mantener el acelerador, arrastrar sobre la calle y cambiar de cámara. Al retirar un dedo, comprobar que el otro mantiene la dirección o el pedal.
2. En la cabina, activar un intermitente al frenar. Abrir el GPS mientras se gira. Cerrar el mapa y comprobar que la palanca está centrada. Probar también en vertical y con marcha atrás, con la distancia al obstáculo y la velocidad visibles.
3. En `?real&offline&lugar=4&vista=Bicicleta`, coger una bicicleta, devolverla, sacar el patinete y bajarse. En cada medio, pasar por las tres vistas con **Cámara estable** activada. Probar la entrada y salida del coche en el Anexo.
4. Mientras se conduce con el mando, cambiar de ventana con el gatillo pulsado. Al volver, reanudar, soltar el gatillo y acelerar de nuevo. Comprobar la pausa al desconectar el mando en marcha. Probar el mismo recorrido por software con `&cpu` y con WebGL 2 mediante `&webgl`.

Las [pruebas de entrada](../tests/controles.test.mjs) se pueden repetir con `node --test tests/controles.test.mjs tests/mando.test.mjs tests/menu-mando.test.mjs`. Las [maniobras](../tests/maniobras.mjs) se ejecutan con `node --test tests/simulation.test.mjs` para reutilizar la ciudad del resto de pruebas.

Para [repetir las caídas y recuperaciones](#cómo-repetir-los-choques-en-la-calle) a 15, 30 y 60 fps, ejecutar `node tools/medir-caidas.mjs` y, al terminar, `node tools/medir-caidas.mjs --local`.

## 4. Gráficos

Las [mediciones del paseo](#qué-cambia-al-acercarse) muestran cómo cambian las palmeras y los palmitos al acercarse. Para probarlos en el juego, seguir los [dos recorridos en movimiento](#dos-recorridos-en-movimiento).

- [x] Suavizar los cambios de detalle de árboles, palmeras y fachadas al acercarse. Comparar en movimiento desde el paseo marítimo y desde una calle estrecha.
- [x] Revisar el apoyo de los pies y las ruedas en pendientes y bordillos, y la posición de las manos al usar objetos.
- [x] Revisar la [marcha y la carrera](#andar-y-correr--29-de-diciembre-de-2026) al dosificar el paso, subir [bordillos](#bordillos-con-la-palanca--30-de-diciembre-de-2026), [dar media vuelta](#medias-vueltas-y-pasos-hacia-atrás--30-de-diciembre-de-2026) y [avanzar de lado](#paso-lateral-con-la-vista-fija--30-de-diciembre-de-2026).
- [x] Mejorar la variedad de fachadas y los gestos cercanos con las mallas y texturas disponibles. Comparar de día y de noche en Fluido y Equilibrado, con WebGL 2 y por software.
- [x] Conservar [el apoyo al saltar o bajar un escalón](#el-último-apoyo-el-salto-y-la-caída--30-de-diciembre-de-2026), [suavizar la caída en las escaleras](#al-saltar-por-las-escaleras--31-de-diciembre-de-2026) y reducir el trabajo de [dibujar a los personajes por software](#ropa-expresiones-y-visibilidad-por-software--30-de-diciembre-de-2026).
- [x] Revisar la carrocería, las puertas y las ruedas del [cupé](#el-cupé-al-girar-y-al-acercar-la-cámara--30-de-diciembre-de-2026) y el revestimiento de la [avenida del Mediterráneo](#entrada-de-la-avenida-del-mediterráneo--30-de-diciembre-de-2026).

Las [pruebas en movimiento](#dos-recorridos-en-movimiento) cubren ambos perfiles y las dos horas. El [comparador local](#comparador-local) permite repasar las entradas de las tiendas y las baldosas del paseo. Las pruebas de WebGL 2 en pantalla táctil se hicieron con emulación sobre un PC con gráfica integrada. Falta repetirlas en un teléfono de gama media.

## 5. Vida y realismo de la ciudad

El piloto de [Santa Clara y las Tres Torres](#santa-clara-y-las-tres-torres--29-de-diciembre-de-2026) está incluido en el juego desde el 31 de diciembre. Para comparar la terraza a distintas horas, sentarse en la silla central y mirar hacia las mesas de los lados a las 8 y a las 17 h.

- [x] Elegir una manzana piloto y recorrerla a pie desde dos accesos. Corregir primero cruces, entradas y escalones que impidan orientarse o llegar al destino.
- [x] Diferenciar la actividad de la calle según la hora con los personajes y objetos que ya se dibujan. Medir el coste en el cruce más concurrido.
- [x] Documentar las referencias y atribuciones de cada zona. Conservar la navegación sin conexión y la correspondencia entre lo que se ve y lo que se puede visitar.

Se midió el rendimiento [en la terraza y en el cruce de Isla Cristina](#en-la-terraza-y-en-el-cruce) y se repitieron [los mismos instantes con y sin conversación](#los-mismos-instantes-con-y-sin-conversación). Las visitas de la zona se pueden abrir desde [el plan de la capital](capital.md).

## Registro de mediciones

Anotar el perfil, la resolución de dibujo, la hora, el mapa y si había tráfico. Repetir el mismo recorrido antes y después, distinguiendo la primera visita de las siguientes. Comparar la mediana, los percentiles 95 y 99 y el número de fotogramas de más de 50 ms. El percentil 99 es el tiempo que no supera el 99 % de las muestras.

### Punto de partida

El cambio de gráficos integrado en `858dfd1` sirve de referencia. En 14 vistas fijas, el tiempo medio de dibujo bajó un 6,4 % en WebGL Fluido y un 10,1 % por software en Fluido. Se usó un PC con gráfica Intel integrada y una pantalla táctil simulada.

### Primera intervención en movimiento

El terreno se construye por filas, las avenidas por tramos y los edificios singulares grandes por grupos de piezas. En el horizonte se reutilizan las alturas de los vértices compartidos. Cada sector de WebGL pasa de 1.024 consultas de altura a 289 y cada sector por software de 256 a 81. Los espejos y la pintura reutilizan las calles ya preparadas. Una foto completa el encuadre en el acto.

En WebGL Fluido se dedica algo más de tiempo a construir la ciudad en los fotogramas que pueden reutilizar la sombra anterior. Tras un viaje, si la cámara está quieta y el entorno de los espejos ya está listo, las calles pendientes aprovechan ese tiempo. Se conservan las resoluciones, las distancias de dibujo y los modelos.

#### Preparación de la ciudad · 28 de diciembre de 2026

La referencia reproducible es `623e97a`, que añade las herramientas al motor de `f06fa1c`. Se comparó con el motor optimizado en `e0df96c`. Se usó un Intel Core 7 240H, Node.js 22.23.2, un núcleo a baja prioridad y el mapa incluido. Cada medición reúne 14.592 posiciones en dos vueltas por los cuatro recorridos, con reflejos y sin tráfico. Los tiempos son de preparación en milisegundos.

| Perfil y versión | Media | p50 | p95 | p99 | CPU p99 | Más de 33,3 ms | Más de 50 ms | Pendientes p99 | Mallas MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Fluido anterior | 1,36 | 0,23 | 5,60 | 10,34 | 7,60 | 7 | 1 | 5 | 168,5 |
| Fluido optimizado | 1,33 | 0,21 | 4,96 | 8,49 | 5,97 | 0 | 0 | 6 | 168,5 |
| Equilibrado anterior | 1,59 | 0,26 | 6,00 | 10,27 | 7,95 | 9 | 3 | 21 | 236,6 |
| Equilibrado optimizado | 1,53 | 0,23 | 5,19 | 8,69 | 6,52 | 0 | 0 | 29 | 233,5 |

En la primera visita a la Alcazaba en Fluido, el p99 bajó de 18,04 a 11,50 ms y la mediana subió de 0,54 a 1,55 ms. Repartir el trabajo deja más tareas abiertas a la vez. La cola incluye sectores lejanos y, en la versión optimizada, los reflejos pendientes. Los máximos varían entre pasadas. En una comparación previa en Fluido el p99 pasó de 10,18 a 8,81 ms y las muestras por encima de 50 ms pasaron de una a dos. Sigue siendo necesario comprobar tirones en partidas largas.

#### Dibujo y continuidad

- En una prueba nocturna de WebGL 2 sobre la base gráfica `858dfd1`, se alternaron ambas versiones en 1.301 posiciones de la línea 1. Se usaron Chromium, gráfica Intel integrada, 1357 × 627, perfil Fluido, cabina, tráfico, retrovisores y faros a las 21:30. El dibujo sincronizado con la GPU pasó de 28,13 a 28,06 ms de media, de 41,4 a 40,1 ms en p95 y de 49,2 a 46,4 ms en p99. Se contaron 10 y 8 dibujos de más de 50 ms. La simulación y la presentación en pantalla quedan fuera de ese tiempo.
- Con el mapa de `f06fa1c` las 1.522 comparaciones de vértices e índices coincidieron, incluidas 620 mallas distintas. En Equilibrado a 960 × 540 coincidieron las ocho capturas de la prueba con giros, marcha atrás, cambios de cámara, viajes rápidos y una foto durante la carga. Al parar, la cola se vació. En el regreso a la Alcazaba, completar toda la vista requirió 332 fotogramas frente a 365. Se comprobó el suelo desde el primer fotograma.
- En una partida de 30 segundos por software en la pista del Anexo, con Fluido, 477 × 268 y el límite de 30 fps, la media pasó de 28,2 a 28,0 fps y los intervalos de más de 50 ms de 40 a 52. El p99 pasó de 70,2 a 66,7 ms. Los controles se enviaron en tiempo real, por lo que las posiciones no fueron idénticas.
- Para aislar la carga de las calles se alternaron los motores por software en las mismas 650 posiciones de la línea 1, con vista de cabina, tráfico y las 17 h. El dibujo pasó de 42,41 a 40,86 ms de media y de 82,3 a 77,6 ms en p99. Se contaron 115 y 95 dibujos de más de 50 ms. Las cinco capturas con la vista cargada coincidieron píxel a píxel.
- En el Paseo Marítimo, tres pruebas de 30 segundos con patinete y cambios de cámara registraron 30,0 fps de media y 8, 9 y 10 intervalos de más de 50 ms. Se usó WebGL 2 en Fluido a 1357 × 627, con el límite de 30 fps y pantalla táctil simulada en Chromium. Queda abierta la validación en un móvil físico de gama media y en un PC de gama baja.

**Próxima comprobación.** En cada dispositivo, hacer tres pasadas de 30 segundos por versión con los mismos ajustes. Alternar el orden de las versiones para que el calentamiento no favorezca siempre a la misma. Registrar también la primera aparición de una calle cercana después del viaje. Si aumentan los tirones o aparecen huecos próximos, revisar la prioridad de las teselas antes de dar por cerrado el punto 1.1.

Las [pruebas de teselas](../tests/teselas.test.mjs), [suelo](../tests/suelo-vias.test.mjs) y [memoria](../tests/memoria.test.mjs) comprueban la continuidad del trabajo, el orden de las piezas y la liberación de recursos. Se pueden repetir juntas sin arrancar el navegador.

```bash
node --test --experimental-test-isolation=none tests/teselas.test.mjs tests/suelo-vias.test.mjs tests/memoria.test.mjs
```

### Memoria y carga · 28 de diciembre de 2026

Se comparó `7b72636` con `d38c728` en el mismo Intel Core 7 240H. Los tiempos dependen del equipo y de su carga. Se ejecutó una prueba por vez, a baja prioridad, con un núcleo para Node.js 22.23.2. En Chromium se usó la gráfica Intel integrada, un perfil temporal y un máximo de CPU equivalente a 1,2 núcleos.

#### Dos vueltas sin reiniciar

En Chromium con WebGL 2, Fluido, 960 × 540, tráfico y la cartografía incluida, se alternaron seis destinos, los 12 coches del garaje, la vista aérea de la Catedral y los 19 interiores. Se midió al regresar al punto de partida después de recoger la basura. Las mallas son los bytes solicitados al crear los búferes de WebGL que siguen activos. El pico es el máximo de esos bytes durante el recorrido. El atlas de texturas de 512 píxeles por lado reservó 49,33 MiB en ambas versiones, incluidas las reducciones de resolución.

| Versión y vuelta | Objetos JS (MiB) | Búferes de JS (MiB) | Mallas (MiB) | Pico de mallas (MiB) |
| --- | ---: | ---: | ---: | ---: |
| Anterior, primera | 187,95 | 218,32 | 240,10 | 253,21 |
| Anterior, segunda | 188,25 | 218,32 | 240,10 | 253,21 |
| Optimizada, primera | 187,45 | 177,66 | 234,81 | 247,92 |
| Optimizada, segunda | 187,83 | 177,66 | 234,81 | 247,92 |

Se ahorraron **40,66 MiB de búferes de JavaScript y 5,29 MiB de mallas** al completar las dos vueltas. Los edificios guardan una vez los datos comunes a varias piezas. Las azoteas lejanas comparten el vértice central. Las animaciones de las salas ya no mantienen en memoria las copias de trabajo de las mallas. Las 23 capturas comparadas coincidieron píxel a píxel. También se compararon los 1.299 modelos singulares y, triángulo por triángulo, los 389 sectores del horizonte en WebGL y por software.

La prueba de Node usa otras posiciones y completa también el entorno de los espejos en cada parada. En la segunda vuelta, los búferes pasaron de 224,37 a 175,92 MiB y el pico de mallas de 285,88 a 280,67 MiB. Los objetos de JavaScript pasaron de 324,76 a 326,66 MiB. Al regresar se conservaban 55,46 MiB de calles, 20,44 MiB de edificios con carga diferida y 59,56 MiB de interiores en ambas versiones.

**Volver a una sala.** Se descartó expulsar las salas menos recientes. Durante el ensayo se ahorraban unos 42 MiB, pero cinco de las 19 entradas repetidas superaban 50 ms. Conservando las mallas, la media de la segunda visita fue de 0,13 ms antes y 0,14 ms después. Ninguna llegó a 1 ms. La primera visita sigue siendo costosa en algunas salas. En esa pasada hubo seis entradas de más de 50 ms antes y siete después.

#### Cambio de mapa y recuperación

El botón del álbum conservaba el ámbito de la primera partida. Tras las dos vueltas se cambió al plano aproximado, se entró en una sala y se volvió a la calle sin recargar la página. Aislando solo esa corrección, los objetos de JavaScript bajaron de 240,78 a 141,07 MiB y los búferes de 261,44 a 105,31 MiB. El mapa original sigue disponible para volver a elegirlo.

Antes de construir el segundo escenario se sueltan las vistas que se pueden reconstruir. En la prueba de Node las mallas pasaron de 240,11 a 116,77 MiB en ese punto y quedaron 22,54 MiB de recursos compartidos al liberar la ciudad. En Chromium, al provocar un fallo tras construir el segundo escenario, se recuperaron la posición del coche y la misma imagen, incluidos los reflejos. Después se pudo cambiar de plano y abrir el álbum. El cambio aún necesita espacio para mantener los datos de las dos ciudades hasta confirmar que la nueva se ha abierto.

#### Trabajo de arranque

Con el mapa incluido se repartieron entre pasos los cruces, las pendientes, las manzanas y los grandes recintos. La pantalla de carga prepara el suelo y los edificios visibles con su detalle final. Si se agota el tiempo de precarga, sigue teniendo prioridad el suelo bajo el personaje.

| Generador en Node | Tiempo anterior (ms) | Tiempo nuevo (ms) | Paso más largo antes y después (ms) | Pasos de más de 50 ms antes y después |
| --- | ---: | ---: | ---: | ---: |
| Calles y edificios | 3.238 | 3.004 | 124,65 → 49,74 | 3 → 0 |
| Escenario | 7.715 | 7.442 | 130,50 → 74,40 | 13 → 2 |

Estas cifras corresponden a una pasada por versión. En el plano aproximado, el reparto de los árboles, las señales y las paradas redujo el tramo más largo de esa tarea de 58 a 37 ms en la traza de preparación.

#### Pavimentos y primera vista

En `0da656c` las baldosas contiguas de los recintos comparten las esquinas. Los 1.299 modelos singulares del mapa incluido usan 90.808 vértices menos. Al recorrer los índices en orden, los 8.111.645 triángulos coincidieron con los de `7b72636`, incluidas posiciones, normales, colores, materiales y coordenadas de textura.

Al llegar se completa primero el suelo cercano. Si el juego aún está abriendo la ortofoto del HTML, se aprovecha ese tiempo para preparar el barrio. Se evita construir el horizonte dos veces. Si la imagen tarda o falla, el juego puede dibujar el horizonte sin ella.

| Prueba de Node, segunda vuelta | Búferes de JS (MiB) | Mallas (MiB) | Pico de mallas (MiB) |
| --- | ---: | ---: | ---: |
| Antes de trabajar en la memoria, `7b72636` | 224,37 | 245,33 | 285,88 |
| Sin compartir las esquinas, `d38c728` | 175,92 | 240,11 | 280,67 |
| Con el pavimento compartido y las misiones diarias, `0da656c` | 175,77 | 237,39 | 277,95 |

En la última prueba se conservaron los mismos 175,77 MiB de búferes y 237,39 MiB de mallas al terminar cada vuelta. Los objetos de JavaScript ocuparon 323,55 y 325,78 MiB. La visita más lenta al repetir un interior duró 0,48 ms. Ocho primeras visitas superaron 50 ms.

#### Comprobación con Hoy en Almería

Se usó como referencia `62bdc2f`, que ya incluye las misiones diarias, y como versión de trabajo `0da656c`. Cada pareja de aperturas de Chromium empezó con un perfil nuevo. La primera cargó los recursos desde el disco o desde el servidor local de `dist/`. La segunda mantuvo la caché del navegador. Se pulsó **W** en cuanto desapareció la pantalla de carga. El tiempo hasta ver **1 m** incluye el movimiento del personaje y el refresco del contador.

Medianas de tres parejas por versión, con el mapa incluido, WebGL 2 en Fluido a 960 × 540, las 15:48 y tráfico. Se alternó el orden de las versiones. Se desactivó el seguimiento de JavaScript del depurador porque añadía unos 400 ms a la primera petición del mapa. La pausa máxima recoge la tarea más larga detectada por el navegador antes de entrar.

| Apertura | Hasta poder jugar (s) | Hasta marcar 1 m (s) | Tareas largas | Pausa máxima (ms) |
| --- | ---: | ---: | ---: | ---: |
| Portátil, primera | 14,54 → 13,44 | 15,06 → 13,96 | 67 → 49 | 585 → 352 |
| Portátil, repetida | 13,09 → 13,34 | 13,63 → 13,86 | 54 → 54 | 451 → 269 |
| Web, primera | 12,65 → 12,68 | 13,17 → 13,08 | 51 → 47 | 166 → 119 |
| Web, repetida | 11,74 → 12,11 | 12,25 → 12,61 | 45 → 38 | 253 → 251 |

| Trabajo durante la primera apertura (ms) | Portátil | Web local |
| --- | ---: | ---: |
| Lectura del JSON | 164 → 172 | 67 → 73 |
| Calles y edificios | 3.112 → 2.793 | 2.907 → 2.823 |
| Escenario y preparación de la partida | 6.744 → 6.308 | 6.635 → 6.314 |
| Primera vista hasta retirar la pantalla de carga | 1.306 → 1.221 | 830 → 1.060 |

Las transferencias del plano y del relieve en la web ocuparon 229 → 163 ms y las de imágenes, 993 → 1.071 ms. Se solapan con otros trabajos. Las medianas de cada etapa se calculan por separado. El portátil gana 1,10 s en la primera apertura. En la web la espera inicial fue parecida, y en ambas copias aumentó al repetir. Conviene seguir midiendo la carga con caché.

La copia portátil se abrió con el navegador desconectado. Se comprobó también una apertura sin `inicio` después de caminar y cerrar la página. El juego recuperó la posición y la distancia recorrida. Desde la pausa se pudieron abrir «Hoy en Almería» y el álbum.

La versión web solicitó 43 archivos del servidor local en la primera apertura y solo la página HTML al repetir. La caché mantuvo el resto. Ninguna de las dos versiones necesitó conexiones externas. Estas pruebas no miden la espera en una red móvil.

Con el plano aproximado se probó también `?local&offline&inicio&lugar=30&coche&cpu` a 640 × 360. En una pareja por versión, de `62bdc2f` a `0c11a31`, el arranque del portátil pasó de 8,42 a 7,52 s y el de la web de 7,70 a 6,97 s. Al repetir, los tiempos pasaron de 7,94 a 7,69 s y de 7,22 a 6,39 s respectivamente. El velocímetro respondió a la primera orden de acelerar en las ocho aperturas.

#### Texturas

En `02d8ab8` las imágenes opacas que ya tienen el tamaño adecuado pasan directamente a WebGL. El lienzo sigue corrigiendo las transparencias y reduciendo las imágenes grandes. La gráfica puede leer el lienzo directamente. Si rechaza una de esas dos fuentes, se usa la alternativa compatible. Por software se conservan los datos de cada capa.

Se comprobó cada píxel de las 37 capas a 512 y 1024, también al reducir la copia portátil. En una prueba aislada con las imágenes de la web ya descargadas, el tiempo medio de dos pasadas de decodificación y subida pasó de 201 a 162 ms a 512 y de 732 a 615 ms a 1024. En la copia portátil reducida a 512, la media pasó de 635 a 621 ms. Cuando se aceptan las fuentes directas se evitan las copias a JavaScript de 37 o 148 MiB en total a lo largo de la carga. El atlas mantiene la misma resolución y el mismo tamaño en la gráfica.

#### Preparación de los modelos

En `7188974` los bloques reutilizan sus ocho posiciones al construir las seis caras. Cada cara conserva sus normales, colores y textura. Al reconstruir los 1.090 modelos de carga diferida dos veces con el motor ya caliente, el tiempo de CPU bajó de 911 y 858 ms a 641 y 671 ms. El resultado volvió a coincidir triángulo por triángulo en ambos planos. En el aproximado se comprobaron 722 modelos, 4.249.700 triángulos y 384 sectores del horizonte.

En dos vueltas de `npm run fluidez` con reflejos, el pico de mallas pasó de 168,5 a 161,5 MiB en Fluido y de 233,5 a 225,9 MiB en Equilibrado respecto a la primera intervención. En 14.592 muestras por perfil, el p99 de preparación fue de 8,58 y 8,94 ms. Hubo un intervalo de más de 50 ms en cada perfil, de 138 y 64 ms respectivamente.

En otra pasada de Fluido con registro de recogidas de memoria, el máximo fue de 48 ms. No se repitió el pico de 138 ms en el Zapillo. En el centro sí se repitió una pausa próxima a 30 ms en el mismo punto. Al instrumentar cada tarea, se localizaron 28 ms en el dibujo de coches aparcados. Queda por aislar el coste dentro de esa operación.

#### Entrada con los cambios de texturas y modelos

Se repitieron tres parejas con `7188974` antes de incorporar más barrios. Se conservó la misma referencia `62bdc2f`. Los tiempos son medianas. La última columna se limita a las tareas largas que empezaron entre el aviso «Llegando a Carrefour» y la entrada en la partida.

| Apertura | Hasta poder jugar (s) | Pausa máxima en toda la carga (ms) | Pausa máxima durante la primera vista (ms) |
| --- | ---: | ---: | ---: |
| Portátil, primera | 14,54 → 13,64 | 585 → 306 | 216 → 116 |
| Portátil, repetida | 13,09 → 13,14 | 451 → 351 | 172 → 122 |
| Web, primera | 12,65 → 12,89 | 166 → 176 | 149 → 76 |
| Web, repetida | 11,74 → 11,89 | 253 → 256 | 163 → 80 |

El portátil tardó unos 0,9 s menos en la primera apertura. La web tardó 0,23 s más en la primera y 0,15 s más al repetir, aunque las pausas de la primera vista se redujeron casi a la mitad. Una pareja adicional de control al terminar dio 13,33 y 12,22 s para la web anterior. La variación entre pasadas supera la diferencia entre versiones. Sigue abierto el objetivo de reducir la espera en la web y los bloqueos de más de 50 ms.

Al repetir las [dos vueltas en Chromium](#dos-vueltas-sin-reiniciar) con `7188974`, las 23 capturas coincidieron píxel a píxel con `7b72636`. En ambos regresos se midieron 177,56 MiB de búferes de JavaScript y 232,08 MiB de mallas, con un pico de 245,19 MiB de mallas. Son **40,76 MiB menos de búferes y 8,02 MiB menos de mallas** que al principio de esta fase. Los objetos de JavaScript ocuparon 187,60 MiB al terminar la segunda vuelta. Tras pasar al plano aproximado, ninguna de las referencias débiles vigiladas seguía apuntando al escenario anterior.

#### Santa Rita, la plaza del Zapillo y el patio de Altamira

Se compararon `a4b25de` y `468fc48` con los mismos barrios. Las 10.192 vías preparadas conservaron sus 71.207 puntos. En Chromium se repitieron las dos vueltas y después se visitaron nueve rincones de los tres barrios. Al final se cambió al plano aproximado, se entró en la sala del piano y se volvió a la calle. Las **34 capturas de cada motor** coincidieron píxel a píxel con su referencia.

| Memoria en Chromium al regresar de la segunda vuelta | Publicada (MiB) | Optimizada (MiB) |
| --- | ---: | ---: |
| Búferes de JavaScript en WebGL 2 | 218,74 | 177,89 |
| Mallas en WebGL 2 | 240,30 | 232,28 |
| Pico de mallas en WebGL 2 durante las dos vueltas | 253,41 | 245,39 |
| Búferes de JavaScript en el modo por software | 506,30 | 462,60 |

En la versión optimizada, los búferes y las mallas ocuparon lo mismo en ambos regresos. Al cambiar de plano se liberaron las nueve referencias al escenario anterior que se vigilaban en cada motor. En Node, preparar el mapa incluido aún dejó tres pasos de más de 50 ms en el escenario, con un máximo de 65 ms. En el plano aproximado ninguno de los tres generadores superó 50 ms.

En el Paseo Marítimo se midieron 30 segundos de juego por versión con `?real&offline&lugar=4&vista=PatineteMar`, a las 17:10, con tráfico y límite de 30 fps. Se usó Chromium con pantalla táctil emulada de 812 × 375, densidad doble y gráfica Intel integrada. En las tres partidas Automático terminó en Fluido a 1357 × 627. Sigue pendiente la prueba en un teléfono físico.

| WebGL 2 | fps | p95 (ms) | Máximo (ms) | Intervalos de más de 50 ms |
| --- | ---: | ---: | ---: | ---: |
| `468fc48` | 30,0 | 36,8 | 54,7 | 9 de 900 |
| `8ff87cf` | 30,0 | 35,4 | 55,7 | 12 de 900 |
| `0296c77` | 30,0 | 36,4 | 55,4 | 11 de 900 |

**Recuperación sin conexión.** En algunas aperturas del archivo local, Chromium devolvió vacío el almacenamiento persistente. El fallo también apareció en una página de prueba sin el juego. Desde `312eff8`, el HTML portátil conserva un respaldo de la posición en la pestaña. Se probó la recuperación tras andar un metro y forzar ese fallo de lectura. El guardado permanente tiene prioridad si existe y es necesario para recuperar la partida tras cerrar la pestaña. La web sigue usando solo el guardado permanente.

#### Dibujo por software en la pista del Anexo

En `58841cb`, cada cámara lee una vez por objeto la matriz que transforma sus vértices. Se alternaron ambas formas de dibujar cada escena en Chromium a 477 × 268. En diez vistas de la L1, la media de dibujo pasó de 35,0 a 31,8 ms. En doce vistas del Anexo pasó de 45,7 a 40,2 ms. La resolución, el detalle y los píxeles se mantuvieron.

Para comprobar la partida en movimiento se compararon la versión publicada (`a4b25de`), los cambios de matrices y retrovisores (`8ff87cf`), el ajuste del reloj del dibujo (`96332f6`) y la primera imagen por etapas (`0296c77`) en la pista de los 100 metros a las 18:30, con tráfico. Se fijó Chromium a un solo núcleo porque al alternar entre núcleos de rendimiento y eficiencia cambiaba mucho el número de intervalos largos.

**Recorrido de 900 pasos.** Se detuvo el bucle del navegador, se reinició el tráfico y se cambió una vez la cámara. Tras dos dibujos con el escenario completo, se avanzó la simulación en pasos de 1/30 s con 3 ms de presupuesto para preparar la ciudad. Después de 24 pasos en reposo, se repitió esta secuencia hasta completar 900 pasos. Se avanzó durante 81 pasos, se cambió de cámara, se esperaron dos pasos, se fue a la izquierda durante 33 y a la derecha durante 42 y se descansó durante 91. Se midió el tiempo de simular, preparar y dibujar cada paso. Quedan fuera las esperas del navegador y la actualización de la interfaz.

| Versión | Media (ms) | Mediana (ms) | p95 (ms) | p99 (ms) | Máximo (ms) | Más de 33,3 ms | Más de 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `a4b25de` | 34,07 | 32,5 | 43,5 | 55,2 | 208,3 | 305 | 11 |
| `8ff87cf` | 31,59 | 30,1 | 41,0 | 51,6 | 145,5 | 175 | 12 |
| `96332f6` | 31,78 | 30,4 | 41,5 | 49,1 | 66,7 | 188 | 9 |
| `0296c77` | 31,76 | 30,4 | 41,9 | 49,2 | 66,7 | 185 | 8 |

Las 900 posiciones y las seis capturas coincidieron en las cuatro versiones. Frente a la publicada, el número de triángulos varió en cinco pasos con `8ff87cf` y en tres con cada una de las dos últimas versiones mientras se completaba el escenario. La cola quedó vacía al final. Se descartó la primera serie de mediciones porque sustituir las funciones de dibujo justo antes de cronometrarlas hacía que Chromium volviera a optimizarlas. En la tabla se usaron puntos de medida instalados desde el arranque.

**Primera persona a pie.** Durante 70 pasos a pie se actualizaban 18 veces los espejos del coche aparcado, aunque la carrocería exterior no los utilizaba. Desde `8ff87cf` se actualizan solo cuando se dibuja la cabina. El primer cambio de cámara pasó de 208,3 ms en la referencia a 49,0 ms en `0296c77`. Se comprobaron también siete vistas en cada motor, a pie, al volante, en marcha atrás, desde el exterior y en el garaje. Todas las capturas coincidieron con las de la versión publicada. Se mantuvieron los reflejos de la pintura, los retrovisores y la cámara trasera al conducir.

**Primer paso de la simulación.** En la imagen inicial el tiempo vale cero. Al pasar a una fracción de segundo, V8 cambiaba la representación del reloj y volvía a optimizar el dibujo. En `96332f6` se prepara ese campo para números de coma flotante desde el principio. En tres aperturas por variante, el primer paso tardó 145,5, 139,0 y 135,2 ms antes del ajuste y 52,8, 53,6 y 55,8 ms después. La mediana bajó de 139,0 a 53,6 ms. La simulación y las animaciones conservan el mismo reloj.

**Partidas de 30 segundos.** Se abrió el HTML de diagnóstico con `?real&offline&cpu&lugar=36&vista=Cien`, Fluido y Ahorro a 30 fps en una ventana de 640 × 360. La resolución interna fue de 477 × 268. Tras cambiar de cámara y hacer una foto, se activó el medidor. En cada partida se repitió tres veces la secuencia de avanzar 2,7 s, cambiar de vista, ir a la izquierda 1,1 s y a la derecha 1,4 s y descansar 2 s. El tiempo restante se pasó en la pista. Los controles se enviaron en tiempo real, así que las posiciones variaron un poco.

Medianas de tres partidas por versión en el mismo núcleo. Se alternaron las dos primeras versiones y se repitió la prueba al ajustar los retrovisores y al terminar los cambios de carga. Se excluyeron dos ejecuciones cuyos procesos se solaparon.

| Versión | fps | p95 (ms) | p99 (ms) | Máximo (ms) | Intervalos de más de 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| `a4b25de` | 26,7 | 44,9 | 55,6 | 209,1 | 15 |
| `58841cb` | 27,8 | 42,8 | 60,2 | 157,9 | 14 |
| `8ff87cf` | 28,8 | 41,0 | 55,9 | 75,2 | 10 |
| `0296c77` | 28,9 | 40,9 | 53,9 | 74,5 | 12 |

El cambio de matrices mejoró los fps y el p95, pero empeoró el p99. Al evitar dibujar los retrovisores a pie se redujeron las pausas largas. La mediana de intervalos de más de 50 ms pasó de 15 a 10 y terminó en 12. Las tres partidas de `0296c77` dieron 28,9, 29,0 y 28,9 fps. El medidor se activa desde la pausa una vez iniciada la partida y no recoge el primer paso de simulación. Por software aún no se alcanzan los 30 fps en esta escena. La siguiente prueba incluye [el ritmo de la pantalla](#ritmo-de-la-pantalla) cuando el dibujo tarda cerca de 33 ms.

#### Primera imagen del HTML por software

Se compararon `96332f6` y `0296c77` en la copia portátil sin conexión, con el mismo núcleo, mapa, calidad y resolución. Se abrió `?real&offline&inicio&cpu&lugar=36&vista=Cien` dos veces y `?real&offline&inicio&cpu&lugar=30&coche&vista=Conductor` una vez por versión. Se mantuvo **W** desde que desapareció la pantalla de carga. La pausa máxima recoge la tarea más larga del navegador desde el aviso de llegada hasta que se pudo jugar. El primer dibujo jugable se mide a partir de ese momento, igual que la aparición de **1 m** o el cambio del velocímetro.

| Apertura | Hasta poder jugar (s) | Pausa máxima durante la llegada (ms) | Primer dibujo jugable (ms) | Cambio del contador o velocímetro (ms) |
| --- | ---: | ---: | ---: | ---: |
| Anexo, primera | 13,49 → 13,44 | 355 → 96 | 133,5 → 122,8 | 404 → 410 |
| Anexo, repetida | 12,16 → 12,53 | 387 → 66 | 134,6 → 139,2 | 448 → 398 |
| Carrefour, al volante | 13,47 → 13,71 | 343 → 89 | 117,7 → 114,2 | 190 → 190 |

En `0296c77` el motor cede el hilo entre objetos antes de mostrar la primera imagen. Dibuja las transparencias al final y conserva la resolución elegida. Al cambiar la pantalla de 477 × 268 a 268 × 477 en mitad de la carga, se descartó la imagen parcial y se presentó la vertical completa antes de jugar. Las pausas se acortaron en las tres aperturas. La espera total varió en ambos sentidos y el primer dibujo jugable aún superó 100 ms. La mejora del reloj medida en la pista con dos dibujos previos fue mucho menor al abrir el archivo.

**Ortofoto del horizonte.** El motor por software lee el lienzo del mosaico directamente. Así evita un segundo lienzo de 2048 × 2048, equivalente a 16 MiB de píxeles RGBA. Los 4.194.304 píxeles coincidieron en tres comparaciones. Se descartó mantener los cuatro JPEG como `ImageBitmap` porque en las pruebas la composición del fondo llegó a retrasarse hasta después de empezar a jugar. La lectura del lienzo todavía puede superar 50 ms.

**Comprobación de `0296c77`.** Se generaron la web, el HTML portátil y la copia con medidor. Con Node.js 22.23.2, `npm test` superó las 1.787 pruebas sin omisiones, incluidas las que necesitan la cartografía comprimida.

### Calidad automática · 28 de diciembre de 2026

Se compararon `c9c9f99` y `cc63f41` en Chromium sin descargas, con el mapa incluido, texturas ligeras, tráfico y cámara estable a las 18:30. Salvo donde se indica, se eligieron gráficos en Automático y fotogramas en Ahorro. En el Intel Core 7 240H se usó un perfil temporal por partida, con prioridad baja, un límite de 1700 MiB para la prueba y sin intercambio. Se ejecutó una sola partida cada vez. Se cronometra hasta el final de la llamada de dibujo, con el navegador en primer plano. La respuesta a una tecla o a la palanca va desde que la página recibe la entrada hasta que termina el primer dibujo que la usa. Falta el tiempo de presentación en la pantalla.

#### Ritmo de la pantalla

Al redondear las marcas de tiempo a décimas de milisegundo, un refresco llegaba unas veces 0,63 ms antes del plazo y otras 0,67 ms. El limitador saltaba un refresco y lo compensaba en el siguiente. Con el cambio de `5290f46`, después de llegar tarde se reduce la tolerancia al adelanto. Al reproducir **las mismas marcas** de un tramo de 22 segundos de playa, los intervalos de 50 ms bajaron de 13 a 2 y los de 16,7 ms de 11 a 1. Los tres intervalos de 67 ms se mantuvieron. Esta comparación mide la decisión de dibujar, antes de contar el trabajo del motor.

Con un reloj simulado de 90 Hz, un refresco cada 11,111 ms redondeado a décimas durante tres minutos, el límite de Ahorro dio 30 fps en ambas versiones. El número de intervalos que se desviaron más de 1 ms respecto a los 33,3 ms previstos bajó de 133 a 1. Las pruebas automáticas de `b307cdc` cubren el redondeo en pantallas de 60, 90 y 120 Hz, una pausa aislada de 320 ms y varios intentos de recuperar un perfil.

**Pantallas que el límite no divide.** A 144 Hz un límite de 60 fps alternaba esperas de dos y tres refrescos, y a 90 Hz de uno y dos. El limitador mide ahora la frecuencia de la pantalla con 32 intervalos de `requestAnimationFrame`: toma la mediana de los que duran un solo refresco, cuenta con ella los refrescos de cada intervalo y descarta las esperas de 40 ms o más. Donde el límite no divide esa frecuencia dibuja cada N refrescos, con la cadencia más alta que no pase del límite en más de un 5 %: 48 fps a 144 Hz, 55 a 165 y 45 a 90, y en Ahorro 28,8 y 27,5 fps a 144 y 165 Hz. La calidad automática recibe ese ritmo efectivo. Si la cadencia regular quedara por debajo de 0,7 veces el límite, como a 75 Hz, y en las pantallas de 60, 120 o 240 Hz se mantiene el reparto anterior. Con un reloj simulado de 20 segundos y una fluctuación de ±0,3 ms, todos los dibujos quedaron separados por el mismo número de refrescos a 90, 144 y 165 Hz, y un refresco perdido retrasó solo ese dibujo. Está por comprobar en una pantalla real de 90, 144 o 165 Hz.

#### De la cabina a la playa por software

Tres partidas por versión, en un solo núcleo y en una ventana de 640 × 360. Se abrió `?real&offline&cpu&ligero&lugar=36&vista=Cien`. A los tres segundos se usó la visita del juego para situarse en Carrefour, en la vista Conductor del lugar 30. Se alternaron las flechas de dirección con el coche parado. Tras 13 s se volvió a la pista del Anexo durante 13 s y después a la pasarela del Zapillo (`lugar=4&vista=Arena`) durante 24 s. A pie se alternaron **A** y **D**, unos 244 ms cada 840 ms. Se mantuvo la primera persona al salir del coche. Los desplazamientos y los instantes de pulsación varían algo entre partidas. En este recorrido no se añadieron esperas artificiales.

Cada celda recoge la mediana de tres partidas. Los fps salen de los intervalos entre dibujos terminados. El recorrido completo incluye los dos cambios de lugar. Los percentiles y el máximo se expresan en milisegundos.

| Tramo | fps | p95 | p99 | Máximo | Intervalos de más de 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Cabina, 13 s | 19,6 → 24,9 | 71,5 → 57,5 | 91,8 → 79,0 | 114,6 → 101,6 | 111 → 54 |
| Últimos 6,5 s de cabina | 19,9 → 29,0 | 58,2 → 42,0 | 97,9 → 52,6 | 114,6 → 81,5 | 50 → 2 |
| Pista del Anexo, 13 s | 26,8 → 29,8 | 40,5 → 37,2 | 58,2 → 49,5 | 100,9 → 78,3 | 6 → 3 |
| Pasarela del Zapillo, 24 s | 29,8 → 29,9 | 43,4 → 38,9 | 57,7 → 49,3 | 74,6 → 66,8 | 17 → 6 |
| Recorrido completo, unos 50 s | 26,3 → 28,6 | 54,0 → 48,7 | 73,2 → 62,6 | 123,4 → 101,6 | 135 → 64 |

En `c9c9f99` se mantuvo Equilibrado a 640 × 360 incluso en la cabina. En `cc63f41` la escena pasó a Fluido a 477 × 268 entre 5,3 y 5,5 s después de entrar en la cabina. Siguió así en el Anexo y recuperó Equilibrado entre 13,8 y 14,0 s después de llegar a la playa. La mediana de tiempo desde la pulsación hasta el final del primer dibujo que usó esa entrada bajó de 34,2 a 30,6 ms en el recorrido completo. En la playa, el p95 de esa respuesta subió de 34,8 a 39,9 ms. La muestra por partida es pequeña, unas 30 pulsaciones en la playa. Quedan pausas largas y la cabina todavía no alcanza los 30 fps.

**Coste del cambio.** Con `d07168f` ya se recuperaba la calidad, pero el primer cambio a Fluido provocaba una pausa. En una pasada con el registro de V8, cambiar los búferes llevó 0,9 ms y el dibujo siguiente 99,3 ms. El navegador volvía a optimizar el dibujo de triángulos. En `cc63f41` se inicializan las dimensiones y los búferes antes de la primera imagen para que puedan cambiar sin esa pausa. El intervalo de la bajada a Fluido pasó de 102,6 a 37,8 ms de mediana. En sentido contrario, la vuelta a Equilibrado tardó 37,1, 50,0 y 58,6 ms. La prueba de renderizado alterna dos perfiles y comprueba que vuelven el objeto lejano, los píxeles y la profundidad originales.

**Límite predeterminado.** En otra pasada se dejó Fotogramas en Automático. En la playa, el perfil Fluido alcanzó 59,3 fps y el trabajo de simulación y dibujo ocupó 10,3 ms de media. Al apuntar a 60 fps se reservan más de 9 ms de los 16,7 ms disponibles para volver a Equilibrado, así que mantuvo Fluido. Al repetir el recorrido con Equilibrado fijo, el mismo tramo dio 58,7 fps y 12,8 ms de trabajo. Se conserva el margen por prudencia. Con Ahorro hay 33,3 ms por imagen y en esa playa sí recuperó Equilibrado en las tres pasadas.

**Control con Fluido fijo.** Al repetir los [900 pasos del Anexo](#dibujo-por-software-en-la-pista-del-anexo) coincidieron las 900 posiciones, las cámaras y las seis capturas de `0296c77`. Solo en los pasos 106 y 129 varió el número de triángulos mientras se preparaba la ciudad. La cola de trabajo se vació. En esta pasada se tardó una media de 31,20 ms por paso frente a 31,76 ms antes. El máximo subió de 66,7 a 68,4 ms. Este recorrido usa pasos fijos de 1/30 s y deja fuera el limitador y los cambios de calidad.

#### Recuperación con WebGL

Se usó la gráfica Intel integrada. Para medir las decisiones de Automático sin sobrecargar el equipo, una copia de prueba retrasó la solicitud del siguiente fotograma. Primero se añadió una espera aislada de 910 ms y luego varias de 83 ms, que dieron unos 11 fps. Las esperas se retiraron durante la recuperación. Estas pruebas permiten observar cómo reacciona el juego a una caída de cadencia. La carga térmica de un teléfono real sigue pendiente.

- **Paseo Marítimo** (`lugar=4&vista=Carril`). Con pantalla táctil emulada, el parón aislado dejó la imagen a 1357 × 627. En una pasada con el límite predeterminado de hasta 60 fps, el tramo lento hizo que bajara a 1153 × 533 y recuperó 1357 × 627 a los 13,6 s de retirar la espera. En los 22 s de recuperación hubo 59,4 fps de media y ningún intervalo de más de 50 ms.
- **Ajustes manuales y reposo.** Tras la bajada a 1153 × 533, el juego mantuvo ese tamaño durante 16 s sin tocar los controles. Ahorro pasó de 30 a 15 fps a los seis segundos. Al seleccionar a mano Fluido y Equilibrado se mantuvieron respectivamente 1357 × 627 y 1624 × 750 incluso durante las esperas añadidas. Al volver a Automático se recuperó la resolución de partida.
- **Perfiles de PC.** En una ventana de 960 × 540 se indicaron ocho procesadores lógicos al navegador para partir de Alto sin levantar los límites de recursos. En una pasada que alcanzó Fluido se recuperó primero Equilibrado y luego Alto. En otra, con el barrio ya construido y siete segundos de caída simulada, bajó a Equilibrado a los 4,1 s. Evitó una segunda bajada cuando la escena ya iba bien y volvió a Alto en 13,3 s.

#### Rótulos, caras y palanca táctil en Manuel Azaña

Se abrió `?real&offline&webgl&ligero&lugar=43&vista=Escaparates` con pantalla táctil emulada de 812 × 375, densidad doble y Ahorro. Tres partidas de unos 163 s por versión, invirtiendo el orden en la segunda pareja. Tras el parón aislado se mantuvieron las esperas añadidas durante 14,2 s y se dejaron 50 s para recuperar detalle. Se alternaron toques emulados a ambos lados de la palanca. Se repitió la visita con el personaje de cara a la cámara para comparar el mismo encuadre. Después de 14 s sin tocar la pantalla se volvió a mover la palanca durante 68 s.

En las dos versiones se llegó a 833 × 385. En `c9c9f99` se mantuvo ese tamaño hasta el final. En `cc63f41` se recuperaron sucesivamente 980 × 453, 1153 × 533 y 1357 × 627. En las tres partidas se recuperó la resolución de partida entre los 37,7 y los 37,9 s del tramo de 50 s, sin volver a reducirla. Se distinguen mejor el contorno de las letras de **Cafetería Hazaña** y los ojos del personaje. La postura varía ligeramente entre fotos. Para el rótulo fijo se midió la diferencia absoluta media por canal de color respecto a la primera imagen de cada partida. En el rectángulo de 205 × 98 píxeles desde (692, 245) de la captura de 1624 × 750, la mediana de esa diferencia fue de 8,49 sobre 255 con la versión anterior y de 0,08 con la nueva.

Medianas de las tres partidas por versión. En estos dos tramos ya se habían retirado las esperas artificiales. En los 68 s finales no hubo cambios de resolución.

| Tramo | fps | p95 (ms) | p99 (ms) | Máximo (ms) | Intervalos de más de 50 ms | p95 del toque (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Recuperación, 50 s | 29,99 → 29,99 | 38,1 → 37,3 | 48,6 → 38,7 | 56,2 → 50,4 | 14 → 1 | 35,4 → 34,3 |
| Tras el reposo, 68 s | 29,96 → 29,95 | 36,7 → 37,6 | 49,9 → 39,3 | 130,5 → 116,6 | 18 → 4 | 33,1 → 35,0 |

**Respuesta de la palanca.** Al reunir los toques de los dos tramos de las seis partidas se obtuvieron 430 muestras antes y 425 después. La mediana subió de 23,2 a 25,5 ms, el p95 se mantuvo en 35,0 ms y el p99 bajó de 37,7 a 37,0 ms. Ninguna muestra superó los 50 ms. En los dibujos que usaron el toque, la mediana del tiempo que ocuparon la simulación y el envío del dibujo fue de 4,1 ms en ambas versiones. El momento del toque dentro del intervalo entre imágenes influye en la espera. Falta contrastar la respuesta en una pantalla física.

**Pausa en torno a los dos minutos.** En la primera pareja, el intervalo máximo de esos 68 s pasó de 78 a 116,2 ms. En la segunda se activó el registro de memoria de V8. Se observaron máximos de 130,5 y 132,0 ms y una compactación de memoria de 116,1 y 114,7 ms, respectivamente, alrededor del mismo instante. Las llamadas al juego llegaron con 117,1 y 104,0 ms de retraso respecto al reloj de la pantalla. La simulación y el envío del dibujo ocuparon 3,6 y 8,2 ms. Llevaba más de 40 s sin cambiar la resolución. Queda por investigar cómo reducir estas pausas en partidas largas.

#### Comprobación con los recorridos hasta el Preventorio

En `2ea79da` se incorporaron los nueve cambios de la ciudad publicados entre `a4b25de` y `67a462f`. Se repitieron las dos partidas de 30 s del [Paseo Marítimo](#santa-rita-la-plaza-del-zapillo-y-el-patio-de-altamira) y del [Anexo](#dibujo-por-software-en-la-pista-del-anexo) en la copia de diagnóstico sin conexión. Una pasada por escena, sin retrasos añadidos.

| Escena | Perfil y resolución | fps | p95 (ms) | p99 (ms) | Máximo (ms) | Intervalos de más de 50 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Paseo Marítimo, WebGL 2 y tacto emulado | Automático, Fluido a 1357 × 627 | 30,0 | 37,4 | 39,3 | 48,1 | 0 de 900 |
| Anexo, software y un solo núcleo | Fluido fijo a 477 × 268 | 28,8 | 41,3 | 54,5 | 72,5 | 12 de 863 |

**Cabina, Anexo y playa con la ciudad actualizada.** En otra pareja se dejaron los nueve cambios de la ciudad en las dos versiones. Para la referencia se usaron `main.js`, `ritmo.js` y `software.js` de `c9c9f99`. Se repitió [el trayecto completo](#de-la-cabina-a-la-playa-por-software) con Automático y Ahorro en un solo núcleo. El promedio pasó de 26,4 a 28,6 fps, el p95 de 53,9 a 49,6 ms y el p99 de 71,6 a 62,8 ms. Los intervalos de más de 50 ms bajaron de 140 a 63. En la cabina pasó a Fluido a los 5,4 s y al llegar a la playa recuperó Equilibrado en 14,0 s. La respuesta a las teclas pasó de 34,5 a 30,9 ms de mediana y de 62,0 a 49,6 ms en el p95. Es una comprobación adicional de una pasada por versión, separada de las tres parejas anteriores.

En el HTML normal se abrió el garaje con WebGL 2 y el plano aproximado por software. Se comprobó la puerta del coche, la vista interior, la selección de otro modelo y los faros en el garaje. En ambos motores funcionaron el cambio de cámara, la foto, el mapa y la pausa, sin peticiones externas ni errores de la página.

En una partida aparte se interrumpió y se reinició la medición. Al simular una caída de cadencia de 5,7 s en Manuel Azaña, el informe mostró dos cambios, 1357 × 627 al inicio y al final y un mínimo de 1153 × 533. El medidor se incluye solo en `Almeria-fluidez.html`. Se comprobaron los 84 archivos de la web con las sumas de `dist/SHA256SUMS`.

**Pruebas de `2ea79da`.** Con Node.js 22.23.2, `npm test` superó las 1.880 pruebas sin omisiones, incluidas las que usan el mapa comprimido. Se ejecutó con prioridad baja, un límite del 80 % de un núcleo y sin intercambio.

### Tráfico y coches aparcados · 28 de diciembre de 2026

#### Primeros coches en el centro

La muestra 132 de la L1, junto a X = 508,65 y Z = 623,17, acerca la cámara a un coche rojo del modelo 4, aparcado en X = 498,90 y Z = 625,12. En Fluido, a menos de 15,2 m se sustituye el coche sencillo por el modelo completo. La primera vez se preparaban de golpe los paneles, la cabina, los paragolpes, el conductor, las ruedas y las versiones con y sin luces. El segundo paso ya aprovechaba las mismas mallas.

**Comprobación en Node.** Se tomó el trayecto de `npm run fluidez` desde la Alcazaba y se repitió el tramo del centro sin reiniciar la ciudad. Se cronometró aparte la preparación del coche de la muestra 132, sin dibujar, en una pasada por versión y condición. En la referencia sin tráfico, los paneles costaron 6,89 ms, la cabina 1,27, los paragolpes 1,52, las ruedas 0,64 y la matrícula 0,048. Con tráfico ya se habían construido otros dos modelos y los paneles solo costaron 1,48 ms. La matrícula tardó 0,049 ms.

| Muestra 132 | Primer paso (ms) | Segunda vuelta (ms) | Matrículas distintas al terminar |
| --- | ---: | ---: | ---: |
| Sin tráfico | 13,059 → 6,699 | 0,017 → 0,030 | 32 → 32 |
| Con tráfico | 5,055 → 1,379 | 0,015 → 0,015 | 35 → 35 |

En `9256666` se puede adelantar la carrocería durante los últimos ocho metros antes del cambio de detalle. Se avanza una sola parte por fotograma si queda tiempo al terminar la ciudad. Los coches aparcados y los que circulan comparten un único modelo en preparación. Tienen prioridad los que se acercan más al umbral. No se envían piezas provisionales a la gráfica. Si hace falta el coche antes, se termina en ese mismo dibujo. Se mantienen los umbrales, las matrículas, las luces, los reflejos y las posiciones de las ruedas.

En el primer ensayo por software algunos dibujos superaron 60 ms al coincidir la preparación de la vista con trabajo de optimización de Chromium en el mismo núcleo. Se separó el tramo final del dibujo de la ciudad y se estabilizó la lectura de la pintura, los intermitentes y los semáforos en `63838c7`. Las pruebas de tiempos se repitieron sin la traza del navegador.

**Comparación en Chromium.** Referencia `701d879` y cambios hasta `9256666`, mapa incluido, 17 h, Fluido con tráfico y cámara exterior a cinco metros del coche. Los primeros 260 m desde la parada 273 se recorrieron dos veces, a medio metro por muestra. Se conservaron las mallas entre vueltas y se reinició el tráfico al volver al punto de partida. En total fueron 1.040 dibujos y nueve modelos nuevos, dos en circulación y siete aparcados.

Los tiempos abarcan el paso del tráfico, la preparación de la ciudad, la colocación de personajes y vehículos y la llamada al motor de dibujo. En WebGL la GPU puede seguir trabajando al volver de la llamada. Cada diez dibujos se dejó descansar el equipo, fuera del cronómetro. Son costes de trabajo en ms, no intervalos reales de una partida.

| Motor | Mediana del primer coche de cada modelo | Modelo 4 en la muestra 132 | Media de la escena | p95 | p99 | Máximo | Más de 33,3 ms | Más de 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Software, 477 × 268 | 5,4 → 2,9 | 5,3 → 2,5 | 33,05 → 32,79 | 43,6 → 41,8 | 50,6 → 50,0 | 79,2 → 65,1 | 398 → 403 | 15 → 10 |
| WebGL 2, 960 × 540 | 5,9 → 2,5 | 5,0 → 2,5 | 2,09 → 1,97 | 5,8 → 5,2 | 9,4 → 8,4 | 46,0 → 53,0 | 2 → 1 | 0 → 1 |

Cada cifra es la mediana de tres pasadas por versión, alternando el orden. Se usó un núcleo por software y la gráfica integrada Intel en WebGL. El coste del primer modelo mide el trabajo que falta cuando se ve de cerca. El tiempo adelantado se incluye en la media de la escena. El beneficio se concentra en el primer encuentro. Por software se superaron los 33,3 ms en cinco imágenes más de cada 1.040. En WebGL empeoró la mediana de los máximos. Al sumar las tres pasadas hubo dos dibujos de más de 50 ms en cada versión. En los dos casos de la nueva versión no se estaba adelantando ni estrenando ninguna carrocería.

**Imagen.** Con un presupuesto de 3 ms para la ciudad coincidieron las 66 parejas de capturas por software y 65 de 66 en WebGL. En la imagen 180 de una pasada cambiaron 152 píxeles del fondo con una tarea pendiente. Al dar tiempo a terminar la vista, coincidieron las 11 capturas de la vuelta de control en WebGL y los recuentos de objetos y triángulos en las 520 posiciones.

#### Manuel Azaña y Montserrat

Se usó el HTML de diagnóstico de `bf9e7c3` sin conexión, con el [procedimiento de los dos cruces](#cómo-aislar-el-coste-del-tráfico). Una partida de 30 s por fila. El paso por Montserrat tenía poco tráfico a la vista. En Manuel Azaña se veían más peatones y una fila de coches muy cerca de la cámara. Se repitió cada vista con las calles vacías de tráfico, con los mismos edificios y vehículos aparcados.

| Vista | Tráfico y peatones | fps | p95 del intervalo (ms) | Más de 50 ms | Simulación (ms) | Animación (ms) | Ciudad (ms) | Dibujo o envío (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Montserrat, software | No | 55,8 | 18,7 | 0 | 0 | 0 | 0,28 | 14,94 |
| Montserrat, software | Sí | 53,0 | 21,3 | 0 | 0,39 | 0,11 | 0,28 | 15,39 |
| Manuel Azaña, software | No | 25,5 | 40,9 | 9 | 0 | 0 | 0,29 | 35,91 |
| Manuel Azaña, software | Sí | 22,7 | 50,6 | 41 | 0,59 | 0,32 | 0,29 | 39,57 |
| Montserrat, WebGL 2 | No | 60,0 | 18,5 | 0 | 0 | 0 | 0,47 | 0,40 |
| Montserrat, WebGL 2 | Sí | 59,9 | 19,3 | 0 | 0,67 | 0,17 | 0,48 | 0,46 |
| Manuel Azaña, WebGL 2 | No | 59,7 | 19,3 | 0 | 0 | 0 | 0,72 | 0,96 |
| Manuel Azaña, WebGL 2 | Sí | 59,4 | 23,2 | 0 | 1,27 | 0,54 | 0,58 | 0,96 |

Las cuatro últimas columnas son medias por fotograma. Por software se dibujó a 477 × 268 en un núcleo. Con WebGL 2 se usó la gráfica integrada a 960 × 540. En Manuel Azaña, incluso al quitar el tráfico, el dibujo por software superaba por sí solo los 33,3 ms. Antes de reducir la frecuencia de animación se decidió comprobar qué se estaba dibujando detrás de otros objetos.

#### Objetos tapados por software

En `1d7afc1` se aprovecha el búfer de profundidad también para las mallas con una posición y un giro propios. Antes de transformar los vértices de un grupo pequeño se comprueba si otra superficie opaca ya cubre incluso su punto más cercano en todo el rectángulo que podría ocupar. Si asoma un solo píxel, la cámara está demasiado cerca o la transformación amplía la pieza, se conserva el cálculo normal. Cada espejo hace la comprobación desde su punto de vista. La simulación y las poses se actualizan con la misma frecuencia.

**Controles de imagen.** En el recorrido del centro con la vista completa coincidieron las sumas de comprobación del color en las 520 posiciones y las 11 capturas. En cabina se compararon otras 240 vistas a tres horas del día, con faros, intermitentes, frenos, retrovisores y 73 imágenes de la cámara de marcha atrás. Coincidieron el color y la profundidad de la vista principal, los búferes de los espejos y la cámara trasera y las 13 capturas.

**Partidas en la calle de Manuel Azaña.** Se repitieron los 30 s del HTML portátil con los mismos ajustes. La tabla compara `bf9e7c3` y `1d7afc1`. Es una pareja por condición. Las diferencias entre pasadas dependen también del navegador y de la carga del equipo.

| Software, 477 × 268 | fps | Dibujo medio (ms) | p95 del intervalo (ms) | p99 (ms) | Máximo (ms) | Más de 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Con tráfico | 22,7 → 26,9 | 39,57 → 33,03 | 50,6 → 44,0 | 62,5 → 54,8 | 88,4 → 70,0 | 41 → 15 |
| Sin tráfico | 25,5 → 30,0 | 35,91 → 30,12 | 40,9 → 35,4 | 51,7 → 43,0 | 77,5 → 67,6 | 9 → 4 |

Con tráfico, el dibujo todavía consume casi todo el presupuesto de 33,3 ms. El coste medio de simular los vehículos y peatones fue de 0,57 ms y el de preparar las poses fue de 0,28 ms. Se conserva la animación a cada fotograma.

#### Dos vueltas por el centro con ambos cambios

Se repitió [el trayecto desde la parada 273](#primeros-coches-en-el-centro) por software, a 477 × 268 y con tráfico. Esta vez se comparó la misma referencia `701d879` con `1d7afc1`, que suma la preparación por partes y el descarte de piezas ocultas. La tabla da la mediana de tres pasadas de 1.040 dibujos por versión. Las tres pasadas finales se hicieron después de las de referencia. Los tiempos se refieren al trabajo del juego, sin la espera del limitador.

| Versión | Primer uso de cada modelo (ms) | Modelo 4 en la muestra 132 (ms) | Media de la escena (ms) | p95 (ms) | p99 (ms) | Máximo (ms) | Más de 33,3 ms | Más de 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Referencia | 5,4 | 5,3 | 33,05 | 43,6 | 50,6 | 79,2 | 398 | 15 |
| Ambos cambios | 2,2 | 2,1 | 30,14 | 39,8 | 47,2 | 58,3 | 234 | 4 |

El dibujo bajó de 31,37 a 28,50 ms de media. El tiempo adelantado para los coches supuso 0,05 ms por fotograma, ya incluido en la preparación de la ciudad. Aún hay tirones puntuales. La pasada más lenta de las tres finales tuvo un máximo de 89,3 ms, frente a 81,5 en la peor de las referencias. Las 66 parejas de capturas coincidieron byte por byte.

#### Autobuses, taxis y peatones

En `98c7ee6`, con el mirador del CIP ya integrado, se probaron tres salidas al volante, con y sin tráfico, a 15, 30 y 60 pasos por segundo. En cada caso se pasó de la cabina a la vista exterior. Los 18 recorridos terminaron bien.

- **Taxi en la Intermodal.** Salir de la fila, frenar junto al acceso de la estación y dejar que baje el cliente. Según el paso, se recorrieron entre 16,00 y 16,46 m. Con el mismo paso se obtuvo la misma distancia con y sin tráfico.
- **L3 y L11 desde Parque Carrefour.** Conducir desde la parada 56 hasta la 57, abrir las puertas y atender la parada. En el autobús sencillo y en el articulado se recorrieron 174,69 m en 21,6 s, incluida la parada.

Se revisaron las listas de dibujo de **10.806 fotogramas simulados** en Fluido, la mitad con tráfico. En los 5.403 con tráfico hubo 15.120 apariciones de coches y 11.069 de peatones. En las 885 apariciones a menos de 24 m, los coches llevaban la carrocería detallada y las ruedas. Hubo 33 fotogramas con varios coches cercanos a la vez. Un mismo vehículo puede figurar muchas veces. Se verificó qué recibía el motor de dibujo, sin cronometrar el navegador.

La prueba de `01d00d0` reproduce un cruce simultáneo con `node --test tests/flota.test.mjs`. En un solo paso de 1/30 s, dos coches entran en la distancia de detalle y un peatón cruza el límite de 84 m. Aunque solo se haya adelantado una pieza, las dos carrocerías y las cuatro ruedas de cada coche deben aparecer en ese dibujo junto con el peatón.

Con `npm run conduccion` se comprobó el paso de los autobuses y sus remolques por los 582 tramos del mapa sin otros vehículos en circulación. Se cubrieron 248,50 km sin incidencias.

Con `npm run conduccion -- --trafico` se atendieron **87 paradas** en las siete salidas del mapa. La primera ejecución terminó por una señal externa tras completar las cinco primeras salidas, con 52 paradas atendidas. Las dos restantes se probaron por separado con `--linea 11 --parada 144` y `--linea 19 --parada 482`. Desde Universidad se atendieron 26 paradas de la L11 y desde Universidad Norte otras 9 de la L19.

Como pasajero se completaron **660 de 660 viajes** con `npm run trayectos -- --detalle` en `01d00d0`. Se pidió parada en 582 tramos de autobús y se viajó en taxi desde la Intermodal a los otros 78 destinos. Se verificaron la llegada, la distancia a la acera y la salida sin colisiones. Subir de pasajero requiere tener el tráfico activado. La prueba se ejecutó al 75 % de un núcleo, con un pico de 779 MiB.

#### Partidas sin conexión tras integrar el mirador del CIP

Se abrió la copia de `npm run medir` de `98c7ee6` directamente desde el disco, con la cartografía incluida, Ahorro y tráfico. En cada partida se interrumpió la primera medición con la pausa y se volvió a empezar. Se repitieron los movimientos y cambios de vista durante 30 s. Una pasada por escena.

| Escena | Motor y resolución de dibujo | fps | p95 (ms) | p99 (ms) | Máximo (ms) | Más de 50 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Patinete en el Paseo Marítimo, 17:10 | WebGL 2, Automático en Fluido, 1.357 × 627 | 30,0 | 37,3 | 38,9 | 48,5 | 0 de 900 |
| Pista del Anexo, 18:30 | Software, Fluido fijo, 477 × 268 | 28,9 | 41,2 | 48,8 | 61,0 | 8 de 867 |

En el Paseo Marítimo se emuló una pantalla táctil de 812 × 375 con densidad 2 y se usó la gráfica Intel del PC. Se probó el botón táctil de cámara. Para repetir los movimientos se usó el teclado en los dos recorridos. En el Anexo se limitó el navegador a un núcleo.

En la copia normal se probaron los prismáticos del mirador a 2×, 4× y 8× con ambos motores. Se abrió la puerta del coche, se pasó a la vista interior del garaje, se cambió de modelo y se encendieron los faros en WebGL. También se abrió el plano aproximado por software. En las cuatro pruebas funcionaron el cambio de vista, la foto, el mapa y la pausa, sin peticiones externas.

En una pasada adicional [de la cabina a la playa por software](#de-la-cabina-a-la-playa-por-software) se comprobó el ajuste automático con los cambios de tráfico. Pasó de Equilibrado a Fluido tras 5,51 s en la cabina y recuperó Equilibrado tras 12,11 s en la playa. En unos 50 s se midieron 28,6 fps, un p95 de 48,5 ms y 64 intervalos de más de 50 ms. El máximo fue de 92,4 ms. La cabina se quedó en 24,6 fps contando el tiempo inicial en Equilibrado.

En `98c7ee6`, `npm test` superó las 1.896 pruebas, sin omisiones. También se verificaron los 84 archivos del manifiesto de `dist/`. El medidor y el desglose de tiempos solo estaban en `Almeria-fluidez.html`.

#### Comprobación con Baraka y el tren turístico

En `a032692` se incorporó la versión publicada `461480d`, con el patio de Baraka y el ajuste de cámara junto al tren. Se repitieron los [18 recorridos al volante](#autobuses-taxis-y-peatones). Coincidieron con `98c7ee6` los tiempos simulados, las distancias y los recuentos de coches y peatones que se enviaron a dibujar.

Se abrió el HTML normal sin conexión con `?real&offline&plan=TeMoruno`. En WebGL 2 y por software se vieron el chorro y el nivel del té en primer plano, se cerró el grifo en la cenefa y se cambió de vaso. Se probaron también la cámara, la foto, el mapa y la pausa. El primer plano usa una cámara interior. Solo la vista de cabina al volante necesita los retrovisores.

Se regeneraron `Almeria.html`, `Almeria-fluidez.html` y la web local. Se verificaron los 84 archivos del manifiesto y la ausencia del medidor en las copias normales. Con Node.js 22.23.2, `npm test` superó **1.906 pruebas sin fallos ni omisiones**. Se ejecutó con prioridad baja, un límite del 75 % de un núcleo y sin memoria de intercambio.

Se repitieron las dos [partidas de 30 s](#partidas-sin-conexión-tras-integrar-el-mirador-del-cip) con los mismos ajustes. La media se mantuvo en ambos recorridos. Los intervalos que superaron 50 ms pasaron de 0 a 1 en el Paseo Marítimo y de 8 a 10 en el Anexo. Se trata de una medición por escena. Queda por medir el rendimiento sostenido, la temperatura y el consumo de batería en un teléfono de gama media.

| Escena | fps | p95 (ms) | p99 (ms) | Máximo (ms) | Intervalos de más de 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Paseo Marítimo, WebGL 2 y tacto emulado | 30,0 | 37,3 | 40,1 | 50,3 | 1 de 900 |
| Anexo, software en un núcleo | 28,9 | 40,9 | 51,9 | 67,6 | 10 de 867 |

### Crónica del Zapillo · 28 de diciembre de 2026

La rama parte de `9f1a00f`, que integra la ronda de rendimiento. Se publicó junto a `7948cd2` en la rama web, tras 1940 pruebas superadas y ninguna omitida. Se comprobaron los 85 archivos de la rama web frente a la compilación local. El sitio público sirvió el HTML y los dos scripts con las mismas huellas SHA-256. Después se incorporó el paseo de Vilches a `master`.

#### Qué queda guardado

- `src/cronica.js` coordina playa, retrato, embarque y navegación. El acceso desde Villa Pepita rodea al vecino y el banco de la plaza. Se probaron 64 posiciones de salida. El plan se puede interrumpir y permite alternar con la misión diaria.
- La clave `almeria.cronica.v1` guarda el tramo en tierra, si está activo, la mejor travesía, el titular opcional y una revisión para detectar cambios desde otra pestaña. Repetir el recorrido permite mejorar la marca. Se mantiene el titular elegido.
- Los lugares y retratos mantienen sus claves anteriores. En el HTML portátil, `src/guardado.js` conserva también una copia en la pestaña para las recargas. Si el navegador bloquea el almacenamiento persistente, se avisa de que el progreso puede perderse al cerrar.
- Durante un viaje, el GPS respeta el destino del pasajero. Al bajar se recupera el plan. Si se cierra la partida dentro de un taxi, la vuelta a pie conserva el destino pedido y **Ruta GPS** permite retomar la crónica.

#### Comprobaciones al cerrar la ronda

Se superaron 37 pruebas de guardado, álbum, agenda y mando, sin omisiones, y 17 pruebas de recorrido con la ciudad construida, ocho en el plano aproximado y nueve en el real. La ruta completa se probó a 15, 30 y 60 FPS en los dos mapas. La travesía con piloto duró unos 115,66 s y la diferencia entre tasas fue inferior a una centésima. Se probaron también coche, patinete, tren turístico, autobús y taxi.

En Chromium sin conexión se comprobó la invitación con mando simulado, la ficha con teclado y la llegada al Auditorio con tacto emulado. Tras elegir el primer titular y recargar, el álbum conservó una sola recompensa y la marca. Se revisó el panel desde 320 × 568 hasta 1024 × 616. La compilación local verificó los 84 archivos del manifiesto. El mapa y las texturas se mantienen intactos. La batería completa de la rama nueva queda para la siguiente sesión.

#### Fluidez con el plan activo

Se comparó `9f1a00f` con la rama de jugabilidad en Chromium sin conexión, con un Intel Core 7 240H y gráfica integrada. Una partida cada vez, a baja prioridad, con un máximo de 1700 MiB sin intercambio y un presupuesto de CPU equivalente a 1,2 núcleos. Se usaron **Fluido**, **Ahorro**, tráfico, cámara tranquila y las 17 h del juego. En ambas versiones se partió a pie junto al retrato de Carmen de Burgos, mirando atrás con **Q**. Tras cinco segundos se empezaron a medir los intervalos entre imágenes. En la rama nueva estaba activo el segundo tramo.

Dos pasadas de 30 s por versión en WebGL 2 con tacto emulado, y dos de 30 s y dos de 60 s por versión en software, alternando el orden. La tabla reúne las muestras de cada combinación. Los tamaños corresponden a la resolución de dibujo.

| Motor y mapa | Versión | FPS | p50 (ms) | p95 (ms) | p99 (ms) | Máximo (ms) | Más de 50 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| WebGL 2, real, 812 × 375 | Base | 29,99 | 33,3 | 35,5 | 37,4 | 50,9 | 1 de 1800 |
| WebGL 2, real, 812 × 375 | Crónica | 29,99 | 33,3 | 35,7 | 37,5 | 54,7 | 1 de 1800 |
| Software, aproximado, 477 × 268 | Base | 29,99 | 32,1 | 46,6 | 47,6 | 74,6 | 4 de 5401 |
| Software, aproximado, 477 × 268 | Crónica | 29,98 | 32,0 | 46,1 | 46,9 | 77,3 | 9 de 5399 |

En software bajaron los percentiles, pero aumentaron los intervalos de más de 50 ms. En las pasadas de un minuto hubo una pausa cerca del segundo dos de la muestra en ambas versiones. Falta aislar la causa. Esta escena fija sirve para comparar el coste del objetivo visible. Queda por comprobar el comportamiento en movimiento en dispositivos físicos.

### Reanudación y cambio de plano · 29 de diciembre de 2026

Se incorporaron Vilches y la calle Jaén en `44a8963`. En `ca9510f`, al continuar la crónica, el GPS consulta directamente el retrato y la faluca. Abrir **Qué hacer** sigue ofreciendo el catálogo entero. Se comparó cada retrato y cada travesía de los dos planos con la ficha que aparece en el mapa.

Medición de `Cronica.preparar()` en Node.js 22.23.2, con la ciudad ya construida, sin incluir el cálculo de la ruta del GPS. Se compara `44a8963` con `42d0244`, que también incorpora los accesos del cambio de plano. En cada mapa se midieron una primera llamada y la mediana de otras 13 con instancias nuevas. La memoria es una estimación por recorrido a partir de seis instancias conservadas, con recogida de memoria antes y después.

| Plano | Fichas del catálogo | Primera llamada (ms) | Mediana posterior (ms) | Memoria retenida (KiB) |
| --- | ---: | ---: | ---: | ---: |
| Callejero incluido | 341 | 111,78 → 0,51 | 8,74 → 0,07 | 280 → 6 |
| Aproximado | 270 | 15,23 → 0,48 | 8,24 → 0,06 | 221 → 3 |

#### Pausas junto al retrato

Se repitió la escena fija por software con `ca9510f` en la misma partida, con las sugerencias diarias desactivadas. Chromium sin conexión, un único núcleo fijo del mismo PC, plano aproximado, tráfico, 17 h, cámara tranquila, **Fluido** y **Ahorro**. Imagen de 477 × 268 en una ventana de 896 × 504. Cada pasada duró 40 s tras otros cinco de preparación.

| Crónica | FPS | p50 (ms) | p95 (ms) | p99 (ms) | Máximo (ms) | Más de 50 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Inactiva | 29,99 | 33,3 | 35,2 | 42,8 | 52,0 | 2 de 1199 |
| Activa | 29,99 | 33,3 | 35,3 | 42,9 | 51,0 | 2 de 1199 |

El p95 del dibujo fue de 19,3 y 19,4 ms respectivamente. El de preparación de la ciudad fue de 0,3 ms en ambas pasadas y el de simulación del tráfico de 0,4 y 0,5 ms. La actualización de la crónica llegó a 0,3 ms como máximo. En otras pasadas de diagnóstico hubo picos de dibujo también sin tráfico. Una pausa coincidió con la recogida de memoria del navegador. La muestra no permite atribuir todas las pausas a una sola causa.

#### Llegar al muelle al cambiar de plano

El retrato está junto a una bocacalle distinta en cada plano. En `42d0244`, al activar el callejero junto al retrato, la ruta cruza por la abertura del murete. En sentido contrario evita el coche de la bocacalle. El GPS usa esos accesos si el personaje no puede incorporarse directamente a la acera habitual.

Para repetir la prueba, abrir el plano aproximado, leer a Carmen de Burgos, pulsar **Al muelle** y después **Calles reales listas · Activar**. Volver mediante **Pausa → Cartografía → Usar plano aproximado**. Comprobar que sigue el tramo 3 de 4 y que al recargar se conserva el retrato. En [las pruebas de recorrido](../tests/cronica.mjs) se camina desde la posición del otro plano antes y después de leer la ficha. También se ensayaron 324 salidas desde el acceso y sus alrededores. Se llegó en todos los casos, 28 de ellos tras recolocar al personaje al recuperar la partida.

#### Elegir el titular más tarde

En `42d0244` se completó el viaje en la copia portátil sin conexión, con el callejero incluido, WebGL 2 y tacto emulado. Al desembarcar se pulsó **Seguir**, se recargó el juego y se abrió **Pausa → Crónica del Zapillo**. El titular seguía pendiente. Se eligió **Ocho pasos entre boyas hasta el Auditorio**. Al volver a cargar se mantuvieron un solo recorte, la marca de 1:55,65 y la misma revisión de la partida. Se comprobaron las vistas de 760 × 360, 684 × 336 y 342 × 680.

#### Del Zapillo a la faluca en movimiento

Con el mercado de Regiones incorporado en `fff4d0a`, se recorrieron los dos tramos a pie en Chromium sin conexión. Se usaron el callejero incluido, **Fluido**, límite de 30 fps, las 17 h, cámara tranquila y tráfico. El personaje corrió siguiendo los puntos del GPS y caminó en los últimos metros de cada giro. La prueba automatizó la orientación y la palanca en una copia de diagnóstico. Se cronometró desde la salida hasta el último punto, dejando fuera la lectura de la ficha y las capturas. Cada fila es una pasada.

| Tramo | Dibujo | FPS | p50 (ms) | p95 (ms) | p99 (ms) | Máximo (ms) | Más de 50 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Playa → retrato, 306 m | Software, 477 × 268 | 29,72 | 33,3 | 38,4 | 48,6 | 129,2 | 13 de 1618 |
| Retrato → muelle, 122 m | Software, 477 × 268 | 29,44 | 33,4 | 38,2 | 47,0 | 65,5 | 4 de 675 |
| Playa → retrato, 306 m | WebGL 2, 812 × 375 | 29,93 | 33,4 | 39,4 | 42,3 | 169,8 | 5 de 1630 |
| Retrato → muelle, 122 m | WebGL 2, 812 × 375 | 29,98 | 33,3 | 38,9 | 41,7 | 56,0 | 1 de 688 |

Por software se reservó un núcleo y con WebGL 2 se usó la gráfica integrada del PC con tacto emulado. El p99 de actualizar la crónica fue de 0,1 ms en los cuatro casos. En la ida por software hubo tres intervalos seguidos de más de 100 ms cerca de X 1445, Z 1694. El más largo de WebGL estuvo más adelante, junto a X 1580, Z 1800. En los dos motores se abrió la ficha, se siguió **Al muelle** y se llegó al timón sin saltos de posición.

En el HTML portátil normal, después de leer la ficha y cambiar del plano aproximado al real, la ruta de 97 m indicó la entrada al paseo a 3 m. Al volver al plano aproximado y recargar, se mantuvo el camino de 85 m por la pasarela y el mismo progreso. Se verificaron los 84 archivos de `dist/SHA256SUMS`. El medidor quedó solo en `Almeria-fluidez.html`.

En `fff4d0a`, con Node.js 22.23.2, `npm test` terminó con **1985 pruebas superadas y ninguna omitida**. Incluye los 21 recorridos de la crónica en los dos planos. Se limitó la ejecución al 75 % de un núcleo, con prioridad baja, un máximo de 3400 MiB y sin intercambio.

#### Próxima comprobación de la crónica

1. Repetir el paseo desde la playa al retrato y desde el retrato al muelle. Anotar los intervalos de más de 50 ms y su posición para poder volver al mismo punto.
2. Guardar a mitad del recorrido. Tras cerrar y abrir el juego, comprobar la indicación del siguiente tramo y que se mantiene el progreso del álbum.

### Controles y conducción · 29 de diciembre de 2026

Trabajo local en `controles-conduccion`, sobre `3a26d15` de `jugabilidad-zapillo`. Se han mantenido los parámetros de dirección, la física y las tres vistas. Se usaron el Core 7 240H, la gráfica Intel integrada, Node.js 22.23.2 y Chromium sin conexión. Las pulsaciones táctiles y el mando se emularon.

#### Maniobras y entrada

En `28fbd2f` cada pulsación se libera por separado. La palanca sigue al primer dedo hasta que se levanta. Al volver del segundo plano, el mando espera a que se suelten sus controles. Se comprobó la desconexión en marcha, la pausa automática, el cambio de mando y el cierre de un menú con L3 mantenido. Pasaron 22 pruebas de entrada y menús.

En `961c984` se repitió cada maniobra del plano aproximado con teclado, tacto y mando a 15, 30 y 60 fps. El conductor decide 15 veces por segundo. En los instantes comunes coincidieron la posición, el rumbo del coche y la velocidad. Los 27 recorridos terminaron dentro de la calzada, sin colisión y con el coche detenido.

| Maniobra | Distancia | Duración | Máxima diferencia en el giro de la cámara estable |
| --- | ---: | ---: | ---: |
| Curva de la plaza de Barcelona | 29,13 m | 3,60 s | 0,0172 rad |
| Glorieta de Cabo de Gata | 115,04 m | 12,67 s | 0,0115 rad |
| Aparcamiento en línea | 7,52 m | 3,60 s | 0,0151 rad |

Al medir solo la lectura de entrada en Node.js, la mediana con teclado pasó de 0,091 a 0,071 µs, con tacto de 0,098 a 0,074 µs y con mando de 0,419 a 0,374 µs. Se alternaron 15 tandas de 25.000 lecturas por versión, después de tres de calentamiento. Esta medida excluye el envío de eventos, la simulación y el dibujo.

#### Conducción en pantalla pequeña

- Se comparó el centro y cuatro puntos interiores de cada botón con el elemento que recibía el toque. En la primera muestra, 83 de 416 combinaciones del diseño anterior tenían algún control tapado. En `61e2ef8` las 416 pasaron. También pasaron los cuatro grupos adicionales con textos largos, acciones cercanas, varias líneas de autobús y marcha atrás. En total fueron 2.080 distribuciones con la hoja de estilos del juego en 26 tamaños, entre ellos 320 × 520, 480 × 320 y 653 × 280.
- En `6649bea` se reservaron los márgenes de pantalla indicados por el navegador. Se repitieron 576 casos en 12 tamaños con hasta 59 píxeles de margen superior o lateral y hasta 34 en la parte inferior. Todos quedaron dentro del área útil. Las actividades de pantalla completa conservan su propio encuadre.
- En el juego con WebGL 2, la cartografía incluida y cámara estable se comprobó el uso simultáneo de la palanca, los pedales, la cámara y el GPS en el Anexo. Se entró y salió del coche con teclado y tacto. En el paseo marítimo se pasó de caminar a montar en bici, volver al aparcabicis, usar un patinete y seguir a pie. Se recorrieron las tres vistas. Los sensores de marcha atrás se comprobaron en cabina y desde fuera en cuatro tamaños.
- Con dibujo por software y el mando emulado se probó la pérdida de foco al girar y acelerar. El coche se quedó en pausa. Al reanudar con el gatillo mantenido no se aplicó aceleración hasta soltarlo y volverlo a pulsar. También se frenó y se salió y volvió a entrar en el coche con el mando.

#### Coste mientras se usan los controles

Se comparó `fff4d0a` con `6649bea` en la copia portátil de diagnóstico. Se abrió `?real&offline&lugar=36&vista=Cien&coche` a las 17 h con **Fluido**, 30 fps, tráfico y **Cámara estable**. Con el coche parado se mantuvieron el giro y el freno, 30 s por cámara, sin sectores pendientes de cargar. WebGL 2 usó tacto emulado a 812 × 375 con un límite del 120 % de un núcleo repartido entre dos. Por software se usó teclado, una ventana de 960 × 540, dibujo a 477 × 268 y un solo núcleo.

Cada celda muestra la medición anterior y la nueva. En WebGL 2 se probó primero la versión anterior y en software se invirtió el orden. El trabajo abarca desde la lectura de la entrada hasta la vuelta de la función de dibujo. Incluye la actualización de la interfaz, que se detalla en la última columna. No mide la presentación final en pantalla.

| Vista | fps | p95 del intervalo (ms) | Intervalos >50 ms | Trabajo medio (ms) | Interfaz media (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| WebGL 2, exterior | 29,98 → 29,99 | 35,5 → 35,4 | 1 → 0 | 4,73 → 4,69 | 0,382 → 0,373 |
| WebGL 2, cabina | 30,00 → 30,00 | 35,1 → 36,0 | 0 → 0 | 4,75 → 3,90 | 0,246 → 0,214 |
| Software, exterior | 27,05 → 27,16 | 42,0 → 40,9 | 6 → 8 | 32,44 → 32,33 | 0,174 → 0,160 |
| Software, cabina | 29,94 → 29,73 | 41,6 → 42,1 | 3 → 3 | 27,04 → 27,75 | 0,093 → 0,097 |

La interfaz consumió menos de 0,4 ms de media en las cuatro combinaciones. El dibujo por software en la vista exterior sigue dejando poco margen para llegar a 30 fps. La duración media del dibujo exterior pasó de 30,83 a 30,76 ms y la de cabina de 25,81 a 26,48 ms. Una pasada por versión no permite atribuir esas diferencias a los controles.

#### Comprobación del paso 3

En `8146eed`, con Node.js 22.23.2, `npm test` terminó con **2.000 pruebas superadas, ninguna fallida y ninguna omitida**. Tardó 381 s con el 75 % de un núcleo, prioridad baja, un límite de 3.400 MiB y sin intercambio. Se generaron la web y las versiones portátiles. Se verificaron los 84 archivos del manifiesto y que el medidor se activa solo en `Almeria-fluidez.html`.

Queda repetir las maniobras con un mando físico y en un móvil de gama media. En un PC modesto conviene comprobar en especial la vista exterior con dibujo por software, tráfico y el GPS abierto. Las mediciones por fotograma y las de entrada se hicieron por separado.

### Gráficos del paseo · 29 de diciembre de 2026

Trabajo local en `graficos-paseo`, a partir de `controles-conduccion`. Se mantienen la distancia de dibujo, la resolución y las texturas del juego.

#### Qué cambia al acercarse

En `a73160d` las once hojas de la palmera lejana siguen los ejes de once hojas de la copa cercana. Los veinte abanicos del palmito lejano salen de las mismas posiciones y con los mismos colores que en primer plano. Se comparten los vértices del abanico que tienen idénticas coordenadas de textura. En una comparación de 48 ejemplares por especie, al recorrer los triángulos cercanos en orden coincidieron todos sus datos con los anteriores. La variante ensayada para los cipreses aumentaba el cambio de imagen y se descartó.

| Modelo | Vértices lejos | Vértices cerca | Diferencia RGB | Intersección / unión |
| --- | ---: | ---: | ---: | ---: |
| Palmera | 98 → 98 | 505 → 505 | 85,25 → 63,07 | 0,5426 → 0,6422 |
| Palmito | 754 → 534 | 2.770 → 2.014 | 56,51 → 40,39 | 0,6309 → 0,7167 |

Para repetirlo, ejecutar `node tools/medir-copas.mjs`. Por software se comparan las dos mallas en el mismo encuadre y sobre fondo uniforme. Se usan las texturas incluidas, las 17 h o las 21:30, ocho orientaciones y distancias de 34, 52, 71, 90 y 134 m. Son 1.920 vistas por especie. Se suman las diferencias absolutas de rojo, verde y azul y se divide entre tres y el número de píxeles cubiertos por el modelo detallado. Cuanto menor es el resultado, menor es el cambio de imagen. La última columna mide cuánto coinciden las siluetas y mejora al acercarse a 1.

En `d2e2053` se conservó la misma secuencia para elegir los escaparates en las dos mallas, incluso cuando a distancia se omiten los pilares y el toldo. Se ensayaron 256 fincas rectangulares con distintos anchos y fondos en cuatro zonas. Antes cambiaba la textura de 326 de los 1.728 escaparates, repartidos entre 200 fincas. Después coincidieron todos. El conjunto lejano se mantuvo en 17.696 vértices y 26.544 índices. Se comprobó la igualdad de las mallas cercanas originales y nuevas, byte a byte. La [prueba de las esquinas](../tests/render.test.mjs) cubre también un edificio en L.

Se cronometró la creación de mallas con Node.js 22.23.2 en un núcleo, alternando el orden de las versiones. Son medianas por objeto en microsegundos. Para la vegetación se usaron 128 ejemplares, 12 tandas de calentamiento y 21 medidas. Para los edificios se usaron las 256 fincas, 6 tandas de calentamiento, 13 de medida de cerca y 25 de lejos. Aquí se mide el coste al preparar una calle. No incluye el dibujo de cada fotograma.

| Modelo | Lejos (µs) | Cerca (µs) |
| --- | ---: | ---: |
| Palmera | 8,62 → 8,65 | 47,74 → 45,72 |
| Palmito | 26,23 → 22,33 | 101,17 → 83,34 |
| Finca | 5,64 → 5,43 | 247,72 → 242,43 |

El mayor ahorro se dio en los palmitos. En las palmeras lejanas las diferencias entre versiones fueron menores que la variación entre tandas.

#### Tiempo y memoria del relieve

En `2402b0b` los triángulos de la sierra comparten los puntos de la cuadrícula por software. Cada triángulo guarda su normal para conservar la iluminación plana. El dibujo por WebGL 2 conserva sus vértices e índices originales. También se comparte la evaluación de la altura de puntos vecinos durante la carga.

En el mapa incluido se pasó de 249.214 a 43.888 vértices por software, con 250.170 índices en ambos casos. Los datos de la malla de la sierra, incluidas las normales, bajaron de 7.978.672 a 1.979.374 bytes. Los límites para descartar grupos fuera del campo de visión ocupan 166.784 bytes en vez de 20.848. El ahorro conjunto es de 5,58 MiB. El mar se dibuja con otra malla cuyo tamaño se mantiene.

Se prepararon el relieve y el mar de ambas versiones en un núcleo con Node.js 22.23.2, alternando el orden, con tres repeticiones de calentamiento y once medidas. Se comprobó la igualdad de los datos de las mallas WebGL 2 en los dos mapas. La última columna mide el tramo más largo entre dos cesiones al navegador.

| Mapa incluido | Mediana de preparación (ms) | Tramo máximo (ms) |
| --- | ---: | ---: |
| Software | 70,93 → 29,45 | 29,86 → 16,27 |
| WebGL 2 | 73,61 → 32,44 | 30,06 → 16,31 |

#### Dibujo por software

En `9b79076` y `cef9c01` se descartan los triángulos que caen por completo entre dos filas o dos columnas de centros de píxel. Las caras que cruzan el plano cercano se recortan antes. Se mantiene la misma regla de redondeo que al dibujar.

Se recogieron tres escenas en el mapa incluido y se repitieron con la misma cámara en movimiento. Se giró la vista alrededor de su posición, con las mismas mallas de la calle, luces y reloj. Tras 21 fotogramas de calentamiento se midieron 58 por escena en Node.js, alternando el orden de los motores en cada fotograma. Coincidieron todos los píxeles y valores de profundidad. Esta prueba aísla el dibujo y deja fuera la simulación y la interfaz.

| Escena | Tamaño | Mediana (ms) | p95 (ms) | p99 (ms) | Media (ms) |
| --- | --- | ---: | ---: | ---: | ---: |
| Anexo, coche, 17 h | 477 × 268 | 38,59 → 30,93 | 41,98 → 33,85 | 42,35 → 34,45 | 39,15 → 31,41 |
| Claustro, 16 h | 477 × 268 | 32,23 → 27,93 | 33,45 → 29,70 | 35,89 → 31,63 | 32,33 → 27,97 |
| Paseo marítimo, 21:30 | 648 × 364 | 32,25 → 28,06 | 38,41 → 33,50 | 46,76 → 44,54 | 33,89 → 29,45 |

#### Suelas, neumáticos y volante

- **Pies y sombras de contacto** (`984cddd`). Se ajusta la inclinación lateral a la pendiente usando las consultas al suelo que ya se hacían. Un escalón entre los pies no se interpreta como una rampa. En seis orientaciones y cinco pendientes se midió la distancia vertical de cuatro puntos de la suela al suelo en cada apoyo completo. En 43.200 puntos en reposo, 9.000 en marcha y 5.640 en carrera, el error medio anterior era de 4,36 a 4,37 mm. El máximo nuevo fue inferior a 0,006 mm en esos planos. En 21 tandas de 10.000 posturas, la mediana por postura en cuesta pasó de 1,086 a 1,089 µs.
- **Ruedas** (`3a7e52f`). Se proyectan los apoyos sobre el plano inclinado y se respeta la acera enrasada. En llano, la goma ya quedaba entre 3,16 y 8,59 mm del suelo. En cuesta, con los doce coches y el taxi, las 3.120 medidas pasaron del intervalo de −9,58 a 20,74 mm al de 2,71 a 8,50 mm. En 3.780 posiciones junto a aceras a ras del asfalto, la separación mediana bajó de 91,30 a 4,34 mm.
- **Bordillo alto** (`3a7e52f`). Se tiene en cuenta la dirección de cada rueda y el perfil del neumático al dibujar, sin alterar la respuesta de los muelles al girar en parado. Se midieron los vértices y los cortes de sus aristas con los dos cantos de un bordillo de 10,4 cm de alto y 21 cm de ancho. En 3.780 posiciones, los hundimientos de más de 5 mm pasaron de 1.322 a 0. En otra muestra de 9.600 posiciones con las cuatro ruedas, el giro del volante y la rotación de la llanta, bajaron de 3.696 a 7. Las separaciones de más de 20 mm bajaron de 282 a 10. Al aparcar casi en paralelo quedan extremos de −16,65 y 34,75 mm. En una calzada sintética, ajustar todo el chasis junto al bordillo pasó de 0,208 a 0,343 µs por paso, unos 0,00054 ms más por fotograma a 30 fps con cuatro pasos.
- **Manos y puertas** (`6e0f281`). Las muñecas y la dirección de los dedos siguen el aro del volante. Al usar la puerta derecha se cruza la consola desde el asiento de conducción. Antes la cadera se desplazaba 78,6 cm en el primer fotograma. Se ensayaron cinco ángulos de volante, dos manos, dos lados de salida y trece vehículos. En las 260 posiciones sentadas la separación entre la muñeca y el extremo de la manga quedó por debajo de 0,01 mm. Se midieron 21 tandas de 2.300 posturas con las mismas articulaciones y sin subir mallas a la gráfica. La mediana por postura bajó de 10,16 a 7,99 µs al conducir y de 10,61 a 9,23 µs durante la salida.

Para revisar las tres animaciones, ejecutar `node --test --test-concurrency=1 tests/animacion.test.mjs tests/conduccion.test.mjs tests/volante.test.mjs`. Las pruebas de volante comprueban también que se puede invertir la salida en cuatro puntos del recorrido.

#### Conducción con tráfico y el GPS en pantalla

Se repitió la [prueba del Anexo](#3-controles-y-conducción) con el mapa incluido en Chromium sin conexión. Se activó la Crónica del Zapillo y la cámara estable a las 17 h. El coche se mantuvo parado 30 s por cámara con el freno y la dirección pulsados. Se usó **Fluido** a 30 fps. No había sectores pendientes de construir durante las medidas.

- Con teclado y un núcleo se dibujó por software a 477 × 268 en una ventana de 960 × 540. Se comparó `bf64e3a` con `cef9c01` y la corrección de las rampas y las aceras enrasadas, antes de añadir el perfil del neumático.
- Con tacto emulado y la gráfica Intel integrada se dibujó con WebGL 2 a 812 × 375, con el 120 % de un núcleo repartido entre dos. Se comparó `bf64e3a` con `6e0f281`.

Cada fila compara la versión anterior con la nueva. En la primera pasada se abrió primero la versión anterior y en la segunda se invirtió el orden. Se indican los percentiles de los intervalos entre imágenes. El trabajo medio va de la entrada al final del dibujo. Para WebGL 2 la última columna mide el envío de las órdenes a la gráfica en el hilo principal.

| Motor, pasada y cámara | fps | Mediana (ms) | p95 (ms) | p99 (ms) | >50 ms | Trabajo (ms) | Dibujo (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Software, 1.ª · Exterior | 27,01 → 29,66 | 36,4 → 33,1 | 42,0 → 37,3 | 49,1 → 45,1 | 8 → 5 | 32,57 → 28,65 | 31,01 → 27,27 |
| Software, 1.ª · Cabina | 29,98 → 29,98 | 30,6 → 33,3 | 42,1 → 39,9 | 46,7 → 45,2 | 7 → 3 | 27,26 → 23,84 | 26,07 → 22,58 |
| Software, 2.ª · Exterior | 27,31 → 29,34 | 36,0 → 33,4 | 40,8 → 38,9 | 47,2 → 47,6 | 4 → 7 | 32,16 → 29,25 | 30,67 → 27,76 |
| Software, 2.ª · Cabina | 30,01 → 29,73 | 31,1 → 33,3 | 41,5 → 40,1 | 45,3 → 48,5 | 6 → 7 | 27,05 → 24,33 | 25,82 → 22,92 |
| WebGL 2, 1.ª · Exterior | 29,98 → 29,99 | 33,3 → 33,4 | 37,0 → 36,2 | 39,2 → 38,3 | 0 → 0 | 4,16 → 4,63 | 0,85 → 0,99 |
| WebGL 2, 1.ª · Cabina | 30,00 → 30,00 | 33,2 → 33,3 | 37,3 → 37,0 | 38,3 → 38,3 | 0 → 0 | 3,66 → 3,54 | 0,92 → 0,94 |
| WebGL 2, 2.ª · Exterior | 29,99 → 29,98 | 33,3 → 33,4 | 36,3 → 37,0 | 37,5 → 38,3 | 0 → 1 | 3,60 → 3,21 | 0,69 → 0,68 |
| WebGL 2, 2.ª · Cabina | 30,00 → 30,00 | 33,3 → 33,4 | 36,5 → 36,8 | 37,6 → 37,8 | 0 → 0 | 2,84 → 2,75 | 0,68 → 0,67 |

En exterior por software la ganancia fue de 2,03 a 2,65 fps, todavía por debajo de los 30 de referencia. El percentil 95 bajó en ambas cámaras. Los picos aislados varían entre pasadas. En la segunda hubo tres intervalos seguidos de 109,5, 139,7 y 110,3 ms en cabina. En otra sesión con trazas de Chromium y la versión `6e0f281` el máximo de cabina fue de 64,6 ms en el tramo medido. Dos intervalos de exterior de 50,5 y 52,1 ms coincidieron con llamadas de 44,4 y 47,8 ms, de las que solo 26,7 y 29,3 ms fueron tiempo de CPU del hilo. Falta aislar la causa del pico de 139,7 ms.

En WebGL 2 las dos versiones se mantuvieron cerca de 30 fps. En la primera pasada el coste del hilo principal subió en exterior y en la segunda bajó. Hubo un intervalo de más de 50 ms entre las 3.600 muestras nuevas. Es una prueba con tacto emulado en PC. Queda la comprobación en un teléfono físico.

#### Portales y gestos cercanos

En `e9e0c98` los bajos estrechos recortan la lámina de `locales.webp` para dejar sitio a una puerta, los buzones o la reja. El marco de los portales grandes deja visible el interior iluminado al acercarse. El toldo de una cafetería termina antes del siguiente portal. En fachadas largas, los huecos sin portal en relieve pueden mostrar otro tipo de escaparate. Se conservan las entradas y los negocios registrados en el mapa.

En la muestra de 256 fincas se comprobaron de nuevo los 1.728 paños de cerca y de lejos. Coincidieron todos. De las 768 parejas de bajos contiguos, las que repetían la misma fila de la textura pasaron de 600 a 424. Se mantuvieron los 17.696 vértices y 26.544 índices de lejos. Los de cerca bajaron de 1.279.154 a 1.269.338 vértices y de 1.926.990 a 1.912.266 índices.

Con `node tools/medir-bajos.mjs` se puede volver a medir el cambio de imagen al acercarse. Se dibujan 64 fincas de frente en software con idéntica cámara en los dos niveles de detalle, a 23, 45, 79, 98 y 132 m. Se calcula la diferencia absoluta media por canal de color en la planta baja de la fachada. Se midieron 320 vistas y 584.896 píxeles por hora del día. A las 17 h la diferencia pasó de 11,415 a 7,878 y a las 21:30, de 7,397 a 5,673.

En `512738d` la mano describe un arco al levantarse antes de orientar la palma. El vecino del reloj del Zapillo mira a la esfera y la toca dos veces. En la [prueba de animación](../tests/animacion.test.mjs) se comprueba la separación entre la piel y la esfera durante los toques y al retirar el dedo, la dirección de la mirada y la continuidad de las manos. Se recorrieron los saludos de los cuatro vecinos y la respuesta a pie. En seis instantes de inicio, el mayor giro de mano observado entre pasos de 1/120 s entre los cuatro vecinos bajó de 169° a 17°.

#### Proyección y baldosas del paseo

En `383d9cf` cada vértice proyectado conserva la profundidad, las dos coordenadas en pantalla y la inversa de la profundidad. Las coordenadas de textura se leen al encontrar el primer píxel visible de una cara que las necesite. Al cruzar el plano cercano se recuperan las posiciones de los tres puntos con el movimiento del agua y de las telas. Quedan dos huecos adicionales para las intersecciones. Las [pruebas de dibujo](../tests/render.test.mjs) comparan los colores y las profundidades con una malla ya recortada y prueban una bandera agitada por el viento.

La proyección pasó de 64 a 32 bytes por vértice de capacidad. En la primera vuelta por software con tráfico en Fluido se reservaron 4,13 MiB en el paseo y 5,32 MiB al llegar al centro. En la pausa de `npm run medir` se puede consultar el tamaño reservado para la proyección por separado.

Se repitieron las tres escenas de [dibujo por software](#dibujo-por-software), esta vez con 26 fotogramas de calentamiento y 81 medidos por escena. Se alternaron el motor de `dc69398`, una variante intermedia y el elegido para `383d9cf`. Antes de modificar el pavimento se conservaron el color y la profundidad de todos los píxeles en los 243 fotogramas. El ahorro principal es de memoria. El p99 en el paseo subió 0,29 ms.

| Escena | Mediana (ms) | p95 (ms) | p99 (ms) | Media (ms) |
| --- | ---: | ---: | ---: | ---: |
| Anexo, coche, 17 h | 31,005 → 30,819 | 34,157 → 33,763 | 34,493 → 34,052 | 31,694 → 31,242 |
| Claustro, 16 h | 27,893 → 27,624 | 29,366 → 29,174 | 32,689 → 32,494 | 27,958 → 27,730 |
| Paseo marítimo, 21:30 | 27,040 → 26,760 | 32,487 → 32,132 | 35,251 → 35,537 | 28,268 → 27,973 |

En `57a8fe9` el paseo marítimo recupera el zigzag rojo y crema al dibujar por software. El motor calcula una tira de 32 × 128 texeles y la repite en la textura de 256 × 256 durante el arranque. Suaviza el contraste de los niveles pequeños para que las losas se fundan a distancia. Se conservan las dimensiones y la cantidad de lecturas de textura por píxel.

En Node.js se alternaron las dos versiones del constructor por software con el cielo y los rótulos de prueba, sin capas de fotografías. Tras cinco pares de calentamiento se midieron 27 pares. La mediana pasó de 34,58 a 30,03 ms y el p95 de 48,46 a 47,03 ms. El máximo pasó de 53,05 a 67,33 ms. Son tiempos de creación del motor con sus texturas generadas por código en un núcleo de baja prioridad, con otra publicación del proyecto en curso. Falta medir los bloqueos del arranque completo en el navegador.

Con `node tools/medir-paseo.mjs` se dibujan 24 vistas al avanzar y girar a 477 × 268. Se estima la proporción de rojo con luz blanca y se compara con el patrón matemático de WebGL 2 en el suelo plano. La referencia aproxima las derivadas del shader con los píxeles vecinos. El error absoluto medio, de 0 a 1, bajó de 0,4370 a 0,0591 en 1.272.514 píxeles de suelo. En los 1.209.331 pares que muestran suelo en dos imágenes seguidas, el cambio absoluto medio del error bajó de 0,7176 a 0,0881. La prueba aísla la textura. El tráfico y el tiempo del dibujo se miden en la partida.

#### Límites para las vallas y las fachadas

En `54274fb` el motor por software guarda el centro y las tres semidimensiones de una caja por grupo de 24 triángulos. La sierra conserva sus grupos de ocho. Antes se usaba una esfera para 64 triángulos y se mantenían los grupos de ocho en la sierra. En una valla, la esfera sobresalía por encima de la pared que la cubría y se llegaban a proyectar piezas tapadas. En un modelo ampliado se podía perder un extremo al salir el centro del encuadre. Ahora se proyectan también los tres semiejes de la caja según la orientación y la escala de cada modelo.

Las cajas incluyen los extremos del movimiento de las telas y del agua. Al animar una extremidad o una cara se vuelve a usar su memoria si el número de grupos coincide. Las [pruebas de dibujo](../tests/render.test.mjs) cubren la valla al subirla, al reflejarla y al ampliarla en los bordes de la vista, el agua que asoma por ambos lados de un obstáculo y la coincidencia de los píxeles y la profundidad al cambiar el orden de las caras.

En las tres escenas guardadas se comparó la variante de 24 triángulos con el dibujo sin descarte por grupos al girar la cámara, durante 29 fotogramas por escena. Se mantuvieron el color y la profundidad de cada píxel. En un ensayo aparte de 1.500 vistas con piezas giradas, escaladas y reflejadas, cristales, banderas, telas y chorros de agua se compararon 18.407.280 píxeles con el mismo resultado. Ambos ensayos son comprobaciones locales.

La información de los grupos ocupa más memoria en las mallas. En las escenas del Anexo, el claustro y el paseo, los tamaños sumados de los límites de las mallas distintas que se enviaron a dibujo pasaron de 302.160 a 787.920 bytes, de 322.592 a 870.768 y de 291.040 a 742.728, respectivamente. El tamaño de la memoria de proyección se mantiene desde `383d9cf`.

Se volvió a medir el dibujo por software sin tráfico adicional ni carga de geometría, a partir de las listas de objetos y cámaras guardadas. Se alternaron el dibujo de `58adf7e`, una variante intermedia de 32 triángulos por grupo y la de 24 de `54274fb`. Se giró la cámara, se descartaron los primeros 26 fotogramas y se midieron 81 por escena y versión, en Node.js y un solo núcleo a baja prioridad. Estas son las dos versiones de la rama en ms. Coincidieron el color y la profundidad en los 243 fotogramas medidos.

| Escena | Mediana | p95 | p99 | Media |
| --- | ---: | ---: | ---: | ---: |
| Anexo, 17 h, 477 × 268 | 30,737 → 26,574 | 33,692 → 29,243 | 34,257 → 33,794 | 31,245 → 27,013 |
| Claustro, 16 h, 477 × 268 | 27,497 → 22,831 | 28,926 → 23,734 | 32,175 → 30,669 | 27,593 → 22,865 |
| Paseo, 21:30, 648 × 364 | 26,453 → 24,521 | 32,119 → 27,544 | 35,213 → 31,493 | 27,753 → 24,871 |

#### Dos recorridos en movimiento

Se comparó `bf64e3a` con `54274fb` por software y con `57a8fe9` en WebGL 2. Para la prueba WebGL 2 en Fluido a las 17 h se usó `383d9cf`. Los cambios posteriores a `383d9cf` en esta serie afectan solo al motor por software y a la copia de diagnóstico. Se abrió la versión portátil con medición local en Chromium sin conexión con el mapa incluido. El motor recibió las mismas órdenes de avance a pie, con carrera en las rectas y paso corto al llegar a los giros. Se mantuvieron el tráfico, la cámara estable, la vista exterior y el tope de 30 fps. Una visita por combinación, en sesiones separadas. Pueden variar la densidad de peatones y el momento de carga de un edificio.

1. Desde el paseo marítimo junto a la playa del Zapillo se avanzó unos 189 m al sureste. Coordenadas de inicio y final del motor `(1381.70, 1644.38)` y `(1530.57, 1760.51)`.
2. Sin recargar, se visitó Pelayo y se caminó unos 98 m hasta las Tiendas. Desde `(−133.60, −78.85)` se pasó por `(−163.11, −90.74)` y `(−188.28, −65.92)` hasta `(−217.09, −55.47)`. La medición abarca el movimiento y los giros. Quedan fuera el traslado entre zonas y las capturas.

Cada par de cifras sigue el orden anterior → actual. Los percentiles y la mediana corresponden a los intervalos entre dibujos. **Trabajo** es el tiempo medio desde la lectura de los mandos hasta el final de la llamada de dibujo. **Dibujo** mide solo esa llamada. En WebGL 2 se trata del envío del trabajo a la gráfica. Los tiempos se indican en ms. Se usó un Intel Core 7 240H, prioridad baja y un límite de 1.700 MiB por sesión sin intercambio.

##### Por software

Se usó una ventana de 896 × 504 con dibujo a 477 × 268 en Fluido y 648 × 364 en Equilibrado. Tanto la partida como el navegador compartían un núcleo.

| Perfil y ruta | fps | Mediana (ms) | p95 (ms) | p99 (ms) | >50 ms / total | Trabajo (ms) | Dibujo (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Fluido · 17 h · Paseo | 29,75 → 29,99 | 33,2 → 33,3 | 38,4 → 38,7 | 52,4 → 46,1 | 12/992 → 8/1001 | 23,62 → 20,39 | 21,13 → 17,73 |
| Fluido · 17 h · Tiendas | 29,89 → 29,98 | 33,3 → 33,3 | 37,4 → 37,4 | 53,2 → 44,2 | 10/563 → 2/566 | 23,68 → 19,10 | 21,22 → 16,55 |
| Fluido · 21:30 · Paseo | 29,80 → 29,99 | 33,3 → 33,3 | 38,8 → 39,0 | 51,9 → 46,5 | 13/996 → 5/1001 | 23,57 → 20,10 | 21,16 → 17,57 |
| Fluido · 21:30 · Tiendas | 29,97 → 29,63 | 33,2 → 33,3 | 37,7 → 39,6 | 44,9 → 53,4 | 4/566 → 9/560 | 23,65 → 19,92 | 21,24 → 17,30 |
| Equilibrado · 17 h · Paseo | 27,77 → 29,54 | 35,0 → 33,4 | 43,0 → 40,2 | 51,6 → 52,4 | 13/925 → 15/985 | 31,92 → 27,94 | 29,45 → 25,50 |
| Equilibrado · 17 h · Tiendas | 26,70 → 29,65 | 37,2 → 33,1 | 42,5 → 38,5 | 58,3 → 57,7 | 7/507 → 8/558 | 33,24 → 27,83 | 30,64 → 25,15 |
| Equilibrado · 21:30 · Paseo | 28,04 → 29,23 | 34,5 → 33,4 | 43,0 → 41,9 | 52,0 → 58,1 | 14/937 → 16/976 | 31,57 → 28,33 | 29,10 → 25,89 |
| Equilibrado · 21:30 · Tiendas | 25,75 → 29,56 | 37,8 → 33,1 | 46,5 → 39,1 | 74,6 → 51,5 | 17/492 → 9/561 | 34,68 → 28,51 | 31,97 → 25,83 |

Se contaron 90/5.978 intervalos de más de 50 ms antes y 72/6.208 después, del 1,51 % al 1,16 %. El peor intervalo bajó de 143,2 a 122,5 ms. El coste medio del dibujo bajó en las ocho combinaciones. La mayor ganancia de cadencia fue en las Tiendas de noche con Equilibrado, de 25,75 a 29,56 fps.

El resultado varía de una pasada a otra. En el paseo con Equilibrado a las 21:30 aumentó el p99 de 52,0 a 58,1 ms. En las Tiendas con Fluido, a la misma hora, el p99 subió de 44,9 a 53,4 ms y se registraron nueve intervalos largos frente a cuatro. En el giro cerca de `(−163.5, −90.4)`, 61,1 ms de los 96,7 ms del intervalo más largo transcurrieron en la llamada de dibujo. En esa misma zona hubo picos también en la simulación y los controles en pantalla.

Para separar el cambio de los límites de visibilidad, se repitió la prueba diurna con el dibujo de `58adf7e` y la misma contabilidad de memoria. En Fluido, el tiempo medio de dibujo bajó de 19,11 a 17,73 ms en el paseo y de 18,86 a 16,55 ms en las Tiendas al pasar a `54274fb`. En Equilibrado pasó de 27,16 a 25,50 ms y de 28,56 a 25,15 ms, respectivamente.

Al terminar las Tiendas, los límites ocupaban 0,59 → 1,92 MiB en Fluido y 0,69 → 2,33 MiB en Equilibrado. En ambos perfiles la memoria reservada para la proyección era entonces de 5,32 MiB. Esos dos valores se muestran por separado en la pausa de `npm run medir`. El tamaño de las mallas se cuenta aparte.

##### WebGL 2

Se simuló una pantalla táctil horizontal de 812 × 375, con dibujo a ese tamaño en ambos perfiles. Se usó la gráfica integrada del PC y dos núcleos con un tope conjunto del 120 % de un núcleo. Falta una prueba en móvil físico.

| Perfil y ruta | fps | Mediana (ms) | p95 (ms) | p99 (ms) | >50 ms / total | Trabajo (ms) | Dibujo (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Fluido · 17 h · Paseo | 29,99 → 29,99 | 33,3 → 33,3 | 37,4 → 39,0 | 40,2 → 40,9 | 0/1001 → 0/1001 | 6,53 → 5,16 | 0,77 → 0,65 |
| Fluido · 17 h · Tiendas | 29,76 → 30,01 | 33,3 → 33,2 | 38,9 → 38,3 | 41,6 → 42,3 | 2/564 → 0/568 | 4,90 → 5,18 | 0,40 → 0,42 |
| Fluido · 21:30 · Paseo | 29,99 → 29,99 | 33,3 → 33,2 | 38,4 → 39,1 | 41,7 → 41,7 | 2/1001 → 0/999 | 5,39 → 4,54 | 0,80 → 0,65 |
| Fluido · 21:30 · Tiendas | 29,84 → 29,95 | 33,3 → 33,3 | 39,7 → 39,4 | 43,7 → 50,2 | 5/565 → 6/567 | 6,53 → 5,48 | 0,79 → 0,68 |
| Equilibrado · 17 h · Paseo | 29,99 → 29,98 | 33,3 → 33,4 | 37,9 → 38,8 | 40,3 → 41,3 | 0/1001 → 0/999 | 6,61 → 5,90 | 0,89 → 0,85 |
| Equilibrado · 17 h · Tiendas | 29,86 → 29,82 | 33,3 → 33,3 | 38,5 → 37,6 | 46,1 → 41,5 | 5/563 → 5/563 | 6,08 → 7,25 | 0,59 → 0,66 |
| Equilibrado · 21:30 · Paseo | 29,98 → 29,98 | 33,2 → 33,3 | 39,3 → 38,0 | 41,4 → 41,0 | 0/1001 → 1/999 | 5,01 → 7,53 | 0,86 → 1,18 |
| Equilibrado · 21:30 · Tiendas | 29,98 → 29,87 | 33,4 → 33,3 | 38,1 → 39,2 | 40,8 → 56,5 | 1/566 → 6/564 | 4,62 → 8,59 | 0,71 → 0,95 |

Al sumar las ocho filas de la tabla, el total de intervalos de más de 50 ms de los dos itinerarios fue de 15/6.262 antes y 18/6.260 después. El máximo bajó de 181,8 a 108,9 ms. En la primera visita a las Tiendas con Equilibrado de noche, el p99 subió de 40,8 a 56,5 ms y los intervalos largos pasaron de uno a seis.

Se repitió Equilibrado invirtiendo el orden de las versiones. A las 17 h, en las Tiendas, se pasó de 29,98 a 29,82 fps y de uno a cuatro intervalos largos. A las 21:30, de 29,99 a 29,90 fps y de cero a tres. En la nueva pasada nocturna, 5,9 de los 81,5 ms del peor intervalo transcurrieron entre leer los mandos y enviar el dibujo.

Para comprobar el efecto del límite del equipo se hicieron cuatro pasadas más en Equilibrado a las 21:30, esta vez registrando la actividad de V8 al entrar en Pelayo y caminar hacia las Tiendas. En los dos núcleos con un tope conjunto del 120 %, el peor intervalo fue de 118 ms antes y 79,8 ms después, coincidiendo con el marcado para la recogida de memoria. El grupo de procesos acumuló 530 y 760 ms de limitación de CPU durante las respectivas trazas. En la segunda, una llamada del juego duró 57,5 ms y consumió 8,4 ms de CPU en el hilo principal.

Al fijar la partida y el navegador a un único núcleo al 100 % desapareció esa limitación temporal en las dos trazas. Hubo 2/566 intervalos de más de 50 ms en ambas pasadas por las Tiendas. Se pasó de 29,99 a 29,98 fps, de 40,1 a 40,5 ms en el p95, de 45,7 a 45,0 ms en el p99 y de 53,9 a 55,4 ms en el máximo. El resultado depende del reparto de CPU. Conviene repetir este giro en un teléfono físico antes de cambiar el perfil por defecto.

##### Comparador local

El archivo `revision-graficos.zip` reúne 58 parejas de imágenes. Para revisarlas sin conexión, descomprimirlo y abrir `revision-graficos/index.html`. En **Partida** se puede comparar la salida y la llegada de los dos itinerarios, cambiar de perfil, hora y motor, y consultar los tiempos de cada recorrido. Las figuras y el tráfico pueden estar en momentos diferentes. En **Modelos** se conserva el encuadre para comparar las palmeras y los locales al acercarse. En **Farolas** se puede encender y apagar la luz sobre un mismo fotograma por software en cuatro puntos del centro y del paseo. Las dos vistas de WebGL 2 alternan solo los focos del paseo. El archivo y las capturas quedan en la carpeta `.cache` de la copia local de la rama y se excluyen de la distribución del juego.

#### Memoria temporal al entrar en las Tiendas

Al preparar una calle por primera vez, el navegador crea y descarta muchos objetos pequeños. Una pausa de recogida de memoria puede afectar al manejo aunque el tiempo medio de dibujo sea bajo. Se probaron los siguientes cambios.

- `401d1c6` reutiliza las esquinas de los halos de WebGL 2 y mantiene ordenadas solo las luces más próximas que usa el shader, con el mismo orden en caso de empate. En una comparación local de 1.400 vistas coincidieron los datos de las luces y los 46.939.040 bytes de 345.140 halos.
- `3f35133` conserva la pieza de acera al pasar por un plano que la deja entera dentro del cruce. Coincidieron los 4.884.000 bytes de vértices e índices en 32.400 recortes de prueba. La [prueba de aceras](../tests/pavement.test.mjs) comprueba las alturas y las juntas al pasar por dos cruces en pendiente.
- `aa08187` evita crear funciones al consultar si se puede pisar el patio de un edificio o el fondo de una plaza de taxi o moto. En 32.768 posiciones se compararon las dos consultas con la versión anterior y coincidieron todas. Hay pruebas para los extremos de las plazas y para un círculo tangente al muro de un patio.
- `4176de3` obtiene la normal de cada cara sin construir los tres vectores intermedios en los puntos ordinarios. Se conserva el redondeo en vectores tipados. En un ensayo de 32.768 normales con puntos ordinarios, tras cinco pasadas de calentamiento y 19 pares medidos, la mediana bajó de 1,533 a 1,028 ms. Cada medida es la media de doce tandas en Node.js sobre un núcleo y con prioridad baja. Se compararon además 11.916 casos con puntos tipados y caras degeneradas.

Se usó Chromium sin conexión con el mapa incluido, WebGL 2, tráfico, Equilibrado, 812 × 375, Ahorro y las 21:30. El navegador y la partida se fijaron al mismo núcleo. La copia de diagnóstico conserva los nombres de función y permite tomar muestras de las reservas de memoria de JavaScript cada 64 KiB, incluso de objetos que ya se liberaron. Las cantidades son estimaciones del volumen de asignaciones, diferentes de la memoria ocupada a la vez. La medida del recorrido incluye el traslado desde el paseo, la llegada a Pelayo, dos capturas y los 98 m a pie. La segunda mide 6,6 segundos sin andar en el destino.

| Muestra | `54274fb` | `4176de3` | `21a0602` |
| --- | ---: | ---: | ---: |
| Traslado y recorrido | 959,5 MiB en 23,727 s | 794,5 MiB en 23,663 s | 713,2 MiB en 23,611 s |
| Por segundo, traslado y recorrido | 40,44 MiB | 33,58 MiB | 30,21 MiB |
| Por segundo, sin andar | 16,56 MiB | 11,21 MiB | 13,04 MiB |
| Memoria dinámica de JavaScript ocupada al terminar el recorrido | 214 MiB | 214 MiB | 214 MiB |

Durante el traslado y el recorrido, la preparación de luces y otras funciones con nombre `prepare` pasaron de 92,1 a 19,8 MiB en la muestra. El recorte de piezas en `subtract` pasó de 44,8 a 2,8 MiB, el nivel de la vía en `pathLevel` de 28,1 a 5,9 MiB y las normales en `normal` de 26,5 a 7,5 MiB. Son cantidades acumuladas en cada pila de llamadas y se pueden solapar. La consulta de edificios siguió cerca de 40 MiB.

Con la copia de diagnóstico normal y la traza de V8 se repitió también el giro desde Pelayo en Fluido por software, a 477 × 268, con el mismo límite de un núcleo. Con `54274fb` cuatro intervalos de 80 a 111 ms alrededor de `(−163.5, −90.4)` coincidieron con la recogida de memoria. En el más largo, la llamada de juego abarcó 100,9 ms y consumió 22,4 ms de CPU en el hilo principal. Con `4176de3` el máximo de todo el recorrido fue de 53,0 ms. El p99 pasó de 51,4 a 51,5 ms y hubo 8/557 y 7/568 intervalos de más de 50 ms, respectivamente. Son dos pasadas y el instante de recogida puede variar.

#### Cruces y piezas curvas

En `8904ce4` el generador de calles reutiliza las cuatro esquinas de la losa al emitir los vértices. Cuando comprueba si el terreno es demasiado curvo para esa losa, solo consulta la cota. Se compararon 13 grupos de tramos con y sin detalle, incluidas pendientes, calles transversales y carriles bici. Coincidieron 78.414 triángulos, 5.409.096 bytes de vértices e índices y los 457 puntos donde la construcción cedió el hilo.

En `09903b2` se descarta la posición de cada celda de una isleta si ya se sabe que sobrepasa 2,5 m² o se abre al exterior. Se sigue recorriendo hasta marcarla entera. En 488 cruces de prueba se obtuvieron los mismos 94 polígonos, con 522 lados en total. Las [pruebas de suelo](../tests/suelo-vias.test.mjs) verifican dos calles en pendiente por tramos alternos, una isleta de 2,43 m² y el mismo caso con un paso de peatones.

En `21a0602` las piezas redondas comparten una tabla de senos y cosenos para cada número entero de lados entre 3 y 64, creada solo al usar ese perfil por primera vez. Las demás se calculan al construir la pieza. En las [pruebas de geometría](../tests/mallas.test.mjs) se comprueban los extremos de la textura, las tapas y las orientaciones al combinar distintas piezas. En una comparación local de 20.304 piezas y 1.022.873 triángulos se mantuvieron los 35.422.832 bytes de geometría. Se descartó almacenar las ocho esquinas de una caja entre llamadas, que exigía unos 697 bytes adicionales por cada malla que usara cajas y daba peor tiempo para piezas sueltas.

Se midió la construcción de las piezas con Node.js, en un núcleo con prioridad baja, con cinco tandas de calentamiento. Las calles y las isletas se midieron en 19 pares y las demás en 21 pares alternados, promediando cuatro repeticiones por medida. En las calles el tiempo varió mucho entre tandas. En las piezas simples se volvió a usar la misma malla vacía.

| Tanda | Mediana anterior (ms) | Mediana con el cambio (ms) |
| --- | ---: | ---: |
| 13 grupos de calles, dos detalles | 51,859 | 48,208 |
| 488 cruces para buscar isletas | 56,235 | 23,532 |
| 1.800 cajas | 1,61 | 1,18 |
| 1.800 tubos | 3,77 | 2,42 |
| 1.800 elipsoides | 18,05 | 11,86 |
| 1.800 cuerpos por secciones | 14,95 | 10,38 |
| 1.800 cuadriláteros | 0,38 | 0,38 |
| 1.800 postes | 4,72 | 3,00 |

Con los tres cambios se repitió la prueba de memoria temporal al entrar en las Tiendas. En movimiento, las asignaciones por segundo bajaron un 25 % entre la primera y la última versión de la tabla. La parte de la muestra que pasó por `visible` se redujo de 555,79 a 410,08 MiB, incluyendo la de `streets`, que pasó de 378,50 a 260,23 MiB. En reposo el último resultado quedó entre los dos anteriores.

En otra pasada con la traza de V8 y un único núcleo, WebGL 2 en Equilibrado a las 21:30 mantuvo 29,98 fps. De 566 intervalos solo uno superó los 50 ms. El p95 fue de 39,4 ms, el p99 de 41,8 y el máximo de 52,2. El grupo de procesos del navegador ocupó hasta 1.568 MiB. Esta prueba se hizo en el ordenador de desarrollo con pantalla táctil emulada.

#### Las farolas y la profundidad por software

En `c453ddc` se comprueba la profundidad de grupos más grandes cuando contienen muchas caras. El límite de semiancho pasa de 27 a un máximo de 64 píxeles. La comprobación sigue cubriendo cada píxel del rectángulo. Si la caja cabe entera en la vista, sus vértices se proyectan sin repetir la consulta de los cinco planos. Se suprime una segunda prueba de profundidad en el rectángulo de cada cara pequeña. Se mantiene la comprobación al dibujar cada fila.

Esto cambia el significado del contador de triángulos. En la primera imagen de Pelayo pasó de 22.545 a 24.820. Ahora se cuentan también caras pequeñas antes de saber si llegan a colorear un píxel. Para comparar versiones se usa el tiempo de dibujo y se comprueba la imagen completa. En 4.120 vistas de prueba coincidieron el color y la profundidad de 46.804.290 píxeles.

En `d04de93` las farolas próximas dan un tono más cálido al pavimento. El motor calcula la luz en los vértices, incluidos los puntos que aparecen al recortar una losa, e interpola con la perspectiva de la textura. El efecto se atenúa entre 27 y 42 m. El halo de cada foco se mezcla después de dibujar el cielo y queda oculto por los objetos que hay delante. La posición de las farolas procede del mapa. Por software se piden las de un radio de 86 m y se reutilizan hasta desplazarse 23 m. WebGL 2 conserva sus 178 m. El día, los interiores, el garaje cubierto, el estudio y la vista aérea quedan fuera del efecto.

Se alternaron tres versiones del dibujo de cuatro escenas guardadas, con una rotación de cámara en cada fotograma. Se descartaron 27 fotogramas de calentamiento y se midieron 99 por versión y escena en Node.js sobre un solo núcleo y con prioridad baja. Se proporcionó la misma lista de fuentes de 178 m en cada vuelta. La medida incluye el dibujo y excluye la consulta al mapa y la entrega al lienzo. Los tiempos se expresan en ms.

| Escena | Mediana `54274fb` | Mediana `c453ddc` | Mediana `d04de93` | p95 inicial → final | Máximo inicial → final |
| --- | ---: | ---: | ---: | ---: | ---: |
| Anexo, 17 h, 477 × 268 | 26,247 | 25,118 | 25,179 | 28,982 → 27,882 | 48,939 → 50,866 |
| Claustro, 16 h, 477 × 268 | 23,401 | 21,095 | 21,048 | 24,423 → 22,095 | 30,304 → 25,058 |
| Paseo, 21:30, 648 × 364 | 24,648 | 23,162 | 24,167 | 27,404 → 26,406 | 30,700 → 29,474 |
| Pelayo, 21:30, 477 × 268 | 20,005 | 18,537 | 19,134 | 21,427 → 20,657 | 27,715 → 25,361 |

La luz nocturna añadió 1,005 ms de mediana en el paseo y 0,597 en Pelayo. Con los dos cambios juntos bajaron la mediana y el p95 de las cuatro escenas. En el Anexo hubo una imagen de más de 50 ms. En los 396 fotogramas de cada versión coincidió la profundidad. El color coincidió también al cambiar solo los descartes y en las dos escenas de día con las nuevas farolas. Las [pruebas de dibujo](../tests/render.test.mjs) cubren la iluminación de las losas, la oclusión del halo y el cambio de cámara. Las [pruebas de memoria](../tests/memoria.test.mjs) comprueban que cerrar un mapa conserva las luces del siguiente.

#### Las farolas de cuatro brazos del paseo

La primera comparación nocturna mostró que los focos de la alineación de palmeras estaban dibujados, pero no daban luz a las losas. En `772a328` se conectan los 57 postes de cuatro brazos del mapa incluido al mismo sistema que las demás farolas. Cada uno usa una sola fuente bajo el foco que mira hacia la playa. Por software se consulta una tabla de materiales del suelo y se divide por la escala de la textura una vez por cara iluminada. Si la cuadrícula está vacía se omite el cálculo.

Las [pruebas del Zapillo](../tests/zapillo-paseo.mjs) comprueban que hay una sola fuente a menos de 2 m de cada poste y que coincide con la cara inferior del foco. En la copia local se repitió el dibujo del paseo con el patinete y giro de cámara, 28 fotogramas de calentamiento y 99 medidos. Con la lista de fuentes a 86 m la mediana del primer ensayo con los postes fue de 24,360 ms, frente a 23,958 sin ellos y 24,636 antes de cambiar los descartes. Al mover la división y cambiar la tabla, en otra serie de 99 fotogramas por escena, pasó de 24,339 a 24,081 ms en el paseo y de 19,230 a 18,978 ms en Pelayo. Se mantuvieron color y profundidad al cambiar solo esas operaciones.

A las 21:30 se dibujó dos veces el mismo instante en seis puntos de la partida real por software a 648 × 364, con y sin luz de las farolas. Coincidieron los 1.415.232 valores de profundidad. En las dos vistas del paseo donde antes no había efecto, cambió el color de 92.588 y 84.458 píxeles. En el encuadre de las Tiendas sin focos próximos se mantuvo el color de todos.

En WebGL 2 con Equilibrado a 812 × 375, las dos vistas del paseo conservaron ocho luces en el shader antes y después de conectar los postes. Al activar sus halos se enviaron 20 y 14 triángulos más en cada imagen. Se repitió la escena con el mismo tráfico, la misma posición y la misma hora. No hubo errores de WebGL.

#### Informes sin conexión en el dispositivo

Desde `f4a7603`, `npm run medir` prepara dos HTML que funcionan por separado. El [medidor](../tools/medir-partida.js) registra los tiempos al jugar y el [visor](../tools/visor-fluidez.js) compara dos archivos locales sin cargar el juego. La copia normal y la web excluyen las herramientas. Los informes solo se guardan al pulsar el botón de descarga.

El JSON de la versión 1 conserva las series en ms en orden de captura. Las columnas `intervalo`, `trafico`, `animacion`, `ciudad` y `dibujo` de `seriesMs` tienen el mismo número de muestras. El índice `peor.indice` empieza en cero e identifica la primera aparición del máximo. La cámara se toma al final de ese intervalo. En WebGL 2, `dibujo` recoge el tiempo de envío a la gráfica. El [lector](../tools/leer-fluidez.mjs) vuelve a calcular los percentiles, rechaza series incompletas y conserva la precisión al contar los intervalos que pasan de 50 ms.

Se probó el HTML sin conexión en Chromium, con tráfico, Ahorro, mapa incluido y una visita a la pista del Anexo a las 17 h. Se mantuvo **W** 2,25 s y se pulsó **V** dos veces con unos 4,3 s de pausa. En Fluido por software se guardaron 887 intervalos en 74.682 bytes. En Equilibrado con WebGL 2 y pantalla táctil emulada, 900 intervalos en 72.942 bytes. Tras interrumpir una segunda medición, las descargas fueron idénticas a la primera en ambos motores. Se probó el visor con teclado y tacto a siete anchos entre 320 y 1.360 píxeles, incluyendo el rechazo de un JSON ajeno y la retirada de los dos informes.

Los peores intervalos se dieron cerca del segundo cambio de cámara, en X = 2.443,4 y Z = 150,4. Por software duró 108,9 ms a los 9,41 s. El dibujo ocupó 65,5 ms y la preparación de la ciudad 4,9 ms. En WebGL 2 el máximo fue de 48,1 ms a los 9,12 s. Estas dos pasadas ilustran cómo localizar una pausa. Se usaron motores y resoluciones distintos. Conviene repetir la maniobra en frío y en caliente y contrastarla con un recorrido sin cambios de cámara.

#### Cierre de los gráficos del paseo

Se comparó `bf64e3a` con `772a328`, ya con las farolas activas, en los [dos recorridos en movimiento](#dos-recorridos-en-movimiento). Las ocho partidas de cada versión combinan el paseo y las Tiendas, a las 17 h y a las 21:30, con tráfico y límite de 30 fps. Se abrió el HTML de diagnóstico con el mapa incluido en un perfil temporal de Chromium sin conexión. El ordenador seguía siendo un Intel Core 7 240H con gráfica integrada. El dibujo por software usó un núcleo a 477 × 268 en Fluido y 648 × 364 en Equilibrado. WebGL 2 usó dos núcleos con un límite conjunto del 120 % de uno, a 812 × 375 con tacto emulado. El límite de memoria del navegador fue de 1.700 MiB sin intercambio. Una apertura de WebGL 2 en Fluido se detuvo por precaución al bajar la memoria disponible en el equipo. Se repitió la prueba completa al recuperar margen.

En cada fila se agrupan todos los intervalos de los dos itinerarios y las dos horas. Los fps se obtienen dividiendo el número de intervalos entre la duración de los tramos. Las columnas finales son medias por fotograma. La última mide el envío de órdenes en WebGL 2 y el dibujo completo por software.

| Motor · perfil | fps | Mediana (ms) | p95 (ms) | p99 (ms) | Mayor (ms) | >50 ms / total | Trabajo (ms) | Dibujo o envío (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Software · Fluido | 29,83 → 29,91 | 33,3 → 33,3 | 38,3 → 38,5 | 51,9 → 48,0 | 126,3 → 102,2 | 39/3117 → 26/3127 | 23,62 → 19,59 | 21,18 → 16,90 |
| Software · Equilibrado | 27,29 → 29,64 | 35,8 → 33,2 | 43,3 → 38,7 | 55,9 → 55,1 | 143,2 → 126,3 | 51/2861 → 48/3103 | 32,51 → 27,16 | 29,98 → 24,65 |
| Software · Ambos | 28,56 → 29,78 | 33,8 → 33,3 | 42,0 → 38,6 | 52,9 → 51,7 | 143,2 → 126,3 | 90/5978 → 74/6230 | 27,88 → 23,36 | 25,39 → 20,76 |
| WebGL 2 · Fluido | 29,92 → 29,97 | 33,3 → 33,4 | 38,6 → 38,8 | 41,6 → 41,4 | 181,8 → 93,8 | 9/3131 → 8/3134 | 5,87 → 4,79 | 0,72 → 0,58 |
| WebGL 2 · Equilibrado | 29,96 → 29,93 | 33,3 → 33,4 | 38,7 → 39,3 | 41,3 → 41,8 | 72,8 → 92,2 | 6/3131 → 7/3132 | 5,64 → 6,33 | 0,79 → 0,86 |
| WebGL 2 · Ambos | 29,94 → 29,95 | 33,3 → 33,4 | 38,6 → 39,0 | 41,5 → 41,7 | 181,8 → 93,8 | 15/6262 → 15/6266 | 5,76 → 5,56 | 0,76 → 0,72 |

La mejora más clara se ve por software en Equilibrado. El p95 bajó de 43,3 a 38,7 ms. En el conjunto de las dos calidades, el tiempo de dibujo bajó un 18 % y la proporción de intervalos largos pasó del 1,51 % al 1,19 %. Sigue habiendo pausas al entrar en las Tiendas.

En WebGL 2 la media de fps y el número total de intervalos largos apenas variaron. En Fluido se redujo el tiempo de trabajo. En Equilibrado aumentó de 5,64 a 6,33 ms y el p95 de los intervalos pasó de 38,7 a 39,3 ms.

Se repitió Equilibrado en WebGL 2 alternando el orden de las versiones entre el día y la noche. La última prueba fijó el navegador a un único núcleo para evitar pausas por el reparto del límite de CPU entre dos núcleos.

| Límite del navegador | fps | Mediana (ms) | p95 (ms) | p99 (ms) | Mayor (ms) | >50 ms / total | Trabajo (ms) | Dibujo o envío (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Dos núcleos · 120 % en total | 29,95 → 29,98 | 33,4 → 33,4 | 39,7 → 39,6 | 43,0 → 41,9 | 100,3 → 84,4 | 7/3135 → 9/3135 | 6,34 → 6,12 | 0,92 → 0,87 |
| Un núcleo · 100 % | 29,99 → 29,98 | 33,2 → 33,2 | 40,7 → 41,1 | 44,3 → 44,4 | 57,7 → 65,5 | 5/3134 → 2/3135 | 5,55 → 6,69 | 1,50 → 1,76 |

La diferencia en tiempo de trabajo cambió de signo en la segunda serie. En la tercera, en las Tiendas, también aumentó el tiempo de simulación de 0,86 a 1,28 ms y el de interfaz de 0,42 a 0,65 ms. Los fotogramas con preparación pendiente pasaron de 249 a 387 entre el día y la noche. Se mantuvo la cadencia con el limitador de 30 fps. Queda por comprobar cuánto margen hay en la gráfica de un móvil físico, sobre todo con Equilibrado al llegar desde Pelayo.

La versión final del [comparador local](#comparador-local) usa las capturas de la primera serie de esta sección en **Partida**. El ZIP de 43,78 MiB contiene el HTML y 116 PNG. En Chromium sin conexión se abrieron las 58 parejas. Se comprobó el diseño en siete tamaños de ventana y se movió la separación entre imágenes con ratón, teclado y tacto emulado.

En `19c06df`, `npm test` pasó las 2.041 pruebas en 377,43 s, sin fallos, cancelaciones ni omisiones. Se usó un máximo del 75 % de un núcleo y 3.400 MiB sin intercambio. La prueba de publicación usó sus propios repositorios temporales.

### Santa Clara y las Tres Torres · 29 de diciembre de 2026

El piloto del paso 5 está en [S01 · El Zapillo](capital.md). Para probarlo sin descargas, abrir [el paseo](http://127.0.0.1:4173/?real&offline&plan=PaseoZapillo) o ir directamente al [café de Santa Clara](http://127.0.0.1:4173/?real&offline&plan=El-Zapillo-TerrazaSantaClara). En la copia portátil se pueden buscar las dos actividades en el mapa. El plan de la ciudad mantiene el acceso desde Naveros. Las [referencias de la manzana](referencias.md#el-zapillo-de-playmar-a-los-jardines-del-auditorio) distinguen los rasgos del lugar y las decisiones de juego.

#### Volver desde la playa

Al pedir un café desde la arena, el GPS podía colocar el comienzo de la ruta detrás del murete. En el mapa incluido se han conectado los tres pasos desde la arena por detrás de las duchas. En el plano aproximado hay una salida junto a las Tres Torres y otra a levante de la mesa. El paseo guiado bordea además las cuatro bocacalles que se acercan a la orilla. Se mantienen los puntos de partida y llegada, el recorrido de los coches y las colisiones.

En Node.js 22.23.2 se simuló la ida, sentarse en la silla central, levantarse y volver a 30 fps. Para cada plano se probaron trece distancias a lo largo de la playa, desde 48 m a poniente hasta 48 m a levante de la mesa, en seis franjas transversales. Se añadieron cinco llegadas por las vistas y los accesos del paseo, más Playmar e Isla Cristina en el mapa incluido. Para lugares sin ficha de destino se desanduvieron los puntos del GPS. Se marcó como ocupado cualquier paso con un obstáculo a 34,6 cm del centro o con un salto de más de 22 cm entre muestras separadas como máximo 17,6 cm.

| Plano | Fallos de ida o vuelta antes → ahora | Paseo completo, antes → ahora | Reanudaciones con tráfico |
| --- | ---: | ---: | ---: |
| Mapa incluido | 4 → 0 de 85 | 309 → 309 m | 60 de 60 |
| Plano aproximado | 13 → 0 de 83 | 340 → 356 m | 126 de 126 |

La reanudación se probó en ambos sentidos al 10 %, 50 % y 90 % de cada tramo entre las Tres Torres y El Palmeral. Tras guardar y recuperar la partida, el GPS siguió fuera de la calzada y la separación respecto a la posición del personaje al guardar fue inferior a 7 mm. Se mantienen casos representativos en [tests/zapillo-paseo.mjs](../tests/zapillo-paseo.mjs).

Además se repitieron los accesos del paseo, la arena y las vistas de barrio a 15, 30 y 60 fps, esta vez con tráfico. Los 21 casos en el mapa incluido y los 15 del plano aproximado llegaron, se sentaron en la silla elegida y completaron la vuelta.

#### Los gestos de las dos mesas

Por la mañana las parejas beben y miran alrededor. A partir de las 9 h se anima la conversación de forma gradual. Entre las 15 y las 20:30 las dos personas de cada mesa se turnan para hablar, asienten y acompañan la frase con la mano izquierda. El gesto se apaga al llegar a las 23:30. Los horarios son ficticios. El jugador puede girar la cámara desde la mesa central. La escena usa los mismos cuatro personajes, tazas, sillas y sombras. La hora sigue el reloj de la partida. Repetir el dibujo desde otra cámara conserva la postura del mismo instante.

Para comprobar la muñeca se probaron las cuatro figuras a las 8, 11:12, 17 y 21:30. Durante el gesto se siguió la mano a 30 fps. El mayor giro entre muestras fue de 3,62 grados y la velocidad máxima de 0,57 m/s. En fotogramas alternos se comprobaron 683.616 posiciones de vértices del lado izquierdo sobre el tablero. La menor separación fue de 2,3 mm. Las [pruebas de los gestos](../tests/barrios.test.mjs) verifican los turnos, la posición de la taza durante el sorbo y la transición entre dos horas de la partida.

En `75f11cd` se conservan las coordenadas necesarias para los ojos y los labios. Cada cara usa de 155 a 167 puntos móviles de los 468 de la malla. Se compararon los búferes de los 16 rostros en 360 instantes a 30 fps y con tres intensidades de voz. Coincidieron los 17.280 estados byte a byte con los anteriores. La mediana de siete lotes de 111.328 llamadas con voz, incluida la copia de los vértices a un búfer local, pasó de 3,56 a 0,89 µs por llamada en el hilo de Node. En cuatro parejas de mediciones con recogida de memoria, seis juegos de 16 rostros por lote, la mediana de memoria retenida por juego pasó de 1.142 a 596 KiB. Se sumaron la memoria dinámica y los búferes de JavaScript. Quedaron fuera las copias del controlador gráfico.

La boca se anima en función de la distancia y de la altura de la imagen. Si el desplazamiento de los labios ya es menor que un píxel se conserva el gesto de los brazos y el parpadeo. Para aislar el trabajo de los cuatro vecinos, ejecutar `node tools/medir-terraza.mjs`. La prueba usa el motor por software, una cámara en la mesa central y siete lotes de 1.380 fotogramas por hora y perfil, alternando el orden tras el calentamiento.

| Perfil | Piezas por fotograma | Triángulos por fotograma | Actualizaciones por lote, 8 → 17 h | CPU de animación por fotograma, 8 → 17 h |
| --- | ---: | ---: | ---: | ---: |
| Fluido · 477 × 268 | 64 | 46.432 | 362 → 362 | 62,12 → 61,41 µs |
| Equilibrado · 648 × 364 | 64 | 46.432 | 362 → 567 | 62,44 → 66,14 µs |

Se midió el tiempo de CPU del hilo que prepara los personajes. En Equilibrado, el movimiento de los labios supuso unos 0,004 ms más por fotograma. Quedan fuera la rasterización y el resto de la escena.

#### En la terraza y en el cruce

Para elegir el cruce se contó el tráfico a menos de 30 m cada medio segundo durante 40 s a las 17 h, con calidad Equilibrado. En la cartografía incluida se probaron Playmar, Isla Cristina, las Tres Torres, Santa Clara, Dayma y la salida oriental. La mayor media se dio en la salida de Isla Cristina al paseo, con 6,1 personajes de media y un máximo de ocho entre peatones, ciclistas y usuarios de patinete, incluidos los que estaban parados. No pasaron coches dentro de ese radio durante la muestra. En el plano aproximado se probaron cuatro accesos y la mayor media fue de 1,89 en el extremo de poniente. Estos recuentos corresponden al tráfico generado por el juego.

En el ordenador de desarrollo se abrió el café en Chromium sin conexión con la cartografía incluida, Ahorro a 30 fps, tráfico, cámara estable y vista en primera persona. Se comparó el mismo trazado de GPS antes y después de incorporar las conversaciones y el cambio en los rostros. La primera medición se hizo a las 17 h desde la silla central mirando hacia la mesa de poniente. Después se visitó el cruce de Isla Cristina en X = 1.322,82 y Z = 1.598,61, mirando hacia Santa Clara. En cada sitio se esperó a que se cargara la vista y se midieron 30 s de giro suave de cámara.

Los tiempos se dan en ms. **Personajes** mide la preparación de la vista del tráfico, incluidos los vecinos. El tiempo de trabajo la incluye. **Dibujo o envío** mide lo que tarda la llamada de dibujo en volver al hilo de JavaScript. Por software se usó un núcleo y una ventana de 896 × 504, con dibujo a 477 × 268 o 648 × 364. WebGL 2 usó la gráfica integrada del PC con pantalla táctil emulada de 812 × 375 y dos núcleos con un tope conjunto del 120 % de uno. Se mantuvo una única instancia, con prioridad baja, un límite de 1.700 MiB para el navegador y sin intercambio.

| Escena · motor · perfil | fps | Mediana | p95 | p99 | Máximo | >50 ms / total | Trabajo | Personajes | Dibujo o envío |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Terraza · software · Fluido | 30,00 → 30,00 | 33,3 → 33,3 | 36,1 → 36,1 | 44,1 → 45,5 | 58,7 → 54,4 | 4/900 → 3/900 | 18,46 → 18,68 | 0,26 → 0,28 | 16,51 → 16,72 |
| Terraza · software · Equilibrado | 29,72 → 30,01 | 33,2 → 33,0 | 35,9 → 36,4 | 51,6 → 47,5 | 140,2 → 60,3 | 9/891 → 8/900 | 26,95 → 26,83 | 0,27 → 0,27 | 25,13 → 24,98 |
| Terraza · WebGL 2 · Fluido | 29,98 → 29,98 | 33,2 → 33,2 | 37,5 → 37,8 | 38,9 → 39,2 | 51,6 → 50,2 | 1/900 → 1/899 | 3,63 → 3,86 | 0,48 → 0,53 | 0,60 → 0,73 |
| Terraza · WebGL 2 · Equilibrado | 29,99 → 29,99 | 33,4 → 33,4 | 38,4 → 38,4 | 39,8 → 41,1 | 52,0 → 49,1 | 1/900 → 0/900 | 4,94 → 5,71 | 0,56 → 0,64 | 1,00 → 1,14 |
| Cruce · software · Fluido | 29,81 → 29,84 | 33,4 → 33,3 | 36,9 → 36,0 | 45,9 → 47,3 | 92,8 → 88,1 | 6/894 → 5/895 | 17,30 → 16,97 | 0,26 → 0,25 | 14,83 → 14,65 |
| Cruce · software · Equilibrado | 29,98 → 29,71 | 33,3 → 33,3 | 35,1 → 35,7 | 44,7 → 45,7 | 56,8 → 134,2 | 4/899 → 5/891 | 25,09 → 25,65 | 0,21 → 0,25 | 23,06 → 23,42 |
| Cruce · WebGL 2 · Fluido | 30,00 → 30,00 | 33,3 → 33,2 | 35,0 → 37,7 | 36,4 → 39,0 | 39,5 → 43,2 | 0/900 → 0/900 | 2,53 → 3,89 | 0,29 → 0,46 | 0,39 → 0,69 |
| Cruce · WebGL 2 · Equilibrado | 30,01 → 29,95 | 33,3 → 33,1 | 38,0 → 39,1 | 39,3 → 40,9 | 40,3 → 72,4 | 0/900 → 1/898 | 4,23 → 5,42 | 0,44 → 0,56 | 0,76 → 1,00 |

En las cuatro partidas de la versión anterior por software se contaron 23 intervalos de más de 50 ms entre 3.584. Ahora se contaron 21 entre 3.586. En WebGL 2 fueron 2 de 3.600 y 2 de 3.597. El trabajo medio por fotograma pasó de 21,94 a 22,03 ms por software y de 3,83 a 4,72 ms en WebGL 2. Ni el tráfico ni la actividad del resto del equipo fueron idénticos entre partidas. En el cruce en Equilibrado por software, por ejemplo, se enviaron 353 piezas de media en la primera versión y 349 en la segunda.

En Equilibrado por software hubo tres intervalos largos seguidos en ambas versiones. En la primera ocurrieron en la mesa, con un máximo de 140,2 ms, y en la segunda en el cruce, con un máximo de 134,2 ms. De esos picos, el dibujo ocupó 113,7 y 97,7 ms, y los personajes 0,6 y 0,4 ms. Parte de las mediciones coincidió con otra compilación del proyecto.

#### Los mismos instantes con y sin conversación

En la misma versión y a las 17 h se inmovilizó el tráfico y se repitió cada instante del giro de cámara, una vez con las conversaciones y otra solo con los sorbos. Se alternó qué dibujo iba primero. Se descartaron 55 parejas de calentamiento. De las 415 siguientes se compararon solo las parejas con la misma hora, posición, dirección de la mirada y cantidad de piezas y sin sectores pendientes de cargar en ninguno de los dos dibujos. La simulación se mantuvo detenida entre los dos dibujos. La tabla muestra tiempos de trabajo en ms, sin contar la espera entre fotogramas.

| Equilibrado en la terraza | Parejas que cumplen las condiciones | Trabajo medio | Trabajo p95 | Personajes, media | Dibujo o envío, media |
| --- | ---: | ---: | ---: | ---: | ---: |
| Software | 414 | 26,651 → 26,252 | 27,8 → 27,9 | 0,284 → 0,243 | 25,579 → 25,161 |
| WebGL 2 | 319 | 4,897 → 5,003 | 6,4 → 6,6 | 0,883 → 0,898 | 1,603 → 1,659 |

Al activar los gestos, el trabajo medio con la gráfica integrada aumentó 0,106 ms. El aumento de 0,89 ms observado en el conjunto de las cuatro partidas con tráfico no se reprodujo en su totalidad. En el motor por software influyeron varios valores extremos. La mediana de la preparación de personajes se mantuvo en 0,2 ms por software y en 0,9 ms con WebGL 2. Falta repetir las mediciones en un teléfono físico y un PC de gama baja.

#### Del paseo a la silla central y vuelta

Se abrió el HTML de diagnóstico sin red en Chromium con tráfico y el perfil Fluido. Se siguieron los puntos del GPS con los controles de marcha y se usó la acción de la interfaz para sentarse y levantarse. Se regresó por los mismos puntos en sentido contrario.

| Plano | Dibujo y acción en la terraza | Ida por cada acceso | Mayor separación al volver al origen | Pico de la prueba |
| --- | --- | ---: | ---: | ---: |
| Mapa incluido | WebGL 2, botón táctil emulado | 67,35 y 77,08 m | 10,8 cm | 1.258 MiB |
| Plano aproximado | Software, tecla F | 82,86 y 65,79 m | 6,0 cm | 755 MiB |

Se eligió la silla central en las cuatro llegadas, sin excepciones de JavaScript ni peticiones externas. El pico es el del grupo de procesos del navegador y su controlador. En ambas versiones también se cambió de cámara sentado, se dejó la mesa y se volvió a ocupar. Las pruebas de interacción automatizan la dirección de la marcha. Queda por comprobar la precisión de un dedo sobre una pantalla física.

#### Qué pasó durante los picos del cruce

Se repitieron los dos giros de 30 s por software en Equilibrado con el registro de V8 activado. El navegador, la página y el controlador compartieron el límite de CPU. Se mantuvo la misma versión en las dos pruebas.

| CPU disponible para todos los procesos | Lugar | fps | Intervalos de más de 50 ms | De más de 75 ms | Máximo |
| --- | --- | ---: | ---: | ---: | ---: |
| Un núcleo | Terraza | 29,50 | 12 de 885 | 6 | 139,2 ms |
| Un núcleo | Isla Cristina | 29,73 | 7 de 892 | 3 | 138,0 ms |
| Dos núcleos con un tope conjunto del 120 % de uno | Terraza | 29,06 | 38 de 871 | 0 | 73,3 ms |
| Dos núcleos con el mismo tope | Isla Cristina | 29,24 | 21 de 877 | 0 | 69,7 ms |

Con un núcleo, en los dos intervalos más largos hubo tres hilos de V8 buscando objetos que seguían en uso. Sumaron unos 93 y 95 ms de CPU dentro de esos intervalos. En el de la terraza, el trabajo del fotograma duró 128,85 ms de reloj y consumió 27,88 ms de CPU en el hilo del juego. Atribuir toda la demora al dibujo sobreestimaría el tiempo que pasó ejecutándose.

Al poder usar dos núcleos desaparecieron los picos de más de 75 ms, pero hubo más intervalos de 50 a 75 ms. El reparto de los hilos influye en la prueba. Para comparar cambios del juego hay que mantener la misma configuración y contar también los intervalos largos. Estas pruebas no fijan los núcleos ni alteran la gestión de memoria en el juego que se distribuye.

También se ensayó otra prueba de visibilidad en el motor por software, sin incorporarla al juego. Se comparó el descarte de una malla completa y el descarte por bloques de ocho grupos de triángulos. En 126 fotogramas de giro del Anexo, Pelayo y la playa por la noche, los colores y la profundidad coincidieron. Con la primera variante el tiempo medio de CPU pasó de 29,99 a 29,07 ms en el Anexo, de 20,01 a 20,38 ms en Pelayo y de 23,88 a 24,40 ms en la playa. La segunda añadió alrededor del 12,5 % a los límites almacenados y tampoco ahorró tiempo en la playa. Se conserva el descarte por grupos actual.

#### Matrices de las articulaciones

En `4ebd6ab`, cada postura escribe los giros y el punto de apoyo en la matriz que se entrega al motor. La cometa, las manos y el resto de las articulaciones reutilizan la función `basis` para escribir los tres ejes y el origen en sus columnas. Cada matriz sigue teniendo sus propios datos, por lo que un movimiento de la mano no mueve el codo que ya se ha dibujado.

Se compararon los 64 bytes de cada matriz con los de `60a49ab`. Coincidieron 16.384 posturas y 16.384 articulaciones, con giros positivos y negativos, vectores de precisión simple, puntos coincidentes y ejes paralelos. La semilla fue 29122026. Las [pruebas de animación](../tests/animacion.test.mjs) comprueban además el sentido de los giros, la posición del origen y la independencia de dos matrices.

| Operación | CPU anterior | CPU actual | Memoria asignada por el ensayo antes | Ahora |
| --- | ---: | ---: | ---: | ---: |
| Postura | 233 ns | 122 ns | 834 B | 421 B |
| Articulación | 522 ns | 244 ns | 2.354 B | 1.117 B |

Medianas de ocho series alternadas de 32.768 llamadas en Node.js 22.23.2. Se midió el tiempo de CPU del hilo principal en un núcleo limitado al 35 %. La memoria se estimó en otra pasada con el muestreador del inspector de V8, con un intervalo de 8 KiB e incluyendo objetos ya recogidos. Las cifras incluyen el recorrido de los datos de prueba. Miden las asignaciones por llamada y no equivalen a la memoria que queda ocupada ni al tiempo de un fotograma.

#### Distancia a cada cara en el motor por software

Se reprodujeron tres giros de cámara a partir de las mismas mallas y texturas. El ensayo mantuvo el orden en que se envían las caras, la hora, las luces y el tráfico. En cada imagen se compararon tanto el color como la profundidad de todos los píxeles. En el Anexo y Pelayo la resolución fue de 477 × 268. En la playa, de 648 × 364. Las 27.566.064 posiciones comparadas coincidieron en ambos valores.

En `37921e5`, el motor conserva la profundidad en un número de doble precisión que reutiliza para iluminar la siguiente cara. En las caras recortadas se sigue usando la distancia de los puntos visibles. Esto evita que V8 tenga que crear objetos al pasar el valor de una función a la otra. Se mantiene la niebla por distancia y no cambia la resolución ni el alcance de la vista.

| Escena | Imágenes | CPU por imagen antes → después | Asignaciones por imagen antes → después |
| --- | ---: | ---: | ---: |
| Anexo | 54 | 32,124 → 31,371 ms | 342,4 → 27,3 KiB |
| Pelayo | 62 | 19,157 → 19,299 ms | 279,8 → 116,6 KiB |
| Playa de noche | 54 | 24,289 → 24,275 ms | 485,4 → 261,4 KiB |

Son medias de CPU del hilo de Node.js con el 35 % de un núcleo. Se prepararon las mismas vistas en cada motor y se alternó el orden de dibujo. En otra tanda se muestreó la memoria con un intervalo de 8 KiB. En Pelayo el tiempo medio aumentó 0,142 ms. La mejora que se repite en los tres lugares es la reducción de las asignaciones temporales.

**Con tráfico en el navegador.** Se repitió el giro en la silla central y después en Isla Cristina, con el plano incluido a las 17 h y el perfil Equilibrado por software a 648 × 364. Chromium tuvo un solo núcleo y 1.700 MiB de memoria sin intercambio. Tras un calentamiento se muestrearon las asignaciones de JavaScript durante 16,1 s en cada lugar, con un intervalo de 32 KiB e incluyendo objetos ya recogidos.

| Escena | MiB/s antes → después | Imágenes antes → después | Memoria de JavaScript al final antes → después |
| --- | ---: | ---: | ---: |
| Terraza | 28,6 → 20,2 | 482 → 482 | 211 → 211 MiB |
| Isla Cristina | 24,5 → 18,2 | 482 → 483 | 211 → 211 MiB |

La segunda versión incluye también las matrices de `4ebd6ab` y la carga por etapas. No quedó trabajo de construcción pendiente en las muestras. El pico del grupo de procesos pasó de 1.191 a 1.202 MiB. La bajada de las asignaciones no redujo el pico ni la memoria de JavaScript al final de las dos escenas.

### Entrada en la partida · 29 de diciembre de 2026

#### Lectura del plano sin bloquear la pantalla

La versión portátil lleva el mapa de `assets/almeria.json.gz`. Las calles y los edificios ocupan dos listas consecutivas dentro del archivo. En `5a7f080`, el lector descomprime el plano en bytes y cede el hilo entre grupos de objetos completos de unos 896 KiB. Lee por separado el resto del callejero, el relieve y la ortofoto. Tampoco hace falta guardar todos los datos descomprimidos en un segundo archivo temporal en memoria. La versión web sigue leyendo el relieve por separado y pidiendo la ortofoto solo cuando se usa.

Si el orden de los datos es diferente o un nombre contiene el separador entre objetos y se corta a mitad de una cadena, sigue disponible el lector general. La validación del resultado es común a ambos caminos. Las [pruebas del lector](../tests/leer-plano.test.mjs) incluyen caracteres acentuados y multibyte, una lista anidada, campos fuera de rango y un fichero truncado.

Para repetir la prueba, ejecutar `npm run web` y después `node --expose-gc --v8-pool-size=1 tools/medir-lectura.mjs`. Se abre un plano cada vez y se comprueba que al volver a escribir el JSON se obtienen los mismos bytes. El ensayo empieza con los bytes descomprimidos. Deja fuera el tiempo de descomprimir, las esperas, la validación y la construcción de la ciudad.

En Node.js 22.23.2, con un núcleo limitado al 50 % y 500 MiB sin intercambio, se alternaron cinco lecturas de cada tipo. Se dan las medianas de tiempo de CPU del hilo lector. La última columna es el mayor tiempo individual de los cinco intentos.

| Plano | Lectura | Tramos | Total | Mayor tramo | Máximo observado |
| --- | --- | ---: | ---: | ---: | ---: |
| HTML | Completa | 1 | 190,03 ms | 190,03 ms | 191,68 ms |
| HTML | Por tramos | 20 | 184,14 ms | 27,91 ms | 29,25 ms |
| Web | Completa | 1 | 87,74 ms | 87,74 ms | 88,29 ms |
| Web | Por tramos | 13 | 77,86 ms | 8,57 ms | 9,02 ms |

#### Cómo leer el desglose de la carga

Solo se mide en `Almeria-fluidez.html`. Desde la raíz, `npm run medir` genera esa copia y `Almeria-informes.html`. Para comparar dos sesiones en el mismo aparato, usar el mismo plano, perfil gráfico, hora, tráfico y punto de partida. Si se quiere evaluar la primera apertura, comenzar en un perfil del navegador sin caché del juego. Volver a abrir el mismo archivo para repetir con la caché preparada.

| Medida | Intervalo de tiempo |
| --- | --- |
| Preparación | Desde que se abre la página hasta que empieza a trazarse la red de calles. Incluye la lectura de la página, el plano y las texturas. |
| Ciudad | Desde la red de calles hasta que empieza a prepararse el escenario. Incluye el relieve, los edificios, los árboles y las señales. |
| Escenario | Hasta llegar al barrio inicial. Incluye los lugares singulares, el mobiliario y la preparación del tráfico. |
| Primera vista | Desde la llegada al barrio hasta que desaparece la pantalla de carga. |
| Hasta el siguiente dibujo | Desde que desaparece esa pantalla hasta que se envía la imagen siguiente. Incluye la espera del navegador y la simulación. La gráfica puede seguir trabajando después del envío. |

Las cuatro primeras cifras suman el tiempo de apertura antes de redondear. El siguiente dibujo se mide aparte. Para observarlo, esperar a que el juego se mueva antes de abrir un panel. Abrir la pausa de inmediato, empezar en un menú o cambiar de aplicación antes de ese dibujo puede dejar la casilla vacía. Para medir la respuesta a **W**, anotar también cuándo aparece **1 m**. La espera del siguiente dibujo por sí sola no indica cuándo se pulsó una tecla.

En la copia de diagnóstico, el menú de pausa indica también la etapa en la que empezó la tarea más larga. En **Desglose de la carga**, el [comparador](../tools/visor-fluidez.html) muestra el número de pausas de más de 50 ms y la mayor de cada etapa. Cada barra representa esa duración. Los recorridos A y B usan la misma escala. Un cero indica que no se registró ninguna pausa de más de 50 ms en ese tramo. Un guion indica que falta la medición.

Para localizar las pausas, la preparación se divide en **Apertura** y **Recursos**. La apertura comprende la lectura de la página y el arranque del programa hasta que empieza a funcionar el medidor. En ese momento ya se han solicitado los primeros recursos. Las tres marcas siguientes se toman de la barra de carga. Las marcas son aproximadas y una tarea puede abarcar varias etapas. Se cuenta una sola vez en la etapa en la que empezó, aunque el navegador la notifique después. Si continúa cuando se oculta la pantalla de carga, se descuenta el tiempo que ya pertenece a la partida.

Si el navegador no ofrece el recuento de tareas largas se mantienen los tiempos de las etapas. Si faltan marcas, el contador conserva el total sin atribuirlo a etapas. El [lector](../tools/leer-fluidez.mjs) admite informes anteriores y comprueba la suma de las duraciones, el número de pausas y su máximo. Solo se guardan las cifras al pedir el archivo. El historial de tareas y las direcciones quedan fuera del informe.

Para comprobar el recuento y la compatibilidad, ejecutar `node --test tests/fluidez.test.mjs`. Se revisó el visor sin conexión en Chromium, con informes nuevos y anteriores a esta versión y con archivos incompletos. Se comprobó que la tabla cabía en 320, 360, 390, 755 y 1.280 píxeles de ancho y que un archivo erróneo conservaba las cifras del informe anterior.

#### Consultas a fachadas y patios

Desde `308d043`, al consultar un punto de la calle, `City.buildingAt` comprueba primero los límites horizontales del edificio. Si hay que medir la distancia al perímetro, descarta los lados que están por completo fuera del alcance. La proyección sigue usando los mismos extremos, el mismo orden y el radio original. El descarte previo deja un margen de una cienmillonésima de metro para respetar el redondeo en una esquina.

Durante la construcción se comparó cada respuesta con la de la versión anterior en ese mismo instante. Las 755.178 consultas del mapa incluido y las 226.448 del plano aproximado coincidieron, incluida la identidad del edificio devuelto si había varias paredes. En una segunda prueba se repitieron esas coordenadas, radios y alturas sobre la ciudad ya terminada. La ocupación puede cambiar entre el arranque y el final porque se añaden fachadas y monumentos.

| Plano | Antes | Solo cambiar el orden de las comprobaciones | Con descarte de lados | Ahorro de CPU |
| --- | ---: | ---: | ---: | ---: |
| Mapa incluido | 483,33 ms | 403,17 ms | 364,78 ms | 24,5 % |
| Aproximado | 65,50 ms | 57,19 ms | 51,76 ms | 21,0 % |

Medianas de siete pasadas con orden rotatorio en Node.js 22.23.2. Se midió el tiempo de CPU del hilo que consulta los edificios, limitado al 70 % de un núcleo. El límite de memoria fue de 1.050 MiB sin intercambio. La tabla excluye la construcción de la ciudad y la preparación del ensayo.

Con esquinas de coordenadas redondeadas al centímetro se probaron radios iguales a la distancia calculada y los dos números representables inmediatamente a cada lado. En 1.215.000 consultas, el primer descarte sin margen produjo diferencias en 10.818 de ellas. Con el margen coincidieron todas. Las [pruebas de pasajes](../tests/pasajes.test.mjs) cubren un retranqueo, la distancia exacta a un patio, el ancho de un paso y la altura del edificio.

#### Ortofoto de la partida sin conexión

En `6ddc6b5`, el motor por software prepara el mosaico de 2.048 × 2.048 en dos filas de fotos y devuelve el control al navegador antes de leer el lienzo y de generar las versiones pequeñas. El horizonte cambia cuando la textura está completa y si el plano sigue activo. Una petición repetida de las mismas fotos no inicia otro mosaico. Si falla la lectura se puede reintentar. WebGL 2 mantiene la subida del lienzo de 3.072 × 2.048 directamente a la gráfica.

En Chromium se compuso la misma imagen con el procedimiento anterior y se recalcularon sus seis niveles reducidos. Coincidieron los 5.592.064 píxeles de los siete tamaños. En la llegada a Carrefour había 33 sectores del horizonte en software y 45 con WebGL 2. Desde el mapa se alternó dos veces la vista aérea y se volvió a la partida sin conexión. Las [pruebas de ortofoto](../tests/ortofoto.test.mjs) cubren la sustitución de un mosaico en curso, la petición repetida y el error del lienzo.

Se ensayó adelantar la apertura de las cuatro fotos del IGN antes de preparar el tráfico o de construir el escenario. Se realizaron dos parejas de aperturas en frío y con caché por variante. La prueba comenzó en Carrefour con el plano incluido, el motor por software, calidad Fluido, controles de teclado y tráfico. Resolución de dibujo de 477 × 268 en una ventana de 896 × 504. Chromium estaba limitado a un núcleo y 1.700 MiB sin intercambio. La copia de diagnóstico llevaba marcas de tiempo adicionales en el código de carga.

| Inicio de la lectura de fotos | Primera vista | Primer dibujo tras retirar la carga | Hasta ver 1 m desde W | Pico del grupo de procesos |
| --- | ---: | ---: | ---: | ---: |
| Al vincular el mapa, como en la versión anterior | 1.160,5 ms | 129,1 ms | 467,9 ms | 1.351 MiB |
| Antes del tráfico | 1.094,5 ms | 120,4 ms | 528,7 ms | 1.347,5 MiB |
| Antes de construir el escenario | 974,5 ms | 120,0 ms | 529,9 ms | 1.361,5 MiB |

Son medianas de cuatro aperturas y, para la última columna, de dos parejas. En las doce aperturas la textura se instaló antes de crear el primer sector del horizonte. Adelantar la lectura acortó la primera vista pero desplazó parte del trabajo a la etapa anterior. En estas pruebas aumentó la mediana de tiempo hasta ver **1 m**. Se mantiene la lectura al vincular el mapa.

#### Aperturas del juego con el mapa incluido

Se compararon las compilaciones de producción de `60a49ab` y `5787927` antes de cambiar las colisiones. Se usó Chromium sin conexión exterior, limitado a un núcleo y 1.700 MiB sin intercambio. La versión web se sirvió desde el propio equipo. El HTML portátil se abrió como archivo. En ambos casos se entró a pie en Carrefour con `?real&offline&inicio&cpu`, tráfico, las 17 h y calidad Fluido. Se dibujaron 477 × 268 píxeles en una ventana de 896 × 504. Se midió hasta que desapareció la carga y, manteniendo **W** desde ese instante, hasta que el contador marcó **1 m**.

Cada fila indica la mediana de dos ensayos por versión. En cada pareja se abrió un perfil nuevo de navegador y se repitió la misma dirección con la caché preparada. Se alternó el orden de las dos versiones. Los tiempos se expresan en milisegundos.

| Soporte y apertura | Hasta poder jugar | Lectura JSON más larga | Primer dibujo tras W | Hasta ver 1 m tras W |
| --- | ---: | ---: | ---: | ---: |
| HTML en frío | 14.220 → 14.081 | 142,3 → 28,6 | 129,4 → 123,7 | 526,7 → 534,2 |
| HTML con caché | 13.473 → 13.145 | 94,6 → 23,7 | 120,0 → 233,3 | 536,3 → 580,3 |
| Web en frío | 13.974 → 13.645 | 78,0 → 21,6 | 127,2 → 126,6 | 519,1 → 521,5 |
| Web con caché | 10.712 → 10.624 | 47,1 → 10,6 | 121,8 → 126,2 | 546,8 → 543,7 |

La lectura más larga de la ortofoto del HTML pasó de 59,9 a 9,9 ms en frío y de 92,4 a 8,4 ms con caché. Los tiempos de entrada mejoran en estas cuatro muestras, pero la primera respuesta del HTML con caché varía mucho. En una reapertura hubo una tarea de 329 ms justo después de pulsar **W**. Los dos tiempos hasta completar el siguiente dibujo fueron 339,1 y 127,4 ms. Se repitió esta condición en la [prueba del primer paso](#primer-paso-tras-la-carga--30-de-diciembre-de-2026) y se midió también la distancia sin redondear.

En `5787927`, se guardaron dos veces los mismos informes de 30 segundos y se compararon en el visor sin conexión. El de software tenía 891 intervalos y el de WebGL 2 con pantalla táctil emulada, 900. Se probó también una pareja con un informe antiguo. El desglose aparece solo en la columna que lo contiene. Se comprobaron siete tamaños de ventana, la lectura con las flechas y el tacto, la retirada de archivos y la interrupción de una sesión.

### Contacto del coche con los peatones · 29 de diciembre de 2026

#### Del primer contacto a la vuelta a la acera

Al entrar en contacto, el giro puede llevar una de las esquinas de la carrocería contra una persona aunque se pueda avanzar en línea recta. Antes se descartaba ese caso. Los vecinos que saludan tampoco recibían el impulso. Y al mantener el acelerador, una sola caída podía provocar hasta 17 eventos de choque en el ensayo de la explanada.

- **Coche y peatón.** Desde `c4c39ff`, se usa la velocidad en el punto de contacto junto con la normal, el movimiento a pie, la masa y la inercia del coche. El roce de una esquina y el golpe de frente producen desplazamientos distintos. Por debajo de 2,2 m/s de acercamiento de la carrocería se conserva la maniobra lenta sin derribo.
- **Caída.** El cuerpo gira sobre la cadera, recibe parte del impulso hacia un lado, sube, cae y pierde velocidad al deslizar. La huella se alarga con la inclinación. Un contacto sostenido deja que termine la caída. El coche frena si vuelve a alcanzar a la persona. Junto a una pared se busca espacio para la cabeza y los pies. Se conservan los obstáculos fijos, incluidos los carritos.
- **Vuelta al paseo.** La persona se incorpora sin sufrir daños y retoma su camino. En `91600ca` los vecinos dejan de hablar durante la caída y vuelven andando al punto de saludo cuando queda libre. Cambiar el ajuste de tráfico durante la caída conserva al vecino. Las figuras de las pistas deportivas mantienen sus actividades propias.
- **Coches aparcados.** En el plano aproximado, a 60 fps, un peatón de la avenida Federico García Lorca se detenía a 88 cm de donde se había levantado. Al intentar rodear la puerta se usaba el ancho general de 1,88 m pese a que el coche medía 1,686 m. Desde `f96c73d` se comprueba la carrocería de cada modelo en el barrido del paso. Se mantienen los sondeos de los otros obstáculos.

#### Cómo repetir los choques en la calle

Desde la raíz, ejecutar cada plano por separado. [La prueba](../tools/medir-caidas.mjs) de `c10ef38` busca cinco calles con espacio para el coche y una salida a pie. El jugador conduce el mismo coche y frena en la aproximación. Se conserva el viandante que cruza y se retira el tráfico de paso para evitar interferencias entre ensayos. La física usa los subpasos del juego. En cada calle se prueban cuatro velocidades a 15, 30 y 60 fps. El alcance se mide desde el punto de contacto, descontando el paso que el peatón haya podido dar para apartarse.

```bash
node tools/medir-caidas.mjs
node tools/medir-caidas.mjs --local
```

| Velocidad de partida | Alcance horizontal | Mayor diferencia por tasa en la misma calle | Mínimo recorrido tras levantarse |
| --- | ---: | ---: | ---: |
| 4 m/s | 1,54–1,62 m | 6 cm | 10,56 m |
| 8 m/s | 5,39–5,42 m | 3 cm | 9,16 m |
| 14 m/s | 10,57–10,58 m | < 1 cm | 9,45 m |
| 24 m/s | 13,16–15,00 m | < 1 cm | 8,69 m |

Resultados redondeados al centímetro, con Node.js 22.23.2. Los 120 ensayos duraron 13 segundos simulados cada uno. Hubo un impacto por ensayo, apoyo en el suelo, recuperación y vuelta a la marcha. Los obstáculos acortan el recorrido. La prueba incluye Mediterráneo, Manuel Azaña y Federico García Lorca en ambos planos. También se ensayaron Sierra de Cabo de Gata y Madre María Aznar en la cartografía incluida, la carretera de Cabo de Gata y Padre Méndez en el plano aproximado.

Con los vecinos se probaron 45 contactos en el mapa incluido y 36 en el aproximado. Se eligieron solo los accesos por los que cabía el coche. Si el coche se queda encima del destino de la vuelta, la persona espera fuera de la carrocería. Al dejar libre el paso, todos los vecinos pudieron volver a su sitio. En Chromium se repitió la escena del vecino del reloj del Zapillo en WebGL 2 con tacto emulado y por software, en el mismo PC. A 8 m/s se registró un único contacto en cada motor y 5,55 m de desplazamiento máximo. A los 12 segundos había vuelto a su posición y al saludo.

En `98c6971` las manos se abren al caer de frente y las palmas se orientan al suelo al empujar. Se comprobaron los vértices de 17.640 posturas de 15 modelos y 11.760 con casco. En suelo llano, el punto más bajo quedó entre 19 mm por debajo y 16 mm por encima del apoyo previsto. Las [pruebas de animación](../tests/animacion.test.mjs) incluyen también el vuelo y la orientación de la muñeca. Las [pruebas de golpes](../tests/golpes.test.mjs) cubren marcha atrás, giro, frenada, aceleración sostenida y pared. La [prueba del lateral del compacto](../tests/colisiones.test.mjs) conserva el caso de la plaza estrecha.

La batería completa en `c10ef38` pasó las 2.201 pruebas, sin fallos ni omisiones, en 416 segundos con un límite del 75 % de un núcleo e intercambio desactivado para la prueba.

#### Plazas y paseos

En `b345d6e` se separó a los paseantes de quienes empujan un carrito. Antes, a ambos les correspondía la respuesta de un obstáculo fijo. Los carritos conservan ese comportamiento. El resto de paseantes recibe el impulso igual que quien cruza una calle. Al levantarse, la persona localiza la recta o el giro más cercano de su recorrido y comprueba el trayecto antes de echar a andar. Si alguien pasa por delante, puede rodearlo. Cuando no puede pasar espera y vuelve a comprobarlo a los 0,4 s.

- En una explanada se probaron cuatro orientaciones del recorrido, tres puntos de partida, cuatro velocidades y tres tasas de dibujo. En los 144 contactos a pie hubo una sola caída y la persona volvió a caminar al retirar el coche. Se mantuvieron como obstáculos los 84 casos con carrito en los que cabía el vehículo. En otros 60 el carrito ya ocupaba el punto de partida y el juego evitó que apareciera.
- En el ensayo junto a la pared se variaron la distancia al muro, el punto de contacto sobre el morro y la velocidad. Se probaron peatones de la calle, del paseo y del vecindario. En las 1.488 caídas de la primera revisión, el mayor solapamiento entre las huellas en el suelo pasó de 149 a 9,1 mm o menos. Después de ajustar el umbral relativo en `12ba0ed` hubo 1.440 caídas en 1.512 aproximaciones, con un solapamiento máximo de 10,1 mm. La huella no atravesó la pared en ninguna de las dos revisiones. El barrido del coche reserva la longitud que va a ocupar el cuerpo al tumbarse. En una esquina estrecha se busca una orientación paralela al muro.
- Al retirar el coche de dos pasos estrechos del paseo de la Universidad se comprobó que la misma persona volvía a caminar, a 15, 30 y 60 fps. En la prueba lateral, la marcha atrás podía acabar en un segundo golpe del coche contra el mobiliario. Se cuentan por separado los eventos de sonido y las caídas.

#### Apoyo en pendientes

Desde `d3a34a0` el cuerpo y la sombra siguen la inclinación del terreno. La simulación mide cuatro puntos cuando cambia el lugar de apoyo. Mientras la persona permanece en el suelo, las distintas cámaras comparten el cálculo. Al volver a ponerse de pie recupera la vertical. Fuera del paseo, el suelo pasa de la baldosa a la cota del terreno. En el caso más acusado, junto a la playa, continuar con la cota del paseo sobre la arena daba 1,18 m de diferencia.

Con pendientes de hasta el 18,1 % se revisaron las posiciones de los vértices en 17.640 posturas de 15 modelos y 11.760 con casco. El punto más bajo se mantuvo entre 19 mm por debajo y 17 mm por encima del plano de apoyo. Las pruebas de animación comprueban también que la sombra se inclina con el suelo y que un piso a otra altura no hace girar el cuerpo.

En 144 escenas del plano incluido se midió el suelo cada 15 cm entre los dos extremos del cuerpo, hasta 90 cm a cada lado del centro, y a lo ancho hasta 30 cm por lado. Al aplicar la pendiente en los ejes del cuerpo y repartir el desnivel del bordillo entre altura y giro, la penetración máxima del plano de apoyo pasó de 176 a 37 mm. En un borde irregular puede quedar un extremo en el aire. La separación máxima bajó de 169 a 123 mm, aunque los casos con 40 mm o más de separación pasaron de 12 a 18. Estas cifras miden el plano bajo el cuerpo. Las de los vértices se obtuvieron sobre pendientes uniformes.

#### Velocidad relativa y esquina del paragolpes

Desde `12ba0ed` se acota el primer contacto de las dos huellas. Se calcula la normal en ese punto y se descuenta el paso de la persona al medir la velocidad relativa. El umbral es de 2,2 m/s tanto para el acercamiento de la carrocería como para el cierre entre los dos cuerpos. El impulso determina el giro y la elevación. En el deslizamiento cuenta además la velocidad que llevaba la persona. El coche conserva la fracción de velocidad en la dirección que controla el conductor.

- Cuando el peatón avanza a 1,65 m/s y el coche lo alcanza por detrás a 2,4 m/s, el coche se detiene sin derribarlo. A 8 m/s de partida se midieron 5,09 m de avance del peatón en el sentido de la marcha, 5,35 m si estaba quieto y 5,55 m si caminaba de frente al coche. La prueba se hizo en una explanada, cerca del centro del morro y sin interferencia de otros agentes.
- Se probaron seis posiciones sobre la anchura del coche, trece velocidades y seis distancias de aproximación. Entre las 468 aproximaciones se incluyen roces que quedaron por debajo del umbral. A 1,20 m del eje del coche se midieron 1,19 m de desplazamiento a 8 m/s y 1,53 m a 9 m/s. La [prueba de la esquina](../tests/golpes.test.mjs) comprueba que la distancia crece con la velocidad aunque el primer contacto se produzca entre dos pasos de física.
- La persona que ya está cruzando por el centro del morro conserva el sentido del cruce al esquivar. Antes, unos milímetros de diferencia podían invertir el paso en un fotograma y alterar la respuesta por completo. En Sierra de Cabo de Gata se pasó de una diferencia de 12 cm a obtener 1,57 m de alcance a las tres tasas, redondeando al centímetro.

Con [`tools/medir-caidas.mjs`](../tools/medir-caidas.mjs) en `78ae77d`, repetir los cuatro comandos por separado para mantener baja la carga del equipo.

```bash
node tools/medir-caidas.mjs
node tools/medir-caidas.mjs --local
node tools/medir-caidas.mjs --paseos
node tools/medir-caidas.mjs --local --paseos
```

| Velocidad de partida | Alcance horizontal en las diez calles | Mínimo recorrido tras levantarse |
| --- | ---: | ---: |
| 4 m/s | 1,57–1,59 m | 10,58 m |
| 8 m/s | 5,44–5,45 m | 9,25 m |
| 14 m/s | 10,57–10,58 m | 9,45 m |
| 24 m/s | 13,12–15,00 m | 8,69 m |

En las 120 pruebas de calles, las cifras de cada calle a la misma velocidad coinciden al centímetro a 15, 30 y 60 fps. En la modalidad de paseos se ensaya una persona de cada circuito accesible, con acercamiento de lado cuando cabe el coche. Se retira el vehículo marcha atrás y se comprueba que vuelve a andar por su recorrido. A 8 y 14 m/s y 30 fps pasaron los 72 circuitos del plano incluido y los 9 del aproximado, 162 ensayos en total. No se incluyen los carritos en ese recuento.

#### Coste en una calle sin golpes

En `e9e18c7` se redujo el radio de búsqueda de quienes van a pie. El sondeo se amplía sólo para el carrito o el cuerpo tendido. Se compararon 52.000 situaciones para cada una de cuatro consultas sobre aparición, paso a pie, tráfico y movimiento del vehículo. Las 208.000 decisiones coincidieron con las de los sondeos amplios.

La prueba local de CPU se hizo en Node.js sobre una explanada con 36 peatones y 14 paseantes, incluidos dos carritos. Se comparó con `5787927` sin golpes activos, alternando el orden en 13 parejas. Se cronometró el hilo principal, con un límite del 35 % de un núcleo. La mediana de cuatro sondeos de la carrocería, cuatro consultas de peatones y un paso del grupo bajó de 27,88 a 21,51 µs. La preparación del dibujo de diez personas pasó de 71,18 a 71,48 µs. Se compararon las sumas de posiciones, fases y matrices. Estas medidas aíslan las operaciones del motor y no se pueden interpretar como fotogramas por segundo.

#### Al levantarse de espaldas

En `3cd624b` los pies se recogen mientras las manos aún sostienen el cuerpo. Los talones se colocan en el suelo antes de que la cadera se eleve. La orientación del codo continúa el giro del brazo al cambiar de apoyo. Para comprobar un cambio en este gesto hay que mirar la caída de perfil y de frente, incluida la fase en que la persona pasa de estar sentada a estar en cuclillas.

Se repitió la escena del vecino que mira el reloj en Chromium, con el plano incluido y sin conexión. Se dejó libre el espacio de tráfico alrededor del vecino. El coche partió a 2,76 m de su posición con el freno pulsado. Entre los segundos 2 y 3 se retiró marcha atrás. Se midió en la simulación a 60 Hz en WebGL 2 con pantalla táctil emulada y por software en el mismo ordenador.

| Velocidad de partida | Alcance horizontal | Elevación máxima sobre el apoyo | Vuelta al punto de saludo |
| --- | ---: | ---: | ---: |
| 4 m/s | 1,77 m | 3,4 cm | 5,13 s |
| 8 m/s | 5,55 m | 11,8 cm | 8,75 s |
| 14 m/s | 10,63 m | 23,2 cm | 13,20 s |

En cada una de las seis escenas se registró un único contacto y un solo aviso. El último tiempo incluye la caída, la recuperación y el camino de vuelta. El resultado depende del lugar, de cómo se aproxima el vehículo y de si la salida está libre. El personaje no sufre daños.

### Andar y correr · 29 de diciembre de 2026

#### Del primer apoyo al cambio de dirección

En `cb2bc57` el talón rueda hacia la punta. El tobillo continúa el movimiento al despegar y el pie libre se recoge antes de avanzar. La cadera recibe el peso con la rodilla algo flexionada. La pierna contraria deja de tirar de la cadera al extenderse. Los hombros acompañan el paso, los codos y las muñecas se retrasan ligeramente y la cabeza compensa parte del giro para conservar la mirada. Se conservan el impulso, las velocidades de juego, la distancia por zancada y los controles.

La [marcha](../src/marcha.js) mide la inclinación con la altura que ya usa el movimiento. La amortigua al cambiar de rasante. Al pisar un escalón, la punta de salida y la de destino se calculan sobre la misma trayectoria. La zapatilla toma también una muestra en el centro para salvar resaltes más cortos que la suela. Sólo si el extremo que se eleva coincide con el borde de un escalón se acota su posición en tres divisiones. Estas consultas se hacen al dibujar al jugador con suelo disponible. Los grupos de peatones no hacen consultas nuevas de terreno.

Se comparó con `3cd624b` usando 384 poses uniformes por ciclo en llano. El recorrido vertical es la diferencia entre las dos alturas extremas de la cadera. El giro de cabeza es el arco horizontal entre los extremos una vez compuesto el movimiento del tronco y el cuello.

| Movimiento | Antes | Ahora |
| --- | ---: | ---: |
| Recorrido vertical al andar a 2,08 m/s | 6,2 cm | 4,8 cm |
| Recorrido vertical al correr a 5,89 m/s | 11,0 cm | 7,2 cm |
| Máxima velocidad vertical de la cadera al correr | 2,65 m/s | 0,93 m/s |
| Giro de cabeza al correr | 17,3° | 4,8° |
| Máximo giro de la rodilla por segundo al correr | 3.283° | 1.062° |

En 24 fases iniciales se repitieron arranques, cambios de ritmo y giros a 120 pasos de física por segundo. En el instante de soltar la huella al girar, el cambio máximo de posición del tobillo bajó de 13,0 a 4,2 cm por paso de física. Al acelerar de paseo a carrera pasó de 14,3 a 3,7 cm, y al frenar de 13,7 a 3,7 cm. En carrera continua el talón sube más al despegar. El desplazamiento del tobillo en ese instante pasó de 1,9 a 3,7 cm.

#### Cómo revisar las zapatillas

Se ensayaron 64 fases de inicio al andar y correr en ambos sentidos, con una rampa, una cresta, un cambio de pendiente en valle, un bordillo de 16 cm, cuatro peldaños de 15,8 cm y un resalte de 7,5 cm de altura y 25 cm de longitud. En las 1.536 pasadas se midieron diez puntos del perfil longitudinal de cada suela y la diferencia de altura de la cadera entre pasos de física. El peor salto de la cadera al cruzar el bordillo bajó de 15,9 a 6,0 cm, y en los peldaños de 15,7 a 7,7 cm en `cb2bc57`. En esa prueba ninguno de los diez puntos quedó más de 22 mm bajo el terreno.

En `a2a7417` se enlazó la altura de la huella con la trayectoria entre dos apoyos. Al subir una rampa continua del 16 % corriendo, el desplazamiento del tobillo en el instante de tocar el suelo bajó de 32 a 7 mm, y al separarse, de 57 a 39 mm. Se repitieron las 1.536 pasadas. En los peldaños el cambio máximo de la cadera quedó en 7,9 cm. En el bordillo se mantuvo en 6,0 cm y ninguna muestra se hundió más de 22 mm en el conjunto.

La medida se refiere a esas formas y esos puntos, con el personaje de frente. Sobre un canto estrecho aún puede quedar aire bajo la zapatilla al descargar el peso o antes de aterrizar. Las [pruebas de animación](../tests/animacion.test.mjs) conservan la rampa oblicua, los peldaños, el arranque con poco recorrido del mando, el giro, el frenado, la distancia de la muñeca a la pierna y el apoyo en reposo.

#### Trabajo por imagen

La [ropa](../src/limbs.js) agrupa los vértices que tienen el mismo peso al doblarse. Se calcula un giro para cada grupo. Sólo se agrupan los índices, de modo que la textura y las costuras conservan su posición. La parte de la prenda que no se dobla queda fuera del recorrido. Para el protagonista, el pantalón pasa de 822 giros por pierna a 188 y la manga de 371 por brazo a 11. Se compararon ambas versiones con los mismos giros en 5.120 mallas de manga y pernera de cuatro atuendos. Coincidieron todos los bytes de sus 5.736.960 vértices, incluidas las normales.

Se midió el tiempo de CPU del hilo principal en Node.js con una secuencia de nueve tandas por proceso, cuatro procesos en orden anterior, actual, actual y anterior, y un límite del 35 % de un núcleo. Se simuló un paso de dibujo a 30 Hz con cuatro pasos de física, cambios de ritmo, giros y suelo ondulado. El escenario con grupo incluyó diez peatones y el del jugador usó el modelo detallado. Las cifras son medianas de cada proceso en microsegundos por imagen, antes de enviar el dibujo al motor.

| Escena | Anterior 1 | Actual 1 | Actual 2 | Anterior 2 |
| --- | ---: | ---: | ---: | ---: |
| Sólo los diez peatones | 114 | 107 | 106 | 103 |
| Sólo el jugador | 138 | 63 | 55 | 118 |
| Jugador y peatones | 251 | 154 | 153 | 217 |

El tiempo de los peatones por separado depende del orden de la prueba. En el conjunto se redujo en ambas parejas. En el jugador se contaron dos consultas más de suelo por imagen en la secuencia. Para medir el efecto en el juego completo se necesita también el navegador.

#### Sobre el bordillo y los peldaños

En `9ce300d` la cadera tarda algo más que el pie en cambiar de altura al cruzar el canto. Al bajar, la pierna libre acompaña la caída del tronco hasta que vuelve a cargar peso. El ajuste sigue el tiempo de simulación. No se conserva en un salto, un aterrizaje o una cinta transportadora.

Para repetir la prueba, ejecutar `node tools/medir-marcha.mjs`. El [medidor](../tools/medir-marcha.mjs) calcula primero el arco de la cadera en llano y después atraviesa diez perfiles andando y corriendo con 64 fases iniciales. El signo menos invierte la altura del perfil. Se cuenta una sola vez cada cresta y valle, ya que invertir uno da el otro. Se completaron 1.280 pasadas en cada versión, con 213.760 intervalos de 1/120 s y 1.744.618 consultas al suelo desde la postura. La comparación con `ba5fe87` mide el cambio vertical máximo en un intervalo.

| Desnivel | Andar antes | Andar ahora | Correr antes | Correr ahora |
| --- | ---: | ---: | ---: | ---: |
| Subir al bordillo | 53 mm | 18 mm | 58 mm | 23 mm |
| Bajar del bordillo | 55 mm | 40 mm | 60 mm | 48 mm |
| Subir cuatro peldaños | 79 mm | 54 mm | 67 mm | 32 mm |
| Bajar cuatro peldaños | 59 mm | 51 mm | 77 mm | 74 mm |

Los cambios de más de 45 mm pasaron de 732 a 136. De los 136 que quedan, 118 se dan al bajar corriendo los peldaños. La prueba mide el desplazamiento del personaje en la simulación. Para valorar cómo se ve en pantalla hace falta revisar también el intervalo entre imágenes del juego.

#### Tramos largos y altura de la puntera

En `28c66a5` la dirección de cada zancada determina el punto de llegada. Antes se proyectaba la huella siguiendo el ángulo de la zapatilla. Al rozar una arista, la predicción podía pasar de un peldaño al siguiente durante el vuelo del mismo pie. Al subir, la puntera puede salvar dos contrahuellas al adelantar el pie. Se descuenta lo que ya ha subido al despegar. Al bajar, la cadera absorbe el desnivel antes del siguiente apoyo y el pie de delante acompaña la bajada hasta recibir el peso. No cambian la velocidad, la distancia recorrida ni el ritmo de las pisadas.

En los diez perfiles del apartado anterior, los cambios de más de 45 mm pasaron de 136 a 92, con las mismas lecturas de suelo. Al bajar corriendo del bordillo el máximo pasó de 48 a 43 mm. En los cuatro peldaños pasó de 74 a 62 mm.

Para probar escaleras más estrechas o largas, ejecutar `node tools/medir-marcha.mjs --escaleras`. Se reproduce un tramo recto con las medidas de cada lugar, sin el giro en el descansillo. Se recorre andando y corriendo, en ambos sentidos y con 64 fases iniciales. Se mide la altura de la cadera entre pasos de física y la mayor penetración de diez puntos de cada suela. Los valores se redondean al milímetro. La comparación es con `9ce300d`.

| Perfil | Máximo al bajar corriendo | Cambios de más de 45 mm al bajar corriendo | Hundimiento máximo al subir corriendo |
| --- | ---: | ---: | ---: |
| El Puche | 82 → 72 mm | 1.088 → 758 | 60 → 0 mm |
| Machado | 75 → 67 mm | 194 → 136 | 15 → 0 mm |
| Puerto Sur | 84 → 74 mm | 1.088 → 742 | 74 → 0 mm |
| Cortijo | 84 → 74 mm | 666 → 444 | 70 → 0 mm |
| Aljibe | 79 → 69 mm | 438 → 314 | 43 → 0 mm |

En 1.280 pasadas se midieron 395.520 intervalos y 3.295.160 lecturas del suelo desde la postura en cada versión. En total, los cambios de más de 45 mm bajaron de 4.524 a 3.424. En la subida aumentaron de 528 a 538. El máximo al subir se mantuvo en 68 mm. El peor cambio vertical del tobillo al bajar pasó de 136 a 111 mm y al subir se mantuvo en 169 mm. Aún puede verse un hueco bajo la suela al adelantar el pie o al soltar el talón.

En una comprobación aparte se usaron 24 fases a 144 y 180 pasos de física por segundo. En las bajadas hubo 896 → 702 y 466 → 280 cambios de más de 45 mm. En las subidas se mantuvieron en 60 y 32. Con 12 fases a 120 pasos por segundo y cinco velocidades intermedias de mando, entre 2,36 y 5,15 m/s, en las bajadas se pasó de 1.794 a 1.208 y en las subidas se mantuvieron 86. Estas frecuencias corresponden a la simulación. El dibujo puede saltarse posturas intermedias.

### Prueba de caída y vuelta al saludo · 29 de diciembre de 2026

La opción `--vecinos` de [medir-caidas](../tools/medir-caidas.mjs) busca una aproximación recta que deje ocho metros libres para poder retirar el coche. Se parte a 2,76 m del vecino y se frena hasta el contacto. A los dos segundos se da marcha atrás para dejar libre el lugar donde estaba la persona. Las tres velocidades de partida son 5, 10 y 19 m/s. Se repiten a 15, 30 y 60 fps.

```bash
node tools/medir-caidas.mjs --vecinos
node tools/medir-caidas.mjs --local --vecinos
```

Con la ciudad de `09418a7` hubo acceso a los cinco puntos de saludo del plano incluido y a cuatro del aproximado. En los 81 ensayos se comprobó una sola caída, al menos medio segundo en el suelo, mayor altura de vuelo al aumentar la velocidad de partida y el regreso andando a menos de un centímetro del origen al final de los 20 segundos simulados. Al retirar el coche, el sonido de otro golpe puede corresponder al entorno. En una pasada con registro del tipo de contacto, tres veces se tocó una pared y seis un objeto de la calle. En ningún caso se derribó dos veces al vecino.

Al repetir los otros modos con los dos planos pasaron las 120 pruebas de calle y las 162 de plazas y paseos. El alcance en las diez calles a 15, 30 y 60 fps volvió a coincidir al centímetro. En los paseos del plano incluido, la persona que menos avanzó una vez recuperado su itinerario recorrió 77 cm a 8 m/s de partida y 94 cm a 14 m/s.

### Paseo y carrera con tráfico en El Zapillo · 29 de diciembre de 2026

Se comparó `09418a7` con una copia del mismo juego que conservaba la marcha, los brazos y la ropa de `3cd624b`. La referencia centraba el pecho en la posición anterior. Se mantuvieron el mismo plano incluido, los edificios, los vehículos, las colisiones y las cámaras. Las dos copias llevaban los mismos contadores de tiempo. Se abrieron con Chromium en perfiles nuevos, sin conexión, a las 17 h, con tráfico, vista exterior y ahorro a 30 fps. Se usó un límite de 1.700 MiB por sesión sin intercambio.

Cada motor hizo cuatro pasadas en orden anterior, actual, actual y anterior. En cada pasada se midieron 18,1 segundos andando y otros 18,1 corriendo por el paseo marítimo Carmen de Burgos. El personaje recorrió unos 37,6 m andando y avanzó entre 105,5 y 105,8 m al correr. En la carrera tuvo que desviarse ligeramente al cruzarse con un peatón. Se registró la trayectoria en las dos versiones. La velocidad alcanzó 2,08 m/s al andar y 5,89 m/s al correr.

| Motor en Equilibrado | Ritmo | fps | Trabajo medio | Dibujo medio | p99 del intervalo | Más de 50 ms |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Software | Andar | 29,99 → 29,98 | 26,10 → 26,29 ms | 23,84 → 24,09 ms | 49,3 → 49,3 ms | 10 → 9 |
| Software | Correr | 29,98 → 30,00 | 25,34 → 25,60 ms | 23,08 → 23,39 ms | 47,2 → 43,5 ms | 4 → 7 |
| WebGL 2 | Andar | 29,98 → 29,97 | 4,71 → 4,76 ms | 0,77 → 0,77 ms | 41,3 → 40,8 ms | 5 → 2 |
| WebGL 2 | Correr | 30,00 → 30,00 | 5,27 → 5,12 ms | 0,82 → 0,78 ms | 43,1 → 41,4 ms | 3 → 0 |

Por software se dibujó a 648 × 364 en un núcleo. Con los dos recorridos juntos hubo 2.173 intervalos por versión. El trabajo subió 0,23 ms de media y el tiempo del dibujo subió 0,28 ms. La preparación de la animación del tráfico pasó de 0,151 a 0,144 ms. El p99 del intervalo entre imágenes pasó de 47,2 a 45,9 ms.

Con WebGL 2 se usó la gráfica integrada del mismo PC, una ventana de 812 × 375 con tacto emulado y dos núcleos con un tope conjunto del 120 % de un núcleo. Se midieron 2.172 intervalos por versión. La diferencia de trabajo por imagen cambió de signo al invertir el orden de las pruebas. El tiempo de dibujo mide el envío desde JavaScript. No incluye todo el trabajo de la gráfica. Sigue pendiente medir en un teléfono físico.

### Paso corto con el mando y la palanca táctil · 29 de diciembre de 2026

Con una entrada pequeña el cuerpo avanzaba más deprisa que el pie apoyado. En `4564b07` las zancadas se acortan y el ritmo de los pasos se adapta a la velocidad solicitada. El personaje se orienta hacia el movimiento también al avanzar despacio. Al parar, una corrección pequeña levanta menos el pie y desplaza menos el peso. Al acelerar en cuesta se descuenta el desnivel que ya recoge la inclinación del terreno. Se mantienen los umbrales de entrada de los controles, el avance del personaje y la velocidad máxima. La inversión de sentido con el teclado sigue teniendo su propia transición.

`node tools/medir-marcha.mjs --mando` repite las mediciones siguientes con las mismas entradas normalizadas que recibe el personaje. Se comparó con `f493fc1`. En llano se dejaron dos segundos de margen y se midieron nueve segundos de marcha recta. La deriva es la mayor distancia entre la primera y las siguientes posiciones del tobillo en el mundo durante un mismo apoyo con la suela plana.

| Velocidad | Pasos por segundo | Deriva máxima |
| --- | ---: | ---: |
| 0,105 m/s | 0,28 → 1,17 | 129,47 → 0,01 mm |
| 0,25 m/s | 0,62 → 1,23 | 119,05 → 0,02 mm |
| 0,45 m/s | 1,01 → 1,34 | 85,49 → 0,01 mm |
| 0,74 m/s | 1,46 → 1,55 | 19,00 → 0,01 mm |
| 2,08 m/s | 2,65 → 2,65 | 0,01 → 0,01 mm |

En ocho pendientes se pasó del 16 % de la palanca a fondo. Se repitió desde 32 fases de la zancada por pendiente. Estos máximos son diferencias verticales entre dos pasos consecutivos de física a 120 Hz.

| Pendiente | Tobillo | Cadera |
| --- | ---: | ---: |
| −16 % | 86,7 → 19,3 mm | 25,6 → 8,5 mm |
| −6 % | 33,9 → 15,0 mm | 7,0 → 6,7 mm |
| +6 % | 72,3 → 10,6 mm | 18,0 → 4,7 mm |
| +16 % | 165,6 → 13,0 mm | 36,3 → 6,2 mm |

En las 1.280 pasadas de `--escaleras` con marcha y carrera a fondo se conservaron los resultados de `28c66a5`, incluidas las consultas de altura. En los perfiles cortos se mantuvieron los 92 cambios de cadera mayores de 45 mm. En el fondo del valle a la carrera el máximo pasó de 22 a 25 mm. Los ensayos de palanca son de simulación. Queda revisar las sensaciones en pantalla táctil y con mando físico, los desplazamientos laterales y los bordillos a paso corto.

### Bordillos con la palanca · 30 de diciembre de 2026

En `872070b`, a paso corto se conserva la posición de salida del pie hasta la siguiente pisada. El personaje recoge la punta antes de pasar un canto y adelanta el talón al bajar. Al soltar la palanca puede terminar de apoyar un pie sobre el bordillo aunque el otro haya quedado en la calle. La altura del cuerpo y los pies se calcula al dibujar, sin cambiar la posición de la partida.

`node tools/medir-marcha.mjs --bordillos` compara perfiles de 16 cm de altura a 120 pasos de física por segundo. La referencia fue `4564b07`. Se midieron los cambios verticales entre pasos consecutivos. La última columna cuenta únicamente consultas de altura para la postura.

| Perfil | Pasadas | Tobillo > 45 mm | Cadera > 25 mm | Máximo del tobillo | Consultas por postura |
| --- | ---: | ---: | ---: | ---: | ---: |
| Bordillo, velocidad constante | 448 | 534 → 10 | 313 → 39 | 161 → 72 mm | 6,79 → 8,94 |
| Cuatro peldaños de 32,5 cm de fondo | 224 | 1.114 → 24 | 706 → 129 | 161 → 72 mm | 6,92 → 9,35 |
| Acelerar, frenar o parar junto al canto | 2.016 | 1.365 → 221 | 720 → 209 | 174 → 166 mm | 6,55 → 7,96 |

- En un bordillo se probaron siete velocidades de 0,105 a 1,14 m/s, dos sentidos y 32 fases de la pisada. Con cuatro escalones se repitieron 16 fases. Al cambiar de ritmo se usaron nueve pares de velocidades, con siete distancias al canto, dos sentidos y 16 fases.
- Se comprobó la altura de diez puntos de cada suela. No se midió hundimiento al redondear a milímetros. Hay más instantes sin ningún punto a menos de 1 cm del suelo. En un bordillo pasan del 0,3 al 0,7 % y en los cuatro peldaños del 1,0 al 1,9 %. Al cambiar de ritmo se mantienen en el 0,7 %. Todavía hay cambios bruscos al frenar justo sobre una arista.
- A 144 y 180 pasos de física por segundo se repitió el bordillo con 14 fases. En ambas pruebas los cambios de tobillo mayores de 45 mm pasaron de 235 a 0. En las cinco escaleras de `--escaleras` a fondo se mantuvieron los resultados y las 3.295.160 consultas de altura.
- Las pruebas de animación reproducen el cruce al subir y al bajar y el último ajuste al detenerse. Las dos fallan con el código anterior. También se comprueba que repetir el dibujo durante el último apoyo conserva la postura y el estado del personaje.

### Medias vueltas y pasos hacia atrás · 30 de diciembre de 2026

En `a95c934` la zapatilla conserva la orientación de la huella al iniciar el giro y deja de seguirla antes de que apunte en sentido opuesto. La pierna gira de forma gradual cuando la velocidad cruza el cero. Al avanzar de lado, la puntera vuelve a mirar al frente. Al retroceder en primera persona el pie llega de punta y despega de talón. La posición, el rumbo del jugador, el ritmo de los pasos y la velocidad de juego se calculan como antes.

`node tools/medir-marcha.mjs --giros` reproduce 1.764 recorridos en llano. Hay siete ángulos de 15 a 180 grados, doce fases de salida, seis posiciones de la palanca al andar y una carrera a fondo. En la primera serie se cambia de rumbo de golpe. En la segunda se gira la cámara mientras se avanza, de 15 a 180 grados por segundo. En la tercera se mantiene la vista fija y se camina o corre en diferentes direcciones, incluida la marcha atrás.

Se comparó con `57e3f56` a 120 pasos de física por segundo. Cada serie tiene 113.484 intervalos. Los máximos de movimiento se miden entre dos pasos consecutivos. La última columna sigue la altura del cuerpo y la anterior sigue la rodilla en el mundo.

| Serie | Mayor giro del pie | Giros de más de 20° | Rodilla (mm) | Cadera (mm) |
| --- | ---: | ---: | ---: | ---: |
| Cambio de rumbo | 50,2° → 11,7° | 47 → 0 | 136,0 → 107,4 | 15,4 → 14,3 |
| En curva | 50,4° → 5,0° | 22 → 0 | 130,8 → 87,8 | 7,7 → 7,7 |
| Primera persona | 0° → 0° | 0 → 0 | 300,8 → 85,5 | 172,5 → 7,7 |

Con la palanca al 58 %, al cambiar de dirección el máximo desplazamiento del tobillo al despegar pasó de 87,9 a 36,3 mm. A la carrera, en cambio, pasó de 41,6 a 46 mm. Esta prueba detectó un deslizamiento al correr de lado, que se [revisó después](#paso-lateral-con-la-vista-fija--30-de-diciembre-de-2026). Con la suela plana se midieron hasta 49,1 mm de desplazamiento de la punta en ambas versiones. Las tres pruebas nuevas de `tests/animacion.test.mjs` fallan en la versión anterior y pasan en la actual.

### Pruebas de dibujo por software · 30 de diciembre de 2026

#### Profundidad en bloques de 8 × 8 píxeles

Se ensayó guardar la menor profundidad inversa ya comprobada en cada bloque de la imagen. Si los objetos que hay delante tapan todo el bloque, se pueden evitar consultas individuales al buscar un tramo de valla o fachada. Se probaron 384.000 rectángulos sobre diez tamaños de pantalla y se compararon 132.151.936 píxeles de 1.208 vistas de dos escenarios del juego. En ambas pruebas coincidieron las decisiones de visibilidad. También coincidieron el color y la profundidad en las vistas, incluidos los retrovisores y la marcha atrás.

Se comparó con `09418a7` en Chromium sin conexión, con un núcleo y 1.700 MiB sin intercambio. Se alternó el orden de las dos versiones entre pasadas. En Manuel Azaña (`?real&offline&cpu&lugar=43&vista=Diagonal`) se midieron 30 s por pasada a las 17 h, en Fluido con el límite de 60 fps. En el paseo se repitieron la marcha y la carrera de El Zapillo en Equilibrado a 30 fps.

| Recorrido | Referencia | Con la tabla adicional |
| --- | ---: | ---: |
| Manuel Azaña con tráfico | 32,47 fps | 32,31 fps |
| Manuel Azaña sin tráfico | 35,89 fps | 35,90 fps |
| Paseo con tráfico | 29,98 fps | 29,96 fps |
| Dibujo del paseo | 23,59 ms | 23,56 ms |

Se descartó la tabla. El pequeño ahorro en el paseo se pierde en la calle con tráfico y hay que mantener otros 8.160 bytes en Fluido o 14.904 en Equilibrado.

#### Color uniforme en las superficies opacas

También se probó a calcular una sola vez el color de toda una cara cuando no cambian la luz ni el material sobre ella. En Chromium se compararon 132.233.856 píxeles de 704 vistas principales, 422 retrovisores y 90 imágenes de marcha atrás. Coincidieron el color, la profundidad y los recuentos de triángulos.

En Node.js se alternaron dos series de 78 dibujos por escena y versión. El tiempo medio del hilo de dibujo en milisegundos pasó de 32,69 a 32,20 en el Anexo, de 24,19 a 23,75 en Pelayo, de 26,53 a 26,47 en el Claustro y de 29,44 a 29,45 en la playa de noche. En el Anexo, el muestreo de asignaciones indicó entre 32 y 37 KiB más de memoria temporal por dibujo. Se descartó la variante por el coste adicional y la escasa mejora al cambiar de escenario.

### Movimiento de varias personas · 30 de diciembre de 2026

Al doblar una pierna o un brazo, el juego calcula la distancia entre sus extremos una sola vez. Al colocar una pieza, se aprovecha su matriz local si ya se han situado las piezas que dependen de ella. Por ejemplo, el reloj se coloca respecto al antebrazo antes de pasar el brazo entero a coordenadas del mundo. Solo cambian datos que se acaban de crear para esa postura.

Se compararon `ee52131` y `4924fc8`. Coincidieron 98.304 matrices de 16.384 grupos de articulaciones y 87.013 matrices de 5.700 posturas completas. También se compararon los vértices de las prendas que se doblan. Se incluyeron cambios de ritmo, saltos, saludos, caídas, recuperación en pendiente y giros.

En Node.js se alternaron dos versiones en un núcleo limitado al 35 %. Cada columna de tiempo es la mediana de 15 pasadas por versión, con cinco de calentamiento. En la segunda serie se invirtió el orden. Se midió el tiempo de CPU del hilo que prepara las posturas, sin dibujar píxeles. La memoria temporal por imagen se estimó con el muestreo de asignaciones de V8 cada 16 KiB, incluidos los objetos ya recogidos. Se usó la mediana de ocho muestras en dos procesos por versión.

| Escena | Imágenes por pasada | Serie 1, µs/imagen | Serie 2, µs/imagen | Memoria temporal, KiB/imagen |
| --- | ---: | ---: | ---: | ---: |
| Personaje en pendiente, andando y corriendo | 760 | 46,3 → 42,1 | 67,9 → 63,0 | 35,8 → 24,6 |
| Diez peatones andando | 540 | 63,0 → 44,0 | 78,3 → 67,6 | 208,3 → 139,4 |
| Los once juntos | 470 | 117,0 → 90,3 | 165,1 → 148,2 | 236,9 → 174,6 |

Las dos series incluyen cuatro pasos de simulación por imagen cuando hay jugador. En la escena completa se prepararon las mismas 81.572 piezas por pasada. La diferencia de carga entre las series es apreciable. Para valorar el efecto sobre los fps sigue haciendo falta medir una partida completa en el dispositivo.

### Paso lateral con la vista fija · 30 de diciembre de 2026

En `cd9c7e3` las piernas se orientan hacia la trayectoria mientras la cámara conserva el rumbo. Si el personaje se desplaza hacia atrás, el talón y la puntera siguen la pisada en orden inverso. Se mantiene la elección al oscilar alrededor de los 90°. Al frenar se evita que la rodilla del pie que gira se cruce con la otra. El brazo deja espacio al muslo y la costura y la sombra siguen el giro de las piernas. Se aprecia en la sombra de primera persona y al cambiar de cámara.

La referencia de `node tools/medir-marcha.mjs --giros` fue `4924fc8`. En 1.176 recorridos de cambio de rumbo y en curva se mantuvieron las medidas. En otros 588 se mantuvo fija la vista y se cambió la dirección del movimiento. Por fila se midieron 16.212 intervalos en llano a 120 pasos de física por segundo. Se dan los máximos en milímetros entre dos instantes consecutivos. La puntera se mide solo durante el apoyo con la suela plana. Un cero en la tabla representa menos de 0,05 mm.

| Palanca | Puntera apoyada | Tobillo al despegar | Rodilla | Altura de la cadera |
| --- | ---: | ---: | ---: | ---: |
| 5 % | 0,6 → 0,0 | 0,7 → 0,3 | 2,2 → 2,2 | 0,2 → 0,2 |
| 12 % | 1,3 → 0,0 | 1,8 → 0,7 | 5,2 → 5,2 | 0,4 → 0,4 |
| 33 % | 5,7 → 0,0 | 6,3 → 2,5 | 14,3 → 14,6 | 1,1 → 1,1 |
| 58 % | 10,1 → 0,0 | 11,3 → 5,2 | 25,7 → 25,8 | 2,5 → 2,5 |
| 68 % | 11,8 → 0,0 | 13,1 → 6,7 | 30,5 → 30,5 | 2,7 → 2,7 |
| A fondo, andando | 17,3 → 0,0 | 18,7 → 9,3 | 46,3 → 46,4 | 3,3 → 3,3 |
| A fondo, corriendo | 49,1 → 0,0 | 60,1 → 37,2 | 85,5 → 85,7 | 7,7 → 7,7 |

Los resultados corresponden a desplazamientos ya estabilizados. Al soltar la palanca, hacer zigzag o cambiar de vista mientras se corre aún puede deslizarse el pie. En 164.304 posturas de cambio de dirección, zigzag, cambio de vista y frenada se comprobaron dos puntos de cada mano respecto a las dos piernas. Se mantuvo la separación de 116 mm respecto al eje del muslo. Se repitió el salto lateral con la ropa siguiendo la cadera. En la serie de carrera, el mayor giro del eje transversal de las perneras entre pasos de física bajó de 67,7° en el ensayo sin este último ajuste a 6,7° con él.

En Node.js se alternaron 15 pasadas por versión y se repitieron con el orden inverso, al 35 % de un núcleo. Para el personaje a solas (626 imágenes por pasada, cuatro pasos de simulación por imagen), la mediana de tiempo de CPU por imagen al caminar y correr de lado pasó de 42,05 a 42,12 µs en la primera serie y de 41,79 a 42,85 µs en la segunda. Se mantuvieron diez consultas de altura por imagen. En la prueba del jugador con vista fija y diez peatones (422 imágenes por pasada) se pasó de 87,23 a 86,37 µs y de 87,87 a 86,69 µs. Se mide la preparación de la postura, sin dibujar píxeles.

Las [pruebas de animación](../tests/animacion.test.mjs) cubren el avance con palanca a 120 y 144 pasos de física por segundo, el frenado, la vuelta a tercera persona, el paso de la mano junto al muslo y la costura del pantalón durante el salto.

### Primer paso tras la carga · 30 de diciembre de 2026

En el motor por software, el primer cambio de cámara y la primera flexión de una extremidad invalidaban parte del código de dibujo que Chromium ya había optimizado durante la carga. En `ee52131` el motor prepara desde el principio las propiedades de la cámara, la luz y la escala. Los límites de una malla se estrenan con una tabla vacía compartida. Cada malla con caras conserva sus propios límites al cambiar de postura.

Se compararon 50 vistas de cada uno de cuatro escenarios. Se giró la cámara, se modificaron los vértices de una malla, se cambiaron la hora y la calidad y se repitió la primera imagen. Coincidieron el color y la profundidad de 32.265.432 píxeles, los recuentos de triángulos y el espacio del búfer de vértices.

En Node.js se abrió un proceso por versión y se dibujaron seis imágenes de cada escena. Se alternó el orden de las versiones y se promediaron tres pasadas. Las cifras son milisegundos de CPU del hilo de dibujo. En la primera columna de tiempos se suma la vista inicial y los dos dibujos siguientes.

| Escena | Tres primeros dibujos | Media de los tres siguientes |
| --- | ---: | ---: |
| Anexo | 244,89 → 195,95 | 21,09 → 20,70 |
| Pelayo | 203,25 → 185,51 | 14,54 → 14,05 |
| Claustro | 217,73 → 204,07 | 17,83 → 17,74 |
| Playa de noche | 278,05 → 231,57 | 16,15 → 16,73 |

Se volvió a medir la [entrada en Carrefour](#aperturas-del-juego-con-el-mapa-incluido) en Chromium. Se partió del juego de `57e3f56` y se cambió solo la preparación del dibujo de `ee52131`. Se usó el HTML con mapa incluido, a pie, con tráfico, a las 17 h, en Fluido a 30 fps. Un núcleo, 1.700 MiB sin intercambio, ventana de 896 × 504 y dibujo de 477 × 268. En cada pareja se estrenó un perfil de navegador y se repitió la misma página con la caché preparada. Se alternó qué versión se abría primero.

Las cuatro primeras columnas de tiempos son medianas en milisegundos de dos aperturas por versión y condición con el código de producción. La última columna usa dos aperturas adicionales por versión y condición con acceso a la distancia de la partida. Se mantuvo **W** desde que desapareció la carga. Los dos últimos tiempos parten de esa pulsación. El segundo dibujo se mide desde el primero.

| Apertura | Hasta poder jugar | Primer dibujo tras W | Segundo dibujo | Contador en 1 m | Desplazamiento ≥ 1 m |
| --- | ---: | ---: | ---: | ---: | ---: |
| En frío | 14.109 → 14.107 | 128,6 → 79,3 | 43,2 → 50,0 | 519,4 → 447,4 | 661,9 → 636,3 |
| Con caché | 13.318 → 12.977 | 133,3 → 78,3 | 39,0 → 44,9 | 554,2 → 521,3 | 712,8 → 634,4 |

En la copia de diagnóstico el contador cambió entre 75 y 82 cm. La distancia recorrida coincidió con la distancia en línea recta. En el primer dibujo que llegó al metro se habían recorrido entre 1,032 y 1,101 m. En la muestra de producción con el cambio, el mayor tiempo hasta el primer dibujo tras pulsar **W** fue de 85,0 ms. La mejora se concentra en el primer dibujo. El siguiente puede tardar más y todavía hay pausas superiores a 50 ms.

### Preparación del coche y las texturas · 30 de diciembre de 2026

En `796c085` se reparte la preparación del coche y de las texturas por software. El programa comprueba si toca devolver el control al navegador cuando termina una pieza o un material. La regla sigue siendo ceder a partir de 14 ms. La cámara recibe el modelo y el motor de dibujo una vez terminados. Se conservan los constructores directos para las herramientas y las pruebas.

En Node se compararon los bytes de los 64 materiales con el constructor anterior, incluidas las versiones reducidas. Se comprobaron también los vértices e índices de las 32 piezas del coche (75.501 vértices y 84.986 triángulos), y el modelo con las puertas unidas. Coincidieron todos. Una pasada por tamaño, con tiempos de CPU del hilo en milisegundos, dio estos resultados.

| Tamaño de textura | Materiales en bytes | 47 tramos de texturas | Mayor tramo | 14 tramos de coche | Mayor tramo |
| --- | ---: | ---: | ---: | ---: | ---: |
| 512 × 512 | 21.057.616 | 91,29 | 10,88 | 88,42 | 15,59 |
| 1024 × 1024 | 69.289.168 | 112,82 | 9,87 | 86,58 | 14,10 |

[Las pruebas de dibujo](../tests/render.test.mjs) comparan los dos caminos de construcción. El informe de `npm run memoria` separa la preparación del coche. Los tramos marcan cuándo se puede interrumpir el trabajo. Una tarea del navegador puede agrupar varios y ocupar más tiempo de reloj.

### Archivos de la copia sin conexión · 30 de diciembre de 2026

En `28e8980` el HTML usa texto para el mapa y los 42 recursos de imágenes y sonido. El mapa se guarda en fragmentos de 256 KiB de texto base64. Los elementos que contienen los datos se retiran tras leerlos. Las herramientas de juego e importación reconocen también el formato anterior. La web sigue enviando archivos por separado.

Se compararon la cartografía descomprimida, el relieve y la ortofoto del HTML y de la web. Coincidieron con el archivo original de 7.088.650 bytes comprimidos. Se conservaron las 10.164 vías, 48.562 edificios y 2.546 áreas. Se comprobó el manifiesto de los 85 archivos de la web. Las [pruebas de cartografía](../tests/geography.test.mjs) cubren la sustitución del mapa, la retirada de los datos, los fragmentos truncados y el tratamiento de etiquetas dentro de los textos.

### Guardar el juego con el mapa activo · 30 de diciembre de 2026

La comparación de la descarga de **Cartografía → Guardar juego con mapa** con el archivo inicial reveló dos cambios del escenario que llegaban al mapa exportado. Quince vías de la Almedina adquirían el atributo de enlosado y dos de ellas, en Demóstenes, el de acera enrasada. Se habían añadido 272 bytes al JSON original.

En `fe780a3` los tramos de la vía comparten una copia con los detalles del escenario. Se deja intacta la calzada que se leyó del archivo. Se mantienen los puntos, la anchura, los sentidos y las referencias entre tramos. Las [pruebas de carga](../tests/carga.test.mjs) usan una vía congelada y otra con el mismo nombre. La [prueba del plano incluido](../tests/extract.test.mjs) compara los atributos de todas las vías antes y después de construir el escenario y comprueba el acabado en la calle.

Se repitió la descarga en Chromium sin conexión exterior. Coincidieron los 24.951.376 bytes de cartografía descomprimida, la plantilla, el programa y los 42 recursos. El navegador y Node usan compresiones diferentes y por eso puede cambiar el tamaño del HTML.

### Movimiento de la barra de carga · 30 de diciembre de 2026

En `2b0e229` se revisó la pantalla de entrada. El fondo de la carga es opaco. Se retiró el desenfoque de la escena que quedaba detrás y se mantuvo el de los menús translúcidos. El indicador se llena de izquierda a derecha con una transformación. El cuadro que lo contiene conserva su tamaño. Se añadieron pasos al preparar el coche, los personajes y la primera vista, y la barra incluye como descripción accesible el texto que explica qué se está haciendo.

Para separar el trabajo de la interfaz del coste de montar el barrio se cargaron el HTML y el CSS del juego en Chromium con una escena de color liso. Se reprodujeron las 37 actualizaciones de las texturas y seis cambios de fase más, con un número fijo de oportunidades de repintado. Se alternaron dos pasadas de cada versión, en orden inverso para la segunda ventana. Se limitó el proceso al 35 % de un núcleo y 375 MiB sin intercambio. La tabla muestra medias de dos pasadas. Los tiempos son de CPU del hilo principal en milisegundos.

| Ventana | Recálculos de distribución | Tiempo de distribución | Tiempo total de tareas |
| --- | ---: | ---: | ---: |
| 896 × 504 | 98 → 43 | 15,56 → 7,41 | 108,24 → 93,07 |
| 375 × 812 | 101 → 43 | 14,38 → 7,54 | 105,58 → 95,32 |

El navegador puede seguir actualizando estilos durante la transición. En estas pruebas pasó de 96–101 a 111 recálculos de estilo. Con el ajuste del sistema para reducir el movimiento se comprobó que la transición estaba desactivada. Las dos ventanas acabaron con el 81 % indicado visualmente y en el atributo de accesibilidad. Se midió únicamente la interfaz. Al abrir el juego completo se registraron 44 valores crecientes entre el 7 % y el 100 % y se comprobó la descripción asociada a la barra.

### Memoria al preparar la entrega · 30 de diciembre de 2026

El empaquetador de JavaScript seguía en memoria al convertir las texturas y comprimir la cartografía. La compilación de la web también preparaba las imágenes dos veces. A partir de `4ef529b`, [la compilación](../tools/build.mjs) cierra esbuild al terminar los programas, conserva las imágenes como bytes para la web y prepara las direcciones base64 al montar el HTML. El servidor y la copia portátil usan los mismos recursos de alta resolución.

Se compararon los dos programas de compilación con la misma versión del juego (`fe780a3`), la caché de texturas preparada, Node 22.23.2, un 40 % de un núcleo y un límite de 955 MiB sin intercambio. Se invocaron con `--web` en el orden nuevo, anterior, anterior, nuevo. Se midió el grupo de procesos completo, incluidos los procesos hijos y los archivos en caché que el sistema le atribuye.

| Compilación | Pico de memoria (MiB) | CPU total (s) | Tiempo de reloj (s) |
| --- | ---: | ---: | ---: |
| Anterior | 815,71 y 818,92 | 4,39 y 5,06 | 10,98 y 12,62 |
| Actual | 440,13 y 440,13 | 4,92 y 4,60 | 12,30 y 11,50 |

El pico se redujo un 46 %. Las diferencias de tiempo son menores que la variación entre pasadas. Este ahorro se produce al construir el paquete en el equipo de desarrollo. Las cuatro pasadas dieron el mismo HTML y el mismo manifiesto SHA-256. Se verificaron los 85 archivos en cada una.

En dos ejecuciones independientes de `npm run servidor` y `npm run medir`, el grupo alcanzó 471,64 y 472,48 MiB, respectivamente. Se verificó el ZIP local y la coincidencia del HTML con `para-subir/index.html`. La instrumentación de partidas aparece únicamente en la copia de diagnóstico.

### Edificios, calzadas y pendientes · 30 de diciembre de 2026

Al leer las 25.904 partes de edificio del plano real, [el ajuste al contorno](../src/volumes.js) puede descartar lados completos antes de proyectar cada esquina (`d8ecbce`). Se comparte la prueba con patios, terrazas, miradores y pasos entre edificios. La unión exige una distancia inferior a 33 cm. A exactamente 33 cm se mantiene la pieza independiente.

En `3c45aa1` la [consulta de calzada](../src/network.js) tiene en cuenta el semiancho de cada vía al descartar tramos. Conserva la comparación final con el borde y el primer tramo en caso de empate. En el [perfil del terreno](../src/grading.js) se reservan las muestras de cada tramo de una sola vez. Las carreteras que se encuentran en un cruce siguen compartiendo el mismo punto de nivelación. Cada perfil guarda los datos geométricos necesarios para calcular la altura y prescinde de los atributos de circulación.

#### Qué se conservó

Se registraron los argumentos y el resultado de cada consulta durante la preparación de la ciudad y la precarga de la llegada a Carrefour. Se comparó `d8ecbce` con `3c45aa1` mediante el [medidor de mallas](../tools/medir-mallas.mjs) en Fluido a 1.357 × 627. En una segunda prueba se pidió toda la primera vista en una sola llamada y se usó la misma semilla de prueba para el sorteo de plazas del hospital. En el juego se sigue sorteando si queda una plaza libre o dos.

| Plano | Calzadas | Alturas de calle | Consultas de edificios | Objetos colocados | Mallas enviadas | Bytes de vértices e índices |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Real | 313.642 | 1.306.382 | 761.051 | 75.810 | 580 | 78.422.588 |
| Aproximado | 132.908 | 97.717 | 230.920 | 48.223 | 411 | 44.984.868 |

Coincidieron los argumentos, las respuestas de calzada y altura y la semilla del edificio encontrado. También coincidieron posiciones, orientaciones y variantes de los objetos comprobados y la huella SHA-256 de los vértices e índices antes de comprimirlos. La prueba cubre la preparación y la primera cámara. No recorre todos los barrios. El ajuste de volúmenes también se comparó con la versión anterior a `d8ecbce`. Las 40.678 piezas resultantes, incluido su orden, coincidieron en las 16 pasadas.

#### Cuánto trabajo se evitó

Pruebas aisladas con Node 22.23.2, prioridad baja, un núcleo al 35 %, 500 MiB y sin intercambio. Se midió el tiempo de CPU del hilo que hace los cálculos. Las consultas de los dos últimos grupos se repitieron con las coordenadas del registro anterior. Para medir solo las alturas se nivelaron los cruces antes de repetir la serie, sin construir los monumentos. Los tiempos se refieren a estas funciones por separado y no se suman al tiempo de apertura.

| Operación sobre el plano real | Pasadas por versión | Mediana de CPU anterior | Mediana de CPU actual |
| --- | ---: | ---: | ---: |
| Encajar los volúmenes | 8 | 205,45 ms | 103,15 ms |
| Consultar el borde de la calzada | 4 | 236,51 ms | 155,69 ms |
| Consultar la altura del perfil | 2 | 519,55 ms | 162,79 ms |

Se alternó el orden de las versiones. Para las alturas se usó el orden anterior, actual, actual, anterior. En el plano aproximado, el tiempo de CPU de calzadas pasó de 56,05 a 51,03 ms, pero el tiempo de reloj con el límite de CPU aumentó de 165,49 a 198,32 ms. Sigue pendiente comprobar la apertura completa en un móvil físico.

Las pruebas de [geografía](../tests/geography.test.mjs) cubren el margen de la fachada y los lados del contorno. Las de [carga](../tests/carga.test.mjs) comprueban calzadas superpuestas, vías peatonales, extremos de calle, pendientes, aceras en ladera y una segunda nivelación de los mismos cruces.

### Pausas en la copia sin conexión · 30 de diciembre de 2026

Se abrieron en Chromium tres copias del mismo juego de `ee52131`. La segunda añade la preparación por etapas de `796c085`. La tercera suma el cambio de formato de `28e8980`. Se midieron de la tercera a la primera y de la primera a la tercera. Cada vez se abrió un perfil nuevo y se repitió la entrada en el mismo perfil. Las doce aperturas se hicieron sin conexión exterior, con el mapa incluido, llegada a Carrefour, dibujo por software en Fluido a las 17 h, ventana de 896 × 504, un núcleo y un máximo de 1.700 MiB sin intercambio.

El tramo de preparación va desde «Iluminando la ciudad» hasta «Trazando las calles». Incluye el motor de dibujo, coche y personas y la espera hasta que está disponible el mapa. Se contaron las tareas largas de Chromium que coinciden con ese tramo, incluidas las que cruzaron un extremo. Para cada versión se indican el total de tareas largas y la duración de la más larga en cuatro aperturas. Los demás valores son medianas en milisegundos desde que se abre la página, salvo la duración del tramo.

| Versión | Inicio de «Preparando el Mediterráneo» | Duración del tramo | Tareas de 50 ms o más en el tramo | Mayor de ellas | Listo al abrir | Listo al recargar |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Referencia | 1.650 | 691 | 9 | 391 | 14.059 | 13.457 |
| Preparación por etapas | 1.651,5 | 704 | 3 | 77 | 13.934,5 | 13.390,5 |
| También con archivos en texto | 1.341 | 556,5 | 0 | — | 13.949,5 | 12.820 |

Repartir el trabajo permitió atender al navegador durante la preparación, aunque su duración mediana subió 13 ms en la segunda versión. Con solo cuatro observaciones queda por comprobar cuánto contribuyó el cambio de formato a evitar las otras tres pausas. En la tercera versión el primer dibujo después de pulsar W tardó 79,8 ms de mediana, frente a 78,4 ms de la referencia. Sigue habiendo pausas fuera del tramo. Al recargar se registraron tareas de hasta 1.005 ms antes de preparar el Mediterráneo y en las cuatro entradas al plano se registraron 14 tareas largas al construir la ciudad y nueve en la llegada. Queda abierta la revisión del arranque en el navegador y la comprobación en un móvil físico.

### Memoria de los edificios al entrar · 30 de diciembre de 2026

En `84295c2`, cada edificio que se monta a partir de un plano de piezas reserva los índices que ya figuran en ese plano. La reserva de vértices se mantiene independiente. Si una pieza necesita más espacio o empieza vacía, ambos bloques siguen creciendo.

| Mapa hasta la primera vista | Planos montados | Planos que ampliaban los índices | Bytes reservados antes | Bytes reservados ahora |
| --- | ---: | ---: | ---: | ---: |
| Real | 248 | 73 | 10.058.032 | 7.370.580 |
| Aproximado | 128 | 32 | 8.136.828 | 5.456.028 |

Se suman las reservas temporales de todos los montajes hasta esa vista. El pico de RAM requiere una medición aparte. Antes de retocar la fachada, con la semilla 122319 en el ensayo, las huellas de vértices e índices coincidían en las 580 mallas de la vista real y en las 411 de la aproximada.

### El cupé al girar y al acercar la cámara · 30 de diciembre de 2026

En `4a7934a` y `e4bfb93`, las juntas del capó, el maletero y las puertas siguen los paneles. Las ocho resistencias quedan en la luneta trasera. El interior de las aletas deja sitio a la dirección y a la suspensión. Los discos, la pinza roja y los radios se distinguen con las ruedas giradas. El neumático usa el ancho de banda y la caída del hombro que emplea la suspensión para subir bordillos.

| Piezas del cupé | Antes | Ahora |
| --- | ---: | ---: |
| Vértices entre las 32 mallas | 75.501 | 62.585 |
| Triángulos entre las 32 mallas | 84.986 | 72.210 |
| Geometría subida una vez, en bytes | 2.623.944 | 2.185.640 |
| Triángulos por rueda | 7.456 | 4.504 |
| Bytes de la rueda compartida | 300.544 | 126.872 |

Para repetir la medición, ejecutar [`node tools/medir-carroceria.mjs`](../tools/medir-carroceria.mjs). La referencia es el modelo de `84295c2`. Se recorre cada encuadre en 24 posiciones con pintura Marfil, a las 17 h y a 477 × 268 por software. El fondo es liso. Un salto es un cambio de más de 45 niveles de brillo en un píxel entre imágenes consecutivas. Un punto aislado tiene los cuatro vecinos al menos 53 niveles más claros. El exceso suma los cambios absolutos y descuenta la diferencia entre el principio y el final. También cambia al pasar un reflejo, así que hay que mirar las imágenes.

| Zona | Saltos medios antes y ahora | Puntos aislados por imagen antes y ahora | Exceso medio antes y ahora |
| --- | ---: | ---: | ---: |
| Capó | 20,35 → 5,22 | 59,79 → 0 | 1.748,43 → 292,43 |
| Puerta | 36,30 → 15,61 | 0 → 0 | 5.475,30 → 2.473,30 |
| Maletero | 28,83 → 14,48 | 5,04 → 0 | 2.082,17 → 804,52 |

Para revisar el hueco, se comparó la profundidad de cada rueda y su pinza por separado con la del coche entero a 192 × 124. Dos lados, siete posiciones de la dirección delantera, una trasera y cinco alturas de suspensión dieron 80 casos. La chapa tapaba parte de los 30 píxeles de radio centrales en los 80 casos de `4a7934a`. Ahora los deja libres en todos. En las 48 posiciones con la suspensión neutra o extendida queda libre toda la silueta. Al comprimirse, la aleta puede cubrir parte de la goma. La prueba de `tests/render.test.mjs` conserva 16 de estas combinaciones, incluidos los dos topes de giro.

### Entrada de la avenida del Mediterráneo · 30 de diciembre de 2026

En `74663a7`, los paneles de la tienda comparten los bordes. El cristal conserva sus divisiones y la marquesina sus lámparas. La chapa de los laterales y el techo suaviza sus pliegues cuando ocupan pocos píxeles. En el rótulo, el borde claro y una posición 63 cm más alta ayudan a distinguir las letras a contraluz. Para comprobarlo, abrir `?real&offline&lugar=30`, mirar la fachada de lado y repetir de noche y con `&cpu`.

Solo en la parte que incluye fachada, cubierta y rótulo, el plano en espera pasó de 111.816 a 96.024 bytes. Al dibujarlo pasó de 17.324 a 7.838 triángulos y de 1.051.576 a 463.444 bytes de geometría con índices de 16 bits. Las puertas, el acceso, las plazas y el recorrido de los peatones conservan sus posiciones.

Medianas de tiempo del hilo de dibujo por software en Node, en ms por imagen a 477 × 268. Se alternaron las dos versiones en cuatro bloques de 24 posiciones por encuadre tras el calentamiento, a las 17 h, con suelo y cielo. Se usó un núcleo limitado al 35 %. Los tiempos excluyen las esperas del sistema, el tráfico y el resto de la ciudad.

| Encuadre aislado | Referencia | Con los cambios |
| --- | ---: | ---: |
| Giro de la rueda en primer plano | 12,59 | 11,98 |
| Vista lateral con las llantas en movimiento | 14,27 | 12,90 |
| Vuelta al coche | 12,59 | 11,46 |
| Capó | 12,26 | 12,03 |
| Puerta | 13,39 | 11,60 |
| Maletero | 11,43 | 10,95 |
| Llegada con el cupé aparcado | 9,52 | 9,05 |
| Marquesina | 4,06 | 3,77 |
| Lateral de la tienda | 3,92 | 2,94 |

En Chromium sin red se compararon las mismas vistas con la gráfica integrada Intel en WebGL 2, en Equilibrado a 896 × 504, y por software, en Fluido a 477 × 268. Las pruebas del encuadre del garaje usan las luces y el fondo de la sala. Las de la tienda aíslan la fachada, el suelo y el vehículo. Los recuentos de WebGL incluyen las pasadas de sombras y reflejos cuando corresponden.

| Encuadre | Triángulos WebGL 2 antes y ahora | Llamadas de dibujo antes y ahora | Triángulos por software antes y ahora |
| --- | ---: | ---: | ---: |
| Tres cuartos en el garaje | 298.296 → 232.632 | 45 → 45 | 48.951 → 41.741 |
| Con la puerta abierta | 297.202 → 230.994 | 46 → 46 | 42.980 → 35.352 |
| Interior | 121.276 → 99.260 | 25 → 25 | 6.925 → 6.925 |
| Rueda delantera girada | 152.340 → 118.718 | 29 → 27 | 19.242 → 9.668 |
| Aparcamiento y entrada | 264.396 → 184.774 | 55 → 44 | 27.196 → 23.348 |

Con 24 posiciones de la cámara y WebGL 2, los puntos oscuros aislados del capó pasaron de 15,08 por imagen a cero. La suma de cambios de brillo una vez descontada la diferencia entre extremos bajó un 26 % en el trozo de chapa visto de lado. En la marquesina subió un 4,8 % pese a que los saltos mayores de 45 niveles bajaron de 63,78 a 58,78 por imagen. Con la rueda girando también subió, un 3,8 % en WebGL y un 9,7 % por software. El disco y los radios ahora recorren una zona que antes quedaba oculta. Conviene revisar visualmente estos cambios además de las cifras.

Se repitieron diez encuadres con pantalla táctil emulada de 812 × 375 en Fluido. Falta repetir el recorrido en un teléfono físico.

### Celdas y nivelación de calzadas vecinas · 30 de diciembre de 2026

En `f818868` al crear una celda se reserva espacio para el primer objeto. En el plano real, 54.603 de las 201.519 celdas revisadas conservaban un solo objeto al montar el barrio. En el aproximado eran 36.355 de 95.013. Para nivelar las calzadas, solo se comprueban repeticiones en los extremos compartidos. Las muestras interiores se crean para un único tramo. Se enlazan en orden de llegada y el índice temporal queda disponible para el recolector de basura antes de las 55 pasadas de ajuste.

Se comparó con `803b3a2` en Node 22.23.2. Para la memoria se recogió la basura en los mismos puntos de la preparación. El trabajo para encontrar calzadas vecinas se midió justo al completar la búsqueda, mientras el índice seguía presente. Los demás valores indican la memoria ocupada por objetos de JavaScript tras montar el barrio. Estas cantidades corresponden a momentos distintos y no se suman.

| Medición | Antes | Ahora |
| --- | ---: | ---: |
| Memoria temporal al buscar los 22.660 pares del mapa real | 25.972.216 bytes | 12.546.208 bytes |
| Barrio completo en el mapa real | 324.468.016 bytes | 319.571.480 bytes |
| Barrio completo en el plano aproximado | 134.073.872 bytes | 130.075.704 bytes |

Coincidieron los 122.242 valores de altura de las calles reales y los 7.736 del plano aproximado. También las posiciones y variantes de los 75.810 y 48.223 objetos, y los vértices e índices de las 580 y 411 mallas de la primera vista, respectivamente. Se fijó la semilla 122319 sólo para el ensayo. La vista real incorpora ya la nueva fachada.

En una prueba aparte con los perfiles del mapa real antes de situar los edificios, se repitió la búsqueda de parejas y el ajuste seis veces por versión, alternando el orden. El tiempo mediano del hilo de CPU bajó de 142,31 a 92,29 ms, con idénticas alturas en los 88.230 puntos distintos. No se guardó una tabla adicional para omitir tramos estables en las demás pasadas. Apenas acortaba el cálculo y aumentaba el tiempo entre algunas cesiones del hilo.

[Las pruebas de carga](../tests/carga.test.mjs) cubren la inserción y retirada en una celda compartida, la cota de los puntos interiores, el orden de ajuste de tres calzadas y el tratamiento de los enlaces una sola vez.

### El último apoyo, el salto y la caída · 30 de diciembre de 2026

Al frenar, el personaje recoge los pies de uno en uno. Si se pulsa salto antes de acabar, [la marcha](../src/marcha.js) conserva el desplazamiento del tobillo y lo suelta durante los primeros 152 ms (`6e1efee`). Un segundo salto arranca con la flexión que le quedaba al aterrizaje. Sobre un escalón, el talón libre se recoge antes de superar la cadera. El cálculo deja sitio para la zapatilla y mantiene la rodilla orientada hacia delante (`8e94e52`).

En primera persona, al caminar hacia atrás el brazo que avanza vuelve a acompañar a la pierna contraria (`6c928d5`). Al virar se abre un poco el brazo interior. Al aterrizar de lado, los hombros acompañan el giro de la cadera y dejan paso a la rodilla. La cámara mantiene el rumbo que eligió el jugador.

Al bajar de un saliente se conserva la posición del último apoyo aunque en ese instante no se haya dibujado ninguna imagen (`80a8c7b`). Se sostiene el extremo de la zapatilla que aún está encima del borde. Si la altura del siguiente peldaño cambia la previsión de aterrizaje, las piernas se extienden de forma gradual y amortiguan la diferencia al caer. La sombra de contacto queda en la cota del apoyo. Se conserva la trayectoria del salto y se sigue cayendo sin impulso al perder pie.

#### Cómo repetir las comprobaciones

Ejecutar `node tools/medir-marcha.mjs --saltos`. La prueba recorre 2.678 casos con 3.062 aterrizajes y 431.238 pasos de 1/120 s a partir de la salida. Se comparó con la marcha de `2768b78` usando el mismo [programa de medida](../tools/medir-marcha.mjs). En llano se combinan 32 fases de la zancada, tres velocidades y cuatro direcciones. En la escalera se varía el punto de llegada ante 11 peldaños de 16,6 cm con huella de 32 cm. El saliente mide 48 cm y se recorre sin pulsar salto, en cinco velocidades, tres direcciones y 58 fases.

| Movimiento | Casos | Tobillo al salir, mm | Cadera, mm | Rodilla, mm | Tobillo a la altura de la cadera o por encima |
| --- | ---: | ---: | ---: | ---: | ---: |
| En marcha | 384 | 4,5 → 3,7 | 34,2 → 34,2 | 98,7 → 89,3 | 0 → 0 |
| Frenando | 384 | 310,2 → 41,4 | 42,5 → 37,6 | 262,5 → 83,7 | 0 → 0 |
| Tras parar | 384 | 308,6 → 29,2 | 51,2 → 36,7 | 220,6 → 64,5 | 0 → 0 |
| Dos saltos seguidos | 384 | 4,5 → 3,7 | 157,6 → 42,6 | 201,1 → 89,3 | 0 → 0 |
| Subida | 136 | 126,6 → 126,6 | 272,1 → 63,2 | 831,4 → 228,9 | 194 → 0 |
| Bajada | 136 | 4,4 → 3,8 | 139 → 92,7 | 855 → 170,3 | 216 → 0 |
| Saliente | 870 | 452,4 → 4,1 | 448,5 → 38,8 | 453,9 → 134,6 | 0 → 0 |

El tobillo se mide respecto al personaje entre el instante previo y el primer paso. Para la cadera se toma el mayor cambio vertical entre pasos consecutivos y para la rodilla su mayor desplazamiento en el espacio, ambos en el mundo y durante toda la secuencia. La última columna cuenta cada pie en cada paso que cumple la condición. Al caer en subida todavía se registran casos de hasta 22,9 cm de movimiento de la rodilla entre dos pasos. La prueba busca los extremos de cada medida.

Tras aterrizar, el mayor hundimiento de los puntos de la suela medidos sobre la escalera de subida pasó de 67,1 mm a 0 y en el saliente, de 141 mm a 0. En vuelo sobre el saliente pasó de 128,2 mm a 0. Las cifras se redondean a décimas de milímetro. En superficies distintas o entre los puntos de muestra aún puede haber separaciones o cruces con una arista.

En los siete ejercicios, las consultas de terreno para animar la pisada pasaron de 2.181.596 a 1.993.483 (−8,6 %) con una postura por paso. En el saliente subieron de 928.702 a 935.787 (+0,8 %). Se conserva la prueba `--escaleras` para andar y correr sin saltar. En sus 395.520 pasos coincidió el informe completo, incluidas las 3.295.160 consultas.

Una comprobación local aparte repitió 1.344 secuencias a 30, 60, 90, 120, 144, 165 y 240 Hz. Coincidieron la posición, la velocidad, el rumbo, la fase de la zancada, la altura y los avisos de pisada y aterrizaje en 629.568 pasos. Repetir la misma postura para otra cámara tampoco alteró el resultado. Las [pruebas de animación](../tests/animacion.test.mjs) cubren la recogida de pies, los saltos seguidos, el apoyo en escaleras, la caída a distintas velocidades, la sombra y la marcha hacia atrás.

Con una altura de suelo sintética y cuatro pasos de simulación por imagen, se midió en Node 22.23.2 el tiempo de CPU del hilo que prepara el personaje antes del dibujo. Dos procesos alternaron el orden de las versiones en once tandas tras cinco de calentamiento. Al saltar cada 1,1 segundos la mediana subió de 47,3 a 49,4 µs en uno y de 41,1 a 43,5 µs en el otro. Bajaron las consultas al suelo de 9,09 a 8,54 por imagen. Sin saltar, las medianas fueron 47,0 → 43,1 µs y 43,9 → 44,0 µs para el jugador. Al sumar diez peatones, 106,7 → 88,1 µs y 90,4 → 100,9 µs. Estas mediciones no incluyen el coste de consultar la cartografía ni rasterizar el mundo. Queda por comprobar el juego en un móvil físico.

### Ropa, expresiones y visibilidad por software · 30 de diciembre de 2026

En `5d4141f`, al preparar una malla, [el motor por software](../src/software.js) tiene en cuenta cada vértice una vez por lote de triángulos. Un borde en común participa en los dos lotes. La ropa y la cara conservan una lista de índices desde la segunda pose. Si ningún vértice del lote se mueve, mantienen su caja anterior. La manga izquierda y la derecha comparten la lista y cada una conserva su propia pose. WebGL sigue su camino habitual.

[La prueba de personajes](../tools/medir-personajes.mjs) se ejecuta con `node tools/medir-personajes.mjs`. Reproduce cuatro pasos de simulación por imagen sobre un suelo ondulado y mide la preparación de las figuras hasta actualizar las mallas. En los saltos intenta despegar cada 1,1 s. En la terraza las cuatro personas hablan y gesticulan. Cada escena arranca por separado.

| Escena | Imágenes por pasada | CPU en `a86dd30` | CPU en `5d4141f` | Nuevos índices por escena |
| --- | ---: | ---: | ---: | ---: |
| Andar y correr | 468 | 336,18 µs | 119,87 µs | 8.702 bytes |
| Saltos | 462 | 331,05 µs | 119,34 µs | 8.702 bytes |
| Jugador y diez peatones | 315 | 405,74 µs | 201,15 µs | 31.082 bytes |
| Cuatro personas conversando | 138 | 1.215,50 µs | 498,80 µs | 31.910 bytes |

Mediana por imagen en nueve pasadas tras cinco de calentamiento. Node 22.23.2, prioridad baja, un núcleo al 35 %, sin intercambio. La cámara, las calles y el pintado de píxeles quedan fuera de esta prueba. Los índices ocupan 103.142 bytes cuando se animan los 17 modelos. La tabla cuenta solo los índices usados en cada escena.

En 7.020 poses coincidieron las 108.568 matrices y los bytes de vértices e índices con la referencia. Las 306 vistas comparadas, incluidas 77 de espejo, dieron el mismo color y profundidad en los 11.145.744 píxeles. [Las pruebas de dibujo](../tests/render.test.mjs) incluyen una malla con más de 65.536 vértices, lotes parcialmente inmóviles, dos lados de una prenda y una cara hablando.

Se recalcularon también las cajas de cuatro escenas guardadas. Se alternó el orden de las versiones en siete pasadas con dos repeticiones por pasada. La mediana de CPU por escena pasó de 27,77 a 21,73 ms en Pelayo, de 23,89 a 17,89 en el Anexo, de 27,49 a 21,74 en el claustro y de 21,04 a 15,07 en la playa de noche. Las mallas estáticas se preparan al incorporarlas al juego. Al girar la cámara, los 28 pares de imágenes coincidieron en color y profundidad.

#### Andar, correr y saltar en el paseo

Con Chromium sin conexión, el mapa incluido y tráfico en el paseo del Zapillo se comparó la actualización de los límites por software de `5d4141f` con `a86dd30`. Cámara lateral, 17 h, 896 × 504, dibujo por software a 477 × 268, Fluido y Eco a 30 fps. Se usó un único núcleo al 78 %, con prioridad baja, sin intercambio para el navegador. A los tiempos medidos con `performance.now()` les afectan las pausas de planificación del sistema. Se cuentan sólo las imágenes que se dibujan.

| Tramo | Imágenes antes y después | fps | Mediana de trabajo por imagen | Percentil 95 | Media de preparar al protagonista |
| --- | ---: | ---: | ---: | ---: | ---: |
| Andar | 441 y 441 | 29,97 → 29,97 | 19,2 → 19,1 ms | 24,3 → 23,8 ms | 0,532 → 0,261 ms |
| Correr | 441 y 441 | 29,97 → 29,98 | 18,7 → 18,5 ms | 22,2 → 22,6 ms | 0,552 → 0,267 ms |
| Saltar en carrera | 389 y 388 | 29,89 → 29,78 | 19,3 → 19,0 ms | 28,6 → 43,6 ms | 0,601 → 0,263 ms |

En total hubo 9 y 10 intervalos de más de 50 ms, ninguno por encima de 75 ms. El peor cambio se dio al principio del tramo de saltos. En los primeros 2,5 s hubo 10 y 23 imágenes con más de 35 ms de trabajo. En las siguientes 316 imágenes de cada partida, las medias fueron 19,21 y 18,94 ms y los percentiles 95 fueron 22,3 y 22,5 ms.

En la segunda pasada, 23 de las 24 imágenes de salto que superaron los 35 ms se concentraron en los primeros 2,21 s. Muchas se separaron unos 100 ms entre sí. Esta serie no registró cuándo se agotó el tiempo de CPU asignado al navegador. Hay que medir también esa limitación y repetir el recorrido en un teléfono físico antes de atribuir los picos a una causa.

### Calles sobre el agua y relleno del terreno · 30 de diciembre de 2026

En `d8bd3a3` el [terreno](../src/terrain.js) registra temporalmente los cuadrados de 48 m donde se ha pintado agua. Para cada tramo de calle se considera su anchura y se añade una celda de margen. Si puede tocar el agua se hace la comprobación habitual en la cuadrícula de 3 m. Las calles conservan el paso sobre el mar y los cauces. El Cable Inglés sigue elevado. Las áreas pintadas por encima del agua conservan su superficie.

| Trabajo al entrar en el mapa incluido | Antes | Ahora |
| --- | ---: | ---: |
| Tramos de vía que se recorren paso a paso | 60.985 | 2.589 |
| Puntos de muestreo en el eje de la vía | 471.997 | 26.146 |
| Celdas candidatas antes de recortar por los límites del mapa | 10.841.517 | 601.522 |
| CPU del ajuste de las vías | 59,47 ms | 7,65 ms |
| CPU de toda la preparación del terreno | 90,14 ms | 31,42 ms |

La tabla temporal ocupa 39.144 bytes. Tras recortar los extremos se visitaron 596.590 celdas y se convirtieron 1.848 en muelle o suelo urbano. En 38.958 de las 42.081 filas pintadas bastaba con dos cruces. Al reservar el par y ordenar sólo las filas más complejas, la memoria asignada al pintar pasó de unos 55,69 a 11,64 MiB por carga. Es una estimación por muestreo de V8 en cuatro pasadas e incluye los objetos que se liberan durante la carga.

Medianas del hilo de JavaScript en Node 22.23.2. Se alternaron diez pasadas por versión tras tres de calentamiento con prioridad baja, el 35 % de un núcleo y sin intercambio. El plano aproximado prescinde de la tabla de agua. En once pasadas al 25 % de un núcleo, preparar su terreno pasó de 13,05 a 8,20 ms de CPU. La lectura del archivo y las mallas de la ciudad quedan fuera de estas mediciones.

Coincidieron las 9.976.428 celdas, el perfil de costa y la posición del Anexo en cada uno de los dos planos. Se compararon además 32 planos de prueba con 6.208 vías, incluidos bordes del mapa, cruces, tramos de longitud cero y avenidas de hasta 74 m de ancho, y se pintaron 640 áreas tras la carga. [La prueba de la orilla](../tests/carga.test.mjs) comprueba una calle tangente, una diagonal, dos superficies con agua, el entrante de una parcela y una plaza añadida después.

### Portales junto a la calle · 30 de diciembre de 2026

Durante la preparación de la ciudad se repiten muchas consultas en la misma acera. Al asociar los portales a los edificios se conservan los límites de las parcelas de cuatro celdas recientes. Se recorren sus polígonos y patios en el mismo orden y se libera la referencia al terminar la fase. Una consulta normal de la partida sigue leyendo la geometría del momento. Para buscar una salida a la calle se reutilizan una cola y una marca por casilla, con 24.843 bytes en total. Se mantiene la cesión del hilo al recorrer los portales.

Se comparó `ea505f3` con `d10bbc1` al situar los 4.574 portales del mapa incluido. En las 405.062 consultas se obtuvo el mismo edificio o la misma ausencia de edificio. Coincidieron la asignación y el orden de las 4.318 fachadas resultantes. En 150 planos de prueba también coincidieron 1.344.348 consultas y 18.772 frentes, incluidos patios, pasajes y fachadas en diagonal.

| Preparar los portales con el mapa incluido | Antes | Después |
| --- | ---: | ---: |
| Mediana de CPU del hilo, cinco pasadas | 534,46 ms | 403,46 ms |
| Asignaciones temporales estimadas por el muestreo de V8 | 644,20 MiB | 308,29 MiB |

Para repetir la medición, preparar la ciudad hasta el comienzo de la etapa de portales, conservar los contornos y restablecer las fachadas antes de recorrer de nuevo `linkPortals`. Alternar el orden de las versiones y medir con `process.threadCpuUsage()`. Pasar el muestreador por separado. La segunda fila suma asignaciones durante la fase, incluidas las ya recogidas. No mide la memoria máxima del proceso. Comprobar la geometría con `node --test tests/pasajes.test.mjs tests/carga.test.mjs`.

### Calle más cercana · 30 de diciembre de 2026

Desde `c11d06a`, la [red de calles](../src/network.js) evita proyectar el punto sobre los tramos que quedan enteros más allá de la mejor distancia encontrada. El descarte se hace después de aplicar el filtro. Se mantienen el orden de las consultas, el primer resultado en un empate y la exclusión del tramo que cae justo en el límite del radio.

| Mediana de CPU del hilo en Node por serie de consultas | Antes | Después |
| --- | ---: | ---: |
| 20.783 búsquedas para situar portales del mapa incluido | 59,31 ms | 51,31 ms |
| 18.000 posiciones alrededor de las calles | 71,33 ms | 64,18 ms |

Se compararon siete pasadas cambiando el orden tras dos de calentamiento. Las 38.783 respuestas coincidieron en la vía elegida, la distancia, las coordenadas y la posición dentro del tramo, incluidas las consultas que no devolvieron una vía. Para la segunda serie se combinaron diez radios entre 3 y 800 m, los modos a pie y en coche, las calles con nombre y un filtro por identificador. Los tiempos se refieren sólo a la búsqueda. El efecto en la entrada a la partida se mide aparte.

La [prueba de carga](../tests/carga.test.mjs) incluye un cruce peatonal, dos calles a igual distancia, un tramo sin nombre, una vía rápida y la consulta desde otra celda del mapa.

### Caídas junto a una pared · 30 de diciembre de 2026

Desde `0cc291a`, al rozar una esquina, el peatón se aparta por el lado que queda libre según la marcha del coche. El cálculo usa la dirección del vehículo antes de desviar el impulso. Así se evita que el peatón vuelva hacia el mismo paragolpes que acaba de alcanzarlo, incluso al dar marcha atrás.

Una fachada absorbe el movimiento perpendicular. El roce frena el deslizamiento a lo largo de la pared. En el paso en que se toca el muro sólo se corrige la fracción de tiempo que falta. Si el cuerpo arranca muy cerca del muro, la cadera se aparta al bajar los hombros y la sombra sigue el mismo movimiento. El coche prevé el espacio que ocuparán los brazos al terminar la caída. No se añaden mallas ni consultas del entorno durante el dibujo.

En el [ensayo de golpes](../tests/golpes.test.mjs), con el coche a 12 m/s, el peatón a 30 cm del eje y la pared a 1,30 m, el avance en paralelo al muro pasó de 2,97 a 7,42 m. Antes se detenía cuando aún llevaba 8,63 m/s. Con 20° de entrada ahora avanza 4,26 m, con 45° avanza 1,17 m y de frente, 55 cm. Son distancias en el sentido de la marcha hasta que vuelve a levantarse.

| Comparación con `660800f` | Contactos | Solapamientos de más de 1 mm entre el cuerpo y el coche, antes | Después |
| --- | ---: | ---: | ---: |
| Tres distancias, seis ángulos, cuatro puntos de contacto, siete velocidades y cuatro tasas de fotogramas | 2.016 | 113 | 0 |
| Contactos cerca de las esquinas a 120 y 240 fps | 2.100 | 964 | 0 |
| Posiciones y velocidades variadas, de 15 a 240 fps | 2.599 | 156 | 0 |

El ensayo usa `driveCar`, `avanzarGolpes` y la pared recta de `juntoAFachada`. Se compara la huella de `standing` con `chassis` tras cada subpaso. Se cuenta cada caso una sola vez aunque el contacto dure varios pasos. Todos llegan al suelo y vuelven a ponerse en pie sin un segundo lanzamiento. Cuando apenas hay espacio el recorrido puede ser muy corto. En la última serie, 34 personas se desplazaron menos de 15 cm frente a 15 antes. Todas tenían la pared a menos de 82 cm y estuvieron tendidas al menos 1,15 s.

En la serie de 2.599 colisiones, el número de casos en los que el coche retrocedió más de 3 cm bajó de 50 a 12. Se cuenta cualquier retroceso, incluido el rebote del propio coche contra la fachada. El máximo, 14,87 cm, fue el mismo en las dos versiones.

#### Comprobaciones con los dos planos

El [ensayo de fachadas](../tools/medir-caidas.mjs) busca ocho calles con espacio suficiente para la maniobra. Se acerca a la pared en paralelo y con un ángulo de 20°, a 8 y 12 m/s. Repite el recorrido a 15 y 60 fps. Para cada impacto comprueba la caída, al menos medio segundo tendido, la separación respecto al coche y la vuelta a pie. La persona debe retomar la marcha y andar más de un metro.

```sh
node tools/medir-caidas.mjs --fachadas
node tools/medir-caidas.mjs --fachadas --local
```

En el mapa incluido se completaron las 64 caídas y recuperaciones. En 56 de ellas el cuerpo se deslizó más de 8 cm junto al muro. En la calle Altamira el alcance fue de 1,72 m en paralelo a 12 m/s. En la carrera del Perú llegó a 7,22 m. La comprobación de desarrollo con el plano aproximado también completó 64 recuperaciones. En ambos planos la diferencia máxima de alcance entre las dos tasas de fotogramas se redondeó a 0,00 cm.

La huella del coche deja margen alrededor de la chapa. En 552 casos con el cuerpo cerca del frontal se revisaron las posiciones de los vértices del personaje. En dos casos se adentraban en el margen de la huella, hasta 3,38 cm. Durante el ajuste se contrastaron 42 posturas cercanas al frontal con los triángulos opacos del modelo del coche. La distancia mínima de los puntos comprobados a la superficie del paragolpes fue de 3,14 cm. La comprobación cubre estas posturas concretas. Para volver a probar las manos al levantarse, la marcha atrás y la aproximación a 44 m/s, ejecutar `node --test tests/golpes.test.mjs`.

### Prueba de juego pendiente en un teléfono físico

- Abrir el HTML portátil y la web en el mismo teléfono. Usar los ajustes Fluido y Eco a 30 fps. Primero cargar el mapa incluido en frío y luego repetir con caché.
- En la avenida del Mediterráneo, abrir Pausa → Garaje, elegir el cupé, acercarse a una rueda con dos dedos y abrir la puerta. Volver a la carretera, girar despacio y mirar la fachada de lado. Probar el giro y el freno a la vez.
- En el paseo del Zapillo, andar, correr, girar, subir un bordillo y encadenar dos saltos. Repetir con la cámara fija y la cámara libre. Observar el pie que se despega del suelo y la rodilla al aterrizar.
- Probar la maniobra lenta y un contacto por encima de los 2,2 m/s de velocidad relativa en el juego. Comparar un roce con la esquina y un golpe centrado. Comprobar que la persona tiene sitio para levantarse y retomar el paseo. Salir del coche, viajar o recuperarlo y verificar los controles.
- Repetir una vuelta tras diez minutos. Anotar los intervalos largos, la temperatura y la respuesta táctil junto al perfil y la resolución que haya elegido el juego. Antes de atribuir una diferencia al dibujo, comprobar si ha cambiado la escala automática.

### Integración de los paseos y las campanadas · 31 de diciembre de 2026

| Cambios publicados | Código en `master` | Copia en `web` | Pruebas superadas |
| --- | --- | --- | ---: |
| Crónica del Zapillo, conducción, paseo, contacto con peatones y marcha | `6cdc0ce` | `de67128` | 2.639 |
| [Caída desde mitad de la zancada y vuelta a la acera](#de-la-zancada-al-suelo--31-de-diciembre-de-2026) | `7885271` | `d17f01d` | 2.704 |

En ambas entregas se comprobaron los archivos de `dist/` frente a la rama publicada y los scripts que servía el sitio web. Sigue pendiente la [prueba en un teléfono físico](#prueba-de-juego-pendiente-en-un-teléfono-físico).

En `35f4186` se incorporaron las novedades de `master` hasta `46c7583`. En [actividades](../src/actividades.js) se mantienen los accesos directos a los retratos y a la faluca. El 31 de diciembre, en hora de Almería, «Tomar las uvas» encabeza la lista. Al empezar el plan se vuelve a comprobar la fecha por si cambió el día mientras estaba abierto el menú.

La [tabla de barrios](capital.md) conserva la terraza de Santa Clara en S01 y el recorrido desde La Guinda en S02. El cambio `76e620b` añade también la Policlínica y el paseo hasta la Estación.

Para repetir la comprobación, iniciar `npm start` y abrir cada enlace con el mapa incluido. Alternar entre `&cpu` y `&webgl`.

| Enlace local | Qué comprobar |
| --- | --- |
| [Plaza de la Catedral](http://127.0.0.1:4173/?real&offline&plan=Uvas) | El 31 de diciembre, mirar el reloj y pulsar la tecla de interacción. Deben aparecer las doce uvas. El resto del año, comprobar el aviso de fecha. |
| [Carmen de Burgos](http://127.0.0.1:4173/?real&offline&plan=Colombine) | Abrir la ficha de Carmen y cerrar el álbum para volver al paseo. |
| [Travesía en la faluca](http://127.0.0.1:4173/?real&offline&plan=El-Zapillo-Travesia) | Comprobar el destino, el timón y el paso por las boyas. |
| [Terraza de Santa Clara](http://127.0.0.1:4173/?real&offline&plan=El-Zapillo-TerrazaSantaClara) | Tomar un café, levantarse y retomar el paseo a pie. |
| [Desayuno en Sandra](http://127.0.0.1:4173/?real&offline&plan=TostadaSandra) | Observar cómo la tostada pasa del plato a la mano. Levantarse a mitad del gesto y comprobar que la tostada vuelve al plato. |

En `8a69a66` se incorporaron la [plaza de los Derechos Humanos](capital.md) y el desayuno en Sandra. La [prueba de la terraza](../tests/paseo-placeta.mjs) cubre los dos asientos bajo la sombrilla, a 20 y 60 imágenes por segundo. Comprueba el gesto de comer, la devolución de la tostada al plato y la vuelta a la posición de pie. También se recorrió [Santa Clara](../tests/zapillo-paseo.mjs) desde la arena y desde el coche.

Antes de publicar se ejecutaron siete tandas en Node 22.23.2. Pasaron 578 pruebas de animación, gráficos, memoria, conducción, controles, actividades y mapas. Los recorridos específicos de integración añadieron 53 comprobaciones en el plano aproximado y 69 en la ciudad incluida, con [Restoy](../tests/restoy.mjs) y las dos terrazas. Ninguna quedó omitida. El proceso de la tanda más grande alcanzó 593 MiB en su grupo de control. Esta medida corresponde a las pruebas de Node sin dibujar la ciudad en pantalla. El consumo en el teléfono sigue pendiente de medición.

### De la zancada al suelo · 31 de diciembre de 2026

Cuando le alcanza el coche, el peatón mantiene el mismo pie adelantado y conserva la flexión de los codos. A medida que gira el cuerpo, recoge el pie más próximo al coche y abre las manos para apoyarse. Si tiene poco sitio entre la fachada y la carrocería, espera a estirar las piernas antes de girar para seguir su camino. Se mantienen los umbrales de caída, el reparto del impulso y la posibilidad de frenar a paso de maniobra.

[La simulación](../src/golpes.js) guarda la fase de la zancada y comprueba la distancia al coche una vez por avance, al terminar los subpasos. Cuando ambos están quietos reutiliza el último contacto del turismo. [El dibujo](../src/people.js) y la sombra leen la misma postura. Para la zapatilla de calle se usa el contorno de [la propia suela](../src/ropa.js). El cálculo de apoyo no recorre los vértices durante la partida.

Para comprobarlo, ejecutar `node --test tests/golpes.test.mjs tests/animacion.test.mjs`. En el [ensayo de golpes](../tests/golpes.test.mjs) se comparan pecho, pies, codos y muñecas en el mismo instante, antes y después de recibir el impulso. La prueba repite el dibujo para una segunda cámara, compara el calzado a 15, 30, 60 y 120 fps y revisa el hueco al caer y al incorporarse.

| Mayor cambio de posición al iniciar el contacto | Antes | Después |
| --- | ---: | ---: |
| Tobillo | 467 mm | 0 mm |
| Codo | 292 mm | 0 mm |
| Muñeca | 628 mm | 0 mm |
| Pecho a la altura de los hombros | 137 mm | 0 mm |

Comprobación local de 768 combinaciones de velocidad de marcha, intensidad del golpe, orientación y fase del paso sobre suelo llano. Se mide el salto de postura sin adelantar el reloj, con las posiciones relativas al cuerpo y redondeadas al milímetro. En otro ensayo se revisaron los vértices próximos al pavimento, la pared y el frontal del coche en 240 caídas y 432 incorporaciones. En las muestras comprobadas no hubo penetraciones superiores a 1 mm.

En Node.js se alternaron once tandas de 3.500 dibujos por versión tras tres de calentamiento. La mediana de CPU por personaje pasó de 3,63 a 3,62 µs al caminar, de 6,09 a 6,10 µs durante el giro y de 6,24 a 5,33 µs ya en el suelo. La comprobación de distancia con el coche en movimiento añadió 0,07 µs por avance de un peatón caído en esa escena. Estas medidas cubren la preparación de las posturas en el equipo de desarrollo. Queda por medir el tiempo de fotograma en un móvil de gama media.

### Red principal de calles · 31 de diciembre de 2026

[El enlace entre las estaciones](../src/estacion-enlace.js) necesita saber qué aceras llevan al resto de la ciudad. En el mapa incluido, [la búsqueda](../src/network.js) puede devolver el control cada 2.048 tramos recorridos. Al pasar por zonas ya resueltas o sin acceso, hace otra pausa cada 12.288 tramos examinados. Cada cruce se abre una sola vez. Para evitar copiar listas de calles, basta guardar dónde empieza y termina cada grupo en la cola de búsqueda.

Gana el grupo con más metros de calle. En caso de empate sigue ganando el primero. El GPS y el taxi pueden pedir el resultado completo y reutilizarlo. Una búsqueda que ha cedido el hilo conserva sus datos provisionales en local.

| Plano | Tramos accesibles de la red principal a pie | En coche | CPU de las dos búsquedas antes | Después |
| --- | ---: | ---: | ---: | ---: |
| Mapa incluido | 59.227 | 36.029 | 30,73 ms | 25,87 ms |
| Aproximado | 7.455 | 6.849 | 2,26 ms | 1,75 ms |

Se comprobó la selección tramo por tramo, 61.019 en el mapa incluido y 7.465 en el aproximado. Se alternó el orden de las versiones en Node.js y se vació la caché de rutas antes de cada cálculo. La tabla recoge la mediana de seis tandas después de dos de calentamiento. Se hicieron cuatro cálculos por modo de viaje y tanda con el mapa incluido y 25 con el aproximado. La medida suma el trabajo de calcular ambas redes una vez. El juego las prepara cuando las necesita.

En dos comparaciones con el mapa incluido, el trabajo de la estación Intermodal se repartió en 58 tandas en vez de 25. La tanda más larga pasó de 41,76 a 5,13 ms de CPU en la primera comparación y de 28,37 a 4,99 ms en la segunda. Se midió sólo la preparación de la estación. Para comparar todo el mobiliario entre arranques conviene repetir el mismo [sorteo de plazas en el Hospital Torrecárdenas](../src/aparcar-hospital.js).

Para revisar las restricciones de acceso y la pausa en mitad del paseo, ejecutar `node --test tests/carga.test.mjs`. [Las pruebas](../tests/carga.test.mjs) cubren un circuito con desvíos, dos rutas empatadas, una calle sólo peatonal y dos consultas que se solapan.

### El mar y las laderas de la sierra · 31 de diciembre de 2026

[El paisaje](../src/ground.js) se prepara por filas. Para dibujar los dos triángulos de cada celda basta conocer las esquinas de esa fila y de la anterior. Al avanzar, se conservan los extremos que después cierran la montaña por los costados. Cada nueve filas el juego devuelve el control a la pantalla de carga.

Antes de dibujar se conoce el tamaño del mar, las tres laderas y sus cierres. [Las mallas](../src/mesh.js) reservan los vértices y los índices de una vez. Con las alturas del mapa incluido y WebGL se evitan 17 ampliaciones que copiaban 7,83 MiB.

| Plano y dibujo | Reservas acumuladas antes | Después | Memoria de las mallas terminadas antes | Después |
| --- | ---: | ---: | ---: | ---: |
| Incluido con WebGL | 15,94 MiB | 7,69 MiB | 8,12 MiB | 7,69 MiB |
| Incluido por software | 5,47 MiB | 2,36 MiB | 3,00 MiB | 2,36 MiB |
| Aproximado con WebGL | 7,94 MiB | 2,17 MiB | 4,12 MiB | 2,17 MiB |
| Aproximado por software | 1,67 MiB | 0,66 MiB | 1,01 MiB | 0,66 MiB |

La primera cuenta suma todos los bloques de vértices, índices y normales que se piden durante la construcción, incluidos los que se sustituyen al crecer. La segunda mide los bloques que siguen en uso al terminar. El pico de memoria del proceso depende también de la recogida de basura y de las otras partes de la ciudad.

La comparación usa el mapa incluido y el paisaje de `783e0ec` como referencia. Se alternaron doce tandas en Node.js 22.23.2 en un Intel Core 7 240H, con un límite del 28 % de un núcleo y sin intercambio. Se descartaron las tres primeras. La mediana de CPU para construir las dos mallas pasó de 43,89 a 26,51 ms en WebGL y de 23,21 a 20,83 ms por software. Las dos versiones produjeron los mismos vértices, índices, normales y límites de visibilidad en ambos planos.

Para comparar la luz, el color y la profundidad de seis vistas y comprobar las reservas, ejecutar `node --test --test-name-pattern=sierra tests/render.test.mjs`.

#### Comprobación antes de mover el personaje

Se comparó `569c4fb` con `b860ba8`. En ambas versiones del plano incluido se contaron 50.804 edificios y 75.868 objetos de calle. En el aproximado coincidieron los 20.434 edificios y los 48.228 objetos. Se comprobó el número de edificios y, para cada objeto, el tipo, la posición, la orientación, el radio, la altura y la variante, en el mismo orden. También coincidieron la cuadrícula de alturas y los tramos seleccionados para caminar y conducir.

Para que el azar no cambiara los coches de Torrecárdenas entre mediciones se pasó `random(31122026)` a [`sortearHuecos`](../src/aparcar-hospital.js) en la prueba. En el juego se mantienen libres una o dos plazas elegidas al entrar.

#### Desde que se abre el juego hasta el primer paso

Se abrieron las dos copias portátiles desde disco en Chromium, sin conexión, con tráfico, calidad automática y el límite de 30 fps de la opción Ahorro. Se usó un Intel Core 7 240H, sin aceleración gráfica, en una ventana de 608 × 340. El navegador y la prueba compartieron el 74 % de un núcleo, sin intercambio para esos procesos.

Cada sesión empezó con un perfil limpio. Al ocultarse la pantalla de carga se pulsó W en Carrefour y se soltó al aparecer `1 m` en el [contador del paseo](../src/hud.js), que [redondea la distancia](../src/simulation.js). Se recargó el juego y se repitió la salida. Se alternó el orden de las versiones y se hicieron dos sesiones por versión y plano. En las 16 salidas se comprobó el movimiento con el contador, sin errores ni peticiones externas.

La tabla recoge las medias en segundos. La espera va desde la navegación hasta el cambio del contador. La CPU se midió en el hilo del navegador que ejecuta el juego, al consultar el estado después del primer paso.

| Plano y apertura | Espera antes | Espera después | Tiempo de CPU antes | Tiempo de CPU después |
| --- | ---: | ---: | ---: | ---: |
| Incluido · primera apertura | 17,426 | 17,531 | 6,215 | 6,173 |
| Incluido · recarga | 16,012 | 16,029 | 5,945 | 5,846 |
| Aproximado · primera apertura | 9,683 | 9,941 | 3,285 | 3,431 |
| Aproximado · recarga | 8,697 | 8,577 | 3,288 | 3,246 |

Con el plano incluido, el grupo completo llegó a 1296 y 1440 MiB en las dos sesiones anteriores y a 1351 y 1416 MiB en las actuales. Con el plano aproximado se midieron 1073 y 1074 MiB antes y 1063 y 1013 MiB después. Cada pico incluye la recarga, que puede coincidir con memoria aún ocupada por la partida anterior.

Con el plano aproximado, la primera entrada tardó 0,26 s más y la recarga, 0,12 s menos. En la primera entrada, los rótulos del Estadio y el Palacio y de los árboles y señales permanecieron en pantalla 135 y 102 ms más de media. El de los barrios estuvo visible 134 ms menos. El [aviso de los árboles y señales](../src/city.js) sigue visible al [preparar la sierra](../src/world.js). Cada aviso cubre varias tareas y el navegador decide cuándo actualizar la pantalla.

Al medir las mallas del plano aproximado por separado en Node.js se observó mucha variación entre construcciones individuales. Para reducirla se midieron tandas de siete construcciones seguidas, alternando el orden de las versiones y limitando la prueba al 22 % de un núcleo. Se descartaron las cuatro primeras tandas. En las doce siguientes, la mediana de CPU por construcción pasó de 16,07 a 12,08 ms en WebGL y de 14,23 a 11,93 ms por software.

En el plano incluido cambió el signo de la diferencia de memoria al invertir el orden. Dos sesiones por caso no bastan para atribuir un aumento o una reducción del consumo total a las mallas. El ahorro de reservas del paisaje y el tiempo de preparación de la estación se midieron por separado. Queda por repetir la entrada en un teléfono de gama media.

En las 16 salidas, la tarea más larga del navegador incluyó el cambio de «Preparando la ciudad» a «Preparando el Mediterráneo». Duró entre 387 y 541 ms en las ocho primeras aperturas, con una mediana de 471 ms. En las ocho recargas duró entre 710 y 898 ms, con una mediana de 746 ms. Es una medida de la copia sin conexión. Para elegir qué dividir conviene medir por separado la lectura de la página, la de los archivos incluidos y el comienzo del programa.

### Al saltar por las escaleras · 31 de diciembre de 2026

Cuando el personaje aterrizaba de lado, la puntera podía alcanzar el segundo escalón antes de que subiera el cuerpo. El tobillo cambiaba de altura de golpe y la rodilla lo seguía. Al retroceder ocurría algo parecido cuando el pie dejaba atrás el canto de un peldaño.

En [la animación de marcha](../src/marcha.js) el pie libre empieza a subir al acercarse al borde. Al salir por el otro lado, la punta conserva parte del apoyo hasta salvarlo. Una vez localizado el canto, se deja de medir en cuanto el pie tiene altura suficiente para pasar por encima. En una caída de espaldas en carrera, la cadera deja más espacio a la pierna que está en el aire. El impulso, la gravedad y el instante de tocar suelo se calculan igual que antes.

#### Cómo repetir los saltos

Ejecutar `node tools/medir-marcha.mjs --saltos`. La prueba sitúa los peldaños 24 pasos de simulación antes del despegue, con el personaje ya a velocidad constante. Antes aparecían en el momento de saltar. Eso movía el suelo de un fotograma al siguiente y falseaba el resultado del tobillo al despegar.

Para comparar las dos animaciones se utilizó esa misma prueba en ambas. En cada sentido se hicieron 136 saltos, andando y corriendo, con cuatro orientaciones y 17 instantes de despegue. Los escalones miden 16,6 cm de alto y 32 cm de fondo.

| Mayor desplazamiento de la rodilla en 1/120 s | Antes | Después |
| --- | ---: | ---: |
| Al subir | 22,89 cm | 13,58 cm |
| Al bajar | 17,03 cm | 13,47 cm |

Con `node tools/medir-marcha.mjs --saltos --perfiles` se comprobaron también cinco perfiles con el fondo, la altura y el número de peldaños de un tramo de las escaleras de El Puche, Machado, Puerto Sur, Cortijo y Aljibe. Para cada frecuencia se combinaron seis orientaciones, dos ritmos, dos sentidos y nueve instantes de impulso. La física sigue avanzando con pasos de hasta 1/120 s y el dibujo toma una muestra por imagen.

| Frecuencia | Saltos | Mayor desplazamiento de la rodilla entre dos imágenes antes | Después |
| ---: | ---: | ---: | ---: |
| 30 fps | 1.080 | 44,78 cm | 41,69 cm |
| 60 fps | 1.080 | 28,02 cm | 23,54 cm |
| 120 fps | 1.080 | 24,27 cm | 13,53 cm |

Se mide el movimiento de la rodilla en el mundo, incluido el avance del personaje. Para cada fila se compara la misma frecuencia. A menor frecuencia pasa más tiempo entre imágenes.

En estas 3.240 pruebas se midieron diez puntos del perfil de la suela. El mayor hundimiento observado pasó de 3,1 mm a menos de 0,1 mm. El espacio vertical mínimo entre tobillo y cadera pasó de 12,9 a 15,52 cm. También se repitieron `--giros`, `--mando` y `--bordillos` sin cambios en sus resultados.

#### Subir andando, correr y retroceder

Con `node tools/medir-marcha.mjs --escaleras` se repitieron los recorridos sin saltar. En las veinte combinaciones de tramo, sentido y ritmo, el mayor cambio vertical del tobillo se redujo en nueve y siguió igual en once. En los 395.520 pasos de simulación, la cadera se desplazó más de 45 mm en 3.384 ocasiones frente a 3.424 antes. Su mayor desplazamiento siguió siendo de 74 mm.

En ese recorrido se consultó el suelo 3.270.762 veces frente a 3.295.160 antes. En la prueba de 3.240 saltos, la búsqueda del borde de los escalones elevó las consultas de 1.465.497 a 1.505.688. La diferencia equivale a 0,13 consultas más por imagen. Se comparó el tiempo de la postura completa después de revisar también cómo se encuentra la altura de una calle y de un interior.

#### Buscar el suelo de la calle y de los interiores

La [consulta de aceras](../src/cycleways.js) recorre las calles que pasan por la celda del pie. Una vez encontrada una calzada, las demás calzadas y las sendas ordinarias ya no cambian la altura. Se siguen comprobando los carriles bici, la plataforma del Paseo y las bocacalles de Reyes Católicos, aunque estén al final de la lista.

Las [salas de la ciudad](../src/city.js) se agrupan en celdas de 128 m. Una sala girada puede tocar más de una. Si una esquina cae en la separación se comprueba su contorno en ambas celdas. Se conserva el orden del plano cuando coinciden dos interiores. La cámara puede ampliar la búsqueda y consultar todas las salas, también las de la celda vecina.

Se comprobó la altura de la calle en 219.397 puntos del plano incluido y 20.030 del aproximado, con 93.411 y 2.727 comprobaciones junto a bordes. Todos dieron el mismo resultado. En el plano incluido se alternó el orden de las versiones en siete tandas de 10.300 consultas por grupo, tras tres de calentamiento. La mediana de CPU por consulta pasó de 5,43 a 3,60 µs en calzada, de 9,17 a 8,27 µs en la acera y de 10,74 a 9,57 µs en carril bici.

#### Tiempo de la postura completa

Se midió el código publicado en `38e4578` con el plano incluido en Node.js 22.23.2, en un Intel Core 7 240H al 61 % de un núcleo. Se comparó con la marcha y las consultas de suelo de `a023da7`. Las 21 salas ocuparon 32 celdas. Se compararon las consultas de sala y de peldaño en 69.015 puntos y 1.656 posturas calculadas con la misma animación y ambos métodos de consultar el suelo. Todas coincidieron.

La tabla incluye la animación y las consultas desde los dos pies. El cálculo de la física y el dibujo se dejaron fuera del cronómetro. Se avanzó a 120 pasos por segundo y se guardó una postura cada cuatro pasos. Se alternó el orden de las versiones en tres rondas de calentamiento y nueve de medida, con 4.200 posturas por ronda en la calle y 25.200 en las escaleras. Se indica la mediana de tiempo de CPU por postura.

| Movimiento | Antes (µs) | Después (µs) |
| --- | ---: | ---: |
| Andar | 15,76 | 9,73 |
| Correr | 19,28 | 11,48 |
| De pie | 8,64 | 4,82 |
| Saltar al subir por Puerto Sur | 2,63 | 2,70 |
| Saltar al bajar por Puerto Sur | 1,58 | 1,60 |

Se empleó menos tiempo en las nueve rondas al andar, al correr y de pie. Al saltar en la subida, las nueve rondas tardaron entre 0,03 y 0,26 µs más por postura. En la bajada se observaron diferencias en ambos sentidos.

En los saltos de Puerto Sur se alternaron la marcha y la carrera, de frente y de espaldas. Son medidas del hilo de JavaScript. Sigue pendiente medir la partida completa en un móvil físico.

Para repetir las comprobaciones de apoyo, cruces y alcance de la búsqueda de la cámara, ejecutar `node --test tests/animacion.test.mjs tests/suelo-vias.test.mjs`.

#### Giro de la huella y de la suela

Al fijar la huella en el suelo y consultar la altura de la suela, [la marcha](../src/marcha.js) usa el mismo giro en sentidos opuestos. Se calcula como máximo una vez el seno y el coseno para cada pie. Así se evitan las dos listas que se creaban al pasar de coordenadas locales a coordenadas del mundo.

Se midió primero un prototipo que calculaba el giro al iniciar cada paso. En `8c73ccc` se calcula al fijar el pie o al consultar el suelo, lo que suceda antes. Así se omite el cálculo si el peatón no tiene una huella fija ni necesita consultar el suelo.

En una prueba aparte se contaron las llamadas a `Math.sin` y `Math.cos` durante el cálculo de la postura, con contadores en las funciones de JavaScript. Se tomaron 1.350 posturas por situación en subida, bajada, marcha, curvas, frenada y asiento, más 1.000 de peatones sin consultas de suelo. En las 9.100 posturas hubo 457.456 llamadas con `38e4578`, 430.850 con el prototipo y 420.520 con `8c73ccc`. En los peatones, el prototipo pasó de 33.892 a 37.892 llamadas. El cálculo bajo demanda volvió a las 33.892 originales. Las llamadas al sentarse también volvieron al valor original. El navegador puede optimizar estas operaciones al ejecutar el juego sin contadores.

La tabla muestra las medianas de tiempo de CPU por postura del ensayo con el prototipo en el plano incluido. Se alternaron las tres versiones. Se hicieron tres rondas de calentamiento y quince de medida, con 7.600 posturas por ronda en la calle y 45.600 en las escaleras. La referencia corresponde a la marcha y al suelo de `a023da7`. Las dos últimas usan el suelo de `38e4578`. La última columna cuenta las rondas en las que reutilizar el giro redujo la duración frente a `38e4578`.

| Movimiento | Referencia (µs) | `38e4578` (µs) | Giro reutilizado (µs) | Rondas más rápidas |
| --- | ---: | ---: | ---: | ---: |
| Andar | 15,894 | 10,053 | 9,858 | 13 de 15 |
| Correr | 19,363 | 12,008 | 11,804 | 11 de 15 |
| De pie | 8,526 | 4,811 | 4,681 | 11 de 15 |
| Saltar al subir | 3,284 | 3,159 | 3,092 | 10 de 15 |
| Saltar al bajar | 2,062 | 1,928 | 1,764 | 11 de 15 |

En la primera serie de nueve rondas más cortas, las medianas de los saltos bajaron 0,14 µs al subir y 0,11 µs al bajar. Al andar y de pie cambiaron menos de 0,01 µs, mientras que al correr se midieron 0,31 µs más. Las dos series dieron tiempos menores al saltar. En la calle las diferencias entre versiones fueron pequeñas y al correr cambiaron de signo.

En el plano incluido se compararon también las coordenadas y el orden de cada consulta de las 1.656 posturas. Se repitió la comparación con 24 fases de salida, seis terrenos y ocho formas de caminar, correr, girar y saltar. Coincidieron las 442.368 posturas y las 2.450.807 consultas de altura. La prueba incluye 156.626 posturas en el aire y 25.200 con las huellas en reposo o en transición.

Con `tools/medir-marcha.mjs`, las opciones `--escaleras`, `--saltos`, `--saltos --perfiles`, `--mando`, `--giros` y `--bordillos` dieron los mismos resultados con las dos versiones de la pisada.
