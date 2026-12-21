# Almería · A tu aire

## Cierre del 21 de diciembre de 2026

Se ha completado la plaza de España sobre la revisión `e82785b`, que incorporó la protagonista y el saludo del IES. El bloque está preparado en local en `master`. La publicación en Git y la instalación en el alojamiento son pasos independientes. Consulta [SUBIR.md](SUBIR.md).

**Para continuar**, quedan como candidatos La Loma y San Luis. Los dos barrios ya tienen modelos en sus llegadas actuales. Conviene recorrer las calles próximas antes de elegir el siguiente espacio.

## Cómo retomar

1. Lee [AGENTS.md](AGENTS.md) y comprueba `git status -sb` en `master`. Se usó Node.js 22.23.2. Ejecuta `npm ci` si es un clon nuevo o ha cambiado el bloqueo de dependencias.
2. Ejecuta `npm start` y abre [Ciudad Jardín](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn), [el parque biosaludable](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Ejercicio) y [la mesa del quiosco](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Cafe). Prueba también `&webgl` y `&cpu`. En el plano aproximado, `?local&offline`, se mantienen las llegadas alternativas.
3. En **M → Lugares → Barrios** se elige cualquiera de los 34 barrios. La [galería de barrios](docs/galeria.html#barrios) permite comparar las vistas. Usa `npm run build` para regenerar `Almeria.html` si hace falta abrirlo sin servidor.

## Qué ha quedado integrado

- Los 34 barrios tienen llegada a pie o en coche y un banco disponible en ambos planos. Se mantienen los 79 lugares del recorrido, el guardado y los controles de teclado, mando y pantalla táctil.
- Hay animaciones de descanso, lectura, conversación, café, pedaleo, columpios, bandadas, ropa al viento y navegación. Se revisaron las fachadas, las farolas, los bancos, los cruces con ciclistas y el menú en pantallas bajas.
- El mapa incluido incorpora el Teatro Cervantes, los museos de Almería y de la Guitarra, los depósitos de Santa Isabel y el Molino de la Torre. Se puede tocar la guitarra, manejar la compuerta del molino y ver la función desde el palco.
- Se ampliaron el claustro, La Hoya, el Mesón Gitano, San Telmo, el puerto y su actividad de carga, la lonja, el mercado, La Cañada, San Miguel, Costacabana y los parques de Araceli y Piedras Redondas.
- En Oliveros se puede cruzar la antigua estación entre la plaza y el andén. En ambos planos, la palanca de la [maqueta](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=Maqueta) arranca y frena el tren. El movimiento de los ejes, las bielas y el sonido siguen la distancia recorrida.
- En Ciudad Jardín se sustituyó el edificio genérico por la iglesia con escalinata, pórtico, cúpula y campanario. Las dos campanas y los badajos usan el mismo tiempo de simulación que el sonido. El repique es una composición para el juego.

## Plaza de España de Ciudad Jardín

- En el mapa incluido, `src/survey.js` identifica los dos recintos del jardín. `src/san-antonio.js` y `src/plaza-espana.js` construyen por etapas en el marco de la fachada, con centro en `[947.02, 875.90]` y giro de `0.272863` radianes. Se conservan el arbolado cartografiado, el acceso a la pista de atletismo y las dos calles laterales. La iglesia sigue cerrada.
- Desde [el quiosco](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Quiosco) se puede correr por ambos lados de [las tres fuentes](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Plaza), pasar bajo [las pérgolas](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Pergola) y cruzar al [pórtico](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Portico). El [banco del barrio](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Banco) queda frente al campanario. El agua se oye según la distancia y la orientación de la cámara.
- Hay dos puestos por ejercicio y cuatro sillas para tomar café en las mesas libres. La [guía](GUIA.md#paseos-por-los-34-barrios) explica los controles. `src/biosaludable.js` y `src/ejercicio.js` comparten los ejes de los aparatos. `src/quiosco.js` y `src/terraza.js` colocan las sillas y las tazas. `src/sentarse.js` mantiene el punto de guardado de pie al lado del puesto. Las [referencias](docs/referencias.md#barrios-parques-y-transporte) distinguen la geometría del mapa de las interpretaciones para el juego.

## Siguiente intervención propuesta

1. Abrir [La Loma](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma) y [San Luis](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis). En `src/rincones.js` usan respectivamente el Centro Comercial Torrecárdenas (25) y la Bola Azul (52). Revisar `src/torre-plan.js`, `src/torre-paseo.js`, `src/bola.js` y `src/regiones-plan.js` para localizar los límites de las zonas ya modeladas.
2. Buscar un recorrido de barrio que complemente esas llegadas. Conservar los accesos actuales y comprobar los pasos de peatones, las paradas, los bancos y los dos planos. Si cambia un encuadre, renovar la captura de la galería.

Estas propuestas quedan pendientes. Mantener intactos los modelos y texturas de los personajes y los textos impersonales. No incluir datos personales en código, interfaz, documentación, imágenes ni guardados. Conservar fuera de Git las cachés, las referencias privadas y las compilaciones locales.

## Verificación y entrega

- `npm test` superó 310 pruebas con el mapa incluido, sin fallos ni omisiones. Para repetir las de la plaza, usar `node --test --test-name-pattern='Plaza de España' tests/extract.test.mjs`. Incluyen recorridos y animaciones a 20, 30, 60 y 120 FPS.
- En Chromium se comprobaron WebGL 2 y el dibujo por software, el teclado, el mando simulado y la pantalla táctil emulada en ambas orientaciones. La galería cargó las 221 imágenes y se probaron los 90 enlaces de las 45 vistas de barrios.
- `npm run conduccion` completó 582 de 582 tramos, `npm run conduccion -- --trafico` completó 87 de 87 y `npm run trayectos` completó 660 de 660 viajes. Repetir si se alteran calzadas, paradas, recorridos o llegadas.
- `npm run servidor` generó `Almeria.html`, `dist/`, el ZIP y `para-subir/`. Se abrieron las vistas de ejercicio y café con el navegador sin red, se probó la versión estática en local y se verificó la integridad del ZIP.
- Al terminar cada bloque, revisar `git status` y `git diff --check` antes de hacer commit. Para publicar la versión jugable en Git cuando se solicite, ejecutar `npm run publicar` desde `master` limpio. El comando compila, prueba y envía las ramas `master` y `web` juntas. Comprobar el resultado final del envío y `git status -sb`. Las pruebas también imprimen envíos a repositorios temporales.
