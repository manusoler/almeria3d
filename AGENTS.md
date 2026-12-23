# Almería · A tu aire

Juego de exploración 3D en JavaScript con módulos ES. La documentación y la interfaz están en español. Conserva el funcionamiento sin conexión, la partida guardada y los controles de teclado, mando y pantalla táctil.

## Trabajar desde el código

- Usa Node.js 22.23 o posterior. Ejecuta `npm ci` al clonar o cuando cambie el bloqueo de dependencias.
- `npm start` sirve el proyecto en `http://127.0.0.1:4173/`. Añade `?offline` para evitar descargas, `?local&offline` para el plano aproximado o `?real&offline` para la cartografía incluida.
- `index.html` y `src/main.js` arrancan la aplicación. Edita las fuentes en `src/`. Los generadores y utilidades viven en `tools/`.
- Conserva las atribuciones de `docs/referencias.md` y `docs/texturas.md`. El mapa comprimido y las texturas de `assets/` están versionados. Evita regenerar la cartografía o los ficheros de datos de gran tamaño al cambiar la lógica del juego. Mantén fuera de Git las fotos de referencia, cachés y credenciales.

## Convenciones del motor

- Una unidad equivale a un metro. Los tiempos se expresan en segundos, las velocidades en m/s y los ángulos en radianes. X apunta al este, Y hacia arriba y Z al sur. El frente local es −Z. El giro positivo lleva del norte al este. Usa las funciones y matrices por columnas de `src/math.js`.
- `src/simulation.js` coordina los modos de juego. El movimiento del jugador usa pasos de hasta 1/120 s. Avanza la física con el tiempo de simulación. El dibujo puede repetirse para distintas cámaras sin avanzar la partida.
- La carga se reparte en etapas. `City.prepare`, `World.prepare` y los constructores largos son generadores que ceden el hilo entre tramos. Al añadir trabajo de arranque, intercala `yield` para no bloquear más de unos 50 ms y conserva el orden de construcción.
- `src/input.js` traduce teclado, mando y pantalla táctil a las mismas acciones. `src/choices.js` decide cuándo la tecla de interacción abre una lista de opciones, `src/pad-menu.js` mueve el foco de los paneles con el mando y `src/partida.js` guarda y recupera la posición entre visitas.
- `src/people.js`, `src/marcha.js` y `src/transfer.js` comparten las articulaciones de personajes. `src/body-spec.js` reúne las medidas de los coches. Reutiliza las mismas dimensiones para dibujar, colocar y mover cada modelo.
- `src/mesh.js` define los materiales y el formato de vértice. Al cambiarlos revisa `src/render.js`, `src/shaders.js` y `src/software.js`. Reutiliza mallas y comprueba sombras, espejos y niveles de detalle. Si un shader mueve vértices, ten en cuenta los límites de visibilidad de `src/frustum.js`.

## Comprobar cambios

- `npm test` ejecuta la batería completa con el ejecutor de Node. La prueba de publicación crea repositorios temporales. Las de `tests/extract.test.mjs` requieren `assets/almeria.json.gz`. Revisa si se ha omitido alguna.
- Para iterar, por ejemplo, usa `node --test tests/animacion.test.mjs tests/render.test.mjs`. En física compara resultados con tasas de fotogramas distintas y comprueba el estado tras viajar o recuperar el vehículo.
- Para revisar personajes y vehículos abre `?lugar=36&vista=Cien`, `?garaje` y `?lugar=4&vista=PatineteMar`. Usa `V` para cambiar de vista y `K` para capturar. Prueba WebGL 2 y la alternativa por software con `&webgl` o `&cpu`.
- Para transporte, `npm run conduccion` comprueba el paso de los autobuses, `npm run conduccion -- --trafico` prueba salidas con tráfico y `npm run trayectos` simula viajes en autobús y taxi.

## Compilar y entregar

`npm run build` genera `Almeria.html` para abrirlo directamente. `npm run servidor` genera también `dist/`, el ZIP y `para-subir/`. Estos resultados locales están en `.gitignore`.

Revisa `git status` y `git diff --check` antes de guardar cambios. Respeta las modificaciones ajenas. El código vive en `master`.

**Después de cada commit en `master`, ejecuta `npm run publicar` con el árbol de trabajo limpio.** El comando compila, ejecuta las pruebas y crea el commit de `web` antes de enviar ambas ramas a `origin` en un único push atómico. Si la compilación es idéntica, reutiliza el commit de `web` existente. Si falla la publicación, corrige el problema y vuelve a intentarlo. Nunca hagas push de `master` por separado.

Comprueba que `origin/master` apunta al commit publicado y que `origin/web` coincide con `dist/`. Si existe una rama local `web`, actualízala solo por avance rápido. La instalación en el alojamiento es un paso independiente que se explica en [SUBIR.md](SUBIR.md).
