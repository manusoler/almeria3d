# Almería · A tu aire

Juego de exploración 3D en JavaScript con módulos ES. La documentación y la interfaz están en español. Conserva el funcionamiento sin conexión, la partida guardada y los controles de teclado, mando y pantalla táctil.

## Este proyecto se ocupa solo del juego

Al desarrollar, probar o entregar el juego, nunca generes material para redes sociales. Esto incluye vídeos, imágenes promocionales, textos, guiones, portadas, subtítulos, fichas y propuestas de publicación. La regla se aplica también a los encargos delegados, a las copias de trabajo y a los archivos que se guardarían fuera del repositorio.

No añadas encargos de promoción a los commits, no abras sesiones de Promo, no escribas en su carpeta, no actualices su agenda y no accedas a Buffer ni programes o publiques en redes. Todo ese trabajo se hace exclusivamente en el proyecto independiente Almería 3D Promo, que consulta por su cuenta el historial ya publicado del juego.

Las capturas técnicas necesarias para comprobar el juego son locales y se usan solo para esa prueba. El comando de entrega publica exclusivamente el código y la web del juego. La tarea termina al verificar las ramas y los resultados de la entrega.

## Trabajar desde el código

- Usa Node.js 22.23 o posterior. Ejecuta `npm ci` al clonar o cuando cambie el bloqueo de dependencias.
- `npm start` sirve el proyecto en `http://127.0.0.1:4173/`. Añade `?offline` para evitar descargas, `?local&offline` para el plano aproximado o `?real&offline` para la cartografía incluida.
- `index.html` y `src/main.js` arrancan la aplicación. Edita las fuentes en `src/`. Los generadores y utilidades viven en `tools/`.
- Conserva las atribuciones de `docs/referencias.md` y `docs/texturas.md`. El mapa comprimido y las texturas de `assets/` están versionados. Al cambiar una textura WebP, regenera su copia de `assets/astc/` con `node tools/astc.mjs nombre`, como explica [texturas](docs/texturas.md#copias-en-astc). Evita regenerar la cartografía o los ficheros de datos de gran tamaño al cambiar la lógica del juego. Mantén fuera de Git las fotos de referencia, cachés y credenciales.

## Modelado de Almería capital

- El objetivo es cubrir toda la capital por barrios, incluidas las calles que unen sus zonas características. Consulta el [plan por zonas](docs/capital.md) y [ESTADO.md](ESTADO.md) antes de elegir el siguiente tramo. Comprueba en el juego qué existe ya, también bajo el nombre de un barrio vecino.
- Empieza por los lugares más reconocibles o con más población o afluencia. Entre ellos, da prioridad a lo que más mejore el paseo y el juego, como completar una calle muy usada, abrir un paso o unir dos visitas. Reserva también trabajo para las zonas menos céntricas.
- En cada iteración termina un tramo reconocible y jugable. Contrasta su trazado y sus rasgos con las fuentes, anota las interpretaciones en [referencias](docs/referencias.md) y comprueba la llegada, el recorrido de ida y vuelta, las colisiones y las vistas. Revisa los dos planos sin trasladar a ciegas las coordenadas de uno al otro.
- Actualiza el plan en la misma iteración. Marca solo lo que se pueda visitar y verificar, enlaza el punto de partida y deja anotados los huecos, la prioridad y la siguiente comprobación. Enlaza los nuevos paseos y fichas destacados con el ID de la zona para poder probarlos desde el mapa. Un monumento o una vista no dan por terminado todo el barrio.
- Cuida la carga del equipo. Comprueba memoria disponible, intercambio y carga antes de los trabajos pesados. Ejecuta las compilaciones, las pruebas con la ciudad completa y las capturas por turnos, con prioridad baja y paralelismo limitado. Si hay presión de memoria, deja que se liberen recursos antes de continuar.
- Haz un commit por iteración en `master` y publícalo con `npm run publicar` siguiendo [Compilar y entregar](#compilar-y-entregar). Verifica las dos ramas antes de iniciar la siguiente entrega.

## Convenciones del motor

- Una unidad equivale a un metro. Los tiempos se expresan en segundos, las velocidades en m/s y los ángulos en radianes. X apunta al este, Y hacia arriba y Z al sur. El frente local es −Z. El giro positivo lleva del norte al este. Usa las funciones y matrices por columnas de `src/math.js`.
- `src/simulation.js` coordina los modos de juego. El movimiento del jugador usa pasos de hasta 1/120 s. Avanza la física con el tiempo de simulación. El dibujo puede repetirse para distintas cámaras sin avanzar la partida.
- La carga se reparte en etapas. `City.prepare`, `World.prepare` y los constructores largos son generadores que ceden el hilo entre tramos. Al añadir trabajo de arranque, intercala `yield` para no bloquear más de unos 50 ms y conserva el orden de construcción.
- `src/golpes.js` reparte el impulso de los choques según masa, inercia y punto de contacto, y mueve a quien ha recibido un golpe hasta que vuelve a su carril o se levanta. Los autobuses del tráfico, los taxis con pasaje, los coches aparcados y los carritos siguen siendo obstáculos fijos. Nadie sufre daños.
- `src/input.js` traduce teclado, mando y pantalla táctil a las mismas acciones. `src/choices.js` decide cuándo la tecla de interacción abre una lista de opciones, `src/pad-menu.js` mueve el foco de los paneles con el mando y `src/partida.js` guarda y recupera la posición entre visitas.
- `src/people.js`, `src/marcha.js` y `src/transfer.js` comparten las articulaciones de personajes. `src/body-spec.js` reúne las medidas de los coches. Reutiliza las mismas dimensiones para dibujar, colocar y mover cada modelo.
- `src/mesh.js` define los materiales y el formato de vértice. Al cambiarlos revisa `src/render.js`, `src/shaders.js`, `src/software.js` y `src/vertice.js`, que compacta la posición de las mallas estáticas al subirlas. Si un material nuevo puede descartar fragmentos, añádelo a la lista de `src/frustum.js`: el programa opaco no contiene ningún `discard`. Las piezas pequeñas repetidas se dibujan por lotes de instancias, y los edificios singulares grandes se construyen en `src/landmark-worker.js` a partir de su plano: lo que añadas a `LandmarkMesh` debe poder reconstruirse allí sin la ciudad. Reutiliza mallas y comprueba sombras, espejos y niveles de detalle. Si un shader mueve vértices, ten en cuenta los límites de visibilidad de `src/frustum.js`.

## Estabilidad al ampliar la ciudad

- Antes y después de ampliar un barrio, compara la misma ruta y el regreso al mismo punto. Usa `npm run memoria -- --json`, `npm run fluidez -- --dos-vueltas --json` y el [protocolo de estabilidad](docs/estabilidad.md). Ejecuta por turnos. Separa descarga, montón de JavaScript, ArrayBuffer, mallas, texturas y memoria del proceso. Usa el mismo plano, perfil, hora, resolución y tráfico.
- Toma como presupuestos de regresión los [resultados medidos y sus escenarios](docs/mediciones-motor.md). A 1 de enero de 2027, el inicio local comprimido de Trajano requirió 43 peticiones y 9.294.137 bytes. Con las capas en ASTC ese inicio recibe 13.011.189 bytes. En Node con el plano incluido y Fluido se midieron 189,64 MiB de mallas de pico y 159,28 al volver, 299,33 MiB de montón y 106,31 de ArrayBuffer al regreso. No sumes los contadores ni los interpretes como límites de Safari.
- En Chromium táctil de 844 × 390 con densidad 2, Fluido y atlas ligero, la ruta de dos vueltas con contador externo alcanzó 216,59 MiB de mallas WebGL y volvió con 181,27 de mallas y 74,01 de texturas. Con el atlas en ASTC y el vértice compacto, `node tools/prueba-recorridos.mjs --vueltas=2` alcanzó 195,64 MiB de mallas y volvió con 176,53 de mallas y 30,26 de texturas. En dos vueltas con `node tools/prueba-recorridos.mjs --intervalos --procesos` el p95 de las paradas fue de 57,9 y 56,8 ms bajo el límite de CPU del ensayo. Compara primero con el código anterior en el mismo equipo. Revisa aparte los tirones al llegar, especialmente en el Paseo y la Alcazaba. Si empeoran los tiempos o crecen las reservas, repite, aísla la aportación del cambio y corrige o documenta su coste antes de actualizar la referencia.
- Para un interior nuevo o ampliado, mide `node tools/prueba-geometria.mjs --reservas`, actualiza la entrada de `src/room-size.js` y comprueba el reingreso, la salida a la calle, el cambio de plano y la vuelta tras ocultar la página. Las reservas iniciales pueden crecer. No reduzcas el contenido para encajarlo en ellas.
- Usa planos diferidos para edificios singulares e interiores bajo demanda. Evita reservar por toda la ciudad lo que solo hace falta al entrar en una calle. Cada malla o textura nueva debe tener dueño, vía de liberación y vía de recuperación. Usa `uploadCached` solo si el mundo invalida y reconstruye esa malla al perder el contexto. Comprueba el resultado en WebGL 2 y por software.
- En cambios gráficos revisa las sombras por actualización y por fotograma, los reflejos, la cabina, el garaje y las actividades. Repite Puerta de Purchena hacia el Paseo, San Pedro y los pubs, Trajano y el regreso. Si tocas la recuperación, prueba también varias pérdidas reales con la red desconectada. Nunca recargues la página automáticamente al restaurar WebGL.
- En el ensayo táctil de Chromium de 844 × 390 con densidad 2, la primera imagen en Fluido con el atlas ligero ocupa 73,67 MiB de texturas y en Estable 34,88 MiB, antes de abrir la ortofoto. Revisa cambios de perfil en ambos sentidos, el arranque en Estable, la salida a pie con `tools/medir-purchena.mjs --desde-plaza` y la vuelta a la posición guardada con `--interrumpir`. Al cambiar el presupuesto, identifica la resolución y el formato de cada recurso. Mantén el diagnóstico local, acotado y de entrega voluntaria.
- Distingue la geometría lógica de `npm run memoria` de las mallas efectivamente subidas al contexto. No reserves una copia permanente en la GPU para un modelo que aún no se ha dibujado. Si cambias modelos o instancias, ejecuta `tools/prueba-sombras.mjs --recuperar` y `tools/prueba-garaje.mjs` según corresponda. Al cerrar el garaje no deben quedar el estudio ni carrocerías de prueba inactivas en la GPU. En la vista fija de San Pedro se midieron 104 llamadas por actualización de sombras y 262 en total. Si vuelven a crecer, comprueba los grupos de piezas repetidas y contrasta los píxeles con el dibujo individual.
- Al cambiar el tamaño de un lienzo, usa `resizeCanvas` para acortar antes de alargar. En la rotación del ensayo táctil en Fluido se evitaron superficies intermedias de 1.838.736 píxeles y el máximo fue 850.212. Al cerrar el mapa o cancelar la composición de una ortofoto, devuelve los lienzos y cancela el trabajo pendiente.
- Al añadir recursos WebGL, comprueba los fallos de reserva además del corte del contexto. Devuelve las reservas parciales y prueba el giro, el cambio de calidad y la suspensión con `tools/prueba-reservas.mjs --local` y `tools/prueba-segundo-plano.mjs`. Evita lecturas síncronas de WebGL por malla o fotograma. Al ocultar el juego conserva la vista y la sala activa, libera lo reconstruible y comprueba la vuelta sin conexión en ambos motores.
- Si modificas el mapa, los buscadores, los paneles o las referencias a la ciudad, prueba el cambio de plano con `node tools/prueba-planos.mjs --paneles --procesos` y repite con `--cpu`. La referencia es cero objetos de la escena anterior entre los que vigila la prueba. Desvincula también las listas que se completan al desplazarlas. Conserva la búsqueda al volver del álbum o de Hoy dentro del mismo plano. Consulta [las mediciones de ambos motores](docs/estabilidad.md#al-sustituir-el-plano).

## Comprobar cambios

- `npm test` ejecuta la batería completa con el ejecutor de Node. La prueba de publicación crea repositorios temporales. Las de `tests/extract.test.mjs` requieren `assets/almeria.json.gz`. Revisa si se ha omitido alguna.
- Para iterar, por ejemplo, usa `node --test tests/animacion.test.mjs tests/render.test.mjs`. En física compara resultados con tasas de fotogramas distintas y comprueba el estado tras viajar o recuperar el vehículo.
- Para revisar personajes y vehículos abre `?lugar=36&vista=Cien`, `?garaje` y `?lugar=4&vista=PatineteMar`. Usa `V` para cambiar de vista y `K` para capturar. Prueba WebGL 2 y la alternativa por software con `&webgl` o `&cpu`.
- Para transporte, `npm run conduccion` comprueba el paso de los autobuses, `npm run conduccion -- --trafico` prueba salidas con tráfico y `npm run trayectos` simula viajes en autobús y taxi.
- En un evento de un solo día, verifica la hora civil de Almería y su acceso directo dentro y fuera de fecha. Simula la fecha solo en las pruebas.

## Compilar y entregar

`npm run build` genera `Almeria.html` para abrirlo directamente. `npm run servidor` genera también `dist/`, el ZIP y `para-subir/`. Estos resultados locales están en `.gitignore`.

Revisa `git status` y `git diff --check` antes de guardar cambios. Respeta las modificaciones ajenas. El código vive en `master`.

**Después de cada commit en `master`, ejecuta `npm run publicar` con el árbol de trabajo limpio.** El comando compila, ejecuta las pruebas y crea el commit de `web` antes de enviar ambas ramas a `origin` en un único push atómico. Si la compilación es idéntica, reutiliza el commit de `web` existente. Si falla la publicación, corrige el problema y vuelve a intentarlo. Nunca hagas push de `master` por separado.

Comprueba que `origin/master` apunta al commit publicado y que `origin/web` coincide con `dist/`. Si existe una rama local `web`, actualízala solo por avance rápido. La instalación en el alojamiento es un paso independiente que se explica en [SUBIR.md](SUBIR.md).
