# Almería · A tu aire

## Cierre del 22 de diciembre de 2026

San Luis y La Loma están unidos por el paseo de los pájaros. Este bloque parte de `ae23caa`, la plaza de España de Ciudad Jardín. El trabajo está preparado en local en `master`. La publicación en Git y la instalación en el alojamiento son pasos independientes. Consulta [SUBIR.md](SUBIR.md).

**Para continuar**, quedan como candidatos Cortijo Grande y Vega de Acá. El Parque de las Familias y el del Andarax tienen varias vistas. Conviene recorrer las calles próximas y los accesos a los parques antes de elegir la intervención.

## Cómo retomar

1. Lee [AGENTS.md](AGENTS.md) y comprueba `git status -sb` en `master`. Se usó Node.js 22.23.2. Ejecuta `npm ci` si es un clon nuevo o ha cambiado el bloqueo de dependencias.
2. Ejecuta `npm start` y abre [el metalófono de San Luis](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=Metalofono). Prueba **R**, espera a «Tu turno» y toca **1, 3, 5**. Con **G** empieza el recorrido hasta [el xilófono de La Loma](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma&vista=Xilofono). Prueba `&webgl` y `&cpu`. En el plano aproximado se puede empezar con `?local&offline&barrio=San%20Luis&vista=Metalofono`.
3. En **M → Lugares → Barrios** se elige cualquiera de los 34 barrios. La [galería de barrios](docs/galeria.html#barrios) permite comparar las vistas. Usa `npm run build` para regenerar `Almeria.html` si hace falta abrirlo sin servidor.

## Qué ha quedado integrado

- Los 34 barrios tienen llegada a pie o en coche y un banco disponible en ambos planos. Se mantienen los 79 lugares del recorrido, el guardado y los controles de teclado, mando y pantalla táctil.
- Hay animaciones de descanso, lectura, conversación, café, pedaleo, columpios, bandadas, ropa al viento y navegación. Se revisaron las fachadas, las farolas, los bancos, los cruces con ciclistas y el menú en pantallas bajas.
- El mapa incluido incorpora el Teatro Cervantes, los museos de Almería y de la Guitarra, los depósitos de Santa Isabel y el Molino de la Torre. Se puede tocar la guitarra, manejar la compuerta del molino y ver la función desde el palco.
- Se ampliaron el claustro, La Hoya, el Mesón Gitano, San Telmo, el puerto y su actividad de carga, la lonja, el mercado, La Cañada, San Miguel, Costacabana y los parques de Araceli y Piedras Redondas.
- En Oliveros se puede cruzar la antigua estación entre la plaza y el andén. En ambos planos, la palanca de la [maqueta](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=Maqueta) arranca y frena el tren. El movimiento de los ejes, las bielas y el sonido siguen la distancia recorrida.
- En Ciudad Jardín se sustituyó el edificio genérico por la iglesia con escalinata, pórtico, cúpula y campanario. Las dos campanas y los badajos usan el mismo tiempo de simulación que el sonido. El repique es una composición para el juego.

## San Luis, La Loma y el paseo de los pájaros

- `src/pajaros-plan.js` identifica el recinto de juegos y el parque en la cartografía incluida. Prepara los apoyos de los bancos, el quiosco y la zona infantil sobre la pendiente. El centro de La Loma se desplazó a `[1804, -948]` junto a la calle Grecia. En el plano aproximado las dos parcelas se definen en `src/regiones-plan.js` y `src/molinos-plan.js`.
- En la [plaza de la Libertad](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis) hay [nueve capotas](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=Capotas) con bancos y un [quiosco de música](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=Quiosco) abierto por dos escaleras. En [el parque de la calle Grecia](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma) se puede cruzar el [recinto infantil](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma&vista=Juegos) por las dos puertas, [columpiarse](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma&vista=Columpio) y descansar. El [paseo arbolado](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma&vista=Paseo) es más largo en el mapa incluido. Las llegadas anteriores a [la Bola Azul](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=Calle) y [Torrecárdenas](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma&vista=Calle) siguen en `vista=Calle`.
- `src/paseo-pajaros.js` enlaza ambos instrumentos en dos sentidos, con 531 m en el mapa incluido y 312 m en el aproximado. `src/senales-pajaros.js` orienta las flechas. Se reservaron los pasos de peatones y sus entradas al colocar el mobiliario y el aparcamiento. En `src/traffic.js` los conductores anticipan la dirección de cruce de quien va a pie. El GPS conserva el destino al abrir el mapa, desviarse o recuperar una partida.
- `src/laminas.js` y `src/baquetas.js` comparten las medidas, el contacto, el agarre y la proyección táctil. `src/eco.js` programa los golpes y los seis motivos. `src/percusion.js` permite jugar también sin sonido. Se reutilizan los gestos de la guitarra y el guardado de pie de `src/sentarse.js`. Las flechas, instrumentos y melodías son creaciones para el juego. Consulta [los controles](GUIA.md#el-paseo-de-los-pájaros) y [las referencias](docs/referencias.md#barrios-parques-y-transporte).

## Plaza de España de Ciudad Jardín

- En el mapa incluido, `src/survey.js` identifica los dos recintos del jardín. `src/san-antonio.js` y `src/plaza-espana.js` construyen por etapas en el marco de la fachada, con centro en `[947.02, 875.90]` y giro de `0.272863` radianes. Se conservan el arbolado cartografiado, el acceso a la pista de atletismo y las dos calles laterales. La iglesia sigue cerrada.
- Desde [el quiosco](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Quiosco) se puede correr por ambos lados de [las tres fuentes](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Plaza), pasar bajo [las pérgolas](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Pergola) y cruzar al [pórtico](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Portico). El [banco del barrio](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Banco) queda frente al campanario. El agua se oye según la distancia y la orientación de la cámara.
- Hay dos puestos por ejercicio y cuatro sillas para tomar café en las mesas libres. La [guía](GUIA.md#paseos-por-los-34-barrios) explica los controles. `src/biosaludable.js` y `src/ejercicio.js` comparten los ejes de los aparatos. `src/quiosco.js` y `src/terraza.js` colocan las sillas y las tazas. `src/sentarse.js` mantiene el punto de guardado de pie al lado del puesto. Las [referencias](docs/referencias.md#barrios-parques-y-transporte) distinguen la geometría del mapa de las interpretaciones para el juego.

## Siguiente intervención propuesta

1. Abrir [Cortijo Grande](http://127.0.0.1:4173/?real&offline&barrio=Cortijo%20Grande) y [Vega de Acá](http://127.0.0.1:4173/?real&offline&barrio=Vega%20de%20Ac%C3%A1). Revisar `src/rincones.js`, `src/familias.js`, `src/andarax.js` y las vistas de los lugares 12 y 21 en `src/arrivals.js`. Comprobar el acceso al [cine](http://127.0.0.1:4173/?real&offline&lugar=12&vista=Cine) y a la [orilla sur del lago](http://127.0.0.1:4173/?real&offline&lugar=21&vista=Orilla).
2. Buscar un recorrido de barrio que complemente esas llegadas. Conservar los accesos actuales y comprobar los pasos de peatones, las paradas, los bancos y los dos planos. Si cambia un encuadre, renovar la captura de la galería.

Estas propuestas quedan pendientes. Mantener intactos los modelos y texturas de los personajes y los textos impersonales. No incluir datos personales en código, interfaz, documentación, imágenes ni guardados. Conservar fuera de Git las cachés, las referencias privadas y las compilaciones locales.

## Verificación y entrega

- `npm test` superó 332 pruebas con el mapa incluido, sin fallos ni omisiones. Para repetir las de los dos barrios, usar `node --test --test-name-pattern='San Luis y La Loma|Láminas|Baquetas|Barrido|Eco ·' tests/eco.test.mjs tests/extract.test.mjs tests/simulation.test.mjs`. Incluyen recorridos y animaciones a 20, 30, 60 y 120 FPS.
- En Chromium se comprobaron WebGL 2 y el dibujo por software, el teclado, el mando simulado y la pantalla táctil emulada en ambas orientaciones. La galería cargó las 231 imágenes y se probaron los 110 enlaces de las 55 vistas de barrios. Se revisaron las entradas al garaje, la recta de 100 m, el patinete, la guitarra y la plaza de España. En simulación se completaron 48 recorridos con tráfico, a pie y corriendo, con guardado y reanudación a mitad del paseo.
- `npm run conduccion` completó 582 de 582 tramos, `npm run conduccion -- --trafico` completó 87 de 87 y `npm run trayectos` completó 660 de 660 viajes. Repetir si se alteran calzadas, paradas, recorridos o llegadas.
- `npm run servidor` generó `Almeria.html`, `dist/`, el ZIP y `para-subir/`. Se probaron ambos instrumentos, el eco, el GPS y la captura con **K** en el HTML portátil sin red. Se abrió la versión estática en local y se verificó la integridad del ZIP.
- Al terminar cada bloque, revisar `git status` y `git diff --check` antes de hacer commit. Para publicar la versión jugable en Git cuando se solicite, ejecutar `npm run publicar` desde `master` limpio. El comando compila, prueba y envía las ramas `master` y `web` juntas. Comprobar el resultado final del envío y `git status -sb`. Las pruebas también imprimen envíos a repositorios temporales.
