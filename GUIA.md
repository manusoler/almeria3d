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

En **M → Lugares → Rincones de barrio** tienes una lista ordenada por distancia. Selecciona un rincón para verlo en el mapa, pedir la ruta GPS o ir directamente. En el mapa incluido hay 266 rincones y en el aproximado, 190. Los dos cubren los 34 barrios del juego.

- En el **Centro**, cruza la entrada de la [Escuela de Arte](https://almeria3d.es/?real&offline&barrio=Centro&vista=EscuelaArte) para llegar al claustro. En los [Refugios](https://almeria3d.es/?real&offline&barrio=Centro&vista=VestibuloRefugios), baja desde la pasarela y sigue las luces bajo el Paseo. Hay una despensa, un quirófano y una salida por General Tamayo.
- En **La Goleta**, pasa bajo la cola de la [ballena del parque](https://almeria3d.es/?real&offline&barrio=La%20Goleta&vista=Ballena). En **Nueva Andalucía**, prueba el [circuito con Nube](https://almeria3d.es/?real&offline&plan=Agility-Nube) en el parque Gloria Fuertes.
- En **Regiones Devastadas**, abre [Educación vial en patinete](https://almeria3d.es/?real&offline&plan=Autoescuela). Acelera para seguir las marcas. En cada una de las dos señales de stop, mantén pulsado el freno hasta completar la parada. Si giras, podrás conducir por tu cuenta.

Abre **M → Lugares** y cambia «Todos los lugares» por **Barrios**. Selecciona uno para ver la distancia, pedir una ruta GPS o viajar a pie o en coche. Cuando haya varias vistas, elige una y pulsa **Ir**. Cada barrio tiene un banco con vistas. Si vas andando, acércate por delante a un banco libre y pulsa **F** para sentarte. Para levantarte, vuelve a pulsar **F** o empieza a caminar.

Con el mando, baja hasta «Todos los lugares» y pulsa a la derecha para elegir **Barrios**. Pulsa **A** para entrar en la lista, usa arriba y abajo para recorrerla y confirma el barrio con **A**. Con izquierda y derecha cambias la vista y con **A** viajas a ella.

[![El escenario del Teatro Cervantes visto desde el palco](docs/capturas/galPalco.jpg)](https://almeria3d.es/?real&offline&barrio=Centro&vista=Palco)

### Cinco paseos por el centro

En la [galería del centro](docs/galeria.html#centro) puedes ampliar las fotos y empezar a jugar desde cada calle.

Para seguir las flechas, abre **M → Qué hacer → Paseos con GPS** y elige [Puerta de Purchena → Plaza Circular](https://almeria3d.es/?real&offline&plan=PaseoAlmeria) o [Diputación → San Nicolás](https://almeria3d.es/?real&offline&plan=PaseoReyes). **Empezar** te coloca al principio de la ruta. Si prefieres ir por tu cuenta hasta la salida, marca **Ruta GPS** y pulsa **F** al llegar. En el plano aproximado el segundo paseo termina en la vista de Reyes Católicos.

Para ver los colegios con el GPS, elige [Obispo Orberá → Jesuitinas](https://almeria3d.es/?real&offline&plan=PaseoColegios). En el mapa incluido son 1.066 m. Al pasar el Apolo, gira por San Leonardo y sigue los arcos de la Compañía de María hasta Terriza. Rodea la fuente de La Salle y baja por la Rambla junto al Celia Viñas hasta el Stella Maris. En el plano aproximado se llega a la Rambla por Orberá.

Si prefieres un paseo corto, [Compañía de María → Celia Viñas](https://almeria3d.es/?real&offline&plan=PaseoJavierSanz) baja por Javier Sanz. Son 244 m hasta la escalinata del instituto en el mapa incluido. Para volver, marca en el mapa el punto de partida.

Antes de salir de Purchena, acércate al [Kiosco Amalia](https://almeria3d.es/?real&offline&barrio=Centro&vista=Amalia), junto a los Refugios. Ponte al lado de una silla libre y pulsa **F**, **A** en el mando o **Tomar un americano** en la pantalla. La bebida rosa lleva leche, crema de cola, limón y canela. Prueba **V** hasta verla en primera persona. Para levantarte, vuelve a pulsar el botón de interacción. También puedes ir directo a la mesa desde **Qué hacer → Café y descanso → [Tomar un americano](https://almeria3d.es/?real&offline&plan=Americano)**.

Si marcas **Llegar en coche** para ir al Apolo, la EMMA o la vista del Mercado en Orberá, aparecerás junto al desvío de San Leonardo. Baja del coche y sigue el GPS por la acera de las taquillas. La línea cruza al otro lado por el paso de cebra para que puedas ver las fachadas desde enfrente.

- **De Purchena a la Circular.** Desde [el Cañillo](https://almeria3d.es/?real&offline&barrio=Centro&vista=Canillo) cruza hacia la [fuente de Puerta de Purchena](https://almeria3d.es/?real&offline&barrio=Centro&vista=FuentePurchena) y sigue el Paseo peatonal. A la derecha, mira las vitrinas de [Plaza Suizos](https://almeria3d.es/?real&offline&buscar=Plaza+Suizos) y busca el toldo rojo de [Coimbra](https://almeria3d.es/?real&offline&buscar=Coimbra). Puedes sentarte bajo las sombrillas. Más adelante, la casa rosa de [Druni](https://almeria3d.es/?real&offline&buscar=Druni) queda entre la torre de la Joyería León y los balcones del 24. En la esquina del [Edificio Goya](https://almeria3d.es/?real&offline&buscar=Edificio+Goya), mira los pilares en V y gira por Ricardos para encontrar el portal.

  Al llegar a la [plaza del Educador](https://almeria3d.es/?real&offline&barrio=Centro&vista=Educador), fíjate en el mirador curvo de Banesto. En la acera de enfrente se ven los balcones escalonados sobre el [BBVA](https://almeria3d.es/?real&offline&buscar=BBVA+Paseo). En la [Farmacia Plaza García](https://almeria3d.es/?real&offline&buscar=Farmacia+Plaza+Garc%C3%ADa) puedes subir por la rampa y bajar por los escalones. Las banderas del 41 señalan la otra esquina de Méndez Núñez. Por esa calle puedes pasar entre Don Regalón y la autoescuela, buscar a Williot y Misako en el 8 y seguir hasta [Gredecor](https://almeria3d.es/?real&offline&buscar=Gredecor). En el cruce con Reyes Católicos hay seis sillas libres en la terraza de [Chamberí](https://almeria3d.es/?real&offline&buscar=Chamber%C3%AD).

  De vuelta en el Paseo, en el 43, entra por [Gran Avenida](https://almeria3d.es/?real&offline&buscar=Gran%20Avenida) y pasa entre los escaparates de [Entrepitas](https://almeria3d.es/?real&offline&barrio=Centro&vista=GranAvenida) y Labella. La otra puerta da al 26 de Reyes Católicos. Sigue por el Paseo junto a DeWe hasta llegar al mirador azul. Pasado el cruce de Lachambre verás el [ficus centenario](https://almeria3d.es/?real&offline&barrio=Centro&vista=Ficus). Más abajo puedes subir a la terraza del [Círculo Mercantil](https://almeria3d.es/?real&offline&barrio=Centro&vista=CirculoMercantil). Para entrar al teatro, gira por Poeta Villaespesa. De vuelta en el Paseo, mira hacia arriba al cruzar General Tamayo. El [reloj de Unicaja](https://almeria3d.es/?real&offline&barrio=Centro&vista=RelojPaseo) marca la hora del juego. Busca el [Casino Cultural](https://almeria3d.es/?real&offline&barrio=Centro&vista=CasinoCultural) antes de llegar a la [plaza Circular](https://almeria3d.es/?real&offline&barrio=Centro&vista=FuenteCircular). Cruza Gerona para llegar al [Museo de Arte Doña Pakyta](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Pakyta). Puedes subir al porche por la escalera o por la rampa de la izquierda.
- **Por Obispo Orberá.** En el [quiosco de Troyano](https://almeria3d.es/?real&offline&buscar=Relojer%C3%ADa%20Troyano), compara la hora del escaparate con la del juego. Camina hacia [el Mercado Central](https://almeria3d.es/?real&offline&barrio=Centro&vista=MercadoOrbera). Frente al puesto de flores verás la fachada de la [Escuela Municipal de Música y Artes](https://almeria3d.es/?real&offline&barrio=Centro&vista=EMMA), con forma de teclado de piano. Si usas su enlace a pie, llegarás de noche para ver la terraza iluminada. Sube los seis peldaños, gira a la derecha bajo las aulas y baja por la rampa a Juan Lirola. Pasa junto al [quiosco de Las Llaves](https://almeria3d.es/?real&offline&buscar=Kiosko%20Las%20Llaves), frente al [Teatro Apolo](https://almeria3d.es/?real&offline&barrio=Centro&vista=Apolo). Cruza hasta las taquillas y pasa bajo la marquesina de cristal. La acera de la confitería te lleva a San Leonardo. Vuelve a cruzar Orberá. Sigue por la acera de Blanes y Calzados Eva hasta Navarro Rodrigo. Desde el quiosco de regalos se ven los arcos de la [Compañía de María](https://almeria3d.es/?real&offline&barrio=Centro&vista=CompaniaMaria). Continúa hasta el [portal del Goiânia](https://almeria3d.es/?real&offline&buscar=Edificio%20Goiania) y mira las franjas de color del lateral antes de doblar hacia la Rambla.
- **De Orberá al Celia Viñas.** Desde las guitarras de [Luis Gázquez](https://almeria3d.es/?real&offline&buscar=Luis%20G%C3%A1zquez), sigue la acera de los pares de Javier Sanz. Al llegar al 12, los paquetes de café de [XAXO](https://almeria3d.es/?real&offline&buscar=XAXO) dan la vuelta por Méndez Núñez. Cruza la bocacalle y sube los peldaños de la [Casa Sindical](https://almeria3d.es/?real&offline&barrio=Centro&vista=CasaSindical). Más abajo, al otro lado de Javier Sanz, está la escalinata del [instituto](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=CeliaVinas). Sigue la fachada hasta el [Indalo de la Puerta de la Vega](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=IndaloCelia). Desde la peana, mira hacia Rueda López para ver el chaflán de [Fantasía Italiana](https://almeria3d.es/?real&offline&buscar=Fantas%C3%ADa+Italiana). En coche puedes salir directamente a la Rambla. Para volver, gira por General Tamayo y sube por Reyes Católicos.
- **Rambla abajo.** Desde la [cascada del anfiteatro](https://almeria3d.es/?real&offline&barrio=Barrio%20Alto&vista=CascadaLateral), baja por las pérgolas hasta las [barras de calistenia](https://almeria3d.es/?real&offline&barrio=Barrio%20Alto&vista=Calistenia) y sigue por la acera de los impares. Al pasar Berenguel, los miradores blancos del [Marmía](https://almeria3d.es/?real&offline&buscar=Edificio+Marm%C3%ADa) enmarcan los estudios de Onda Cero. En el 99, el toldo de [Almerimóvil](https://almeria3d.es/?real&offline&buscar=Almerim%C3%B3vil) dobla hacia Alcalde Muñoz. Vuelve al andén para llegar a la [plaza de los Niños](https://almeria3d.es/?real&offline&barrio=Altamira&vista=PlazaRambla). En la [plaza de la Concordia](https://almeria3d.es/?real&offline&barrio=Altamira&vista=Concordia) puedes sentarte en el [Kiosco 18 de Julio](https://almeria3d.es/?real&offline&buscar=K18J) y rodear el balcón curvo de la biblioteca hasta la entrada de Santos Zárate. De vuelta en la [Rambla](https://almeria3d.es/?real&offline&barrio=Centro&vista=SantosZarate), busca [el ventanal del 100](https://almeria3d.es/?real&offline&buscar=Rambla+100), en la esquina de Poeta Paco Aquino. Bordea el [obelisco](https://almeria3d.es/?real&offline&barrio=Centro&vista=Obelisco) y baja hasta la fuente redonda. Entre Bibabuk y [La Salle](https://almeria3d.es/?real&offline&barrio=Altamira&vista=LaSalle) busca el [grupo de bronce del centenario](https://almeria3d.es/?real&offline&barrio=Altamira&vista=CentenarioSalle). Un poco más abajo, en el andén, está el [quiosco de las pipas](https://almeria3d.es/?real&offline&buscar=Pipas%20calientes). Por la acera del colegio, la franja oscura de las losas te lleva hasta [Surbús](https://almeria3d.es/?real&offline&buscar=Recarga%20bonob%C3%BAs) y la tapia verde de las pistas. Al doblar hacia Gregorio Marañón, mira la [pantalla del colegio](https://almeria3d.es/?real&offline&barrio=Altamira&vista=PabellonSalle). Pasado el cruce de Orberá, busca la [terraza de Vintage 54](https://almeria3d.es/?real&offline&buscar=Vintage%2054) frente a Valero Rivera. Desde el [mirador](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=MiradorRambla) se ve una de las fachadas del Celia Viñas. Al pie de las escaleras puedes sentarte en la [terraza de Gamberro](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Gamberro). Para encontrar la puerta principal rodea el instituto hasta [Javier Sanz](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=CeliaVinas). En la otra orilla de la Rambla, cruza la avenida de la Estación hasta [el chaflán de Vitaldent](https://almeria3d.es/?real&offline&buscar=Vitaldent+Estaci%C3%B3n). A la vuelta puedes sentarte frente al antiguo rótulo del Automóvil Club, en [el Portocarrero](https://almeria3d.es/?real&offline&buscar=Cafeter%C3%ADa+Portocarrero). De nuevo en la acera del Celia, busca hacia el mar la entrada azul del [Stella Maris de las Jesuitinas](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Jesuitinas). Sigue hasta la [estatua de la Caridad](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=CaridadUniversal) y cruza entre los dos vasos de la [cascada de la plaza de las Velas](https://almeria3d.es/?real&offline&barrio=Las%20Almadrabillas&vista=CascadaVelas). Al otro lado de la avenida está la [fuente de los 103 pueblos](https://almeria3d.es/?real&offline&barrio=Las%20Almadrabillas&vista=Pueblos).
- **Del Mercado a Reyes Católicos.** Desde el Paseo, entra en [Aguilar de Campoo](https://almeria3d.es/?real&offline&barrio=Centro&vista=AguilarCampoo) entre los escaparates de Sfera y la joyería. Mira hacia arriba a tu izquierda para ver los balcones semicirculares de la Casa de Pedro Plaza. Bajo la figura de la Abundancia, cruza la [portada del Mercado Central](https://almeria3d.es/?real&offline&lugar=14). Gira a la derecha en el cruce [entre los puestos](https://almeria3d.es/?real&offline&barrio=Centro&vista=NaveMercado) y sal hacia [Juan Leal](https://almeria3d.es/?real&offline&barrio=Centro&vista=JuanLeal). Frente a los toneles de El Quinto Toro puedes sentarte a tomar café junto a la fachada del palacio. Gira a la izquierda hacia los miradores del [Palacio de la Diputación](https://almeria3d.es/?real&offline&barrio=Centro&vista=Diputacion). Puedes subir la [escalinata de Navarro Rodrigo](https://almeria3d.es/?real&offline&barrio=Centro&vista=NavarroRodrigo) hasta la cancela. Si quieres dar un rodeo, sigue la acera del palacio hasta García Alix. Al otro lado de la óptica, busca los arcos de [Capri](https://almeria3d.es/?real&offline&buscar=Capri%2021) y sigue hasta [los cinco balcones del 28](https://almeria3d.es/?real&offline&barrio=Centro&vista=CasaNavarro28). Vuelve por la acera de [La Villa](https://almeria3d.es/?real&offline&buscar=La%20Villa%2018). Cruza junto a los arcos de Bolsos Carlos y baja por [Reyes Católicos](https://almeria3d.es/?real&offline&barrio=Centro&vista=ReyesCatolicos). A la izquierda, antes de Zaragoza, puedes entrar en el zaguán del 11 bajo las letras doradas de la ONCE. Enfrente, mira las vitrinas de [Pasitos](https://almeria3d.es/?real&offline&buscar=Calzados%20Pasitos), junto al portón de madera del 10. Busca la Librería Picasso antes del [cruce con Méndez Núñez](https://almeria3d.es/?real&offline&barrio=Centro&vista=MendezNunez), descansa en una terraza de Padre Santaella y cruza Rueda López hasta la [iglesia de San Nicolás](https://almeria3d.es/?real&offline&barrio=Centro&vista=SanNicolas). Frente a la capilla, fíjate en las casas bajas del 35 y el 39. Baja por la acera de [Copysur](https://almeria3d.es/?real&offline&buscar=Copysur) y gira a la izquierda hacia [General Tamayo, 8](https://almeria3d.es/?real&offline&buscar=Portal%20General%20Tamayo%208). En la siguiente esquina puedes volver a Rueda López por el tramo peatonal de Marqués de Comillas. A mitad de calle, entra en [Almericentro](https://almeria3d.es/?real&offline&barrio=Centro&vista=Almericentro). Frente a las rejas de [Casa Sevilla](https://almeria3d.es/?real&offline&buscar=Casa%20Sevilla) puedes tomar café. Los carteles verdes del patio te indican las salidas a las tres calles.
- **Por Rueda López.** Dobla en el [51 del Paseo](https://almeria3d.es/?real&offline&buscar=General%20%C3%93ptica) y busca el letrero negro de [Millenium Cómics](https://almeria3d.es/?real&offline&buscar=Millenium) sobre las dos vitrinas. Enfrente, sigue la marquesina granate del [Parrilla Pasaje](https://almeria3d.es/?real&offline&buscar=Parrilla%20Pasaje) hasta la sastrería Marín. Desde el chaflán del 6, mira hacia la [casa de Guillermo Langle](https://almeria3d.es/?real&offline&barrio=Centro&vista=CasaLangle). Los balcones se curvan por la izquierda y acaban en un mirador con rombos. Abajo, junto al estanco, está el portal del 7. A la derecha, el arco de Rosa Clará y los trajes de Drop Ceremonia dan al cruce de Reyes Católicos. Si cruzas de frente y sigues hasta [Flowers](https://almeria3d.es/?real&offline&buscar=Flowers), verás la heladería de la esquina de Javier Sanz.

En Reyes Católicos los toldos aparecen de junio a septiembre según el calendario del dispositivo. También puedes abrir la calle [con los toldos puestos](https://almeria3d.es/?real&offline&barrio=Centro&vista=ReyesCatolicos&toldos) o [a cielo abierto](https://almeria3d.es/?real&offline&barrio=Centro&vista=ReyesCatolicos&toldos=0) en cualquier mes.

Para rodear el colegio, sube por San Leonardo desde [Confecciones Guillén](https://almeria3d.es/?real&offline&buscar=Confecciones%20Guill%C3%A9n). A la derecha puedes descansar en un banco bajo los naranjos y ver las dos filas de arcos del colegio. Enfrente están las puertas del [centro de salud](https://almeria3d.es/?real&offline&buscar=Ambulatorio%20San%20Leonardo) y del portal del 7. Sigue por la acera del colegio hasta la [Casa de la Orden](https://almeria3d.es/?real&offline&buscar=San%20Leonardo%204). En la esquina de [Sanare](https://almeria3d.es/?real&offline&buscar=Sanare), gira a la derecha por Terriza. Fíjate en las rejas y el balcón de la [casa verde del 49](https://almeria3d.es/?real&offline&buscar=Terriza%2049). Al llegar a la Rambla, sigue a la derecha hacia [Aural](https://almeria3d.es/?real&offline&buscar=Aural), [Al.Cioccolato](https://almeria3d.es/?real&offline&buscar=Al.Cioccolato) y [Bibabuk](https://almeria3d.es/?real&offline&buscar=Bibabuk) para volver a Orberá.

En la acera de enfrente, las ventanas de colores de [Abakan](https://almeria3d.es/?real&offline&buscar=Abakan) marcan el giro hacia González Garbín. Si sigues los [balcones de forja](https://almeria3d.es/?real&offline&buscar=Portal%20Gonz%C3%A1lez%20Garb%C3%ADn%2032), llegarás a Juan Lirola. Si continúas por San Leonardo, verás el [Centro Láser](https://almeria3d.es/?real&offline&buscar=Centro%20L%C3%A1ser%20Almer%C3%ADa) en el cruce con Terriza.

Desde Reyes Católicos, gira por Minero hacia Javier Sanz. En la esquina con García Alix, entra en el [Café Cyrano](https://almeria3d.es/?real&offline&buscar=Caf%C3%A9%20Cyrano) por la puerta que da a Minero. Acércate a una de las cuatro sillas para tomar café o elige **Qué hacer → Café y descanso → [Un café entre libros](https://almeria3d.es/?real&offline&plan=CafeCyrano)**. Al salir, busca la banderola de [Picasso Cómics](https://almeria3d.es/?real&offline&buscar=Picasso%20C%C3%B3mics) en el 11 y los vinilos de [Discos Caverna](https://almeria3d.es/?real&offline&buscar=Discos%20Caverna) en el 14.

Junto a la Compañía de María hay una [parada de taxis en Orberá](https://almeria3d.es/?real&offline&barrio=Centro&vista=TaxiOrbera). También puedes ir a la de [General Tamayo](https://almeria3d.es/?real&offline&barrio=Centro&vista=TaxiTamayo), cerca del Paseo. Acércate al primer coche y pulsa **F** para elegir destino o **Y** para conducir.

### Más recorridos

En el mapa incluido puedes probar estos recorridos desde la [galería de los barrios](docs/galeria.html#barrios).

- **Casco histórico.** Recorre las cuatro galerías del [claustro de la Catedral](https://almeria3d.es/?real&offline&lugar=3&vista=Claustro) y baja por la escalera del muro sur. Al otro lado de la ronda puedes entrar en el [Museo de la Guitarra](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Interior). Sigue la guitarra suspendida hasta el [taller de la primera planta](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Taller) y cambia de escalera para subir a la sala de música.
- **[Tocar la guitarra](https://almeria3d.es/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Tocar).** Acércate al instrumento de la planta baja y pulsa **F**. Prueba las teclas **1 a 6** o desliza el dedo o el ratón sobre las cuerdas. Con **←** y **→** cambias de acorde. Pulsa **Espacio** o **↓** para rasguear, **↑** para invertir el sentido y **R** para hacer un arpegio. Toca el nombre del acorde para apagar las cuerdas y **F** para volver al museo. En el mando, la cruceta cambia de cuerda y acorde, **A** pulsa la cuerda, **X** rasguea, **Y** hace un arpegio y **B** te devuelve al museo.
- **Centro, Altamira y Barrio Alto.** Entra en el [Teatro Cervantes](https://almeria3d.es/?real&offline&barrio=Centro&vista=Interior) y sube por la escalera lateral hasta los palcos. La función dura 32 segundos y se repite. En el [Museo de Almería](https://almeria3d.es/?real&offline&barrio=Altamira&vista=Interior) rodea la columna de estratos y cambia de lado en la primera planta para seguir subiendo. En los [Depósitos de Santa Isabel](https://almeria3d.es/?real&offline&barrio=Barrio%20Alto&vista=Interior) puedes caminar entre las bóvedas por la pasarela central.
- **Ciudad Jardín.** Desde la [terraza del quiosco](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Quiosco), sigue el [paseo de las fuentes](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Plaza) hasta las [pérgolas del parque infantil](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Pergola). Descansa en el [banco de la plaza de España](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Banco) para ver el campanario de San Antonio de Padua y cruza hasta las [gradas del pórtico](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Portico) para escuchar el repique.
- **[Parque biosaludable](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Ejercicio).** Esta vista te lleva al esquí de fondo. También puedes probar el caminador, el timón y las ruedas a ambos lados de la fuente grande. Acércate desde el paseo y pulsa **F**, **A** en el mando o el botón de la pesa en pantalla. El movimiento empieza solo. Mantén **W** o **↑**, empuja la palanca izquierda hacia delante o desliza el control táctil hacia arriba para acelerar. Con **V** puedes ver las empuñaduras en primera persona. El contador suma una repetición por ciclo completo. Vuelve a pulsar el botón de interacción para frenar y bajar.
- **[Tomar un café](https://almeria3d.es/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Cafe).** Busca una mesa libre en la terraza del quiosco y acércate a una silla por el lado opuesto al poste de la sombrilla. Pulsa **F**, **A** en el mando o el botón de la taza. Para levantarte, vuelve a pulsar o empieza a caminar. Si estás a mitad del sorbo, la protagonista dejará primero la taza en el plato.
- **Oliveros.** En la antigua estación, el [reloj de la vidriera](https://almeria3d.es/?real&offline&lugar=8&vista=Reloj) marca la hora del juego. Rodea el edificio y sigue las columnas de hierro por el [andén cubierto](https://almeria3d.es/?real&offline&lugar=8&vista=Anden). Puedes sentarte entre los carros de equipaje. Para volver hacia la Rambla, busca [Hermanos Machado, 27](https://almeria3d.es/?real&offline&buscar=Hermanos+Machado+27). Baja la rampa de la Diputación y sigue la hilera de árboles de General Moscardó hasta el portón de las Jesuitinas. Enfrente, sigue los arcos del [Liceo](https://almeria3d.es/?real&offline&buscar=Liceo) hasta los bancos de la [plaza Doctor Antonio Villaespesa](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=PlazaVillaespesa). Cruza Artés de Arcos para ver [El Aplauso](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Aplauso) en la plaza del Vicario. Puedes rodear el jardín por los bancos de color cobre y tomar un café en las mesas de madera junto a la palmera. Desde el [4 de José Artés de Arcos](https://almeria3d.es/?real&offline&buscar=Portal+Jos%C3%A9+Art%C3%A9s+de+Arcos+4), sigue las bandas de color salmón hasta la esquina de Maes y dobla hacia [Mercería Lilas](https://almeria3d.es/?real&offline&buscar=Mercer%C3%ADa+Lilas) y Dos-D Fotógrafos en la Carrera de los Picos.
- **Parques de barrio.** Elige «Columpiarse en el parque» en [El Diezmo](https://almeria3d.es/?real&offline&barrio=El%20Diezmo&vista=Columpio), [La Loma](https://almeria3d.es/?real&offline&barrio=La%20Loma&vista=Columpio), [Nueva Andalucía](https://almeria3d.es/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=Columpio), [Piedras Redondas](https://almeria3d.es/?real&offline&barrio=Piedras%20Redondas&vista=Columpio) o [San Miguel](https://almeria3d.es/?real&offline&barrio=San%20Miguel&vista=Columpio). También puedes acercarte por delante a un asiento individual y pulsar **F**, **A** o el botón táctil del columpio. Usa la misma acción para frenar y bajarte. Con movimiento reducido la cámara queda estable durante el balanceo.
- **El Puche.** Rodea el [Molino de la Torre](https://almeria3d.es/?real&offline&barrio=El%20Puche) hasta la [acequia de la Roa](https://almeria3d.es/?real&offline&barrio=El%20Puche&vista=Acequia) o entra en la [sala de molienda](https://almeria3d.es/?real&offline&barrio=El%20Puche&vista=Interior). Acércate al volante rojo. Pulsa **F**, **A** en el mando o el botón del volante para cerrar la compuerta. Fíjate en las ruedas bajo las piedras y vuelve a pulsar para abrirla. Al alejarte del volante, la misma acción te devuelve a la calle.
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

También puedes iniciar [el paseo por Restoy](https://almeria3d.es/?real&offline&plan=Restoy) desde **Qué hacer → Paseos con GPS**. Sigue las flechas por las aceras y los pasos de peatones hasta la [Puerta de Sol](https://almeria3d.es/?real&offline&barrio=Plaza%20de%20Toros). Atraviesa el túnel y sal a la arena. Desde el [ruedo](https://almeria3d.es/?real&offline&barrio=Plaza%20de%20Toros&vista=Ruedo), pulsa **F**, **A** en el mando o el botón del GPS para regresar al mercado. El recorrido mide 598 m en el mapa incluido y 418 m en el plano aproximado.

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

Los enlaces de esta sección y de la galería dejan a salvo tu posición guardada. El [plano aproximado](https://almeria3d.es/?local&offline) también ofrece una llegada y un banco por barrio. Las ubicaciones se adaptan al trazado disponible. La lista de descubrimientos sigue teniendo 79 lugares.

## Primer paseo

1. Pulsa **F** al lado del coche. Avanza con **W** y gira con **A** y **D**. Mantén **S** para frenar y dar marcha atrás. Pulsa **V** dos veces para ver el salpicadero.
2. Pulsa **M** o toca el radar. En **Lugares**, abre el desplegable «Todos los lugares» y elige **Carrefour y Estadio**. Prueba «Nueva Andalucía y Regiones» y «El Diezmo y Los Molinos».
3. Escribe «Anexo» o pulsa su punto o su nombre en el plano. **Ruta GPS** dibuja el camino desde donde estás. **Ir a pie** o **Ir en coche** te llevan allí al momento.
4. En **M → Rutas** elige «El Estadio y el Anexo» para seguir varias paradas en orden. También puedes iniciar «De Carrefour a las Trivium» o «Paseo por Nueva Andalucía». Hay diecinueve rutas. Las cuatro últimas recorren el centro hasta la Estación y el Cable Inglés, la Hoya y el cerro de San Cristóbal, el camino al faro de San Telmo y la zona de Torrecárdenas.
5. En el Estadio, llega a pie y sigue recto por el túnel de Tribuna hasta el césped. También se puede recorrer la pista azul del Anexo y atravesar el Palacio de los Juegos Mediterráneos.
6. Para entrar en **Carrefour**, camina recto desde el aparcamiento. Cuando aparezca «Entrar», pulsa **F**. Pruébalo también en la puerta de la plaza de la Catedral y en la entrada principal del Auditorio Maestro Padilla. Una vez dentro, pulsa **F** para salir. El coche se queda fuera.
7. Si quieres llegar enseguida, busca uno de esos lugares en **M** y toca **Entrar**. En el Estadio hay un botón **Salir al césped**. El Palacio, el Moisés Ruiz y el mercado de Regiones también tienen accesos directos.
8. Prueba «Del Estadio a la Feria» para recorrer La Goleta. Busca **Recinto Ferial** y pulsa **Ver la Feria de noche** para iluminar la portada. Llega andando a la taquilla de la noria o elige **Subir a la noria** en el mapa. **V** cambia entre tres vistas y **F** permite bajar antes de los 45 segundos que dura la vuelta.
9. En **Club Natación**, sigue recto bajo el cartel de la entrada para pasar a la piscina de 25 metros. El mapa también incluye el acceso directo a la piscina cubierta.

Al salir de Carrefour, las barreras del lado oeste se levantan al acercarse. En **M → Gasolinera Carrefour → Ir en coche** avanza con **W** para cruzar el túnel de lavado. Puedes parar con **Espacio** o usar **V** para ver el agua y los rodillos desde el asiento. El túnel se incluye en el mapa de la ciudad.

En el mapa incluido puedes [entrar en coche al aparcamiento de Alcampo](https://almeria3d.es/?lugar=23&vista=Parking). Mantén **W** hasta cruzar la entrada azul. Dentro hay señales de salida, columnas por colores y un límite automático de 20 km/h. Aparca junto a los ascensores y pulsa **F** para bajar del coche. Acércate a la puerta azul «Centro Comercial» y pulsa de nuevo **F** para subir. Para salir en coche, marca otro destino en el GPS y sigue las flechas verdes. El GPS también te guía hasta la calle desde el aparcamiento del tenis de Los Molinos.

Para visitar el **Paseo de Almería** o el **Mercado Central** en el mapa incluido, marca **Ruta GPS**. En coche llegarás a la calle Reyes Católicos para el Paseo o a González Garbín para el Mercado. Cuando veas «Aparca y sigue a pie», detente y pulsa **F**. El GPS conserva el destino y te guía hasta la entrada. En las rutas de varias paradas puedes seguir conduciendo hasta la siguiente.

Si aparcaste a mano en los antiguos accesos de Conde Ofalia o de la Rambla Obispo Orberá y el GPS indica «Calle sin salida», pulsa **R**, **X** en el mando o **Pausa → Recuperar coche**. Volverás a la calle de acceso con la ruta al mismo destino.

La [galería](docs/galeria.html) permite ampliar las fotos y empezar en sus ubicaciones. Marca «Llegar en coche» para aparecer en la calle de acceso. Los enlaces especiales de la galería solo cambian la salida de esa visita y no alteran la partida guardada. Vuelve a abrir el archivo principal para continuar donde la dejaste.

En los puntos con varios accesos, elige una opción en el desplegable y pulsa **Ir**. En **Carrefour** puedes salir en patinete, subir directamente a la L3 o la L11 o probar el túnel de lavado. En el [Parque del Andarax](https://almeria3d.es/?lugar=21), cruza la pasarela de madera hasta la isla, o elige el acceso del [templete](https://almeria3d.es/?lugar=21&vista=Templete). En el [Parque de las Familias](https://almeria3d.es/?lugar=12), sube a la [colina de los toboganes](https://almeria3d.es/?lugar=12&vista=Colina) o visita los surtidores iluminados.

Puedes saltar a la [zona norte desde la galería](docs/galeria.html#grupo13). En el [Juan Rojas](https://almeria3d.es/?lugar=26&vista=TunelRojas) avanza desde el túnel de Preferencia hasta el césped o [sube a la grada](https://almeria3d.es/?lugar=26&vista=EscaleraRojas). En el [hospital Torrecárdenas](https://almeria3d.es/?lugar=24) puedes recorrer el exterior de los edificios, incluidas las entradas del [Materno Infantil](https://almeria3d.es/?lugar=24&vista=Materno) y las [ambulancias del 061](https://almeria3d.es/?lugar=24&vista=Ambulancias).

En el [Centro Comercial Torrecárdenas](https://almeria3d.es/?lugar=25&vista=PaseoCine) mantén **W** para entrar a la galería a pie. También puedes [subir por la escalera exterior](https://almeria3d.es/?lugar=25&vista=CineEscalera), ver la [plaza de noche](https://almeria3d.es/?lugar=25&vista=CinePlaza) y [recorrer el aparcamiento en coche](https://almeria3d.es/?lugar=25&coche). La distribución de los pasajes es aproximada. Los locales y cines se ven desde fuera.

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

## Del Carrefour al Estadio en patinete

Elige **M → Carrefour Almería → Patinete al Estadio por Manuel Azaña · 2,3 km → Ir** o abre [la salida directa](https://almeria3d.es/?lugar=30&vista=PatineteEstadio). Aparecerás en el carril bici de la avenida del Mediterráneo, al lado del Parque Carrefour. Mantén **W** o el acelerador táctil. La dirección asistida toma el desvío de Manuel Azaña y sigue por las Trivium hasta la explanada sur del Estadio. El GPS indica cuánto queda. Suelta el acelerador para ir más despacio, toca el timbre con **B** y pulsa **F** para frenar y bajar. **U** conmuta la asistencia y puedes tomar el control girando.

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

## En bicicleta

Busca **M → Lugares → Bicicletas** o escribe «aparcabicis» en el mapa. Acércate a la bici que quieras y pulsa **F**, **A** en el mando o el botón de la bici. En un soporte compartido, **G** saca el patinete. También puedes salir desde [Nueva Andalucía](https://almeria3d.es/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=Bicicleta) o usar **Qué hacer → Coger una bicicleta** para empezar ya montado.

En el centro puedes recoger una bici entre el Cañillo y el Paseo, junto a la entrada de [Aguilar de Campoo](https://almeria3d.es/?real&offline&buscar=Bicicletas+Aguilar+de+Campoo) o al pie del obelisco de [Reina Regente](https://almeria3d.es/?real&offline&buscar=Bicicletas+Reina+Regente). La fila de las Velas queda entre los parterres y el carril bici.

| Acción | Teclado | Mando | Pantalla |
|---|---|---|---|
| Pedalear y girar | W, A y D | RT y palanca izquierda | ↑ y palanca |
| Esprintar | Mayús + W | LB + RT | Esprint |
| Frenar y retroceder | S | LT | ↓ |
| Frenar sin retroceder | Espacio | B | Freno |
| Timbre | B | ↓ | Campanilla |
| Luz | L | Pulsar la palanca derecha | Faro |
| Seguir el carril bici | U | → | Seguir carril |
| Cambiar de vista | V | Y | Cámara |
| Bajar o volver a montar | F | A | Caminar o bicicleta |

Al bajar en marcha, la bici frena primero. Junto a cualquier aparcabicis se devuelve el préstamo. En otro sitio, la bici queda a tu lado si hay espacio libre fuera de la calzada. Si coincide con la entrada de un edificio, elige entre entrar y volver a montar. Para devolverla desde el sillín, pulsa **R**. Al cerrar el juego durante un paseo en bici se guardan la posición y la luz. La vuelta empieza en reposo.

## Transporte

[Elige un vehículo en la galería](docs/galeria.html#grupo10) o mira [seis capturas de la conducción](docs/conductor.jpg).

Desde **M → Lugares → Todos los lugares → Transporte** hay accesos directos. El tráfico debe estar activo para viajar como pasajero.

**Si rozas otro vehículo**, suelta el acelerador y gira hacia el hueco libre. Un roce lateral permite seguir avanzando. Ante un obstáculo de frente, mantén **S**, **LT** o **↓** para frenar y retroceder. Si un coche está pegado detrás, mantén pulsado el control de marcha atrás. El conductor puede dejarte unos dos metros de margen si tiene sitio. Los peatones y quienes van en bici, en patinete o con un carrito también buscan un hueco a un lado. Funciona en coche, en bici y en patinete.

Si al aparecer dos vehículos ya se solapan, el juego los separa poco a poco por el lado libre. Esa corrección no suma distancia al recorrido.

- **Patinete eléctrico.** Pulsa **G** a pie en el exterior o elige **Patinete · Avenida del Mediterráneo → En patinete**. Acelera con **W**, gira con **A** y **D**, frena con **S** o **Espacio** y toca el timbre con **B** para avisar a los peatones que tienes delante. Pulsa **G** o **F** para detenerte y bajar. Con **L** o el botón del faro puedes iluminar el carril. El GPS da preferencia al carril bici. Hay otros patinetes circulando.
- **Recoger un patinete.** En **M → Carrefour Almería** elige [Coger patinete junto a los carros](https://almeria3d.es/?lugar=30&vista=Recogida) y pulsa **Ir**. Acércate a uno de los tres patinetes, míralo y pulsa **F**. Vuelve a pulsar **F** para frenar y bajar. Si hay espacio, podrás dejarlo a tu lado y cogerlo de nuevo. Si el paso es estrecho, vuelve a su soporte. El filtro **Patinetes** del mapa muestra los 176 puntos del mapa incluido. También puedes buscar [Patinetes Manuel Azaña](https://almeria3d.es/?buscar=Patinetes+Manuel+Aza%C3%B1a).
- **Seguir carril.** En los tramos con carril bici independiente, orienta el patinete o la bici en el sentido de marcha y pulsa **U** o **Seguir carril**. Mantén **W** para acelerar. La dirección toma las curvas y reduce la velocidad con el tráfico y al final del tramo. En bifurcaciones, intenta seguir el GPS si continúa por el carril bici. Gira a mano o pulsa **U** para recuperar el control.
- **Surbus.** Ve a **Parque Carrefour → Ir a pie** para ver la L3. Elige **Ver la L11 articulada** para la otra línea. En **Estadio Mediterráneo** están la L19 hacia Universidad Norte y la L30 hacia el centro. En la parada, **F** abre una lista corta con las opciones disponibles: subir, conducir esa línea o pasar a otra. Elige con **W** y **S** y acepta con **F**. **Esc** la cierra. **B** e **Y** siguen funcionando como atajos sin abrir la lista y los botones de la pantalla táctil actúan directamente. Si ya se ha ido, «Esperar y subir» salta la espera. En marcha, **F** solicita la próxima parada y otra pulsación cancela el aviso. Con las puertas abiertas, **F** baja al momento.
- **Conducir el Surbus.** En el mapa, elige [L3 desde Carrefour](https://almeria3d.es/?lugar=30&vista=Conducir3), [L11 articulada](https://almeria3d.es/?lugar=30&vista=Conducir11), [L19 del Estadio](https://almeria3d.es/?lugar=74&vista=Conducir19), [L30 hacia el centro](https://almeria3d.es/?lugar=74&vista=Conducir30) o [microbús de la L1 en la Alcazaba](https://almeria3d.es/?lugar=0&vista=Conducir1). En cualquier parada con salidas usa **B** para elegir la línea y **Y** para ponerte al volante. Mantén **W** para cerrar puertas y acelerar. La dirección asistida sigue el carril y frena en la parada. Pulsa **Y** para abrir las puertas, espera a que suban y bajen los viajeros y mantén **W** para continuar.
- **Opciones al volante.** Con el Surbus o el taxi parados, **F** reúne en una lista bajar, abrir o cerrar puertas, recoger o dejar al pasajero, cambiar la asistencia y volver a la parada. Las teclas **Y**, **U** y **R** siguen haciendo lo mismo sin abrirla.
- **Dirección manual.** Pulsa **U** o gira con **A** y **D**. **Espacio** frena. Vuelve al carril en el sentido de la línea y pulsa **U** para retomar la ayuda. **R** vuelve a la última parada, **F** permite bajar y volver a subir junto a la puerta. Con **V** dos veces verás el salpicadero, la próxima parada, las puertas y los retrovisores. Los botones de la pantalla táctil ofrecen las mismas acciones.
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
| Espacio | Saltar a pie o en monopatín, marcar el pulso del cuarteto, dar la orden de salto en los circuitos caninos, frenar o acelerar el tiempo como pasajero |
| R | Devolver la bici, recuperar el coche o salir de un atasco. En marcha pide una segunda pulsación. En los circuitos caninos y la faluca, volver a la salida. En el piano, escuchar o ensayar |
| V o C | Cambiar de cámara o ajustar los aumentos de los prismáticos. A bordo de la faluca hay cuatro vistas |
| Arrastrar con el ratón o el dedo | Mirar alrededor |
| Q | Mirar atrás |
| M | Abrir o cerrar el mapa |
| K | Guardar una captura del juego sin la interfaz. Al llegar a otra calle se completa el encuadre antes de guardar. |
| H | Ocultar o recuperar la interfaz |
| B | Repetir un diálogo, otra línea en una parada, timbre de bici y patinete, o claxon del coche |
| U | Piloto automático en la faluca, salir o repetir carrera, alternar la guía de El Ocho o activar la dirección asistida en bici, en patinete o en un Surbus |
| L | Luz del patinete o de la bici y faros del coche |
| Z, X, J | Intermitentes y luces de emergencia |
| T | Cambiar la hora |
| N | Activar o silenciar el sonido |
| Esc o P | Pausa y ajustes |

En móvil, usa la palanca izquierda y los botones de pantalla. Gira el dispositivo para ampliar la vista. Al conducir, el botón del faro junto al velocímetro enciende y apaga las luces, y las dos flechas del velocímetro ponen los intermitentes. El triángulo de arriba enciende las luces de emergencia. Con **Pausa → Acelerar con la palanca**, empujarla hacia delante acelera y hacia atrás frena. Los pedales siguen disponibles. En un mando estándar, usa la palanca izquierda para moverte, la derecha para mirar y los gatillos para acelerar y frenar. El botón inferior permite subir o bajar, el superior cambia de cámara y los centrales abren mapa y pausa. Pulsa arriba en la cruceta para sacar el patinete y abajo para tocar el timbre. Con la cruceta a la izquierda haces lo mismo que con **Y** y a la derecha cambias la asistencia de dirección como con **U**. Al volante de tu coche, izquierda y derecha ponen los intermitentes. Pulsar la palanca derecha enciende o apaga los faros, y mantener pulsada la izquierda un instante, las luces de emergencia. Los botones superiores sirven para correr y mirar atrás. Con el mapa, la pausa, la cartografía o el garaje abiertos, la cruceta o la palanca izquierda mueven la selección, el botón inferior la activa y el derecho cierra el panel. Con el mapa abierto, la palanca derecha lo desplaza y los gatillos acercan y alejan. En una lista desplegable o un deslizador, izquierda y derecha cambian el valor. Si el mando se desconecta mientras juegas con él, el juego se pone en pausa. El mando vibra al chocar, al caer de un salto y, más suave, al llegar al destino o descubrir un lugar, si tiene motores y el navegador lo admite. En un teléfono compatible, los golpes dan un toque breve de vibración. Se desactiva en **Pausa → Vibración**, visible con mando o pantalla táctil. Mientras juegas con el mando, la barra de ayuda y los botones en pantalla muestran sus botones en lugar de las teclas. Vuelven a las teclas al usar el teclado o el ratón. Los mandos disponibles dependen del navegador.

En **Pausa**, ajusta la hora, el ciclo de día y noche, el tráfico, la calidad y el color del coche. **Fotogramas → Automático** limita a 60 FPS en movimiento y baja a 30 a los seis segundos de reposo y a 15 al minuto. **Ahorro** limita a 30 FPS y baja a 15 en reposo. También puedes elegir un tope fijo de 60 o quitar el límite. En iPhone, Safari no ofrece pantalla completa a las páginas. Con la versión alojada usa **Compartir → Añadir a pantalla de inicio** y ábrela desde ese icono para jugar sin barras del navegador. Esa copia guarda su propia partida. Con **Pausa → Cámara estable**, la cámara no se sacude en los golpes ni se balancea al caminar. La casilla sale marcada si tu sistema tiene activada la opción de reducir el movimiento, que además quita las transiciones de la interfaz. Mientras juegas, el navegador mantiene la pantalla encendida si lo permite, también en un viaje largo en Surbus o con el mando. En pausa puede apagarse como siempre. La aplicación intenta guardar las preferencias, los descubrimientos y la posición en el navegador. Si lo dejas dentro de un edificio vuelves a su puerta, si viajabas en Surbus o taxi, de pasajero o al volante, sigues a pie donde iba el vehículo, en el mirador del Cable Inglés vuelves al tablero, y si estabas en la noria, al pie de ella. Debajo de los botones verás las distancias, los lugares descubiertos, las vías con nombre recorridas y las rutas guiadas completadas. Cada fila abre el mapa con lo que falta por recorrer. En **M → Rutas**, las que ya has terminado aparecen como completadas. El mapa muestra las calles con nombre visitadas y las que faltan. El progreso se guarda por origen y puede perderse si se borran los datos del navegador o se juega en modo privado.

## Visitas interiores

### Escalada y CrossFit en Cortijo Grande

En **M → Qué hacer → Juegos y deporte** elige [Climbbox](https://almeria3d.es/?real&offline&plan=Escalada) o [CrossFit O3](https://almeria3d.es/?real&offline&plan=CrossFit). **Empezar** te coloca en el primer puesto. Con **Ruta GPS** llegas a la calle, entras con **F** y recorres la nave a pie.

- En el rocódromo, busca la presa rodeada por un aro. Sube con **← ↑ →** o **A W D** y baja un paso con **S**. Cada fallo añade dos segundos al reloj. Prueba las cuatro vías, desde Mónsul hasta la pared con cuerda de Calar Alto.
- En O3, elige una de las cuatro estaciones de la banda roja. Pulsa **Espacio** para empezar y vuelve a pulsar cuando la aguja llegue al verde. Si pierdes el ritmo espera a la siguiente vuelta.

Con **V** cambias de cámara, con **R** repites y con **F** vuelves a caminar. Las mejores marcas se conservan hasta que sales de la nave. Consulta los [controles de mando y pantalla táctil](docs/deporte.md).

### Estación, museos y comercios

En **Oliveros**, entra en el [vestíbulo de la estación](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Interior). Sigue recto y pulsa **F** junto a la otra puerta para pasar de la plaza al andén. A la derecha de la entrada de la plaza hay un [tren en miniatura](https://almeria3d.es/?real&offline&barrio=Oliveros&vista=Maqueta). Acércate a la palanca y pulsa **F**, **A** en el mando o el botón del tren en pantalla para pararlo o ponerlo en marcha. Con **V** puedes ver de cerca cómo giran las bielas.

Puedes recorrer los pasillos y la frutería del [hipermercado](docs/capturas/galInterior30.jpg), ver el coro y la girola de la [Catedral](docs/capturas/galInterior3.jpg) o bajar por el pasillo de butacas hasta el escenario del [Auditorio](docs/capturas/galInterior15.jpg). El radar cambia al plano de la sala. El GPS de la calle se reanuda al salir.

En [Centro Comercial Mediterráneo](https://almeria3d.es/?lugar=23&vista=Interior), sube por la cinta de la izquierda y baja por la de al lado. Si sueltas **W** sobre la cinta, ella te lleva. En la planta de arriba puedes ir hasta las [taquillas de Kinépolis](https://almeria3d.es/?lugar=23&vista=Cines). Para bajar al aparcamiento, busca los ascensores azules en cualquiera de las dos plantas y pulsa **F**. Junto a una puerta de calle, **F** sale por esa puerta. En el resto de la galería te devuelve al acceso de entrada. Hay [capturas de las tiendas, la plaza de Barcelona y la antigua estación de autobuses](docs/galeria.html#grupo12).

Son modelos interpretados a partir de referencias. Las pinturas y tallas se han creado para el juego. La disposición de la tienda y las localidades del Auditorio es orientativa.

## Precisión y calles reales

La versión incluida arranca con el **callejero de OpenStreetMap del 17 de diciembre de 2026**. Contiene 10.164 trazados de vías y caminos, 2.286 nombres distintos y 48.562 polígonos de edificios y partes de edificios. Incluye cotas del terreno del IGN, suavizadas para el juego. En **M**, el botón de capas alterna entre el plano y la ortofoto. Los datos se pueden consultar en [Cartografía y créditos](docs/referencias.md).

Hemos completado las manzanas que quedaban vacías con modelos generados a partir de las alturas y trazas de los edificios de [la Dirección General del Catastro](https://www.catastro.hacienda.gob.es/webinspire/). Se han ajustado al ancho de las vías jugables. Los modelos del juego carecen de valor catastral. En las casas comunes las texturas, los colores y los detalles como persianas y balcones son aproximaciones.

Hay también un **plano aproximado** que puedes elegir en Cartografía. Combina puntos de referencia situados en coordenadas geográficas, trazados dibujados a mano y manzanas generadas. Tiene más detalle en el eje del Estadio, Carrefour, Trivium, Manuel Azaña, El Diezmo, Los Molinos, Nueva Andalucía, Padre Méndez y Regiones. La Goleta está ambientada en la Feria de agosto. La disposición de las atracciones y las casetas es ficticia. Hay calles secundarias estimadas, edificios repetidos y accesos simplificados. La disposición de las obras de soterramiento y del Estadio puede variar con el tiempo.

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
