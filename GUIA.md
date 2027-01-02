# Guía de juego · Almería 3D

[Jugar en almeria3d.es](https://almeria3d.es/) · [Portada](README.md) · [Controles](#controles) · [Fuentes](docs/referencias.md)

**Si acabas de clonar el repositorio**, ejecuta `npm ci` y `npm run servidor` con Node 22.23 o posterior para generar los archivos de descarga. Para trabajar desde el código también puedes usar `npm start` y abrir [la web local](http://127.0.0.1:4173/).

**Haz doble clic en `Almeria.html` una vez generado y ábrelo con el navegador.** El HTML lleva incorporados el juego, los modelos, las texturas, el callejero de OpenStreetMap, el relieve y la vista aérea. Se puede jugar sin red y sin instalar nada.

La primera vez empiezas **a pie junto al coche en el aparcamiento de Carrefour**, en la avenida del Mediterráneo. Después el juego **continúa donde lo dejaste**, a pie o al volante de tu coche, y conserva las distancias recorridas, el destino o la ruta guiada del GPS y, con el ciclo de día y noche activado, la hora a la que lo dejaste. Para volver a empezar en Carrefour abre [una partida desde el inicio](https://almeria3d.es/?inicio) o elige **M → Carrefour Almería → Ir a pie**. Para ver una versión recién actualizada, cierra la pestaña anterior y vuelve a abrir el archivo. Si lo tenías servido desde una dirección local, pulsa Ctrl + Mayús + R o Cmd + Mayús + R.

**Tutorial.** En tu primera partida, tres pasos te enseñan a moverte, mirar alrededor, usar el coche y encontrar actividades. Las indicaciones cambian según uses el teclado, el mando o la pantalla táctil. Pulsa **Saltar tutorial** para jugar directamente. Para repetirlo, abre **Pausa → Tutorial**. Puedes salir con **Esc** o **B** en el mando.

Los enlaces a paseos abren el juego en `almeria3d.es`. Si juegas desde tu equipo, también puedes añadir los mismos parámetros a `Almeria.html` o a `http://127.0.0.1:4173/`. Abre `docs/galeria.html` en el navegador para usar la galería interactiva tras compilar el juego. Algunas fotos muestran versiones anteriores.

[Vehículos](docs/movilidad.jpg) · [Transporte](docs/transporte.jpg) · [Elegir un lugar en la galería](docs/galeria.html) · [Vista previa del Estadio](docs/cambios.jpg) · [Regiones y Los Molinos](docs/regiones-molinos.jpg)

Los vídeos `docs/movilidad.mp4` y `docs/paseo.mp4` son opcionales y quedan fuera de Git. Si tienes el de movilidad en tu copia local, en la [galería interactiva](docs/galeria.html?video=movilidad) puedes saltar al [patinete](docs/galeria.html?video=movilidad&t=26.56), a los [taxis](docs/galeria.html?video=movilidad&t=38.08) o a los Surbus [L3](docs/galeria.html?video=movilidad&t=53.28) y [L11](docs/galeria.html?video=movilidad&t=72.92). **Jugar aquí** abre el lugar de ese capítulo. Pulsa **V** en el juego para cambiar de vista.

## Subir el juego a tu web

Para usar tu VPS con Nginx y un dominio propio, consulta la [guía de publicación con Cloudflare](docs/publicacion.md). Para servir `https://midominio/almeria/` desde Git consulta [Cómo subirlo a tu servidor](SUBIR.md) y copia [actualizar-almeria.sh](actualizar-almeria.sh) al directorio personal del servidor. `master` contiene el proyecto y `web` la versión lista para instalar. También puedes subir `para-subir/index.html` a una carpeta nueva. Para que el navegador pueda reutilizar archivos, extrae `Almeria-servidor.zip` en la carpeta y conserva juntos `index.html` y `recursos`. Cada visitante juega una partida individual. Protege la carpeta desde el alojamiento si quieres que solo entre el grupo.

## A pie por la ciudad

[Andar, correr y saltar en el Anexo](docs/movimiento.jpg)

La primera vez, el juego elige al azar el aspecto de la protagonista y lo guarda en este navegador. Empiezas junto al coche en Carrefour. Mantén **Q** para verte de frente o arrastra el ratón alrededor del personaje. Con **Mayús + W** aumenta progresivamente la zancada. Al saltar con **Espacio** se mantiene el impulso. La altura de los apoyos se ajusta a pendientes y peldaños.

En la [entrada del IES Bahía de Almería](https://almeria3d.es/?real&lugar=42), avanza hacia el arco. El autor te saluda al acercarte. Pulsa **B** o toca el bocadillo si quieres volver a oírlo.

## Qué hacer

En el último paso del tutorial aparece un plan al azar. **Otra idea** cambia la propuesta. **Ver en el mapa** abre su ficha y **Empezar** te lleva allí. Para seguir desde donde estás, elige **Explorar a mi aire** o pide una **Ruta GPS** desde la ficha.

Abre **M → Qué hacer**, toca el radar y elige esa pestaña o entra desde **Pausa → Qué hacer**. La lista empieza con [la noria](https://almeria3d.es/?real&offline&plan=noria), [los penaltis](https://almeria3d.es/?real&offline&plan=Penaltis), [el piano](https://almeria3d.es/?real&offline&plan=Piano), [el ensayo](https://almeria3d.es/?real&offline&plan=Ensayo), [los churros](https://almeria3d.es/?real&offline&plan=Churros), [la escalada](https://almeria3d.es/?real&offline&plan=Escalada), [CrossFit](https://almeria3d.es/?real&offline&plan=CrossFit) y [el americano](https://almeria3d.es/?real&offline&plan=Americano). Cambia «Todos los planes» por **Por cercanía** o por el tipo de actividad que te apetezca. Puedes escribir «batuta», «skate», «guitarra» o el nombre de un barrio.

- **Ir** empieza directamente. Pulsa el nombre del plan o su estrella en el mapa para leer la ficha y elegir entre **Empezar** y **Ruta GPS**.
- Si varios planes comparten entrada, la ficha te dice cuántos hay. Pulsa **3 planes aquí** en el Conservatorio para visitar la sala, escuchar el ensayo o dirigir el cuarteto. Con el mando, cambia de plan con ← y → en ese selector.
- **Ruta GPS** conserva tu posición. Si vas en vehículo, aparca al llegar y sigue a pie hasta el acceso. Pulsa **F**, **A** en el mando o el botón de la actividad. En una puerta compartida, el juego recuerda qué has elegido.
- Con el **mando**, recorre las filas con ↑ y ↓. Pasa del nombre a **Ir** con → y confirma con **A**. Desde la ficha también puedes marcar el GPS.

Los planes disponibles dependen del plano y del tráfico. Para viajar como pasajero activa el tráfico en Pausa. Los enlaces con `?plan=` dejan a salvo tu posición guardada, igual que los de la galería.

Con **Llegar en coche** en la galería o añadiendo `&coche` a un plan, empiezas al volante cerca de la actividad. Prueba [el tren en Reina Regente](https://almeria3d.es/?real&offline&plan=TrenRegente&coche) o [la cometa en Costacabana](https://almeria3d.es/?real&offline&plan=Cometa&coche). Pulsa **F**, **A** o el botón de caminar para bajar y sigue el GPS. Al llegar, vuelve a pulsar la acción para subir al tren o volar la cometa. Los viajes en autobús y taxi y los planes de aparcamiento mantienen su propia salida.

En la [galería de El Puche, Alcampo, plaza Galeno y La Voz](docs/galeria.html#visitas) puedes empezar en cualquiera de las cuatro visitas. Las tres primeras también aparecen como noticias en [la redacción de La Voz](#de-la-portada-de-la-voz-al-estudio-de-radio).

### Hoy en Almería

¿Tienes cinco minutos? Abre [**Hoy en Almería**](https://almeria3d.es/?hoy) desde **Encuentra un plan** al final del tutorial, el aviso al entrar, **Pausa** o **M → Qué hacer**. Cada día hay una **misión destacada**. Puedes elegirla o abrir **Más misiones** y filtrar las pendientes por actividad. Todas son opcionales.

- **Empezar misión** te lleva al punto de partida. En algunas actividades ya empiezas al volante, en el escenario o sobre la tabla. El tiempo de la ficha es orientativo. Con **Ir por mi cuenta** puedes seguir el GPS desde donde estás.
- Sigue el paso que aparece en pantalla. Usa **F**, **A** en el mando o el botón de interacción del móvil. Si te piden una foto, también puedes pulsar **K** en el lugar indicado.
- Si te pierdes, abre la tarjeta y pulsa **Ir al paso**. **Dejar para luego** conserva los pasos terminados hasta la medianoche de Almería. Puedes probar otra misión y volver a la anterior desde **Más misiones**.

Lleva a **dos pasajeros en taxi** hasta sus destinos o conduce la **L11** y atiende tres paradas. En **El Ocho** aterriza un salto puntuable. En el **Maestro Padilla** toca tres teclas distintas del piano. En el jardín del Cortijo Romero prueba tres láminas del xilófono. También puedes tocar la guitarra, hacer la compra en Alcampo, dirigir un cuarteto, escalar o subir al tren turístico.

Los enlaces a misiones colocan la propuesta en primer lugar para que la elijas. Si ya la has superado, abren su postal.

En [**La mitad de cada cual**](https://almeria3d.es/?offline&hoy=reparto), lee la nota, elige los dos sabores en Pizza López y entrega el pedido en La Marquesina. En [**¡Que salen los novios!**](https://almeria3d.es/?offline&hoy=arroz), haz una foto del campanario y otra de los dos novios al caer el arroz. Espera al aviso de la cámara y pulsa la acción o **K**. La foto se guarda aunque quieras repetirla. En [**El despiste del monitor**](https://almeria3d.es/?offline&hoy=monitor), completa la vuelta con la guía del kart y corrige el orden de las tres figuras pintadas en el suelo.

En [**Aparca en Torrecárdenas**](https://almeria3d.es/?offline&hoy=hospital) entra por el cartel verde del hospital. Quedan uno o dos huecos entre los coches. Los carteles azules señalan la fila y cada plaza lleva su número pintado en el suelo. Si tardas, recibirás una pista. Entra en la plaza en cualquier sentido y frena hasta que aparezca la postal. Para practicar sin misión, busca [**Buscar aparcamiento en el hospital**](https://almeria3d.es/?offline&plan=ParkingHospital) en **Qué hacer**.

En [**La bajada sin un roce**](https://almeria3d.es/?offline&hoy=granada) empieza en la entrada norte y sigue el GPS hasta la plaza de San Sebastián. Puedes frenar y esperar todo lo que necesites. Hay coches en doble fila con los cuatro intermitentes encendidos. Si rozas algo o te desvías, usa **Reintentar bajada** para volver al inicio.

Cada misión te da una **postal** con una curiosidad del lugar. Al terminar puedes seguir jugando o abrir la postal y ver la siguiente propuesta. **Ocultar sugerencias** desactiva tanto el aviso de bienvenida como las recomendaciones. Puedes volver a activarlos con **Mostrar sugerencias** o elegir una misión por tu cuenta en cualquier momento.

En **Hoy en Almería → Postales** puedes releer las que hayas ganado. Los distintivos se consiguen al completar **7, 15, 30 y 50 misiones**. Puedes hacer varias en un día. El álbum también indica cuántos días has jugado y conserva los distintivos que ya tenías.

La destacada cambia a medianoche en Almería, aunque cambies la hora del juego. Las misiones completadas desaparecen de las propuestas, también en días posteriores. Al conseguir las **65 postales** se cierra la colección. Puedes volver a las actividades desde **Qué hacer**. El progreso funciona sin conexión y se guarda en el navegador de este dispositivo.

El juego incluye el callejero de OpenStreetMap. Si usas el **plano aproximado**, una versión más ligera y con menos calles, cinco misiones adaptan su recorrido y hay 61 disponibles. Para la L11, el túnel de lavado, el Molino de la Torre y los Aljibes de Jayrán elige el mapa incluido en **Cartografía**. Puedes cambiar de plano sin perder las postales.

### Crónica del Zapillo

Abre **Pausa → Crónica del Zapillo** o entra desde el álbum de **Gente de Almería**. Elige **Empezar allí** para ir a la playa o **Ruta GPS** para llegar desde donde estás. El plan funciona en los dos mapas y puedes terminarlo otro día.

1. Acércate a pie al punto marcado de la **playa del Zapillo**. Al descubrirla, el GPS sigue por el paseo marítimo.
2. Busca el retrato de **Carmen de Burgos** y abre la ficha allí con **F**, **A** en el mando o el botón del álbum en pantalla. Elige **Al muelle**.
3. Vuelve por el paseo hasta la pasarela de **El Palmeral**. Embarca en la faluca con **F**, **A** o el botón del velero.
4. Cruza las ocho parejas de boyas hasta el **Auditorio**. Puedes [llevar el timón](#travesía-de-la-faluca) o activar el piloto con **U**, **→** en el mando o **Piloto** en pantalla.

Al desembarcar puedes elegir uno de dos titulares para tu recorte. Si lo dejas para más tarde, vuelve a **Crónica del Zapillo**. Al repetir el viaje conservas el titular y tu mejor tiempo de navegación, incluido el que hagas con el piloto.

Pulsa el objetivo para recuperar el GPS, saltar al comienzo del tramo o **Dejar plan** y volver al paseo libre. Si dejas el plan, la próxima vez empezarás en la playa. Conservas los lugares descubiertos, el retrato, la marca y el recorte. Si solo cierras la partida, se guarda el tramo. En plena travesía retomarás el viaje desde el embarcadero. Si empiezas una misión de **Hoy en Almería**, la crónica quedará en pausa y podrás retomarla desde el álbum.

En el mapa real también puedes conocer el plan por el vecino que mira el reloj en **Villa Pepita**. Acércate a pie entre las **16 y las 20 h** del juego, con las sugerencias activadas y sin otro destino marcado. Mientras te saluda, pulsa **B**, **↓** en el mando o toca la invitación. Si eliges **Ahora no**, puedes volver a saludarlo.

### Gente de Almería

En **M → Qué hacer → Gente de Almería** hay siete encuentros. Si te apetece buscarlos, abre **Ver álbum** y elige una ficha con interrogación para leer su pista. **Ruta GPS** te guía desde donde estás. **Ir** te deja junto al retrato y abre la ficha.

También puedes descubrirlos paseando. Acércate a un panel verde y dorado y pulsa **F**, **A** en el mando o el botón del álbum en la pantalla táctil. Las frases aparecen solo por escrito. Las seis históricas llevan la indicación «Frase recreada para el juego».

| A quién buscar | Dónde mirar |
| --- | --- |
| [Cantante Internacional](https://almeria3d.es/?real&offline&plan=Cantante) | Cruza el arco de [Conciertos en La Goleta](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=Conciertos). En primera fila, acércate a la figura con el micrófono. |
| [Nicolás Salmerón](https://almeria3d.es/?real&offline&plan=Salmeron) | Junto a su estatua, al comienzo del Paseo en Puerta de Purchena. |
| [Celia Viñas](https://almeria3d.es/?real&offline&plan=CeliaVinas) | A la derecha de la escalinata del instituto de Javier Sanz. |
| [Guillermo Langle](https://almeria3d.es/?real&offline&plan=Langle) | En la entrada de los Refugios, cerca del Kiosco Amalia. |
| [Carmen de Burgos](https://almeria3d.es/?real&offline&plan=Colombine) | En el paseo marítimo que lleva su nombre, frente a la playa del Zapillo. |
| [Jayrán](https://almeria3d.es/?real&offline&plan=Jayran) | En la alberca alta de los jardines de la Hoya, al pie de la muralla. |
| [Antonio de Torres](https://almeria3d.es/?real&offline&plan=AntonioTorres) | Junto a su casa taller en la calle Real de la Cañada. |

Si vas en coche, al llegar verás cuánto te queda **a pie**. Detente y baja con **F**, **A** en el mando o el botón de la puerta en pantalla. El GPS seguirá guiándote. En el [ferial](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=Conciertos&coche), sigue las luces del suelo y cruza bajo el arco de **Conciertos**.

Cada vez que abres un retrato en la calle, **Siguiente pista** señala a la persona más cercana que aún te falta. Pulsa **Ruta GPS** para continuar hasta allí o **Seguir** para quedarte en el mismo sitio. En **Pausa → Gente de Almería** puedes releer las fichas y comprobar cuántas llevas. El álbum se guarda en el navegador y se comparte entre los dos planos.

Si has fallado los cinco [penaltis del Mediterráneo](#cinco-penaltis-en-el-mediterráneo), pásate por el ferial en esa misma partida. Ahora puedes contestar al saludo.

## Paseos por los 34 barrios

En **M → Lugares → Rincones de barrio** tienes una lista ordenada por distancia. Selecciona un rincón para verlo en el mapa, pedir la ruta GPS o ir directamente. Los dos planos cubren los 34 barrios del juego. El [plan por zonas](docs/capital.md) indica qué calles puedes recorrer y dónde se está trabajando.

- En el **Centro**, cruza la entrada de la [Escuela de Arte](https://almeria3d.es/?real&offline&barrio=Centro&vista=EscuelaArte) para llegar al claustro. En el mapa incluido puedes salir por la otra puerta a la [plaza de Pablo Cazard](https://almeria3d.es/?real&offline&barrio=Centro&vista=PabloCazard). En los [Refugios](https://almeria3d.es/?real&offline&barrio=Centro&vista=VestibuloRefugios), baja desde la pasarela y sigue las luces bajo el Paseo. Hay una despensa, un quirófano y una salida por General Tamayo.
- En **La Goleta**, pasa bajo la cola de la [ballena del parque](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=Ballena). En **Nueva Andalucía**, prueba el [circuito con Nube](https://almeria3d.es/?real&offline&plan=Agility-Nube) en el parque Gloria Fuertes.
- En **Regiones Devastadas**, abre [Educación vial en patinete](https://almeria3d.es/?real&offline&plan=Autoescuela). Acelera para seguir las marcas. En cada una de las dos señales de stop, mantén pulsado el freno hasta completar la parada. Si giras, podrás conducir por tu cuenta.

Abre **M → Lugares** y cambia «Todos los lugares» por **Barrios**. Selecciona uno para ver la distancia, pedir una ruta GPS o viajar a pie o en coche. Cuando haya varias vistas, elige una y pulsa **Ir**. Cada barrio tiene un banco con vistas. Si vas andando, acércate por delante a un banco libre y pulsa **F** para sentarte. Para levantarte, vuelve a pulsar **F** o empieza a caminar.

Con el mando, baja hasta «Todos los lugares» y pulsa a la derecha para elegir **Barrios**. Pulsa **A** para entrar en la lista, usa arriba y abajo para recorrerla y confirma el barrio con **A**. Con izquierda y derecha cambias la vista y con **A** viajas a ella.

[![El escenario del Teatro Cervantes visto desde el palco](docs/capturas/galPalco.jpg)](https://almeria3d.es/?real&offline&barrio=Centro&vista=Palco)

### Paseos por el centro

En la [galería del centro](docs/galeria.html#centro) puedes ampliar las fotos y empezar a jugar desde cada calle.

Para encontrar [Neuroeducamos](https://almeria3d.es/?real&offline&buscar=Neuroeducamos), busca **psicología infantil** en el mapa incluido. En el 27 del Paseo, entre Cajamar y Mango, mira el directorio a la derecha de la puerta de madera. La placa indica la tercera planta y la oficina 5. Si [llegas en coche](https://almeria3d.es/?real&offline&buscar=Neuroeducamos&coche), baja en Navarro Rodrigo y sigue a pie los últimos 35 m.

Pulsa **F**, **A** en el mando o el botón de entrar para subir a la [sala de espera](https://almeria3d.es/?real&offline&plan=sala-1020). A la izquierda del sofá está el **gabinete**, con el diván y la mesa. Acércate por el lado de los lápices. Con la misma acción puedes [montar el castillo de madera](https://almeria3d.es/?real&offline&plan=CastilloMesa), pieza a pieza. Aléjate del tablero para volver a caminar. El ascensor te devuelve al Paseo.

Para seguir las flechas, abre **M → Qué hacer → Paseos con GPS** y elige [Puerta de Purchena → Plaza Circular](https://almeria3d.es/?real&offline&plan=PaseoAlmeria) o [Diputación → San Nicolás](https://almeria3d.es/?real&offline&plan=PaseoReyes). **Empezar** te coloca al principio de la ruta. Si prefieres ir por tu cuenta hasta la salida, marca **Ruta GPS** y pulsa **F** al llegar. En el plano aproximado el segundo paseo termina en la vista de Reyes Católicos.

En **M → Lugares → Cultura y patrimonio** elige la [Compañía de María](https://almeria3d.es/?real&offline&lugar=79). También puedes buscar **compania maria** u **Orberá 35**. Desde la ficha verás la fachada completa o podrás acercarte al [portón](https://almeria3d.es/?real&offline&lugar=79&vista=PuertaCompania). Las dos vistas cuentan como un solo descubrimiento.

Para ver los colegios con el GPS, elige [Obispo Orberá → Jesuitinas](https://almeria3d.es/?real&offline&plan=PaseoColegios). En el mapa incluido son 1.066 m. Al pasar el Apolo, gira por San Leonardo y sigue los arcos de la Compañía de María hasta Terriza. Rodea la fuente de La Salle y baja por la Rambla junto al Celia Viñas hasta el Stella Maris. En el plano aproximado se llega a la Rambla por Orberá.

Para ver las puertas de cerca, abre el mapa y busca los **Rincones de barrio**. Prueba el [portón de la Compañía de María](https://almeria3d.es/?real&offline&barrio=Centro&vista=PuertaCompania), el [balcón calado de La Salle](https://almeria3d.es/?real&offline&barrio=Altamira&vista=BalconSalle), las [columnas del Celia Viñas](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=PuertaCelia) y la [reja del Stella Maris](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=PuertaStella). Si llegas en coche, baja con **F** o **A** y sigue las flechas a pie.

Si prefieres un paseo corto, [Compañía de María → Celia Viñas](https://almeria3d.es/?real&offline&plan=PaseoJavierSanz) baja por Javier Sanz. Son 244 m hasta la escalinata del instituto en el mapa incluido. Para volver, marca en el mapa el punto de partida.

Antes de salir de Purchena, acércate al [Kiosco Amalia](https://almeria3d.es/?real&offline&barrio=Centro&vista=Amalia), junto a los Refugios. Ponte al lado de una silla libre y pulsa **F**, **A** en el mando o **Tomar un americano** en la pantalla. La bebida rosa lleva leche, crema de cola, limón y canela. Prueba **V** hasta verla en primera persona. Para levantarte, vuelve a pulsar el botón de interacción. También puedes ir directo a la mesa desde **Qué hacer → Café y descanso → [Tomar un americano](https://almeria3d.es/?real&offline&plan=Americano)**.

**[De San Sebastián al Teatro Apolo](https://almeria3d.es/?real&offline&plan=PaseoApolo).** Baja hasta la Casa de las Mariposas. Sigue por Orberá hasta el cartel de La Chanca y entra por la puerta bajo la [marquesina](https://almeria3d.es/?real&offline&barrio=Centro&vista=MarquesinaApolo). En el pasillo central, acércate al escenario y pulsa **F**, **A** en el mando o el botón de interacción para [abrir el telón](https://almeria3d.es/?real&offline&plan=TelonApolo). Puedes volver a pulsar para cerrarlo. Los peldaños de madera llevan al [escenario](https://almeria3d.es/?real&offline&plan=EscenarioApolo). Para ver el [anfiteatro](https://almeria3d.es/?real&offline&plan=AnfiteatroApolo), sube por la escalera del vestíbulo.

Si marcas **Llegar en coche** para ir al Apolo, la EMMA o la vista del Mercado en Orberá, aparecerás junto al desvío de San Leonardo. Baja del coche y sigue el GPS por la acera de las taquillas. La línea cruza al otro lado por el paso de cebra para que puedas ver las fachadas desde enfrente.

- **Del Kiosco Amalia a Plaza Vieja.** Inicia el [paseo de 415 m](https://almeria3d.es/?real&offline&plan=PaseoTiendas) junto al quiosco. Desde [Manuel Pérez García](https://almeria3d.es/?real&offline&barrio=Centro&vista=Refugios) sigue por las Tiendas. Para visitar los aljibes, desvíate a la izquierda en Tenor Iribarne hasta el 20, junto a dos macetas. **F** o **A** abre la puerta de los [Aljibes de Jayrán](https://almeria3d.es/?real&offline&barrio=Centro&vista=AljibesJayran). Baja la escalera y pasa de una nave a otra por los arcos hasta dar con el [tablao de la Peña El Taranto](https://almeria3d.es/?real&offline&plan=Tablao). Para salir, vuelve al letrero sobre la escalera. Fuera, regresa a [Santiago](https://almeria3d.es/?real&offline&barrio=Centro&vista=Santiago). Por debajo de la torre se sale hacia la [plaza de las Flores](https://almeria3d.es/?real&offline&barrio=Centro&vista=PlazaFlores). Desde Siloy se ven los [balcones de la Casa de Facundo Roche](https://almeria3d.es/?real&offline&barrio=Centro&vista=BalconesRoche). Puedes [tomar un café](https://almeria3d.es/?real&offline&plan=CafeFlores) bajo una de las seis sombrillas de la taberna. Al levantarte, busca las cuatro estrellas de la [marquesina del Nuevo Torreluz](https://almeria3d.es/?real&offline&barrio=Centro&vista=MarquesinaTorreluz). Toma Azara y vuelve a las Tiendas hasta Jovellanos. En Mariana sube las escaleras para ver el [monumento a los Coloraos](https://almeria3d.es/?real&offline&barrio=Centro&vista=Coloraos) y el reloj del Ayuntamiento en [Plaza Vieja](https://almeria3d.es/?real&offline&lugar=7).
- **De Reyes Católicos a Javier Sanz.** Sigue [Méndez Núñez durante 118 m](https://almeria3d.es/?real&offline&plan=PaseoMendez) y gira a la derecha tras la panadería. Sube los cuatro escalones de la Casa Sindical o vuelve a [tomar un café en Chi·tón](https://almeria3d.es/?real&offline&plan=CafeMendez). Junto a [El Mundo de las Chuches](https://almeria3d.es/?real&offline&plan=Chicles), pulsa **F**, **A** en el mando o el botón de la manivela en el móvil. Después de cada vuelta cae un chicle en la bandeja. Hay cuatro sabores. Muévete para volver a la calle.
- **De las Flores a la fuente de Jovellanos.** [Inicia el paseo de 138 m](https://almeria3d.es/?real&offline&plan=PaseoAzara) entre las sombrillas y el hotel. A la derecha está [Muñoz, en Azara 2](https://almeria3d.es/?real&offline&buscar=Azara+2). Enfrente verás el 3, de balcones corridos. Sigue por las Tiendas y baja por Real. En el mapa incluido puedes volver [al encenderse los faroles](https://almeria3d.es/?real&offline&barrio=Centro&vista=FarolesAzara).
- **Del mural de La Sirena a Casa Puga.** En el mapa incluido, [mira hacia arriba desde el cruce de Real](https://almeria3d.es/?real&offline&plan=PaseoJovellanos). Baja por Real, pasa junto a la [fuente de la bola](https://almeria3d.es/?real&offline&barrio=Centro&vista=BolaJovellanos) y cruza Jovellanos. El GPS te lleva en 71 m a la taberna. Pulsa **F**, **A** en el mando o **Entrar** para pasar a la barra.
- **De las estrellas a la plaza de los Burros.** Sigue [el camino del quiosco](https://almeria3d.es/?real&offline&plan=PaseoBurros). Son 82 m por Martínez Campos o 48 m junto al teatro en el plano aproximado. Puedes descansar en el banco curvo o [desayunar en la terraza del Colón](https://almeria3d.es/?real&offline&plan=Centro-ChurrosColon). Con **V** cambia a primera persona para ver el café y los churros.
- **De Purchena a la Circular.** Desde [el Cañillo](https://almeria3d.es/?real&offline&barrio=Centro&vista=Canillo) cruza hacia la [fuente de Puerta de Purchena](https://almeria3d.es/?real&offline&barrio=Centro&vista=FuentePurchena) y sigue el Paseo peatonal. A la derecha, mira las vitrinas de [Plaza Suizos](https://almeria3d.es/?real&offline&buscar=Plaza+Suizos) y busca el toldo rojo de [Coimbra](https://almeria3d.es/?real&offline&buscar=Coimbra). Puedes sentarte bajo las sombrillas. Más adelante, la casa rosa de [Druni](https://almeria3d.es/?real&offline&buscar=Druni) queda entre la torre de la Joyería León y los balcones del 24. En la esquina del [Edificio Goya](https://almeria3d.es/?real&offline&buscar=Edificio+Goya), mira los pilares en V y gira por Ricardos para encontrar el portal.

  Al llegar a la [plaza del Educador](https://almeria3d.es/?real&offline&barrio=Centro&vista=Educador), fíjate en el mirador curvo de Banesto. En la acera de enfrente se ven los balcones escalonados sobre el [BBVA](https://almeria3d.es/?real&offline&buscar=BBVA+Paseo). En la [Farmacia Plaza García](https://almeria3d.es/?real&offline&buscar=Farmacia+Plaza+Garc%C3%ADa) puedes subir por la rampa y bajar por los escalones. Las banderas del 41 señalan la otra esquina de Méndez Núñez. Por esa calle puedes pasar entre Don Regalón y la autoescuela, buscar a Williot y Misako en el 8 y seguir hasta [Gredecor](https://almeria3d.es/?real&offline&buscar=Gredecor). En el cruce con Reyes Católicos hay seis sillas libres en la terraza de [Chamberí](https://almeria3d.es/?real&offline&buscar=Chamber%C3%AD).

  De vuelta en el Paseo, en el 43, entra por [Gran Avenida](https://almeria3d.es/?real&offline&buscar=Gran%20Avenida) y pasa entre los escaparates de [Entrepitas](https://almeria3d.es/?real&offline&barrio=Centro&vista=GranAvenida) y Labella. La otra puerta da al 26 de Reyes Católicos. Sigue por el Paseo junto a DeWe hasta llegar al mirador azul. Pasado el cruce de Lachambre verás el [ficus centenario](https://almeria3d.es/?real&offline&barrio=Centro&vista=Ficus). Más abajo puedes subir a la terraza del [Círculo Mercantil](https://almeria3d.es/?real&offline&barrio=Centro&vista=CirculoMercantil). Para entrar al teatro, gira por Poeta Villaespesa. De vuelta en el Paseo, mira hacia arriba al cruzar General Tamayo. El [reloj de Unicaja](https://almeria3d.es/?real&offline&barrio=Centro&vista=RelojPaseo) marca la hora del juego. Busca el [Casino Cultural](https://almeria3d.es/?real&offline&barrio=Centro&vista=CasinoCultural) antes de llegar a la [plaza Circular](https://almeria3d.es/?real&offline&barrio=Centro&vista=FuenteCircular). Cruza Gerona para llegar al [Museo de Arte Doña Pakyta](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Pakyta). Puedes subir al porche por la escalera o por la rampa de la izquierda.
- **Paseo de la Fama.** Entra por el [Paseo de Almería](https://almeria3d.es/?real&offline&plan=PaseoFama) y avanza junto a los aparcabicis de Poeta Villaespesa. La fila que empieza con [Eduardo Fajardo](https://almeria3d.es/?real&offline&buscar=Eduardo+Fajardo) llega hasta los últimos ficus. A la vuelta, sigue las estrellas de la acera del Cervantes hasta la balaustrada del Círculo. Son 142 m en el mapa incluido y 122 m en el aproximado.

  Al acercarte verás el nombre y el año de la estrella. Pulsa **F**, **A** en el mando o el botón de la estrella para verla desde arriba. **V**, **Y** o **Ampliar** acercan el bronce. Usa **Volver al paseo** para seguir. En **M → Lugares** puedes buscar un nombre sin tildes o un año, como **2026**, y pedir la ruta hasta esa losa. Para entrar en el [teatro](https://almeria3d.es/?offline&barrio=Centro&vista=Interior), acércate a la puerta entre los carteles.

  En el mapa incluido, busca la cartelera de la Alcazaba y cruza entre los macetones para entrar en la terraza del Círculo. En la otra acera, el portal del [52](https://almeria3d.es/?real&offline&buscar=Paseo+de+Almeria+52) queda al lado del cajero. Dobla en el 54 y sigue los balcones del [2 de Poeta Villaespesa](https://almeria3d.es/?real&offline&buscar=Poeta+Villaespesa+2). Donde acaba el edificio de las contraventanas, gira a la derecha para llegar al [8 de Marqués de Heredia](https://almeria3d.es/?real&offline&buscar=Marqu%C3%A9s+de+Heredia+8), en la plaza de los Burros.

- **Por el patio de la Escuela de Arte.** Al final de la primera fila de estrellas, gira a la izquierda hacia la [plaza de Pablo Cazard](https://almeria3d.es/?real&offline&barrio=Centro&vista=PabloCazard). A la derecha, entre las dos filas de bicicletas, verás las banderas sobre la cancela. Sigue el [paseo de 75 m](https://almeria3d.es/?real&offline&plan=PaseoClaustro) entre los cuadros y las columnas del claustro. Por la otra puerta sales a la plaza de la Virgen del Mar.
- **Por Obispo Orberá.** En el [quiosco de Troyano](https://almeria3d.es/?real&offline&buscar=Relojer%C3%ADa%20Troyano), compara la hora del escaparate con la del juego. Camina hacia [el Mercado Central](https://almeria3d.es/?real&offline&barrio=Centro&vista=MercadoOrbera). Frente al puesto de flores verás la fachada de la [Escuela Municipal de Música y Artes](https://almeria3d.es/?real&offline&barrio=Centro&vista=EMMA), con forma de teclado de piano. Si usas su enlace a pie, llegarás de noche para ver la terraza iluminada. Sube los seis peldaños, gira a la derecha bajo las aulas y baja por la rampa a Juan Lirola. Pasa junto al [quiosco de Las Llaves](https://almeria3d.es/?real&offline&buscar=Kiosko%20Las%20Llaves), frente al [Teatro Apolo](https://almeria3d.es/?real&offline&barrio=Centro&vista=Apolo). Cruza hasta las taquillas y pasa bajo la marquesina de cristal. La acera de la confitería te lleva a San Leonardo. Vuelve a cruzar Orberá. Sigue por la acera de Blanes y Calzados Eva hasta Navarro Rodrigo. Desde el quiosco de regalos se ven los arcos de la [Compañía de María](https://almeria3d.es/?real&offline&barrio=Centro&vista=CompaniaMaria). Continúa hasta el [portal del Goiânia](https://almeria3d.es/?real&offline&buscar=Edificio%20Goiania) y mira las franjas de color del lateral antes de doblar hacia la Rambla.
- **De Orberá al Celia Viñas.** Desde las guitarras de [Luis Gázquez](https://almeria3d.es/?real&offline&buscar=Luis%20G%C3%A1zquez), sigue la acera de los pares de Javier Sanz. Al llegar al 12, los paquetes de café de [XAXO](https://almeria3d.es/?real&offline&buscar=XAXO) dan la vuelta por Méndez Núñez. Cruza la bocacalle y sube los peldaños de la [Casa Sindical](https://almeria3d.es/?real&offline&barrio=Centro&vista=CasaSindical). Más abajo, al otro lado de Javier Sanz, está la escalinata del [instituto](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=CeliaVinas). Sigue la fachada hasta el [Indalo de la Puerta de la Vega](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=IndaloCelia). Desde la peana, mira hacia Rueda López para ver el chaflán de [Fantasía Italiana](https://almeria3d.es/?real&offline&buscar=Fantas%C3%ADa+Italiana). En coche puedes salir directamente a la Rambla. Para volver, gira por General Tamayo y sube por Reyes Católicos.
- **Rambla abajo.** Desde la [cascada del anfiteatro](https://almeria3d.es/?real&offline&barrio=Barrio%20Alto&vista=CascadaLateral), baja por las pérgolas hasta las [barras de calistenia](https://almeria3d.es/?real&offline&barrio=Barrio%20Alto&vista=Calistenia) y sigue por la acera de los impares. Al pasar Berenguel, los miradores blancos del [Marmía](https://almeria3d.es/?real&offline&buscar=Edificio+Marm%C3%ADa) enmarcan los estudios de Onda Cero. En el 99, el toldo de [Almerimóvil](https://almeria3d.es/?real&offline&buscar=Almerim%C3%B3vil) dobla hacia Alcalde Muñoz. Vuelve al andén para llegar a la [plaza de los Niños](https://almeria3d.es/?real&offline&barrio=Altamira&vista=PlazaRambla). En la [plaza de la Concordia](https://almeria3d.es/?real&offline&barrio=Altamira&vista=Concordia) puedes sentarte en el [Kiosco 18 de Julio](https://almeria3d.es/?real&offline&buscar=K18J) y rodear el balcón curvo de la biblioteca hasta la entrada de Santos Zárate. De vuelta en la [Rambla](https://almeria3d.es/?real&offline&barrio=Centro&vista=SantosZarate), busca [el ventanal del 100](https://almeria3d.es/?real&offline&buscar=Rambla+100), en la esquina de Poeta Paco Aquino. Bordea el [obelisco](https://almeria3d.es/?real&offline&barrio=Centro&vista=Obelisco) y baja hasta la fuente redonda. Entre Bibabuk y [La Salle](https://almeria3d.es/?real&offline&barrio=Altamira&vista=LaSalle) busca el [grupo de bronce del centenario](https://almeria3d.es/?real&offline&barrio=Altamira&vista=CentenarioSalle). Un poco más abajo, en el andén, está el [quiosco de las pipas](https://almeria3d.es/?real&offline&buscar=Pipas%20calientes). Por la acera del colegio, la franja oscura de las losas te lleva hasta [Surbús](https://almeria3d.es/?real&offline&buscar=Recarga%20bonob%C3%BAs) y la tapia verde de las pistas. Al doblar hacia Gregorio Marañón, mira la [pantalla del colegio](https://almeria3d.es/?real&offline&barrio=Altamira&vista=PabellonSalle). Pasado el cruce de Orberá, busca la [terraza de Vintage 54](https://almeria3d.es/?real&offline&buscar=Vintage%2054) frente a Valero Rivera. Desde el [mirador](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=MiradorRambla) se ve una de las fachadas del Celia Viñas. Al pie de las escaleras puedes sentarte en la [terraza de Gamberro](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Gamberro). Para encontrar la puerta principal rodea el instituto hasta [Javier Sanz](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=CeliaVinas). En la otra orilla de la Rambla, cruza la avenida de la Estación hasta [el chaflán de Vitaldent](https://almeria3d.es/?real&offline&buscar=Vitaldent+Estaci%C3%B3n). A la vuelta puedes sentarte frente al antiguo rótulo del Automóvil Club, en [el Portocarrero](https://almeria3d.es/?real&offline&buscar=Cafeter%C3%ADa+Portocarrero). De nuevo en la acera del Celia, busca hacia el mar la entrada azul del [Stella Maris de las Jesuitinas](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Jesuitinas). Sigue hasta la [estatua de la Caridad](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=CaridadUniversal) y cruza entre los dos vasos de la [cascada de la plaza de las Velas](https://almeria3d.es/?real&offline&barrio=Las%20Almadrabillas&vista=CascadaVelas). Al otro lado de la avenida está la [fuente de los 103 pueblos](https://almeria3d.es/?real&offline&barrio=Las%20Almadrabillas&vista=Pueblos).
- **Los taxis de las 500 Viviendas.** En el [paseo de Darrícal](https://almeria3d.es/?real&offline&plan=PaseoDarrical) cruza desde los taxis, sigue el toldo del quiosco y pasa entre las mesas para llegar al número 7. Puedes [sentarte en el banco de la plaza](https://almeria3d.es/?real&offline&barrio=Ciudad+Jard%C3%ADn&vista=PlazaNino), buscar [Darrícal 8](https://almeria3d.es/?real&offline&buscar=Darr%C3%ADcal+8) o volver a la [parada](https://almeria3d.es/?real&offline&barrio=Ciudad+Jard%C3%ADn&vista=TaxisDarrical) y elegir destino en taxi con el tráfico activado.
- **Kiosko Matías en las 500 Viviendas.** Busca [Matías](https://almeria3d.es/?real&offline&buscar=Kiosko+Matías) frente a la farmacia azul de la plaza del Niño Jesús. Rodea el toldo rojo y pulsa **F**, **A** o el botón de pantalla junto a una silla libre. También puedes ir directamente a [tomar café](https://almeria3d.es/?real&offline&plan=Matias) desde **Qué hacer → Café y descanso**. Pulsa **V** dos veces para ver la taza en primera persona.
- **Del MUREC a las salazones.** Sal [del patio del antiguo Hospital Provincial](https://almeria3d.es/?real&offline&plan=PaseoHospital) y baja por la calle de la Reina hasta el parque Nicolás Salmerón. En el número 27, sigue [la pasarela de la Puerta de Almería](https://almeria3d.es/?real&offline&plan=PaseoSalazones) entre las torres hasta las seis balsas.
- **Plaza de San Pedro.** Si llegas [en coche](https://almeria3d.es/?real&offline&barrio=Centro&vista=SanPedro&coche), baja junto a la plaza y sigue los últimos 17 metros del GPS. Cruza el pórtico entre las cuatro columnas. La iglesia está cerrada. Desde los bancos se ven la fuente y el frente hacia Ricardos. Los juegos infantiles de esta plaza son decorativos.
- **De La Espera a Barea.** [Empieza en la plaza de San Sebastián](https://almeria3d.es/?real&offline&plan=PaseoSebastian), junto al bronce de Javier Huecas. Pasa por el atrio, mira el reloj y sube a la [terraza de Barea](https://almeria3d.es/?real&offline&plan=Centro-CafeBarea). Desde el coche el GPS continúa a pie por la plaza.
- **Por dentro del Mercado.** El [paseo de Aguilar de Campoo a Ulpiano Díaz](https://almeria3d.es/?real&offline&plan=PaseoMercado) entra entre los puestos y gira a la izquierda hacia la rampa norte. Al salir, sigue los escaparates hasta la [terraza de La Bodeguilla](https://almeria3d.es/?real&offline&plan=Centro-TerrazaMercado). También puedes [tomar un café dentro de la nave](https://almeria3d.es/?real&offline&plan=Centro-CafeMercado). Ambos paseos están en **Qué hacer** en el mapa incluido.
- **Del Mercado a Reyes Católicos.** Desde el Paseo, entra en [Aguilar de Campoo](https://almeria3d.es/?real&offline&barrio=Centro&vista=AguilarCampoo) entre los escaparates de Sfera y la joyería. Mira hacia arriba a tu izquierda para ver los balcones semicirculares de la Casa de Pedro Plaza. Bajo la figura de la Abundancia, cruza la [portada del Mercado Central](https://almeria3d.es/?real&offline&lugar=14). Gira a la derecha en el cruce [entre los puestos](https://almeria3d.es/?real&offline&barrio=Centro&vista=NaveMercado) y sal hacia [Juan Leal](https://almeria3d.es/?real&offline&barrio=Centro&vista=JuanLeal). Frente a los toneles de El Quinto Toro puedes sentarte a tomar café junto a la fachada del palacio. Gira a la izquierda hacia los miradores del [Palacio de la Diputación](https://almeria3d.es/?real&offline&barrio=Centro&vista=Diputacion). Mira hacia el [balcón de las banderas](https://almeria3d.es/?real&offline&barrio=Centro&vista=PortadaLirola) y sube la [escalinata de Navarro Rodrigo](https://almeria3d.es/?real&offline&barrio=Centro&vista=NavarroRodrigo) hasta la cancela. También puedes visitar el [zaguán de noche](https://almeria3d.es/?real&offline&barrio=Centro&vista=ZaguanLirola). Si quieres dar un rodeo, sigue la acera del palacio hasta García Alix. Al otro lado de la óptica, busca los arcos de [Capri](https://almeria3d.es/?real&offline&buscar=Capri%2021) y sigue hasta [los cinco balcones del 28](https://almeria3d.es/?real&offline&barrio=Centro&vista=CasaNavarro28). Vuelve por la acera de [La Villa](https://almeria3d.es/?real&offline&buscar=La%20Villa%2018). Cruza junto a los arcos de Bolsos Carlos y baja por [Reyes Católicos](https://almeria3d.es/?real&offline&barrio=Centro&vista=ReyesCatolicos). A la izquierda, antes de Zaragoza, puedes entrar en el zaguán del 11 bajo las letras doradas de la ONCE. Enfrente, mira las vitrinas de [Pasitos](https://almeria3d.es/?real&offline&buscar=Calzados%20Pasitos), junto al portón de madera del 10. Busca la Librería Picasso antes del [cruce con Méndez Núñez](https://almeria3d.es/?real&offline&barrio=Centro&vista=MendezNunez). En la [esquina del 24](https://almeria3d.es/?real&offline&barrio=Centro&vista=Reyes24) se ven las dos fachadas de A&J. Descansa en una terraza de Padre Santaella y cruza Rueda López hasta la [iglesia de San Nicolás](https://almeria3d.es/?real&offline&barrio=Centro&vista=SanNicolas). Frente a la capilla, fíjate en las casas bajas del 35 y el 39. Baja por la acera de [Copysur](https://almeria3d.es/?real&offline&buscar=Copysur) y gira a la izquierda hacia [General Tamayo, 8](https://almeria3d.es/?real&offline&buscar=Portal%20General%20Tamayo%208). En la siguiente esquina puedes volver a Rueda López por el tramo peatonal de Marqués de Comillas. A mitad de calle, entra en [Almericentro](https://almeria3d.es/?real&offline&barrio=Centro&vista=Almericentro). Frente a las rejas de [Casa Sevilla](https://almeria3d.es/?real&offline&buscar=Casa%20Sevilla) puedes tomar café. Los carteles verdes del patio te indican las salidas a las tres calles.
- **Por Rueda López.** Dobla en el [51 del Paseo](https://almeria3d.es/?real&offline&buscar=General%20%C3%93ptica) y busca el letrero negro de [Millenium Cómics](https://almeria3d.es/?real&offline&buscar=Millenium) sobre las dos vitrinas. Enfrente, sigue la marquesina granate del [Parrilla Pasaje](https://almeria3d.es/?real&offline&buscar=Parrilla%20Pasaje) hasta la sastrería Marín. Desde el chaflán del 6, mira hacia la [casa de Guillermo Langle](https://almeria3d.es/?real&offline&barrio=Centro&vista=CasaLangle). Los balcones se curvan por la izquierda y acaban en un mirador con rombos. Abajo, junto al estanco, está el portal del 7. A la derecha, el arco de Rosa Clará y los trajes de Drop Ceremonia dan al cruce de Reyes Católicos. Si cruzas de frente y sigues hasta [Flowers](https://almeria3d.es/?real&offline&buscar=Flowers), verás la heladería de la esquina de Javier Sanz.

En Reyes Católicos, Méndez Núñez, [Tenor Iribarne](https://almeria3d.es/?real&offline&barrio=Centro&vista=AljibesJayran&toldos) y San Francisco de Asís los toldos aparecen de junio a septiembre según el calendario del dispositivo. También puedes abrir la calle [con los toldos puestos](https://almeria3d.es/?real&offline&barrio=Centro&vista=ReyesCatolicos&toldos) o [a cielo abierto](https://almeria3d.es/?real&offline&barrio=Centro&vista=ReyesCatolicos&toldos=0) en cualquier mes.

Para rodear el colegio, sube por San Leonardo desde [Confecciones Guillén](https://almeria3d.es/?real&offline&buscar=Confecciones%20Guill%C3%A9n). A la derecha puedes descansar en un banco bajo los naranjos y ver las dos filas de arcos del colegio. Enfrente están las puertas del [centro de salud](https://almeria3d.es/?real&offline&buscar=Ambulatorio%20San%20Leonardo) y del portal del 7. Sigue por la acera del colegio hasta la [Casa de la Orden](https://almeria3d.es/?real&offline&buscar=San%20Leonardo%204). En la esquina de [Sanare](https://almeria3d.es/?real&offline&buscar=Sanare), gira a la derecha por Terriza. Fíjate en las rejas y el balcón de la [casa verde del 49](https://almeria3d.es/?real&offline&buscar=Terriza%2049). Al llegar a la Rambla, sigue a la derecha hacia [Aural](https://almeria3d.es/?real&offline&buscar=Aural), [Al.Cioccolato](https://almeria3d.es/?real&offline&buscar=Al.Cioccolato) y [Bibabuk](https://almeria3d.es/?real&offline&buscar=Bibabuk) para volver a Orberá.

En la acera de enfrente, las ventanas de colores de [Abakan](https://almeria3d.es/?real&offline&buscar=Abakan) marcan el giro hacia González Garbín. Si sigues los [balcones de forja](https://almeria3d.es/?real&offline&buscar=Portal%20Gonz%C3%A1lez%20Garb%C3%ADn%2032), llegarás a Juan Lirola. Si continúas por San Leonardo, verás el [Centro Láser](https://almeria3d.es/?real&offline&buscar=Centro%20L%C3%A1ser%20Almer%C3%ADa) en el cruce con Terriza.

Desde Reyes Católicos, gira por Minero hacia Javier Sanz. En la esquina con García Alix, entra en el [Café Cyrano](https://almeria3d.es/?real&offline&buscar=Caf%C3%A9%20Cyrano) por la puerta que da a Minero. Acércate a una de las cuatro sillas para tomar café o elige **Qué hacer → Café y descanso → [Un café entre libros](https://almeria3d.es/?real&offline&plan=CafeCyrano)**. Al salir, busca la banderola de [Picasso Cómics](https://almeria3d.es/?real&offline&buscar=Picasso%20C%C3%B3mics) en el 11 y los vinilos de [Discos Caverna](https://almeria3d.es/?real&offline&buscar=Discos%20Caverna) en el 14.

Junto a la Compañía de María hay una [parada de taxis en Orberá](https://almeria3d.es/?real&offline&barrio=Centro&vista=TaxiOrbera). También puedes ir a la de [General Tamayo](https://almeria3d.es/?real&offline&barrio=Centro&vista=TaxiTamayo), cerca del Paseo. Acércate al primer coche y pulsa **F** para elegir destino o **Y** para conducir.

### Cabalgata de Reyes

Solo el **5 de enero**, durante todo el día en hora de Almería, abre [la Cabalgata](https://almeria3d.es/?real&offline&plan=Cabalgata) o busca **Cabalgata** en **Qué hacer**. La recreación sigue el itinerario de 2027 desde Puerta de Purchena hasta el Anfiteatro de la Rambla. Las 19:00 corresponden a la salida del desfile en la ciudad. Puedes jugar a cualquier hora del día 5. El plano aproximado tiene sus propios enlaces.

- **Recorrido** (M) para elegir una de las once calles o paradas. Desplaza la lista si hace falta. Usa ← y → para saltar de tramo y ↑ para cambiar de carroza. Con mando usa la cruceta y el botón del mapa.
- **V** (Y) cambia entre la vista de la carroza, el conjunto desde arriba y el paso por la calle. **F** o **Espacio** (A) pone el desfile en pausa o lo reanuda. **↓** cambia la velocidad y **R** (X) vuelve al inicio.
- **Bajar aquí** (G o pulsar la palanca derecha) continúa a pie junto a la calle elegida. **Salir** (Retroceso o B) vuelve a Purchena sin mover el vehículo. El enlace directo conserva tu partida.

### La Catedral y Santo Domingo

**Las doce uvas.** El 31 de diciembre, a cualquier hora de Almería, entra en [Qué hacer → Tomar las uvas](https://almeria3d.es/?real&offline&plan=Uvas) o ve andando a la plaza y mira el reloj de la torre. Pulsa **F**, **A** en el mando o el botón de pantalla. El segundero se acerca a medianoche. Espera a que pasen los cuatro avisos dobles. Cuando suene la primera campanada grave, pulsa una vez por uva. También sirve **Espacio**. Con el sonido apagado puedes seguir el botón dorado y el número que se ilumina.

Cada tres segundos llega otra campanada. Si fallas, sigue con la siguiente. Al terminar verás los fuegos y la felicitación del año que empieza. Usa **R** o **X** para repetir durante el 31. Para dejarlo antes, pulsa **Salir**, **Retroceso** o **B**. Puedes acabar una partida iniciada el 31 aunque ya sea 1 de enero. El reloj de tu paseo seguirá como lo dejaste.

Desde el [Palacio Episcopal](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Episcopal) cruza entre las palmeras hasta la [portada de la Catedral](https://almeria3d.es/?real&offline&lugar=3). En el lado de la torre puedes ver moverse las agujas del reloj. En el otro extremo de la plaza están las mesas de la [terraza del hotel](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=TerrazaCatedral). Continúa por el Cubo, junto a los contrafuertes, y mira hacia arriba para encontrar el [Sol de Portocarrero](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=SolPortocarrero). Si llegas [en coche desde Bendicho](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=SolPortocarrero&coche), sigue los últimos 26 m a pie.

En **Qué hacer → Paseos con GPS** puedes iniciar la [ruta de 365 m hasta la Virgen del Mar](https://almeria3d.es/?real&offline&plan=PaseoCatedral). Busca el busto de Celia Viñas entre los jardines de Bendicho. Continúa por Cisneros hasta el [Rincón de Espronceda](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Espronceda). La cancela de la sede de las cofradías queda abierta para subir al rellano. Vuelve a Cisneros y baja hasta Solís. A la derecha, en el número 9, busca los dos leones de la [portada de piedra](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=CasaLeones). Para seguir el paseo gira a la izquierda y cruza Real por el paso de peatones. Mira el balcón curvo de [La Bilbaína](https://almeria3d.es/?real&offline&barrio=Centro&vista=Bilbaina) y sigue los naranjos hasta el toldo de rayas de [Papelería Valero](https://almeria3d.es/?real&offline&buscar=Papeler%C3%ADa+Valero). Al final de Gravina verás el quiosco.

Para un desvío corto, baja por Real hacia el parque Nicolás Salmerón. A la derecha, en el 76, encontrarás el [arco de Braulio Moreno](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=ArcoBraulio). Crúzalo a pie y busca el león con la aldaba en la tapia de la izquierda.

En la [plaza de la Virgen del Mar](https://almeria3d.es/?real&offline&barrio=Centro&vista=VirgenMar) se puede rodear el atrio, seguir la reja hasta la portada lateral y volver a la Escuela de Arte. Entre el [colegio del Milagro](https://almeria3d.es/?real&offline&barrio=Centro&vista=Milagro) y [La Marimorena](https://almeria3d.es/?real&offline&barrio=Centro&vista=Marimorena) están [la fuente y los ocho bancos](https://almeria3d.es/?real&offline&barrio=Centro&vista=JardinesMar). Las dos terrazas aparecen en **Qué hacer → Café y descanso**.

### Al pie de la Alcazaba

Desde la Almedina, sigue el [paseo hasta la plaza Galeno](https://almeria3d.es/?real&offline&plan=PaseoGaleno). En el mapa incluido se entra por [Demóstenes](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Demostenes), junto a la casa azul. Rodea el parterre y busca las estrellas del empedrado. Puedes llegar a cada portal escribiendo **Plaza Galeno** y su número, del 1 al 7, en el mapa. En el [plano aproximado](https://almeria3d.es/?local&offline&plan=PaseoGaleno) la entrada da a la propia Almedina.

En el mapa incluido, abre [Almanzor y la calle de la Reina](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Almanzor). Entre las dos casas de color salmón comienza José María de Acosta. Busca el espejo redondo sobre la flecha amarilla de Ayuntamiento. Desde [Hércules](https://almeria3d.es/?real&offline&barrio=La%20Hoya&vista=Hercules) se ve el Baluarte del Saliente por encima del solar vallado. Para acercarte a los balcones, busca **Hércules 4** o **Acosta 22** en **M → Lugares**.

En **Qué hacer → Paseos con GPS** busca **La Hoya**. [Sube por la calle Viña](https://almeria3d.es/?real&offline&plan=PaseoHoya) y entra por Luna. Desde el balcón se ve la muralla. Baja por la rampa que cruza el mirador y sigue el GPS entre las islas de vegetación. En la explanada circular gira hacia los naranjos y sube las escaleras. En el [gran partidor](https://almeria3d.es/?real&offline&barrio=La%20Hoya&vista=Partidor) gira a la izquierda hacia la alberca alta. Allí está la pista de Jayrán. Para volver, marca **Hércules** desde la alberca.

Para ver la ciudad al atardecer elige [la subida a San Cristóbal](https://almeria3d.es/?real&offline&plan=PaseoCerro). Desde los jardines de Pósito el GPS te guía por los seis tramos de escalera. Al llegar a la plaza de Ángela Fornovi, sube junto a la barandilla y mira hacia el puerto. También puedes abrir [el mirador](https://almeria3d.es/?real&offline&barrio=La%20Hoya&vista=MiradorCerro) directamente.

En La Chanca, baja desde [Bergantín](https://almeria3d.es/?real&offline&lugar=20) para ver las rejas y balcones de [la calle Remo](https://almeria3d.es/?real&offline&barrio=La+Chanca&vista=Remo). En [el mercado de Pavía](https://almeria3d.es/?real&offline&plan=PaseoPavia) camina bajo las velas y gira a la derecha al salir. El GPS rodea los puestos y termina en una mesa. Pulsa **F**, **A** en el mando o el botón de sentarte. Para ir directamente al desayuno elige [Churros en la plaza de Pavía](https://almeria3d.es/?real&offline&plan=La+Chanca-DesayunoPavia).

### Del parque al puerto

En **Qué hacer → Paseos con GPS** puedes elegir entre tres distancias.

- [Parque Nicolás Salmerón](https://almeria3d.es/?real&offline&plan=PaseoSalmeron) lleva desde Chafarinas a las letras de Almería. Son 989 m a la sombra de los ficus y las palmeras. En el mapa incluido puedes hacer un alto en [La Hormiguita](https://almeria3d.es/?real&offline&plan=Casco+histórico-Hormiguita) o en [La Favorita](https://almeria3d.es/?real&offline&plan=Centro-Favorita).
- [Plaza de las Velas](https://almeria3d.es/?real&offline&plan=PaseoVelas) baja 245 m desde el tomate por las cascadas y los surtidores. Busca el Indalo junto al agua.
- [Muelle de Levante](https://almeria3d.es/?real&offline&plan=PaseoLevante) empieza en la rosa de los vientos. Sigue la bandera del puerto hasta la sede de la Autoridad Portuaria, a 329 m.

En la [galería del parque y del puerto](docs/galeria.html#parque) puedes elegir una foto y llegar en coche. Al bajar, sigue el GPS a pie hasta el lugar de la foto.

### Del Cable Inglés a las estaciones

#### ¿Picará algo?

Busca la caja azul y la caña junto a [La Ballena](https://almeria3d.es/?real&offline&plan=PescaBallena), en la [punta del Club de Mar](https://almeria3d.es/?real&offline&plan=PescaClub) o en la [playa entre la Universidad y Costacabana](https://almeria3d.es/?real&offline&plan=PescaCosta). Puedes elegir los tres puestos en **Qué hacer → Mar y playa**. Para mirar la escultura de cerca, entra en [La Ballena de Las Almadrabillas](https://almeria3d.es/?real&offline&barrio=Las%20Almadrabillas&vista=BallenaMar).

1. Pulsa **F**, **A** en el mando o el botón de la pantalla para coger la caña. Usa el mismo botón para jugar. La barra indica la fuerza. Lanza al pasar la marca por la franja dorada.
2. La boya puede dar un par de toques. Espera a que se hunda y pulsa cuando veas **¡Ha picado!**.
3. Recoge a tirones. Pulsa una vez cada vez que el indicador esté en verde. Deja que afloje si se pone rojo. Si tardas demasiado, el pez se suelta.
4. Mira la especie y la medida. Pulsa para devolverlo al agua y repite para preparar otro lance. **Retroceso**, **B** o **Salir** guardan la caña.

#### El cargadero y la estación

- [Recorre las vías](https://almeria3d.es/?real&offline&plan=lugar-1) durante 530 m hasta el mirador. Si prefieres [llegar en coche](https://almeria3d.es/?real&offline&lugar=33&coche), baja, sigue el GPS hasta la cancela y usa **Subir al mirador**. Para salir vuelve a la entrada. Desde el extremo puedes [mirar hacia la ciudad](https://almeria3d.es/?real&offline&lugar=33&vista=TierraCable).
- [Asómate al memorial](https://almeria3d.es/?real&offline&lugar=33&vista=ExplanadaCable). A ras de suelo, el [paseo de las Almadrabillas](https://almeria3d.es/?real&offline&plan=PaseoAlmadrabillas) bordea el Monumento a la Tolerancia y sigue hasta la cala. Son 100 m en el plano incluido.
- [Pasea del andén histórico a las taquillas](https://almeria3d.es/?real&offline&plan=PaseoEstaciones). Rodea la estación, busca el reloj en la vidriera y cruza por la plaza hacia los autobuses. Son 171 m. La [galería](docs/galeria.html#ferrocarril) permite también volver a la fachada iluminada, entrar al vestíbulo o acercarse a la maqueta.

### Más recorridos

En el mapa incluido puedes probar estos recorridos desde la [galería de los barrios](docs/galeria.html#barrios).

- **El Zapillo.** Desde [San Pío X](https://almeria3d.es/?real&offline&plan=PaseoTejar) cruza Manuel Sánchez y baja hasta la plaza. Bajo los árboles puedes [pedir churros](https://almeria3d.es/?real&offline&plan=ChurrosZapillo) y sentarte junto a la refresquería. Al otro lado de los juegos está el buzón amarillo de la avenida.
- **Altamira.** En el [paseo desde el Museo](https://almeria3d.es/?real&offline&plan=PaseoAltamira) puedes [desayunar en Los Pacos](https://almeria3d.es/?real&offline&plan=CafePacos). Busca en Ronda el pasaje bajo el luminoso, siéntate junto a las palmeras y sigue el cartel de Gregorio Marañón para salir por la farmacia.
- **Mercado de Los Ángeles.** Baja de la línea 18 en Rambla · Humilladero o empieza el [paseo de la parada al mercado](https://almeria3d.es/?real&offline&plan=PaseoAngeles). Sigue los árboles hasta Llano Amarillo, entra por la puerta izquierda y busca la [balanza de la frutería](https://almeria3d.es/?real&offline&plan=BalanzaAngeles) al fondo. Tras los tres pedidos, pulsa **Al bus** para volver a la parada.
- **El Tagarete.** Empieza [junto al taller de Ferrocarril](https://almeria3d.es/?real&offline&plan=PaseoTagarete), entra en la [plazoleta de los bancos](https://almeria3d.es/?real&offline&plan=Tagarete) y busca el portal 13 junto a los coches aparcados en batería. Al otro lado de Lima verás los dos barriles de la [Bodega Ank Vicente](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=BodegaVicente).
- **Oliveros.** Sal [del banco de lectura de la Villaespesa](https://almeria3d.es/?real&offline&plan=PaseoOliveros), cruza hacia la visera de Nuevos Ministerios y sigue hasta el [café del Lubrín](https://almeria3d.es/?real&offline&plan=CafeLubrin). Desde Santa Teresa continúa hasta la fuente. El sendero de la izquierda lleva a los columpios.
- **San Luis.** Desde las mesas de damas, sigue [el paseo de las dos plazas](https://almeria3d.es/?real&offline&plan=PaseoMirlo). Busca la ropa tendida junto a la balaustrada blanca y baja hasta el toldo de la esquina de Mirlo. Entre las capotas de la Libertad, sube al quiosco para [tocar el metalófono](https://almeria3d.es/?real&offline&plan=Metalofono).
- **El Puche.** Tras [el partido de la pista](https://almeria3d.es/?real&offline&plan=PartidoPuche), regresa a los murales de Ítaca y sigue [las galerías](https://almeria3d.es/?real&offline&plan=PaseoGalerias). Sube los 36 peldaños de [Malagueñas](https://almeria3d.es/?real&offline&barrio=El%20Puche&vista=GaleriaPuche) o descansa frente a los naranjos en [el patio de los Tangos](https://almeria3d.es/?real&offline&barrio=El%20Puche&vista=PatioTangos).
- **Nueva Andalucía.** Cruza los [jardines de Cubillas](https://almeria3d.es/?real&offline&plan=PaseoCubillas) entre los balcones en esquina. Sal por Vicente Aleixandre para [desayunar en el Roypa](https://almeria3d.es/?real&offline&plan=ChurrosRoypa). En [la barra](https://almeria3d.es/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=Roypa) quedan las fichas que se usaban para contar docenas de churros.
- **Calle Granada.** [Sube desde Purchena](https://almeria3d.es/?real&offline&plan=PaseoGranada) hasta ver la cruz verde de la farmacia y el rótulo amarillo del Bonillo. [Entra en el bar](https://almeria3d.es/?real&offline&plan=sala-1013) y acércate al hueco entre los taburetes. Puedes [pedir bravas](https://almeria3d.es/?real&offline&plan=Bravas), añadir una ración de las turbo y retirar los platos con el mismo botón de interacción.
- **Atardecer en El Zapillo.** Desde [Costa del Sol](https://almeria3d.es/?real&offline&plan=PaseoCostaSol), sal por el patio Miguel Naveros y gira a la derecha. Bajo el toldo amarillo de Martínez puedes [tomar un zumo de naranja](https://almeria3d.es/?real&offline&plan=ZumoMartinez). A la altura del Tahití cruza el carril bici y vuelve por la franja de losas en zigzag. La segunda pasarela te lleva [hasta la arena](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=ArenaZapillo).
- **De las dársenas a la plaza de Barcelona.** Sal por el vestíbulo de la [Intermodal](https://almeria3d.es/?real&offline&plan=PaseoPreventorio) y busca el cartel de las tres velas. Rodea el museo por el jardín y sube por la rampa hasta la [puerta del Preventorio](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=PuertaArte). Dentro puedes [hacer girar las velas](https://almeria3d.es/?real&offline&plan=TresVientos). Vuelve a interactuar junto a la peana para frenarlas. Fuera, sigue los bancos de la plaza Carlos Cano hasta la acera de Ronda.
- **La Plaza Vieja desde arriba.** Sigue [los soportales](https://almeria3d.es/?real&offline&plan=PaseoSoportales) hasta el rótulo del CIP. Entra y pasa entre la escalera y el mostrador. Antes de la maqueta, a mano derecha, pulsa la tecla de interacción para subir. En el [mirador](https://almeria3d.es/?real&offline&plan=MiradorCIP) dobla a la derecha y prueba los prismáticos. Cambia de vista para acercar la muralla a 2×, 4× y 8×. El ascensor te lleva de vuelta a recepción.
- **Té antes de subir a la Alcazaba.** Entra en el [patio de Baraka](https://almeria3d.es/?real&offline&plan=sala-1016), rodea la fuente y busca la hierbabuena en la barra. Para [servirte el té](https://almeria3d.es/?real&offline&plan=TeMoruno), pulsa una vez para abrir el grifo y otra para cerrarlo. Intenta dejar el nivel entre las dos líneas doradas. Al salir puedes [subir a la fuente de la Culebra](https://almeria3d.es/?real&offline&plan=PaseoAlmanzor).
- **A través del antiguo colegio.** Desde las [barracas de Pavía](https://almeria3d.es/?real&offline&plan=PaseoSocorro), sigue la calle Ancla y busca la casa rosa de las macetas. Cruza al número 23 del Socorro y sigue las lámparas del pasillo. El [banco del patio](https://almeria3d.es/?real&offline&barrio=La%20Chanca&vista=PatioSocorro) mira hacia las puertas rojas.
- **La peonza de las 500 Viviendas.** Recorre [los patios de Darrícal](https://almeria3d.es/?real&offline&plan=PaseoInfancia) hasta el banco de las palmeras. En la [plaza de la Infancia](https://almeria3d.es/?real&offline&plan=Peonza), pulsa la interacción para lanzar el trompo. Vuelve a pulsar al pasar del azul al dorado, antes de llegar al rojo. Puedes repetir o seguir andando.
- **Del vagón al Cable Inglés.** En el [parque de la Estación](https://almeria3d.es/?real&offline&plan=PaseoCisterna), rodea la cisterna, prueba los columpios y busca la [rayuela amarilla](https://almeria3d.es/?real&offline&plan=RayuelaEstacion). En el teclado usa **Espacio** para saltar a la pata coja y **G** para saltar con los dos pies. Al llegar a la puerta del Cable puedes seguir hasta la cancela y subir a las vías.
- **Avenida de Vilches.** [Sube desde la calle Granada](https://almeria3d.es/?real&offline&plan=PaseoVilches) por las tiendas de Quintana y vuelve al paseo central. Desde el banco se ve la plaza de toros. Busca los cuatro arcos de la huevería antes de cruzar hacia las casas bajas o la terraza de Jijona.
- **Regiones Devastadas.** [Sal del patio del mercado](https://almeria3d.es/?real&offline&plan=PaseoRegiones) por el arco central. Las dos casas rojas de Baja de la Iglesia quedan frente al banco de la plaza del Padre Burló. Puedes cruzar al atrio de San Isidro y volver al paseo. Gira junto a la farmacia de Santiago para llegar al Parque Infantil de Tráfico.
- **Día de partido.** [Sal de la parada 385](https://almeria3d.es/?real&offline&plan=PaseoEstadio) hacia las banderas de Fondo Norte. Puedes [tomar un zumo en la terraza](https://almeria3d.es/?real&offline&plan=ZumoNorte) y seguir hasta Fondo Sur. Entre las puertas 7 y 8 hay un túnel por el que se ve el campo.
- **Del estadio a los columpios.** [Cruza Acebo](https://almeria3d.es/?real&offline&plan=PaseoGoleta) desde Fondo Sur y gira por Galán de Noche. En el parque de La Goleta el camino de la izquierda lleva al columpio. Si sigues recto verás la ballena y la cúpula.
- **Consultas de Torrecárdenas.** [Sal de la parada del hospital](https://almeria3d.es/?real&offline&plan=PaseoConsultas) y sigue los letreros de consultas bajo las marquesinas. El banco está a un lado de la entrada de cristal. Para volver, marca **Taxis de Torrecárdenas** y elige destino junto al primer coche de la fila.
- **¿Mitad y mitad?** [Entra en Pizza López](https://almeria3d.es/?real&offline&plan=sala-1017) y acércate al [mostrador](https://almeria3d.es/?real&offline&plan=PizzaMitades). Elige huerta a la izquierda o pepperoni a la derecha con el botón de interacción. Cambia de lado para combinar los sabores o repite para pedir una entera. Espera a que llegue la caja y pulsa de nuevo para recogerla.
- **Las dos puertas de Argentinita.** [Sal de Adolfo Marsillach](https://almeria3d.es/?real&offline&plan=PaseoArgentinita) y camina hasta Concha Mar. Cruza hacia el parque y pasa junto a la zona de cine para tomar un café en La Marquesina. Para volver por la puerta más cercana, marca **Pizza López**.
- **De las velas al mar.** En la [parada 144 de la Universidad](https://almeria3d.es/?real&offline&plan=PaseoRiberaUAL) busca las lonas blancas. Camina hasta los naranjos del Edificio Central y [toma café bajo el soportal](https://almeria3d.es/?real&offline&barrio=Universidad&vista=CafeNaranjos). Luego cruza por el paso del Camino de Ribera y sigue el murete hasta el banco junto al mar.
- **Un café en su punto.** Entra en [La Cúpula](https://almeria3d.es/?real&offline&plan=sala-1018), a la altura del 41. A la derecha de las milhojas está [la cafetera](https://almeria3d.es/?real&offline&plan=CafeAguja). Pulsa para servir y vuelve a pulsar con la aguja en verde. Para salir del primer plano, aléjate de la barra.
- **Las dos aceras de Granada.** [Sube desde el Hotel Sevilla](https://almeria3d.es/?real&offline&plan=PaseoCruz) por la acera del estudio de fotografía. Busca los cuatro balcones del número 41. Para cambiar de acera vuelve al paso junto al estudio y sigue por los pares hacia el Bonillo.
- **La Merced.** [Sal del parque de tráfico](https://almeria3d.es/?real&offline&plan=PaseoMerced) en dirección a los dos patios de Antonio Gaudí. Busca «INEM» en el mapa para llegar a la puerta de la oficina de empleo. Dobla la esquina y sigue la franja clara entre las dos barandillas.
- **Calistenia en las Almadrabillas.** [Baja desde la parada](https://almeria3d.es/?real&offline&plan=PaseoBarras) al paseo Carmen de Burgos. Entra por el lado del mar y pulsa la tecla de interacción para [hacer dominadas](https://almeria3d.es/?real&offline&plan=BarrasMar). Mantén el mando hacia delante para subir el ritmo.
- **Junto al Celia Viñas.** Busca la [Casa Sindical](https://almeria3d.es/?real&offline&barrio=Centro&vista=CasaSindical) en Javier Sanz. Desde la [escalinata del 14](https://almeria3d.es/?real&offline&barrio=Centro&vista=EscalinataSindical), marca el «IES Celia Viñas» para llegar por la misma acera.
- **Coche del Parque Infantil de Tráfico.** [Sal con el kart](https://almeria3d.es/?real&offline&plan=KartTrafico) o busca el letrero Coche desde la calle de la Merced. Acelera y mantén el freno en cada stop hasta que el indicador llegue al final. Para tomar un ramal, gira tú. Con la guía desactivada, puedes reiniciar la vuelta con U, el botón de guía en pantalla o la derecha de la cruceta. F, A del mando o Bajar devuelven el kart a la plaza.
- **La Abadía.** En la rotonda de Manuel Azaña, entra por el hueco entre los toldos y gira hacia las vidrieras azules. Hay [una mesa libre en la terraza](https://almeria3d.es/?real&offline&plan=CafeAbadia). Para volver por la calle Instinción, sigue las letras doradas del pub hasta la esquina.
- **Gregorio Marañón.** El [paseo desde la parada 32](https://almeria3d.es/?real&offline&plan=PaseoMaranon) pasa por la farmacia, el escaparate de cocinas y la cancela del 35. Cruza junto a La Bellota y el Buey y vuelve hacia el centro comercial por la acera del 42.
- **Una boda en San Isidro Labrador.** Desde el [campanario](https://almeria3d.es/?real&offline&barrio=Regiones%20Devastadas&vista=TorreBurlo), vuelve la vista a la [puerta de la iglesia](https://almeria3d.es/?real&offline&barrio=Regiones%20Devastadas&vista=BodaBurlo) para ver cómo salen los novios entre puñados de arroz. Puedes cruzar el atrio y sentarte en el banco de la plaza del Padre Burló.
- **Plaza 3 de Abril.** Sigue el [camino de las antiguas dársenas](https://almeria3d.es/?real&offline&plan=PaseoAbril) desde la avenida de la Estación. Al llegar a la pizarra, sube a la terraza para [desayunar churros](https://almeria3d.es/?real&offline&plan=ChurrosAbril). Puedes salir por el paseo de árboles hacia Hermanos Pinzón.
- **La esquina de Altamira.** En el [paseo hacia el 35](https://almeria3d.es/?real&offline&plan=PaseoMeson), busca las letras de El Mesón pintadas en la pared blanca. A la vuelta de la esquina puedes [tomar café en El Brasero de Juan](https://almeria3d.es/?real&offline&plan=CafeBrasero). El siguiente escaparate es el de Medrano.
- **La frutería Naranjito.** [Cruza Altamira desde el Mesón](https://almeria3d.es/?real&offline&plan=PaseoNaranjito) y busca el toldo de la esquina de Canga Argüelles. Prepara los [tres pedidos de fruta](https://almeria3d.es/?real&offline&plan=BalanzaAltamira) en la balanza. Cuando acabes, «Al Mesón» te guía de vuelta.
- **San Ildefonso.** Desde [Vilches](https://almeria3d.es/?real&offline&plan=PaseoIldefonso) sigue las Mercedes hasta el portón de la Macarena. Rodea la celosía y cruza al otro lado de [Enrique Granados](https://almeria3d.es/?real&offline&barrio=Plaza%20de%20Toros&vista=TorreIldefonso) para ver la campana. Desde Acosta se puede regresar a las casas bajas.
- **Alcazaba.** Entra al [tercer recinto](https://almeria3d.es/?real&offline&plan=PaseoCastillo) por la puerta entre las torres. Pasa el brocal hasta la galería de la Pólvora. Al volver, busca la reja del silo y sube por la escalera de la Noria para ver el patio desde arriba.
- **San Antón.** Desde la [placeta de La Hoya](https://almeria3d.es/?real&offline&plan=PaseoSanAnton), cruza hacia el arco con la cruz. Sigue el pasillo de geranios hasta la puerta de madera. A la vuelta puedes mirar hacia arriba para ver la reja en forma de abanico.
- **Patio de los Naranjos.** [Sal de la ermita](https://almeria3d.es/?real&offline&plan=PaseoMisericordia) y baja por San Juan. En [General Luque](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=PortalDefensa), bajo el balcón de Defensa, entra y acércate a la palmera. Puedes dar la vuelta al [patio](https://almeria3d.es/?real&offline&plan=sala-1019) bajo los arcos. El cartel azul sobre la puerta marca la salida a la calle.
- **Plaza de las Flores.** Frente al Torreluz, [siéntate en el banco de Lennon](https://almeria3d.es/?real&offline&plan=BancoLennon). Al levantarte, puedes seguir hacia Azara por el hueco entre las macetas y la marquesina.
- **Dos iglesias en el Centro.** Desde la [plaza de San Pedro](https://almeria3d.es/?real&offline&plan=PaseoEsclavas), cruza Ricardos y ve hacia Gabriel Callejón. Pasada la esquina de Padre Luque, busca las dos ventanas juntas sobre la [puerta de las Esclavas](https://almeria3d.es/?real&offline&barrio=Centro&vista=Esclavas).
- **Dos bares del Zapillo.** Prueba un [chérigan en Bar Barro](https://almeria3d.es/?real&offline&plan=CheriganBarro) y [camina por Estadio y Bilbao](https://almeria3d.es/?real&offline&plan=PaseoBares) hasta el 95. Sube los dos peldaños del [Café Bar Angelo](https://almeria3d.es/?real&offline&plan=CafeAngelo) para sentarte a la sombra.
- **El 18 de Julio.** [Sal de Santa Rita](https://almeria3d.es/?real&offline&plan=PaseoJulio) por Alcalde Muñoz. Fíjate en el escudo de la [comisaría](https://almeria3d.es/?real&offline&barrio=Centro&vista=PoliciaJulio), sigue por la Rambla y [toma un café en el quiosco](https://almeria3d.es/?real&offline&plan=CafeJulio) junto a Santos Zárate.
- **Una noche en la plaza de los Burros.** [Sal de Trajano](https://almeria3d.es/?real&offline&plan=PaseoClasica) junto a la heladería. Deja el quiosco atrás, pasa entre las mesas y gira por las estrellas de cine. [La Clásica](https://almeria3d.es/?real&offline&barrio=Centro&vista=LaClasica) queda entre los dos toldos de Poeta Villaespesa, frente al Cervantes.
- **Inglés en Villablanca.** [Ve desde el parque de las Tormentas hasta Marbe](https://almeria3d.es/?real&offline&plan=PaseoMarbe) o [busca el 92 de Costa de la Luz](https://almeria3d.es/?real&offline&barrio=La%20Loma&vista=Marbe). Entra en la [recepción](https://almeria3d.es/?real&offline&plan=sala-1021), pasa a la izquierda del mural de Londres y cruza al [aula](https://almeria3d.es/?real&offline&plan=AulaMarbe). ¿Qué hora marca el reloj? El portal del 94 queda aparte.
- **Discos Fanzine.** [Baja del autobús en Artés de Arcos](https://almeria3d.es/?real&offline&plan=PaseoArtes). Pasa bajo los arcos del Vicario y, después de cruzar Isla de Mallorca, busca los vinilos en [el escaparate de Fanzine](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Fanzine). Vuelve por la otra acera.
- **Un chicle en el Iceberg.** [Baja hacia la carretera de Ronda](https://almeria3d.es/?real&offline&plan=PaseoArtesRonda) por Don Paco y JAMA. Al volver, busca la [máquina amarilla del Iceberg](https://almeria3d.es/?real&offline&plan=ChiclesArtes) y gira la manivela hasta que salga tu sabor favorito.
- **Dos Indalpizza.** En [Los Molinos](https://almeria3d.es/?real&offline&plan=PaseoIndalpizza), pasa de la ventanilla de recogida al portal de la calle Olivo. En [La Cañada](https://almeria3d.es/?real&offline&plan=PaseoIndalpizzaCanada), busca la puerta de colores junto al rótulo del comedor. Escribe el barrio en el buscador para elegir un local.
- **Prensa y tebeos.** Vuelve al [Plaza](https://almeria3d.es/?real&offline&barrio=Centro&vista=QuioscoPlaza) y al [puesto de Toñi](https://almeria3d.es/?real&offline&barrio=Centro&vista=QuioscoToni) cuando vendían prensa. [Abre un sobre](https://almeria3d.es/?real&offline&plan=CromosPlaza) en el Plaza. Fíjate en los cromos del álbum y pulsa **F**, **A** o el botón de interacción cuando el marco señale el que falta. En Javier Sanz, recorre la acera del instituto [del Águila a Fernández](https://almeria3d.es/?real&offline&plan=PaseoPrensa).
- **Un kebab en Rachid.** Ve a la barra de [El Zapillo](https://almeria3d.es/?real&offline&plan=KebabRachid) o de la [Vega de Acá](https://almeria3d.es/?real&offline&plan=KebabVega). Muévete a la izquierda para pedir pollo o a la derecha para pedir ternera. Pulsa la acción. Elige yogur a la izquierda o picante a la derecha y vuelve a pulsar. Cuando suene el timbre, recoge la bandeja. Si quieres llegar a pie, sal de la [plaza del Zapillo](https://almeria3d.es/?real&offline&plan=PaseoRachid) o de [Árbol de la Seda](https://almeria3d.es/?real&offline&plan=PaseoRachidVega).
- **Dos pintadas de homenaje.** Busca [Eloy=campeón en el Paseo](https://almeria3d.es/?real&offline&barrio=Centro&vista=Eloy) y [da la vuelta por Castelar](https://almeria3d.es/?real&offline&plan=PaseoPintadas) para encontrar la E al revés de [Ǝli Preciosa](https://almeria3d.es/?real&offline&barrio=Centro&vista=Eli). El juego las sitúa en dos tramos libres de la misma valla. Se desconoce la pared original.
- **A la playa por La Guinda.** Desde el [buzón de la plaza del Zapillo](https://almeria3d.es/?real&offline&plan=PaseoIsla) busca las tejas verdes del 157 y mira las [medias lunas del escaparate](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=EscaparateGuinda). Cruza la avenida del Cabo de Gata y baja por Isla Cristina hasta la pasarela de Playmar.
- **Por los impares de Rueda López.** [Sal del Indalo del Celia Viñas](https://almeria3d.es/?real&offline&plan=PaseoRueda), rodea el quiosco Fernández y cruza Javier Sanz. Busca las pizarras del [Mini Bar](https://almeria3d.es/?real&offline&barrio=Centro&vista=MiniBar), las lámparas de Edison y los carritos de Andarín antes de llegar a Reyes Católicos.
- **Una compra en la plaza.** Desde [la Rambla](https://almeria3d.es/?real&offline&plan=PaseoOrbera) entra al Mercado por García Alix. Sal por Juan Leal y [baja a las pescaderías](https://almeria3d.es/?real&offline&plan=sala-1024). Acércate a una balanza y pulsa **F** o el botón de interacción. Busca sobre los puestos los dos números que te van indicando. Si empiezas con [gamba roja en el 34](https://almeria3d.es/?real&offline&plan=CompraPlaza), el pulpo está al otro lado de la isla de la derecha y las sardinas al fondo.
- **Los portales de Ferrocarril.** Desde [el 65 junto a Travesuras](https://almeria3d.es/?real&offline&plan=PaseoResidencial), sigue la acera hasta el rótulo de El Árbol. Pasado Moratín puedes seguir al taller o cruzar frente a la plaza del Tagarete y volver por las [escaleras del 54](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Ferrocarril54).
- **Entre las dos paradas de Sanidad.** [Sal de la 31](https://almeria3d.es/?real&offline&plan=PaseoSanidad), busca las banderas del 101 y cruza en el paso frente al [Freinet](https://almeria3d.es/?real&offline&barrio=Altamira&vista=Freinet). En la cancela, gira hacia la palmera para ver las columnas rojas. Al volver a la acera, a un lado queda la parada 9 y al otro el Museo.
- **Una vuelta al Azcona.** [Sal de Padre Méndez](https://almeria3d.es/?real&offline&plan=PaseoAzcona) por la acera del instituto y rodea sus dos patios. Busca la tapia roja y la parada 55. Desde la cruz verde de la farmacia, sigue hasta el banco de la esquina y baja por Santiago. La [terraza del Roypa](https://almeria3d.es/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=ChurrosRoypa) queda a unos pasos del asador.
- **A la sombra en San Luis.** [Sal de Mirlo](https://almeria3d.es/?real&offline&plan=PaseoAlondra), busca el 12 de Alondra y gira por el pasaje. Al llegar a Profesor Mulián verás dos letreros azules. Cruza hacia la ortopedia y descansa en el [banco del jardín](https://almeria3d.es/?real&offline&barrio=San%20Luis&vista=BancoMulian) antes de seguir hasta San Luis Gonzaga.
- **Tres canicas al gua.** En el [jardín de Profesor Mulián](https://almeria3d.es/?real&offline&plan=Canicas), pulsa **F**, **A** en el mando o el botón táctil para jugar. Fija la dirección cuando la línea apunte al hoyo y lanza cuando el aro amarillo coincida con él. Cada canica sale de un sitio distinto. Si la primera pasa de largo, prueba con menos fuerza.
- **Al otro lado de La Merced.** [Sal del 21](https://almeria3d.es/?real&offline&plan=PaseoPeru), mira hacia arriba para ver cómo se meten los balcones en el patio y busca los dos letreros de los talleres. Sigue por la misma acera hasta el toldo de Patri II. En la Carrera del Perú, cruza al lado de El 04 y sigue hasta Montesinos. También puedes volver al [antiguo INEM](https://almeria3d.es/?real&offline&barrio=Regiones%20Devastadas&vista=OficinaMerced).
- **Una vuelta al Cervantes.** [Sal del Círculo Mercantil](https://almeria3d.es/?real&offline&plan=PaseoCazard) y busca el cartel de cine al otro lado del teatro. Si te desvías a mitad del recorrido por la [fuente de los Burros](https://almeria3d.es/?real&offline&barrio=Centro&vista=FuenteBurros), verás la fachada del 30 de Conde Ofalia al fondo.
- **Una lámina para llevarte de Almería.** [Acércate al tórculo del claustro](https://almeria3d.es/?real&offline&plan=Torculo). Pulsa **F**, **A** en el mando o el botón táctil para empezar. Vuelve a pulsar al ver el dibujo que quieres y cuando te guste el color del sol. La lámina se queda a la vista para hacer una captura con **K**. Pulsa otra vez para repetir o sal andando.
- **¿Dónde hay tres dados en Altamira?** [Busca el escaparate de Hermanos Pinzón](https://almeria3d.es/?real&offline&plan=PaseoPinzon) en el plano real. Da la vuelta a la esquina, cruza entre las clínicas y sigue los pilares de ladrillo hasta la avenida de la Estación. Para volver por la plaza puedes hacer una parada en [La Churrería](https://almeria3d.es/?real&offline&plan=ChurrosAbril).
- **Dos aceras de Altamira.** [Baja desde el Alazán](https://almeria3d.es/?real&offline&plan=PaseoCanga) por la acera de los impares, cruza junto a la agencia de viajes y busca el doble rótulo del Café Preston en la subida. Puedes seguir hasta el [Mesón](https://almeria3d.es/?real&offline&plan=PaseoMeson) o cruzar al [puesto de fruta](https://almeria3d.es/?real&offline&plan=BalanzaAltamira).
- **¿Te acuerdas de La Flor de Valencia?** [Sube la calle Granada por los impares](https://almeria3d.es/?real&offline&plan=PaseoGranada59) en el plano real. Busca el rótulo de Modesto sobre la puerta doble del 59. Al llegar al toldo azul, cambia de acera y baja hasta [los escaparates de Aranda](https://almeria3d.es/?real&offline&barrio=Centro&vista=Aranda).
- **¿Había que pedalear para encender el faro?** [Levanta la persiana del 59 de la calle Granada](https://almeria3d.es/?real&offline&plan=Ciclos59) en el plano real. Usa **F**, **A** del mando o el botón de acción táctil para mover los pedales. Mientras gira la rueda puedes tocar el timbre. Al andar vuelves a la calle.
- **¿Qué guarda el anticuario?** [Sube por la calle Granada](https://almeria3d.es/?real&offline&plan=PaseoPalma) en el plano real. Busca una gramola, un reloj y unos libros en el escaparate rojo. Al volver por la otra acera, fíjate en la moto de Salvauto y las rejas del número 72.
- **¿Ves los tres mástiles?** [Rodea el Club de Mar](https://almeria3d.es/?real&offline&plan=PaseoDique) desde el varadero en el plano real. Sigue los pantalanes hasta [los prismáticos del dique](https://almeria3d.es/?real&offline&plan=Las%20Almadrabillas-visor). Prueba los aumentos, localiza el rótulo blanco y, si te apetece, sigue hasta [la caña de pescar](https://almeria3d.es/?real&offline&plan=PescaClub).
- **Un banco para mirar al mar.** Desde [las pistas del Club de Mar](https://almeria3d.es/?real&offline&plan=PaseoPiscinaClub) sigue el pasillo de pádel, gira al llegar al gimnasio y rodea la piscina de seis calles. Al otro lado está el [banco del paseo](https://almeria3d.es/?real&offline&barrio=Las%20Almadrabillas&vista=BancoClub). Pulsa **F**, **A** o el botón de acción táctil para sentarte y vuelve a pulsar para levantarte.
- **¿Dónde se juntan tres casas bajas?** [Entra en Emilio Berruezo por Vilches](https://almeria3d.es/?real&offline&plan=PaseoBerruezo) en el plano real. Pasa el cruce de Calvario y busca la casa roja. Vuelve por la otra acera para ver las rejas y el taller de Arqueros.
- **Cuenta las macetas del balcón.** [Sal de Silencio hacia Acosta](https://almeria3d.es/?real&offline&plan=PaseoSilencio) en el plano real. Primero verás el balcón rojo. Sigue hasta los geranios y cruza junto a la casa ocre para buscar las azoteas frente al portón de la Macarena.
- **Dos discos en Trajano.** [Sal de la plaza de los Burros](https://almeria3d.es/?real&offline&plan=PaseoTrajano). Busca el recuerdo del Jarapa junto a las lavadoras del cuatro y el de Dial 3 en la acera de enfrente. Sigue por los arcos y la persiana de La Charka hasta la calle Real.
- **La casa de los balcones y el New Siena.** [Recorre Pedro Jover](https://almeria3d.es/?real&offline&plan=PaseoJover). Empieza en la farmacia de la calle de la Reina. Sigue por la acera de los impares, mira hacia la esquina del New Siena y cruza al pasar San Juan para entrar en el patio de los Naranjos.
- **Cuarenta escalones en La Almedina.** [Sal de San Juan](https://almeria3d.es/?real&offline&plan=PaseoChantre) hacia la plaza de San Antón. Cruza por el paso junto a la esquina de Chantre. Entre el portón del 48 y el mirador rojo busca la casa mostaza de las rejas blancas. Gira a la izquierda en Clarín y sube hasta el último descansillo.
- **La Rambla a la altura de La Salle.** [Sal del quiosco Carmen Palenzuela](https://almeria3d.es/?real&offline&plan=PaseoPoliclinica) y gira hacia el mar. Pasa entre la terraza de Vintage y las tiendas. Antes de llegar a la avenida de la Estación, busca el [cartel de Obesidad Almería](https://almeria3d.es/?real&offline&barrio=Altamira&vista=Obesidad) junto a la puerta del 50.
- **Una media en la placeta.** [Sal de La Gitanilla](https://almeria3d.es/?real&offline&plan=PaseoPlaceta) hacia Sandra y sigue hasta la frutería. Gira a la derecha y elige una de las dos sillas de la primera sombrilla para [desayunar en la terraza](https://almeria3d.es/?real&offline&plan=TostadaSandra). Sigue junto a la pérgola hasta el banco del balón y da la vuelta al barco de los juegos.
- **Una vuelta por las Cuatro Calles.** [Sube por Eduardo Pérez](https://almeria3d.es/?real&offline&plan=PaseoCuatroCalles) hasta las luces de Mamá Ya Lo Sabe. Cruza y mira hacia el [Vértice](https://almeria3d.es/?real&offline&barrio=Centro&vista=Vertice). La estrella sobre la puerta roja se ve desde la otra acera. Al volver hacia Real encontrarás el vinilo de Sonido Giratorio en La Parada.
- **Subir al Mayorazgo.** [Sigue desde el Vértice](https://almeria3d.es/?real&offline&plan=PaseoPaloSanto) hasta El Oráculo, cruza para ver el balcón de piedra del 14 y busca los dos vinilos de [Palo Santo Club](https://almeria3d.es/?real&offline&barrio=Centro&vista=PaloSanto). Con el coche se puede entrar en el [solar de La Independencia](https://almeria3d.es/?real&offline&barrio=Centro&vista=GarajeEduardo) y aparcar al fondo.
- **Una noche en Palo Santo.** [Entra en la discoteca](https://almeria3d.es/?real&offline&plan=sala-1025) de Eduardo Pérez, 20. Pulsa el botón de interacción en la [pista](https://almeria3d.es/?real&offline&plan=PistaPaloSanto) para bailar o parar. También puedes salir andando. Pasa por el lateral hasta la [cabina](https://almeria3d.es/?real&offline&plan=CabinaPaloSanto) y pulsa varias veces para jugar con la percusión, el bajo y los acordes. Con el sonido activado se oye cada cambio.
- **Vhada y Porrón.** [Cruza Real desde Eva](https://almeria3d.es/?real&offline&plan=PaseoPubsReal), busca el disco bajo los [soportales de Vhada](https://almeria3d.es/?real&offline&barrio=Centro&vista=Vhada) y sigue hasta el [Porrón](https://almeria3d.es/?real&offline&barrio=Centro&vista=Porron). Desde la plaza Masnou se ven a la vez la diana y el porrón de cristal.
- **Una vuelta por Séneca.** [Sal de Masnou](https://almeria3d.es/?real&offline&plan=PaseoSeneca) hacia la esquina de la [Taberna La Buena](https://almeria3d.es/?real&offline&barrio=Centro&vista=TabernaBuena), donde estuvo La Mala. En la calle de los pubs busca el [Kutre](https://almeria3d.es/?real&offline&barrio=Centro&vista=Kutre) bajo el mirador y el rótulo del [Psychedelic](https://almeria3d.es/?real&offline&barrio=Centro&vista=Psychedelic) en el 7.
- **Una partida en el Psychedelic.** Pasa por la [puerta roja](https://almeria3d.es/?real&offline&barrio=Centro&vista=PuertaRock) y busca las guitarras detrás del futbolín. O [empieza en la mesa](https://almeria3d.es/?real&offline&plan=Futbolin). Tú llevas el azul y atacas hacia arriba. Mueve las barras con **← →** o **A y D** y chuta con **Espacio**. Con mando usa la palanca o la cruceta y **A**. En el móvil mantén una flecha mientras tocas **Chutar**. Gana quien llegue a tres goles.
- **Una mañana en el Lupión.** Sigue la [banderola de la calle Real](https://almeria3d.es/?real&offline&plan=PaseoLupion) hasta la plaza Masnou. Toma la tostada de tomate con [café](https://almeria3d.es/?real&offline&plan=DesayunoLupion) o con [zumo](https://almeria3d.es/?real&offline&plan=ZumoLupion) y busca el [paso bajo los balcones del 15](https://almeria3d.es/?real&offline&barrio=Centro&vista=BajoMasnou).
- **Una tarde en Masnou.** Desde el [final de los veladores](https://almeria3d.es/?real&offline&plan=PaseoPubsMasnou) busca el disco del 5mentario, el [Metal](https://almeria3d.es/?real&offline&barrio=Centro&vista=MetalMasnou) y El Escondite. En la otra acera, los dos soles de Nala señalan el local donde estuvo el [Demodé](https://almeria3d.es/?real&offline&barrio=Centro&vista=Demode).
- **Nueve dardos en El Porrón.** [Entra en Real, 67](https://almeria3d.es/?real&offline&plan=sala-1027) o ve directo a la [diana](https://almeria3d.es/?real&offline&plan=Dardos). Pulsa **Espacio** o **A** del mando una vez para fijar la posición y otra para lanzar a la altura elegida. En móvil toca **Fijar** y **Lanzar**. El triple 20 vale diez puntos más que el centro rojo.
- **El Kiosco Silva.** [Cruza Ricardos desde San Pedro](https://almeria3d.es/?real&offline&plan=PaseoSilva), rodea la [repisa de azulejos](https://almeria3d.es/?real&offline&barrio=Centro&vista=AzulejosSilva) y asómate a [la plaza de Urrutia](https://almeria3d.es/?real&offline&barrio=Centro&vista=Silva). Desde la marquesina puedes seguir a las Esclavas.
- **Las terrazas de Urrutia.** [Sal del Kiosco Silva](https://almeria3d.es/?real&offline&plan=PaseoUrrutia), elige la mesa de [Joseba Añorga](https://almeria3d.es/?real&offline&plan=CafeJoseba) o la del [Late](https://almeria3d.es/?real&offline&plan=CafeLate) y siéntate a tomar café. Puedes volver por el otro lado de la plaza.
- **El atajo de la Unión.** [Sube desde Siloy](https://almeria3d.es/?real&offline&plan=PaseoUnion) por la calle de los miradores. Al pasar junto a las rejas de la [casa roja](https://almeria3d.es/?real&offline&barrio=Centro&vista=RojaUnion) se abre la plaza de Urrutia.
- **De Urrutia a Gabriel Callejón.** [Sigue la Unión](https://almeria3d.es/?real&offline&plan=PaseoCasaPadilla) hasta la [placa del Maestro Padilla](https://almeria3d.es/?real&offline&barrio=Centro&vista=CasaPadilla). Pasa por el 4 y busca [El Molino](https://almeria3d.es/?real&offline&barrio=Centro&vista=MolinoGabriel) y [La Mala](https://almeria3d.es/?real&offline&barrio=Centro&vista=LaMala) en el 10.
- **La Mala Original.** [Entra por Gabriel Callejón](https://almeria3d.es/?real&offline&plan=sala-1028) o [pide la pizarra](https://almeria3d.es/?real&offline&plan=Croquetas). Cuando suene la campanilla, usa la acción de la barra para probar la de rabo de toro, la de cabrales y la de trufa. Prueba a parar entre dos croquetas y a volver desde las mesas.
- **Las dos puertas de Entrefinos.** [Sal de Gabriel Callejón](https://almeria3d.es/?real&offline&plan=PaseoEntrefinos), gira por la Unión y sigue la fachada roja hasta el [8 de Padre Alfonso Torres](https://almeria3d.es/?real&offline&barrio=Centro&vista=Entrefinos). Hay una [mesa para tomar café](https://almeria3d.es/?real&offline&plan=CafeEntrefinos) junto a la segunda sombrilla.
- **Quesos y brasas.** [Pasa por A Dos Ascuas](https://almeria3d.es/?real&offline&plan=PaseoQueseria) y cruza la Unión. Busca la guirnalda del 7 de Padre Alfonso Torres. En [el barril de Yo Sin Ti](https://almeria3d.es/?real&offline&barrio=Centro&vista=BarrilQueseria) hay una tabla con uvas y cuatro quesos.
- **La Bambalina.** [Sigue la valla del antiguo Correos](https://almeria3d.es/?real&offline&plan=PaseoBambalina) por Padre Alfonso Torres. Toma [un café en la terraza del 14](https://almeria3d.es/?real&offline&plan=CafeBambalina) y asómate a Padre Luque para ver [el mirador](https://almeria3d.es/?real&offline&barrio=Centro&vista=BalconDeLuque).
- **El 1 de San Pedro.** [Sal de Padre Luque](https://almeria3d.es/?real&offline&plan=PaseoPiripi) y rodea el [chaflán de Piripi](https://almeria3d.es/?real&offline&barrio=Centro&vista=ChaflanPiripi). Las dos ventanas de marco rojo están donde muchos recuerdan La Chica de Ayer.
- **De Maracas a La Guacha.** [Cruza San Pedro](https://almeria3d.es/?real&offline&plan=PaseoMaracas) desde Piripi. En Padre Luque, pasa la [puerta roja](https://almeria3d.es/?real&offline&barrio=Centro&vista=PuertaGuacha) y [tómate un café](https://almeria3d.es/?real&offline&plan=TerrazaGuacha) en la última mesa.
- **Calle 13.** [Baja entre Piripi y Maracas](https://almeria3d.es/?real&offline&plan=PaseoCalleTrece). Frente a las Esclavas, sigue [las pegatinas](https://almeria3d.es/?real&offline&barrio=Centro&vista=VinilosTrece) hasta la [persiana de González Egea](https://almeria3d.es/?real&offline&barrio=Centro&vista=PortalEgea).
- **Plaza de González Egea.** [Sube a Guarapo](https://almeria3d.es/?real&offline&plan=PaseoGuarapo) desde Calle 13, baja las [escaleras de la plaza](https://almeria3d.es/?real&offline&barrio=Centro&vista=EscaleraEgea) y busca el [rótulo de La Consentida](https://almeria3d.es/?real&offline&barrio=Centro&vista=Consentida). Al bajar hay una [mesa libre para el café](https://almeria3d.es/?real&offline&plan=MesaConsentida).
- **Billar en Calle 13.** [Entra en San Pedro, 6](https://almeria3d.es/?real&offline&plan=sala-1029) o ve al [billar](https://almeria3d.es/?real&offline&plan=Billar). Mete las tres bolas de color con los menos golpes posibles. Toca el paño o gira con las flechas. Pulsa para fijar la dirección y otra vez para tirar. Con **V** puedes mirar desde arriba o en diagonal. Si cae la blanca se suma un golpe.
- **De San Pedro a Trajano.** Pasa por el [balcón blanco del once](https://almeria3d.es/?real&offline&barrio=Centro&vista=OnceSanPedro) y el [pub 4 Calles](https://almeria3d.es/?real&offline&barrio=Centro&vista=PubCuatro) en el [paseo desde González Egea](https://almeria3d.es/?real&offline&plan=PaseoPubCuatro).
- **Calle Guzmán.** [Ve desde San Pedro al Postigo](https://almeria3d.es/?real&offline&plan=PaseoGuzman). El rótulo de neón señala la esquina donde puedes [sentarte en el Cafetín](https://almeria3d.es/?real&offline&plan=CafeGuzman).
- **El callejón de Sócrates.** [Baja desde Guzmán](https://almeria3d.es/?real&offline&plan=PaseoSocrates) y busca [el gato en la ventana](https://almeria3d.es/?real&offline&barrio=Centro&vista=GatoSocrates). Al fondo se ve Trajano.
- **Conde Ofalia.** [Sube por la acera de la heladería](https://almeria3d.es/?real&offline&plan=PaseoOfalia) hasta el [karaoke de Brutus](https://almeria3d.es/?real&offline&barrio=Centro&vista=Brutus) y [El Burro Triste](https://almeria3d.es/?real&offline&barrio=Centro&vista=BurroTriste). Los dos locales comparten número.
- **Karaoke de Brutus.** [Sube al salón](https://almeria3d.es/?real&offline&plan=SalaKaraoke) o [ve al micrófono](https://almeria3d.es/?real&offline&plan=Karaoke). Pulsa **Espacio**, **A** o **Empezar**. Después de la cuenta, marca las 24 sílabas al caer la bola. En el móvil toca **Cantar**. Puedes jugar en silencio.
- **La subida de Real.** [Sal desde Eva](https://almeria3d.es/?real&offline&plan=PaseoRealSiloy), busca las barreras del aparcamiento y sigue hasta [El Bosque Encantado](https://almeria3d.es/?real&offline&barrio=Centro&vista=BosqueReal). Al doblar la esquina de Siloy comienza [el callejón de la Unión](https://almeria3d.es/?real&offline&plan=PaseoUnion).
- **Una noche en el Centro.** [Del Psychedelic a Brutus por la Unión](https://almeria3d.es/?real&offline&plan=PaseoNoche) son 621 m. Puedes [cantar](https://almeria3d.es/?real&offline&plan=Karaoke) antes de salir por la misma puerta para [seguir por Trajano hasta Palo Santo](https://almeria3d.es/?real&offline&plan=PaseoCabina), otros 298 m. Al salir de Brutus, avanza unos metros hacia Trajano y usa **GPS a Palo Santo**. En la discoteca puedes elegir una mezcla en la cabina.
- **Una puerta entre dos calles.** Al terminar [la escalera de Clarín](https://almeria3d.es/?real&offline&plan=PaseoChantre), pulsa **GPS por Cruces Bajas** y sigue [por la cuesta](https://almeria3d.es/?real&offline&plan=PaseoCruces) hasta [la casa que divide la calle en dos](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=EntreCalles). Cruza Santa María y toma la cuesta de la derecha. Mira hacia arriba al pasar por el arco del 24.
- **Las flores de Sereno.** Pulsa **GPS por Sereno**. [Baja desde el pasaje de Santa María](https://almeria3d.es/?real&offline&plan=PaseoSereno), cruza antes del Reducto y sube por el callejón hasta la casa naranja. Desde [la calle del Encuentro](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=FloresEncuentro), mira hacia atrás para ver las terrazas y la buganvilla sobre los rombos.
- **Al Mesón Gitano a pie.** Al terminar Sereno, pulsa **GPS al Mesón Gitano** y [sal desde Encuentro](https://almeria3d.es/?real&offline&plan=PaseoCuevas). Sube por la acera alta de Fernández y los [43 escalones de la explanada](https://almeria3d.es/?real&offline&barrio=La%20Chanca&vista=EscaleraMeson). Sigue el paseo frente a las cuevas hasta los prismáticos. Pulsa la acción para acercar la vista y vuelve a pulsar para soltarla.
- **Al reloj desde Palo Santo.** Al salir de la discoteca sigue la acera hacia Conde Xiquena y pulsa **GPS al reloj de la Catedral**. El [paseo hasta la esfera](https://almeria3d.es/?real&offline&plan=PaseoReloj) está disponible todo el año en el plano real. El 31 de diciembre mira hacia el reloj para tomar las uvas.
- **Plaza de Santa Rita.** [Sal del quiosco](https://almeria3d.es/?real&offline&plan=PaseoSantaRita), cruza Santos Zárate y sigue los toldos verdes de la confitería hasta la plaza. Puedes reconocer las postales de Almería en las revistas del puesto, [tomar un café](https://almeria3d.es/?real&offline&plan=CafeRita) bajo la sombrilla o descansar en el banco a la sombra.
- **Calle Ferrocarril.** El [paseo de 158 m](https://almeria3d.es/?real&offline&plan=PaseoFerrocarril) sale del portón granate de la Casa Hermandad del Encuentro, en el 13. Cruza Andalucía y Jaén por los pasos de peatones. Al llegar al 65 verás, por este orden, [Dulces Travesuras](https://almeria3d.es/?real&offline&buscar=Dulces+Travesuras), el portal, [Pescadería La Mar Chica](https://almeria3d.es/?real&offline&buscar=La+Mar+Chica) y [El Rincón Goloso](https://almeria3d.es/?real&offline&buscar=El+Rinc%C3%B3n+Goloso). Puedes [ampliar las fotos de los locales](docs/galeria.html#portales).
- **Calle Jaén.** A la izquierda de Dulces Travesuras está el [Estanco Ciudad Jardín](https://almeria3d.es/?real&offline&buscar=Estanco+Ja%C3%A9n). Dobla la esquina y sigue el zócalo azul de [El Patrón del Sur](https://almeria3d.es/?real&offline&buscar=El+Patr%C3%B3n+del+Sur). Cruza Lima y Jaén por los pasos de peatones para llegar a los dos rótulos del [Salón de Juego Play](https://almeria3d.es/?real&offline&buscar=Sal%C3%B3n+Play).
- **Casco histórico.** El [paseo desde el claustro de la Catedral](https://almeria3d.es/?real&offline&plan=PaseoGuitarra) da la vuelta al patio y baja por la escalera sur. En el plano aproximado saldrás de la plaza de la Catedral, entre las palmeras. Busca las letras metálicas del [Museo de la Guitarra](https://almeria3d.es/?real&offline&buscar=Museo+de+la+Guitarra). Pulsa **F** en la puerta, junto a los aparcabicis. Dentro, la escalera de la derecha lleva al [taller de la primera planta](https://almeria3d.es/?real&offline&plan=Taller). Cruza al otro lado y sube a la [galería de la segunda planta](https://almeria3d.es/?real&offline&plan=CajaGuitarra) para ver cómo está construida la caja de la guitarra gigante.
- **[Las Puras y José Ángel Valente](https://almeria3d.es/?real&offline&plan=PaseoPuras).** Mira hacia la torre, dobla la esquina y busca el balcón de la Casa del Poeta en el 7. Para pasar al compás en el mapa incluido ve a [Cervantes](https://almeria3d.es/?real&offline&barrio=Casco+histórico&vista=CompasPuras), entre el colegio y la UNED. Entra por la hoja abierta del portón y vuelve por el mismo camino.
- **[Tocar la guitarra](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Tocar).** Acércate al instrumento de la planta baja y pulsa **F**. Prueba las teclas **1 a 6** o desliza el dedo o el ratón sobre las cuerdas. Con **←** y **→** cambias de acorde. Pulsa **Espacio** o **↓** para rasguear, **↑** para invertir el sentido y **R** para hacer un arpegio. Toca el nombre del acorde para apagar las cuerdas y **F** para volver al museo. En el mando, la cruceta cambia de cuerda y acorde, **A** pulsa la cuerda, **X** rasguea, **Y** hace un arpegio y **B** te devuelve al museo.
- **Centro.** Entra en el [Teatro Cervantes](https://almeria3d.es/?real&offline&barrio=Centro&vista=Interior) y sube por la escalera lateral hasta los palcos. La función dura 32 segundos y se repite.
- **Refugios de la Guerra Civil.** En la plaza Manuel Pérez García, sigue el plano grabado sobre el acero hasta la [puerta lateral del pabellón](https://almeria3d.es/?real&offline&barrio=Centro&vista=PabellonRefugios). Mira hacia abajo al pisar el suelo de vidrio. Las flechas de la [galería](https://almeria3d.es/?real&offline&plan=GaleriaRefugios) te llevan a la [despensa](https://almeria3d.es/?real&offline&plan=Despensa), el [quirófano](https://almeria3d.es/?real&offline&plan=Quirofano) y la salida junto al Cervantes.
- **Barrio Alto.** En el mapa incluido puedes salir de [Los Pinares](https://almeria3d.es/?real&offline&plan=PaseoSantaIsabel) en busca de la puerta azul. Dentro de los [Depósitos de Santa Isabel](https://almeria3d.es/?real&offline&plan=sala-1002), baja al vaso vacío y sigue las bóvedas hasta la [barandilla del segundo vaso](https://almeria3d.es/?real&offline&plan=SegundoVaso). La visita del juego recrea el vaciado de 2024.
- **Museo de Almería.** Cruza la [plaza de las palmeras](https://almeria3d.es/?real&offline&barrio=Altamira&vista=PlazaMuseo) desde Hermanos Pinzón y entra bajo la Nube de Siret. En el juego hay tres niveles. La escalera de la derecha sube a [Los Millares](https://almeria3d.es/?real&offline&plan=LosMillares). Cambia al lado izquierdo para llegar a [El Argar](https://almeria3d.es/?real&offline&plan=ElArgar) y sigue alrededor del patio hasta [Roma y Al-Mariyya](https://almeria3d.es/?real&offline&plan=RomaAlmeria). Con **V** puedes mirar las vitrinas en primera persona.
- **Plaza de Barcelona.** Mira el reloj de [la antigua estación de Guillermo Langle](https://almeria3d.es/?real&offline&lugar=27&vista=Langle), pasa bajo la marquesina y sigue los pasos de peatones hasta las galerías. Para continuar en bici, elige [el aparcabicis de la estación](https://almeria3d.es/?real&offline&lugar=27&vista=Bicicleta) y pulsa **F**, **A** o el botón de montar.
- **Ciudad Jardín.** Desde la [terraza del quiosco](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Quiosco), sigue el [paseo de las fuentes](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Plaza) hasta las [pérgolas del parque infantil](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Pergola). Descansa en el [banco de la plaza de España](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Banco) para ver el campanario de San Antonio de Padua y cruza hasta las [gradas del pórtico](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Portico) para escuchar el repique. En el mapa incluido, [camina desde El Lengüetas hasta la avenida de Madrid](https://almeria3d.es/?real&offline&plan=PaseoCiudadJardin). Pasarás junto a los patios de Lérida y por la plaza de Murcia antes de llegar al jardín de Romeo y Julieta.
- **[Parque biosaludable](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Ejercicio).** Esta vista te lleva al esquí de fondo. También puedes probar el caminador, el timón y las ruedas a ambos lados de la fuente grande. Acércate desde el paseo y pulsa **F**, **A** en el mando o el botón de la pesa en pantalla. El movimiento empieza solo. Mantén **W** o **↑**, empuja la palanca izquierda hacia delante o desliza el control táctil hacia arriba para acelerar. Con **V** puedes ver las empuñaduras en primera persona. El contador suma una repetición por ciclo completo. Vuelve a pulsar el botón de interacción para frenar y bajar.
- **[Tomar un café](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Cafe).** Busca una mesa libre en la terraza del quiosco y acércate a una silla por el lado opuesto al poste de la sombrilla. Pulsa **F**, **A** en el mando o el botón de la taza. Para levantarte, vuelve a pulsar o empieza a caminar. Si estás a mitad del sorbo, la protagonista dejará primero la taza en el plato.
- **[Cortijo Fischer](https://almeria3d.es/?real&offline&plan=PaseoFischer).** En el mapa incluido, rodea Villa Cecilia para encontrar la escalera de la galería. Recorre el porche y vuelve al jardín. Para bajar hasta las casas del paseo de la Caridad, sigue el GPS por la escalinata de Armonía y cruza por el paso de peatones.
- **[Rambla de Belén](https://almeria3d.es/?real&offline&plan=PaseoBelen).** En el mapa incluido puedes subir desde el obelisco hasta la plaza de los Niños acompañando al agua. En Paco Aquino sigue los dos pasos de peatones. Al llegar a la fuente triangular, toma el camino de las pérgolas y prueba el [banco junto a los juegos](https://almeria3d.es/?real&offline&barrio=Altamira&vista=BancoBelen).
- **[San Juan de la Almedina](https://almeria3d.es/?real&offline&plan=PaseoSanJuan).** Desde la portada de la iglesia recorre la peatonal General Luque. Al doblar la esquina de piedra, busca los toldos de la [Churrería Ramírez](https://almeria3d.es/?real&offline&buscar=Churrer%C3%ADa+Ram%C3%ADrez), en el número 14. El paseo termina en la entrada a la calle de la Almedina.
- **[Doña Pakyta y Gerona](https://almeria3d.es/?real&offline&plan=PaseoPakyta).** Bajo el porche de la Casa Montoya busca el óculo junto a la puerta. Baja por la rampa del jardín hasta la calle. Desde los pares puedes ver el [mirador de Arapiles](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Arapiles15) en el mapa incluido. El GPS te lleva hasta la Subdelegación.
- **[Plaza Circular](https://almeria3d.es/?real&offline&plan=PaseoCircular).** Rodea la fuente y mira hacia el número 81 del Paseo. Sobre el portón hay una cara de piedra. Más arriba, fíjate en cómo sostiene el mirador cada una de las [dos figuras](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Telamones). Para verlas de frente, a pie, cambia de cámara y mira hacia arriba.
- **[Biblioteca Villaespesa](https://almeria3d.es/?real&offline&plan=PaseoVillaespesa).** Sigue Hermanos Machado desde Diputación o desde el 23 en el plano aproximado. Tras los aparcabicis verás las ventanas de la fachada curva. Cruza la verja y sube por la rampa o los tres escalones hasta la puerta de cristal. Puedes descansar en el [banco de los libros](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=BancoVillaespesa).
- **Oliveros.** En la antigua estación, el [reloj de la vidriera](https://almeria3d.es/?real&offline&lugar=8&vista=Reloj) marca la hora del juego. Rodea el edificio y sigue las columnas de hierro por el [andén cubierto](https://almeria3d.es/?real&offline&lugar=8&vista=Anden). Puedes sentarte entre los carros de equipaje. Para volver hacia la Rambla, busca [Hermanos Machado, 27](https://almeria3d.es/?real&offline&buscar=Hermanos+Machado+27). Baja la rampa de la Diputación y sigue la hilera de árboles de General Moscardó hasta el portón de las Jesuitinas. Enfrente, sigue los arcos del [Liceo](https://almeria3d.es/?real&offline&buscar=Liceo) hasta los bancos de la [plaza Doctor Antonio Villaespesa](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=PlazaVillaespesa). Cruza Artés de Arcos para ver [El Aplauso](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Aplauso) en la plaza del Vicario. Puedes rodear el jardín por los bancos de color cobre y tomar un café en las mesas de madera junto a la palmera. Desde el [4 de José Artés de Arcos](https://almeria3d.es/?real&offline&buscar=Portal+Jos%C3%A9+Art%C3%A9s+de+Arcos+4), sigue las bandas de color salmón hasta la esquina de Maes y dobla hacia [Mercería Lilas](https://almeria3d.es/?real&offline&buscar=Mercer%C3%ADa+Lilas) y Dos-D Fotógrafos en la Carrera de los Picos.
- **Parques de barrio.** Elige «Columpiarse en el parque» en [El Diezmo](https://almeria3d.es/?real&offline&barrio=El%20Diezmo&vista=Columpio), [La Loma](https://almeria3d.es/?real&offline&barrio=La%20Loma&vista=Columpio), [Nueva Andalucía](https://almeria3d.es/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=Columpio), [Piedras Redondas](https://almeria3d.es/?real&offline&barrio=Piedras%20Redondas&vista=Columpio) o [San Miguel](https://almeria3d.es/?real&offline&barrio=San%20Miguel&vista=Columpio). También puedes acercarte por delante a un asiento individual y pulsar **F**, **A** o el botón táctil del columpio. Usa la misma acción para frenar y bajarte. Con movimiento reducido la cámara queda estable durante el balanceo.
- **El Puche.** Desde el [centro vecinal de Ítaca](https://almeria3d.es/?real&offline&barrio=El%20Puche&vista=Itaca), sigue el [paseo de 60 m](https://almeria3d.es/?real&offline&plan=PaseoPuche) entre los murales y la pista. Sube a la grada para [ver el partido de dos contra dos](https://almeria3d.es/?real&offline&plan=PartidoPuche). Pulsa **F** o **A** en el mando para levantarte. Junto a la cancela hay dos columpios.
- **Molino de la Torre.** Rodea el [molino de El Puche](https://almeria3d.es/?real&offline&barrio=El%20Puche) hasta la [acequia de la Roa](https://almeria3d.es/?real&offline&barrio=El%20Puche&vista=Acequia) o entra en la [sala de molienda](https://almeria3d.es/?real&offline&barrio=El%20Puche&vista=Interior). Acércate al volante rojo. Pulsa **F**, **A** en el mando o el botón del volante para cerrar la compuerta. Fíjate en las ruedas bajo las piedras y vuelve a pulsar para abrirla. Al alejarte del volante, la misma acción te devuelve a la calle.
- **La Chanca y Barranco Caballar.** Sube al [Mesón Gitano](https://almeria3d.es/?real&offline&barrio=La%20Chanca&vista=Escalera) o sigue la [escalinata del faro](https://almeria3d.es/?real&offline&barrio=Barranco%20Caballar&vista=Subida). En los dos miradores hay prismáticos. Pulsa **F** detrás del visor, apunta con el ratón, el dedo o el mando y cambia entre **2×, 4× y 8×** con **V** o tocando el indicador. Pulsa **F** para salir.
- **Puerto de Almería.** Sube por la [escalera de la grúa amarilla](https://almeria3d.es/?real&offline&barrio=Puerto%20de%20Almer%C3%ADa&vista=Escalera), rodea la cabina de madera y prueba los [prismáticos de Ribera I](https://almeria3d.es/?real&offline&barrio=Puerto%20de%20Almer%C3%ADa&vista=Prismaticos). También puedes ir directamente a la [pasarela](https://almeria3d.es/?real&offline&barrio=Puerto%20de%20Almer%C3%ADa&vista=Mirador). En el muelle de Pechina sigue la [descarga del granelero](https://almeria3d.es/?real&offline&barrio=Puerto%20de%20Almer%C3%ADa&vista=Carga) o acércate a las [tolvas](https://almeria3d.es/?real&offline&barrio=Puerto%20de%20Almer%C3%ADa&vista=Tolva) y espera a que se abran las cucharas.
- **Del puerto a la playa.** Observa los [pesqueros de Pescadería](https://almeria3d.es/?real&offline&barrio=Pescader%C3%ADa&vista=Flota) y los [ferris desde el Cable Inglés](https://almeria3d.es/?real&offline&lugar=33&vista=Bahia). En [San Miguel](https://almeria3d.es/?real&offline&barrio=San%20Miguel&vista=Terraza) baja desde la terraza al paseo. En el [Zapillo](https://almeria3d.es/?real&offline&lugar=4&vista=Carril), con el tráfico activado, verás pasar bicicletas y patinetes por el carril bici. En [Costacabana](https://almeria3d.es/?real&offline&barrio=Costacabana) las pasarelas de madera llegan hasta la arena.

### Del mercado de El Quemadero al ruedo

En la [plaza de Abastos](https://almeria3d.es/?real&offline&barrio=El%20Quemadero), busca el toldo rojo de **El peso justo**, a la derecha de Verduras. Acércate al mostrador y pulsa **F** o abre [la balanza](https://almeria3d.es/?real&offline&plan=Balanza) desde **M → Qué hacer → Juegos y deporte**.

La pesa de la izquierda marca el pedido. Combina mandarinas de 80 g, peras de 130 g y manzanas de 200 g en el plato de la derecha. Caben seis piezas. Para el primer pedido de 210 g, prueba con una mandarina y una pera. Cuando la aguja quede en el centro, pulsa **Entregar**.

| Acción | Teclado | Mando | Pantalla táctil |
| --- | --- | --- | --- |
| Añadir una pieza | **1**, **2** o **3** | **← →** y **A** | Toca la fruta |
| Quitar la última | **↓** o **Retroceso** | **↓** | **Deshacer** |
| Vaciar el plato | **R** | **X** | **Vaciar** |
| Entregar el pedido | **Espacio** | **A** | **Entregar** |
| Cambiar de vista | **V** | **Y** | Botón de cámara |
| Dejar el puesto | **F** | **B** | **Volver** |

Tras el tercer pedido verás cuántos ajustes has hecho. Elige **Otra tanda** para probar otros pesos o **Al ruedo** (**G** o **↑** en el mando) para salir con el GPS. Puedes dejar la balanza en cualquier momento. La partida guarda la posición a pie y los pedidos vuelven a empezar cuando regresas al puesto.

También puedes iniciar [el paseo por Restoy](https://almeria3d.es/?real&offline&plan=Restoy) desde **Qué hacer → Paseos con GPS**. Sigue las flechas por las aceras y los pasos de peatones hasta la [Puerta de Sombra](https://almeria3d.es/?real&offline&barrio=Plaza%20de%20Toros). Atraviesa el túnel y sal a la arena. Desde el [ruedo](https://almeria3d.es/?real&offline&barrio=Plaza%20de%20Toros&vista=Ruedo), pulsa **F**, **A** en el mando o el botón del GPS para regresar al mercado. El recorrido mide 598 m en el mapa incluido y 418 m en el plano aproximado.

También puedes [atravesar el ruedo de Sol a Sombra](https://almeria3d.es/?real&offline&plan=SolYSombra). La [Puerta Grande](https://almeria3d.es/?real&offline&lugar=11) da a la avenida de Vilches. En el mapa incluido puedes ver la [fachada de los Palcos desde Calvario](https://almeria3d.es/?real&offline&barrio=Plaza+de+Toros&vista=Palcos) y sentarte a [tomar un café en Jijona](https://almeria3d.es/?real&offline&plan=Plaza+de+Toros-CafeJijona).

### Nueva Andalucía y el parque de San Isidro

Desde la [plaza de Nueva Andalucía](https://almeria3d.es/?real&offline&barrio=Nueva%20Andaluc%C3%ADa), junto al centro vecinal y «Vida», pulsa **F** para caminar hasta la fuente de la esfera. En **Qué hacer → Paseos con GPS** también puedes ir del estanque a Padre Méndez, de los juegos al Conservatorio o del quiosco Luis Marín a El Ocho. Para recorrer un paseo al revés, marca el otro extremo en el mapa.

En la [terraza de la calle Santiago](https://almeria3d.es/?real&offline&plan=Churros), prueba **V** en primera persona para ver el café y el plato de churros. Si pulsas **F** a mitad de un sorbo o de un bocado, la protagonista deja primero la taza o el churro sobre la mesa.

#### Por la avenida Padre Méndez

En **Qué hacer → Paseos con GPS** hay dos caminos para descubrir la avenida. Puedes recorrerlos en ambos sentidos.

- [De Montserrat a San Isidro](https://almeria3d.es/?real&offline&plan=PaseoPadreMendez). Empieza junto al reloj de la iglesia. Cruza por el paso de peatones y entra por la cancela del patio del CEPR Padre Méndez. La rampa entre los edificios sube hasta las dos pistas. Por la puerta del fondo se sale al parque. Son 154 m en el mapa incluido y 212 m en el plano aproximado.
- [De los juzgados al Adela Díaz](https://almeria3d.es/?real&offline&plan=PaseoJusticia). Sube la escalinata, rodea el jardín y pasa bajo las [pasarelas de vidrio](https://almeria3d.es/?real&offline&plan=Pasarelas). Vuelve a la acera y sigue hasta la verja azul del colegio. Son 308 m en el mapa incluido y 254 m en el plano aproximado. La visita a los juzgados es exterior.

En la acera de enfrente, el [Colegio Ciudad de Almería](https://almeria3d.es/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=Cooperativa) tiene una rampa de barandilla verde y una escalera de siete peldaños. Si te desvías por la izquierda antes de subir, el pasillo lateral te lleva a [la pista de la Cooperativa](https://almeria3d.es/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=PistaCiudad).

En **Qué hacer → Cultura y miradores** puedes entrar en la [iglesia de Montserrat](https://almeria3d.es/?real&offline&plan=Montserrat). Recorre el pasillo central y pulsa **F** o **A** junto a un banco para sentarte. Hay 78 asientos. Prueba **V** o **Y** y mira hacia arriba para ver la linterna y las vidrieras. Al salir, en la misma acera, encontrarás el [patio de palmeras del Conservatorio](https://almeria3d.es/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=PatioArcas).

Las distancias, las puertas abiertas y los pasos por estos recintos corresponden al juego.

#### Rayuela en el patio

Busca la pizarra junto al gimnasio y pulsa **F** o **A** en la raya de salida. También puedes abrir [Jugar a la rayuela](https://almeria3d.es/?real&offline&plan=Rayuela) en **Qué hacer → Juegos y deporte**.

1. Lanza la piedra cuando la marca pase por el centro de la barra. En la primera ronda cae en el **2**, en la segunda en el **6** y en la tercera en el **9**.
2. Salta a la pata coja en las casillas sueltas. Usa los dos pies en **3 y 4** y en **7 y 8**. La protagonista salta por encima de la casilla de la piedra y gira en el **10**.
3. A la vuelta, recoge la piedra cuando aparezca el aviso. Sigue saltando y vuelve a la raya de salida con los dos pies. Puedes tomarte todo el tiempo que quieras entre saltos.

| Acción | Teclado | Mando | Pantalla |
|---|---|---|---|
| Lanzar o recoger la piedra | Espacio | B | Lanzar o Recoger |
| Saltar a la pata coja | Espacio | B | Un pie |
| Saltar con los dos pies | G | ↑ | Dos pies |
| Cambiar la cámara | V | Y | Cámara |
| Empezar de nuevo | R | X | ↻ |
| Salir al patio | F | A | Salir |

Cada lanzamiento vale entre 20 y 100 puntos. Cada salto suma 10, o 5 si has tenido que repetir el apoyo. Recoger la piedra suma otros 10. El máximo son **750 puntos**. En **Pausa → Cámara estable** la marca se queda en el centro. El juego conserva tu récord. Si cierras el juego durante una partida normal, al volver estarás de pie en la raya de salida.

#### El Ocho

Entra desde la [puerta de la pista](https://almeria3d.es/?real&offline&lugar=48&vista=Ocho) con **F** o empieza [sobre el monopatín](https://almeria3d.es/?real&offline&plan=Monopatin). La guía recorre las rampas en forma de ocho. Intenta completar los cuatro saltos en la misma sesión. El juego conserva tu mejor puntuación.

| Acción | Teclado | Mando | Pantalla |
|---|---|---|---|
| Impulsarte, frenar y girar | W, S, A y D | Gatillos y palanca izquierda | Palanca |
| Ollie o kickflip | Espacio o G | B o ↑ | Saltar o Kickflip |
| Girar la tabla en el salto | A o D al saltar | Palanca a un lado | Palanca a un lado |
| Alternar guía y patinaje libre | U | → | Guiada o Libre |
| Cambiar la cámara | V | Y | Cámara |
| Empezar de nuevo | R | X | ↻ |
| Salir de la pista | F | A | Salir |

#### Ensayo en el Conservatorio

En la [sala de audiciones del Julián Arcas](https://almeria3d.es/?real&offline&lugar=49&vista=Interior), busca la butaca de ensayo o acércate al atril. El cuarteto interpreta «Palmeras de San Isidro», un vals para dos violines, viola y violonchelo.

| Acción | Teclado | Mando | Pantalla |
|---|---|---|---|
| [Escuchar el ensayo](https://almeria3d.es/?real&offline&plan=Ensayo), pausar y continuar | Espacio | A | Pausar o Continuar |
| [Dirigir el cuarteto](https://almeria3d.es/?real&offline&plan=Batuta) y marcar cada pulso | Espacio | A | Empezar y marcar el pulso |
| Cambiar el tempo al dirigir | ↑ y ↓ | ↑ y ↓ | + y − |
| Destacar un instrumento | ← y → | ← y → | Flechas laterales |
| Cambiar la cámara | V | Y | Cámara |
| Repetir | R | X | ↻ |
| Levantarte o dejar la batuta | F | B | Volver |

### De la plaza de la Luz al Auditorio

Al llegar a [El Zapillo](https://almeria3d.es/?real&offline&barrio=El%20Zapillo), pulsa **F** frente a la fuente para marcar el paseo. Con mando pulsa **A** y en pantalla toca la flecha de navegación. Sigue los carteles con una vela hasta el [jardín de la faluca Almariya](https://almeria3d.es/?real&offline&barrio=Nueva%20Almer%C3%ADa). Son 664 m por el parque, la avenida de Cabo de Gata y el paseo marítimo. Puedes repetirlo en sentido contrario. Vuelve [al anochecer](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=Luz) para ver los adoquines encendidos.

| Otros paseos en ambos sentidos | Mapa incluido | Plano aproximado |
| --- | ---: | ---: |
| [Plaza de las Madres de la Plaza de Mayo](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=Madres) y [patio de palmeras](https://almeria3d.es/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Patio) | 279 m | 232 m |
| [Popa de la faluca](https://almeria3d.es/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Popa) y [plaza de Alfredo Kraus](https://almeria3d.es/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Plaza) | 110 m | 84 m |
| [Pasarela de El Palmeral](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=Palmeral) y [proa de la faluca](https://almeria3d.es/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Faluca) al desembarcar | 334 m | 361 m |

El paseo largo mide 598 m en el plano aproximado. En el parque puedes entrar en la [zona de juegos](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=Juegos) y probar los [columpios](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=Columpio). Para volver a los accesos anteriores elige [Arena y paseo marítimo](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=Calle) o [Auditorio Maestro Padilla](https://almeria3d.es/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Calle).

### Del Zapillo a la playa de El Palmeral

Empieza [frente a las Tres Torres](https://almeria3d.es/?real&offline&plan=PaseoZapillo), vuelve desde la arena al paseo de Carmen de Burgos y sigue las flechas hasta la siguiente pasarela. Al fondo encontrarás un toldo junto al mar. Son 309 m en el mapa incluido. En el plano aproximado recorrerás 356 m porque el GPS bordea cuatro bocacalles por el lado del mar. Para parar a mitad de paseo, prueba [el café de Santa Clara](https://almeria3d.es/?real&offline&plan=El+Zapillo-TerrazaSantaClara). En la terraza, pulsa **F**, **A** en el mando o el botón de sentarte.

Desde la silla central, mira a las dos mesas de al lado. Si pasas por la mañana verás a los vecinos tomar café. Vuelve por la tarde y fíjate en cómo se turnan para hablar y asentir.

Desde [la columnata del Maestro Padilla](https://almeria3d.es/?real&offline&plan=PaseoAuditorio) hay 81 m hasta las puertas, 82 m en el plano aproximado. Cruza el patio de palmeras y bordea la plaza de Alfredo Kraus hasta la marquesina. Puedes entrar por cualquiera de las cinco puertas.

### Al otro lado de la bahía

Sigue [la subida a San Telmo](https://almeria3d.es/?real&offline&plan=PaseoSanTelmo) hasta la reja del fortín. Son 216 m en el mapa incluido y 195 m en el plano aproximado. La torre se ve desde fuera. A la vuelta, toma el ramal de la rosa de los vientos para [mirar con los prismáticos](https://almeria3d.es/?real&offline&lugar=17&vista=Prismaticos). Para ver el conjunto, prueba el [vuelo sobre el faro](https://almeria3d.es/?real&offline&lugar=17&vuelo).

### Travesía de la faluca

[![La faluca a vela frente a la costa](docs/capturas/galBahiaPadilla.jpg)](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=Travesia)

Pulsa **F** en la pasarela de El Palmeral, ante el mostrador o junto al cartel del timón. Al otro extremo, busca el cartel a la altura de la proa. También puedes salir directamente desde [El Palmeral](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=Travesia) o desde [el Auditorio](https://almeria3d.es/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Travesia). La faluca sigue expuesta en el jardín. La travesía es una recreación para el juego. Prueba también las salidas [de noche](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=TravesiaLuz) y [desde cubierta](https://almeria3d.es/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Cubierta).

Pasa entre las dos boyas con bandera. Oirás una campana y se iluminará el siguiente paso. Son ocho en total. La aguja te orienta y **M** muestra el canal. Para dar el primer paseo sin ocuparte del timón pulsa **U**. Si prefieres llevarlo, mantén **W** un segundo y suelta. La vela conserva el ajuste. Centra la aguja con pulsaciones cortas de **A** o **D**. Si llevas el piloto activado, al girar o frenar recuperas el control.

| Acción a bordo | Teclado | Mando | Pantalla |
| --- | --- | --- | --- |
| Aumentar o reducir vela | **W / S** | Palanca izquierda ↕ | Palanca ↕ |
| Girar | **A / D** | Palanca izquierda ↔ | Palanca ↔ |
| Frenar | **Espacio** | **B** | Frenar |
| Activar o soltar el piloto | **U** | **→** | Piloto o Manual |
| Ver desde popa, de costado, desde cubierta o [junto al timón](https://almeria3d.es/?real&offline&barrio=El%20Zapillo&vista=Timon) | **V** | **Y** | Cámara |
| Repetir desde la salida | **R** | **X** | Flecha circular |
| Embarcar, volver al origen o desembarcar al llegar | **F** | **A** | Velero, Volver o Desembarcar |
| Al llegar, desembarcar con el GPS de regreso | **G** | **↑** | Volver a pie |

El coche se queda en tierra. Si embarcas en tu partida habitual y cierras el juego durante la travesía, reaparecerás en el punto de salida. Los enlaces directos conservan la partida anterior.

**Del mar al escenario.** Al llegar al Auditorio, pulsa **F** para desembarcar. Sigue el camino de losas que rodea la faluca por el jardín. Al llegar a la popa, pulsa **F** para marcar la plaza de Alfredo Kraus en el GPS. Desde allí verás las puertas del Auditorio.

### Piano del Auditorio

Entra en el [patio de butacas](https://almeria3d.es/?real&offline&lugar=15&vista=Interior), baja por el pasillo y sube las escaleras del escenario. Acércate a la banqueta y pulsa **F**. También puedes [sentarte al piano](https://almeria3d.es/?real&offline&lugar=15&vista=Piano) desde el mapa.

Prueba **1, 3 y 5** a la vez para formar un acorde de do mayor. Con **G** las notas siguen sonando al levantar los dedos. Para aprender «Brisa de levante», pulsa **R** y escucha. Al terminar, sigue las teclas verdes a tu ritmo. El bajo te acompaña. Si te equivocas puedes volver a intentar esa nota. Durante el ensayo se mantiene la octava de la melodía.

| Acción al piano | Teclado | Mando | Pantalla o ratón |
| --- | --- | --- | --- |
| Tocar las teclas blancas | **1** a **8** | **← →** y **A** | Pulsa o desliza por la parte baja |
| Tocar las negras | **W, E, T, Y, U** | **← →** y **A** | Pulsa las teclas negras |
| Cambiar de octava al tocar libremente | **↑** o **↓** | **↑** | Octava |
| Pisar o soltar el pedal | **G** | **↓** | Pedal |
| Escuchar, pasar al ensayo o tocar libremente | **R** | **X** | Escuchar, Ensayar o Tocar libre |
| Ver el escenario o el teclado | **V** | **Y** | Cámara |
| Dejar de tocar | **F** | **B** | Volver |

Puedes elegir una nota con **← →** y tocarla con **Espacio**. **Retroceso** apaga las notas y vuelve al modo libre. En móvil, gira la pantalla en horizontal para ver las dos octavas juntas.

### De Bizet a los jardines

En **M → Lugares → Barrios**, elige **Cortijo Grande** y pulsa **Ir a pie**. Desde la [plaza de Bizet](https://almeria3d.es/?real&offline&barrio=Cortijo%20Grande) verás los dos toldos de colores. Entra por la puerta de los [juegos infantiles](https://almeria3d.es/?real&offline&barrio=Cortijo%20Grande&vista=Juegos). Prueba los [columpios](https://almeria3d.es/?real&offline&barrio=Cortijo%20Grande&vista=Columpio) y la [barra de dominadas](https://almeria3d.es/?real&offline&barrio=Cortijo%20Grande&vista=Dominadas). En la barra, mantén **W** para hacer las repeticiones más deprisa. Pulsa **V** para ver el agarre y **F** para bajar.

Para ir hasta **Vega de Acá**, pulsa **F** en el punto de llegada a la plaza, **A** en el mando o el botón de navegación en pantalla. El GPS cruza bajo los toldos y sigue la calle Miguel de Molina. Busca las flores sobre las flechas de los cruces. En el mapa incluido son 616 m hasta los [Jardines de la Legión Española](https://almeria3d.es/?real&offline&barrio=Vega%20de%20Ac%C3%A1). En el plano aproximado son 758 m.

Junto al monolito puedes marcar la vuelta con **F**. Si prefieres descansar, sigue el [paseo de Adolfo Marsillach](https://almeria3d.es/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Paseo) hasta los bancos de la [pérgola de las buganvillas](https://almeria3d.es/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Pergola).

### Circuitos caninos

Acércate a la huella de la [puerta de Bizet](https://almeria3d.es/?real&offline&barrio=Cortijo%20Grande&vista=Canino) o del [recinto del Andarax](https://almeria3d.es/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Canino) y pulsa **F**, **A** en el mando o la huella de la pantalla. También puedes empezar desde el mapa con «Circuito con Canela» o «Circuito con Trufa».

- **[Canela](https://almeria3d.es/?real&offline&barrio=Cortijo%20Grande&vista=Agility)** corre 71 m por la arena y supera seis obstáculos. Da la orden de salto antes de cada valla o aro. Para el túnel y la pasarela basta con seguir avanzando.
- **[Trufa](https://almeria3d.es/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Agility)** recorre 159 m sobre el césped. Entre los catorce obstáculos hay tres postes seguidos. Fíjate en las flechas del suelo y marca el lado por el que debe pasar cada vez.

El cronómetro empieza al avanzar. Si falta una orden, el perro espera en la huella y el tiempo sigue corriendo. Da la orden que aparece en pantalla para continuar. Puedes jugar sin sonido. Al llegar a la meta se guarda el mejor tiempo de cada circuito en el navegador.

| Acción en el circuito | Teclado | Mando | Pantalla táctil |
| --- | --- | --- | --- |
| Avanzar y correr | **W** o **↑**, añade **Mayús** para correr | Palanca izquierda hacia delante y **LB** para correr | Palanca hacia arriba, a fondo para correr |
| Saltar | **Espacio** | **B** | Saltar |
| Pasar por el lado indicado | **A** y **D** o **←** y **→** | Cruceta **←** y **→** | Izquierda o Derecha |
| Cambiar entre seguimiento, lateral y vista alta | **V** | **Y** | Cámara |
| Volver a la salida | **R** | **X** | Repetir |
| Salir a pie | **F** | **A** | Salir |
| Empezar un paseo con GPS | **G** | Cruceta **↑** | Al cine o Al lago |

Las flechas con huellas señalan dos paseos de ida y vuelta. Pulsa **G** dentro del circuito para salir con el GPS y **F** al llegar al otro extremo para marcar el regreso.

- Desde Bizet son 573 m hasta [Almería de cine en el Parque de las Familias](https://almeria3d.es/?real&offline&barrio=Cortijo%20Grande&vista=Cine). En el plano aproximado son 529 m.
- En el Andarax puedes entrar por el [arco sur](https://almeria3d.es/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Sur). Desde la pista de Trufa, el sendero de 1.110 m pasa junto al [templete de música](https://almeria3d.es/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Templete) y acaba en el [mirador de la orilla sur](https://almeria3d.es/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Orilla). Avanza hasta la barandilla para ver los patos. El plano aproximado tiene un recorrido de 403 m hasta el lago.

### De los juegos del parque a la playa

En **M → Qué hacer**, busca [Parque de las Familias](https://almeria3d.es/?real&offline&plan=PaseoFamilias). Desde la avenida del Mediterráneo, pasa por el barco, el faro, el reciclaje y la película. Cruza por el hueco del rocódromo, prueba [los columpios](https://almeria3d.es/?real&offline&plan=ColumpioFamilias) o sube por la red roja entre los toboganes para ver el parque desde las torres.

Para ir a la playa, abre [Parque de las Familias → El Palmeral](https://almeria3d.es/?real&offline&plan=FamiliasMar). El GPS baja hasta la plaza de las Madres y sigue el paseo marítimo hasta la rampa de la arena. Son 840 m o 727 m en el plano aproximado. En el incluido también hay una [terraza en la calle Argentinita](https://almeria3d.es/?real&offline&plan=Cortijo+Grande-MarquesinaFamilias).

### Del puente del Andarax al templete

Empieza [junto al lago](https://almeria3d.es/?real&offline&plan=PaseoAndarax). Sigue la orilla hasta la escalinata y sube a la plataforma del quiosco de música. Hay un [banco a la sombra](https://almeria3d.es/?real&offline&plan=Vega+de+Ac%C3%A1-BancoTemplete). En **M → Lugares → Rincones de barrio → Vega de Acá** encontrarás también el merendero, el jardín de cactus y el paseo bajo las buganvillas.

### Del arco del Diezmo al corralón de los títeres

En **M → Qué hacer** busca «títeres». Puedes [empezar fuera del castillo](https://almeria3d.es/?real&offline&plan=PaseoDiezmo) o [ir a la función](https://almeria3d.es/?real&offline&plan=Titeres). Si empiezas fuera, cruza el arco por debajo del farol. Pasarás entre el cortinón a rayas del 1 y las rejas blancas de la casa rosa. Sigue el GPS hasta el teatro sobre ruedas. Son **54 m** en el mapa incluido y **34 m** en el [plano aproximado](https://almeria3d.es/?local&offline&plan=PaseoDiezmo).

Frente al teatro, pulsa **F**, **A** en el mando o el botón de la campanilla. El viento se lleva el sombrero del titiritero. Da **tres toques** para que la cabra lo ayude a recuperarlo. Cada toque la hace subir un peldaño. Puedes dar los tres seguidos o esperar a que apoye las patas. Al terminar el saludo, vuelves al patio. Para salir antes, camina, gira la cámara o cambia de vista.

En **Rincones de barrio → El Diezmo** puedes [ver el farol al anochecer](https://almeria3d.es/?real&offline&barrio=El%20Diezmo&vista=FarolDiezmo). Para volver a una fachada busca «Patio del Diezmo» y el número. En el mapa incluido están el 1, el 2A y del 9 al 21. En el aproximado están el 1, el 2A y el 20. Si [llegas en coche](https://almeria3d.es/?real&offline&buscar=Patio%20del%20Diezmo%2020&coche), aparcas fuera del arco. Al bajar, el GPS sigue hasta el portal.

### De Casa Luxor a la cometa de Costacabana

En el mapa incluido, [sal de la cancela de Casa Luxor](https://almeria3d.es/?real&offline&plan=PaseoCostacabana) y sigue los **301 m** del GPS. Al final de Charles Dickens gira por la avenida de Luxor. Tras el muro rojo del 79 tienes [el patio de Los Amigos](https://almeria3d.es/?real&offline&plan=CafeAmigos). Antes de cruzar, asómate al [jardín con la piscina](https://almeria3d.es/?real&offline&barrio=Costacabana&vista=PiscinaLuxor) o [toma un café bajo el toldo de El Lagarto](https://almeria3d.es/?real&offline&plan=CafeLagarto). La piscina es decorativa. Cruza en el paso de peatones y baja por Milton hasta las palmeras del paseo de la Marinera.

Al llegar a la [pasarela de la playa](https://almeria3d.es/?real&offline&barrio=Costacabana&vista=BajadaMilton), pulsa **F**, **A** del mando o el botón de la cometa. También puedes buscar **cometa** en **M → Qué hacer → Mar y playa** en ambos mapas o [empezar a volar](https://almeria3d.es/?real&offline&plan=Cometa).

Lleva el sol del centro de la tela a cada uno de los **cinco aros**. Usa las flechas, WASD, la palanca izquierda, la cruceta o la palanca táctil. **V** en teclado, **Y** en mando o el botón de cámara alternan las vistas desde la pasarela, en primera persona y desde el mar. Después del último aro puedes seguir volando. **R**, **X** o la flecha circular repiten la serie. Para recoger la cometa, pulsa **F**, **A** o **Salir**. La partida guarda la posición en la playa. Cada vuelo empieza con el primer aro.

### Los huertos y la cuesta de Sierra de Gredos

En **Araceli**, [empieza el paseo en Villamaría](https://almeria3d.es/?real&offline&plan=PaseoGredos). Sigue el pasillo hasta los tomates. Junto al primer bancal hay una llave azul. Pulsa **F**, **A** en el mando o el botón de la válvula para abrirla y vuelve a pulsar para cerrarla. Si te marchas, el agua se corta sola a los diez segundos. Puedes caminar, girar la cámara o pulsar **V** para salir del primer plano.

El GPS sigue activo mientras riegas. En el mapa incluido recorre **78 m** hasta el [número 4 de Sierra de Gredos](https://almeria3d.es/?real&offline&buscar=Sierra+de+Gredos+4). Cruza por el paso de peatones y sube los seis peldaños hasta la cancela. También puedes visitar el [puente junto al canal](https://almeria3d.es/?real&offline&barrio=Araceli&vista=CauceVillamaria) y la [hilera de casas de Siracusa](https://almeria3d.es/?real&offline&barrio=Araceli&vista=Siracusa). En el plano aproximado hay un recorrido más corto de 44 m.

En **M → Qué hacer**, busca **regar** para ir directamente a las tres llaves. Encontrarás [tomates en Villamaría](https://almeria3d.es/?real&offline&plan=RiegoVillamaria), [girasoles en la Esmeralda](https://almeria3d.es/?real&offline&plan=RiegoEsmeralda) y [calabazas en Antonia Mercé](https://almeria3d.es/?real&offline&plan=RiegoAntoniaMerce). Funcionan sin conexión en ambos mapas.

### Una partida de damas en San Luis

En el mapa incluido puedes empezar [junto a las columnas de la calle Avión](https://almeria3d.es/?real&offline&plan=PaseoSanLuis). El GPS te lleva 69 m por el paso de peatones y el mosaico de la plaza Cuevas de Almanzora hasta el toldo verde. Desde la [acera de enfrente](https://almeria3d.es/?real&offline&barrio=San+Luis&vista=BalaustradaAvion) se ven las balaustradas. Al otro lado de la plaza empiezan las [casas escalonadas de Avión](https://almeria3d.es/?real&offline&barrio=San+Luis&vista=CasasAvion).

Acércate a la [mesa entre los bancos](https://almeria3d.es/?real&offline&barrio=San+Luis&vista=Damas) y pulsa **F**, **A** en el mando o el botón de las fichas. También puedes abrir [la partida](https://almeria3d.es/?real&offline&plan=Damas) directamente. Funciona sin conexión en los dos mapas.

- Juegas con las claras y mueves primero. Toca una ficha con aro dorado y después una casilla marcada. Con teclado usa las flechas y **Espacio** o **Intro**. Con mando usa la cruceta o la palanca y **A**.
- Avanza en diagonal. Cuando haya captura, elige una de las cadenas más largas. A igualdad de piezas, gana prioridad la que se lleva más damas. Sigue con la misma ficha hasta completar los saltos. En la última fila se convierte en dama y puede recorrer toda la diagonal.
- Con **F**, **B** en el mando o **Volver** regresas a la plaza. Si vuelves a la mesa durante la misma sesión, puedes continuar la partida. Para empezar otra antes de terminar, pulsa dos veces **R**, **X** en el mando o la flecha circular.

### El paseo de los pájaros

En **San Luis**, cruza la [plaza de la Libertad](https://almeria3d.es/?real&offline&barrio=San%20Luis) desde los [bancos de la calle Mirlo](https://almeria3d.es/?real&offline&barrio=San%20Luis&vista=Capotas). Sube al [quiosco de música](https://almeria3d.es/?real&offline&barrio=San%20Luis&vista=Quiosco) por cualquiera de las dos escaleras. Acércate por el lado de los mangos y pulsa **F**, **A** en el mando o el botón de la nota musical. También puedes empezar con las baquetas en la mano desde el [metalófono](https://almeria3d.es/?real&offline&barrio=San%20Luis&vista=Metalofono).

Pulsa **G** mientras tocas. El GPS te lleva al [xilófono de La Loma](https://almeria3d.es/?real&offline&barrio=La%20Loma&vista=Xilofono). En el mapa incluido son 531 m por las calles Mirlo y Perdiz hasta el [parque de la calle Grecia](https://almeria3d.es/?real&offline&barrio=La%20Loma). Busca los pájaros sobre las flechas de los cruces. Puedes hacer el camino de vuelta desde el xilófono o seguir por el [paseo arbolado](https://almeria3d.es/?real&offline&barrio=La%20Loma&vista=Paseo) hasta los [juegos infantiles](https://almeria3d.es/?real&offline&barrio=La%20Loma&vista=Juegos). En el plano aproximado el paseo musical mide 312 m.

Prueba primero **Do, Mi, Sol** en el metalófono con **1, 3, 5**. Pulsa **R** para escuchar al mirlo y espera a que aparezca «Tu turno». Repite las notas en el mismo orden, a tu ritmo. Si fallas, vuelve a probar la nota resaltada. Cada instrumento tiene tres cantos distintos y al final suenan los tres seguidos. Puedes seguir los números y las luces con el sonido silenciado o activarlo con **N**.

| Acción al tocar | Teclado | Mando | Pantalla o ratón |
| --- | --- | --- | --- |
| Tocar una nota | **1** a **8**, o **← →** y **Espacio** | **← →** y **A** | Toca una lámina en primer plano o desliza por la fila de notas |
| Jugar al eco o repetir la ronda | **R** | **X** | Jugar al eco o Repetir |
| Volver a tocar libremente | **Retroceso** | **↓** | Libre |
| Cambiar de vista | **V** | **Y** | Cámara |
| Seguir el paseo a pie | **G** | **↑** | Al xilófono o Al metalófono |
| Dejar las baquetas | **F** | **B** | Volver |

En **M → Lugares → Barrios** también puedes elegir las llegadas a la [Bola Azul](https://almeria3d.es/?real&offline&barrio=San%20Luis&vista=Calle) y al [Centro Comercial Torrecárdenas](https://almeria3d.es/?real&offline&barrio=La%20Loma&vista=Calle).

Los enlaces de esta sección y de la galería dejan a salvo tu posición guardada. El [plano aproximado](https://almeria3d.es/?local&offline) también ofrece una llegada y un banco por barrio. Las ubicaciones se adaptan al trazado disponible. Puedes descubrir 80 lugares en cada plano.

## Primer paseo

1. Pulsa **F** al lado del coche. Avanza con **W** y gira con **A** y **D**. Mantén **S** para frenar y dar marcha atrás. Pulsa **V** dos veces para ver el salpicadero.
2. Pulsa **M** o toca el radar. En **Lugares**, abre el desplegable «Todos los lugares» y elige **Carrefour y Estadio**. Prueba «Nueva Andalucía y Regiones» y «El Diezmo y Los Molinos».
3. Escribe «Anexo» o pulsa su punto o su nombre en el plano. **Ruta GPS** dibuja el camino desde donde estás. **Ir a pie** o **Ir en coche** te llevan allí al momento.
4. En **M → Rutas** elige «El Estadio y el Anexo» para seguir varias paradas en orden. También puedes iniciar «De Carrefour a las Trivium» o «Paseo por Nueva Andalucía». Hay diecinueve rutas. Las cuatro últimas recorren el centro hasta la Estación y el Cable Inglés, la Hoya y el cerro de San Cristóbal, el camino al faro de San Telmo y la zona de Torrecárdenas.
5. En el Estadio, llega a pie y sigue recto por el túnel de Tribuna hasta el césped. También se puede recorrer la pista azul del Anexo y atravesar el Palacio de los Juegos Mediterráneos.
6. Para entrar en **Carrefour**, camina recto desde el aparcamiento. Cuando aparezca «Entrar», pulsa **F**. Pruébalo también en la puerta de la plaza de la Catedral y en la entrada principal del Auditorio Maestro Padilla. Una vez dentro, pulsa **F** para salir. El coche se queda fuera.
7. Si quieres llegar enseguida, busca uno de esos lugares en **M** y toca **Entrar**. En el Estadio hay un botón **Salir al césped**. El Palacio, el Moisés Ruiz y el mercado de Regiones también tienen accesos directos.
8. Prueba «Del Estadio a la Feria» para recorrer La Goleta. Abre [la portada de la Feria](#una-noche-en-la-feria) para recorrer las casetas. Llega andando a la taquilla de la noria o elige **Subir a la noria** en el mapa. **V** cambia entre tres vistas y **F** permite bajar antes de los 45 segundos que dura la vuelta.
9. En **Club Natación**, sigue recto bajo el cartel de la entrada para pasar a la piscina de 25 metros. El mapa también incluye el acceso directo a la piscina cubierta.

Al salir de Carrefour, las barreras del lado oeste se levantan al acercarse. En **M → Gasolinera Carrefour → Ir en coche** avanza con **W** para cruzar el túnel de lavado. Puedes parar con **Espacio** o usar **V** para ver el agua y los rodillos desde el asiento. El túnel se incluye en el mapa de la ciudad.

En el mapa incluido puedes [entrar en coche al aparcamiento de Alcampo](https://almeria3d.es/?lugar=23&vista=Parking). Mantén **W** hasta cruzar la entrada azul. Dentro hay señales de salida, columnas por colores y un límite automático de 20 km/h. Aparca junto a los ascensores y pulsa **F** para bajar del coche. Acércate a la puerta azul «Centro Comercial» y pulsa de nuevo **F** para subir. Para salir en coche, marca otro destino en el GPS y sigue las flechas verdes. El GPS también te guía hasta la calle desde el aparcamiento del tenis de Los Molinos.

Para visitar el **Paseo de Almería** o el **Mercado Central** en el mapa incluido, marca **Ruta GPS**. En coche llegarás a la calle Reyes Católicos para el Paseo o a González Garbín para el Mercado. Cuando veas «Aparca y sigue a pie», detente y pulsa **F**. El GPS conserva el destino y te guía hasta la entrada. En las rutas de varias paradas puedes seguir conduciendo hasta la siguiente.

Si aparcaste a mano en los antiguos accesos de Conde Ofalia o de la Rambla Obispo Orberá y el GPS indica «Calle sin salida», pulsa **R**, **X** en el mando o **Pausa → Recuperar coche**. Volverás a la calle de acceso con la ruta al mismo destino.

La [galería](docs/galeria.html) permite ampliar las fotos y empezar en sus ubicaciones. Marca «Llegar en coche» para aparecer en la calle de acceso. Los enlaces especiales de la galería solo cambian la salida de esa visita y no alteran la partida guardada. Vuelve a abrir el archivo principal para continuar donde la dejaste.

En los puntos con varios accesos, elige una opción en el desplegable y pulsa **Ir**. En **Carrefour** puedes salir en patinete, subir directamente a la L3 o la L11 o probar el túnel de lavado. En el [Parque del Andarax](https://almeria3d.es/?lugar=21), cruza la pasarela de madera hasta la isla, o elige el acceso del [templete](https://almeria3d.es/?lugar=21&vista=Templete). En el [Parque de las Familias](https://almeria3d.es/?lugar=12), sube a la [colina de los toboganes](https://almeria3d.es/?lugar=12&vista=Colina) o visita los surtidores iluminados.

Puedes saltar a la [zona norte desde la galería](docs/galeria.html#grupo13). En el [Juan Rojas](https://almeria3d.es/?lugar=26&vista=TunelRojas) avanza desde el túnel de Preferencia hasta el césped o [sube a la grada](https://almeria3d.es/?lugar=26&vista=EscaleraRojas). En el [hospital Torrecárdenas](https://almeria3d.es/?lugar=24) puedes recorrer el exterior de los edificios, incluidas las entradas del [Materno Infantil](https://almeria3d.es/?lugar=24&vista=Materno) y las [ambulancias del 061](https://almeria3d.es/?lugar=24&vista=Ambulancias).

Dos [paseos por los centros comerciales](docs/galeria.html#comerciales) te llevan de una entrada a otra. En [Mediterráneo](https://almeria3d.es/?real&offline&plan=PaseoMediterraneo) sigue las palmeras hasta la puerta norte. Los cristales se apartan al acercarte. Pulsa **F**, **A** en el mando o el botón de entrar en la pantalla para pasar a la galería. Puedes volver por el interior hasta la puerta sur. En [Torrecárdenas al anochecer](https://almeria3d.es/?real&offline&plan=PaseoTorrecardenas), pasa bajo la marquesina de Primark y sal junto a la escalera para ver las fuentes iluminadas. En el plano aproximado el paseo de Torrecárdenas sigue la fachada de los restaurantes y los cines.

En el [Centro Comercial Torrecárdenas](https://almeria3d.es/?lugar=25&vista=PaseoCine) mantén **W** para entrar a la galería a pie. También puedes [subir por la escalera exterior](https://almeria3d.es/?lugar=25&vista=CineEscalera), ver la [plaza de noche](https://almeria3d.es/?lugar=25&vista=CinePlaza) y [recorrer el aparcamiento en coche](https://almeria3d.es/?lugar=25&coche). La distribución de los pasajes es aproximada. Los locales y cines se ven desde fuera.

El [paseo del Aulario III a la Biblioteca](https://almeria3d.es/?real&offline&plan=PaseoCampus) recorre 329 m en el mapa incluido y 155 m en el aproximado. Sube la escalinata o usa la rampa y atraviesa el vestíbulo hasta el patio. Para volver, busca **Aulario III** en el barrio Universidad. En el [acceso sur](https://almeria3d.es/?real&offline&lugar=19&vista=GlorietaUAL) verás las velas de la parada y el estanque junto al paseo del litoral. [Ver el campus y San Pedro en la galería](docs/galeria.html#campus).

Desde **M → Universidad de Almería** puedes entrar en la [Biblioteca Nicolás Salmerón](https://almeria3d.es/?lugar=19&vista=Biblioteca) y mantener **W** para cruzar los dos vestíbulos, el patio y la escalinata opuesta. También puedes salir en [patinete frente al mar](https://almeria3d.es/?lugar=19&vista=PatineteUAL), conducir la [L19 hacia el Estadio](https://almeria3d.es/?lugar=19&vista=Conducir19) o la [L11 hacia Carrefour](https://almeria3d.es/?lugar=19&vista=Conducir11). Las [18 vistas del campus](docs/galeria.html#grupo15) incluyen el Patio de los Naranjos, el Paraninfo y varios aularios y departamentales. La distribución interior está interpretada para el juego.

En **M → Playa del Zapillo** tienes cuatro salidas en patinete por el carril bici. Para [salir de noche en primera persona](https://almeria3d.es/?lugar=4&vista=PatineteLuz), elige **Patinete de noche · Carril asistido** y mantén **W**. Ve [hacia San Miguel](https://almeria3d.es/?lugar=4&vista=PatineteOeste), [hacia El Palmeral](https://almeria3d.es/?lugar=4&vista=PatineteMar) o [junto al Auditorio](https://almeria3d.es/?lugar=4&vista=PatineteKraus). A pie, cruza el [acceso a la arena](https://almeria3d.es/?lugar=4&vista=Arena) con **W**, o prueba la [playa al atardecer](https://almeria3d.es/?lugar=4&vista=Atardecer) y la [fuente de La Sirena de noche](https://almeria3d.es/?lugar=15&vista=SirenaLuz). Puedes ver las [imágenes del paseo](docs/galeria.html#grupo14) sin entrar en el juego.

## Estadio, pista y Palacio

- En **M → Estadio de los Juegos Mediterráneos**, elige [Barrera de Tribuna](https://almeria3d.es/?lugar=9&vista=Barrera) para entrar en coche, [tienda](https://almeria3d.es/?lugar=9&vista=TiendaEstadio) para subir los tres peldaños y pasar entre los expositores, o [aparcamiento de Calle Acebo](https://almeria3d.es/?lugar=9&vista=ParkingEstadio). También puedes ver [Tribuna de noche](https://almeria3d.es/?lugar=9&vista=Marcador).
- En el Palacio, camina desde la [escalera A5](https://almeria3d.es/?lugar=37&vista=EscalerasPalacio) hasta el corredor de la grada o mira la pista desde [arriba](https://almeria3d.es/?lugar=37&vista=PalcoJuegos).
- En **M → Pista de atletismo del Anexo** elige la [recta de 100 m](https://almeria3d.es/?lugar=36&vista=Cien) o la [vuelta de 400 m](https://almeria3d.es/?lugar=36&vista=Vuelta). Mantén **Mayús + W** o mueve la palanca a fondo. El personaje sigue la calle y el reloj se detiene en meta. **U** o tocar el cronómetro permite salir o repetir. El [Emilio Campra](https://almeria3d.es/?lugar=70&vista=Vuelta) también admite las dos pruebas.
- **O** abre la [vista aérea del complejo](https://almeria3d.es/?lugar=9&vuelo). Las gradas representan un campo en servicio antes de las obras de la segunda fase. Los espacios transitables y los accesos se han adaptado al juego.

### Cinco penaltis en el Mediterráneo

Elige [Cinco penaltis en el Mediterráneo](https://almeria3d.es/?real&offline&plan=Penaltis) en **M → Qué hacer → Juegos y deporte**. También puedes entrar por el túnel de Tribuna y acercarte al balón de cualquiera de las dos áreas. Pulsa **F**, **A** en el mando o el botón del balón.

El primer tiro es a puerta vacía. Apunta dentro de la portería, mantén pulsado para cargar fuerza y suelta cuando la marca blanca esté en la franja verde. Un toque breve puede quedarse corto. En rojo, el balón sube más. A partir del segundo lanzamiento, fíjate en el pie sobre el que se apoya el portero y prueba a tirar al otro lado.

| Acción | Teclado o ratón | Mando | Pantalla táctil |
| --- | --- | --- | --- |
| Apuntar | Flechas, WASD o clic en la portería | Palanca izquierda o cruceta | Toca o arrastra la diana |
| Cargar y soltar | Espacio | A | Chutar |
| Cambiar la cámara | V | Y | Cámara |
| Repetir desde el principio | R | X | Flecha circular |
| Guardar la foto al terminar | K | Y | Foto |
| Volver a pie | F | B | Salir |

Si pega en el palo, espera al rebote. El gol cuenta cuando el balón cruza la línea por completo. Las vallas se iluminan en rojo y blanco y el marcador guarda cada acierto y cada fallo. Después del quinto tiro puedes guardar un JPG del resultado o elegir **Revancha**. El juego conserva tu mejor marca. Si lo cierras a media tanda, la partida normal vuelve a pie junto al balón.

## Una noche en la Feria

Abre [la portada iluminada](https://almeria3d.es/?real&offline&plan=Feria) frente a Acebo. Pasa por el centro, gira a la izquierda antes del puesto de turrón y sigue las luces verdes. La [Caseta Municipal](https://almeria3d.es/?real&offline&plan=CasetaMunicipal) tiene manteles blancos y un reloj sobre los tres arcos del fondo. La de al lado es [La Pita](https://almeria3d.es/?real&offline&plan=LaPita). La reconocerás por los toldos de rayas azules y la moqueta verde.

En **M → Qué hacer → Café y descanso**, busca «caseta» y elige una de las dos mesas. **Ir** te deja en la silla. Si prefieres andar, sigue **Ruta GPS** hasta el lado libre de la mesa y pulsa **F**, **A** o el botón de sentarte. Vuelve a pulsarlo para levantarte.

Si llegas [en coche](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=Caseta&coche), baja en la calle Árbol del Paraíso. El GPS continúa a pie hasta la mesa.

Si vienes del Estadio, abre [el paseo a la Feria infantil](https://almeria3d.es/?real&offline&plan=PaseoInfantil). Sigue las flechas del patito amarillo desde la caseta del aparcamiento. Pasa bajo la portada y gira a la derecha junto a la [churrería](https://almeria3d.es/?real&offline&plan=ChurrosFeria). Puedes sentarte en una de las cuatro sillas a tomar un café con churros. Pulsa **V** hasta ver el plato en primera persona. Si empiezas en la vista de seguimiento, son dos pulsaciones. Sigue por los puestos de patitos, globos y tómbola hasta el castillo hinchable. Las barracas y los montajes infantiles forman parte del decorado.

Para recorrer [el paseo de la Feria](https://almeria3d.es/?real&offline&plan=PaseoFeria), cruza la portada y gira a la derecha al ver la primera señal con una rueda. Sigue bajo las guirnaldas doradas hasta la última fila de palmeras y dobla a la izquierda hacia la noria. En el plano aproximado el giro a la derecha queda al final de los puestos.

Junto a [la taquilla](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=Taquilla) pulsa **F**, **A** o el botón de subir. También puedes [empezar en una cabina](https://almeria3d.es/?real&offline&plan=noria). Tienes 45 segundos para mirar el Estadio y la ciudad desde arriba. Cambia de cámara con **V**, **Y** o el botón de la vista. Puedes bajar en cualquier momento.

Para ver los [cacharros](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=Cacharros), sal de la rampa y mira hacia el pasillo que hay entre la noria y la lona roja del [Látigo Macareno](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=Latigo). Detrás del Látigo están los [coches de choque](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=AutosFeria). Sigue hacia la [barca vikinga](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=BarcaFeria) y cruza por el paso de Costacabana para ver el [Ratón Vacilón](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=RatonVacilon). El [Jet Star](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=JetStar) está junto al paseo de palmeras. Las siete atracciones nuevas se pueden ver en movimiento. Para subir, acércate a la noria.

El [camino de la noria a los conciertos](https://almeria3d.es/?real&offline&plan=PaseoConciertos) empieza frente a la rueda. Sigue las señales con la nota musical. En el mapa incluido, cruza Cabo de Gata, sigue la valla de la derecha y pasa bajo el letrero de **Conciertos**. En el plano aproximado rodearás las casetas hasta el arco de entrada. Busca al [Cantante Internacional](https://almeria3d.es/?real&offline&plan=Cantante) delante del escenario.

## Del Carrefour al Estadio en patinete

Elige **M → Carrefour Almería → Patinete al Estadio por Manuel Azaña · 2,3 km → Ir** o abre [la salida directa](https://almeria3d.es/?lugar=30&vista=PatineteEstadio). Aparecerás en el carril bici de la avenida del Mediterráneo, al lado del Parque Carrefour. Mantén **W** o el acelerador táctil. La dirección asistida toma el desvío de Manuel Azaña y sigue por las Trivium hasta la explanada sur del Estadio. El GPS indica cuánto queda. Suelta el acelerador para ir más despacio, toca el timbre con **B** y pulsa **F** para frenar y bajar. **U** conmuta la asistencia y puedes tomar el control girando.

Fuera de la guía del carril, el patinete alcanza 50 km/h. La bici rueda a 30 km/h y llega a 50 con el esprint. En los dos, **S** frena con suavidad y **Espacio** bloquea la rueda trasera. Si lo mantienes mientras giras a más de 13 km/h, la rueda se va de lado y deja su marca en el suelo. Al soltarlo vuelve a agarrar y sales hacia donde apunta el manillar, con algo menos de velocidad. Sirve para tomar una esquina cerrada sin pararte.

Desde **Calle Manuel Azaña** puedes ir [al Estadio](https://almeria3d.es/?lugar=43&vista=PatineteAzana) o, en sentido contrario, [al Rafael Florido](https://almeria3d.es/?lugar=43&vista=PatineteGeneralife). A pie, cruza el [pasaje al parque del Generalife](https://almeria3d.es/?lugar=43&vista=Generalife) o pasea junto a [la Seguridad Social](https://almeria3d.es/?buscar=INSS) y a los [garajes D y E](https://almeria3d.es/?lugar=43&vista=Garajes).

En la [acera norte de Manuel Azaña](https://almeria3d.es/?lugar=43) puedes avanzar con **W** desde el banco hasta la [terraza del 119](https://almeria3d.es/?lugar=43&vista=Terraza). Verás los [coches aparcados en diagonal](https://almeria3d.es/?lugar=43&vista=Diagonal) y los [escaparates](https://almeria3d.es/?lugar=43&vista=Escaparates). También puedes buscar la [cafetería](https://almeria3d.es/?buscar=Cafeter%C3%ADa+Haza%C3%B1a) por su nombre o su número.

## Buscar una dirección

Pulsa **M** y escribe el nombre de un comercio o la calle y el número. Prueba [Farmacia Manuel Azaña](https://almeria3d.es/?buscar=Farmacia+Manuel+Aza%C3%B1a), [Telepizza Manuel Azaña](https://almeria3d.es/?buscar=Telepizza+Manuel+Aza%C3%B1a) o [Manuel Azaña 127](https://almeria3d.es/?buscar=Manuel+Aza%C3%B1a+127). Elige **Ir a pie** para aparecer frente al escaparate o al portal. Si prefieres conducir hasta allí, pulsa **Ruta GPS** desde el coche.

En **M → Lugares → Todos los lugares**, los filtros **Comercios y servicios** y **Portales** muestran los resultados en el plano. Al acercarte verás más nombres. Las direcciones disponibles dependen del mapa. Los escaparates y los rótulos recrean la calle y se ven desde fuera. Los locales con interior propio figuran en [Visitas interiores](#visitas-interiores).

## Cámara aérea

Pulsa **O** en tu posición o entra en **Pausa → Cámara aérea**. Para elegir una calle, selecciónala en el mapa y pulsa el botón **Ver desde el aire**. También puedes abrir [el Estadio y el Anexo](https://almeria3d.es/?lugar=9&vuelo), [Carrefour](https://almeria3d.es/?lugar=30&vuelo), [las Trivium](https://almeria3d.es/?lugar=40&vuelo) o [Manuel Azaña](https://almeria3d.es/?lugar=43&vuelo) desde aquí.

En el mapa incluido puedes elegir los cuatro colegios desde el selector de la cámara. Busca los dos patios a ambos lados de la iglesia de la [Compañía de María](https://almeria3d.es/?real&offline&barrio=Centro&vista=CompaniaMaria&vuelo), las pistas de [La Salle](https://almeria3d.es/?real&offline&barrio=Altamira&vista=LaSalle&vuelo), la esquina triangular del [Celia Viñas](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=CeliaVinas&vuelo) o los toldos verdes del [Stella Maris](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Jesuitinas&vuelo). Si mantienes la cruz en su sitio y eliges **Ir a pie**, aparecerás en la acera de la puerta principal.

- Elige un lugar arriba a la izquierda. Arrastra para girar, usa la rueda o dos dedos para acercarte y las flechas de altura para subir y bajar. En móvil la palanca izquierda desplaza la vista.
- Con teclado, **WASD** desplaza el punto central, **Mayús** acelera y **R / F** cambia la altura. Gira con las **flechas**, acerca o aleja con **+ / −** y usa **Inicio** para recuperar el encuadre. **V** alterna entre la vista vertical y la inclinada.
- **Espacio** inicia o para el giro automático. **T** cambia la hora de la foto. **H** oculta los botones. **K** guarda una imagen JPG sin controles.
- **Esc** reanuda la partida donde estabas, a la misma hora. Para cambiar de lugar elige **Ir a pie** con **Intro** o **Ir en coche** con **C**. Si desplazas el centro, el juego busca un punto libre cerca de la cruz.

## Garaje

Abre [el garaje](https://almeria3d.es/?garaje) o pulsa **I** durante el juego. En móvil está en **Pausa → Garaje**. Puedes [comparar los doce modelos](docs/garaje.jpg) y [abrir el que te guste](docs/galeria.html#grupo11).

1. Elige un coche con **← / →**, **A / D** o el selector de modelos. Arrastra para girar la cámara. Usa la rueda del ratón o dos dedos para acercarte. Haz doble clic para recuperar la vista inicial.
2. Prueba los seis colores. Con **F** puedes abrir la puerta, con **V** sentarte al volante y con **L** ver la iluminación nocturna. **K** guarda una foto sin los menús.
3. Pulsa **Elegir coche** o **Intro** para conservar el modelo y el color en este navegador. **Esc** sale sin guardar. Si estás trabajando con un taxi o Surbus, la selección se aplica a tu coche personal cuando vuelvas a usarlo.
4. Si acabas de empezar, aparecerás a pie frente a Carrefour. Sube con **F** y conduce con **WASD**. Cada modelo tiene una distancia entre ejes, respuesta del motor y radio de giro propios.

### Derrapar con el coche

El freno de mano es el mismo en el coche, el taxi, el autobús, la bici y el patinete: **Espacio**, **B** en el mando o el botón **Mano**. Para frenar sin bloquear las ruedas usa **S**, **LT** o el pedal. Casi parado, el freno de mano sujeta el vehículo como el pedal. En marcha, gira y dale un toque. Mantén el acelerador a fondo y el volante hacia la curva para tomarla de lado. Da toques al acelerador para cerrar o abrir el derrape. Para salir, suelta el volante o el acelerador y el coche se enderezará poco a poco. Si giras hacia el otro lado, saldrás antes. Con otro toque de freno de mano puedes enlazar una curva con la siguiente. Si lo mantienes pulsado, el coche se cruza más y pierde velocidad, lo que sirve para dar media vuelta.

Mientras derrapas con el acelerador pisado, las ruedas traseras patinan, el motor sube hasta el corte y los neumáticos echan humo. Al principio son dos hilos. La goma se va calentando y en unos cinco segundos se convierte en una nube, que se queda flotando y se la lleva la brisa. Si sueltas el acelerador deja de salir, y si enlazas otra curva enseguida vuelve con fuerza porque las ruedas siguen calientes. En arena, césped o tierra las ruedas no humean. El dibujo por software tampoco muestra el humo, para conservar la fluidez.

El motor del coupé deportivo toma su timbre de la grabación de un Toyota Supra turbo. Pisa a fondo y espera a que cargue el turbo: el silbido sube con las vueltas. Al levantar el pie o cambiar de marcha se oye la válvula de descarga, más fuerte cuanta más presión llevaba. Desde dentro del coche llega más apagado. Los demás modelos del garaje conservan su motor sintético.

El claxon es una grabación y lo comparten todos los coches, también el taxi. Un toque a **B** da un pitido corto y, si la mantienes, suena hasta que la sueltas. Con el mando es la cruceta hacia abajo.

Los conductores del tráfico llevan el mismo claxon. Pitan si les cierras el paso sin motivo, si te cruzas y tienen que frenar en seco o si les das un golpe. Esperan sin protestar cuando el semáforo está en rojo, tienes a alguien delante o llevas puestas las luces de emergencia.

## En bicicleta

Busca **M → Lugares → Bicicletas** o escribe «aparcabicis» en el mapa. Acércate a la bici que quieras y pulsa **F**, **A** en el mando o el botón de la bici. En un soporte compartido, **G** saca el patinete. También puedes salir desde [Nueva Andalucía](https://almeria3d.es/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=Bicicleta) o usar **Qué hacer → Coger una bicicleta** para empezar ya montado.

En el centro puedes recoger una bici entre el Cañillo y el Paseo, junto a la entrada de [Aguilar de Campoo](https://almeria3d.es/?real&offline&buscar=Bicicletas+Aguilar+de+Campoo) o al pie del obelisco de [Reina Regente](https://almeria3d.es/?real&offline&buscar=Bicicletas+Reina+Regente). La fila de las Velas queda entre los parterres y el carril bici.

| Acción | Teclado | Mando | Pantalla |
|---|---|---|---|
| Pedalear y girar | W, A y D | RT y palanca izquierda | ↑ y palanca |
| Esprintar | Mayús + W | LB + RT | Esprint |
| Frenar y retroceder | S | LT | ↓ |
| Freno de mano | Espacio | B | Mano |
| Derrapar | Espacio + A o D | B + palanca | Mano + palanca |
| Timbre | B | ↓ | Campanilla |
| Luz | L | Pulsar la palanca derecha | Faro |
| Seguir el carril bici | U | → | Seguir carril |
| Cambiar de vista | V | Y | Cámara |
| Bajar o volver a montar | F | A | Caminar o bicicleta |

Al bajar en marcha, la bici frena primero. Junto a cualquier aparcabicis se devuelve el préstamo. En otro sitio, la bici queda a tu lado si hay espacio libre fuera de la calzada. Si coincide con la entrada de un edificio, elige entre entrar y volver a montar. Para devolverla desde el sillín, pulsa **R**. Al cerrar el juego durante un paseo en bici se guardan la posición y la luz. La vuelta empieza en reposo.

## Transporte

[Elige un vehículo en la galería](docs/galeria.html#grupo10) o mira [seis capturas de la conducción](docs/conductor.jpg).

Desde **M → Lugares → Todos los lugares → Transporte** hay accesos directos. Activa el tráfico si quieres viajar en autobús o taxi.

### Una vuelta en el tren turístico

[Sube al tren en Reina Regente](https://almeria3d.es/?real&offline&plan=TrenTuristico) o busca **trenecito** en **M → Qué hacer**. En la acera hay un poste rojo con las tres paradas. Puedes empezar a pie en [Reina Regente](https://almeria3d.es/?real&offline&plan=TrenRegente), la [Alcazaba](https://almeria3d.es/?real&offline&plan=TrenAlcazaba) o la [estación de ferrocarril](https://almeria3d.es/?real&offline&plan=TrenEstacion). Acércate al segundo vagón y pulsa **F** o **A** en el mando.

- Cambia de vista con **V**, **Y** en el mando o el botón de cámara. Desde el exterior verás girar los tres vagones. Desde el asiento puedes mirar a los lados. En la cabina verás la calle por encima de la caldera.
- Mantén **Espacio**, **B** en el mando o **×6** en la pantalla táctil para acelerar el viaje. Suelta el botón al llegar a la parada.
- En marcha, **F**, **A** o el botón del tren piden la próxima parada. Pulsa de nuevo para cancelar el aviso. Con el tren parado, la misma acción te deja en la acera.

Si sigues a bordo volverás al punto de partida. En el mapa incluido la vuelta dura unos 16 minutos y medio a velocidad normal. [En el plano aproximado](https://almeria3d.es/?local&offline&plan=TrenTuristico) dura unos 13 minutos. El tren funciona incluso con el tráfico desactivado. Al recargar una partida guardada durante el viaje, vuelves a la última parada y conservas tu coche.

### Otros vehículos

**Si rozas otro vehículo**, suelta el acelerador y gira hacia el hueco libre. Un roce lateral permite seguir avanzando. Ante un obstáculo de frente, mantén **S**, **LT** o **↓** para frenar y retroceder. Si un coche está pegado detrás, mantén pulsado el control de marcha atrás. El conductor puede dejarte unos dos metros de margen si tiene sitio. Los peatones y quienes van en bici, en patinete o con un carrito también buscan un hueco a un lado. Funciona en coche, en bici y en patinete.

**Deja espacio a los peatones.** Al maniobrar despacio, el coche se detiene si encuentra a alguien de frente. Si lo alcanza con más fuerza, la persona pierde el equilibrio, cae y se levanta al cabo de unos segundos. Frena y deja libre el paso para que pueda regresar a la acera. Nadie sufre daños.

Si al aparecer dos vehículos ya se solapan, el juego los separa poco a poco por el lado libre. Esa corrección no suma distancia al recorrido.

- **Patinete eléctrico.** Pulsa **G** a pie en el exterior o elige **Patinete · Avenida del Mediterráneo → En patinete**. Acelera con **W**, gira con **A** y **D**, frena con **S**, derrapa con **Espacio** mientras giras y toca el timbre con **B** para avisar a los peatones que tienes delante. Pulsa **G** o **F** para detenerte y bajar. Con **L** o el botón del faro puedes iluminar el carril. El GPS da preferencia al carril bici. Hay otros patinetes circulando.
- **Recoger un patinete.** En **M → Carrefour Almería** elige [Coger patinete junto a los carros](https://almeria3d.es/?lugar=30&vista=Recogida) y pulsa **Ir**. Acércate a uno de los tres patinetes, míralo y pulsa **F**. Vuelve a pulsar **F** para frenar y bajar. Si hay espacio, podrás dejarlo a tu lado y cogerlo de nuevo. Si el paso es estrecho, vuelve a su soporte. El filtro **Patinetes** del mapa muestra los 176 puntos del mapa incluido. También puedes buscar [Patinetes Manuel Azaña](https://almeria3d.es/?buscar=Patinetes+Manuel+Aza%C3%B1a).
- **Seguir carril.** En los tramos con carril bici independiente, orienta el patinete o la bici en el sentido de marcha y pulsa **U** o **Seguir carril**. Mantén **W** para acelerar. La dirección toma las curvas y reduce la velocidad con el tráfico y al final del tramo. En bifurcaciones, intenta seguir el GPS si continúa por el carril bici. Gira a mano o pulsa **U** para recuperar el control.
- **Surbus.** Ve a **Parque Carrefour → Ir a pie** para ver la L3. Elige **Ver la L11 articulada** para la otra línea. En **Estadio Mediterráneo** están la L19 hacia Universidad Norte y la L30 hacia el centro. En la parada, **F** abre una lista corta con las opciones disponibles: subir, conducir esa línea o pasar a otra. Elige con **W** y **S** y acepta con **F**. **Esc** la cierra. **B** e **Y** siguen funcionando como atajos sin abrir la lista y los botones de la pantalla táctil actúan directamente. Si ya se ha ido, «Esperar y subir» salta la espera. En marcha, **F** solicita la próxima parada y otra pulsación cancela el aviso. Con las puertas abiertas, **F** baja al momento.
- **Conducir el Surbus.** En el mapa, elige [L3 desde Carrefour](https://almeria3d.es/?lugar=30&vista=Conducir3), [L11 articulada](https://almeria3d.es/?lugar=30&vista=Conducir11), [L19 del Estadio](https://almeria3d.es/?lugar=74&vista=Conducir19), [L30 hacia el centro](https://almeria3d.es/?lugar=74&vista=Conducir30) o [microbús de la L1 en la Alcazaba](https://almeria3d.es/?lugar=0&vista=Conducir1). En cualquier parada con salidas usa **B** para elegir la línea y **Y** para ponerte al volante. Mantén **W** para cerrar puertas y acelerar. La dirección asistida sigue el carril y frena en la parada. Pulsa **Y** para abrir las puertas, espera a que suban y bajen los viajeros y mantén **W** para continuar.
- **Opciones al volante.** Con el Surbus o el taxi parados, **F** reúne en una lista bajar, abrir o cerrar puertas, recoger o dejar al pasajero, cambiar la asistencia y volver a la parada. Las teclas **Y**, **U** y **R** siguen haciendo lo mismo sin abrirla.
- **Dirección manual.** Pulsa **U** o gira con **A** y **D**. **S** frena y **Espacio** es el freno de mano: con el volante girado a más de 15 km/h la zaga del autobús se desliza unos grados y vuelve sola al soltarlo. Vuelve al carril en el sentido de la línea y pulsa **U** para retomar la ayuda. **R** vuelve a la última parada, **F** permite bajar y volver a subir junto a la puerta. Con **V** dos veces verás el salpicadero, la próxima parada, las puertas y los retrovisores. Los botones de la pantalla táctil ofrecen las mismas acciones.
- **Avisos de parada.** Al arrancar oirás la próxima parada, tanto en el asiento del conductor como entre los pasajeros. El autobús en modo asistido acciona los intermitentes y se detiene ante un semáforo en rojo. Si llevas el volante, mantén **W** para que se ponga en marcha al cambiar a verde.
- **Voz del GPS.** Con una ruta marcada en el coche, el taxi, la bici o el patinete, el navegador anuncia los giros y la salida de cada rotonda. Ambas voces funcionan sin conexión. Puedes activar cada una en **Esc → Ajustes** o silenciar el juego entero con **N**.
- **Planificar un viaje.** En **M → Todos los lugares → Paradas de Surbus**, busca una calle, una parada o una línea como «L3». Toca una parada, escoge el sentido y pulsa **Ver línea**. La línea azul recorre las paradas del autobús. La ruta amarilla te guía hasta el poste. **Ir a pie** te lleva allí con el autobús esperando.
- **Elegir dónde bajar.** A bordo del Surbus, abre **M → Próximas paradas**, escoge una y pulsa **Bajar en esta parada**. Cuando le toque, el aviso se activa y bajas a la acera. Para anularlo, elige esa misma parada y pulsa **Cancelar bajada**.
- **Al volante de un taxi.** Ve a **La Intermodal → Ir a pie** y pulsa **Y** junto a la fila, o usa el [acceso de taxista](https://almeria3d.es/?lugar=75&vista=Taxista). El primer pasajero quiere ir al Estadio. Al acelerar con **W**, la dirección te ayuda a salir de la fila. Si giras o das marcha atrás, tomas el control desde el primer metro. **M** permite cambiar el destino. Con el taxi detenido, **Y** deja salir al pasajero y vuelve a encender el piloto de taxi libre. Otra pulsación recoge al siguiente. El contador de kilómetros se reinicia al empezar el nuevo viaje. Para recuperar tu coche, usa **M → Carrefour Almería → Ir a pie**.
- **Taxi.** Ve a **Parada de taxis · La Intermodal → Ir a pie**. Pulsa **F** junto a la fila y elige **Ir en taxi** para abrir el mapa. Escoge una calle, un lugar o un punto, y pulsa **Ir en taxi**. El coche se detiene cerca del destino. Puedes interrumpir la carrera con **F**. El contador del salpicadero indica kilómetros. Las licencias y matrículas son ficticias.
- **Como pasajero**, pulsa **V** para alternar entre el asiento, el exterior y la ventanilla. Mira con el ratón, arrastra en pantalla táctil o usa las flechas. Mantén **Espacio** o el botón **×6** para acelerar el tiempo. En equipos lentos el avance se reduce para mantener la fluidez. **R** sale del vehículo junto a la calzada. Tu coche se queda donde lo dejaste.
- **Al volante**, prueba los intermitentes **Z** y **X**, las luces de emergencia **J** y los faros **L**. En primera persona puedes seguir el navegador del salpicadero, la marcha y la velocidad. Los tres retrovisores muestran lo que queda detrás. Un triángulo ámbar avisa si hay tráfico en el ángulo muerto.
- **Al aparcar**, mantén **S** para dar marcha atrás. La pantalla del salpicadero cambia a la cámara trasera y **A** y **D** mueven las guías. El pitido se acelera al acercarte a un obstáculo. Puedes silenciarlo desde **Esc → Ajustes → Aviso de marcha atrás**. Disponible en el coche y el taxi.

Las secuencias de paradas de 16 líneas sirven de base para el tráfico. Los recorridos se calculan sobre la red disponible y pueden terminar donde se corta el mapa. El selector indica las ubicaciones aproximadas añadidas a partir de los nombres de las paradas y las calles. Horarios, tiempos, ocupación y asignaciones de vehículos se simulan. Para viajar por la ciudad real consulta [Surbus](https://www.surbusalmeria.es/tiempos-de-espera/lineas).

## Si se interrumpe la imagen

Si aparece un mensaje de recuperación, deja los controles y espera. La partida queda en pausa mientras el navegador devuelve la imagen. Si el problema se repite, elige **Reintentar sin salir**. **Reabrir por software** abre de nuevo el juego desde el último guardado disponible. Los enlaces a lugares o actividades vuelven a su punto de partida.

Si se vuelve a abrir toda la página, prueba el mismo tramo sin grabar la pantalla y con **Estable** y **Ahorro** en pausa. Indica el modelo, la versión del sistema, el lugar, la acción y si llegaste a ver el mensaje de recuperación. [Más información sobre la recuperación](docs/estabilidad.md).

## Controles

| Tecla o gesto | Acción |
| --- | --- |
| W, A, S, D | Caminar, acelerar, frenar, dar marcha atrás y girar |
| Flechas | Avanzar y retroceder. A pie, las laterales giran la vista |
| Mayús | Correr o esprintar en bici |
| F o E | **F** para embarcar o dejar el piano. Ambas teclas permiten entrar y salir, sentarse y levantarse, usar los prismáticos, usar un vehículo, solicitar parada o acceder al Cable Inglés. En paradas, filas de taxis y al volante de un Surbus o un taxi parados abre la lista de opciones. A pie y lejos de todo ofrece traer el coche, sacar el patinete o abrir el mapa |
| G | Sacar o guardar el patinete. Hacer un kickflip en El Ocho. Pedal del [piano](#piano-del-auditorio) o regreso a pie tras la [travesía](#travesía-de-la-faluca). En los instrumentos de láminas, iniciar el [paseo de los pájaros](#el-paseo-de-los-pájaros). En los [circuitos caninos](#circuitos-caninos), salir con el GPS hacia el cine o el lago |
| I | Garaje y elección de coche |
| O | Cámara aérea del lugar actual o de la selección del mapa |
| Espacio | Freno de mano en coche, autobús, bici y patinete, saltar a pie o en monopatín, marcar el pulso del cuarteto, dar la orden de salto en los circuitos caninos, frenar o acelerar el tiempo como pasajero |
| R | Devolver la bici, recuperar el coche o salir de un atasco. En marcha pide una segunda pulsación. En los circuitos caninos y la faluca, volver a la salida. En el piano, escuchar o ensayar |
| V o C | Cambiar de cámara o ajustar los aumentos de los prismáticos. A bordo de la faluca hay cuatro vistas |
| Arrastrar con el ratón o el dedo | Mirar alrededor |
| Q | Mirar atrás |
| M | Abrir o cerrar el mapa |
| K | Guardar una captura del juego sin la interfaz. Al llegar a otra calle se completa el encuadre antes de guardar. |
| H | Ocultar o recuperar la interfaz |
| B | Ver la invitación de la [Crónica del Zapillo](#crónica-del-zapillo), repetir un diálogo, otra línea en una parada, timbre de bici y patinete, o claxon del coche |
| U | Piloto automático en la faluca, salir o repetir carrera, alternar la guía de El Ocho o activar la dirección asistida en bici, en patinete o en un Surbus |
| L | Luz del patinete o de la bici y faros del coche |
| Z, X, J | Intermitentes y luces de emergencia |
| T | Cambiar la hora |
| N | Activar o silenciar el sonido |
| Esc o P | Pausa y ajustes |

En **pantalla táctil**, usa la palanca izquierda para moverte o girar. Mientras la sujetas puedes frenar o cambiar de cámara con otro dedo. Para mirar alrededor mientras aceleras, arrastra un dedo sobre la escena y deja el otro en el pedal. Si dos dedos tocan la palanca, manda el primero hasta que lo levantes.

Al conducir, el faro enciende y apaga las luces. Las flechas del velocímetro ponen los intermitentes y el triángulo activa las luces de emergencia. Con **Pausa → Acelerar con la palanca**, empujarla hacia delante acelera y hacia atrás frena. Los pedales siguen disponibles. En horizontal, si solo ves el nombre del paseo y el paso actual junto al GPS, toca el paso para abrir la ficha.

En un **mando estándar**, usa la palanca izquierda para moverte, la derecha para mirar y los gatillos para acelerar y frenar. El botón inferior permite subir o bajar, el superior cambia de cámara y los centrales abren mapa y pausa. Los botones superiores sirven para correr y mirar atrás. Pulsa la palanca derecha para encender o apagar los faros y mantén pulsada la izquierda un instante para activar las luces de emergencia.

En la cruceta, pulsa arriba para sacar el patinete y abajo para tocar el timbre. A la izquierda haces lo mismo que con **Y** y a la derecha cambias la asistencia de dirección como con **U**. Al volante de tu coche, izquierda y derecha ponen los intermitentes.

Con el mapa, la pausa, la cartografía o el garaje abiertos, la cruceta o la palanca izquierda mueven la selección, el botón inferior la activa y el derecho cierra el panel. Con el mapa abierto, la palanca derecha lo desplaza y los gatillos acercan y alejan. En una lista desplegable o un deslizador, izquierda y derecha cambian el valor.

Si vuelves desde otra ventana, suelta los botones, los gatillos y las palancas para recuperar el control del mando. Si se desconecta mientras juegas con él, el juego se pone en pausa. La ayuda muestra los botones del mando que uses y vuelve a las teclas al usar el teclado o el ratón. Los mandos disponibles dependen del navegador.

El mando vibra al chocar, al caer de un salto y, más suave, al llegar al destino o descubrir un lugar, si tiene motores y el navegador lo admite. En un teléfono compatible, los golpes dan un toque breve de vibración. Se desactiva en **Pausa → Vibración**, visible con mando o pantalla táctil.

En **Pausa**, ajusta la hora, el ciclo de día y noche, el tráfico, la calidad y el color del coche. **Fotogramas → Automático** limita a 60 FPS en movimiento y baja a 30 a los seis segundos de reposo y a 15 al minuto. **Ahorro** limita a 30 FPS y baja a 15 en reposo. También puedes elegir un tope fijo de 60 o quitar el límite. En iPhone, Safari no ofrece pantalla completa a las páginas. Con la versión alojada usa **Compartir → Añadir a pantalla de inicio** y ábrela desde ese icono para jugar sin barras del navegador. Esa copia guarda su propia partida. Con **Pausa → Cámara estable**, la cámara no se sacude en los golpes ni se balancea al caminar. La casilla sale marcada si tu sistema tiene activada la opción de reducir el movimiento, que además quita las transiciones de la interfaz. Mientras juegas, el navegador mantiene la pantalla encendida si lo permite, también en un viaje largo en Surbus o con el mando. En pausa puede apagarse como siempre. La aplicación intenta guardar las preferencias, los descubrimientos y la posición en el navegador. Si lo dejas dentro de un edificio vuelves a su puerta, si viajabas en Surbus o taxi, de pasajero o al volante, sigues a pie donde iba el vehículo, en el mirador del Cable Inglés vuelves al tablero, y si estabas en la noria, al pie de ella. Debajo de los botones verás las distancias, los lugares descubiertos, las vías con nombre recorridas y las rutas guiadas completadas. Cada fila abre el mapa con lo que falta por recorrer. En **M → Rutas**, las que ya has terminado aparecen como completadas. El mapa muestra las calles con nombre visitadas y las que faltan. El progreso se guarda por origen y puede perderse si se borran los datos del navegador o se juega en modo privado.

En **Pausa → Gráficos → Automático**, el juego reduce el detalle cuando lleva varios segundos yendo lento. Si ya está en Fluido, reduce la resolución de la escena. Al volver a una zona más ligera recupera un paso cada vez que sostiene un buen ritmo durante unos 12 segundos con margen. Al quedarse en reposo se detiene el ajuste. Si quieres mantener siempre la misma calidad, elige Fluido, Equilibrado, Alto o Ultra. El límite de **Fotogramas** se elige por separado.

Si el juego se interrumpe o quieres grabar la pantalla, prueba **Pausa → Gráficos → Estable**. Dibujará con menos píxeles y texturas más pequeñas. Los edificios y las actividades siguen en su sitio. En el motor por software el cambio de tamaño de las texturas se aplica al volver a abrir. También puedes probar [Estable durante esta sesión](https://almeria3d.es/?estable) sin cambiar la preferencia guardada.

Si la página se ha vuelto a abrir sola, busca **Pausa → Diagnóstico de la partida** en la misma pestaña. Revisa el resumen y elige **Copiar informe** o **Descargar informe**. Solo se comparte si tú lo envías. Si lo mandas, viene bien contar qué estabas haciendo y si estabas grabando. No hace falta que vuelvas a grabar la pantalla. Cuando la pestaña se reabre varias veces sin aviso, puedes elegir cómo empezar antes de cargar la ciudad.

## Visitas interiores

### De la portada de La Voz al estudio de radio

Busca **Edificio Laura** para ver [la torre y la bandera](https://almeria3d.es/?real&offline&barrio=Cortijo%20Grande&vista=LaVoz) o **La Voz de Almería** para ir al [portal del 159 de la avenida del Mediterráneo](https://almeria3d.es/?real&offline&buscar=La%20Voz%20de%20Almer%C3%ADa). Pulsa **F**, **A** en el mando o el botón de entrar.

1. Atraviesa el marco de madera de [la redacción](https://almeria3d.es/?real&offline&plan=sala-1012). Acércate al [panel de la izquierda](https://almeria3d.es/?real&offline&plan=PortadaVoz) y pulsa **F**, **A** o el botón del periódico para elegir entre El Puche, plaza Galeno y Alcampo.
2. Sigue por el pasillo hasta la mesa de mezclas, detrás del cristal. Usa el mismo botón para dar el boletín o pararlo. Al encenderse **En el aire**, verás el texto y las barras de nivel. Prueba **V** para mirar de cerca los micrófonos.
3. Vuelve al panel para elegir otro tema. Para salir, aléjate del panel y de la mesa y pulsa el botón de la puerta.

El acceso directo al [estudio de SER Almería](https://almeria3d.es/?real&offline&plan=RadioAlmeria) empieza con El Puche. Los boletines son breves pistas del juego con voz sintética. Funcionan sin conexión y no usan el micrófono.

### Hacer la compra en Alcampo

Desde la [torre de Alcampo](https://almeria3d.es/?real&offline&lugar=23&vista=Alcampo), entra en el Centro Comercial Mediterráneo y sigue los carteles de la planta baja hasta la tienda 109. También puedes empezar en [los arcos del hipermercado](https://almeria3d.es/?real&offline&plan=Hipermercado). En el radar, los puntos amarillos indican qué te falta.

- Pulsa **F**, **A** en el mando o el botón de la cesta para ver la lista. Junto a un producto, el mismo botón lo coge o lo devuelve. Busca [los tomates a la izquierda](https://almeria3d.es/?real&offline&plan=Frescos), el aceite a la derecha y el pan al fondo.
- Con los tres artículos, vuelve a las cajas marcadas en verde. Puedes pagar **6,30 €** en cualquiera de las nueve. Espera a que salga el tique y recógelo en esa misma caja.
- Vuelve a la galería para salir. La cesta se vacía al terminar la compra o al dejar la sala. Los precios son ficticios.

### Del jardín de la Casa del Cine al proyector

En **M → Qué hacer → Paseos con GPS**, elige [Pérgolas del Cortijo Romero → Casa del Cine](https://almeria3d.es/?real&offline&plan=PaseoRomero). Cruza las pérgolas rojas, rodea la fuente y sube al porche. También puedes [aparcar en Camino Romero](https://almeria3d.es/?real&offline&lugar=18&coche) y continuar a pie por la verja junto al cartel del museo.

En el porche, pulsa **F**, **A** en el mando o el botón de interacción para entrar. Sube la escalera de mármol para ver el [jardín desde el mirador](https://almeria3d.es/?real&offline&plan=MiradorCine). Abajo, junto a la [chimenea](https://almeria3d.es/?real&offline&plan=ChimeneaCine), busca el paso a la sala de proyección.

En **Qué hacer → Cultura y miradores** puedes ir directamente a [Proyectar postales de Almería](https://almeria3d.es/?real&offline&plan=Postales). Cuando aparezca **Siguiente postal**, usa el mismo botón para cambiar de vista. Hay ocho. Cada una lleva el nombre del lugar y se queda en pantalla hasta que la pases. Para salir, aléjate del proyector y vuelve a pulsar el botón de interacción.

### Una parada en Casa Puga

En el mapa incluido, desde la calle de las Tiendas gira a la izquierda en Jovellanos. Al pasar Lope de Vega busca las dos macetas y el [rótulo blanco de Casa Puga](https://almeria3d.es/?real&offline&barrio=Centro&vista=CasaPuga). Acércate a la puerta de la derecha y pulsa **F**, **A** en el mando o el botón de entrar en la pantalla.

También puedes ir [directamente a la barra](https://almeria3d.es/?real&offline&plan=sala-1010) desde **M → Qué hacer → Café y descanso**. Sobre el grifo de porcelana, entre las baldas, está el año en que abrió la taberna. Avanza hasta el arco de ladrillo para ver el comedor. Reconocerás la puerta de vuelta a Jovellanos por el rótulo verde de salida.

### Escalada y CrossFit en Cortijo Grande

En **M → Qué hacer → Juegos y deporte** elige [Climbbox](https://almeria3d.es/?real&offline&plan=Escalada) o [CrossFit O3](https://almeria3d.es/?real&offline&plan=CrossFit). **Empezar** te coloca en el primer puesto. Con **Ruta GPS** llegas a la calle, entras con **F** y recorres la nave a pie.

- En el rocódromo, busca la presa rodeada por un aro. Sube con **← ↑ →** o **A W D** y baja un paso con **S**. Cada fallo añade dos segundos al reloj. Prueba las cuatro vías, desde Mónsul hasta la pared con cuerda de Calar Alto.
- En O3, elige una de las cuatro estaciones de la banda roja. Pulsa **Espacio** para empezar y vuelve a pulsar cuando la aguja llegue al verde. Si pierdes el ritmo espera a la siguiente vuelta.

Con **V** cambias de cámara, con **R** repites y con **F** vuelves a caminar. Las mejores marcas se conservan hasta que sales de la nave. Consulta los [controles de mando y pantalla táctil](docs/deporte.md).

### Estación, museos y comercios

En **Oliveros**, entra en el [vestíbulo de la estación](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Interior). Sigue recto y pulsa **F** junto a la otra puerta para pasar de la plaza al andén. A la derecha de la entrada de la plaza hay un [tren en miniatura](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Maqueta). Acércate a la palanca y pulsa **F**, **A** en el mando o el botón del tren en pantalla para pararlo o ponerlo en marcha. Con **V** puedes ver de cerca cómo giran las bielas.

Puedes recorrer los pasillos y la frutería del [hipermercado](docs/capturas/galInterior30.jpg), ver el coro y la girola de la [Catedral](docs/capturas/galInterior3.jpg) o bajar por el pasillo de butacas hasta el escenario del [Auditorio](docs/capturas/galInterior15.jpg). El radar cambia al plano de la sala. El GPS de la calle se reanuda al salir.

En el [Centro Comercial Mediterráneo](https://almeria3d.es/?lugar=23&vista=Interior), sube por la cinta de la izquierda y baja por la de al lado. Si sueltas **W** sobre la cinta, ella te lleva. En la planta de arriba puedes ir hasta las [taquillas de Kinépolis](https://almeria3d.es/?lugar=23&vista=Cines). En el mapa incluido, para bajar al aparcamiento, busca los ascensores azules en cualquiera de las dos plantas y pulsa **F**. Junto a una puerta de calle, **F** sale por esa puerta. En el resto de la galería te devuelve al acceso de entrada. Hay [capturas de las tiendas, la plaza de Barcelona y la antigua estación de autobuses](docs/galeria.html#grupo12).

Son modelos interpretados a partir de referencias. Las pinturas y tallas se han creado para el juego. La disposición de la tienda y las localidades del Auditorio es orientativa.

## Precisión y calles reales

La versión incluida arranca con el **callejero de OpenStreetMap del 17 de diciembre de 2026**. Contiene 10.164 trazados de vías y caminos, 2.286 nombres distintos y 48.562 polígonos de edificios y partes de edificios. Incluye cotas del terreno del IGN, suavizadas para el juego. En **M**, el botón de capas alterna entre el plano y la ortofoto. Los datos se pueden consultar en [Cartografía y créditos](docs/referencias.md).

Hemos completado las manzanas que quedaban vacías con modelos generados a partir de las alturas y trazas de los edificios de [la Dirección General del Catastro](https://www.catastro.hacienda.gob.es/webinspire/). Se han ajustado al ancho de las vías jugables. Los modelos del juego carecen de valor catastral. En las casas comunes las texturas, los colores y los detalles como persianas y balcones son aproximaciones.

Hay también un **plano aproximado** que puedes elegir en Cartografía. Combina puntos de referencia situados en coordenadas geográficas, trazados dibujados a mano y manzanas generadas. Tiene más detalle en el eje del Estadio, Carrefour, Trivium, Manuel Azaña, El Diezmo, Los Molinos, Nueva Andalucía, Padre Méndez y Regiones. La Goleta está ambientada en la Feria de agosto. La portada, La Pita y la Caseta Municipal se inspiran en las de 2026. La posición y el número de casetas y atracciones se adaptan al espacio de cada plano. Hay calles secundarias estimadas, edificios repetidos y accesos simplificados. La disposición de las obras de soterramiento y del Estadio puede variar con el tiempo.

Si se inicia una compilación sin cartografía, el juego puede descargar datos de [OpenStreetMap](https://www.openstreetmap.org/copyright) cuando hay conexión. Se puede seguir jugando durante la descarga. Comprueba en **M → Cartografía** qué plano está activo. La opción **Descargar calles reales** vuelve a intentarlo. El GPS usa la red activa y distingue los itinerarios a pie de los de coche.

Para sustituir voluntariamente el callejero, sigue estos pasos.

1. Descarga el [extracto provincial de Almería en formato OSM PBF](https://download.openstreetmap.fr/extracts/europe/spain/andalucia/almeria-latest.osm.pbf) de [OpenStreetMap France](https://download.openstreetmap.fr/extracts/europe/spain/andalucia/).
2. Arrastra el archivo al juego o entra en **M → Cartografía → Importar archivo**. También se admiten XML de OSM, JSON de Overpass con geometrías y el mapa comprimido que exporta el juego.
3. Al terminar, usa **Guardar juego con mapa** para descargar una copia del HTML con los datos incorporados. Abre esa copia para jugar sin volver a importarlos.

El recorte cubre la ciudad principal, desde San Telmo hasta La Cañada y la Universidad, entre 36,8111° y 36,8837° N y 2,5032° y 2,3783° O. No abarca todas las barriadas dispersas del término municipal. La versión con datos reales reproduce las vías y huellas disponibles en el extracto. La accesibilidad, las obras y la cobertura dependen de la fuente. Las alturas ausentes, los escaparates, las fachadas y el mobiliario se interpretan. Los monumentos se ajustan a las parcelas disponibles. Una calle puede quedar sin acceso o un modelo puede reducirse o desaparecer si entra en conflicto con un vial. No se garantiza cada calle ni una reproducción fotográfica de cada fachada. Este GPS es para el juego.

En una importación que carezca de relieve, **Descargar relieve** añade altitudes del terreno. También se puede importar la tesela [N36W003.hgt.gz](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N36/N36W003.hgt.gz). **Descargar vista aérea** añade una capa del PNOA para consultar en el mapa grande. El botón de capas permite alternarla. Los servicios externos reciben el recorte fijo de Almería o la petición del archivo provincial. El juego no necesita tu ubicación.

## Si tienes problemas

- **La imagen se ve poco nítida.** Activa la aceleración gráfica en el navegador y prueba el ajuste Alto o Ultra. Cuando WebGL 2 no está disponible, se usa un renderizador por software de menor resolución con iluminación simplificada.
- **Hay tirones.** Prueba Fluido o Equilibrado. Fluido acorta además la distancia a la que se dibujan los edificios singulares y el horizonte. También puedes reducir el tamaño de la ventana o desactivar el tráfico desde Pausa.
- **No se oye.** Haz clic en el juego o pulsa una tecla y comprueba la opción de sonido con **N**. Si oyes el motor, revisa «Avisos de parada» y «Voz del GPS» en **Esc**. Una parada de un mapa importado que tenga un nombre distinto se mostrará en pantalla sin locución.
- **El mapa se abre sobre una descarga anterior.** En Cartografía puedes cambiar entre el plano aproximado y los datos guardados. Para evitar la descarga automática en una sesión, abre [la versión sin descarga](https://almeria3d.es/?offline).
- **El enlace de la galería no funciona.** Conserva la carpeta `docs` al lado de `Almeria.html`. Si solo quieres trasladar el juego basta con copiar el HTML.

## Opciones para desarrollo

El juego distribuido se puede abrir sin Node. Con Node 22.23 o posterior, los lanzadores [Jugar.command](Jugar.command) para Linux y macOS y [Jugar.cmd](Jugar.cmd) para Windows intentan incorporar el mapa y abrir el navegador. Si dejas `almeria-latest.osm.pbf` en la raíz, el lanzador reconoce una copia nueva. Para desarrollar y ejecutar las pruebas se recomienda Node 22.23 o posterior.

```sh
npm run jugar
npm run jugar -- --offline
npm run mapa -- almeria-latest.osm.pbf
npm run mapa -- --descargar --relieve --ortofoto
```

Para reproducir el relieve local de 5 m, instala NumPy, SciPy, pyproj y rasterio en un entorno de Python. El segundo comando vuelve a escribir la cartografía empaquetada.

```sh
python3 tools/mdt.py mdt5.tif mdt.json --descargar
npm run mapa -- almeria-latest.osm.pbf --relieve --mdt mdt.json --ortofoto
```

Los complementos de edificios ya están incluidos en `src/manzanas-plan.js` y `src/alturas-plan.js`. El primero rellena huecos del plano y el segundo ajusta el número de plantas y modela los retranqueos de los edificios existentes. Si quieres regenerarlos tras actualizar el mapa municipal, usa un entorno de Python con NumPy, Shapely 2, lxml, pyproj y Pillow. El último generador opcional estima el tono de las azoteas en la ortofoto del IGN. El archivo municipal original se queda en `.cache/geo`. La compilación solo incluye los modelos simplificados para el juego.

```sh
python3 tools/manzanas.py --descargar --cache .cache/geo/buildmodel.jsonl
python3 tools/alturas.py
python3 tools/cubiertas.py --descargar
npm run build
```

El comando `mapa` guarda una copia compacta en `assets/almeria.json.gz` y actualiza `Almeria.html` si ya existe. Para modificar y volver a compilar el proyecto se utiliza esbuild.

```sh
npm ci
npm test
npm run build
npm start
```

El servidor de desarrollo utiliza [127.0.0.1 en el puerto 4173](http://127.0.0.1:4173/). La versión compilada se abre con doble clic incluso cuando no se permite iniciar el servidor.

## Créditos

En **Pausa → Créditos** encontrarás el [perfil de @manusoler](https://github.com/manusoler), el [repositorio](https://github.com/manusoler/almeria3d) y la licencia [Apache 2.0](LICENSE) del código propio junto a los [avisos de autoría](NOTICE). Con el mando, usa la cruceta para recorrer los enlaces y la palanca derecha para leer el texto completo.

Datos cartográficos © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright), disponibles bajo la [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Ortofoto PNOA MA y obra derivada de MDT05 © IGN, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) [scne.es](https://www.scne.es/). Consulta las [fuentes de la recreación](docs/referencias.md) y cómo se generaron las [texturas originales](docs/texturas.md).

## Comprobaciones de transporte

`npm run conduccion` comprueba que la carrocería y el remolque del autobús caben a lo largo de cada tramo. `npm run conduccion -- --trafico` prueba al volante siete salidas desde el mapa, incluidas las dos de la UAL. Admite `--linea 11 --parada 56`, `--calidad 0`, `--fps 20`, `--tramos 2` y `--detalle`. Añade `--todas` para conducir desde cada cabecera incluida en el mapa.

`npm run trayectos` simula un viaje hasta la siguiente parada para cada combinación de línea, sentido y parada de salida. También prueba los destinos de taxi desde la Intermodal. Usa la cartografía incluida y el motor de circulación del juego sin abrir una ventana. Puede tardar varios minutos.

Añade `--contactos` a cualquiera de las pruebas con tráfico para comprobar en cada fotograma si hay espacio alrededor del vehículo del jugador, incluso junto a los coches aparcados. Al bajar también se comprueba que el primer paso quede libre. Por ejemplo, `npm run conduccion -- --trafico --contactos` o `npm run trayectos -- --contactos --fps 30`. Si las carrocerías o los cuerpos se solapan más de un centímetro, la prueba indica con quién y en qué punto del recorrido.

Para comprobar una parte, usa `npm run trayectos -- --linea 3`, `npm run trayectos -- --parada 56` o `npm run trayectos -- --taxi`. Con `--detalle` se imprime el resultado individual. Las situaciones de tráfico cambian según la hora de la simulación y la calidad gráfica.
