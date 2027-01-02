# Almería · A tu aire

## Patio de Luces y Belén Provincial · 2 de enero de 2027

La cancela del [zaguán de la Diputación](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=ZaguanLirola), en Navarro Rodrigo, da paso ahora al [Patio de Luces](http://127.0.0.1:4173/?real&offline&plan=sala-1032): suelo de mármol, galería alta sobre columnas con barandilla de hierro y montera de vidrio. Se sube la escalera, se pulsa la tecla de interacción ante la cancela y se sale por el mismo sitio.

Del 14 de diciembre al 5 de enero, según la fecha civil de Almería, el centro del patio lo ocupa el [Belén Provincial](http://127.0.0.1:4173/?real&offline&plan=BelenProvincial) sobre un tablero de 12 por 8,3 m rodeado por una catenaria. Tiene el [castillo de Herodes con la fragua](http://127.0.0.1:4173/?real&offline&plan=CastilloBelen), el pueblo encalado con su mercado, el río con el puente y el molino, el portal con la estrella, la [comitiva de los Reyes](http://127.0.0.1:4173/?real&offline&plan=ReyesBelen), el anuncio a los pastores, el olivar con los aceituneros y los telares. Son 163 figuras. Giran la rueda del molino, golpea el martillo del herrero y un pastor da vueltas por el camino. Fuera de esas fechas el patio sigue abierto con cuatro paneles de exposición, y las tres visitas del belén no se anuncian. Busca **Belén Provincial** o **Patio de Luces** en el mapa. [Zona C04](docs/capital.md#peticiones-del-2-de-enero-de-2027) · [Fuentes e interpretación](docs/referencias.md#el-patio-de-luces-y-el-belén-provincial).

El patio existe en los dos planos. Su arquitectura es una interpretación, porque no se han encontrado plano ni fotos suficientes, y el belén resume en 163 figuras las casi mil del real. Se han comprobado la subida desde el zaguán, el guardado ante la cancela, la entrada, la vuelta completa al tablero, la salida y la bajada a la calle, además de las fechas de apertura y cierre, que solo se simulan en las pruebas. Las cuatro llegadas se abrieron en Chromium con WebGL 2 y dos con el motor por software, sin errores. `tools/prueba-segundo-plano.mjs` entró en las 39 salas y volvió tras ocultar la página. No se han probado el cambio de plano desde dentro, el patio de noche ni, en el navegador, el aspecto fuera de temporada.

La sala reserva 23.702 vértices y 69.408 índices con el belén montado, con 23.136 triángulos. En Node, el pico de mallas lógicas de `npm run memoria -- --json` se mantuvo en 143,80 MiB.

## Masterpool 3.0 en Pérez Galdós · 2 de enero de 2027

[Del café de Pérez Galdós al billar](http://127.0.0.1:4173/?real&offline&plan=PaseoMasterpool) · 99 m. El paseo sale de la pastelería, cruza Blasco Ibáñez y después Pérez Galdós, y sigue la acera del [bloque de ladrillo del 29](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=PasoGaldos) por delante de su [portal](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=PortalGaldos) hasta la [puerta de Masterpool 3.0](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=Masterpool), bajo el rótulo de la bola 8.

Dentro hay [ocho mesas de paño azul](http://127.0.0.1:4173/?real&offline&plan=MesasMasterpool), una [barra](http://127.0.0.1:4173/?real&offline&plan=BarraMasterpool), una pantalla grande, dos taqueras y el cuadro de un torneo de bola 9. Se juega en la [mesa más cercana a la puerta](http://127.0.0.1:4173/?real&offline&plan=BillarMasterpool), con las mismas reglas que en Calle 13. El marcador muestra ahora el nombre de la sala en la que se juega. Busca **Masterpool** o **Calle Pérez Galdós 29** en el mapa. [Zona E03](docs/capital.md#peticiones-del-2-de-enero-de-2027) · [Fuentes e interpretación](docs/referencias.md#masterpool-30-y-el-bloque-de-pérez-galdós-29).

La sala y el paseo solo existen en el plano incluido. La sala real está en un semisótano cuyo acceso no se ha podido documentar, así que en el juego se entra a pie llano. Se han comprobado la ida, la vuelta, el guardado, la llegada en coche a las cuatro vistas, la entrada, una bola metida, la recuperación en la puerta y la salida. Las vistas de la calle y de la sala se abrieron en Chromium con WebGL 2 y dos de ellas con el motor por software, sin errores. `tools/prueba-segundo-plano.mjs` entró en las 38 salas, ocultó la página dentro de Masterpool y volvió en 31 ms con WebGL 2, con 2,07 MiB de mallas de interior. También pasó con `--cpu`. No se ha probado el cambio de plano desde dentro de la sala.

El bloque suma 8.226 triángulos en detalle. La sala reserva 42.540 vértices y 111.696 índices, frente a 13.910 y 31.470 de Calle 13, que no cambia. En Node, frente a `1fcb07f`, el pico de mallas lógicas de `npm run memoria -- --json` se mantuvo en 143,80 MiB. Esa medida entra en todas las salas y termina dentro de la última, que ahora es Masterpool, con 2,07 MiB de interior frente a los 1,13 de Brutus. Por eso el regreso pasa de 96,40 a 97,34 MiB.

## De Séneca a la Virgen del Mar · 2 de enero de 2027

[Del Psychedelic a la portada del santuario](http://127.0.0.1:4173/?real&offline&plan=PaseoPatrona) · 118 m. El paseo empieza en el paso de peatones que hay junto a la puerta del pub. Cruza hacia el [portón del 6](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PortonSeis), baja por la acera de los pares frente a la [casa escalonada del 5](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=TorreCinco) y las [rejas del 3](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=RejasTres), y dobla la [esquina de la plaza](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=EsquinaCatorce) por el tramo peatonal de Martínez Almagro. Sigue [entre los ficus](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=FicusMar), rodea la fuente por el [costado del templo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CostadoMar) y termina ante la [portada de la Virgen del Mar](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PortadaMar).

También se puede empezar al salir del pub. Da unos pasos calle abajo por la acera y pulsa **GPS a la Virgen del Mar**. El coche se queda aparcado y la hora no cambia. Solo se pisa calzada en el paso de peatones de Séneca. El GPS a pie ya no vuelve al eje de la calle entre los pubs de Séneca, la fuente, el quiosco de La Marimorena y el claustro de la Escuela de Arte. Busca **Calle Séneca 5** o **Calle Séneca 6** en el mapa para llegar a los dos portales nuevos. [Zonas H04 y H05](docs/capital.md#por-dónde-continuar) · [Fuentes e interpretación](docs/referencias.md#de-séneca-a-la-portada-de-la-virgen-del-mar).

El paseo solo existe en el plano incluido. En el aproximado se conserva la visita al santuario. Se han comprobado la ida, la vuelta, el guardado a mitad de camino y la llegada en coche a las ocho vistas. Las ocho se abrieron en Chromium con WebGL 2 y dos de ellas con el motor por software, sin errores. Los faroles de los dos portales no se han revisado todavía de noche.

Las dos fincas suman 4.283 triángulos en detalle y 841 en la versión ligera. En Node, frente a `20809e8` y en el mismo equipo, el pico de mallas lógicas de las dos vueltas de `npm run memoria -- --json` pasó de 143,77 a 143,80 MiB y al regresar se mantuvo en 96,40 MiB, con 101,91 MiB de ArrayBuffer en las dos versiones. En `npm run fluidez -- --dos-vueltas --json` el p95 total pasó de 3,51 a 3,49 ms y las mallas del tramo del Centro se mantuvieron en 127,3 MiB.

## Capitanía Marítima y el morro de Levante · 2 de enero de 2027

Desde el [morro de Levante](http://127.0.0.1:4173/?real&offline&barrio=Puerto%20de%20Almer%C3%ADa&vista=Capitania) se ve la torre de Salvamento completa, con la cabina acristalada sobre el muelle y las dos pasarelas rojas. El [paseo hasta Capitanía](http://127.0.0.1:4173/?real&offline&plan=PaseoCapitania) recorre 127 m en el plano incluido y [134 m en el aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoCapitania). Sube al [pretil de la escollera](http://127.0.0.1:4173/?real&offline&barrio=Puerto%20de%20Almer%C3%ADa&vista=PretilLevante), baja junto a la torre y sigue la fachada hasta los 19 peldaños de la [entrada de Capitanía](http://127.0.0.1:4173/?real&offline&barrio=Puerto%20de%20Almer%C3%ADa&vista=PortalCapitania). La visita termina en el rellano exterior.

También se puede llegar andando desde la [Autoridad Portuaria](http://127.0.0.1:4173/?real&offline&barrio=Puerto%20de%20Almer%C3%ADa&vista=AutoridadPortuaria). Busca **Capitanía Marítima** en el mapa y activa el GPS. Si llegas en coche, la guía continúa a pie al bajar. Se han comprobado la ida, la vuelta y el guardado en la escalera. [Zona S11](docs/capital.md#peticiones-del-2-de-enero-de-2027) · [Fuentes e interpretación](docs/referencias.md#capitanía-marítima-y-torre-de-salvamento).

En la cartografía incluida, las instrucciones para construir las seis partes del conjunto ocupan 80.316 bytes. Al llegar a Capitanía, esas mallas ocuparon 616.794 bytes en WebGL 2 y 705.614 por software. Las dos salidas a la Universidad las liberaron y las dos vueltas recuperaron el mismo tamaño. Sin red, dos pérdidas de WebGL conservaron el GPS al inicio del paseo y la posición en el rellano. Al cambiar de pestaña y volver se conservó la altura sobre el pretil y la escalera en ambos motores.

Frente a `c505bda`, el arranque en Trajano con Chromium táctil y ASTC mantuvo las 43 peticiones y pasó de 12.983.877 a 12.991.213 bytes comprimidos. La vista pasó de 54,22 a 54,27 MiB de mallas y conservó los 21,93 MiB de texturas.

En dos vueltas con WebGL 2 y Fluido, el pico de mallas pasó de 183,75 a 183,78 MiB. Al volver a Purchena se midieron 172,73 MiB de mallas, 22,26 de texturas y 712,19 de PSS de Chromium. El p95 de las paradas fue de 19,6 y 26,5 ms, frente a 20,9 y 27,8 ms. Las llegadas al puerto no superaron 63 ms por fotograma. Hubo pausas al llegar al Paseo y la Alcazaba en las dos versiones. En una prueba aparte, ninguna de las seis mallas de Capitanía se construyó ni se dibujó al llegar a esos dos puntos.

En Node, frente a `4c63d42`, las dos vueltas mantuvieron 189,64 MiB de pico de mallas lógicas y 159,28 al regresar. El montón de JavaScript pasó de 290,96 a 291,25 MiB y los ArrayBuffer de 101,94 a 102,01 MiB. En tres pasadas de fluidez por versión, la mediana del p95 de preparación pasó de 4,72 a 5,10 ms. Al repetir dos veces con las seis mallas y dos sin ellas en la misma ciudad, dio 4,96 y 4,86 ms respectivamente. En esas rutas solo se construyó la silueta lejana de 47.304 bytes.

## Cabalgata de Reyes · 1 de enero de 2027

El [desfile desde Puerta de Purchena](http://127.0.0.1:4173/?real&offline&plan=Cabalgata) solo se abre el **5 de enero**, de medianoche a medianoche en Almería. El cortejo virtual reúne seis carrozas. La guía permite saltar entre once tramos del itinerario de 2027 y continuar a pie. El plano incluido cubre unos 2,41 km. El aproximado adapta los enlaces a sus propias calles.

Se han comprobado el acceso por GPS y por enlace, los giros y la bajada a pie en los dos planos. El reloj de la partida no modifica la fecha del especial. Antes de la próxima edición, contrastar el itinerario con el programa actualizado y revisar el enlace en la Rambla. [Controles](GUIA.md#cabalgata-de-reyes) · [Fuentes e interpretación](docs/referencias.md#cabalgata-de-reyes-de-2027).

Para comprobar la entrega, usa `node tools/prueba-cabalgata.mjs --entrega` después de `npm run web` o sustituye `--entrega` por `--publica` tras instalarla en almeria3d.es. La prueba abre el enlace directo del juego con las fechas del 4, el 5 y el 6 en un Chromium temporal. Con `--recuperar` se comprueban los controles y la recuperación de WebGL sin conexión. Usa `--cpu` y `--local` para probar las alternativas.

El cortejo usa una sola carroza en detalle y versiones ligeras de las demás. Desde arriba las seis son ligeras. Al alternarlas en el plano incluido se midieron hasta 469.068 bytes de mallas propias en WebGL 2 y 534.140 por software. El ensayo comprueba que al salir se liberen todas. Fuera de la visita, la ruta de dos vueltas de `npm run memoria -- --json` mantuvo los 189,64 MiB de pico de mallas y los 159,28 de regreso de la referencia local `cfbfe40`.

## Del último disco al reloj de la Catedral · 31 de diciembre de 2026

[De Palo Santo al reloj](http://127.0.0.1:4173/?real&offline&plan=PaseoReloj) · 59 m. Desde la puerta de la discoteca avanza unos metros hacia Conde Xiquena. Pulsa **GPS al reloj de la Catedral**. Cruza hacia el hotel y, antes de llegar a las mesas, pasa al lado de las palmeras. Al final se ve [la esfera de la torre](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=EsferaCatedral).

En el plano real se puede hacer este tramo todo el año, por separado o después de los dos paseos de pubs. Si eliges llegar en coche a una de las seis vistas, bajas en Eduardo Pérez y el GPS continúa a pie desde la discoteca. El 31 de diciembre, hora de Almería, si estás a pie y miras al reloj, aparece **Tomar las uvas**. La partida de las campanadas conserva su acceso directo en ambos planos.

## Un mirador al final de la cuesta · 31 de diciembre de 2026

[Desde Encuentro a los prismáticos](http://127.0.0.1:4173/?real&offline&plan=PaseoCuevas) · 187 m. El paseo comienza donde termina el de Sereno. Pulsa **GPS al Mesón Gitano** para continuar. Cruza dos veces y toma la acera alta de Fernández. Al final, [sube los 43 peldaños](http://127.0.0.1:4173/?real&offline&barrio=La%20Chanca&vista=EscaleraMeson) y gira a la izquierda tras el pasamanos. El GPS pasa por delante de las cuevas y termina en los [prismáticos del Mesón Gitano](http://127.0.0.1:4173/?real&offline&barrio=La%20Chanca&vista=Prismaticos). Para ver el puerto, usa la acción de interacción. Vuelve a pulsar para dejar el visor.

Se conservan la explanada, la escalera y el visor ya modelados. En el mapa real ahora se llega desde Clarín encadenando [Cruces Bajas](http://127.0.0.1:4173/?real&offline&plan=PaseoCruces), [Sereno](http://127.0.0.1:4173/?real&offline&plan=PaseoSereno) y este tramo. Al cambiar de paseo, el coche permanece aparcado y la hora sigue avanzando.

## Casas de colores en Sereno · 31 de diciembre de 2026

[Del pasaje de Santa María al callejón del Sereno](http://127.0.0.1:4173/?real&offline&plan=PaseoSereno) · 98 m. En el pasaje, pulsa **GPS por Sereno**. Baja junto a las casas de puerta y ventana. El primer paso queda antes de la unión con el Reducto. Tras el segundo se sube por la izquierda del callejón. El último giro permite ver [los rombos de la fachada](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=RombosSereno), las terrazas y la buganvilla [desde Encuentro](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=FloresEncuentro).

La reserva de terreno del castillo ocultaba 73 edificios del plano incluido. Se han recuperado sus plantas y alturas entre Cruces Bajas, el Reducto y Encuentro. La esquina frente a la marquesina y las dos hileras de Sereno dejan paso por la acera. Las salidas a Pendiente y a Fernández permanecen abiertas.

## Una puerta entre dos calles · 31 de diciembre de 2026

El [paseo de Cruces Bajas](http://127.0.0.1:4173/?real&offline&plan=PaseoCruces) comienza en el mismo descansillo donde termina [el de Chantre](http://127.0.0.1:4173/?real&offline&plan=PaseoChantre). En el descansillo elige **GPS por Cruces Bajas**. Desde el farol, junto a las rejas verdes, se ve cómo la calle se divide a ambos lados de [la casa de dos colores](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=EntreCalles). El zócalo de la puerta estrecha sigue las dos pendientes. Al doblar la esquina se leen los nombres de las calles.

Cruza Santa María y continúa por el ramal de la derecha. Después de la casa del 24 y las terrazas termina el paseo junto al pasaje. El camino de vuelta aprovecha el mismo cruce. Quien prefiera conducir el microbús de la L1 puede recorrer la calzada entre la Alcazaba y Reducto.

## Una noche en el Centro · 31 de diciembre de 2026

En el [plan de la capital](http://127.0.0.1:4173/docs/capital.html), abre la ficha de una zona con seis visitas o más. El filtro **Visitas de la zona** reconoce una calle o un local sin tildes. Si buscas «Porrón», puedes elegir **Actividades** para los dardos o **Paseos** para llegar a pie.

Los 15 paseos peatonales contiguos comparten dos redes de GPS, de Urrutia a González Egea y de San Pedro al enlace de Real con Siloy. Cada portal mantiene su llegada desde el coche. Bajo los soportales de Real se toma el giro antes del segundo pilar. Para seguir a Eduardo Pérez se cruzan los dos pasos pintados.

En dos preparaciones del mismo plano real con los mismos destinos, al agrupar estas aceras y acercar el recorrido al billar el conjunto de redes auxiliares de GPS a pie pasó de 125 a 112 y sus tramos de 7.875 a 5.733. Es un 27,2 % menos de tramos almacenados. Estas cifras solo miden la red peatonal auxiliar.

[De Séneca a Brutus](http://127.0.0.1:4173/?real&offline&plan=PaseoNoche) · 621 m. Empieza en la puerta del Psychedelic. Pasa por el Porrón, los soportales y Siloy. A la salida del callejón de la Unión sigue por Padre Alfonso Torres, Padre Luque y San Pedro. Las sombrillas del Cafetín y el farol de Sócrates te llevan de vuelta a Trajano y a la [puerta del karaoke](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=NocheBrutus).

[Del karaoke a la pista](http://127.0.0.1:4173/?real&offline&plan=PaseoCabina) · 298 m. Sale de la misma puerta. Después de [cantar en Brutus](http://127.0.0.1:4173/?real&offline&plan=Karaoke), busca los discos de Trajano. Baja desde Eva, cruza Real por el paso del soportal y pasa por el Vértice hasta [la puerta de Palo Santo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=NochePalo). Para continuar a pie al salir del karaoke, avanza unos metros hacia Trajano y pulsa **GPS a Palo Santo**. El coche se queda donde lo dejaste y el reloj sigue en marcha. En Séneca, **GPS a Brutus** inicia la primera parte.

## De Eva a la Unión por Real y Siloy · 31 de diciembre de 2026

A la salida de Trajano, [sube por la calle Real](http://127.0.0.1:4173/?real&offline&plan=PaseoRealSiloy). Pasa por [las barreras del aparcamiento](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=BarreraReal) y asómate a la esquina de González Egea. Tras los arcos del 43 viene [El Bosque Encantado](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=BosqueReal). Más arriba, el giro de [Siloy](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=EsquinaSiloy) ya deja sitio para caminar hasta la primera casa de la Unión.

Puedes acortar la vuelta en el GPS a pie. Desde la esquina de Infanta se llega a Guarapo por González Egea. Desde la de Siloy se vuelve a La Guacha por Padre Luque. Las barreras y la cafetería se ven desde la calle.

## Una canción en Brutus · 31 de diciembre de 2026

[Entra por Conde Ofalia](http://127.0.0.1:4173/?real&offline&plan=sala-1030) para ver [la barra roja](http://127.0.0.1:4173/?real&offline&plan=BarraBrutus). La escalera lleva a [la sala de la lámpara verde](http://127.0.0.1:4173/?real&offline&plan=SalaKaraoke). Acércate al pie de micro o elige [Cantar en Brutus](http://127.0.0.1:4173/?real&offline&plan=Karaoke) en el mapa.

Pulsa **Espacio**, **A** en el mando o **Empezar** en la pantalla. Tras la cuenta de cuatro, pulsa una vez por sílaba cuando la bola amarilla baje al recuadro. En el móvil toca **Cantar**. Se puede seguir la letra sin sonido y sin micrófono. La mejor marca se conserva durante la visita.

Cambia de cámara con **V** o **Y**, vuelve a empezar con **R** o **X** y deja el micrófono con **F** o **B**. Para salir del local, baja por la escalera y pasa a la puerta junto al cartel verde.

## El diez de Conde Ofalia · 31 de diciembre de 2026

Desde la esquina de Trajano, [sigue la acera de Jäätelö](http://127.0.0.1:4173/?real&offline&plan=PaseoOfalia) y pasa por detrás de la señal. Tras la franja de [la oficina del doce](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PortalDoce) aparece el balcón corrido del diez. A un lado del [portal de madera](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PuertaOfalia) se ve el [micrófono de Brutus](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Brutus). Al otro, [las letras doradas de El Burro Triste](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=BurroTriste).

## El gato de Sócrates · 31 de diciembre de 2026

El [callejón de Sócrates](http://127.0.0.1:4173/?real&offline&plan=PaseoSocrates) comunica la terraza de El Postigo con el mirador de madera de Trajano. A la derecha van pasando [los balcones del diez](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=DiezSocrates), [el gato del doce](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=GatoSocrates) y los arcos de [la casa del catorce](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CatorceSocrates).

## Del Cafetín al Postigo · 31 de diciembre de 2026

En la esquina de San Pedro con [Guzmán](http://127.0.0.1:4173/?real&offline&plan=PaseoGuzman), camina hacia Sócrates con las Esclavas a la izquierda. Bajo el balcón corrido del [Cafetín](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=FirmaCafetin) hay dos ventanillas con repisa. Puedes [tomar café junto a Bordiú](http://127.0.0.1:4173/?real&offline&plan=CafeGuzman) debajo de una de las sombrillas.

En la siguiente manzana, busca el toldo verde de la [taberna El Postigo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Postigo). La barrica y el farol quedan en la puerta, junto a la pizarra.

## Del once de San Pedro a Trajano · 31 de diciembre de 2026

Baja [por San Pedro desde González Egea](http://127.0.0.1:4173/?real&offline&plan=PaseoPubCuatro). Tras la galería de la esquina de Guzmán vuelven a verse [los tres balcones blancos del once](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=OnceSanPedro). Debajo del farol del [pub 4 Calles](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PubCuatro) hay dos puertas y una reja central. Al final de la calle se ve Dalia al otro lado de Trajano.

En el mapa, «Calle 13» lleva al billar del 6. «San Pedro 13» lleva al pub. Se mantiene la [ruta de las Cuatro Calles desde Real](http://127.0.0.1:4173/?real&offline&plan=PaseoCuatroCalles) por Eduardo Pérez.

## Billar en Calle 13 · 31 de diciembre de 2026

En el 6 de San Pedro se abre la [puerta de cristal](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PuertaTrece). Entra en [Calle 13](http://127.0.0.1:4173/?real&offline&plan=sala-1029) y busca el paño rojo bajo las dos lámparas. Para acercarte a la [mesa de billar](http://127.0.0.1:4173/?real&offline&plan=MesaBillar) ve por el pasillo que queda entre la esquina de los ventanales y la barra.

En la [partida](http://127.0.0.1:4173/?real&offline&plan=Billar) entran la 1 amarilla, la 2 azul y la 8 negra, en cualquier orden. La línea de puntos termina donde la blanca tocará la primera bola. El tramo corto indica hacia dónde saldrá esa bola. Apunta con el ratón, tocando la mesa, con **A** y **D**, con las flechas o con el mando. Pulsa **Espacio**, **A** del mando o **Fijar** y vuelve a pulsar al elegir la fuerza. Meter la blanca añade un golpe. Si repites, se conserva la mejor marca hasta salir del local.

## Las dos alturas de González Egea · 31 de diciembre de 2026

El [paseo de la plaza](http://127.0.0.1:4173/?real&offline&plan=PaseoGuarapo) sale junto a Calle 13. Mira el nombre de [La Consentida](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Consentida) encima de la puerta, sigue por el lateral hasta [Guarapo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Guarapo) y vuelve por la escalera. Desde el rellano se ve la terraza con las tres sombrillas. En la mesa al pie del farol puedes [tomarte un café](http://127.0.0.1:4173/?real&offline&plan=MesaConsentida) en cualquiera de las dos sillas.

El plano recuerda ambos locales en la plaza de Antonio González Egea. Quien guardara La Consentida con la dirección de Martínez Almagro también llegará a la terraza.

## Las ventanas de Calle 13 frente a las Esclavas · 31 de diciembre de 2026

El [paseo entre los pubs de San Pedro](http://127.0.0.1:4173/?real&offline&plan=PaseoCalleTrece) llega a las [ventanas de Calle 13](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CalleTrece). Desde el atrio de las Esclavas se ven las pegatinas del cristal y las terrazas del bloque. En [el cruce con Guzmán](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CruceGuzman), sigue las bandas del suelo hacia González Egea para encontrar la otra fachada.

Si buscas Campanilla, el nombre antiguo lleva a la misma puerta. Puedes volver desde la persiana al portal de las Esclavas, girar hacia La Guacha o seguir hasta la cafetería de la Unión.

## Las dos aceras de San Pedro y un café en La Guacha · 31 de diciembre de 2026

[Sal de Piripi](http://127.0.0.1:4173/?real&offline&plan=PaseoMaracas) hacia [Maracas](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Maracas) y sigue por Padre Luque. Después de la casa de piedra, busca el [damero de La Guacha](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PuertaGuacha). En la terraza hay una pareja charlando y una [mesa para tomar café](http://127.0.0.1:4173/?real&offline&plan=TerrazaGuacha). Con el GPS puedes volver por el 11 o subir por Gabriel Callejón.

El buscador y las partidas con destino a Cuore conservan la esquina del 2 de San Pedro.

## De la puerta de la radio al chaflán de Piripi · 31 de diciembre de 2026

En el [11 de Padre Luque](http://127.0.0.1:4173/?real&offline&plan=PaseoPiripi) sigue la banderola de COPE en dirección a San Pedro. Las ventanas bajo el [mirador curvo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=TorreSanPedro) son las de [Piripi](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Piripi). Si buscas **La Chica de Ayer**, el plano lleva al mismo local.

Puedes volver a la Unión por dos caminos. Gira a la izquierda hacia la casa de Padilla para pasar por La Mala, o vuelve a Padre Alfonso Torres para visitar Entrefinos y la quesería.

## Las mesas blancas de La Bambalina · 31 de diciembre de 2026

El [paseo hasta Padre Luque](http://127.0.0.1:4173/?real&offline&plan=PaseoBambalina) pasa por el toldo del 9 de Padre Alfonso Torres. **Bodega El Solar** y **El Ancla** llevan a la misma puerta. Después, a la derecha, están las sombrillas de [La Bambalina](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Bambalina).

Hay una [mesa libre para un café](http://127.0.0.1:4173/?real&offline&plan=CafeBambalina) después del portal. Sigue hasta el barril con flores, gira hacia San Pedro y mira el [mirador de la esquina](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=BalconDeLuque).

## Del toldo de A Dos Ascuas a la tabla de Yo Sin Ti · 31 de diciembre de 2026

Desde el [mirador de la esquina de la Unión](http://127.0.0.1:4173/?real&offline&plan=PaseoQueseria) pasa delante de la brasería del 6. Cruza la bocacalle y mira a la izquierda. Bajo la guirnalda de la [Quesería Yo Sin Ti](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=YoSinTi) hay una [tabla sobre un barril](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=BarrilQueseria) con cuñas y uvas de dos colores.

El buscador también reconoce **El Ajolí**. Si guardaste ese destino, al recuperar la partida llegarás a la nueva fachada en el 7. Desde allí se puede ir a las mesas de Entrefinos o volver por la Unión.

## La vuelta a la casa roja · 31 de diciembre de 2026

Hay dos puertas con el nombre de Entrefinos. El [paseo por la Unión](http://127.0.0.1:4173/?real&offline&plan=PaseoEntrefinos) sale de [las rejas de Gabriel Callejón](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=RejasEntrefinos). En la esquina sigue el muro hasta ver el cruce con Padre Alfonso Torres. Al girar a la derecha aparecen la banderola, el toldo y las mesas rojas del 8.

En la [segunda sombrilla](http://127.0.0.1:4173/?real&offline&plan=CafeEntrefinos) te puedes sentar y tomar un café. Al levantarte, usa el plano para volver a la casa del Maestro Padilla. Se ha cerrado el falso soportal que dejaba pasar por dentro del muro de la Unión.

## Una de cada en La Mala Original · 31 de diciembre de 2026

Desde el [portal de Gabriel Callejón, 10](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=LaMala) se puede [entrar en La Mala](http://127.0.0.1:4173/?real&offline&plan=sala-1028). Pasa por las mesas de lunares. En la pared del fondo, entre los estantes de la barra, está la carta de tres sabores.

Para probarlas, pide las tres croquetas en el centro de la barra o [empieza con la pizarra](http://127.0.0.1:4173/?real&offline&plan=Croquetas). Cuando suene la campanilla pulsa **F**, **A** en el mando o el botón de **Probar** en la pantalla. Cada croqueta se come en dos bocados. Tú decides cuándo sigues con la próxima. Puedes alejarte de la barra, volver o dejar la degustación saliendo a la calle.

## Del Late a La Mala por la casa del Maestro Padilla · 31 de diciembre de 2026

Sigue [el paseo desde la Unión](http://127.0.0.1:4173/?real&offline&plan=PaseoCasaPadilla). Al dejar atrás el Late y la casa de las rejas blancas, gira a la derecha y mira el muro rosa. [La placa junto a la verja](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CasaPadilla) recuerda el nacimiento del compositor José Padilla el 23 de mayo de 1889. Prueba a buscar **Calle Zaira 6** y **Gabriel Callejón 2**.

Un poco más abajo, en el 10, están [El Molino](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=MolinoGabriel) y [La Mala Original](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=LaMala). Si guardaste un destino en Molino o en el bar 180°, al volver encontrarás el rótulo de las aspas.

## La cuesta de Siloy a Urrutia · 31 de diciembre de 2026

[Sube desde Siloy](http://127.0.0.1:4173/?real&offline&plan=PaseoUnion) por las losas grises de la calle la Unión. Busca la [galería verde](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=MiradorUnion), las [flores de la casa ocre](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=OcreUnion) y las [rejas de la casa roja](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=RojaUnion). El callejón da a la taberna de Joseba Añorga.

Para [bajar desde Urrutia](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=AtajoUnion), ve hacia la casa roja y sigue hasta la salida entre los respiraderos y el portal del 17. El coche se queda en Siloy.

## Las dos terrazas de Urrutia · 31 de diciembre de 2026

Con el Silva a la espalda, sigue [la vuelta por la plaza](http://127.0.0.1:4173/?real&offline&plan=PaseoUrrutia). En la Unión busca la [casa azul de la taberna de Joseba Añorga](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Joseba) y el [rótulo del Late](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Late) en la casa verde.

Hay dos sitios para tomar café. En un lado de la valla, busca la [silla bajo la sombrilla amarilla](http://127.0.0.1:4173/?real&offline&plan=CafeJoseba). En el otro, pasa junto a las mesas altas para llegar a la [terraza del Late](http://127.0.0.1:4173/?real&offline&plan=CafeLate). Puedes levantarte y pedir al mapa que te guíe hasta la puerta de las Esclavas.

## Kiosco Silva · 31 de diciembre de 2026

El [paso frente a San Pedro](http://127.0.0.1:4173/?real&offline&plan=PaseoSilva) lleva a la plaza de Urrutia. Pasa por el lado estrecho del quiosco y rodea la [repisa de azulejos](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=AzulejosSilva) hasta el [letrero del Silva](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Silva). Para ver el otro quiosco de los Refugios con banco en la curva, sigue el [paseo de la plaza de los Burros](http://127.0.0.1:4173/?real&offline&plan=PaseoBurros).

La ruta del [Sagrado Corazón de Jesús](http://127.0.0.1:4173/?real&offline&plan=PaseoEsclavas) también pasa por aquí. A la vuelta desde las Esclavas saldrás por la marquesina, frente al paso de cebra de Ricardos.

## Nueve dardos en El Porrón · 31 de diciembre de 2026

Desde Masnou se llega a la [puerta de Real, 67](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PuertaPorron). Entra en [el pub](http://127.0.0.1:4173/?real&offline&plan=sala-1027) y pasa entre la barra y el banco. Al pisar la raya verde puedes [jugar a los dardos](http://127.0.0.1:4173/?real&offline&plan=Dardos).

Son tres rondas de tres tiradas. Pulsa **Espacio** o **A** en el mando para fijar la línea que se mueve de lado a lado. Vuelve a pulsar al cruzar la altura elegida. En el móvil toca **Fijar** y después **Lanzar**. El centro rojo vale 50 puntos. El anillo estrecho interior triplica el número y el exterior lo duplica. La mejor marca dura hasta que salgas del bar.

## Las persianas de la plaza Masnou · 31 de diciembre de 2026

El [paseo de los antiguos pubs](http://127.0.0.1:4173/?real&offline&plan=PaseoPubsMasnou) continúa al otro lado de los veladores del Lupión. Busca el [disco del 5mentario](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CincoMentario) y el chaflán de [Amar](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=AmarPilates). Hay dos recuerdos en el 12, uno para el [Metalmorfosis](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=MetalMasnou) y otro para [El Escondite](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Escondite).

Al otro lado de la plaza, el 4 recupera su entrada de garaje. El [antiguo Demodé](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Demode) vuelve al 5, donde también estuvo [Nala](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Nala). El buscador reconoce los nombres anteriores de esos bajos.

## Del Café Lupión a la sombra del arco de Masnou · 31 de diciembre de 2026

El [paseo del Lupión](http://127.0.0.1:4173/?real&offline&plan=PaseoLupion) empieza junto a la [banderola de Real, 64](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Lupion). Al cruzar a la plaza, busca el [arco entre los pilares](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=ArcoMasnou). Bajo los balcones del 15 se puede [volver a los soportales de Real](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=BajoMasnou).

En la plaza hay sitio para desayunar a la sombra. La sombrilla azul señala el [café](http://127.0.0.1:4173/?real&offline&plan=DesayunoLupion) y la roja el [zumo de naranja](http://127.0.0.1:4173/?real&offline&plan=ZumoLupion). En las dos mesas se sirve pan con tomate.

## Una partida de futbolín en el Psychedelic · 31 de diciembre de 2026

Entra por la [puerta roja de Séneca, 7](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PuertaRock) y pasa junto a la barra hasta las guitarras del fondo. La mesa se juega desde la izquierda, donde asoman los puños azules. También hay enlaces al [interior del pub](http://127.0.0.1:4173/?real&offline&plan=sala-1026) y a la [partida](http://127.0.0.1:4173/?real&offline&plan=Futbolin).

Tú llevas el azul y atacas hacia arriba. Mueve las barras con **← →** o **A y D** y pulsa **Espacio** para sacar o chutar. Con mando usa la palanca o la cruceta y **A**. En pantalla táctil puedes mantener una flecha con un dedo y chutar con otro. Gana quien marque tres goles. El botón de cámara cambia entre la vista inclinada y la cenital. Usa **R** para repetir o **F** para volver al pub. Con mando son **X** y **B**.

## Del cruce de Real a las guitarras de Séneca · 31 de diciembre de 2026

El [paseo de Séneca](http://127.0.0.1:4173/?real&offline&plan=PaseoSeneca) sale de Masnou y da la vuelta a la [Taberna La Buena](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=TabernaBuena). La cenefa, las persianas y los barriles se ven desde la acera del Porrón. Quien tenga marcada la antigua La Mala en ese cruce llega a la misma esquina.

Más allá del [mirador](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=MiradorKutre) se ven los vasos morados del [Kutre](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Kutre), las dos guitarras y la puerta roja del [Psychedelic](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Psychedelic). Los faroles van en la pared para que se pueda volver sin esquivar un poste junto a las rejas.

## Del soportal del Vhada a la diana del Porrón · 31 de diciembre de 2026

El [paseo de Real](http://127.0.0.1:4173/?real&offline&plan=PaseoPubsReal) enlaza las Cuatro Calles con el comienzo de la plaza Masnou. Desde Eva se ven los [tres vanos](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=ArcosReal) que se han abierto bajo el edificio de La Parada. Se puede pasar entre los pilares y la puerta del [Vhada](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Vhada).

Desde el [portal de piedra del 65](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PortalReal) se llega al [Porrón](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Porron), en el número 67. Las partidas con el destino anterior del bar y del Vhada conservan la ruta a pie hasta el nuevo frente.

## Una vuelta por la pista de Palo Santo · 31 de diciembre de 2026

Entra por la [puerta del 20 de Eduardo Pérez](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=EntradaPaloSanto) o ve [directamente a la sala](http://127.0.0.1:4173/?real&offline&plan=sala-1025). Las líneas de luz llevan hasta la [pista de baile](http://127.0.0.1:4173/?real&offline&plan=PistaPaloSanto). Cada persona lleva el compás a su manera y se ve el cambio de apoyo al dar un paso. Puedes dejar de bailar con el botón de interacción o al moverte.

Rodea los altavoces por un lado para llegar a la [cabina](http://127.0.0.1:4173/?real&offline&plan=CabinaPaloSanto). Cada pulsación cambia lo que se oye. Primero se queda la percusión, después entra el bajo y al final vuelven los acordes. La música se sintetiza en el juego. La sala se prepara al entrar y se puede visitar sin conexión.

## Del Vértice a la puerta de Palo Santo · 31 de diciembre de 2026

El [segundo paseo de los pubs](http://127.0.0.1:4173/?real&offline&plan=PaseoPaloSanto) empieza junto al Vértice. Mira hacia los impares, donde se ve la funda de [El Duende](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=AntiguoDuende). Un poco más arriba, [El Oráculo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Oraculo) ocupa el antiguo Rincón del Vago. Las tres balconeras del número 6 pertenecen a la antigua sede de [La Independencia](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Independencia). En coche se puede girar hacia el solar y aparcar detrás de la fachada.

Al subir por la otra acera aparecen las rejas del [Mayorazgo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Mayorazgo) y el rótulo de [Palo Santo Club](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PaloSanto). Busca los discos de Bibelot y Bombo Club junto a la puerta del 20. La cartografía incluida enlaza ambos paseos y permite regresar a La Parada.

## Las dos aceras de las Cuatro Calles · 31 de diciembre de 2026

El [paseo de los pubs](http://127.0.0.1:4173/?real&offline&plan=PaseoCuatroCalles) empieza al otro lado de Real, donde acaba [Trajano](http://127.0.0.1:4173/?real&offline&plan=PaseoTrajano). En el lado de los impares, [La Parada](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PubParada) guarda un vinilo con el nombre de Sonido Giratorio. Un poco más arriba, las tijeras de [Serafín](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Serafin) quedan entre el disco y las luces de [Mamá Ya Lo Sabe](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=MamaYa).

Cruza por el paso de arriba y busca la puerta roja del [Vértice](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Vertice) bajo el toldo. Las partidas que apuntaban al local junto a la casa del Mayorazgo ahora llevan al número 4. La calzada deja sitio al balcón del 2 y a la acera de vuelta. Son 60 metros en la cartografía incluida.

## Un desayuno en la plaza de los Derechos Humanos · 31 de diciembre de 2026

El [paseo de la placeta](http://127.0.0.1:4173/?real&offline&plan=PaseoPlaceta) arranca en la losa de piedra de [La Gitanilla](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=Gitanilla). Sigue la acera de los bajos del bloque de ladrillo. Busca la S roja de [Sandra](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=Sandra), el portal del 3, la cancela blanca de Mar-Mar y las [cajas de fruta](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=FruteriaPlaceta). El tramo va de Pablo Iglesias hacia Juan del Olmo.

En la sombrilla que queda más cerca de la frutería hay dos sillas libres. Al sentarte, el personaje alterna el café con un bocado de [media tostada de atún con queso](http://127.0.0.1:4173/?real&offline&plan=TostadaSandra). Puedes levantarte sin dejar la tostada en el aire. La vuelta sigue la pérgola y los bancos. Hay [un balón junto al respaldo](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=BalonPlaceta) en recuerdo de los partidos de la placeta. Los 110 metros del paseo se quedan en 98 en el plano sencillo.

## Del quiosco de La Salle a la Policlínica de la Rambla · 31 de diciembre de 2026

El [paseo de 129 m](http://127.0.0.1:4173/?real&offline&plan=PaseoPoliclinica) sale de Gregorio Marañón junto al [quiosco Carmen Palenzuela](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=Palenzuela). La acera de los pares lleva por el lado de los escaparates de [Vintage 54](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=Vintage54) hasta el 50. En la cristalera izquierda de la Policlínica se lee [OBESIDAD ALMERÍA](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=Obesidad). Es un detalle pedido para el juego. La entrada conserva las dos hojas de cristal y el cartel de Podología a la derecha.

El buscador reconoce «Obesidad Almería» y «HLA» en el mismo local. Desde el chaflán de [La Dulce Alianza](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=AlianzaEstacion) se puede desandar el camino. El paseo usa la cartografía incluida.

## Las dos aceras de Chantre y la escalera de Clarín · 30 de diciembre de 2026

El [paseo de 195 m](http://127.0.0.1:4173/?real&offline&plan=PaseoChantre) se inicia junto a la iglesia de San Juan. Va hacia la plaza de San Antón, cruza junto a la casa del 58 y recorre el último tramo de la calle Chantre en sentido contrario a los coches. En la acera de los impares, [tres molduras blancas](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=PuertaMostaza) enmarcan la puerta y las ventanas del 39. En los pares sobresale el [mirador rojo del 44](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=MiradorRojo). A su lado, el [toldo a rayas de Marimar](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Marimar) recuerda el supermercado del 42.

Al girar a la izquierda aparecen los cuatro tramos de peldaños de Clarín. Arriba, antes de Cruces Bajas, puedes [ver la escalera entera](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=CimaClarin) y volver a San Juan. El paseo nuevo usa el plano real.

## De la farmacia a Defensa por Pedro Jover · 30 de diciembre de 2026

El [paseo de 332 m](http://127.0.0.1:4173/?real&offline&plan=PaseoJover) empieza junto a la farmacia, en la esquina de la calle de la Reina con Pedro Jover, al lado del Hospital Provincial. Pasa bajo la Casa Grande. En la otra acera, los balcones del cuatro y el chaflán rojo dan a la entrada de la calle.

Al cruzar Alborán aparece el [New Siena](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=NewSiena) en el 26. Sigue por los impares hasta San Juan y cruza al lado de la iglesia. El recorrido termina en General Luque, a la puerta del patio de los Naranjos. El GPS también enlaza a pie el patio del MUREC con la ermita de San Antón pasando por delante del cuartel.

## Dos discos en Trajano · 30 de diciembre de 2026

El [paseo de 147 m](http://127.0.0.1:4173/?real&offline&plan=PaseoTrajano) sale de la plaza de los Burros por Conde Ofalia. Gira junto a Jäätelö. En el cuatro, al lado de las tres lavadoras de La Colada, hay un [disco que recuerda al Jarapa](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Jarapa). En la acera de enfrente, sobre la fachada de Carmela Trajano, busca el [disco del Dial 3](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=DialTres). Son dos guiños del juego a los antiguos locales.

Al pasar los arcos y [la persiana de La Charka](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Charka) la calle se ensancha. Sigue entre los árboles hasta las teclas de Beethoven, Bella Ciao, La Lupe y Eva. En el plano real puedes llegar a pie desde La Clásica. Si vienes en coche, se queda en uno de los extremos del tramo peatonal.

## Del callejón de Silencio a las casas de la Macarena · 30 de diciembre de 2026

El [paseo de 100 m](http://127.0.0.1:4173/?real&offline&plan=PaseoSilencio) sale junto a la cancela del 65, deja a un lado la casa blanca y el portón verde y cruza a la acera de enfrente de Acosta. Busca el balcón rojo del 10 y [las macetas del 14](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=GeraniosAcosta). Al pasar la calle Beata Soledad Torres Acosta aparecen la casa ocre, las dos portadas bajas frente a la [puerta de la Macarena](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=PortonMercedes) y las celosías sobre las cocheras.

En el plano real, el tramo más estrecho de Silencio mantiene las conexiones de tráfico en ambos sentidos con un carril compartido. Se pueden enlazar a pie las casas de Vilches y el portón de Nuestra Señora de las Mercedes.

## Emilio Berruezo entre Vilches y Calvario · 30 de diciembre de 2026

El [paseo de 147 m por Emilio Berruezo](http://127.0.0.1:4173/?real&offline&plan=PaseoBerruezo) sale del paseo de Vilches por la acera de los pares. Al cruzar Calvario se pueden comparar la casa de las molduras, la blanca y la [roja del 13](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=RojaBerruezo). En la otra acera, las rejas del 14 y los balcones del 12 dan paso a las dos esquinas de Calvario. La vuelta acaba en el [taller de Arqueros](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=Souza).

En el plano real se han ajustado el ancho del carril y los cruces de las dos calles laterales para que se pueda caminar entre los portales. La numeración del 13, el 17 y el 27 conserva sus fichas.

## Hasta el banco de las piscinas · 30 de diciembre de 2026

El [paseo de 172 m](http://127.0.0.1:4173/?real&offline&plan=PaseoPiscinaClub) cruza la vía de servicio del Club de Mar, pasa [entre las dos pistas de pádel](http://127.0.0.1:4173/?real&offline&barrio=Las%20Almadrabillas&vista=PadelClub) y gira junto al gimnasio hacia la pista de tenis. En el plano real se ven las pistas en lugar de dos edificios altos.

Bordea [la piscina exterior](http://127.0.0.1:4173/?real&offline&barrio=Las%20Almadrabillas&vista=PiscinaClub), busca las sombrillas y sigue hasta el [banco frente al mar](http://127.0.0.1:4173/?real&offline&barrio=Las%20Almadrabillas&vista=BancoClub). Se puede volver a pie por el pórtico y enlazar con el paseo de los pantalanes.

## Del varadero a los prismáticos del Club de Mar · 30 de diciembre de 2026

El [paseo de 352 m](http://127.0.0.1:4173/?real&offline&plan=PaseoDique) rodea el Club de Mar. Pasa bajo el rótulo de la entrada, dobla junto a los ojos de buey y busca los tres mástiles sobre [la terraza entre las palmeras](http://127.0.0.1:4173/?real&offline&barrio=Las%20Almadrabillas&vista=Mastiles). Al otro lado de la vía de servicio se ven las cancelas de los pantalanes.

En el plano real, [los prismáticos del dique](http://127.0.0.1:4173/?real&offline&plan=Las%20Almadrabillas-visor) miran hacia el club a través de los veleros. Al salir del visor se puede seguir a pie al [puesto de pesca](http://127.0.0.1:4173/?real&offline&plan=PescaClub). Los amarres comparten seis mallas que se preparan cuando entran en la vista.

## Del anticuario de la calle Granada a la casa de las rejas · 30 de diciembre de 2026

El [paseo de 211 m por las dos aceras](http://127.0.0.1:4173/?real&offline&plan=PaseoPalma) une el 61 y la casa amarilla del 56. Pasa por el toldo de La Diligencia, los dos miradores del Bazar Centro y la [gramola del anticuario](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Antique). En la esquina con Palma se ven los balcones que doblan hacia la calle lateral.

En el plano real se puede seguir al [paseo de Vilches](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=GranadaVilches) o cruzar al recuerdo de Salvauto. Al bajar, busca las rejas del 72 y el escaparate de Fabiola. La puerta del 72 conserva su ficha y ahora da a la calle.

## Una vuelta de pedal en el 59 de Granada · 30 de diciembre de 2026

Durante el [paseo de La Flor de Valencia a Aranda](http://127.0.0.1:4173/?real&offline&plan=PaseoGranada59), busca la [puerta doble del 59](http://127.0.0.1:4173/?real&offline&plan=Ciclos59). Sube la persiana para descubrir una bicicleta de otro tiempo. Pulsa de nuevo para mover los pedales y, mientras gira la rueda trasera, dale al timbre. El faro se apaga al perder velocidad.

Se juega en el plano real con **F**, **A** o el botón de acción táctil. Para dejar el escaparate basta con echar a andar.

## Arriba y abajo por la calle Granada · 30 de diciembre de 2026

El [paseo de 120 m](http://127.0.0.1:4173/?real&offline&plan=PaseoGranada59) sale de [los balcones de La Flor de Valencia](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=BalconesFlor). Sube por los impares, pasa por [el rótulo de Modesto](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Modesto) y cruza a la altura de [Farmaherbo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Farmaherbo). La vuelta baja por [la esquina de Amalia](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=EsquinaAmalia) hasta las lámparas de [Electricidad Aranda](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Aranda).

En el plano real, el regreso enlaza por la acera de los pares con la calle Cruz. Tress Diseño conserva su ficha y se ve en el número 49.

## Ida y vuelta por Canga Argüelles · 30 de diciembre de 2026

El [paseo de 209 m](http://127.0.0.1:4173/?real&offline&plan=PaseoCanga) empieza bajo las galerías del [Alazán](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=Alazan). Desde el vado se distingue el letrero de Nácar. Al llegar a [Tristán](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=TristanCanga) se cruza Padre Juan Aguilar y se baja entre los miradores hacia Viajes Frahemar. La vuelta pasa por el chaflán del 10 y termina junto a los dos rótulos del [Café Preston](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=Preston).

En el plano real se puede seguir a pie hasta el Mesón, la frutería y el paseo central de la Rambla por Santos Zárate. El buscador distingue la esquina de la peluquería en el 9 del rótulo de Profesor López Neyra. El plano aproximado conserva los paseos anteriores de Altamira.

## Del escaparate de los dados a las dársenas · 30 de diciembre de 2026

El [paseo de 156 m](http://127.0.0.1:4173/?real&offline&plan=PaseoPinzon) arranca en el 14 de Hermanos Pinzón. En la plaza 3 de Abril se puede pasar entre [Podozen](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=Podozen) y [Trejo](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=Trejo), descansar en la terraza de La Churrería o seguir las [dos galerías](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=GaleriaAbril) hasta el 37 de la avenida de la Estación.

El itinerario enlaza a pie con el paseo de Gregorio Marañón y las antiguas dársenas del plano real. En el plano aproximado se mantiene la entrada a la plaza desde Artés de Arcos.

## Una lámina del claustro · 30 de diciembre de 2026

El [tórculo de la Escuela de Arte](http://127.0.0.1:4173/?real&offline&plan=Torculo) está dentro del claustro. En el plano real se llega desde la plaza de la Virgen del Mar o por la cancela de Pablo Cazard. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=Torculo), entra por el zaguán principal.

Pulsa **F**, **A** o el botón de acción táctil. Espera al dibujo de la Alcazaba, el Cable Inglés o La Ballena y pulsa de nuevo. La última pulsación elige la tinta del sol y pone en marcha la prensa. El papel sale de debajo del rodillo y se levanta para ver la lámina. Se puede imprimir otra o salir andando.

## Del Círculo Mercantil a Pablo Cazard · 30 de diciembre de 2026

En el plano real, el [paseo de 130 m](http://127.0.0.1:4173/?real&offline&plan=PaseoCazard) sale del Círculo Mercantil, dobla por la puerta del Cervantes y sigue la fila de estrellas junto al teatro hasta la [cartelera de Pablo Cazard](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CartelesCervantes). Frente al teatro se puede continuar por el [claustro de Santo Domingo](http://127.0.0.1:4173/?real&offline&plan=PaseoClaustro).

El giro del fondo de Villaespesa permite desviarse al [30 de Conde Ofalia](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Ofalia30). La [fuente cónica](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=FuenteBurros) se puede rodear entre el arranque de las terrazas y el Paseo de la Fama. El plano sencillo mantiene los paseos cortos a La Clásica y al quiosco.

## Del 21 de La Merced a la Carrera del Perú · 30 de diciembre de 2026

El [paseo de 160 m](http://127.0.0.1:4173/?real&offline&plan=PaseoPeru) recorre la otra acera de la calle. Frente a los patios de Antonio Gaudí se levantan las terrazas del [bloque del 21](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=Patios21). Los [dos talleres del 17](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=TallerMerced) conservan los rótulos de la foto antigua. Al doblar la esquina se ven otros dos patios [sobre los garajes](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=PortalesDelMar).

El paso junto a la oficina permite volver desde [el antiguo INEM](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=OficinaMerced) al [Parque Infantil de Tráfico](http://127.0.0.1:4173/?real&offline&plan=PaseoMerced). Hacia el sur, busca el toldo de [Café Patri II](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=Patri) y cruza al escaparate de [El 04](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=Auto04). El paseo del plano real termina en [Montesinos](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=Montesinos). El plano aproximado conserva la ruta de la pista a la oficina.

## Tres canicas al gua en San Luis · 30 de diciembre de 2026

El [cajón de Profesor Mulián](http://127.0.0.1:4173/?real&offline&plan=Canicas) está junto al banco del jardín. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=Canicas) se juega en la plaza de la Libertad. La primera canica sale del centro, la segunda de la izquierda y la tercera de la derecha. Hay que apuntar al hoyo y dar a cada una su fuerza. Si va demasiado deprisa, pasará de largo.

Elige **Tres canicas al gua** en Qué hacer o acércate al borde de la mesa y pulsa **F**, **A** en el mando o el botón de acción táctil. Pulsa de nuevo para fijar la dirección. Vuelve a pulsar cuando el aro llegue al hoyo. Puedes intentar otra partida al acabar, salir caminando o volver al [paseo de Alondra](http://127.0.0.1:4173/?real&offline&plan=PaseoAlondra).

## Del escaparate de Mirlo a San Luis Gonzaga · 30 de diciembre de 2026

El [paseo de 297 m](http://127.0.0.1:4173/?real&offline&plan=PaseoAlondra) sigue la curva de Alondra desde el 33 de Mirlo. Pasa al pie de las once plantas de [Javier Verdejo](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=JavierVerdejo) y dobla por el pasaje junto al [escaparate de Satelco](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=Satelco). En Profesor Mulián se distingue el rótulo antiguo de [De Toñi](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=BarToni), frente a la [ortopedia](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=BolaAzul).

En el plano real se puede descansar en el [banco del jardín](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=BancoMulian) y salir por Zurgena hasta los pasos de Haza de Acosta y la [iglesia de San Luis Gonzaga](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=Gonzaga). Para seguir por Ruiseñor y el quiosco de la plaza de la Libertad, vuelve a [Mirlo](http://127.0.0.1:4173/?real&offline&plan=PaseoMirlo).

## Tres cañas junto al mar · 30 de diciembre de 2026

En **Qué hacer → Mar y playa** se puede pescar junto a [La Ballena](http://127.0.0.1:4173/?real&offline&plan=PescaBallena), en el [Club de Mar](http://127.0.0.1:4173/?real&offline&plan=PescaClub) y en la [orilla de la Universidad hacia Costacabana](http://127.0.0.1:4173/?real&offline&plan=PescaCosta). Los puestos tienen acceso a pie en ambos planos. La [escultura](http://127.0.0.1:4173/?real&offline&barrio=Las%20Almadrabillas&vista=BallenaMar) también tiene visita propia. Desde el paseo se ve la horquilla con la caña. Al escoger el coche, el GPS conserva el último tramo a pie.

Elige la fuerza, espera a que se hunda el flotador y recoge a tirones. El mejor lance permite encontrar otras especies. El medidor avisa cuando hay que aflojar. Se pueden sacar sargos, herreras, doradas y lubinas, medirlos y devolverlos al agua. El recuento y la mejor longitud se conservan hasta dejar la caña. Las piezas móviles se cargan al acercarse y se reutilizan en los tres puestos.

## Las doce uvas de la Catedral · 30 de diciembre de 2026

El [plan de Nochevieja](http://127.0.0.1:4173/?real&offline&plan=Uvas) aparece sólo el 31 de diciembre según el calendario de Almería. Funciona sin conexión en ambos planos. Desde la plaza, mira el reloj para iniciar la cuenta atrás. Los cuatro avisos dobles dejan paso a doce campanadas. El botón y el racimo marcan el momento de pulsar. Al acabar, los fuegos y el saludo se adaptan al año entrante.

La escena usa la esfera del campanario. El segundero se carga al jugar por primera vez y los efectos de sonido se sintetizan en el navegador. El paseo queda en pausa y conserva su hora.

## Del Azcona a la esquina del Roypa · 30 de diciembre de 2026

El [paseo de 485 m](http://127.0.0.1:4173/?real&offline&plan=PaseoAzcona) parte de la parada 72 de Padre Méndez, junto al [arco del instituto](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=ArcoAzcona). Al doblar la esquina se ven las dos cancelas en la tapia roja de [Policía José Rueda Alcaraz](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=PatioAzcona). La búsqueda reconoce también Poeta Fernando Herrera, el nombre del plano incluido. Se ha corregido la longitud del ala de aulas que invadía la acera. Las visitas quedan en el exterior.

En [Arcipreste de Hita](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=Bachillerato) se pasa por la reja del anexo y la parada 55. La autoescuela del 20, la [farmacia del 16](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=FarmaciaHita) y el banco de la esquina del 2 dan paso a Santiago. El recorrido del plano real acaba en el asador Zeus y enlaza con la [terraza del Roypa](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=ChurrosRoypa).

## Sanidad y la Aneja en la carretera de Ronda · 30 de diciembre de 2026

El [paseo de 122 m](http://127.0.0.1:4173/?real&offline&plan=PaseoSanidad) empieza en la parada 31. Pasa junto a [la puerta de Sanidad](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=DelegacionSalud) y cruza en el paso de cebra. Desde la [cancela del Freinet](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=Freinet) se ven la fila de ventanas del antiguo Instituto Provincial de Higiene y el hueco alto de la torre. Sigue hasta la [escuela del número 110](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=Ronda110) y la parada 9.

El plano real conserva la acera de los pares hacia la [fachada del Museo](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=RondaMuseo) y el acceso al jardín por Doctor Ferrán. Se llega hasta las dos hojas de la cancela del colegio. El patio y las aulas quedan cerrados. En el plano aproximado se mantiene la plaza del Museo.

## Las escaleras del 54 de Ferrocarril · 30 de diciembre de 2026

El [paseo de 195 m](http://127.0.0.1:4173/?real&offline&plan=PaseoResidencial) continúa desde el portal de Travesuras. Pasa por el 67, el 69 y [la esquina del supermercado](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=ArbolFerrocarril), cruza Moratín y vuelve frente a la plazoleta del Tagarete. Se puede seguir por el 83 hasta [el taller del 85](http://127.0.0.1:4173/?real&offline&plan=PaseoTagarete).

En la acera de los pares se recuperan [los tres cuerpos de ladrillo](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Residencial) que faltaban en el plano real, con cuatro portales, celosías en las escaleras y barandillas en el zócalo. Se puede [subir al descansillo del 54](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Ferrocarril54). El 71 conserva el rótulo histórico de El Árbol que traía el mapa. El plano aproximado mantiene su recorrido por el Tagarete.

## Del autobús a las pescaderías de la plaza · 30 de diciembre de 2026

El [paseo de Orberá](http://127.0.0.1:4173/?real&offline&plan=PaseoOrbera) empieza en la parada 419, junto al edificio Concordia. Recorre 396 m por la Compañía de María y San Leonardo, cruza frente al Teatro Apolo y entra al Mercado Central por la [rampa de García Alix](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Alix). Atraviesa la nave hasta Juan Leal y busca [la flecha azul](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Pescaderias) a la izquierda de la escalinata.

Se puede [bajar al semisótano](http://127.0.0.1:4173/?real&offline&plan=sala-1024) y empezar la compra en cualquiera de los siete mostradores. Al pedir, la cámara se acerca a la bandeja y el aviso te indica el siguiente número. El [atajo al puesto 34](http://127.0.0.1:4173/?real&offline&plan=CompraPlaza) empieza con gamba roja. Continúa por el pulpo del 26 y las sardinas del 16. Al tercer producto suena el timbre. Se puede hacer otra vuelta o salir a la calle.

Es una actividad libre en el plano real. Los puestos se cargan al entrar y cada visita comienza sin pedidos. Los recorridos de la nave, las rampas y la terraza siguen disponibles.

## Del Indalo a Reyes por Rueda López · 30 de diciembre de 2026

Un [paseo de 144 m](http://127.0.0.1:4173/?real&offline&plan=PaseoRueda) une el Indalo del Celia Viñas con Reyes Católicos. Bordea el quiosco Fernández y cruza Javier Sanz. Desde Flowers y AeMe se ven Redoble y el [Mini Bar](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=MiniBar), con sus mesas altas junto a la fachada. En el [19](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=SanCristobal19), el arco del portal queda entre los zapatos de Patricia Villanueva y las lámparas de Edison.

Del 13 al 21 hay cinco portales y doce comercios. Se puede seguir desde [La Pulpería](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Pulperia) hasta los carritos de Andarín. En el plano real, las fichas antiguas conservan los accesos por esta acera. Los dos planos mantienen el paseo de los quioscos.

## Del buzón del Zapillo a la playa por La Guinda · 30 de diciembre de 2026

El [paseo de 172 m](http://127.0.0.1:4173/?real&offline&plan=PaseoIsla) sale de la plaza del Zapillo, pasa por [las casas de la avenida del Cabo de Gata](http://127.0.0.1:4173/?real&offline&barrio=El%20Zapillo&vista=LaGuinda), baja por Isla Cristina y termina en la pasarela de Playmar. En el 157 puedes acercarte a ver las [medias lunas en el escaparate](http://127.0.0.1:4173/?real&offline&barrio=El%20Zapillo&vista=EscaparateGuinda).

En el plano real se distinguen seis casas entre los números 153 y 163 y los cuatro portales de enfrente. Se recupera el ancho de las dos aceras sin estrechar la calzada. Se puede llegar a pie desde la parada 165 y cruzar por las marcas de la avenida y de Costa del Sol. Se mantienen los destinos guardados. El plano aproximado conserva su propio paseo marítimo.

## Dos pintadas de homenaje en el Paseo · 30 de diciembre de 2026

En el plano real, busca [Eloy=campeón](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Eloy) en la valla del Paseo de Almería. El [recorrido de 96 m](http://127.0.0.1:4173/?real&offline&plan=PaseoPintadas) rodea la manzana por Castelar y lleva a [Ǝli Preciosa](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Eli) en San Francisco de Asís. También se puede recorrer en sentido inverso. En el buscador vale «Eli» con la E normal.

Las dos frases son homenajes y su ubicación es aproximada. El trazo a mano se dibuja de cerca sobre los paños libres de la obra, sin tapar la señalización ni los escaparates. El plano aproximado carece de ese vallado.

## Un kebab en El Zapillo o en la Vega de Acá · 30 de diciembre de 2026

El [paseo de 126 m por El Zapillo](http://127.0.0.1:4173/?real&offline&plan=PaseoRachid) sale de la parada 165, cruza Villaricos y sigue por Abrucena hasta el 47 de Paterna del Río. Busca el toldo de rayas, la máquina de bolas y el balcón de la casa ocre. En la [Vega de Acá](http://127.0.0.1:4173/?real&offline&plan=PaseoRachidVega) se recorren 119 m desde la parada 367 por los pasos de Árbol de la Seda y Galán de Noche. El segundo local tiene una R con corona bajo los balcones del 155.

Puedes entrar por la calle, elegir un local en el buscador o ir directamente a la barra de [Paterna del Río](http://127.0.0.1:4173/?real&offline&plan=KebabRachid) o de [Árbol de la Seda](http://127.0.0.1:4173/?real&offline&plan=KebabVega). Muévete a izquierda o derecha por el mostrador y pulsa la acción para confirmar cada elección. Los espetones giran y la bandeja pasa bajo la salsa elegida. Al oír el timbre, recoge el pedido. Si te apartas puedes volver a buscarlo. Salir cancela el pedido.

Ambos locales están disponibles en los dos planos. Los paseos desde las paradas corresponden a la cartografía incluida. El plano aproximado utiliza un bajo distinto en cada barrio. Los interiores se preparan al entrar.

## Los puestos de prensa del Paseo y del Celia Viñas · 29 de diciembre de 2026

El [Plaza](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=QuioscoPlaza), frente a Concepción Arenal, y [Toñi](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=QuioscoToni), junto al ficus, recuperan las revistas y los fascículos de antes de los traspasos. En Javier Sanz se puede [bajar del Águila a Fernández](http://127.0.0.1:4173/?real&offline&plan=PaseoPrensa) por la puerta del instituto. Son 74 m en la cartografía incluida y 87 m en el plano aproximado.

En el mostrador del [Plaza](http://127.0.0.1:4173/?real&offline&plan=CromosPlaza) se abre un sobre. Mira los dos cromos pegados arriba y el hueco libre. Cuando el marco ilumine el que te falta, pulsa de nuevo. Hay tres ilustraciones, la Alcazaba, el faro y la guitarra. Tras un acierto o una repetición puedes abrir otro sobre. Si te mueves, vuelves al Paseo.

Las cuatro casetas admiten búsqueda por nombre y llegada desde el coche. Cada una tiene su rótulo, remate y expositor. En el plano aproximado, Toñi y Fernández se adaptan al espacio libre junto a las bocacalles.

## Las dos Indalpizza de la carretera de Níjar · 29 de diciembre de 2026

En [Los Molinos](http://127.0.0.1:4173/?real&offline&plan=PaseoIndalpizza) el paseo de 80 m parte de Los Díaz. En la esquina del 278, junto a Olivo, el letrero azul y rojo gira con la fachada. En el escaparate se ven el horno y las cajas para llevar. El portal del bloque queda después de la puerta lateral. El destino guardado antes de ajustar el bajo mantiene el acceso a la pizzería.

En [La Cañada](http://127.0.0.1:4173/?real&offline&plan=PaseoIndalpizzaCanada) el recorrido de 33 m termina en la puerta de cristales de colores del comedor. La franja de locales delante de las viviendas completa el hueco hacia Miramar. Las baldosas continúan desde el bordillo hasta los escaparates a lo largo de toda la manzana. El buscador distingue «Indalpizza Los Molinos» de «Indalpizza La Cañada», incluso si el otro local está más cerca.

En el plano aproximado el primer paseo empieza en la rotonda de Instinción y el segundo en un bloque bajo de la carretera de la Cañada. Hay dos pasos de peatones para llegar a la acera de Los Molinos al salir del coche. Las vistas son exteriores.

## Artés de Arcos, por los soportales del Vicario a los Picos y la estación · 29 de diciembre de 2026

Desde la [parada 293](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=AndenArtes), el [paseo de Artés de Arcos](http://127.0.0.1:4173/?real&offline&plan=PaseoArtes) recorre 257 m. Sigue la galería del Vicario. Al otro lado de Isla de Mallorca quedan Diló, Discos Fanzine, el portal del 1 y Labra bajo los arcos. La vuelta pasa por la acera de los pares y regresa al Vicario por la plaza del Doctor Antonio Villaespesa.

El tramo está en la cartografía incluida. Se puede llegar a pie y en coche a la [tienda de discos](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=Fanzine) y al [soportal del 8](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=ArtesOcho). Las visitas a las tiendas son exteriores.

Hacia el sur, [otro paseo](http://127.0.0.1:4173/?real&offline&plan=PaseoArtesRonda) recorre 362 m por el número 11, el Bar Don Paco y la ferretería JAMA. Cruza junto a la estación y pasa por la Torre Quevedo y los soportales del [Bar Iceberg](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=Iceberg). En la puerta del 30, gira la manivela de la [máquina de bolas](http://127.0.0.1:4173/?real&offline&plan=ChiclesArtes). Su bandeja funciona por separado de la de Méndez Núñez.

## Del parque de las Tormentas a la academia Marbe · 29 de diciembre de 2026

El [paseo de Villablanca](http://127.0.0.1:4173/?real&offline&plan=PaseoMarbe) une el parque, en 222 metros, con la [Academia de Inglés Marbe](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma&vista=Marbe). En Costa de la Luz, el bloque de ladrillo gira con la acera. Busca las letras claras, los vinilos de Londres y la placa junto al 92. El [portal del 94](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma&vista=PortalLuz) queda a unos pasos.

En la cartografía incluida se puede llegar a pie o en coche. «Marbe», «Marbe Villablanca» y «Costa de la Luz 92» llevan al mismo escaparate. El nombre con el barrio permite distinguirlo de la otra academia del plano.

El escaparate y la [recepción](http://127.0.0.1:4173/?real&offline&plan=sala-1021) siguen las fotos aportadas. Tras la puerta estrecha, el mostrador blanco y la silla azul quedan a la derecha del paso al [aula](http://127.0.0.1:4173/?real&offline&plan=AulaMarbe). En el mural se reconocen la cabina roja y el reloj de Westminster. En clase se puede llegar hasta la pizarra por el pasillo entre los pupitres y volver a la calle por la misma puerta. El aula es una interpretación.

## Del quiosco a La Clásica por las terrazas · 29 de diciembre de 2026

El [paseo de noche](http://127.0.0.1:4173/?real&offline&plan=PaseoClasica) empieza en la esquina de Trajano con Conde Ofalia. Entre la heladería y la antigua entrada a los Refugios se sale al quiosco. Esta vez se pasa junto al Colón para seguir [entre las terrazas](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=TerrazasBurros) del lado de poniente. Al llegar a Villaespesa se dobla por las estrellas hacia [La Clásica](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=LaClasica).

Los 112 m se pueden completar de vuelta tras recuperar la partida. La puerta del pub se distingue entre las dos mesas altas y los toldos, enfrente del Cervantes. En el plano aproximado hay una variante de 28 m que arranca al lado del quiosco y llega al mismo rótulo. El paseo de día por la hilera de árboles sigue disponible.

## Del 18 de Julio al quiosco de la Concordia · 29 de diciembre de 2026

El [paseo de Santa Rita](http://127.0.0.1:4173/?real&offline&plan=PaseoJulio) cruza San Leonardo, pasa junto a la [Policía Nacional](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PoliciaJulio) y baja por la Rambla hasta la plaza de la Concordia. Son 340 m en la cartografía incluida. En la fachada de Alcalde Muñoz se distinguen el zócalo de piedra, la puerta de medio punto con montante de reja y escudo, las ventanas recercadas y las jardineras.

En el buscador funcionan «Comisaría del 18 de Julio» y «Policía Nacional de Alcalde Muñoz». La sede de la avenida del Mediterráneo conserva su propia entrada. Frente al quiosco de la plaza se puede [tomar un café](http://127.0.0.1:4173/?real&offline&plan=CafeJulio).

## De Bar Barro a Angelo por el Zapillo · 29 de diciembre de 2026

El [paseo entre los dos bares](http://127.0.0.1:4173/?real&offline&plan=PaseoBares) bordea el Estadio de la Juventud y llega por Bilbao al 95. Son 453 m y seis cruces en la cartografía incluida. En el plano aproximado se llega por Úbeda y Abrucena, con 408 m y cinco cruces. En la avenida de Madrid el bajo de Bar Barro conserva su portal junto a la papelería. En la calle Bilbao se añade el bloque de viviendas de Angelo con dos toldos, la terraza de baldosa verde y dos peldaños.

En la mesa de Bar Barro el personaje alterna el café con una tosta de alioli. Si te levantas a mitad del bocado, primero la deja en el plato. Las dos mesas se pueden buscar en **Qué hacer → Café y descanso**.

## Doble fila en la carretera de Granada · 29 de diciembre de 2026

[La bajada sin un roce](http://127.0.0.1:4173/?real&offline&hoy=granada) parte del acceso norte. Recorre 5,44 km en la cartografía incluida o 4,56 km en el plano aproximado. Termina en la plaza de San Sebastián. Cuenta cualquier contacto al conducir, incluso a paso de persona. Al abandonar el recorrido o recuperar el coche se puede reintentar desde la cabecera.

En ambos planos los coches detenidos en doble fila aparecen también al [conducir por libre](http://127.0.0.1:4173/?real&offline&plan=BajadaGranada). Se colocan junto a coches aparcados en los tramos anchos, con las luces de emergencia puestas. Se mantiene el paso de los autobuses y el acceso a las paradas.

## Días de consultas en Torrecárdenas · 29 de diciembre de 2026

En el [aparcamiento del hospital](http://127.0.0.1:4173/?real&offline&plan=ParkingHospital) se sortean uno o dos huecos al crear la ciudad. Hay 128 plazas en el mapa incluido y 89 en el plano aproximado. Los coches y las letras se ven también al explorar sin misión. Volver a empezar el reto mantiene los mismos huecos.

En [Aparca en Torrecárdenas](http://127.0.0.1:4173/?real&offline&hoy=hospital) se comprueban las cuatro esquinas del modelo que has elegido, su orientación y que se quede parado dentro de las rayas. El GPS indica la entrada. Si tardas en dar con un hueco, aparece primero la letra de la fila y después la posición desde el cartel. Se puede entrar de frente o marcha atrás.

## La tercera planta del Paseo, 27 · 29 de diciembre de 2026

El [portal de Neuroeducamos](http://127.0.0.1:4173/?real&offline&buscar=Neuroeducamos) da acceso a la tercera planta. El sofá queda frente al ascensor. Pasa por el hueco de la izquierda y encontrarás el gabinete con el diván verde, los lápices y [seis piezas de madera](http://127.0.0.1:4173/?real&offline&plan=CastilloMesa). Coloca una a una hasta levantar la torre del Homenaje. Puedes desmontar el castillo y empezar otra vez.

El paseo y la oficina están en el plano incluido. El coche se queda en Navarro Rodrigo. La consulta tiene una distribución propia y el juego de la mesa se ha creado para esta visita.

## Tres encargos en Cortijo Grande y Regiones · 29 de diciembre de 2026

[Hoy en Almería](http://127.0.0.1:4173/?hoy) estrena una tercera lámina del álbum. Las sesenta postales anteriores mantienen sus números. En Pizza López se comprueba la combinación de sabores y hay que llevar el pedido a La Marquesina. En la boda de San Isidro cuentan las caras de los novios y el arroz que llega a la foto. En el parque de tráfico hay tres figuras en el asfalto que recordar para corregir el parte después de la vuelta en kart. Los tres encargos se pueden completar en los dos planos.

## El banco de la plaza de las Flores y las Esclavas · 29 de diciembre de 2026

En el plano real, el [monumento a John Lennon](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Lennon) está delante de los macetones de la taberna del Nuevo Torreluz. Al lado de la guitarra hay [un sitio en el banco](http://127.0.0.1:4173/?real&offline&plan=BancoLennon). Se puede llegar desde Siloy, sentarse y salir hacia la calle Azara. El plano aproximado carece de esta terraza.

## De la plaza de San Pedro al Sagrado Corazón de Jesús · 29 de diciembre de 2026

El [paseo de las Esclavas](http://127.0.0.1:4173/?real&offline&plan=PaseoEsclavas) sale de la plaza de San Pedro y cruza Ricardos. Al salir de la Unión sigue por Gabriel Callejón hasta Padre Luque. En la calle San Pedro se ve el [frontón de la iglesia](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Esclavas) y se puede llegar a la [puerta entre las jardineras](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PuertaEsclavas).

El buscador distingue la iglesia de las Esclavas, también llamada San Pedro Viejo, de la parroquia de la plaza y del monumento de San Cristóbal. En el plano aproximado el paseo une los dos templos por Trajano.

## Patio de los Naranjos · 29 de diciembre de 2026

El paseo [de San Antón a la Misericordia](http://127.0.0.1:4173/?real&offline&plan=PaseoMisericordia) une dos patios en 240 m. Sal por la cancela de la ermita, cruza la placeta y baja por la acera de San Juan hasta la plaza de la iglesia. El último tramo sigue General Luque hasta el portón. En el plano aproximado se cruza por la Estación y la Rambla hasta la calle de la Unión.

El [portal de Defensa](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=PortalDefensa) queda bajo el balcón de la antigua Misericordia en General Luque. Ya se puede entrar al [patio de los Naranjos](http://127.0.0.1:4173/?real&offline&plan=sala-1019) y recorrer las cuatro galerías. Las columnas, los bancos, los árboles y la palmera central dejan libres los pasos entre arcos. El cerro y los tejados asoman por encima de la galería.

El cielo se ilumina con la hora de la partida. Se sale por el portón con el rótulo azul. Si la partida se guarda dentro, se recupera en el umbral. El carril de General Luque deja sitio al paso por la acera.

## Del arco de San Antón a la puerta de la ermita · 29 de diciembre de 2026

El [paseo de San Antón](http://127.0.0.1:4173/?real&offline&plan=PaseoSanAnton) arranca en la placeta. Bajo la cruz se lee el nombre de la ermita en la curva del arco. Tras las hojas abiertas de la verja, la nave queda al fondo del [patio](http://127.0.0.1:4173/?real&offline&barrio=La%20Hoya&vista=SanAnton). A un lado están la escalera y la pequeña pizarra. Enfrente, una [hornacina entre geranios](http://127.0.0.1:4173/?real&offline&barrio=La%20Hoya&vista=GeraniosAnton).

Los 28 m del recorrido terminan ante la puerta de madera. La partida se puede recuperar en el patio. En el plano aproximado se cruza la calle de las Conchas y el atrio queda recogido en el solar de la esquina.

## El patio de armas y las torres del tercer recinto · 29 de diciembre de 2026

El [paseo del castillo cristiano](http://127.0.0.1:4173/?real&offline&plan=PaseoCastillo) entra por la puerta entre los cubos de levante. Frente a la [Torre del Homenaje](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Homenaje) se abre el patio de armas. El recorrido de 144 m pasa junto al brocal octogonal que sobresale de las losas. La [reja del silo](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=SiloCastillo) se cruza a ras de suelo.

Se puede pasar bajo los [arcos de la Pólvora](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=ArcosPolvora), asomarse al patio y volver hacia la [escalera de la Noria](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=NoriaCastillo). Los 28 peldaños suben hasta el [adarve](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=AdarveNoria). El desnivel del cerro se absorbe bajo el pavimento para que la altura de los pies siga los escalones y las losas.

## San Ildefonso, entre las Mercedes y Enrique Granados · 29 de diciembre de 2026

El [paseo de Vilches a San Ildefonso](http://127.0.0.1:4173/?real&offline&plan=PaseoIldefonso) sale del andén frente a la heladería. Cruza Beata Soledad Torres Acosta y sigue la calle peatonal hasta el [portón de la Macarena](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=PortonMercedes). En la esquina, la celosía deja ver las tres cruces y el chaflán. La [entrada de la parroquia](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=SanIldefonso) está en Enrique Granados, bajo el campanario.

En el plano real son 180 m. Para regresar por otra calle se puede elegir [Acosta con Silencio](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=AcostaSilencio) y seguir hasta las casas bajas de Vilches. En el plano aproximado hay una manzana más corta con la torre, el portón y la puerta principal en dos frentes.

## Del Mesón a la balanza de Naranjito · 29 de diciembre de 2026

El [paseo hasta la frutería](http://127.0.0.1:4173/?real&offline&plan=PaseoNaranjito) cruza Altamira junto al Mesón, pasa por el 20 de Canga Argüelles y lleva hasta el toldo de Naranjito. Desde allí se puede bordear el edificio Gemelo hasta el [portal 40](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=Altamira40). Los portales del cruce siguen siendo los mismos al recuperar una partida guardada antes del ajuste.

En [la balanza del puesto](http://127.0.0.1:4173/?real&offline&plan=BalanzaAltamira) hay tres pedidos. Cuando el último está listo aparece «Al Mesón» para desandar el camino. Los puestos del Quemadero y Los Ángeles conservan sus salidas. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoNaranjito), el cruce de la frutería es el de Tirso de Molina.

## El Mesón y el 35 de Altamira · 29 de diciembre de 2026

El [paseo hasta Medrano](http://127.0.0.1:4173/?real&offline&plan=PaseoMeson) empieza en la acera de enfrente. Cruza Doctor Giménez Canga Argüelles, pasa por el portal 18 y dobla la esquina entre la ventana de El Mesón y la terraza de [El Brasero de Juan](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=ElBrasero). Se puede tomar un [café en la calle](http://127.0.0.1:4173/?real&offline&plan=CafeBrasero), levantarse y continuar hacia el escaparate de la peluquería.

La búsqueda de Medrano abre la puerta del 35 de Altamira. Una partida que tenía guardado el local en la manzana de al lado recupera la dirección corregida. El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoMeson) lleva a la terraza por el cruce de Tirso de Molina.

## Plaza 3 de Abril y La Churrería · 29 de diciembre de 2026

El [paseo hasta La Churrería](http://127.0.0.1:4173/?real&offline&plan=PaseoAbril) sale de la avenida de la Estación y sigue el espacio de las antiguas dársenas hasta los tres escalones de la terraza. También se puede llegar por el [lado de Ronda](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=RondaAbril) o por el paseo de árboles desde Hermanos Pinzón. Estos ramales enlazan con las dos aceras de Gregorio Marañón.

En el número 2, [Churros en la plaza 3 de Abril](http://127.0.0.1:4173/?real&offline&plan=ChurrosAbril) deja al personaje desayunando bajo un parasol. El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoAbril) usa una terraza más corta, en el hueco disponible junto al paso de Artés de Arcos.

## Una boda en la plaza del Padre Burló · 29 de diciembre de 2026

Desde las casas bajas se ve la [torre de San Isidro Labrador](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=TorreBurlo) en la esquina de San Francisco Javier. Sobre la cornisa asoma la campana entre los cuatro arcos. La iglesia conserva también la espadaña de la entrada.

Al cruzar hacia el [atrio](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=BodaBurlo), cuatro invitados alzan los brazos por turnos y lanzan arroz. La novia lleva el ramo y el novio saluda. Queda un paso entre los dos para entrar y regresar a la plaza. Se puede buscar «Boda en Regiones» o «Campanario de Regiones» en ambos planos.

## Las dos aceras de Gregorio Marañón · 29 de diciembre de 2026

El [paseo de Gregorio Marañón](http://127.0.0.1:4173/?real&offline&plan=PaseoMaranon) arranca en la parada 32, junto a la salida del Centro Comercial Altamira. Se puede llegar desde el pasaje o bajar del autobús, seguir los escaparates de la farmacia y de Gayva y entrar en el [patio del 35](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=PortalMaranon). En el cruce con Hermanos Pinzón se cambia de acera. La vuelta sigue los pares hacia Ronda y enlaza con la [salida del pasaje](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=SalidaAltamira).

En el 32 hay un solo restaurante con dos accesos. «LaMarca» y «La Bellota y el Buey» llevan al asador. Los destinos guardados mantienen la puerta por la que se entraba. El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoMaranon) conecta el pasaje con la cancela del 35 por Juan de la Cosa, Doctor Antonio Villaespesa y Artés de Arcos.

## La Abadía en Los Molinos · 29 de diciembre de 2026

Desde la [rotonda de Manuel Azaña](http://127.0.0.1:4173/?real&offline&barrio=Los%20Molinos&vista=LaAbadia) se distinguen los dos toldos de La Abadía. Al pasar entre ellos, las letras doradas quedan a la izquierda, bajo las vidrieras de color azul. Busca «Pub La Abadía» o «Cafetería La Abadía» para ir a la [puerta del local](http://127.0.0.1:4173/?real&offline&barrio=Los%20Molinos&vista=PubAbadia). Las partidas guardadas conservan el destino. En la acera de [Instinción](http://127.0.0.1:4173/?real&offline&barrio=Los%20Molinos&vista=Instincion), «Instinción 28» e «Instinción 30» llevan a los dos portales de las viviendas.

Para sentarte, elige [Un café en La Abadía](http://127.0.0.1:4173/?real&offline&plan=CafeAbadia). Se puede volver a la calle Instinción entre los respaldos y la fachada. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=CafeAbadia) el lateral con el nombre mira a la rotonda. Desde el coche se cruza por el paso de peatones antes de rodear las mesas.

## Coche de prácticas en la Merced · 29 de diciembre de 2026

[Conduce el coche del parque](http://127.0.0.1:4173/?real&offline&plan=KartTrafico). Si vas andando desde el antiguo INEM, busca el letrero Coche junto a la salida. El patinete se sigue cogiendo sobre la línea de cuadros. El coche se limita a la pista, alcanza 10 km/h y tiene cámara a bordo.

La vuelta guiada recorre 172 m en el mapa incluido y 88 m en el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=KartTrafico). Mantén el freno en las dos paradas. Si giras, pasas a la dirección manual y puedes tomar los ramales o dar marcha atrás. Pulsa U para cambiar de modo. Al bajar, el kart vuelve a la cochera y tu coche sigue donde lo dejaste. Al recuperar una partida guardada durante la vuelta, sigues a pie en la pista.

## La Casa Sindical y el Celia Viñas · 29 de diciembre de 2026

La [fachada de Javier Sanz](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CasaSindical) tiene once ejes de ventanas, un balcón de doble altura con dos pilares y las placas de los sindicatos hacia la esquina de Méndez Núñez. La reja del 14 queda bajo el balcón. La vista «Casa Sindical» enseña el frente desde la otra acera. La de la [escalinata](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=EscalinataSindical) llega hasta la puerta.

Desde los cuatro escalones del 14 hay unos 55 m hasta el Celia Viñas por la acera de Javier Sanz. Si partes de la panorámica, el GPS te guía por el paso de peatones. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&barrio=Centro&vista=CasaSindical) la Casa Sindical reúne las dos parcelas de la esquina y el instituto queda a unos 33 m de la escalinata.

## Calistenia en las Almadrabillas · 29 de diciembre de 2026

[Desde la parada 94, Terraza Almadrabillas](http://127.0.0.1:4173/?real&offline&plan=PaseoBarras), hay 120 m hasta las barras. Baja de la línea 7, cruza el vial del aparcamiento y sigue entre los árboles. La zona de césped queda a la derecha al llegar al paseo Carmen de Burgos. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoBarras) la salida es la parada del Club Náutico y el camino mide 111 m.

[Sube a la barra central](http://127.0.0.1:4173/?real&offline&plan=BarrasMar) por el lado del mar. Avanza para aumentar el ritmo de las dominadas y pulsa de nuevo para bajar. A los lados hay anillas, una espaldera, barras bajas y paralelas. El GPS también llega desde la [piscina exterior](http://127.0.0.1:4173/?real&offline&barrio=Las%20Almadrabillas&vista=Piscina).

## La calle de la Merced y el antiguo INEM · 29 de diciembre de 2026

Desde el [Parque Infantil de Tráfico](http://127.0.0.1:4173/?real&offline&plan=PaseoMerced), cruza Cárcel Vieja y baja por la acera de los balcones. Las dos manzanas se abren a la calle Antonio Gaudí. En la segunda, gira al final del bloque para llegar a la [entrada de la oficina de empleo](http://127.0.0.1:4173/?real&offline&barrio=Regiones%20Devastadas&vista=OficinaMerced). La entrada queda entre las barandillas, junto a la jardinera. La persiana del garaje está retranqueada para dejar libre la vía de servicio. Es una visita de exterior.

El tramo mide 153 m desde el parque. Para volver al mercado, marca el patio de Regiones. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoMerced), la pista queda al otro lado de la manzana y el camino recorre 208 m. La búsqueda admite «INEM», «SAE», «SEPE» y «La Merced 1».

## La Cúpula en la calle Granada · 29 de diciembre de 2026

El [salón de La Cúpula](http://127.0.0.1:4173/?real&offline&plan=sala-1018) abre al paseo que sube desde el Hotel Sevilla. Junto al piano hay tres mesas. La vitrina de pasteles queda a la izquierda y la de tartas llega casi a la altura de los retratos del aparador.

En el lado derecho de la barra se puede [servir un café](http://127.0.0.1:4173/?real&offline&plan=CafeAguja). Pulsa una vez para arrancar y otra cuando la aguja llegue al verde. Si la dejas girar hasta el final, la máquina se detiene sola. Puedes volver a intentarlo o dar un paso atrás. La partida guarda la vuelta al portal.

## Las dos aceras de Granada, del Hotel Sevilla al 41 · 29 de diciembre de 2026

Desde el [Hotel Sevilla](http://127.0.0.1:4173/?real&offline&plan=PaseoCruz) se cruza la calle Cruz para ver el escaparate de D. Ventura, los balcones del 29 y los bajos de Capitol. El paseo recorre 75 m por la acera de los impares hasta [La Cúpula](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=LaCupula). Para volver por la otra acera, cruza Granada y baja hacia la calle Carmelo. El GPS comparte este tramo con el del Bonillo.

El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoCruz) reúne los escaparates y los balcones en cinco edificios. El paseo mide 61 m. En el mapa incluido se conserva el destino de las partidas que señalaban la antigua tienda del 41.

## Del campus al paseo de Ribera · 29 de diciembre de 2026

El [paseo de la Universidad al mar](http://127.0.0.1:4173/?real&offline&plan=PaseoRiberaUAL) parte de la parada 144. Pasa por las velas y la fuente, recorre el patio del Edificio Central y se acerca al [Café entre naranjos](http://127.0.0.1:4173/?real&offline&barrio=Universidad&vista=CafeNaranjos). Al otro lado de la carretera sigue la escollera hasta un banco frente al mar. El recorrido mide 494 m.

La mesa y el banco se pueden usar. Desde ambos se puede volver al [patio de la Biblioteca](http://127.0.0.1:4173/?real&offline&barrio=Universidad&vista=PatioBiblioteca). El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoRiberaUAL) tiene dos velas junto al poste, un patio más pequeño y una bajada arbolada hasta el paseo. El recorrido mide 319 m.

## Pizza López en Argentinita, 82 · 29 de diciembre de 2026

El [portal frente al parque](http://127.0.0.1:4173/?real&offline&barrio=Cortijo%20Grande&vista=PizzaLopez) abre al [comedor](http://127.0.0.1:4173/?real&offline&plan=sala-1017) en los dos planos. En la cocina se ven el horno doble y la mesa de preparación. Hay paso por el centro entre los bancos corridos, las mesas y el mostrador.

En el [pedido por mitades](http://127.0.0.1:4173/?real&offline&plan=PizzaMitades) puedes combinar huerta y pepperoni en cualquier orden o elegir dos veces el mismo lado. Al recogerla se cierra la caja. Puedes repetir el pedido o salir por la misma puerta. Si recuperas la partida, el juego te deja en la acera, con el pedido pendiente descartado.

## Los portales de Argentinita · 29 de diciembre de 2026

El [paseo de Adolfo Marsillach a La Marquesina](http://127.0.0.1:4173/?real&offline&plan=PaseoArgentinita) enlaza los escaparates con el Parque de las Familias. Desde el número 82 se sigue la acera hasta Concha Mar y se cruza hacia los columpios. El paseo vuelve por el interior del parque hasta las mesas de la terraza, a 371 m de la salida.

El camino corto entre la terraza y Pizza López pasa por la otra puerta. Son 89 m por el paso de peatones frente a la pizzería. En el plano aproximado las casas y la terraza se comunican por el paseo peatonal que viene desde la avenida de la Vega de Acá. Aquí la ruta mide 85 m.

## Consultas de Torrecárdenas · 29 de diciembre de 2026

El [camino al edificio Bahía de Almería](http://127.0.0.1:4173/?real&offline&plan=PaseoConsultas) sale de la parada 22, pasa junto a los taxis y atraviesa la zona de sombra hasta el porche de consultas. Mide 172 m en el plano real y 99 m en el aproximado. Se puede pasar entre los pilares y sentarse frente al cristal.

En la cartografía incluida también se llega desde la [parada 426 del aparcamiento](http://127.0.0.1:4173/?real&offline&barrio=Torrec%C3%A1rdenas&vista=BusAparcamiento). El acceso de la calle Astrofísica y la antigua entrada del Hospital General se comunican a pie con el mismo porche. La entrada principal y la parada 21 siguen al sur.

## Los patios de La Goleta · 29 de diciembre de 2026

El [camino de Acebo a la ballena](http://127.0.0.1:4173/?real&offline&plan=PaseoGoleta) sale de Fondo Sur hacia la calle Árbol de la Seda, cruza entre los cuatro bloques de Galán de Noche y llega por Árbol del Amor al acceso oeste del parque. Son 621 m en la cartografía incluida y 654 m en el plano aproximado.

El GPS enlaza los dos paseos. Al salir del túnel de Preferencia puedes marcar la ballena, visitar la cúpula o subir al columpio y volver a Fondo Norte. El [mapa de trabajo](http://127.0.0.1:4173/docs/capital.html) ofrece los dos puntos de partida al elegir E10 y permite buscar cualquiera de los dos recorridos.

## Día de partido en La Goleta · 29 de diciembre de 2026

El [paseo de la parada 385 a Fondo Sur](http://127.0.0.1:4173/?real&offline&plan=PaseoEstadio) sigue la entrada del aparcamiento y bordea el estadio por Preferencia. En los 482 m del plano real pasa por la terraza, las puertas 5, 7, 8 y 6 y la boca del túnel. Se puede dejar la ruta para entrar a ver el césped y volver a la explanada.

En el mapa incluido se puede bajar del autobús de la línea 19 y seguir el GPS hasta la [mesa de los zumos](http://127.0.0.1:4173/?real&offline&plan=ZumoNorte). En el aproximado se sale a pie junto al poste. Cada puesto, mesa y valla tiene su propia colisión. El desvío de Preferencia queda libre en los dos mapas.

## Del patio del mercado a la pista de tráfico · 29 de diciembre de 2026

El [paseo de Regiones](http://127.0.0.1:4173/?real&offline&plan=PaseoRegiones) sale por el arco del mercado y sigue por San Francisco Javier hasta la plaza del Padre Burló. Desde las dos casas rojas se puede cruzar al atrio de San Isidro Labrador o descansar en el banco. Al final de la plaza, la cruz verde de la farmacia marca el giro por Santiago hacia la pista.

La cartografía incluida tiene 345 m de recorrido y siete pasos de peatones en el itinerario principal. El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoRegiones) rodea el surtidor y llega por el norte de San Isidro. Los dos conservan la visita al Parque Infantil de Tráfico y la llegada desde el coche. La ficha de la farmacia acepta la posición anterior al recuperar la partida.

## De Travesuras a la esquina de Lima · 28 de diciembre de 2026

En la cartografía incluida hay 64 m a pie desde Dulces Travesuras hasta el [Salón de Juego Play](http://127.0.0.1:4173/?real&offline&buscar=Sal%C3%B3n+Play). El [Estanco Ciudad Jardín](http://127.0.0.1:4173/?real&offline&buscar=Estanco+Ja%C3%A9n) da a Ferrocarril y a Jaén. Al doblar la esquina se ve el toldo de [El Patrón del Sur](http://127.0.0.1:4173/?real&offline&buscar=El+Patr%C3%B3n+del+Sur) y, enfrente, el salón junto al portal del 63. [Fotos de los tres locales](docs/galeria.html#portales).

Si guardaste la partida con destino a la antigua oficina de Cajamar o a De par en par, el GPS te lleva al estanco o al bar. El plano aproximado carece de este cruce.

## El paseo de Vilches y las tiendas de la avenida · 28 de diciembre de 2026

El [paseo de la calle Granada a la plaza de toros](http://127.0.0.1:4173/?real&offline&plan=PaseoVilches) recorre 211 m. Cruza junto a la torre de Quintana, se acerca a los balcones del 13 y vuelve al banco del andén central. Desde los cuatro arcos de la huevería puedes desviarte hacia las [casas bajas](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros&vista=CasasVilches) o seguir por los impares hasta la heladería.

Se han dibujado 18 edificios con portales que se pueden buscar. La mediana queda libre de coches aparcados y conserva el giro de Quintana. Las tres salidas del aparcamiento se ven desde la calle. El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoVilches) conserva una sola calzada, tres edificios y un paseo de 70 m. [Galería](docs/galeria.html#capital) · [Paseos y fichas destacados](docs/capital.md#paseos-y-fichas-destacados).

## Compañía de María en Lugares de interés · 28 de diciembre de 2026

La [Compañía de María](http://127.0.0.1:4173/?real&offline&lugar=79) se puede marcar desde el mapa, el buscador y **Cultura y patrimonio**. Es el lugar 80 de la lista. Su identificador es el 79 porque la numeración empieza en cero. Se conservan los anteriores, los enlaces de Centro y el [paseo hasta el Celia Viñas](http://127.0.0.1:4173/?real&offline&plan=PaseoJavierSanz).

El [icono de la Compañía de María](docs/capturas/mapaCompania.jpg) se sitúa sobre el edificio en ambos planos. La vista general mira desde la acera de enfrente. El [acceso al portón desde el coche](http://127.0.0.1:4173/?real&offline&lugar=79&vista=PuertaCompania&coche) conserva el tramo a pie al guardar y volver. El paso de peatones de la visita se ha colocado para el juego.

## Entre el vagón y el Cable Inglés · 28 de diciembre de 2026

El [paseo del parque de la Estación](http://127.0.0.1:4173/?real&offline&plan=PaseoCisterna) parte del antiguo vagón cisterna. Recorre 249 m entre los juegos, la pista amarilla, las palmeras y la puerta del cargadero. Desde el jardín se puede marcar el mirador del Cable como destino, subir a las vías en la cancela y volver al vagón al bajar. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoCisterna) son 180 m con tres cruces.

Se puede tomar impulso en los dos [columpios](http://127.0.0.1:4173/?real&offline&barrio=Las%20Almadrabillas&vista=ColumpioEstacion) y jugar en la [rayuela amarilla](http://127.0.0.1:4173/?real&offline&plan=RayuelaEstacion), inspirada en las fotos de la apertura del parque. La mejor marca es común con el patio del Padre Méndez. El progreso de su reto sigue ligado al colegio. [Imágenes del paseo](docs/galeria.html#capital).

## Las 500 Viviendas por dentro · 28 de diciembre de 2026

El [paseo de la plaza de la Infancia](http://127.0.0.1:4173/?real&offline&plan=PaseoInfancia) rodea los bloques de Darrícal, pasa por Mercado frente a las balconadas azules y acaba en un banco de Albox, entre Adra y Cantoria. Se puede llegar a pie desde [la parada de taxis](http://127.0.0.1:4173/?real&offline&plan=PaseoDarrical) por Matías y la farmacia. El nuevo tramo tiene 180 m. Las ocho puertas de la plaza, Adra, Cantoria y Sorbas se pueden buscar por calle y número.

En la [mesa de la plaza](http://127.0.0.1:4173/?real&offline&plan=Peonza), lanza la peonza y párala cuando la punta de acero cruce el aro dorado. El aviso también indica el color. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoInfancia), el patio, el antiguo autoservicio, la mesa y el banco se conectan por un paseo de 27 m al lado de la farmacia. [Imágenes del paseo](docs/galeria.html#capital).

## De las barracas de Pavía al patio del Socorro · 28 de diciembre de 2026

El [paseo del Socorro](http://127.0.0.1:4173/?real&offline&plan=PaseoSocorro) sale del mercado de Pavía, pasa por los balcones del Ancla, dobla junto a las casas bajas y cruza frente a las macetas de El Tintero. Dentro del antiguo colegio, el vestíbulo comunica la puerta del 23 con el [banco del patio](http://127.0.0.1:4173/?real&offline&barrio=La%20Chanca&vista=PatioSocorro). Desde el centro también puedes volver entre las barracas al [quiosco de churros](http://127.0.0.1:4173/?real&offline&plan=DesayunoPavia).

Son 154 m en el mapa incluido. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoSocorro) se reconocen los balcones y el local rosa en las manzanas de Alfarería y Alborán. El paseo recorre 105 m hasta el portal, donde termina la parcela del colegio. [Imágenes del paseo](docs/galeria.html#capital).

## Desde la tetería hasta la fuente de la Culebra · 28 de diciembre de 2026

El [paseo de Almanzor](http://127.0.0.1:4173/?real&offline&plan=PaseoAlmanzor) empieza en Almedina Baraka, cruza al pie de la Alcazaba y sube por las puertas de la Guardia y de la Justicia hasta la fuente de la Culebra, en el primer recinto. Son 231 m en el plano incluido y 182 m en el [aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoAlmanzor), donde se cruzan Almanzor y La Hoya antes del único giro de la escalinata. Al mirar atrás desde la acera, la cámara se eleva sobre los vagones del tren turístico, incluso con el tráfico desactivado.

En el [patio de la tetería](http://127.0.0.1:4173/?real&offline&plan=sala-1016) se puede rodear la fuente octogonal, pasar junto a los arcos y [servir un té](http://127.0.0.1:4173/?real&offline&plan=TeMoruno). El nivel sube hasta que cierras el grifo. Se corta también si te alejas o se llena el vaso. [Ver las imágenes](docs/galeria.html#capital).

## Bajo los arcos y sobre la Plaza Vieja · 28 de diciembre de 2026

El [paseo de los soportales](http://127.0.0.1:4173/?real&offline&plan=PaseoSoportales) parte de las Claras en Jovellanos. Entra por Marín, recorre las cuatro galerías y termina en el [Centro de Interpretación Patrimonial](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PuertaCIP). Son 288 m en el plano incluido y 193 en el [aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoSoportales). La guía a pie también conecta la plaza con la fuente de Real en el plano incluido.

En la [recepción](http://127.0.0.1:4173/?real&offline&plan=sala-1015) hay una maqueta del Cable Inglés. El ascensor lleva al [mirador de la tercera planta](http://127.0.0.1:4173/?real&offline&plan=MiradorCIP). La terraza da al reloj del Ayuntamiento y a la Alcazaba. Los prismáticos admiten tres aumentos. Al recuperar una partida guardada arriba se vuelve al portal. [Ver las imágenes](docs/galeria.html#capital).

## De las dársenas al Museo de Arte · 28 de diciembre de 2026

El [paseo del Preventorio](http://127.0.0.1:4173/?real&offline&plan=PaseoPreventorio) sale de la Intermodal por el vestíbulo. Atraviesa los pasos de la plaza de la Estación y rodea el museo hasta el banco del jardín. La rampa lleva bajo los arcos. Desde allí hay tres escalones hasta la [plaza Carlos Cano](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=CarlosCano) y la acera de Ronda que da a la fuente de la plaza de Barcelona. Son 310 m a pie.

La entrada por el porche lleva a [La bahía en movimiento](http://127.0.0.1:4173/?real&offline&plan=sala-1014), una exposición creada para el juego. Hay cinco estampas, un punto de información y una escultura de tres velas que gira y se frena junto a la peana. El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoPreventorio) conserva el jardín y la sala en una parcela más corta. Sus 319 m de paseo cruzan por las marcas del acceso a la terminal. [Ver las imágenes](docs/galeria.html#capital).

## El Zapillo entre Costa del Sol y la arena · 28 de diciembre de 2026

El [paseo de Costa del Sol](http://127.0.0.1:4173/?real&offline&plan=PaseoCostaSol) sale del patio Miguel Naveros, pasa por Plaza Market y el toldo de Martínez y vuelve desde el Tahití hasta la pasarela de Coto de Doñana. Son 210 m entre los edificios y la arena. También se puede llegar por Antonio Atienza y seguir por el lado del mar hacia Playmar.

Las mesas quedan detrás de las palmeras. En la del centro, bajo el toldo amarillo, se puede [tomar un zumo de naranja](http://127.0.0.1:4173/?real&offline&plan=ZumoMartinez). El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoCostaSol) conserva sus calles y tiene un recorrido de 205 m con rebajes donde empieza la arena. [Ver las imágenes](docs/galeria.html#capital).

## Desde Puerta de Purchena hasta el Bonillo · 28 de diciembre de 2026

El [paseo de Granada](http://127.0.0.1:4173/?real&offline&plan=PaseoGranada) sube 170 m desde la esquina de Orberá por la acera de los impares, con un ramal a la terraza de Barea. Frente al Hotel Sevilla se cruza hacia la farmacia y el Bonillo. Se han rehecho las balconadas de las casas bajas, los miradores, la esquina del Triunfo y los escaparates a ambos lados de la calle. El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoGranada) sigue su propio trazado en 162 m.

Se puede [entrar en el Bar Bonillo](http://127.0.0.1:4173/?real&offline&plan=sala-1013) y [pedir las bravas](http://127.0.0.1:4173/?real&offline&plan=Bravas). En cada visita se empieza con la barra libre. El primer pedido trae una ración, el segundo añade las turbo y el tercero retira los platos. Al reanudar una partida guardada en el bar se vuelve a la puerta. [Imágenes del paseo y la barra](docs/galeria.html#capital).

## Entre los patios de Nueva Andalucía y la barra del Roypa · 28 de diciembre de 2026

El [paseo de Cubillas](http://127.0.0.1:4173/?real&offline&plan=PaseoCubillas) sale del pasaje de Blas Otero y recorre 259 m hasta Padre Méndez. Pasa por el portal del 4 y deja a un lado el [banco de los naranjos](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=BancoCubillas) antes de girar por Vicente Aleixandre y cruzar Santiago. Las tres torres en cruz tienen frentes de ladrillo claro, rejas y balcones de esquina. Diez bloques completan los tramos de los patios y las calles de alrededor.

En el 111 de Padre Méndez hay [churros en la terraza](http://127.0.0.1:4173/?real&offline&plan=ChurrosRoypa). Se puede seguir hasta la barra, el asador de Santiago o el quiosco de la plaza. Los dos desayunos y el Conservatorio comparten indicaciones a pie. El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoCubillas) conserva los patios, el banco y la terraza en 174 m. [Imágenes del paseo](docs/galeria.html#capital).

## Desde los murales a las galerías de El Puche · 28 de diciembre de 2026

El [paseo de las galerías](http://127.0.0.1:4173/?real&offline&plan=PaseoGalerias) recorre 441 m desde Ítaca hasta Santa María Madre de Dios. Cruza Mar de Alborán hacia los dúplex, entra en Malagueñas y pasa por Romances y Tangos. Siete pórticos dan a Mare Nostrum. Las lámparas quedan bajo las pasarelas. Desde los murales también se puede volver a la grada para [ver el partido](http://127.0.0.1:4173/?real&offline&plan=PartidoPuche).

Hay dos desvíos cortos. La [escalera de Malagueñas](http://127.0.0.1:4173/?real&offline&barrio=El%20Puche&vista=GaleriaPuche) sube en dos tramos al descansillo. El [patio de los Tangos](http://127.0.0.1:4173/?real&offline&barrio=El%20Puche&vista=PatioTangos) tiene un banco bajo los listones frente a la ropa tendida. El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoGalerias) reúne las galerías en una calle y enlaza las dos visitas en 350 m. [Imágenes del recorrido](docs/galeria.html#capital).

## Dos plazas y las calles de los pájaros en San Luis · 28 de diciembre de 2026

El [paseo de Mirlo](http://127.0.0.1:4173/?real&offline&plan=PaseoMirlo) sale junto a las [damas](http://127.0.0.1:4173/?real&offline&plan=Damas). En 277 m dobla por las casas de Avión, cruza Jilguero, pasa ante las rejas y las pérgolas de Ruiseñor y busca el toldo de la Bodega Sánchez. Desde Mirlo se llega hasta las capotas y la escalera del templete. Allí se puede [tocar el metalófono](http://127.0.0.1:4173/?real&offline&plan=Metalofono).

El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoMirlo) concentra las terrazas y los escaparates en dos hileras y entra por Antonio Cano en 286 m. [Vistas de las casas y los comercios](docs/galeria.html#capital). Falta enlazar el lado de Alondra con San Luis Gonzaga.

## Del banco de lectura a la fuente de Oliveros · 28 de diciembre de 2026

El [paseo de 247 m](http://127.0.0.1:4173/?real&offline&plan=PaseoOliveros) cruza Hermanos Machado frente a la biblioteca, pasa bajo los ficus de Nuevos Ministerios y baja por Rafael Alberti. Se puede [tomar café en el Lubrín](http://127.0.0.1:4173/?real&offline&plan=CafeLubrin), entrar en la plaza por el lado de Santa Teresa y rodear el surtidor hasta los columpios. [Fotos de las oficinas, el café y el parque](docs/galeria.html#capital).

El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoOliveros) pasa por Núñez de Balboa y Juan Lirola en 297 m. El [paseo anterior desde Diputación](http://127.0.0.1:4173/?real&offline&plan=PaseoVillaespesa) conserva su escalera, la rampa y la llegada al vestíbulo. Falta continuar hacia la Rambla por Canónigo Molina Alonso.

## El Tagarete, de Ferrocarril a la calle Lima · 28 de diciembre de 2026

El [paseo de 162 m](http://127.0.0.1:4173/?real&offline&plan=PaseoTagarete) sale del taller del 85 y recorre la hilera de palmeras. Desde la [tertulia del Tagarete](http://127.0.0.1:4173/?real&offline&plan=Tagarete) se cruza Locomotora, se pasa junto a las plazas en batería del 13 de Moratín y se llega a los tres arcos de la bodega. [Fotos de Ferrocarril, los bloques y la bodega](docs/galeria.html#capital).

En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoTagarete) son 23 m desde el banco a la acera de enfrente. Se conservan las llegadas antiguas de Lima 57 y de la bodega. Quedan el tramo entre el 65 y el 85 de Ferrocarril y la salida hacia las Alpujarras.

## En autobús al mercado de Los Ángeles · 28 de diciembre de 2026

El [paseo de 221 m](http://127.0.0.1:4173/?real&offline&plan=PaseoAngeles) empieza en la parada 281 de la línea 18, Rambla · Humilladero. La senda bajo los árboles cruza Fernández Caballero, Lopán y Llano Amarillo. Desde la plaza se puede entrar por las dos puertas, recorrer los pasillos bajo los siete lucernarios y [pesar fruta en la balanza](http://127.0.0.1:4173/?real&offline&plan=BalanzaAngeles). Al completar los tres pedidos puedes volver a la parada con el GPS. [Fotos de la parada, la cubierta y el interior](docs/galeria.html#capital).

El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoAngeles) concentra los puestos en una nave de una entrada a 26 m de la balanza. En El Quemadero se conservan la misión de los 210 gramos y la vuelta al ruedo. Falta continuar los bajos de Campogris y llegar hasta la calle Granada.

## Del Museo a la galería de Altamira · 28 de diciembre de 2026

El [paseo de Altamira](http://127.0.0.1:4173/?real&offline&plan=PaseoAltamira) recorre 231 m desde la plaza del Museo hasta la calle Doctor Gregorio Marañón. Baja los peldaños, sigue Azorín y cruza frente a [Los Pacos](http://127.0.0.1:4173/?real&offline&plan=CafePacos). Después de la terraza, el ábaco de colores anuncia la llegada al centro comercial. El acceso desde Ronda lleva al [patio de las palmeras](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=PatioAltamira). Hay un banco bajo el voladizo y carteles que identifican las dos salidas.

El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoAltamira) permite cruzar el patio en 19 m desde el luminoso hasta Juan de la Cosa. Queda por detallar el resto de la manzana hacia Hermanos Pinzón. [Fotos del juego](docs/galeria.html#capital).

## De San Pío X a la plaza del Zapillo · 28 de diciembre de 2026

El [paseo de Tejar](http://127.0.0.1:4173/?real&offline&plan=PaseoTejar) lleva en 89 m del atrio al banco de la plaza por los pasos de Manuel Sánchez y Villaricos. La cubierta de San Pío X se abre en abanico desde el lucernario. En la plaza se puede [desayunar churros](http://127.0.0.1:4173/?real&offline&plan=ChurrosZapillo), rodear el recinto infantil y salir por el buzón junto a la parada. La [galería](docs/galeria.html#capital) permite ver el recorrido antes de jugar.

El [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoTejar) condensa el paseo en 28 m, con un único cruce y un puesto. En la cartografía incluida se han ajustado los dos cruces de Tejar y el acceso a la refresquería. El punto de partida de la misión de aparcamiento se conserva en ambos planos. Falta conectar la parada con la playa por Isla Cristina.

## Santa Rita y Santos Zárate · 28 de diciembre de 2026

El [paseo de Santa Rita](http://127.0.0.1:4173/?real&offline&plan=PaseoSantaRita) recorre 53 m entre el quiosco y el banco de la plaza triangular. La [confitería del número 1](http://127.0.0.1:4173/?real&offline&buscar=Confiter%C3%ADa%20Santa%20Rita) conserva el destino de las partidas antiguas, ahora frente al acceso bajo el toldo curvo. Se puede [tomar un café](http://127.0.0.1:4173/?real&offline&plan=CafeRita) y volver por el paso de Santos Zárate. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoSantaRita) se accede por un pasaje sin tráfico. Las [capturas de la plaza](docs/galeria.html#capital) muestran la esquina, el escaparate de noche y la terraza. En C01 quedan los portales de Alcalde Muñoz entre las dos plazas.

## Plan de modelado de la capital · 28 de diciembre de 2026

El [plan por zonas](docs/capital.md) parte de 76 recorridos de trabajo repartidos entre los 34 barrios del menú. Cada fila separa lo visitable de la siguiente intervención. El [mapa de trabajo](http://127.0.0.1:4173/docs/capital.html) lee esa misma tabla con `npm start`, admite búsquedas, filtra por prioridad y abre el acceso en el juego. La prueba de `tests/extract.test.mjs` comprueba las claves de barrio y vista y la posición de cada llegada.

## La calle Ferrocarril y el portal del 27 del Paseo · 28 de diciembre de 2026

En la cartografía incluida, el [paseo de Ferrocarril](http://127.0.0.1:4173/?real&offline&plan=PaseoFerrocarril) recorre 158 m desde la Casa Hermandad del Encuentro hasta El Rincón Goloso. El portón granate está en el 13, a la izquierda del antiguo local de Baterías Cazorla. Tras cruzar Andalucía y Jaén, el jugador encuentra en la misma acera el Estanco Ciudad Jardín, Dulces Travesuras, el portal del 65, Pescadería La Mar Chica y El Rincón Goloso. Buscar el nombre anterior, Dulce Mar, lleva a Travesuras. El GPS reconoce los destinos antiguos de las partidas guardadas.

[Neuroeducamos](http://127.0.0.1:4173/?real&offline&buscar=Neuroeducamos) se encuentra buscando también «psicología infantil». En el 27 del Paseo de Almería se distinguen la puerta del edificio, la placa de la tercera planta y el escaparate de Mango. En coche se continúa a pie desde Navarro Rodrigo. Los dos tramos tienen [vistas en la galería](docs/galeria.html#portales).

## El arco y los títeres del Diezmo · 28 de diciembre de 2026

En los dos planos se puede [pasar bajo el arco](http://127.0.0.1:4173/?real&offline&plan=PaseoDiezmo) y volver por el patio. La ruta a pie mide 54 m en la cartografía incluida y 34 m en la aproximada. Los dos accesos conservan la plaza de aparcamiento fuera de la portada. El mapa incluido permite buscar 15 portales. La [galería del barrio](docs/galeria.html#diezmo) muestra las garitas, la portada, las casas y la función.

En [La cabra y el sombrero](http://127.0.0.1:4173/?real&offline&plan=Titeres) se puede marcar cada salto o dar los tres toques seguidos. Al caminar se recupera la vista normal. La partida conserva la posición y el paseo, y la función se puede repetir desde el principio. El teatrillo y el argumento son una recreación para el juego.

La publicación del GPS dejó `master` en `5a8dcc7` y `web` en `dfc6918`. Pasaron las 1.571 pruebas y coincidían los 83 archivos de la distribución.

## Del coche a la actividad · 28 de diciembre de 2026

**Llegar en coche** en los enlaces de planes de la galería permite aparcar y seguir el GPS a pie. El navegador indica los metros que quedan a pie. El juego conserva el plan elegido al bajar, incluso si varias actividades comparten la misma puerta en Alcampo o en La Voz. La plaza del Niño Jesús y los dos lados de Darrícal se identifican como 500 Viviendas tanto en coche como a pie. En ambos mapas las tres paradas del tren tienen una ruta por el lado de embarque. Se puede probar desde [Reina Regente](http://127.0.0.1:4173/?real&offline&plan=TrenRegente&coche), [la Alcazaba](http://127.0.0.1:4173/?real&offline&plan=TrenAlcazaba&coche) o [la estación](http://127.0.0.1:4173/?real&offline&plan=TrenEstacion&coche).

La publicación de Costacabana dejó `master` en `7d629ed` y `web` en `1ade4fe`. Pasaron las 1.569 pruebas y coincidían los 83 archivos de la distribución.

## Costacabana, del jardín de Casa Luxor al mar · 28 de diciembre de 2026

El [paseo de 301 m](http://127.0.0.1:4173/?real&offline&plan=PaseoCostacabana) del mapa incluido enlaza el 92 de Brighton con la arena por Dickens, Luxor, Milton y el paseo de la Marinera. Hay diez direcciones para buscar, seis sillas libres en [El Lagarto](http://127.0.0.1:4173/?real&offline&plan=CafeLagarto), cuatro en el [patio de Los Amigos](http://127.0.0.1:4173/?real&offline&plan=CafeAmigos) y cuatro pasarelas más en el extremo de levante. La [galería de Costacabana](docs/galeria.html#costacabana) reúne 23 vistas.

En ambos mapas se puede [volar una cometa](http://127.0.0.1:4173/?real&offline&plan=Cometa) con tres cámaras, cinco aros y vuelo libre. El plano aproximado tiene una pasarela propia desde la carretera de la Universidad. Las [pruebas de Costacabana](tests/costacabana.mjs) cubren la llegada en coche, la vuelta a pie, la partida guardada y el movimiento de la cometa a distintas tasas de fotogramas.

La publicación de Araceli dejó `master` en `23f5105` y `web` en `5bf6412`. Pasaron las 1.555 pruebas y coincidían los 83 archivos de la distribución.

## Tres huertos y la cuesta de Araceli · 28 de diciembre de 2026

El [paseo de Villamaría a Gredos](http://127.0.0.1:4173/?real&offline&plan=PaseoGredos) tiene 78 m en el mapa incluido y 44 m en el aproximado. Se puede [regar el bancal de tomates](http://127.0.0.1:4173/?real&offline&plan=RiegoVillamaria) sin perder el itinerario. Las otras dos llaves están en la [Esmeralda](http://127.0.0.1:4173/?real&offline&plan=RiegoEsmeralda) y en [Antonia Mercé](http://127.0.0.1:4173/?real&offline&plan=RiegoAntoniaMerce). La partida conserva el recorrido. Los aspersores y la humedad son efectos temporales.

La [galería de Araceli y los huertos](docs/galeria.html#gredos) reúne 18 vistas. El mapa incluido suma el canal de Villamaría, el cauce seco con su arboleda y siete portales. La escalinata del 4 y los accesos desde el coche se comprueban en [las pruebas de Gredos](tests/gredos.mjs). El [plan de visitas](docs/hitos.md#revisiones-a-pie-después-de-los-50-puntos) recoge también la continuación en Costacabana.

La publicación de San Luis dejó `master` en `22ca9e2` y `web` en `ef1e965`. Pasaron las 1.545 pruebas y coincidían los 83 archivos de la distribución.

## San Luis, de la calle Avión a la mesa de damas · 28 de diciembre de 2026

En ambos mapas se puede [jugar a las damas](http://127.0.0.1:4173/?real&offline&plan=Damas) contra el dispositivo. Las fichas se mueven con el tiempo de simulación. El tablero conserva la partida mientras siga abierta la sesión, incluso si se vuelve a la plaza durante una captura. La posición del personaje se guarda como en el resto del juego.

En la cartografía incluida, el [paseo de 69 m](http://127.0.0.1:4173/?real&offline&plan=PaseoSanLuis) recorre las columnas, cruza al mosaico y rodea la palmera hasta el toldo. El buscador recoge Avión 40A, 40B, 40C y 41, Halcón 8 y el número 4 de la plaza. El [álbum de San Luis](docs/galeria.html#sanluis) muestra también las dos hileras de casas escalonadas. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=Damas) se han adaptado la mesa, los bancos y la cubierta al espacio libre junto a la calle.

La publicación de las 500 Viviendas, Azara y Méndez Núñez dejó `master` en `e3ad4a1` y `web` en `ca0db16`. Pasaron las 1.532 pruebas y coincidían los 83 archivos de la distribución.

## Del Torreluz a Jovellanos y de Reyes Católicos a la Casa Sindical · 28 de diciembre de 2026

En el mapa incluido se han cerrado los dos tramos del centro que quedaban en [el plan de visitas](docs/hitos.md#revisiones-a-pie-después-de-los-50-puntos). El [paseo de Azara](http://127.0.0.1:4173/?real&offline&plan=PaseoAzara) discurre 138 m entre la terraza del hotel y la fuente de Jovellanos. Se pueden buscar el [2](http://127.0.0.1:4173/?real&offline&buscar=Azara+2) y el [3](http://127.0.0.1:4173/?real&offline&buscar=Azara+3) y volver junto a la [droguería con los faroles encendidos](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=FarolesAzara). Ver [las imágenes](docs/galeria.html#calles) y [las pruebas de Tiendas y Real](tests/real-tiendas.mjs).

El [paseo de Méndez Núñez](http://127.0.0.1:4173/?real&offline&plan=PaseoMendez) acaba 118 m más adelante, arriba de los cuatro escalones de Javier Sanz, 14. Hay ocho sillas libres repartidas entre tres terrazas. [Chi·tón](http://127.0.0.1:4173/?real&offline&plan=CafeMendez) empieza con el personaje tomando asiento. La [máquina del 23](http://127.0.0.1:4173/?real&offline&plan=Chicles) permite girar la manivela, ver la caída de la bola y probar cuatro sabores. En las [pruebas de Méndez Núñez](tests/mendez.mjs) se comprueban el giro por la acera de Javier Sanz, la partida guardada, los portales, la altura de las sillas y el movimiento de la máquina. [Galería del tramo](docs/galeria.html#mendez).

## Las 500 Viviendas a pie y en taxi · 28 de diciembre de 2026

El [paseo de Darrícal](http://127.0.0.1:4173/?real&offline&plan=PaseoDarrical) recorre 78 m desde la fila de taxis hasta la farmacia. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoDarrical) son 43 m. En ambos se puede tomar el café, sentarse en el banco del jardín y elegir destino en un taxi. Ver [las trece capturas](docs/galeria.html#quinientas).

En la cartografía incluida se pueden buscar diez portales de cinco bloques de la plaza del Niño Jesús, Darrícal, Alsodux y Santander. En el plano aproximado se han adaptado los números 1 y 2 de la plaza. Las [pruebas de las 500 Viviendas](tests/kiosko-matias.mjs) cubren la llegada en coche, las tres cebras del mapa incluido, el banco, el paso entre los veladores, el guardado y la primera salida en taxi. Los viajes a la Rambla, Mediterráneo y Torrecárdenas se han comprobado en ambos planos.

La publicación de los centros comerciales dejó `master` en `301836f` y `web` en `9a35729`. Las 1.519 pruebas pasaron y los 83 archivos de la distribución coincidían con la rama publicada.

## Mediterráneo y Torrecárdenas · 28 de diciembre de 2026

En [Mediterráneo](http://127.0.0.1:4173/?real&offline&plan=PaseoMediterraneo), el GPS va del porche rojo a la entrada norte por el paseo de palmeras (162 m). Las dos puertas de cristal se abren al acercarte. Puedes entrar y salir por cualquiera de ellas. En [Torrecárdenas](http://127.0.0.1:4173/?real&offline&plan=PaseoTorrecardenas) recorre las dos marquesinas curvas, la esquina de Primark y la galería hasta las fuentes (198 m). El paso junto a la escalera está a nivel de calle.

En el plano aproximado los dos recorridos miden 92 m. El de [Torrecárdenas](http://127.0.0.1:4173/?local&offline&plan=PaseoTorrecardenas) se queda en el exterior, entre los restaurantes y los cines. Las [seis vistas](docs/galeria.html#comerciales) y las [pruebas](tests/centros-comerciales.mjs) cubren la llegada, la vuelta, el guardado y la apertura independiente de las correderas. Siguiente tramo en las 500 Viviendas, desde el Kiosko Matías.

La publicación anterior del tren turístico dejó `master` en `028e0c3` y `web` en `ba8cf3a`. Los 83 archivos de la distribución coincidían con la rama publicada.

## Tren turístico · 27 de diciembre de 2026

[Viaje en el mapa incluido](http://127.0.0.1:4173/?real&offline&plan=TrenTuristico) · [Plano aproximado](http://127.0.0.1:4173/?local&offline&plan=TrenTuristico) · [Seis capturas](docs/galeria.html#tren) · [Controles](GUIA.md#una-vuelta-en-el-tren-turístico)

La locomotora y tres remolques unen Reina Regente, la Alcazaba y la antigua estación. Puedes subir desde la acera o comenzar en el segundo vagón. La vista exterior se acerca al eje de las calles estrechas. Las otras dos cámaras miran desde el asiento y la cabina. El tren sigue circulando después de bajar.

El recorrido mide 4,87 km en la cartografía incluida y 3,69 km en el plano aproximado. Las pruebas de [tren turístico](tests/tren-turistico.mjs) cubren las curvas, la salida con tráfico, las cámaras, la petición de parada y la recuperación de la partida. Se conservan el mapa comprimido y las texturas.

## El Puche, Alcampo, plaza Galeno y La Voz · 27 de diciembre de 2026

La [galería de las cuatro visitas](docs/galeria.html#visitas) abre los destinos a pie o en coche. Los paseos y los interiores funcionan en la cartografía incluida y en el plano aproximado.

- [Centro vecinal de El Puche](http://127.0.0.1:4173/?real&offline&plan=PaseoPuche). Los 60 m de GPS unen los murales de Ítaca con la [grada](http://127.0.0.1:4173/?local&offline&plan=PartidoPuche). Los dos columpios quedan en el patio. `src/levante-puche-centro.js` enlaza los accesos y la pista. `src/pistas.js` mantiene un balón y un equipo por cancha. Las pruebas están en `tests/levante.mjs`.
- [Alcampo](http://127.0.0.1:4173/?real&offline&lugar=23&vista=Hipermercado). Desde la [torre de la avenida](http://127.0.0.1:4173/?local&offline&lugar=23&vista=Alcampo) se distingue la aguja en los dos planos. La [galería local](http://127.0.0.1:4173/?local&offline&lugar=23&vista=Interior) también da acceso a la tienda 109. Los ascensores al aparcamiento pertenecen al mapa incluido. `src/alcampo-plan.js` comparte posiciones de productos y cajas con la malla, el radar y la compra. `tests/alcampo.mjs` recorre la galería, paga los tres artículos, recoge el tique y sale.
- [Plaza Galeno](http://127.0.0.1:4173/?real&offline&plan=PaseoGaleno). La vista de Demóstenes parte de la acera de enfrente. Al aparcar, el GPS sigue por la [casa del número 38](http://127.0.0.1:4173/?real&offline&buscar=Calle+de+la+Almedina+38). Desde la bocacalle se rodea el jardín a pie y se puede buscar cada uno de los siete números. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoGaleno) la acera de la Almedina llega a la plaza. `src/galeno-plan.js` sitúa las fincas y `tests/galeno.mjs` verifica accesos y vuelta.
- [Edificio Laura](http://127.0.0.1:4173/?real&offline&barrio=Cortijo%20Grande&vista=LaVoz). El número 159 da a la [redacción](http://127.0.0.1:4173/?real&offline&plan=PortadaVoz) y al [estudio](http://127.0.0.1:4173/?local&offline&plan=RadioAlmeria). `src/la-voz.js` conserva la ficha de la avenida. La sala 1012 se construye al entrar. `src/boletin.js` selecciona la portada y gobierna la emisión con el reloj de simulación. `tools/avisos.py` calcula niveles cada 50 ms a partir del audio. Ver `tests/la-voz.mjs`, `tests/voice.test.mjs` y `tests/render.test.mjs`.

Los [créditos y referencias](docs/referencias.md) recogen las decisiones de escala y las partes recreadas. El mapa comprimido y las texturas se conservan.

## Lugares emblemáticos · 27 de diciembre de 2026

**Para retomar el trabajo**

Están revisados los **50 lugares** del [plan de la ciudad](docs/hitos.md). La última ronda va desde el Museo de la Guitarra (36) hasta [Diputación, Reyes Católicos y los colegios](#diputación-reyes-católicos-y-los-cuatro-colegios) (49 y 50). El [entorno del Kiosko Matías](docs/hitos.md#revisiones-a-pie-después-de-los-50-puntos) en las 500 Viviendas se recorre desde Darrícal y la farmacia.

El [plan de 50 puntos](docs/hitos.md) enlaza cada lugar con el juego. La lista se publicó en `c99181a` tras Méndez Núñez y los accesos del ferial. Desde `bb52775` y `cc22b36` funciona en ambos planos el [Paseo de la Fama](http://127.0.0.1:4173/?real&offline&plan=PaseoFama). Para leer una estrella directamente, prueba [Eduardo Fajardo](http://127.0.0.1:4173/?real&offline&buscar=Eduardo+Fajardo) o [Paula Echevarría](http://127.0.0.1:4173/?local&offline&buscar=Paula+Echevarria), pulsa **F** y amplía con **V**. También hay botones táctiles y **A** e **Y** en el mando.

`src/estrellas.js` reúne 40 inscripciones y su año. `src/paseo-fama.js` coloca las dos filas, las vistas y el GPS de 142 m o 122 m. Se usa una aproximación para la separación de las placas, sin numeración oficial. En el plano local hay paso hasta Gerona, acceso al Cervantes y al palco, con la misma sala que en la cartografía incluida. Las pruebas de `tests/estrellas.mjs` y `tests/paseos-centro.mjs` recorren las dos filas, verifican las búsquedas y recuperan el GPS tras guardar.

Desde `1799a26` en el mapa incluido se puede [atravesar la Escuela de Arte](http://127.0.0.1:4173/?real&offline&plan=PaseoClaustro) desde [Pablo Cazard](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PabloCazard). El GPS recorre 75 m por las dos cancelas. Se puede guardar en el patio y hacer el camino de vuelta desde la plaza de la Virgen del Mar. Hay cuatro bancos, dos filas de bicicletas y pasos de peatones hacia General Tamayo y Martínez Campos. En los números 23 y 25 de General Tamayo se encuentran el Instituto Andaluz de la Juventud y CABA.

`src/plaza-cazard.js` y `src/portada-cazard.js` comparten la calle y el umbral con `src/escuela-arte.js`. Para cambiar los pasos del patio revisa también `src/claustro-arte.js` y `src/paseos-centro.js`. Las pruebas de `tests/aceras-centro.mjs` llegan a pie desde las estrellas y recorren los dos carriles de General Tamayo. El número y el orden de las 436 bicicletas del mapa incluido se conservan.

Desde `4f5f207` la torre del [52 del Paseo](http://127.0.0.1:4173/?real&offline&buscar=Catalana+Occidente), la [esquina del 54 con Poeta Villaespesa 2](http://127.0.0.1:4173/?local&offline&buscar=Poeta+Villaespesa+2) y el [8 de Marqués de Heredia](http://127.0.0.1:4173/?real&offline&buscar=Marqu%C3%A9s+de+Heredia+8) tienen portales en ambos planos. `src/frente-villaespesa.js` conserva la ficha 13 del banco en la cartografía incluida. En ese mapa se puede cruzar la terraza del Círculo desde las estrellas, entre los macetones y la cartelera. Las pruebas recorren los accesos a pie en ambos sentidos y validan también las llegadas en coche.

### La portada y las casetas

Desde `5b10cf6`, en los dos planos, [la portada de noche](http://127.0.0.1:4173/?real&offline&plan=Feria) reproduce el montaje de 2026. Se puede cruzar por los tres vanos. En `src/portada.js` se resuelven los apoyos y el pavimento junto al carril bici. Los balcones y el torreón se cargan por niveles de detalle. Se conserva el lugar 63.

Desde [Árbol del Paraíso en coche](http://127.0.0.1:4173/?real&offline&barrio=La%20Goleta&vista=Caseta&coche) el GPS sigue por la acera, la portada y los arcos de luz hasta sentarse. En **Qué hacer → Café y descanso** están [La Pita](http://127.0.0.1:4173/?real&offline&plan=LaPita) y la [Caseta Municipal](http://127.0.0.1:4173/?local&offline&plan=CasetaMunicipal). Cada mesa tiene dos sillas libres. `src/accesos-feria.js` enlaza los dos porches de `src/casetas-feria.js` con los pasos del GPS. Las pruebas de `tests/casetas-feria.mjs` recorren el itinerario tras bajar y guardar. El plano incluido tiene siete casetas tradicionales y catorce juveniles. Las ubicaciones y el reparto de las mesas son aproximados. El plano local mantiene su propia distribución.

### De la portada a la noria

A partir de `0b6b8ce` se puede ir desde la portada hasta la noria. Abre [el paseo de la Feria](http://127.0.0.1:4173/?real&offline&plan=PaseoFeria) o [llega en coche a la taquilla](http://127.0.0.1:4173/?real&offline&barrio=La%20Goleta&vista=Taquilla&coche). Tras trasladar la rueda a la parcela de adultos, el camino desde la portada mide 533 m en el mapa incluido y 234 m en el aproximado. Desde el coche son 188 m por Zapillo o 280 m por la portada, respectivamente. Se puede recorrer en ambos sentidos y enlaza las mesas de las casetas. `src/calle-puestos.js` coloca el solado y los arcos. `src/paseo-feria.js` enlaza los pasos del GPS. Las pruebas de `tests/paseo-feria.mjs` comprueban la vuelta y el guardado en mitad de la ruta.

[La noria](http://127.0.0.1:4173/?real&offline&lugar=64) mantiene el lugar 64. La plataforma y las dos rampas están fuera del cauce. En `src/wheel.js` se resuelven el giro de las 24 cabinas y la reanudación si el chasis ocupa el antiguo embarque. `src/noria-panoramica.js` y `src/noria-taquilla.js` separan los elementos móviles de la estación. Para probar la vuelta de 45 segundos y las tres vistas, abre [Subir a la noria](http://127.0.0.1:4173/?real&offline&plan=noria).

### De las atracciones a primera fila

En `c56b1ba` se abrió el acceso lateral. El paseo desde [el mirador de la noria](http://127.0.0.1:4173/?real&offline&plan=PaseoConciertos) hasta la pista mide 141 m. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoConciertos) son 491 m por las casetas. Para llegar a primera fila desde la taquilla marca **Cantante Internacional** en el mapa. El GPS entra en el recinto desde la misma calle y sigue hasta el micrófono. En `src/real-feria.js` se ajustan el pavimento, los pasos y el acceso oriental. `src/guirnalda.js` dibuja los arcos de luz entre las palmeras. El guardado distingue el antiguo punto de embarque y la calle contigua. Si se cambia de mapa a bordo se baja en la estación nueva.

### Los cacharros de la Feria

Desde `6e64174` hay siete modelos nuevos en los dos planos. [La Cárcel XXL, Gigant Maxx](http://127.0.0.1:4173/?real&offline&barrio=La%20Goleta&vista=Cacharros) y [Látigo Macareno](http://127.0.0.1:4173/?local&offline&barrio=La%20Goleta&vista=Latigo) flanquean la rueda. En el mapa incluido se llega también con el GPS a los [autos de choque](http://127.0.0.1:4173/?real&offline&barrio=La%20Goleta&vista=AutosFeria), la [barca](http://127.0.0.1:4173/?real&offline&barrio=La%20Goleta&vista=BarcaFeria) y las dos montañas, [Ratón Vacilón](http://127.0.0.1:4173/?real&offline&barrio=La%20Goleta&vista=RatonVacilon) y [Jet Star](http://127.0.0.1:4173/?real&offline&barrio=La%20Goleta&vista=JetStar). Las máquinas forman parte del paisaje. Se mantiene la vuelta jugable de la noria.

`src/atracciones-feria.js` coloca las plataformas. `src/pista-feria.js` separa la estructura, el detalle cercano y las piezas móviles. `src/via-feria.js` calcula la vía que comparten los vagones y los raíles. `tests/atracciones.test.mjs` comprueba las mallas, las articulaciones y el movimiento con varias cámaras. En el plano incluido se han ampliado los puestos y las atracciones infantiles. En una segunda visita a la Feria se pueden revisar las ventas del lado oeste y los aparcamientos. Las medidas y la selección de máquinas se explican en [las referencias](docs/referencias.md#atracciones-de-adultos).

### De Purchena a Plaza Vieja

Tras publicar los cacharros en `6e64174` (web `1117e6c`, 1.104 pruebas), se han recorrido los puntos 7 a 9 del [plan](docs/hitos.md) y actualizado la [galería del centro](docs/galeria.html#centro). El mapa incluido conserva los portales anteriores y añade vistas de los Aljibes y las Flores.

- Desde [Tenor Iribarne](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=TenorIribarne) se ven el Cañillo, la estatua y los miradores hacia Regocijos. `src/purchena.js` y los módulos de cada fachada distinguen los números 1 a 5 y el entorno de los Refugios. La Castiza tiene dos asientos disponibles. En `tests/purchena.mjs` se comprueban los locales y los giros en torno a la plaza.
- [Los Aljibes de Jayrán](http://127.0.0.1:4173/?real&offline&plan=sala-1009) se visitan desde Tenor Iribarne 20 o directamente en [el tablao](http://127.0.0.1:4173/?real&offline&plan=Tablao). `src/aljibes-jayran.js` añade la sala 1009 bajo la calle. La reanudación devuelve al jugador al exterior. Para probar el GPS al aparcar, abre [la llegada en coche](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=AljibesJayran&coche). En [Santiago](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Santiago) se puede pasar bajo la torre hacia Hernán Cortés y tomar asiento en [la plaza de las Flores](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PlazaFlores). Pruebas en `tests/aceras-centro.mjs`.
- En [Plaza Vieja](http://127.0.0.1:4173/?real&offline&lugar=7) están el pavimento de 2025, el reloj, las arquerías y la columna de los Coloraos. Sigue por los pasajes de Mariana, Padre Payán, Marín o Pósito. `src/plaza-vieja.js` reparte el trabajo entre el pavimento, las cuatro galerías y el arbolado. El [plano aproximado](http://127.0.0.1:4173/?local&offline&lugar=7) adapta la forma de los soportales a sus calles. Pruebas en `tests/plaza-vieja.mjs`.

Los puntos 7 a 9 se publicaron en `f794897` y `9f48f2c` (web `16f9dae`, 1.121 pruebas). Para recorrerlos juntos en el mapa incluido, abre [el paseo de 415 m](http://127.0.0.1:4173/?real&offline&plan=PaseoTiendas) desde el Kiosco Amalia. El GPS de `src/paseo-tiendas.js` atraviesa el pórtico de Santiago y sale a las Flores. Desde Azara sigue por las Tiendas, cruza Jovellanos y sube por Mariana. Se puede [llegar en coche](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Coloraos&coche) y hacer los últimos 99 m a pie. `tests/paseos-centro.mjs` prueba la reanudación tras aparcar y a mitad del paseo.

`src/losas-tiendas.js` prolonga la hilera de mármol por los 123 m peatonales hasta Jovellanos. `src/entoldado.js` resuelve también los anclajes de verano en Tenor Iribarne y San Francisco de Asís. Si cambian las fachadas comprueba el paso a la escalera de Mariana y los giros hacia Real y Floridablanca. Los ajustes de los ejes de la calzada se hacen en `juntoAlConvento` de `src/survey.js`. Las pruebas de `tests/purchena.mjs` recorren las curvas con dos carrocerías.

El paseo se publicó en `a9ad118` (web `afa6552`, 1.126 pruebas). En el cruce con Mariana, al girar hacia el este, la ficha 347 lleva a [Jovellanos 7](http://127.0.0.1:4173/?real&offline&buscar=Jovellanos+7). `src/fachada-puga.js` y `src/letrero-puga.js` resuelven los balcones, la esquina y las letras. La puerta de la derecha abre [la taberna](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=BarraPuga), sala 1010. Se construye al entrar. `src/jovellanos.js` enlaza la entrada con el plano y el GPS de [la llegada en coche](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CasaPuga&coche). En `tests/jovellanos.mjs` se comprueban la búsqueda, los trayectos al comedor y la recuperación de la partida en la acera. La distribución interior es aproximada.

Casa Puga se publicó en `b527201` (web `9ef22c9`, 1.128 pruebas). El Quincho, La Chumbera y los locales entre Azara y Jovellanos se revisan en el punto 23.

### La Catedral y la Virgen del Mar

Los puntos 10 y 11 del [plan](docs/hitos.md) se pueden abrir desde [la galería](docs/galeria.html#centro). El lugar 3 y sus visitas interiores mantienen sus claves. La Catedral cambia en los dos planos. En la cartografía incluida, `src/catedral-plaza.js` coloca el mármol y las 24 palmeras entre la portada y el [Palacio Episcopal](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Episcopal). Las agujas de la torre siguen la hora del juego. `src/catedral-cubo.js` resuelve el encuentro con el Sol y la cabecera. La [terraza del hotel](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=TerrazaCatedral) tiene acceso por el palmeral.

En [Santo Domingo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=VirgenMar) se han ajustado el atrio, las dos portadas y las fachadas hasta la [entrada del colegio](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Milagro). Las ocho sillas libres de [La Marimorena](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Marimorena) y los ocho bancos de los jardines dejan paso a la fuente. En el 10 se mantiene la fachada apeada y no se han anticipado restauraciones del santuario. Los ornamentos de las dos iglesias, el tamaño del mobiliario y algunas alturas son aproximaciones.

Con `&coche`, `src/accesos-catedral.js` enlaza siete aparcamientos con la acera, desde los 8 m para [la portada del santuario](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=VirgenMar&coche) hasta los 26 m del [Sol de Portocarrero](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=SolPortocarrero&coche). `tests/catedral.mjs` prueba el guardado al bajar, las calles, las dos terrazas y el reloj. `tests/aceras-centro.mjs` cubre los portales, la fuente y el paso por el claustro.

Las dos plazas se publicaron en `8319cb8` (web `7b9c415`, 1.137 pruebas). El nuevo [paseo de la Catedral a la Virgen del Mar](http://127.0.0.1:4173/?real&offline&plan=PaseoCatedral) recorre 365 m por Cubo, Bendicho, Cisneros, Solís, Real y Gravina. Se puede guardar y retomar en ambos sentidos. La red a pie de `src/bendicho-plan.js` permite ir de [la Casa de los Puche](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Puche) al busto de Celia Viñas en 32 m. Desde allí hay 60 m hasta el [Rincón de Espronceda](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Espronceda). Con coche, el último tramo hasta la sede sale de Murillo y mide 27 m. Se puede subir por la cancela hasta la puerta exterior.

`src/cisneros.js` dibuja la esquina del 2 con Solís y el frente blanco del 6. `src/survey.js` recupera espacio de acera en Real, Gravina y Murillo. `tests/catedral.mjs`, `tests/paseos-centro.mjs` y `tests/purchena.mjs` recorren los jardines, la escalinata, los pasos de cebra y los giros de coche y furgoneta.

El paseo se publicó en `e9bfa71` (web `97116aa`, 1.140 pruebas). La simulación completó 582 tramos, otros 87 con tráfico y los 660 viajes de autobús y taxi.

Al salir de Cisneros, gira hacia poniente para ver la [Casa de los Leones en Solís 9](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=CasaLeones). Son 46 m desde [la llegada en coche](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=CasaLeones&coche). El mismo portal se encuentra por su nombre y su número. `src/casa-leones.js` une el salón con las contraventanas de la planta alta. `src/portales-solis.js`, `src/solis.js`, `src/real-solis.js` y `src/torre-bendicho.js` cubren las dos aceras, los extremos de la plaza y los quiebros hasta el estudio del 66 de Real. Se conservan el paso a la Casa de los Puche, el giro al garaje de Manuel Luque y el camino peatonal. Pruebas en `tests/solis.mjs`, `tests/catedral.mjs` y `tests/purchena.mjs`.

La ronda de Solís se publicó en `4244742` con las 1142 pruebas correctas. Desde `9ec563d` en el cruce de Real con Gravina se distinguen [La Bilbaína](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Bilbaina), [Papelería Valero](http://127.0.0.1:4173/?real&offline&buscar=Papeler%C3%ADa+Valero), el solar de los números 75 a 79 y las dos filas de naranjos. `src/gravina.js` reúne las ocho fichas y la llegada desde el coche. El [arco de Braulio Moreno](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=ArcoBraulio) se atraviesa desde Real hasta la tapia del león. `tests/gravina.mjs` revisa los dos niveles de detalle, ambas aceras y la partida guardada bajo el arco. Con `&coche` quedan 15 m a pie hasta la esquina y 8 m hasta el arco. La búsqueda de Real 74 o Real 85 sitúa al jugador en la acera de su portal. La prueba de cámara comprueba los dos anchos de pantalla junto a las rejas.

### Al pie del Saliente

La ronda del arco de Braulio se cerró con `5bcab48` y 1.146 pruebas. En el mapa incluido hay dos llegadas nuevas, [Almanzor y la Reina](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Almanzor) y [Hércules](http://127.0.0.1:4173/?real&offline&barrio=La%20Hoya&vista=Hercules). A pie desde el coche quedan 8 y 9 m. En `src/almanzor-plan.js` se conservan los sentidos de circulación y el paso de la L1 de La Reina 17 a Alcazaba. El vallado ocupa la manzana derribada en 2026 y la roca sigue el adarve del Saliente. Las fachadas de catorce fincas se reparten entre `src/casas-reina.js`, `src/casas-hercules.js` y `src/casas-acosta.js`. Los quince portales se buscan por dirección. `tests/almanzor.mjs` comprueba las aceras, los giros, las mallas, la cámara y la recuperación del GPS tras bajar del coche.

### De Hércules a los Jardines Mediterráneos

Tras `6988347` se añadió [el paseo por La Hoya](http://127.0.0.1:4173/?real&offline&plan=PaseoHoya). Son 399 m por Viña, Luna, el balcón del dique, la explanada, las escaleras entre los balates y el gran partidor hasta Jayrán. El plano incluido añade las vistas `BalconHoya`, `Explanada` y `AlbercaBaja`. El plano aproximado conserva los enlaces de sus dos puntos de agua. El [lugar 29 en coche](http://127.0.0.1:4173/?real&offline&lugar=29&coche) deja 239 m a pie desde Almanzor por Patio Rey Moro, igual que la entrada de barrio. El acceso desde Hércules se conserva para las vistas individuales. Se mantiene la posición original de la visita, en el camino de los roales.

`src/hoya-plan.js` fija niveles y cruces, `src/roales-hoya.js` dibuja 42 parterres, `src/balates-hoya.js` y `src/dique-hoya.js` colocan el huerto, escaleras, ocho bancos y paseo de las Gacelas. `src/paseo-hoya.js` comparte los recorridos con el GPS. `tests/paratas.mjs` prueba 42 rutas a pie además de las siete llegadas en coche, rampas, peldaños y asientos del balcón. `tests/paseos-centro.mjs` guarda la partida en plena subida y recorre el camino de vuelta.

### San Cristóbal, La Chanca y la plaza de Pavía

La Hoya se publicó con `25ac76b` y `853eb81` (web `3e3c212`, 1.155 pruebas). Los puntos 13 y 14 del [plan](docs/hitos.md) añaden dos paseos a **Qué hacer**. En la [galería del casco occidental](docs/galeria.html#poniente) están las llegadas a los jardines, al cerro y a Pavía.

- [Pósito → mirador de San Cristóbal](http://127.0.0.1:4173/?real&offline&plan=PaseoCerro) recorre 238 m, con los seis tramos de subida, el vía crucis, la plaza, los peldaños del Sagrado Corazón y una vista de la ciudad al atardecer. Los jardines, los gaviones, los accesos del coche y los dos frentes de dúplex se reparten entre `src/cerro-*.js` y `src/casco-oeste-cristobal.js`. El plano aproximado conserva cuatro niveles con una subida de 29 m.
- [Mercado de Pavía → los churros](http://127.0.0.1:4173/?real&offline&plan=PaseoPavia) recorre 112 m en la cartografía incluida y 101 m en el plano aproximado. Los dos pabellones tienen 48 barracas y el pasillo se cubre con siete velas. Hay cuatro quioscos. La entrada directa a la [mesa de desayuno](http://127.0.0.1:4173/?real&offline&plan=La+Chanca-DesayunoPavia) deja al personaje sentado. El lugar 20 abre en Bergantín. En el plano incluido prueba también [la cuesta de Remo](http://127.0.0.1:4173/?real&offline&barrio=La%20Chanca&vista=Remo) y [Plaza de Pavía 18](http://127.0.0.1:4173/?real&offline&buscar=Plaza+de+Pav%C3%ADa+18).

`tests/cerro-san-cristobal.mjs`, `tests/pavia.mjs` y `tests/paseos-poniente.mjs` comprueban las alturas, las fachadas, las dos vueltas del mercado, la partida antigua, los trayectos desde el coche y el café al terminar. Las fuentes y estimaciones de altura y color están en [referencias](docs/referencias.md#cerro-de-san-cristóbal-y-subida-desde-pósito).

### Del Parque Viejo al muelle de Levante

Los puntos 13 y 14 quedaron publicados en `1150e20` y `1f5d8e8` con `web` en `9e1fc79`. Pasaron las 1.175 pruebas.

Los puntos 15 y 16 se pueden revisar desde la [galería del parque y del puerto](docs/galeria.html#parque). Los tres paseos están en **Qué hacer → Paseos con GPS** y admiten ida, vuelta y recuperación a mitad del camino.

- [Parque Nicolás Salmerón](http://127.0.0.1:4173/?real&offline&plan=PaseoSalmeron) recorre 989 m o 977 m en el plano aproximado. Va del estanque de Chafarinas a las letras vegetales pasando por el Discóbolo, Navarro Rodrigo, los Peces, el templete, los Delfines y el Remador. En la cartografía incluida se puede visitar [la escalera de San Luis](http://127.0.0.1:4173/?real&offline&barrio=Casco+histórico&vista=SanLuis), sentarse bajo el ficus de [La Hormiguita](http://127.0.0.1:4173/?real&offline&plan=Casco+histórico-Hormiguita) y tomar café en [La Favorita](http://127.0.0.1:4173/?real&offline&plan=Centro-Favorita). La ficha 1321 sigue aceptando «Motown».
- [Plaza de las Velas](http://127.0.0.1:4173/?real&offline&plan=PaseoVelas) baja 245 m o 137 m desde el tomate hasta el Indalo de la fuente de los pueblos. La escultura es itinerante. El monolito conserva los 102 pueblos de la inscripción histórica y la fuente tiene 103 surtidores.
- [Muelle de Levante](http://127.0.0.1:4173/?real&offline&plan=PaseoLevante) recorre 329 m o 338 m desde la rosa de los vientos hasta la Autoridad Portuaria, pasando junto a la entrada y el mástil. La disposición de los vasos se adapta al espacio del plano local.

`src/paseo-parque.js` y `src/paso-levante.js` conectan los ejes peatonales. `src/accesos-parque.js` conserva la entrada desde el viario y permite seguir a pie desde cada parada de coche. En los [Peces](http://127.0.0.1:4173/?real&offline&lugar=32&coche) quedan unos 25 m tras bajar del coche en la cartografía incluida. En el plano aproximado se llega a la acera de la Marina. Las comprobaciones de paso, aparcamiento y recuperación están en `tests/parque-salmeron.mjs`, `tests/plaza-velas.mjs` y `tests/paseos-parque.mjs`.

En el Parque Nuevo y Levante, las losas se han ajustado a las filas de aparcabicis de la versión anterior. Se han cotejado con `1f5d8e8` las 431 bicicletas y los 274 patinetes, incluido su orden en la partida. Se conservan 181 aparcabicis y 173 puntos para elegir patinete. Las pruebas de `tests/centro-actual.mjs` ejercitan también las dos filas sobre las nuevas aceras.

### El cargadero y las estaciones de ferrocarril

Los puntos 15 y 16 se publicaron en `4bdbe58` y `de62479` con `web` en `6d97c42`. Pasaron las 1.201 pruebas, 582 tramos en autobús, 87 con tráfico y 660 viajes.

Los puntos 17 y 18 tienen [galería conjunta](docs/galeria.html#ferrocarril). El plano del juego distingue el suelo de las Almadrabillas del tablero, con agua entre las pilas en la cartografía incluida.

- [Acceso al Cable Inglés](http://127.0.0.1:4173/?real&offline&barrio=Las+Almadrabillas&vista=PuertaCable) y [paseo sobre las vías](http://127.0.0.1:4173/?real&offline&plan=lugar-1). Los 530 m sobre el tablero, a partir de la cancela, se pueden recorrer con GPS. Al [llegar en coche](http://127.0.0.1:4173/?real&offline&lugar=33&coche) sigue primero la rampa y pulsa **F** o la acción de subir. Hay vistas sobre [el memorial](http://127.0.0.1:4173/?real&offline&lugar=33&vista=ExplanadaCable), [las vías](http://127.0.0.1:4173/?real&offline&lugar=33&vista=ViasCable) y [la ciudad desde el mar](http://127.0.0.1:4173/?real&offline&lugar=33&vista=TierraCable). Se mantienen las entradas al extremo del cargadero y al ferri. Se han modelado 21 pórticos, 84 apoyos y 60 vertederas. La rampa y la distribución de los desvíos se adaptan al recorrido.
- [Monumento a la Tolerancia → la cala](http://127.0.0.1:4173/?real&offline&plan=PaseoAlmadrabillas) recorre 100 m o 73 m bordeando las 142 columnas y el relieve. El GPS de la plaza llega al destino 34, sin quedarse en la calle.
- [Andén histórico → taquillas](http://127.0.0.1:4173/?real&offline&plan=PaseoEstaciones) pasa bajo la marquesina y rodea el pabellón de poniente. Sigue por [la vidriera y el reloj](http://127.0.0.1:4173/?real&offline&lugar=8&vista=Reloj) hacia la Intermodal en 171 m o 183 m. Entra por la puerta de la estación histórica para ver la maqueta. Está disponible también [la fachada iluminada](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=EstacionNoche). Se mantiene el uso de la Intermodal y se omiten los cortes de obra provisionales.

`src/paseo-almadrabillas.js` y `src/estacion-enlace.js` reúnen los accesos desde la calle. `src/partida.js` conserva la vista del destino, si la tiene. Al reabrir, `src/simulation.js` comprueba que exista en el plano. Las partidas anteriores, sin vista, siguen llegando a la entrada principal. En `tests/cable.mjs` y `tests/estacion-ferrocarril.mjs` se comprueban altura, recorridos, salida del coche y recuperación de la ruta.

Los pies de piedra de las vidrieras de `a4c47a3` ocupan también las cuatro esquinas del plano de colisiones del vestíbulo. En la prueba de la plaza de Barcelona se distingue el tiempo de paso de la cola de coches del que tarda la bici en retomar el carril.

### Casa del Cine y jardín del Cortijo Romero

El Cable y la estación se publicaron con `a4c47a3` y `70c20b2` (web `0b24a67`, 1.228 pruebas). En el punto 19 del [plan](docs/hitos.md) se puede [llegar en coche](http://127.0.0.1:4173/?real&offline&lugar=18&coche) y continuar a pie por la cancela o empezar en [las pérgolas](http://127.0.0.1:4173/?real&offline&plan=PaseoRomero). El paseo de 69 m en el mapa incluido y 61 m en el plano aproximado termina en el porche. **F**, **A** del mando o **Entrar** abre la sala. El recorrido conserva el destino al guardar en la fuente y se puede desandar tras salir.

- La [galería del Cortijo Romero](docs/galeria.html#cine) recorre la entrada, los dos niveles del jardín, el salón y el mirador. Los rincones se agrupan con Villablanca en **La Loma**. El [estanque](http://127.0.0.1:4173/?real&offline&barrio=La+Loma&vista=EstanqueCine) se visita desde la terraza en la cartografía incluida. En el plano local el estanque es más pequeño y la cancela da al camino sur.
- `src/cortijo.js` enlaza el aparcamiento con el jardín y registra las visitas. `src/cortijo-salon.js` y `src/cortijo-escalera.js` comparten la altura del [mirador](http://127.0.0.1:4173/?real&offline&plan=MiradorCine). El [proyector](http://127.0.0.1:4173/?real&offline&plan=Postales) usa la lámina local y los pies de foto de `src/postales.js`. Las ocho imágenes cambian al interactuar. Las pruebas de paso, reanudación, planta y proyección están en `tests/casa-cine.mjs`.
- El interior se adapta para el juego. La vegetación, la fuente, el agua y las cotas son aproximaciones. Consulta las [referencias de la casa](docs/referencias.md#casa-del-cine-y-jardín-del-cortijo-romero) antes de ajustar las entradas.

En `0561d63` quedó abierta la casa. La llegada en coche queda junto a la verja de poniente de Camino Romero, a unos 44 m andando del jardín. Los postes de las pérgolas permiten centrar la cámara en horizontal y vertical. Al tocar las redes de caminos, `tests/padre-mendez.mjs` localiza la del barrio por sus cruces, con independencia del orden de construcción.

### El Zapillo, el Auditorio y el faro de San Telmo

La Casa del Cine se publicó en `0561d63` y `d12ce0d` (web `df35af9`, 1.240 pruebas). Los puntos 20 y 21 completan la primera lista de lugares. La [galería del litoral](docs/galeria.html#litoral) tiene 24 vistas, desde Playmar hasta la luz del faro. Hay tres paseos nuevos, con ida, vuelta y reanudación a mitad de camino en ambos planos.

- [Tres Torres a El Palmeral](http://127.0.0.1:4173/?real&offline&plan=PaseoZapillo) mide 309 m en el mapa incluido y 356 m en el aproximado, donde se rodean cuatro bocacalles por el lado de la arena. `src/paseo-zapillo.js` enlaza la orilla, la acera, los accesos por ambas pasarelas y el [café en Santa Clara](http://127.0.0.1:4173/?real&offline&plan=El+Zapillo-TerrazaSantaClara). La hora de la partida regula los gestos de conversación de los cuatro vecinos de las mesas laterales. El acceso desde la playa pasa por detrás de las duchas. [Isla Cristina](http://127.0.0.1:4173/?real&offline&barrio=El+Zapillo&vista=IslaCristina) y Playmar requieren el mapa incluido. Los aseos de la zona de baño quedan a los lados del paso hasta la sombra. Las sillas anfibias son parte del decorado.
- [Columnata del Auditorio a la marquesina](http://127.0.0.1:4173/?real&offline&plan=PaseoAuditorio) recorre 81 y 82 m. `src/paseo-auditorio.js` enlaza el aparcamiento con el patio y la plaza de Alfredo Kraus. Se puede entrar a la sala por las cinco puertas. Conserva los pasos del jardín hacia la faluca al revisar `src/jardines-padilla.js`.
- [Subida al faro](http://127.0.0.1:4173/?real&offline&plan=PaseoSanTelmo) recorre 216 y 195 m. En `src/san-telmo.js` el camino termina tras 22 peldaños junto a la reja. El acceso a los [prismáticos](http://127.0.0.1:4173/?real&offline&lugar=17&vista=Prismaticos) se desvía antes de subir. Comprueba también [la llegada en coche](http://127.0.0.1:4173/?real&offline&lugar=17&vista=Reja&coche) y la [vista aérea](http://127.0.0.1:4173/?real&offline&lugar=17&vuelo). El interior de la batería queda cerrado.
- Las pruebas de `tests/zapillo-paseo.mjs`, `tests/san-telmo.mjs` y `tests/poniente.mjs` cubren las visitas y los enlaces. En las comprobaciones a pie entre los puntos de cada zona pasaron 100 combinaciones en la cartografía incluida y 82 en la aproximada.

El litoral quedó en `7b855a5`. Las tres cajas de escalera de las Tres Torres comparten cota con el zócalo de los comercios. Sobre las once plantas, el duodécimo tramo da al casetón. Al cambiar las alturas, revisa `src/zapillo-torres.js` y la comprobación de los cuerpos retranqueados en `tests/extract.test.mjs`. También pasaron 582 tramos de autobús, 87 con tráfico y 660 viajes.

### Marqués de Heredia, las Tiendas y Jovellanos

Los puntos 20 y 21 se publicaron en `7b855a5` y `e7422cb` (web `2b4f874`, 1.260 pruebas). Los puntos 22 y 23 tienen [23 vistas del centro](docs/galeria.html#calles). La galería abre cada fachada por su dirección y los dos paseos nuevos se pueden reanudar y desandar.

- [Plaza de los Burros](http://127.0.0.1:4173/?real&offline&plan=PaseoBurros) sale de Poeta Villaespesa, recorre Martínez Campos y acaba en el quiosco de los Refugios. Son 82 m en el mapa incluido. En el plano aproximado la plaza se acerca al teatro y son 48 m. Se puede usar el banco curvo y tomar [café con churros en el Colón](http://127.0.0.1:4173/?real&offline&plan=Centro-ChurrosColon). En ambos planos se llega desde la mesa al quiosco en menos de 10 m.
- En la cartografía incluida, al ir [en coche al quiosco](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=MarquesHeredia&coche) quedan 29 m a pie desde Lachambre. Los locales y portales de la plaza se reparten por las dos aceras. [La Uva Roja](http://127.0.0.1:4173/?real&offline&buscar=La+Uva+Roja) conserva la ficha 295 y el nombre anterior en la búsqueda. El acceso al [portal del 8](http://127.0.0.1:4173/?real&offline&buscar=Marques+de+Heredia+8&coche) se acorta de 185 a 83 m desde el coche. Ver `src/frentes-heredia.js`, `src/paseo-burros.js` y `tests/marques-heredia.mjs`.
- En el mapa incluido, [desde La Sirena hasta Casa Puga](http://127.0.0.1:4173/?real&offline&plan=PaseoJovellanos) hay 71 m por Real. En la [fuente de la bola](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=BolaJovellanos) el GPS gira hacia la acera de los impares, con un solo cruce de Jovellanos. Se entra a la taberna al llegar y se puede desandar el paseo al salir. El camino de [Amalia a Plaza Vieja](http://127.0.0.1:4173/?real&offline&plan=PaseoTiendas) se mantiene en 415 m por Azara y Mariana.
- `src/real-tiendas.js` coordina 38 frentes de 20 edificios, doce fichas existentes y ocho altas. [La antigua droguería](http://127.0.0.1:4173/?real&offline&buscar=Antigua+Drogueria+Juanjo) tiene el cierre bajado y [Juanjo](http://127.0.0.1:4173/?real&offline&buscar=Drogueria+Juanjo) se encuentra en Azara 13. El nombre [Real 31](http://127.0.0.1:4173/?real&offline&buscar=Real+31) corresponde al 31 de las Tiendas. `src/paseo-jovellanos.js` comparte con el buscador la vista del mural. En `tests/real-tiendas.mjs` se comprueban las catorce sillas, el GPS, las entradas y la salida por Lectoral Sirvent.
- Comprobadas 108 llegadas en coche con los doce modelos. Se han verificado el último tramo a pie y los enlaces de las 458 vistas de la galería.

La revisión del centro de `80b13fb` incluye el recorrido a pie. En coche se sale de Ricardos por Doctor Gómez Ulla, Conde Ofalia, Lachambre y Rueda López. `src/survey.js` conserva la zona peatonal del Paseo y deja volver desde los portales de Ricardos al cruce de Gómez Ulla. En Lachambre el tramo de los escaparates utiliza los apliques de La Cueva. La prueba de los bancos de Montserrat se limita a su nave para que el banco curvo no cuente como asiento de la iglesia. Tras el cambio de sentido de `6a556fe`, una partida anterior de Conde Ofalia conserva el coche y recupera la ruta por Lachambre. La de Orberá todavía necesita trasladarlo. La señal de Ricardos deja libre el paso exterior del Goya. Pasan las diez pruebas de estos accesos.

### San Sebastián y el Mercado Central

Los puntos 22 y 23 se publicaron en `80b13fb`, `6a556fe` y `f59c560` (web `451f395`, 1.277 pruebas). Los puntos 24 y 25 añaden [una sección de 33 vistas](docs/galeria.html#abastos) y estos dos paseos en la cartografía incluida.

- [La Espera y Barea](http://127.0.0.1:4173/?real&offline&plan=PaseoSebastian) recorre 30 m desde el bronce de Javier Huecas hasta la terraza, pasando frente al atrio. En `src/plaza-sebastian.js` se enlazan la acera, el paso de peatones de Alcalde Muñoz, las seis mesas y el banco de siete plazas. La portada, el reloj y el campanario de `src/sebastian-portada.js` y `src/sebastian-naves.js` también se ven en el plano aproximado.
- [Mercado Central](http://127.0.0.1:4173/?real&offline&plan=PaseoMercado) sigue 143 m desde Aguilar de Campoo hasta la terraza de La Bodeguilla. Se entra por la escalinata y se sale por la rampa norte tras cruzar la nave. Se puede [tomar café entre los puestos](http://127.0.0.1:4173/?real&offline&plan=Centro-CafeMercado) o [en Ulpiano Díaz](http://127.0.0.1:4173/?real&offline&plan=Centro-TerrazaMercado). `src/paseo-mercado.js` utiliza el paso frente al Apolo en la llegada de González Garbín. A la portada son 209 m a pie frente a los 321 m del desvío anterior.
- La quinta imagen del proyector de la Casa del Cine se genera con la portada del Mercado Central. La foto del mercado de El Quemadero sigue en su sección de la galería. En la plaza Virgen del Mar vuelven los ocho soportes y los préstamos antiguos se reconocen por su posición, también en Jovellanos.
- Comprobadas 96 llegadas con los doce coches, los dos paseos en ambos sentidos, la partida interrumpida, 238 pruebas específicas y los 487 enlaces de la galería. En transporte se completaron 582 tramos sin tráfico, 87 con tráfico y 660 viajes de autobús y taxi.

### Las tres puertas de la Plaza de Toros y las galerías del Museo de Almería

Los puntos 24 y 25 se publicaron en `4488717` (web `949754a`, 1.294 pruebas). Para los puntos 26 y 27 hay [32 vistas de Vilches, Calvario, Restoy y Altamira](docs/galeria.html#toros).

- La [Puerta Grande](http://127.0.0.1:4173/?real&offline&lugar=11) mira a Vilches. [Sol](http://127.0.0.1:4173/?real&offline&lugar=11&vista=Sol) está al este y [Sombra o Palcos](http://127.0.0.1:4173/?real&offline&lugar=11&vista=Sombra) al oeste, en el eje de Restoy. El nuevo [paseo entre ambas](http://127.0.0.1:4173/?real&offline&plan=SolYSombra) mide 83 m en la cartografía incluida y 87 m en el plano aproximado. Se comparten el túnel y la arena con el recorrido de El Quemadero. En el mapa incluido se ve [la fachada oeste](http://127.0.0.1:4173/?real&offline&barrio=Plaza+de+Toros&vista=Palcos) desde Calvario y se puede [tomar café en Jijona](http://127.0.0.1:4173/?real&offline&plan=Plaza+de+Toros-CafeJijona). La llegada de Vilches deja al peatón en la isleta y el coche al lado del paso. El anillo, las tres puertas y los corrales se construyen en `src/toros*.js`. Los portales de alrededor tienen 42 accesos.
- El [Museo de Almería](http://127.0.0.1:4173/?real&offline&plan=sala-1001) se visita en ambos planos. Desde el frente de [Ronda](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=RondaMuseo) se entra por la plaza de Hermanos Pinzón. En el mapa incluido hay dieciséis palmeras delante y doce en el patio lateral. `src/plaza-museo.js` permite ir directamente desde la escalinata y por el jardín de Doctor Ferrán. `src/arqueologia.js` conserva la sala 1001 y ofrece accesos a [Los Millares](http://127.0.0.1:4173/?real&offline&plan=LosMillares), [El Argar](http://127.0.0.1:4173/?real&offline&plan=ElArgar) y [Roma y Al-Mariyya](http://127.0.0.1:4173/?real&offline&plan=RomaAlmeria). La galería de vuelta reúne las dos últimas colecciones para mantener los tres niveles jugables.
- Pasan las 198 pruebas específicas. Revisados 156 accesos con los doce coches, los dos sentidos del GPS, la reanudación, los rellanos y los 516 enlaces de la galería. Las medidas y simplificaciones se detallan en [referencias](docs/referencias.md).

### Del Estadio a la calle infantil de la Feria

La Plaza de Toros y el Museo quedaron en `cdbf03b` y la web en `34304d7`. Pasaron las 1.322 pruebas. Comprobados los 83 archivos de la rama web, la versión pública y el HTML sin conexión con WebGL 2 y por software.

- En ambos planos, [del Estadio a la Feria infantil](http://127.0.0.1:4173/?real&offline&plan=PaseoInfantil) sigue las señales con un patito desde el punto de información hasta el castillo. Son 210 m en la cartografía incluida y 277 m en la aproximada. `src/paseo-feria.js` enlaza la entrada, los puestos y la calle infantil con los dos paseos que ya llegaban a la noria y los conciertos.
- En la [churrería](http://127.0.0.1:4173/?real&offline&plan=ChurrosFeria) hay cuatro sillas. `src/puestos-feria.js` distingue ocho oficios. En el plano incluido se conservan los 66 puestos y las 21 casetas. [Las barracas](http://127.0.0.1:4173/?real&offline&barrio=La%20Goleta&vista=BarracasFeria), los coches pequeños, las camas y los hinchables son decorativos. La noria sigue siendo la atracción a la que se puede subir.
- En el [aparcamiento del Estadio](http://127.0.0.1:4173/?real&offline&barrio=La%20Goleta&vista=AparcamientoFeria&coche) del plano incluido hay diez reservas por cada salida, sur y este. Se mantienen los 204 coches aparcados y los 112 tramos de carril bici. El cerramiento representa la Feria de agosto, antes de las obras de noviembre. La disposición de las parcelas y de las plazas es aproximada. Véanse [las referencias](docs/referencias.md) y [las 19 fotos](docs/galeria.html#infantil).
- Pasan las 153 pruebas específicas. Comprobadas 120 llegadas, cinco por cada uno de los doce coches en ambos planos, el guardado en la portada, la vuelta al aparcamiento y los 535 enlaces de la galería.

### La Plaza de Barcelona y los parques de las Familias y del Andarax

La calle infantil de la Feria se publicó en `618df31` y `0f3c4e1`, con `web` en `6e75c7a`. Pasaron las 1.335 pruebas y los 83 archivos coinciden con la compilación. La prueba de caché del plano aproximado libera las mallas al terminar la batería para que también se puedan comprobar los ocho tipos de puesto.

- **29.** [Antigua estación de autobuses](http://127.0.0.1:4173/?real&offline&lugar=27&vista=Langle) con la fachada cóncava, marquesina, placa y reloj en los dos planos. En el incluido, ambas galerías, fuente y [torre de la Junta](http://127.0.0.1:4173/?real&offline&buscar=Junta+de+Andalucía+5). En el aproximado se acorta el ala de Ronda. `src/barcelona-calles.js` enlaza las vistas y el [aparcabicis](http://127.0.0.1:4173/?real&offline&lugar=27&vista=Bicicleta&coche) por los pasos peatonales.
- **30.** [Las cuatro zonas del Parque de las Familias](http://127.0.0.1:4173/?real&offline&plan=PaseoFamilias) se recorren hasta la cima de la trepa en 373 o 350 m. Paso central del rocódromo, dos columpios utilizables junto a la película, fuente de colores y [camino hasta la playa de El Palmeral](http://127.0.0.1:4173/?real&offline&plan=FamiliasMar) de 840 o 727 m. En Argentinita, las diez sillas de La Marquesina comparten el comercio existente. La zona de cine se representa abierta por completo en el juego. No se pudo confirmar la reapertura real de cada elemento.
- `src/paseo-familias.js` usa la puerta sur al bajar en la avenida. El [faro](http://127.0.0.1:4173/?real&offline&lugar=12&vista=Faro&coche) ya no obliga a rodear el recinto. [Las fuentes de la glorieta](http://127.0.0.1:4173/?real&offline&lugar=12&vista=GlorietaFamilias&coche) y [Muñoz Zamora](http://127.0.0.1:4173/?real&offline&lugar=12&vista=MunozZamora&coche) tienen sus propias paradas exteriores.
- **31.** [Del puente al templete del Andarax](http://127.0.0.1:4173/?real&offline&plan=PaseoAndarax) hay 258 o 301 m. Paseo de la orilla enlazado al de Trufa, pérgola de buganvillas, jardín de cactus, merendero y [banco en la plataforma](http://127.0.0.1:4173/?real&offline&plan=Vega+de+Acá-BancoTemplete). La entrada de Jaúl Bajo y las treinta farolas solares del Camino del Sauce están en la cartografía incluida. Se estiman anchos, alturas y posición del mobiliario en [las referencias](docs/referencias.md).
- Pasan las 230 pruebas dirigidas y los 564 enlaces de la [galería](docs/galeria.html#parques). Se comprobaron 684 llegadas, 57 destinos entre los dos planos con los doce coches. Se han recorrido 582 tramos en autobús sin tráfico y 87 con tráfico sin incidencias.

Tras la primera comprobación conjunta se desplazaron las verjas del Parque de las Familias para liberar la acera y los dos sentidos del carril bici. Se separó la placa del Camino del Sauce del sendero. La [estación de autobuses](http://127.0.0.1:4173/?real&offline&lugar=27&vista=Bicicleta&coche) y ambos parques conservan el destino al abrir un enlace con `&coche`. Se repitieron 162 pruebas, incluidas las tres de colisiones de la red. La comprobación de transporte completó 660 de 660 trayectos.

### El campus de La Cañada y la plaza de San Pedro

La Plaza de Barcelona y los parques se publicaron en `c6b1cba` y `b7f9267` (web `e61be8c`, 1.358 pruebas). En el HTML sin conexión comprobamos que el GPS sigue al bajar del coche en la antigua estación, el faro del Parque de las Familias y el templete del Andarax. Los puntos 32 y 33 del [plan](docs/hitos.md) comparten una [galería de quince tomas](docs/galeria.html#campus).

- [Del Aulario III al patio de la Biblioteca](http://127.0.0.1:4173/?real&offline&plan=PaseoCampus). El paseo de `src/ual-caminos.js` mide 329 m en la cartografía incluida y 155 m en la aproximada. Se puede reanudar a medio camino, cruzar los dos vestíbulos y volver al [aulario](http://127.0.0.1:4173/?real&offline&lugar=19&vista=Aulario&coche). El GPS del [acceso a la Biblioteca](http://127.0.0.1:4173/?real&offline&lugar=19&vista=Biblioteca&coche) continúa al bajar del coche. Los extremos de la ruta también figuran como rincones del barrio Universidad.
- El plano incluido conecta la parada 144, las velas y la fuente del acceso sur con el paseo central y la entrada norte. La rampa y la escalinata se pueden utilizar en los dos planos. Los interiores se adaptan al juego. La documentación de la UAL y las fotos de la parada se recogen en las [referencias](docs/referencias.md#universidad-de-almería--biblioteca-aulario-iii-y-acceso-sur).
- En [San Pedro](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=SanPedro&coche) se puede cruzar entre las cuatro columnas hasta la puerta cerrada en ambos planos. Desde el coche son 17 o 65 m a pie. El mapa incluido incorpora el pilón, cuatro bancos utilizables y el frente hacia Ricardos. Los tres juegos infantiles son decorativos y los bajos sin identificación segura se mantienen neutros. Véanse las [referencias de la plaza](docs/referencias.md#san-pedro-y-la-salida-hacia-ricardos).
- `tests/campus-ual.mjs` y `tests/san-pedro.mjs` cubren las entradas, los pasos, el GPS y la recuperación de partida. Pasaron 287 pruebas dirigidas, los 120 casos de llegada con los doce coches, los 141 enlaces del plan y las 579 imágenes de la galería. La revisión de los dos grafos no encontró obstáculos en los carriles.

### Del Hospital Provincial a las salazones

El campus y San Pedro se publicaron en `58fe5f2` (web `519386f`, 1.371 pruebas). Los puntos 34 y 35 se pueden recorrer seguidos. La [galería del Hospital y la muralla](docs/galeria.html#hospital) incluye la iluminación del patio y las vistas desde las pasarelas.

- [Del MUREC a la Puerta de Almería](http://127.0.0.1:4173/?real&offline&plan=PaseoHospital). En el mapa incluido se sale del patio por el zaguán, se baja por la escalinata de la Reina y se pasa junto a la Casa del Jardinero. Son 268 m. El plano aproximado sale desde la portada y recorre 106 m. La visita al museo se limita a la portada, el zaguán y el patio. Para ver la señalización, abre el [atril](http://127.0.0.1:4173/?real&offline&barrio=Casco+histórico&vista=PanelMurec).
- [Del portón a las balsas](http://127.0.0.1:4173/?real&offline&plan=PaseoSalazones). El número 27 del parque abre a nivel de la acera. La pasarela atraviesa la muralla entre las torres y deja ver seis balsas de salazón. Mide 31 m en la cartografía incluida y 15 m en la aproximada. El antiguo acceso del número 62 sigue funcionando.
- El trazado se encuentra en `src/paseo-hospital.js`, la fachada en `src/murec.js` y el enclave en `src/puerta-almeria.js` y `src/salazones.js`. Las pruebas de `tests/paseo-hospital.mjs` y `tests/puerta-almeria.mjs` cubren la vuelta, la reanudación, los cruces, el relieve y la llegada desde el coche.

### Kiosko Matías en las 500 Viviendas

En la plaza del Niño Jesús, frente a la [farmacia del número 7](http://127.0.0.1:4173/?real&offline&buscar=Farmacia+500+Viviendas), se puede [ver el kiosco](http://127.0.0.1:4173/?real&offline&buscar=Kiosko+Matías) desde Darrícal o [sentarse a tomar café](http://127.0.0.1:4173/?real&offline&plan=Matias). Está en **Qué hacer → Café y descanso**. El buscador admite Matías, kiosco, kiosko y quiosco. En **Rincones de barrio** aparece con Ciudad Jardín. El [acceso en coche](http://127.0.0.1:4173/?real&offline&barrio=Ciudad+Jardín&vista=CafeMatias&coche) continúa a pie al bajar.

`src/kiosko-matias.js` y `src/farmacia-quinientas.js` comparten la plaza. Hay cuatro sillas utilizables en dos mesas. El plano aproximado adapta la farmacia a su propia calle. Se ajustó la ruta de la acera para pasar junto a la farola. Las 17 comprobaciones dirigidas del Hospital, el enclave y el kiosco pasaron en los dos mapas, incluidas las cuatro sillas y el regreso desde la terraza en `tests/kiosko-matias.mjs`. Se verificaron los 147 enlaces del plan y las 602 imágenes de la [galería](docs/galeria.html#quinientas).

En `877e8e5` se incorporaron estas tres visitas. La primera batería completa detectó que el edificio de la farmacia también conservaba la clasificación de local genérico. Ahora `src/world.js` reserva la fachada antes de clasificar los comercios. Se repitieron 28 comprobaciones de accesos y comercios sin incidencias. Se probaron los dos paseos y la llegada al café en el HTML sin conexión, con WebGL en el mapa incluido y por software en el aproximado.

### Del claustro al Museo de la Guitarra

Tras `52b9972` se revisó el punto 36. El [paseo de la Catedral al museo](http://127.0.0.1:4173/?real&offline&plan=PaseoGuitarra) recorre 143 m en el mapa incluido. Empieza en la galería oeste del claustro y baja veinte peldaños antes de cruzar la ronda. En el [plano aproximado](http://127.0.0.1:4173/?local&offline&plan=PaseoGuitarra) son 144 m desde las palmeras hasta la puerta, por el lado del torreón y la calle de la Unión. Se puede guardar el paseo y volver a la Catedral. La llegada en coche deja el último tramo para hacerlo a pie.

`src/museo-guitarra.js` y `src/rotulo-guitarra.js` colocan las letras metálicas, el zócalo de acero, la entrada retranqueada y cuatro aparcabicis. Dentro, la guitarra horizontal tiene media tapa abierta. Se ven las costillas de la caja desde la [segunda planta](http://127.0.0.1:4173/?real&offline&plan=CajaGuitarra). Se mantienen el [taller](http://127.0.0.1:4173/?real&offline&plan=Taller) y las [seis cuerdas](http://127.0.0.1:4173/?real&offline&plan=Tocar). [Vistas de la ronda y la galería](docs/galeria.html#luteria).

Se verificaron los dos mapas con 30 pruebas dirigidas, incluido el último peldaño y la recuperación del paseo a mitad de camino. La galería abre las cinco vistas nuevas y se actualizaron las cuatro anteriores del museo.

Al comprobar `17870db`, la búsqueda «Claustro» llevaba a la Catedral incluso desde Pablo Cazard. «Claustro» vuelve a abrir la Escuela de Arte y «Claustro de la Catedral» va a la galería oeste. La prueba de dibujo local comprueba el piso, las vitrinas, la maqueta y las seis cuerdas. Pasaron las nueve pruebas de regresión y las comprobaciones sin conexión de `Almeria.html` en WebGL y por software.

### El pabellón de los Refugios, Santa Isabel y Ciudad Jardín

Se publicaron `17870db` y `6cad6b2` con las 1.392 pruebas superadas. Los siguientes tres puntos del plan se revisaron juntos. Para repetir la comprobación específica, consultar `tests/refugios.mjs`, `tests/depositos.mjs`, `tests/ciudad-jardin.mjs` y las pruebas de renderizado de interiores.

- **37.** [Pabellón de los Refugios](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PabellonRefugios). En Manuel Pérez García se entra bajo el voladizo por la puerta lateral. El suelo acristalado deja ver la muralla. Las flechas guían por la [galería](http://127.0.0.1:4173/?real&offline&plan=GaleriaRefugios) hasta la escalera de General Tamayo. Se puede volver a la Escuela de Arte sin rodear el Cervantes. Los 520 m subterráneos son una adaptación. Se conserva la visita en el juego con independencia de las obras reales. [Capturas](docs/galeria.html#refugios).
- **38.** [Los Pinares y la puerta azul](http://127.0.0.1:4173/?real&offline&plan=PaseoSantaIsabel). En el mapa incluido se llega andando por el parque en 104 m. Los dos mapas recrean el [vaso vaciado](http://127.0.0.1:4173/?real&offline&plan=sala-1002) y una vista hacia [el agua del segundo](http://127.0.0.1:4173/?real&offline&plan=SegundoVaso). El corte de la pared y la barandilla se han hecho para el juego. La visita se inspira en el vaciado de 2024. [Capturas](docs/galeria.html#santaisabel).
- **39.** [El Lengüetas y las casas bajas](http://127.0.0.1:4173/?real&offline&barrio=Ciudad+Jardín&vista=Quiosco). El puesto hexagonal tiene cuatro sillas. Son 26 casas en el mapa incluido y 12 en el local. El [paseo hasta la avenida de Madrid](http://127.0.0.1:4173/?real&offline&plan=PaseoCiudadJardin) recorre 651 m en la cartografía incluida, por Lérida, plaza de Murcia y Zamora. Se puede guardar a mitad de camino y hacer la vuelta. [Capturas](docs/galeria.html#ciudadjardin).

Se completaron 68 pruebas conjuntas de los tres lugares, sus conexiones con los recorridos anteriores y las salas de ambos mapas. En la galería hay 22 vistas nuevas y se han renovado otras siete.

### Del atrio de San Sebastián a las tablas del Teatro Apolo

En `e2d21b0` se publicaron los puntos 37 a 39 con 1.410 pruebas superadas. Con el Apolo se completa la primera lista de 40 lugares.

- [Paseo de San Sebastián al Apolo](http://127.0.0.1:4173/?real&offline&plan=PaseoApolo). En el mapa incluido se recorren 378 m por la Casa de las Mariposas y la acera de los impares de Orberá. En el plano local el paseo de 347 m pasa por el Mercado Central. Se mantiene la bajada en coche de San Leonardo. `src/paseo-apolo.js` permite enlazar con el Mercado y la EMMA.
- [Entrada bajo la marquesina](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=MarquesinaApolo). En la cartelera se anuncia el decorado del teatro. Dentro se accede al [patio de butacas](http://127.0.0.1:4173/?real&offline&plan=sala-1011), al [anfiteatro](http://127.0.0.1:4173/?real&offline&plan=AnfiteatroApolo) y al [escenario](http://127.0.0.1:4173/?real&offline&plan=EscenarioApolo). En el pasillo central se puede [abrir y cerrar el telón](http://127.0.0.1:4173/?real&offline&plan=TelonApolo). La escena de La Chanca es original y silenciosa. `src/sala-apolo.js` y `src/telon-apolo.js` comparten la sala en los dos mapas.

Pasaron las 55 pruebas dirigidas de la sala, el paseo y los accesos del centro. Se revisó el paso hasta el anfiteatro y los laterales de los peldaños, el cambio de sentido a mitad del movimiento del telón y las dos cámaras. [Vistas del recorrido y la función](docs/galeria.html#apolo).

### El recodo de las Puras y la Biblioteca Villaespesa

Se publicó el Teatro Apolo en `18be71b` (web `1952755`) con 1.422 pruebas superadas y 83 archivos coincidentes en `dist/`. Comprobadas en el HTML sin conexión la entrada por la marquesina, la apertura y el cierre del telón y las dos rutas desde San Sebastián en WebGL 2 y por software.

- **[De las Puras a la Casa del Poeta](http://127.0.0.1:4173/?real&offline&plan=PaseoPuras).** Son 59 m por la torre y los balcones del 7 de José Ángel Valente. En `src/survey.js`, `calleValente` mantiene el paso de los coches hacia Bailén y deja libre la acera del convento. La [portada por Cervantes](http://127.0.0.1:4173/?real&offline&barrio=Casco+histórico&vista=CompasPuras) tiene una hoja abierta. Se puede entrar al compás y volver por el portón. En el plano local el paseo de 24 m une las dos fachadas en la calle de la Reina. No se modeló la clausura. [Galería](docs/galeria.html#puras).
- **[Biblioteca Francisco Villaespesa](http://127.0.0.1:4173/?real&offline&plan=PaseoVillaespesa).** La entrada por Hermanos Machado está a 77 m de la sede de Diputación. Se pasa ante las oficinas del 23, las siete horquillas para bicicletas y el volumen curvo de las salas de lectura. El paseo local parte del 23 y mide 43 m. En ambos planos se puede subir a la puerta por la rampa o la escalera y sentarse en el [banco de los libros](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=BancoVillaespesa). Se han recreado las zonas exteriores. Para una revisión futura conviene cotejar los accesos tras las obras de evacuación. [Galería](docs/galeria.html#villaespesa).

La calzada recorta el codo de la torre y conserva el cruce ante Gutiérrez de Cárdenas. El anexo oeste se dibuja con el volumen principal de la biblioteca para que no desaparezca en el límite de una tesela. Pasaron 45 comprobaciones dirigidas, incluidos los dos giros de la furgoneta y los límites de las fincas. `tests/puras.mjs` y `tests/biblioteca.mjs` se ejecutan con los dos mapas. La galería tiene 658 tomas y enlaces comprobados.

### De la Casa Montoya a los Telamones

Con `fc7e913` y `dfbcac5` se publicaron las Puras y la Biblioteca Villaespesa. Pasaron las 1.434 pruebas y los 83 archivos de la web `e9b9ccc` coinciden con la compilación. Se verificaron los dos paseos, el compás y el banco de lectura en el HTML sin conexión.

- **[Del jardín de Doña Pakyta a la Subdelegación](http://127.0.0.1:4173/?real&offline&plan=PaseoPakyta).** El recorrido sale del porche, baja la rampa y continúa 111 m en total por Gerona. En el mapa incluido se han recuperado los dos pasos peatonales, la acera de los pares, los números 6 y 8, el lateral de la Subdelegación y el [mirador de Arapiles 15](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=Arapiles15). En el plano local son 127 m por el Paseo. La visita es exterior. [Galería](docs/galeria.html#gerona).
- **[De la Circular a la Casa de los Telamones](http://127.0.0.1:4173/?real&offline&plan=PaseoCircular).** Se puede rodear la fuente y subir hasta el 81 en 66 m, o 38 m en el plano aproximado. Se mantiene la llegada del paseo desde Purchena. Si al terminar se marca directamente el [portal](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=Telamones), el GPS propone 48 m a pie en lugar de dar una vuelta de 327 m por la Rambla. `src/telamones.js` dibuja el mascarón, el antepecho, el portón y las dos figuras de piedra. Los miradores de esquina siguen el chaflán en `src/paseo-historico.js`. [Galería](docs/galeria.html#circular).

Pasaron 51 comprobaciones dirigidas de los puntos 41 a 44, el acceso en coche y sus recorridos a pie, incluidas las partidas recuperadas a mitad de camino. La galería reúne 674 vistas.

### De los parterres de la Rambla a la calle General Luque

En `e437710` se incorporaron Doña Pakyta y la Circular. El mirador de Arapiles sustituye a la antigua oficina genérica de la esquina de Gerona. Se eliminó su ficha de entrada al replantear la parcela. En el HTML sin conexión se comprobó la llegada al 81 del Paseo en coche y a pie, las dos cámaras y los cuatro itinerarios desde las Puras hasta la Circular en ambos mapas.

- **[Obelisco y plaza de los Niños](http://127.0.0.1:4173/?real&offline&plan=PaseoBelen).** En el mapa incluido se recorren 204 m por los parterres, la rampa de la cascada y las pérgolas. `src/belen-paseo.js` conserva los dos pasos desalineados de Paco Aquino. Se puede visitar la [fuente triangular](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=FuenteTriangular) y sentarse en el [banco de la pérgola](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=BancoBelen). El plano esquemático conserva su trazado. [Galería](docs/galeria.html#belen).
- **[San Juan de la Almedina](http://127.0.0.1:4173/?real&offline&barrio=Casco+histórico&vista=Almedina).** La vista de ambos planos mira al portón. En el mapa incluido hay un [paseo de 31 m](http://127.0.0.1:4173/?real&offline&plan=PaseoSanJuan) por General Luque hasta la boca de la calle de la Almedina, junto a la [Churrería Ramírez](http://127.0.0.1:4173/?real&offline&buscar=Churrería+Ramírez). La vista `CalleSanJuan` conserva el punto anterior. La calle de la Reina queda más allá del tramo guiado. El bar y la iglesia se ven desde la calle. [Galería](docs/galeria.html#sanjuan).

Las 152 pruebas dirigidas de este tramo cubren las visitas, los cruces, las aceras, los límites de las fachadas y los modelos de locales. El visor reconoce 691 imágenes y sus destinos.

### Villa Cecilia y el paseo de la Caridad

En `c9a0bdb` (web `d975e85`) se publicaron junto con `e437710` los puntos 43 a 46. Pasaron 1.452 pruebas y se comprobaron los 83 archivos de la compilación. Se verificaron los recorridos de Belén y San Juan, el banco de la pérgola y la búsqueda de la churrería desde el HTML sin conexión. La vista de la iglesia funciona también en el plano aproximado.

- **[Punto 47 · Cortijo Fischer](http://127.0.0.1:4173/?real&offline&plan=PaseoFischer).** En el mapa incluido se puede subir a la galería del jardín, volver a la escalinata y bajar por la calle Armonía. El paseo guiado de 119 m lleva hasta las [casas del paseo de la Caridad](http://127.0.0.1:4173/?real&offline&barrio=Plaza+de+Toros&vista=Caridad). Al norte queda la cancela junto al IPEP. La calle Granada y la plaza de Toros se alcanzan con el GPS normal. [Galería](docs/galeria.html#fischer).
- `src/barrios-norte-villa.js` conserva la vista `VillaCecilia`. La galería, el portillo y el itinerario se reparten entre `src/galeria-fischer.js`, `src/cancela-fischer.js` y `src/paseo-fischer.js`. Las pruebas de escaleras, acceso y recuperación del GPS están en `tests/barrios-norte.mjs`.
- En la revisión conjunta pasaron 174 pruebas dirigidas y el visor comprobó los 698 enlaces de la galería. Con los cambios viarios de esta ronda se recorrieron los 582 tramos de autobús, los 87 tramos con tráfico y los 660 viajes de autobús y taxi sin incidencias.

### Un café en la plaza de las Flores

El Cortijo Fischer se publicó en `1800867` (web `f3eec6f`) con 1.454 pruebas superadas y los 83 archivos verificados. El paseo de la Caridad y el mapa se abren sin red en el HTML portátil, tanto en WebGL 2 como por software.

- **[Punto 48 · Plaza de las Flores](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PlazaFlores).** Dos vistas nuevas muestran [la marquesina del Nuevo Torreluz](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=MarquesinaTorreluz) desde Azara y [los miradores de Facundo Roche](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=BalconesRoche) desde Siloy. La tercera permite [tomar café](http://127.0.0.1:4173/?real&offline&plan=CafeFlores) en la mesa central. Funciona en la cartografía incluida. El [paseo de las Tiendas](http://127.0.0.1:4173/?real&offline&plan=PaseoTiendas) atraviesa la plaza al salir de Santiago.
- `src/hoteles-flores.js` detalla los pilares de la entrada, los adornos, las luces y la barra tras el cristal. `src/plaza-flores.js` conserva las seis mesas y enlaza las tres llegadas a pie desde el coche. Las pruebas de `tests/aceras-centro.mjs` recorren los accesos, comprueban las doce sillas y recuperan la partida de pie junto al café.
- Pasaron las 75 pruebas dirigidas y se revisaron las vistas de día y de noche en WebGL 2 y por software. El visor abrió los 701 enlaces de la [galería](docs/galeria.html#centro) a pie y en coche. Se comprobaron los 179 destinos del plan.

### Diputación, Reyes Católicos y los cuatro colegios

La plaza de las Flores se publicó en `df7f03f` (web `77782b4`). Pasaron las 1.456 pruebas y se verificaron los 83 archivos. El HTML sin conexión abre las tres vistas en WebGL 2 y por software.

- **Punto 49.** Desde [Navarro Rodrigo, 17](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=PortadaLirola) se ven las tallas de la piedra y el balcón. La visita al [zaguán iluminado](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=ZaguanLirola) existe en ambos planos. Subir los nueve peldaños, guardar ante la cancela y volver al bordillo. En la cartografía incluida el [paseo por Reyes Católicos](http://127.0.0.1:4173/?real&offline&plan=PaseoReyes) pasa entre el [chaflán de Méndez Núñez](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=MendezNunez) y el [24 de Reyes Católicos](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Reyes24). Para modificar los relieves, consultar `src/portada-diputacion.js` y `src/palacio-provincial.js`. Los dos escaparates se reparten entre `src/mendez-nunez.js` y `src/reyes-28.js`.
- **Punto 50.** El [paseo desde Orberá](http://127.0.0.1:4173/?real&offline&plan=PaseoColegios) conserva las vistas generales y los vuelos. Las cuatro vistas de cerca de `src/colegios-centro.js` comparten el eje de cada fachada. Se han revisado el portón de la Compañía de María, el balcón de La Salle, la reja del Celia Viñas y la puerta del Stella Maris. Al aparcar junto a las Jesuitinas, el último tramo se ha reducido de 150 m a 12 m en el mapa incluido.
- Las 144 pruebas dirigidas incluyen la ida y vuelta por la escalera, la partida guardada y la llegada desde el coche a las entradas de ambos planos. Las vistas se revisaron de día y de noche en WebGL 2 y por software. El visor comprobó 709 fichas de la [galería](docs/galeria.html#centro) a pie y en coche.

Las tres propuestas siguientes se han completado en [Darrícal, Azara y Méndez Núñez](docs/hitos.md#revisiones-a-pie-después-de-los-50-puntos).

## Gente de Almería · 26 de diciembre de 2026

Desde `a2e5ec9`, en ambos planos, **M → Qué hacer → Gente de Almería** reúne [siete encuentros](GUIA.md#gente-de-almería). **Pausa → Gente de Almería** abre el álbum. Las fichas se leen en pantalla. El [Cantante Internacional](http://127.0.0.1:4173/?real&offline&plan=Cantante) está en primera fila en La Goleta con el saludo «¿Cómo están los máquinas?». La figura policromada de `src/figura-ferial.js` es fija. El panel y la peana permiten abrir la misma ficha. Si la última tanda completada acabó con cero goles, se puede contestar «Regular, regular» durante esa partida.

`src/gente.js` reúne las frases, las pistas, los recortes de [la lámina](docs/texturas.md#gentewebp) y el guardado independiente en `almeria.gente.v1`. Mantén las claves de los enlaces aunque cambie la posición de un panel. `src/album.js` muestra el retrato y propone el encuentro pendiente más cercano. Hay un sello del faro de Cabo de Gata al reunir los siete. Las [fuentes históricas](docs/referencias.md#gente-de-almería) distinguen el saludo de las frases escritas para el juego.

Desde `3d928dc`, el [escenario del ferial](http://127.0.0.1:4173/?real&offline&barrio=La%20Goleta&vista=Conciertos) tiene cubierta, torres de vídeo, focos, altavoces y vallas. `src/escenario-ferial.js` comparte las medidas con la colisión del recinto. `src/equipo-ferial.js` sitúa los instrumentos sobre la tarima. Las luces son fijas y no se reproduce sonido en los encuentros. En `tests/escenario-ferial.test.mjs` se comprueban las pantallas, el apoyo de los instrumentos, los límites del escenario y la separación de los halos. Se puede cruzar la valla de primera fila por el centro y por los dos extremos.

En `src/encuentros.js` están los paneles y la conexión de cada punto de lectura con la calle. Las pruebas de `tests/gente.mjs` comprueban las 42 parejas de origen y destino, el guardado del GPS, la malla de la figura y los accesos en cada plano. `tests/gente.test.mjs` cubre el guardado del álbum, incluso si el navegador rechaza la escritura. En Chromium se completaron las siete fichas desde el HTML portátil y se recuperó la colección tras recargar sin conexión. Se probaron teclado, mando simulado y pantalla táctil emulada con WebGL 2 y por software.

### Llegada en coche · 27 de diciembre de 2026

Desde `616218b`, el GPS conserva el destino de los siete encuentros al aparcar. `src/simulation.js` calcula el tramo a pie que muestran el mapa, el cuadro del coche y el indicador. Al bajar, adapta el recorrido a la puerta por la que se sale. `src/network.js` aplica el mismo umbral de 5 cm al decidir si queda camino y al construir la ruta. Así, guardar la posición al centímetro en una calle de sentido único no provoca una vuelta a la manzana. En el mapa incluido se llega a Jayrán por la calle Almanzor. En el plano aproximado, el punto de lectura de Carmen de Burgos queda fuera del cruce.

Al añadir el cruce de La Goleta cambió el reparto de señales del plano aproximado. La acera entre el paso de Bizet y el de Cortijo Grande se reserva al colocar señales, árboles y coches con los mismos puntos que usa el GPS a pie. `src/cruces.js` comparte la comprobación con el paseo del Quemadero. La prueba de `tests/vega.mjs` recorre los tres itinerarios y vigila la acera aunque vuelva a cambiar la red.

Para retomar, abre [Conciertos en coche](http://127.0.0.1:4173/?real&offline&barrio=La%20Goleta&vista=Conciertos&coche). Elige al Cantante Internacional en **Qué hacer → Gente de Almería** y pulsa **Ruta GPS**. Verás unos 96 m a pie. Baja con **F** y cruza el arco hacia primera fila. En [el plano aproximado](http://127.0.0.1:4173/?local&offline&barrio=La%20Goleta&vista=Conciertos&coche), desde Árbol del Paraíso quedan unos 259 m. La calzada y el paseo comparten el cruce en `src/goleta-plan.js`. `src/recinto-conciertos.js` traza el pavimento con balizas hasta el arco y usa ese mismo paso para las dos rutas.

En `tests/gente.mjs` se comprueba la llegada desde el coche, la recuperación de la partida al volante y a pie, y el recorrido hasta la ficha en los dos planos. Se han probado además los doce modelos del garaje con los siete encuentros y la visita al escenario en cada plano.

## Penaltis en el Mediterráneo · 26 de diciembre de 2026

En **M → Qué hacer → Juegos y deporte** figura [Cinco penaltis en el Mediterráneo](http://127.0.0.1:4173/?real&offline&plan=Penaltis). También se puede elegir en la [ficha del Estadio](http://127.0.0.1:4173/?local&offline&lugar=9&vista=Penaltis) o empezar a pie junto al balón de cualquiera de las dos áreas. El GPS entra por el túnel de Tribuna. Los [controles](GUIA.md#cinco-penaltis-en-el-mediterráneo) incluyen apuntar con el dedo mientras se carga con el otro. Si se abre un panel, se pierde el foco o se desconecta el mando, se cancela la carga.

El primer tiro es a puerta vacía. En los cuatro siguientes `src/portero.js` fija el lado al soltar y usa las articulaciones del dibujo para detectar la parada. `src/porteria.js` comparte las medidas con el campo. `src/balon.js` comprueba el cruce completo de la raya, postes, larguero, césped y red a 360 pasos por segundo. `src/videomarcador.js` actualiza las tres pantallas y las vallas. La mejor marca se guarda en `almeria.penaltis.marca`. Al recuperar la partida se vuelve a pie junto al balón.

Verificado con `tests/penaltis.test.mjs`, `tests/actividades.mjs` en los dos mapas y Chromium con WebGL 2 y por software. El HTML portátil completó una tanda de cinco goles desde **Qué hacer**, descargó la foto y recuperó la marca al recargar sin peticiones de red. La tanda se publicó en `25bf931` con 948 pruebas superadas.

## Tutorial de la primera partida · 26 de diciembre de 2026

Desde `cf4948d`, **Pausa → Tutorial** abre la guía de tres pasos en cualquier momento. Aparece al empezar por primera vez sin partida recuperable. Las visitas directas y `?inicio` mantienen su entrada habitual. Al salir del tutorial, la preferencia `tutorial` de `almeria.ajustes.v2` vale para ambos planos. Si se cierra la ventana durante la presentación inicial todavía se puede volver a verla.

La última pantalla abre **Qué hacer**, propone un plan destacado del mapa cargado y permite cambiarlo, abrir su ficha o empezar. `src/tutorial.js` controla los pasos y el foco. La selección sale de `starterPlans` en `src/actividades.js`. Las fichas de `src/map.js` permiten pedir una ruta desde la posición actual. En `tests/actividades.mjs` se comprueban las propuestas en ambos planos. En navegador se han probado el salto, la repetición desde Pausa, la partida anterior, el mando, el teclado y el uso táctil en vertical y en horizontal.

## Centro de Almería · 26 de diciembre de 2026

La [guía del centro](GUIA.md#paseos-por-el-centro) propone recorridos a pie. La [galería](docs/galeria.html#centro) permite saltar a 36 encuadres del juego. Las [referencias](docs/referencias.md#paseo-de-almería-reyes-católicos-obispo-orberá-y-la-rambla) distinguen lo documentado de lo interpretado. Las fotos externas se quedan fuera del repositorio. La cartografía y las texturas incluidas siguen siendo las mismas.

- **Paseo de Almería.** El eje es peatonal desde [Purchena](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=FuentePurchena) hasta la plaza Circular. Hay cinco fuentes a ras del suelo, parterres, ficus y pasos transversales. Entre las fachadas destacan Mariposas, Banesto, el Cervantes con su entrada por Poeta Villaespesa, el Casino, los Telamones y el antiguo Instituto de Previsión.
- **Mercado y Diputación.** Entra por [Aguilar de Campoo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=AguilarCampoo) y sal por Juan Leal. Se puede cruzar la nave de hierro en las dos direcciones, sentarse junto a El Quinto Toro y subir por el [zaguán de Navarro Rodrigo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=NavarroRodrigo) hasta la cancela. Los dos miradores siguen el chaflán del [Palacio Provincial](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Diputacion).
- **[Reyes Católicos](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=ReyesCatolicos).** La plataforma peatonal llega hasta Rueda López. Desde allí hay calzada hasta General Tamayo. Se han trabajado el cruce de Méndez Núñez, los comercios, los números 12, 25 y 28 y la capilla de San Nicolás. Añade `&toldos` o `&toldos=0` para comparar el entoldado de verano con la calle abierta.
- **Obispo Orberá.** Los accesos al aparcamiento y los quioscos quedan entre la plaza y la Rambla. Desde la [Compañía de María](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CompaniaMaria) se puede rodear el colegio por San Leonardo y Terriza. Javier Sanz enlaza la Casa Sindical con el Celia Viñas.
- **Rambla.** El recorrido baja por el anfiteatro, la calistenia, la plaza de los Niños y la Concordia. Continúa por el obelisco, la fuente y el grupo del centenario de La Salle, el andén junto a la Estación, el mirador frente al Celia, las Jesuitinas y las cascadas de las Velas. Los cuatro centros educativos tienen fachadas propias, cubiertas y patios adaptados a sus parcelas.

### Punto de continuación

El primer bloque del centro se publicó en `ccb8b9a`. En `6f71b6a` quedaron las dos esquinas frente al palacio, el portal del 8, Beth’s en el 9 y el Paseo 40, la sede de la ONCE y su acceso en el 11. Se separaron acera y carril delante de los escaparates de Navarro Rodrigo y se corrigió el ala de la Casa Sindical hacia Javier Sanz.

En `8532e5c` se completó el tramo de García Alix. Desde el 16 de Navarro Rodrigo se puede seguir por La Villa, cruzar García Alix y pasar frente a Antonio Martín, Ay Lolita, Capri y el portal de Torrefer II. La calle tiene faroles de brazo, jardineras y cubos de granito. En la otra acera, la casa de García Alix, 9 enlaza con las galerías de ladrillo del 22. En las pruebas se recorre el vado del 7 hasta la cancela y se comprueban las aceras y las llegadas a pie y en coche.

En `41842f0` se recuperaron los aparcabicis de Puerta de Purchena y Reina Regente sobre las nuevas plazas. El de Juan Lirola sigue la acera de Orberá y el de San Juan Bosco deja sitio al canal. Se conserva la numeración de las 440 bicis anteriores al centro peatonal y las dos de Aguilar de Campoo van al final. Para las partidas intermedias, `src/bicicleta.js` reconoce cada préstamo por la posición de su soporte y `src/aparcabicis.js` identifica los tres que cambiaron de sitio.

Desde `3f5cdc8`, en La Salle se puede seguir la franja oscura de la acera hasta el [quiosco de Surbús](http://127.0.0.1:4173/?real&offline&buscar=Recarga%20bonob%C3%BAs) y girar junto a la pantalla hacia la marquesina de Gregorio Marañón. `src/tapia-salle.js` reúne el portón, la reja verde, el pabellón y el chaflán. Al otro lado de la verja, `src/pistas-salle.js` enlaza la galería de las aulas con la pista de balonmano por una escalera. Las canastas están en los laterales y las porterías tienen red hasta el suelo. Se han probado la vuelta por la esquina y los peldaños en ambos sentidos.

Desde `212bbac`, al norte de La Salle los miradores de [López Neyra, 1](http://127.0.0.1:4173/?real&offline&buscar=Trist%C3%A1n%20Peluqueros) comparten cota sobre Tristán, el portal y Centro Inmobiliaria. La acera sigue los ficus y entra hasta el [portal del 80 de Federico García Lorca](http://127.0.0.1:4173/?real&offline&buscar=Avenida%20Federico%20Garc%C3%ADa%20Lorca%2080), detrás de Flame. En la esquina de Canga Argüelles, 2 se escalona la azotea sobre el solar de Sevillana. Los modelos están en `src/profesor-neyra.js`, `src/locales-neyra.js` y `src/canga-arguelles.js`. Las pruebas cubren la vuelta por las tres aceras, el paso de cebra de Canga Argüelles y las seis llegadas del buscador a pie y en coche.

En `1857d69`, el frente de Navarro Rodrigo continúa desde La Esfera hasta Orberá. En el 26, los dos escaparates de San Patrick y el de Tempo enmarcan el portal. Al lado se puede subir a pie al [portal del 28](http://127.0.0.1:4173/?real&offline&buscar=Portal%20Navarro%20Rodrigo%2028) y ver los cinco balcones sobre [Óptica Almería](http://127.0.0.1:4173/?real&offline&buscar=%C3%93ptica%20Almer%C3%ADa). El 30 gira con la cafetería Veracruz hacia el 34 de Orberá. En la otra acera, el paso junto al 25 queda libre hasta la esquina. La manzana de los pares se reparte entre `src/navarro-veintidos.js`, `src/navarro-veintiseis.js`, `src/casa-optica.js` y `src/esquina-veracruz.js`. Las pruebas de `tests/aceras-centro.mjs` recorren las dos aceras y los seis peldaños del 28.

Desde `0ca4ebf`, al cruzar Canga Argüelles por el paso de cebra se llega a [Viajes Frahemar](http://127.0.0.1:4173/?real&offline&buscar=Viajes%20Frahemar) y a [Ultramarinos La Rambla 86](http://127.0.0.1:4173/?real&offline&buscar=Ultramarinos%20La%20Rambla%2086). Bajo los miradores, la acera continúa hasta [el Trébol](http://127.0.0.1:4173/?real&offline&buscar=Edificio%20Tr%C3%A9bol). En `src/pares-altamira.js` las plantas superiores se apoyan a la misma cota para que no se separen de los bajos en la cuesta. Las pruebas recorren ambas calles, comprueban ocho llegadas del buscador y verifican el apoyo de los vuelos.

Desde `e8ba3b3`, en el [Teatro Apolo](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Apolo), la portada de piedra y la entrada de público con marquesina se pueden ver en los dos planos. En el real, la acera llega hasta el 35 de Orberá y enlaza con San Leonardo. `src/apolo.js` y `src/portada-apolo.js` dibujan el teatro. `src/orbera-san-leonardo.js` alinea las casas desde el 29. Las pruebas recorren la acera en ambos sentidos, comprueban la altura bajo la marquesina y las llegadas a los locales y portales.

Desde `fd8b79d`, en la [EMMA](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=EMMA) se puede entrar desde Obispo Orberá por la escalera, pasar junto al rótulo bajo el teclado y salir a Juan Lirola por la rampa. `src/escuela-musica.js` dibuja el teclado, las aulas y la terraza. `src/portico-emma.js` adapta el suelo y los techos en los dos planos. `src/vestibulo-emma.js` añade el mosaico, las puertas y la pantalla. Las pruebas recorren el acceso en los dos sentidos.

La [galería del centro](docs/galeria.html#centro) incluye la escalera de la Diputación, [los balcones de Navarro Rodrigo, 28](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CasaNavarro28), el Teatro Apolo y la [esquina de La Salle](http://127.0.0.1:4173/?real&offline&barrio=Altamira&vista=PabellonSalle). El enlace a pie a la EMMA enciende la iluminación nocturna. Junto al portón, el canto del rellano se ha retranqueado tras las letras para que no parpadee el murete.

Para el Apolo, la EMMA y la vista del Mercado en Orberá, `llegadaOrbera` deja el coche antes del giro a San Leonardo. El tramo por Juan Lirola tiene acceso restringido en el mapa. Al llegar en coche, la galería marca el destino para continuar andando por la acera de las taquillas y el paso de peatones. El indicador muestra la distancia que falta a pie. Al bajar recupera la flecha de giro. `tests/accesos-coche.mjs` comprueba la ida y la vuelta por vías públicas, los modelos del garaje y la continuación hasta cada vista.

En `1f5e26a` se publicaron la ampliación de la galería y las llegadas en coche de Orberá. Desde `48a1296`, `src/paseos-centro.js` enlaza [Purchena con la Circular](http://127.0.0.1:4173/?real&offline&plan=PaseoAlmeria) y [Diputación con San Nicolás](http://127.0.0.1:4173/?real&offline&plan=PaseoReyes) en **Qué hacer → Paseos con GPS**. El primero puede salir como ejemplo del tutorial. Se puede guardar a mitad de camino y pedir la vuelta. En el plano aproximado se llega a la vista de Reyes Católicos. Se ha retranqueado el zócalo de la oficina bancaria junto al cruce de Rueda López para pasar entre la señal, el cajero y el bolardo.

Desde `e94869a`, en el [Kiosco Amalia](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Amalia), junto a los Refugios, hay cuatro sillas libres para [tomar un americano](http://127.0.0.1:4173/?real&offline&plan=Americano) en ambos planos. El plan puede salir en el tutorial. `src/amalia.js` coloca el puesto y los veladores. `src/puesto-amalia.js` construye la barra y la cúpula. `src/americano.js` comparte las medidas del vaso con la animación del sorbo. En `tests/amalia.mjs` se comprueban las búsquedas, el paso a pie y en bici, la salida a medio sorbo y la partida guardada.

Desde `b41a74b`, en el mapa incluido se puede buscar [Rambla 100](http://127.0.0.1:4173/?real&offline&buscar=Rambla+100). `src/rambla-cien.js` separa la planta baja de las viviendas, abre el patio y escalona las terrazas de Poeta Paco Aquino. Enfrente, `src/pares-altamira.js` y `src/paco-aquino.js` ajustan a la pendiente los dos miradores del 102 y la galería del número 3. `tests/aceras-centro.mjs` recorre las dos aceras y comprueba los portales, la altura libre y los giros.

Frente a San Nicolás, `src/portales-reyes.js` y `src/casas-san-nicolas.js` resuelven los [impares de Reyes Católicos](http://127.0.0.1:4173/?real&offline&buscar=Portal%20Reyes%20Cat%C3%B3licos%2035) desde el 33 hasta el 43. El local del 43 tiene la otra entrada en el 8 de Marqués de Comillas. En el 6 queda la segunda tienda de Cañizares. En `src/tamayo-8.js` se puede girar bajo las terrazas de [Copysur](http://127.0.0.1:4173/?real&offline&buscar=Copysur) y subir por Marqués de Comillas. Se conserva el acceso de vehículos de General Segura a General Tamayo. Desde ahí hasta Rueda López hay losas, bancos y jardineras. En coche se llega a los locales por el extremo peatonal más próximo. Las pruebas de ambas calles están en `tests/aceras-centro.mjs`.

Desde el cruce de Javier Sanz ya se sale directamente por Rueda López a la Rambla. El GPS vuelve por General Tamayo y Reyes Católicos. El cambio está en `salidaRueda` de `src/survey.js`. `tests/aceras-centro.mjs` comprueba ambos sentidos, los chaflanes y el paso por el [Indalo del Celia Viñas](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=IndaloCelia). `src/indalo-celia.js` modela la escultura y la placeta. `src/fantasia-italiana.js` resuelve el [16 de Rueda López](http://127.0.0.1:4173/?real&offline&buscar=Fantas%C3%ADa+Italiana), el mostrador y la terraza, además del escaparate de Flowers en la acera opuesta.

Desde `fe15ca0`, en el mapa incluido se puede [entrar a Almericentro](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=Almericentro) por Marqués de Comillas, Rueda López y General Tamayo. Los rótulos del patio indican la calle de salida. `src/almericentro.js` usa las mismas aberturas para el dibujo y el paso. `src/almericentro-tiendas.js` adapta las vitrinas de Drop, Julieta y Oropel. En la terraza de [Casa Sevilla](http://127.0.0.1:4173/?real&offline&buscar=Casa%20Sevilla) se puede tomar café en seis sillas. Se han probado los tres pasajes de ida y vuelta, la llegada en coche por Rueda López, las búsquedas y el guardado al sentarse.

En `1ab394e` se alinearon frente al anfiteatro de la Rambla los portales del 113 al 119. [Escorpio I](http://127.0.0.1:4173/?real&offline&buscar=Escorpio%20I) es el 117 entre Calar Alto y Salitre. [Escorpio II](http://127.0.0.1:4173/?real&offline&buscar=Escorpio%20II) es el 115, junto a Dia. El buscador distingue I y II y deja el coche en la calzada de bajada. En `src/escorpio.js` se asignan las fachadas, las dos mesas en la vuelta del bar y la hilera de ficus. El gris de los pisos altos del 117 se ha estimado a partir de las plantas ya rehabilitadas. `tests/aceras-centro.mjs` comprueba la continuidad de las dos aceras laterales, la llegada a los locales y las nueve plantas sobre cada lonja.

Desde `fa14710`, en el edificio Samfer se puede ir desde [Cajamar, Murcia 86](http://127.0.0.1:4173/?real&offline&buscar=Cajamar%20Murcia) hasta [Farmacia Robles](http://127.0.0.1:4173/?real&offline&buscar=Farmacia%20Robles), la joyería y los portales 78 y 76. `src/samfer.js` coloca los dos cuerpos y deja libres las aceras. Murcia se representa como ciclocalle. Las bicicletas conservan su itinerario y el símbolo pasa a la calzada. En Salitre se ha corregido el ancho del acceso y la posición del giro tras la finca. Hay pruebas de llegada, de paso por las dos aceras y de espacio para el coche en ambos sentidos.

Desde `79ed8ad`, entre el [51 del Paseo](http://127.0.0.1:4173/?real&offline&buscar=General%20Optica) y Reyes Católicos, `src/pares-rueda.js` descompone la lonja en tres fincas. [Millenium Cómics](http://127.0.0.1:4173/?real&offline&buscar=Millenium) conserva su ficha en el 4 de Rueda López. Flowers sólo aparece junto a Javier Sanz. En Murcia se recuperan los portales 99 y 101. El paso transversal de Lachambre conserva el sentido de salida y un carril hasta Reyes Católicos. Se han probado la llegada en coche y a pie, los dos niveles de detalle y el itinerario de ida y vuelta por los tres frentes. Tras los ajustes de tráfico se completaron los 582 tramos de autobús, las 87 salidas con tráfico y los 660 viajes de autobús y taxi.

Desde `7ae27f8`, en el [vuelo sobre Jesuitinas](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=Jesuitinas&vuelo) se ven las tres pistas, el jardín, la zona infantil, la nave a dos aguas y los dos niveles del gimnasio. Las aulas mantienen la cota del vestíbulo y la salida al patio tiene siete peldaños. Las escaleras metálicas de servicio son decorativas. Las cuatro vistas de los colegios se definen en `src/colegios-centro.js`. En el mapa incluido, el selector aéreo usa el patio como centro de giro y la entrada de la ficha para bajar. En el plano local sigue centrado en la fachada. Se han probado ambos planos, el cambio de centro y la vuelta a pie en Chromium, con WebGL 2 y por software.

Desde `3aacbfb`, en el lado impar de [Rueda López](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=CasaLangle), `src/impares-rueda.js` recoloca las fachadas y conserva los identificadores de los comercios. La [casa de Guillermo Langle](http://127.0.0.1:4173/?real&offline&buscar=Casa%20Langle) se reconoce por las dos curvas de los balcones, las contraventanas y los rombos blancos. Se puede pasear desde el Parrilla hasta Reyes Católicos por delante de Marín, el estanco, Rosa Clará y Drop Ceremonia. Se han probado ocho llegadas en coche y a pie, la vuelta de la esquina, el cambio de detalle y la búsqueda independiente de la casa de Pedro Plaza.

Desde `4f3eee8`, en la misma manzana, `src/paseo-49.js` separa la [sede de Carreteras](http://127.0.0.1:4173/?real&offline&buscar=Unidad+de+Carreteras), las [Galerías Gran Avenida](http://127.0.0.1:4173/?real&offline&buscar=Gran+Avenida), el mirador azul, los balcones del 47 y la [perfumería](http://127.0.0.1:4173/?real&offline&buscar=Yves+Rocher). Se conservan el frente de Reyes Católicos y la esquina de Drop. El itinerario de prueba enlaza Méndez Núñez, el Paseo y Rueda López en ambos sentidos, con nueve llegadas a pie y en coche. Los cinco números se han revisado por software y con WebGL 2.

Desde `9b2f0f0`, se puede atravesar Gran Avenida en los dos sentidos entre el [Paseo, 43](http://127.0.0.1:4173/?real&offline&buscar=Gran+Avenida) y [Reyes Católicos, 26](http://127.0.0.1:4173/?real&offline&buscar=Portal+Reyes+Cat%C3%B3licos+26). En el mapa incluido, [Entrepitas](http://127.0.0.1:4173/?real&offline&barrio=Centro&vista=GranAvenida) abre la vista interior. `src/pasaje-avenida.js` conecta el corredor con las dos calles, recorta los frentes y comparte la altura del suelo con `src/interior-avenida.js`. Las pruebas recorren el pasaje por el centro y los lados, siguen el GPS y recuperan dos partidas dentro. Se han revisado ambos accesos y la cámara del pasillo en los dos motores.

Desde `857537b`, frente al Educador, `src/paseo-39.js` completa las plantas que faltaban bajo los áticos del 37 y del 39. La huella baja se abre bajo el [banco](http://127.0.0.1:4173/?real&offline&buscar=BBVA+Paseo) y la [farmacia](http://127.0.0.1:4173/?real&offline&buscar=Farmacia+Plaza+Garc%C3%ADa). `src/vestibulos-paseo.js` comparte medidas entre el dibujo y el suelo de los peldaños, la rampa y el rellano. Se ha comprobado el recorrido hasta [Óptica Médica](http://127.0.0.1:4173/?real&offline&buscar=%C3%93ptica+M%C3%A9dica) por Méndez Núñez. Conservar los huecos sin rótulo de la antigua clínica hasta confirmar el nuevo uso del local.

Desde `2cc0a4c`, en Oliveros, `src/moscardo.js` conecta el portón de las Jesuitinas con las escaleras y la rampa de [Hermanos Machado, 27](http://127.0.0.1:4173/?real&offline&buscar=Hermanos+Machado+27). El recorrido se ha comprobado en ambos sentidos, entre los ficus y el gimnasio. Se distinguen las dos sedes de la Diputación en el buscador. En ambos mapas, las búsquedas por el nombre de cada colegio llevan a su fachada principal. En la Rambla se puede precisar «Prensa Stella Maris», «Quiosco La Salle» o «Recarga bonobús».

Desde `cf618b1` y `b457fd1`, en la otra acera, `src/villaespesa.js` corrige la planta baja que invadía General Moscardó. Se puede dar la vuelta bajo los arcos del [Liceo](http://127.0.0.1:4173/?real&offline&buscar=Liceo) y de la [farmacia Waisen](http://127.0.0.1:4173/?real&offline&buscar=Farmacia+Waisen) o descansar en los cuatro bancos de la [plaza Doctor Antonio Villaespesa](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=PlazaVillaespesa). Comprobados el recorrido entre columnas en horizontal y vertical, el GPS y la llegada a los portales 4 y 5. La cámara se centra tras el personaje al caminar en paralelo a los arcos.

Desde `46c03bd`, en el lado de [José Artés de Arcos, 8](http://127.0.0.1:4173/?real&offline&buscar=Banco+Santander+Art%C3%A9s+Arcos+8), `src/torres-artes.js` conserva tres patios de luces y escalona los áticos sobre los soportales. Se puede pasear por dentro y por fuera de las jardineras. El acceso a pie al [portal 2](http://127.0.0.1:4173/?real&offline&buscar=Portal+Doctor+Antonio+Villaespesa+2) arranca en General Moscardó, pasa entre los bancos y rodea el macetón. El coche se queda a un lado. [La Alacena Castellana](http://127.0.0.1:4173/?real&offline&buscar=La+Alacena+Castellana) conserva su ficha y se ha trasladado a la plaza del Vicario.

Desde `9cedaa7`, la [plaza Vicario Andrés Pérez Molina](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=Aplauso) permite rodear el jardín y las manos de mármol, pasar bajo los seis arcos de la frutería y sentarse en los dos bancos de chapa o en la terraza de [El Homenaje](http://127.0.0.1:4173/?real&offline&buscar=El+Homenaje). `src/survey.js` conserva los dos enlaces con Artés y cambia el antiguo bucle de coches por seis tramos peatonales. `src/plaza-vicario.js` coloca el mobiliario y la vista `Aplauso`. Probadas la recuperación de una partida guardada al volante dentro de la plaza, las salidas de las seis sillas y las llegadas a los tres destinos del número 2. El buscador elige el más próximo si solo se indica la dirección.

Desde `b6e4fb9`, en [San Leonardo](http://127.0.0.1:4173/?real&offline&buscar=Ambulatorio+San+Leonardo), la franja clara con bancos y naranjos queda a la derecha al subir desde Orberá. El paso junto a la Compañía de María continúa frente a las dos filas de arcos y las rejas de la Casa de la Orden. La acera estrecha tiene bolardos. `src/centro-salud.js` separa la entrada de consultas y el [portal de viviendas del 7](http://127.0.0.1:4173/?real&offline&buscar=Portal+San+Leonardo+7). Se han comprobado el acceso y la reanudación dentro de los dos zaguanes, los ocho bancos y los diez movimientos en coche que permite el mapa en los cruces hasta Santos Zárate.

Desde `52c2515`, en el primer tramo del Paseo, [Plaza Suizos](http://127.0.0.1:4173/?real&offline&buscar=Plaza+Suizos) dobla hacia Tenor Iribarne y [Tous](http://127.0.0.1:4173/?real&offline&buscar=Tous) hacia Concepción Arenal. `src/plaza-suizos.js` y `src/suizos-tiendas.js` dan forma a las vitrinas, los balcones y los cuatro veladores de [Coimbra](http://127.0.0.1:4173/?real&offline&buscar=Coimbra). Comprobados los siete destinos, las cuatro sillas, el recorrido de ida y vuelta por la acera y la cota de los umbrales en ambos niveles de detalle.

Desde `ed1d305`, en el [chaflán de la avenida de la Estación](http://127.0.0.1:4173/?real&offline&buscar=Vitaldent+Estaci%C3%B3n), la consulta de Vitaldent ocupa el local del Chester Café. Se puede buscar con el nombre antiguo. `src/chaflan-estacion.js` ajusta el zócalo de la manzana al quiebro del edificio de viviendas. Al girar desde la farmacia del 4 se pasa junto a la entrada de Háblame, La Alacena de los Sánchez, Phonika, los dos veladores del [Portocarrero](http://127.0.0.1:4173/?real&offline&buscar=Cafeter%C3%ADa+Portocarrero) y el 42 de la Rambla. Comprobados los portales, la esquina hasta Adesso y la reanudación después de sentarse.

Desde `aa7ded2`, en la esquina del [33 de Orberá](http://127.0.0.1:4173/?real&offline&buscar=Confecciones+Guill%C3%A9n), los dos miradores blancos dan paso al edificio de ladrillo del 1 de San Leonardo. `src/orbera-san-leonardo.js` separa las viviendas y los bajos del 1, el 3 y el [5](http://127.0.0.1:4173/?real&offline&buscar=Abakan). `src/gonzalez-garbin.js` continúa con los portales 32 y 28. Entre Juan Lirola y San Leonardo el carril de sentido único mide 3,376 m y los apliques dejan libres ambas aceras. `src/esquina-terriza.js` mantiene la ficha del [Centro Láser](http://127.0.0.1:4173/?real&offline&buscar=Centro+L%C3%A1ser+Almer%C3%ADa) en el 13 y corrige su posición unos 62 m hasta la esquina con Terriza.

Desde `db7675f`, en [Minero](http://127.0.0.1:4173/?real&offline&buscar=Caf%C3%A9+Cyrano) se puede entrar en el Cyrano por el 9 y sentarse en una de las cuatro sillas. [Un café entre libros](http://127.0.0.1:4173/?real&offline&plan=CafeCyrano) aparece en **Qué hacer → Café y descanso**. `src/minero.js` enlaza el eje peatonal con el interior a través de la puerta. Las pruebas comprueban las cuatro plazas y la salida al recuperar la partida. Se conservan las fichas del café, de Picasso Cómics y de Discos Caverna, ahora en el 14. Las ventanas de García Alix permiten ver la barra, los estantes y las láminas de cine.

Desde `8688a05`, la ficha de [Pasitos](http://127.0.0.1:4173/?real&offline&buscar=Calzados+Pasitos) se conserva junto al portal del 10 de Reyes Católicos. `src/pasitos.js` separa la puerta en arco y los tres balcones. En Oliveros, `src/carrera-picos.js` replantea las fincas del [4 de Artés](http://127.0.0.1:4173/?real&offline&buscar=Portal+Jos%C3%A9+Art%C3%A9s+de+Arcos+4) y la Carrera de los Picos hasta el edificio Stella. Se han probado nueve entradas y el camino alrededor de los cinco edificios por la nueva acera.

Desde `a19aac7`, los dos paseos de los colegios se pueden seguir en ambos sentidos y retomar al cargar. [Orberá → Jesuitinas](http://127.0.0.1:4173/?real&offline&plan=PaseoColegios) recorre 1.066 m por San Leonardo, Terriza, la fuente de La Salle y el andén de la Rambla. [Compañía de María → Celia Viñas](http://127.0.0.1:4173/?real&offline&plan=PaseoJavierSanz) baja 244 m por Javier Sanz. En el plano aproximado son 955 y 392 m. `tests/paseos-centro.mjs` comprueba las llegadas y los pasos de peatones. Desde `7dd2008`, `makeRoute` en `src/network.js` mide las esquinas a pie entre los rumbos de entrada y salida. Esto conserva los dos giros del cruce frente a La Salle y evita pedir media vuelta al doblar hacia Javier Sanz.

Desde `878c84a`, al saltar de una vista a otra, `World.visible` prioriza las teselas que empiezan en los primeros 40 m frente a la cámara. `tests/extract.test.mjs` comprueba en Javier Sanz que se cubren la calle y la Compañía de María antes del detalle fino. `tests/teselas.test.mjs` reproduce la captura con **K** en mitad de la carga y comprueba que termine todo el encuadre.

Desde `3131f25`, en la acera de los pares del Paseo, `src/paseo-goya.js` recoloca [Joyería León](http://127.0.0.1:4173/?real&offline&buscar=Joyer%C3%ADa+Le%C3%B3n), [Druni](http://127.0.0.1:4173/?real&offline&buscar=Druni) y [Kutxabank](http://127.0.0.1:4173/?real&offline&buscar=Kutxabank) en el 20, 22 y 24. En el 26, las ocho plantas del [Goya](http://127.0.0.1:4173/?real&offline&buscar=Edificio+Goya) doblan hacia Ricardos, donde está el portal del 2. La identificación del pequeño escaparate de Canaima procede del directorio de 2025 y del Catastro.

Desde `c0e16ee` y `e91edcf`, en la Rambla, `src/marmia.js` enlaza los impares desde Berenguel hasta Alcalde Muñoz. [Marmía](http://127.0.0.1:4173/?real&offline&buscar=Edificio+Marm%C3%ADa) y [Onda Cero](http://127.0.0.1:4173/?real&offline&buscar=Onda+Cero) tienen entradas distintas en el 105. El nombre Maybel sigue llevando a la peluquería de María Isabel Antolín en el 103. Los balcones redondos del 99 y el toldo continúan por Alcalde Muñoz hasta las dos casas del 59 y el 57. Hay siete llegadas a pie y en coche y tres cruces señalizados.

Desde `f7d5e50`, `src/mendez-nunez.js` completa el tramo de Méndez Núñez entre el Educador y Reyes Católicos. Se pueden buscar los locales y sus portales, desde [Don Regalón](http://127.0.0.1:4173/?real&offline&buscar=Don+Regal%C3%B3n) hasta [Gredecor](http://127.0.0.1:4173/?real&offline&buscar=Gredecor). En el 25 de Reyes Católicos hay dos accesos independientes para Spagnolo y [Chamberí](http://127.0.0.1:4173/?real&offline&buscar=Chamber%C3%AD). Prueba las seis sillas libres y el paso por ambos lados de la terraza con `tests/aceras-centro.mjs`.

`src/centro.js` coordina la construcción por etapas. `src/ejes-centro.js` fija aceras y cruces antes de colocar objetos. Los alzados de `src/frentes-centro.js` respetan los locales de cada finca. Para cambiar una parcela, revisar el zócalo, la base de los cuerpos superiores y las posiciones de los comercios. El plano aproximado conserva su trazado y adapta los hitos para los que tiene sitio. Las pruebas de los dos planos se reúnen en `tests/centro-actual.mjs` y `tests/aceras-centro.mjs`.

## Avenida Padre Méndez · 24 de diciembre de 2026

La avenida Padre Méndez se puede recorrer por ambas aceras en los dos planos. Desde la iglesia de Montserrat se cruza al patio del CEPR y se sale por el parque de San Isidro. Un segundo paseo une los juzgados con el Adela Díaz. La [guía](GUIA.md#por-la-avenida-padre-méndez) explica los recorridos y la [rayuela](GUIA.md#rayuela-en-el-patio). La [galería](docs/galeria.html#barrios) incluye las vistas de la avenida.

Después de cada commit en `master`, publica las dos ramas juntas con `npm run publicar` como indica [AGENTS.md](AGENTS.md#compilar-y-entregar). La instalación en el alojamiento se explica en [SUBIR.md](SUBIR.md).

## Cómo retomar

1. Lee [AGENTS.md](AGENTS.md) y comprueba `git status -sb` en `master`. Se usó Node.js 22.23.2. Ejecuta `npm ci` si es un clon nuevo o ha cambiado el bloqueo de dependencias.
2. Ejecuta `npm start` y abre [el juego](http://127.0.0.1:4173/?real&offline). En **M → Qué hacer** busca [la noria](http://127.0.0.1:4173/?real&offline&plan=noria), [el piano](http://127.0.0.1:4173/?real&offline&plan=Piano), [el ensayo](http://127.0.0.1:4173/?real&offline&plan=Ensayo) o [los churros](http://127.0.0.1:4173/?real&offline&plan=Churros). Para probar las dos ruedas, empieza [en el aparcabicis de Carrefour](http://127.0.0.1:4173/?real&offline&lugar=30&vista=Bicicleta) y pulsa **F**. Prueba `&webgl` y `&cpu`. En el plano aproximado se puede empezar con `?local&offline&plan=bici`.
3. En **M → Lugares → Barrios** se elige cualquiera de los 34 barrios. La [galería de barrios](docs/galeria.html#barrios) permite comparar las vistas. Usa `npm run build` para regenerar `Almeria.html` si hace falta abrirlo sin servidor.
4. Para recorrer Padre Méndez, abre [Montserrat → San Isidro](http://127.0.0.1:4173/?real&offline&plan=PaseoPadreMendez) o [Juzgados → Adela Díaz](http://127.0.0.1:4173/?real&offline&plan=PaseoJusticia). En [la rayuela](http://127.0.0.1:4173/?real&offline&plan=Rayuela), prueba los dos encuadres con **V**. Cambia `real` por `local` para comparar el plano aproximado.

## Qué ha quedado integrado

- **M → Lugares → Rincones de barrio** ofrece 487 vistas en la cartografía incluida y 315 en el plano aproximado. Se ordenan desde la posición del jugador. La [guía de paseos](GUIA.md#paseos-por-los-34-barrios) incluye accesos directos a los Refugios, la Escuela de Arte, la ballena de La Goleta, Nube y el circuito de educación vial.
- Los 34 barrios tienen llegada a pie o en coche y un banco disponible en ambos planos. Ahora hay 80 lugares en el recorrido. Se mantienen el guardado y los controles de teclado, mando y pantalla táctil.
- Hay animaciones de descanso, lectura, conversación, café, pedaleo, columpios, bandadas, ropa al viento y navegación. Se revisaron las fachadas, las farolas, los bancos, los cruces con ciclistas y el menú en pantallas bajas.
- Ambos planos incluyen el Teatro Cervantes. El mapa incluido incorpora además los museos de Almería y de la Guitarra, los depósitos de Santa Isabel y el Molino de la Torre. Se puede tocar la guitarra, manejar la compuerta del molino y ver la función desde el palco.
- Se ampliaron el claustro, La Hoya, el Mesón Gitano, San Telmo, el puerto y su actividad de carga, la lonja, el mercado, La Cañada, San Miguel, Costacabana y los parques de Araceli y Piedras Redondas.
- En Oliveros se puede cruzar la antigua estación entre la plaza y el andén. En ambos planos, la palanca de la [maqueta](http://127.0.0.1:4173/?real&offline&barrio=Oliveros&vista=Maqueta) arranca y frena el tren. El movimiento de los ejes, las bielas y el sonido siguen la distancia recorrida.
- En Ciudad Jardín se sustituyó el edificio genérico por la iglesia con escalinata, pórtico, cúpula y campanario. Las dos campanas y los badajos usan el mismo tiempo de simulación que el sonido. El repique es una composición para el juego.

## El Quemadero y Plaza de Toros

- En [El peso justo](http://127.0.0.1:4173/?real&offline&plan=Balanza), `src/balanza.js` controla los pedidos, la caída de las piezas y la inclinación del brazo. `src/fruteria.js` construye el puesto y dibuja la balanza. `src/pedidos.js` muestra el pedido y el peso del plato. Hay tres tandas de tres pedidos. Se puede deshacer, vaciar el plato, cambiar de vista o salir. Se guarda la posición a pie junto al puesto.
- El [paseo de Restoy](http://127.0.0.1:4173/?real&offline&plan=Restoy) recorre 598 m en el mapa incluido y 418 m en el plano aproximado. `src/quemadero-plan.js` reserva la acera y los pasos antes de colocar árboles, farolas y aparcamientos. `src/paseo-restoy.js` conecta los dos sentidos del GPS, los accesos desde la calle y la salida desde la frutería.
- La [Puerta de Sombra](http://127.0.0.1:4173/?real&offline&barrio=Plaza%20de%20Toros) da al túnel de entrada. En `src/toros.js` el piso enlaza con la arena y las paredes siguen el ancho de cada pasaje. Se mantienen los bancos, las vistas `Calle` de ambos barrios y [la visita al ruedo del lugar 11](http://127.0.0.1:4173/?real&offline&lugar=11&vista=Ruedo).
- En `src/traffic.js`, los vehículos que salen de una cola siguen cediendo el paso al peatón. Si alguien llega al costado cuando el vehículo ya ocupa las franjas, el conductor intenta despejar el cruce en línea recta, respetando la separación. El paso de Largo Caballero se ha alejado del giro de la L18.

## Nueva Andalucía

- `src/nueva-plan.js`, `src/nueva.js` y `src/san-isidro.js` preparan la [plaza de Nueva Andalucía](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Andaluc%C3%ADa), el centro vecinal, el homenaje «Vida», las fuentes, las zonas de juego y los jardines de Padre Méndez. `src/paseo-nueva.js` enlaza la plaza con la esfera, el estanque con los jardines, los juegos con el Conservatorio, el quiosco con El Ocho, Montserrat con San Isidro y los juzgados con el Adela Díaz. Los seis paseos funcionan en ambos sentidos y en los dos planos.
- `src/enlaces-pie.js` conecta los paseos por las aceras, los pasillos y los pasos de peatones. Al retomar la partida, el GPS busca un acceso alcanzable desde la posición guardada. La red de a pie se construye aparte de las calzadas para conservar las rutas del tráfico y la identificación del mapa guardado.
- En `src/padre-mendez.js`, `src/institutos.js` y `src/colegio-ciudad.js`, las tapias, los accesos y las pistas usan el mismo perfil de terreno. El paso entre el aulario y el gimnasio del [CEPR](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=Colegio) salva el desnivel entre la avenida y el parque. En la otra acera, la rampa y la escalera de la [Cooperativa](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=Cooperativa) comparten el rellano.
- `src/rayuela.js` comparte las filas con la pintura del patio y controla las rondas del 2, el 6 y el 9. **Espacio** lanza, salta a un pie o recoge la piedra. **G** salta con los dos pies. `src/saltos.js` anima la piedra y el cuerpo. `src/marcador-rayuela.js` indica el próximo apoyo. Al completar las tres rondas se conserva la mejor marca en `almeria.rayuela.marca`, hasta 750 puntos. Al reabrir el juego se vuelve a pie a la raya de salida.
- `src/montserrat.js` y `src/nave-montserrat.js` forman la cubierta y el interior de [Montserrat](http://127.0.0.1:4173/?real&offline&plan=Montserrat), con 78 asientos y cuatro esferas sincronizadas con la hora de la partida. `src/justicia.js` construye la escalinata y el [jardín de las pasarelas](http://127.0.0.1:4173/?real&offline&plan=Pasarelas). La visita a los juzgados es exterior. `src/julian-arcas.js` une el [patio del Conservatorio](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Andaluc%C3%ADa&vista=PatioArcas) con la entrada de la sala. Las [referencias](docs/referencias.md#nueva-andalucía-regiones-y-los-molinos) explican las adaptaciones para el juego.
- En la [terraza de la calle Santiago](http://127.0.0.1:4173/?real&offline&plan=Churros) se puede desayunar, cambiar de vista y levantarse durante un sorbo o un bocado. La protagonista deja antes la taza o el churro sobre la mesa. La vajilla y la sujeción de las piezas se comparten entre las vistas.
- En [El Ocho](http://127.0.0.1:4173/?real&offline&plan=Monopatin) la tabla y las cuatro ruedas siguen las pendientes de `src/pista-ocho.js`. **Espacio** salta, **G** hace un kickflip y **U** alterna la guía y el patinaje libre. El reto puntúa cuatro saltos y conserva la mejor marca en `almeria.ocho.marca`.
- El [Conservatorio Julián Arcas](http://127.0.0.1:4173/?real&offline&lugar=49&vista=Interior) tiene una sala de 112 butacas. En el [ensayo](http://127.0.0.1:4173/?real&offline&plan=Ensayo) se escucha «Palmeras de San Isidro». Desde el [atril](http://127.0.0.1:4173/?real&offline&plan=Batuta), **Espacio** marca el pulso, **↑ ↓** cambian el tempo y **← →** destacan una voz. `src/cuarteto.js` reúne los 24 compases y `src/batuta.js`, `src/arcos.js` y `src/interpretes.js` sincronizan música, arcos y gestos.

## Qué hacer y movilidad

- En el mapa incluido, el GPS enlaza las salidas de Alcampo y del tenis de Los Molinos con la calle en `src/salida-aparcamiento.js`. Para el Paseo de Almería y el Mercado Central lleva a Reyes Católicos y González Garbín respectivamente, y conserva el destino al bajar. Al cargar una partida al volante con GPS, `src/partida.js` reconoce las dos antiguas llegadas sin salida por su posición y giro exactos. El juego anuncia la nueva calle y conserva la ruta, la vista y las distancias. Si se aparcó a mano, el coche permanece en el sitio guardado. En esos dos tramos, cuando falta una salida al destino, se ofrece **Recuperar coche**.
- `src/acceso-pie.js` rodea el coche al salir y al reanudar, con la misma huella que en `src/contactos.js`. Las pruebas de `tests/accesos-coche.mjs` comprueban la ida y vuelta entre Padre Méndez y los demás lugares en los dos planos.
- **M → Qué hacer** y **Pausa → Qué hacer** abren los mismos planes. Con tráfico hay 271 en el mapa incluido y 200 en el plano aproximado. Entre ellos hay 60 y 48 paseos con GPS, respectivamente. Se pueden buscar y ordenar por distancia o categoría. **Ir** inicia la visita. La ficha permite marcar la ruta desde la posición actual. `src/acceso-pie.js` completa los últimos metros del GPS. La estrella y el nombre del plan elegido se resaltan en el mapa. Si hay varias actividades en una misma entrada, se pueden elegir en la ficha o con **F** al llegar.
- `src/actividades.js` reúne las visitas interiores, las llegadas de cada sala, los paseos, los juegos y los servicios disponibles. Al añadir una sala se incluyen sus llegadas de `arrivals`. Para destacar otra vista de barrio se puede añadir a su ángulo un objeto `activityInfo` con `group`, `icon` y `hint`, como en `src/churreria.js`. Se admiten `title`, `venue`, `aliases` y un `id` propio cuando la clave de la vista ya se usa en otro barrio. Conserva las claves de los planes publicados. Los enlaces `?plan=` y el GPS guardado las utilizan. Las pruebas comunes están en `tests/actividades.mjs`.
- En **M → Lugares → Bicicletas** se elige un aparcabicis. Hay 181 filas en el mapa incluido y 15 en el plano aproximado. **F** permite recoger la bici, aparcar y volver a montar. **Mayús** esprinta, **L** enciende la luz y **B** toca el timbre. Se puede devolver en cualquier fila o con **R**. `src/bicicleta.js` y `src/dos-ruedas.js` comparten con el patinete el movimiento sobre el suelo. La bici rueda a 30 km/h y esprinta hasta 50, y el patinete alcanza 50. **Espacio** es el freno de mano en coche, taxi, autobús, bici y patinete: girando, derrapa, y la guía del carril bici sigue limitada a 25 km/h. Al reabrir, la partida recupera el préstamo en reposo si el soporte y el espacio siguen disponibles.
- `src/contactos.js` calcula la separación entre las carrocerías, el remolque, los peatones, los carritos y las dos ruedas. En un roce conserva el movimiento tangente. Si dos cuerpos ya se solapan, permite retroceder y busca una salida a velocidad limitada. La corrección no suma kilómetros. En curvas y cruces se comprueba el movimiento completo del tráfico, también cuando el jugador viaja de pasajero. La pasarela del Cable Inglés tiene su propio suelo y se puede circular por debajo aunque haya alguien justo encima.
- `canSpawn` reserva espacio al generar tráfico, incluso alrededor del coche que se deja al ir a pie. `src/bus-traffic.js` comprueba la maniobra de toda la fila antes de retroceder. Cuando el jugador pide marcha atrás con **S**, **LT** o **↓**, un coche detenido justo detrás puede dejarle margen. En `src/crossing.js`, `clearReverse` comprueba si el peatón, el carrito, la bici o el patinete tienen espacio para apartarse y evita dirigirlos desde la acera hacia la calzada. En las paradas se reservan los pasos entre puerta y acera durante la apertura. Al bajar se comprueban el acceso a pie y la posición del vehículo aparcado.
- `City.parkedCars` permite localizar una plaza aunque el remolque esté en otra celda. La guía de `src/bus-clearance.js` y la comprobación al volante usan las mismas esquinas de cada caja. `src/camara-trafico.js` eleva la cámara exterior si un vehículo cercano tapa la vista.
- `src/paso-pista.js` permite que el corredor del Anexo y los jugadores de baloncesto rodeen a quien entra en una pista. El tiro conserva la posición de las manos al soltar el balón, incluso si quien lanza vuelve a su sitio durante el vuelo. `tests/paso-pista.mjs` comprueba la separación y la trayectoria hasta el aro en ambos planos.

## El Zapillo y Nueva Almería

- `src/litoral-plan.js` reserva las plazas y los jardines en los dos planos. `src/zapillo.js` construye la [fuente de la Luz](http://127.0.0.1:4173/?real&offline&barrio=El%20Zapillo&vista=Fuente), el pavimento con [adoquines luminosos](http://127.0.0.1:4173/?real&offline&barrio=El%20Zapillo&vista=Luz) y el [parque de las Madres](http://127.0.0.1:4173/?real&offline&barrio=El%20Zapillo&vista=Madres) con [juegos](http://127.0.0.1:4173/?real&offline&barrio=El%20Zapillo&vista=Juegos) y [columpios](http://127.0.0.1:4173/?real&offline&barrio=El%20Zapillo&vista=Columpio). `src/jardines-padilla.js` sitúa el [jardín de la faluca Almariya](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Almer%C3%ADa), el [patio del Auditorio](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Patio) y los dos embarques. Las vistas de calle y las llegadas a los lugares 4 y 15 se conservan.
- `src/paseo-litoral.js` conecta los recorridos al GPS en ambos sentidos. Desde la Luz hasta el jardín hay 664 m por El Palmeral y el paseo marítimo. Desde las Madres hasta el patio hay 279 m. De la [popa](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Popa) a la [plaza de Alfredo Kraus](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Plaza) hay 110 m. Al desembarcar se puede recorrer el tramo de 334 m entre la [pasarela](http://127.0.0.1:4173/?real&offline&barrio=El%20Zapillo&vista=Palmeral) y la [proa](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Faluca). En el plano aproximado miden 598, 232, 84 y 361 m. `src/traffic.js` anticipa los pasos de peatones en tramos cortos de la misma avenida y `src/suelo.js` conserva la altura al cruzar una junta de la pasarela.
- `src/faluca.js` comparte el casco entre la embarcación expuesta en seco y la versión a vela creada para el juego. `src/travesia.js` gobierna el timón, la vela, el piloto, ocho pasos entre boyas y cuatro cámaras. Hay salidas [de noche](http://127.0.0.1:4173/?real&offline&barrio=El%20Zapillo&vista=TravesiaLuz) y [desde cubierta](http://127.0.0.1:4173/?real&offline&barrio=Nueva%20Almer%C3%ADa&vista=Cubierta). El mapa y el radar muestran el canal y el siguiente paso. Si se interrumpe la travesía, la partida se recupera en tierra en el punto de embarque. El coche se queda donde estaba. La zona de embarque cubre los dos carteles y el mostrador de El Palmeral.
- `src/piano.js` añade al escenario un piano de 88 teclas. Se tocan dos octavas, de do 4 a do 6. `src/teclado.js` y `src/ensayo.js` comparten la proyección de las teclas, los acordes, el pedal y los ocho compases de la pieza original. `src/martillos.js` sintetiza cada nota al primer uso. `src/posturas-litoral.js` coloca las manos en el piano y en la caña del timón con las articulaciones existentes. Al recuperar una partida en el Auditorio se vuelve a la puerta. La pausa ofrece controles para cada actividad según el dispositivo.
- Consulta [los paseos](GUIA.md#de-la-plaza-de-la-luz-al-auditorio), [los controles de la faluca](GUIA.md#travesía-de-la-faluca), [el ensayo al piano](GUIA.md#piano-del-auditorio) y [las referencias](docs/referencias.md#de-la-plaza-de-la-luz-al-jardín-de-la-faluca).

## Cortijo Grande y Vega de Acá

- `src/vega-plan.js` reconoce el parque de la plaza de Bizet, las tres manzanas de los jardines y el recinto sur del Andarax. En el plano aproximado, `src/barrios.js` reserva los jardines sin cambiar el número de vías. Se conservan las llegadas a los lugares 12 y 21, también disponibles en `vista=Calle`.
- En la [plaza de Bizet](http://127.0.0.1:4173/?real&offline&barrio=Cortijo%20Grande) se puede cruzar la [zona de juegos](http://127.0.0.1:4173/?real&offline&barrio=Cortijo%20Grande&vista=Juegos), [columpiarse](http://127.0.0.1:4173/?real&offline&barrio=Cortijo%20Grande&vista=Columpio) y hacer [dominadas](http://127.0.0.1:4173/?real&offline&barrio=Cortijo%20Grande&vista=Dominadas). `src/bizet.js` y `src/ejercicio.js` comparten la altura de la barra y el agarre. En los [Jardines de la Legión Española](http://127.0.0.1:4173/?real&offline&barrio=Vega%20de%20Ac%C3%A1), `src/jardines-vega.js` dispone el arriate, los bancos y las [pérgolas](http://127.0.0.1:4173/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Pergola) en el eje del [paseo de Adolfo Marsillach](http://127.0.0.1:4173/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Paseo).
- `src/paseo-vega.js` enlaza los dos barrios en ambos sentidos. Las flechas con flores señalan los 616 m de paseo. Las huellas guían desde [el recinto de Bizet](http://127.0.0.1:4173/?real&offline&barrio=Cortijo%20Grande&vista=Canino) al [cine del Parque de las Familias](http://127.0.0.1:4173/?real&offline&barrio=Cortijo%20Grande&vista=Cine) en 573 m. En el Andarax hay una [entrada al sur](http://127.0.0.1:4173/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Sur). Desde [la puerta de la pista](http://127.0.0.1:4173/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Canino) son 1.110 m por los senderos del [templete](http://127.0.0.1:4173/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Templete) hasta [la orilla del lago](http://127.0.0.1:4173/?real&offline&barrio=Vega%20de%20Ac%C3%A1&vista=Orilla). En el plano aproximado las tres rutas miden 758, 529 y 403 m. El templete está en el mapa incluido.
- `src/paseos.js` también sirve al paseo de los pájaros. El GPS entra en los jardines desde la calle, permite volver al paseo tras un desvío y se recupera con la partida. `src/cruces.js` reserva los pasos y `src/senales-paseos.js` orienta las flechas. Se limita el tráfico en los caminos interiores del Andarax.
- `src/circuito-canino.js`, `src/perro.js` y `src/pista-canina.js` comparten las trayectorias y los obstáculos. La carrera avanza en pasos de hasta 1/120 s. El dibujo de las cuatro patas y las tres cámaras puede repetirse sin avanzar el reloj. Canela tiene seis obstáculos y Trufa, catorce. `src/marcador-canino.js` muestra las órdenes. `src/partida.js` conserva la mejor marca en `almeria.agility.Bizet` y `almeria.agility.Andarax`. En el HTML portátil se mantiene otra copia en la pestaña. La posición se guarda a pie en la entrada. Los enlaces de visita respetan la partida anterior.
- Se repartieron en etapas más cortas las parcelas del plano local, el arbolado, el relieve, el estadio, el mercado, las playas y el cálculo de las líneas de autobús. En las pérgolas de Nicolás Salmerón se usa el índice espacial del mobiliario. Se comparó el orden de los edificios, los objetos, los monumentos, las vías y los servicios en los dos planos.
- Consulta [la guía de los paseos](GUIA.md#de-bizet-a-los-jardines), [los controles de los circuitos](GUIA.md#circuitos-caninos) y [las referencias](docs/referencias.md#barrios-parques-y-transporte). Los perros, los trazados, las señales y el arco son interpretaciones para el juego.

## San Luis, La Loma y el paseo de los pájaros

- `src/pajaros-plan.js` identifica el recinto de juegos y el parque en la cartografía incluida. Prepara los apoyos de los bancos, el quiosco y la zona infantil sobre la pendiente. El centro de La Loma se desplazó a `[1804, -948]` junto a la calle Grecia. En el plano aproximado las dos parcelas se definen en `src/regiones-plan.js` y `src/molinos-plan.js`.
- En la [plaza de la Libertad](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis) hay [nueve capotas](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=Capotas) con bancos y un [quiosco de música](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=Quiosco) abierto por dos escaleras. En [el parque de la calle Grecia](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma) se puede cruzar el [recinto infantil](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma&vista=Juegos) por las dos puertas, [columpiarse](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma&vista=Columpio) y descansar. El [paseo arbolado](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma&vista=Paseo) es más largo en el mapa incluido. Las llegadas anteriores a [la Bola Azul](http://127.0.0.1:4173/?real&offline&barrio=San%20Luis&vista=Calle) y [Torrecárdenas](http://127.0.0.1:4173/?real&offline&barrio=La%20Loma&vista=Calle) siguen en `vista=Calle`.
- `src/paseo-pajaros.js` enlaza ambos instrumentos en dos sentidos, con 531 m en el mapa incluido y 312 m en el aproximado. `src/senales-paseos.js` orienta las flechas. Se reservaron los pasos de peatones y sus entradas al colocar el mobiliario y el aparcamiento. En `src/traffic.js` los conductores anticipan la dirección de cruce de quien va a pie. El GPS conserva el destino al abrir el mapa, desviarse o recuperar una partida.
- `src/laminas.js` y `src/baquetas.js` comparten las medidas, el contacto, el agarre y la proyección táctil. `src/eco.js` programa los golpes y los seis motivos. `src/percusion.js` permite jugar también sin sonido. Se reutilizan los gestos de la guitarra y el guardado de pie de `src/sentarse.js`. Las flechas, instrumentos y melodías son creaciones para el juego. Consulta [los controles](GUIA.md#el-paseo-de-los-pájaros) y [las referencias](docs/referencias.md#barrios-parques-y-transporte).

## Plaza de España de Ciudad Jardín

- En el mapa incluido, `src/survey.js` identifica los dos recintos del jardín. `src/san-antonio.js` y `src/plaza-espana.js` construyen por etapas en el marco de la fachada, con centro en `[947.02, 875.90]` y giro de `0.272863` radianes. Se conservan el arbolado cartografiado, el acceso a la pista de atletismo y las dos calles laterales. La iglesia sigue cerrada.
- Desde [el quiosco](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Quiosco) se puede correr por ambos lados de [las tres fuentes](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Plaza), pasar bajo [las pérgolas](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Pergola) y cruzar al [pórtico](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Portico). El [banco del barrio](http://127.0.0.1:4173/?real&offline&barrio=Ciudad%20Jard%C3%ADn&vista=Banco) queda frente al campanario. El agua se oye según la distancia y la orientación de la cámara.
- Hay dos puestos por ejercicio y cuatro sillas para tomar café en las mesas libres. La [guía](GUIA.md#paseos-por-los-34-barrios) explica los controles. `src/biosaludable.js` y `src/ejercicio.js` comparten los ejes de los aparatos. `src/quiosco.js` y `src/terraza.js` colocan las sillas y las tazas. `src/sentarse.js` mantiene el punto de guardado de pie al lado del puesto. Las [referencias](docs/referencias.md#barrios-parques-y-transporte) distinguen la geometría del mapa de las interpretaciones para el juego.

## Criterios para seguir

Mantener intactos los modelos y texturas de los personajes y los textos impersonales. No incluir datos personales en código, interfaz, documentación, imágenes ni guardados. Conservar fuera de Git las cachés, las referencias privadas y las compilaciones locales.

## Verificación y entrega

- En la publicación de Minero (`db7675f`) se superaron las 993 pruebas con el mapa incluido, sin fallos ni omisiones. Para revisar la rayuela por separado, usa `node --test tests/rayuela.test.mjs`. Las pruebas de `tests/padre-mendez.mjs`, `tests/nueva-andalucia.mjs` y `tests/accesos-coche.mjs` se ejecutan desde `tests/extract.test.mjs` y `tests/simulation.test.mjs`.
- En Chromium se comprobaron WebGL 2 y el dibujo por software. En el centro se probaron las fachadas de día y de noche, las escaleras, los pasos entre terrazas y el acceso a pie y en coche. Tras el ajuste de las aceras de González Garbín se completaron 582 tramos de conducción, 87 con tráfico y 660 viajes de pasajero.
- En la revisión anterior se comprobó la rayuela en 484 tamaños, con teclado, mando simulado y pantalla táctil emulada, en las dos cámaras. Se cargaron las 295 imágenes de la galería y se comprobaron las 118 vistas de barrio con sus 236 enlaces a pie y en coche.
- En los seis paseos de Nueva Andalucía se probaron 19.010 reanudaciones en ambos sentidos. También se revisaron 432 bajadas con los doce coches y 1.701 posiciones guardadas tras alejarse de la puerta. Se recuperaron 682 partidas anteriores del mapa incluido y 538 del aproximado, sin perder destinos. En la avenida se completaron 360 recorridos a pie con tráfico entre ambos planos, con tres frecuencias de simulación, tres densidades y dos momentos de salida.
- En `41842f0` había 199 aparcabicis entre ambos planos y 176 puntos de patinete en el mapa incluido. Para comprobar los préstamos se ensayó la reanudación con los datos de las 440 bicicletas de `5124776`, las 437 de `8532e5c` y las 442 de aquella revisión del mapa incluido. Durante la incorporación de las estrellas se compararon una por una las posiciones, el orden y el acabado de las 436 bicicletas del mapa incluido y las 40 del aproximado con `c99181a`. Se revisaron la marcha atrás en fila, la visibilidad con un autobús detrás y la salida lateral en coche, bici y patinete. Las pruebas incluyen contactos oblicuos, frenadas y solapamientos al reanudar la partida. En los 79 lugares se revisó el tráfico denso durante 84 segundos por lugar, incluidos los coches aparcados. En la calle Santiago se probaron 36 maniobras con bici, patinete, peatón o carrito detrás para cada tipo de control. En 105 cruces bajo el Cable Inglés se comparó la trayectoria del tráfico con y sin una persona encima del paso.
- `npm run conduccion` comprueba 582 tramos. `npm run conduccion -- --trafico --contactos` conduce desde los siete accesos del mapa. Añade `--todas` para recorrer la red completa. `npm run trayectos -- --contactos` cubre 660 viajes de pasajero. Se puede ajustar la frecuencia con `--fps 20`, `--fps 30` o `--fps 60`. En las tres frecuencias se completaron los 1.746 tramos con tráfico y los 1.980 viajes de pasajero sin incidencias. Repetir si se alteran calzadas, paradas, recorridos o llegadas.
- `npm run servidor` genera `Almeria.html`, `dist/`, el ZIP y `para-subir/`. Se probaron la rayuela, los dos paseos de Padre Méndez y las visitas del barrio en el HTML portátil sin red y en la web estática. Se completaron las tres rondas con 750 puntos en ambos formatos. Las visitas directas conservan la partida anterior. Se comprobó la cámara con **V** y la captura con **K** en la recta de 100 m, el garaje y el patinete junto al mar.
- Revisa `git status` y `git diff --check` antes de hacer commit. Tras cada commit en `master`, ejecuta `npm run publicar` con el árbol limpio. Comprueba el envío atómico a `origin` y la coincidencia entre `origin/web` y `dist/`. Las pruebas también imprimen envíos a repositorios temporales.
