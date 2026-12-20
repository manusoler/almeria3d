# Almería · A tu aire

## Cierre del 20 de diciembre de 2026

La última revisión del juego es `3c78681`. El siguiente commit guarda este parte. El código vive en `master` y la distribución estática en `web`. La instalación en el alojamiento sigue siendo un paso independiente, descrito en [SUBIR.md](SUBIR.md).

**Punto de partida para mañana**. Ciudad Jardín queda cerrada en la fachada de San Antonio de Padua. El siguiente trabajo propuesto es completar el jardín de la plaza de España frente al pórtico. Aún conserva vegetación y suelo genéricos. La iglesia es exterior y las rejas están cerradas.

## Cómo retomar

1. Lee [AGENTS.md](AGENTS.md) y comprueba `git status -sb` en `master`. Se usó Node.js 22.23.2. Ejecuta `npm ci` si es un clon nuevo o ha cambiado el bloqueo de dependencias.
2. Ejecuta `npm start` y abre [Ciudad Jardín](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn) y [el pórtico](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Portico). Prueba también `&webgl` y `&cpu`. En el plano aproximado, `?local&offline`, se mantienen las llegadas alternativas.
3. En **M → Lugares → Barrios** se elige cualquiera de los 34 barrios. La [galería de barrios](docs/galeria.html#barrios) permite comparar las vistas. Usa `npm run build` para regenerar `Almeria.html` si hace falta abrirlo sin servidor.

## Qué ha quedado integrado

- Los 34 barrios tienen llegada a pie o en coche y un banco disponible en ambos planos. Se mantienen los 79 lugares del recorrido, el guardado y los controles de teclado, mando y pantalla táctil.
- Hay animaciones de descanso, lectura, conversación, café, pedaleo, columpios, bandadas, ropa al viento y navegación. Se revisaron las fachadas, las farolas, los bancos, los cruces con ciclistas y el menú en pantallas bajas.
- El mapa incluido incorpora el Teatro Cervantes, los museos de Almería y de la Guitarra, los depósitos de Santa Isabel y el Molino de la Torre. Se puede tocar la guitarra, manejar la compuerta del molino y ver la función desde el palco.
- Se ampliaron el claustro, La Hoya, el Mesón Gitano, San Telmo, el puerto y su actividad de carga, la lonja, el mercado, La Cañada, San Miguel, Costacabana y los parques de Araceli y Piedras Redondas.
- En Oliveros se puede cruzar la antigua estación entre la plaza y el andén. En ambos planos, la palanca de la [maqueta](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=Maqueta) arranca y frena el tren. El movimiento de los ejes, las bielas y el sonido siguen la distancia recorrida.
- En Ciudad Jardín se sustituyó el edificio genérico por la iglesia con escalinata, pórtico, cúpula y campanario. Las dos campanas y los badajos usan el mismo tiempo de simulación que el sonido. El repique es una composición para el juego.

## Siguiente intervención propuesta

1. Usar la huella del parque incluida en la cartografía. La fachada mide unos 29 m. Su centro está en `[947.02, 875.90]` y el giro es de `0.272863` radianes. En ese marco local, el jardín se extiende aproximadamente de −128 a 17 m en X y de 14 a 39 m en Z. Hay un quiosco en el extremo oeste. Comprobar la geometría antes de situar elementos.
2. Trazar caminos, recuperar la sombra y los bancos y estudiar una zona de ejercicio animada a partir de la [referencia municipal](https://almeriaciudad.es/actualidad/almeria-incorpora-cuatro-nuevos-parques-biosaludables-en-los-barrios-de-regiones-nueva). Mantener libre el eje visual del campanario, los pasos de peatones y las dos calles laterales. El acceso anterior a la pista de atletismo sigue disponible en las opciones del barrio.
3. Revisar `src/san-antonio.js`, `src/repique.js`, `src/parcelas.js`, `src/forecourt.js`, `src/suelo.js` y `src/rincones.js`. Los modelos del mapa incluido se colocan por etapas en `World.prepare`. Si cambia el encuadre, renovar las capturas correspondientes de la galería. Como siguientes candidatos quedan La Loma y San Luis.

Estas propuestas quedan pendientes. Mantener intactos los modelos y texturas de los personajes y los textos impersonales. No incluir datos personales en código, interfaz, documentación, imágenes ni guardados. Conservar fuera de Git las cachés, las referencias privadas y las compilaciones locales.

## Verificación y entrega

- `npm test` superó 298 pruebas con el mapa incluido, sin fallos ni omisiones. Se comprobaron en Chromium los dos motores de dibujo y los accesos del pórtico. En la galería cargaron las 215 imágenes y se revisaron los 78 enlaces de las 39 vistas de barrios.
- Tras la estación, `npm run conduccion` completó 582 de 582 tramos, `npm run conduccion -- --trafico` completó 87 de 87 y `npm run trayectos` completó 660 de 660 viajes. Repetir si se alteran calzadas, paradas, recorridos o llegadas.
- En cada bloque terminado, revisar `git status` y `git diff --check`, hacer commit y ejecutar `npm run publicar` desde `master` limpio. El comando compila, prueba y envía ambas ramas juntas. Comprobar el resultado final del envío y `git status -sb`. Las pruebas también imprimen envíos a repositorios temporales.
