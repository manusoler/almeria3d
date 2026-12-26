# De la Almedina al Muro de la Vela

## Paseo por el primer recinto

En el mapa incluido, la subida a pie empieza junto a la parada 409. Pasa por el arco de medio punto de la Torre de la Guardia y gira dos veces antes de la Puerta de la Justicia. En el primer recinto se puede elegir entre el camino de los frutales, la escalera de las fuentes y el paseo de levante que bordea el Saliente. Desde arriba se distingue el puerto al mirar por encima de la acequia.

Con `npm start`, abre [la subida a la Alcazaba](http://127.0.0.1:4173/?real&offline&lugar=0). En **Rincones de barrio → Casco histórico** también se puede elegir el punto de partida.

| Vista | Qué buscar |
|---|---|
| [Justicia](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Justicia) | El arco de herradura, las hojas abiertas y el segundo arco del zaguán. |
| [Espejos](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Espejos) | El ventanal de la torre y los setos a lo largo de la acequia. |
| [Saliente](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Saliente) | Las dos puertas de la oficina, los parterres y el camino de ronda sobre la ciudad. |
| [Aljibe](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Aljibe) | El pozo cubierto, las pilas y las tres bóvedas del conjunto hidráulico. |
| [Culebra](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Culebra) | El vaso octogonal y la escalera de Prieto Moreno, con agua entre las dos hileras de peldaños. |
| [Estrella](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Estrella) | La fuente de ocho puntas y la vista de la bahía. |
| [Vela](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Vela) | El saliente de la espadaña y los pasos de las torres que comunican con el segundo recinto. |

En el [plano aproximado](http://127.0.0.1:4173/?local&offline&lugar=0) hay menos espacio entre las murallas. Se mantienen los dos portones, la calle peatonal con su único giro, el paso central hacia el castillo y las vistas Justicia, Aljibe, Culebra y Estrella. En ambos planos se puede añadir `&cpu` o `&webgl` para comprobar cada motor de dibujo.

## Criterios de modelado

- La [guía del Conjunto Monumental](https://www.museosdeandalucia.es/documents/1971650/0/Gu%C3%ADa%2Boficial%2Bde%2Bla%2BAlcazaba%2Bde%2BAlmer%C3%ADa/cf101b41-119b-4653-8dcd-6b4b97e7470c#page=145) y el [plano de visita](https://www.museosdeandalucia.es/image/journal/article?img_id=223669743&t=1675253381581) orientan el recorrido, la posición relativa de las fuentes y los accesos por las torres Sur y Norte de la Vela. El GPS a los recintos altos utiliza el recodo sur.
- Las fichas de [Espacios singulares](https://www.museosdeandalucia.es/web/conjuntomonumentallaalcazabaalmeria/espacios-singulares) sirven de referencia para las proporciones, los arcos, el aparejo de los muros y los restos del aljibe. Las [vistas de la entrada](https://www.romeartlover.it/Almeria.html) ayudan a distinguir las dos puertas.
- La planta y los caminos se han contrastado con la ortofoto PNOA de máxima actualidad © [Instituto Geográfico Nacional](https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&REQUEST=GetCapabilities) y con las huellas de © [colaboradores de OpenStreetMap](https://www.openstreetmap.org/copyright) incluidas en el juego. La oficina del Saliente utiliza el contorno de la parcela. Las fuentes y la escalera están orientadas hacia la muralla norte.

El relieve de la ladera, las alturas, los huecos de paso, los detalles de las fachadas y la vegetación son aproximaciones para el juego. Los peldaños y los apoyos del personaje se calculan con las mismas secciones. El recodo, los accesos de las torres y los rellanos están adaptados al espacio de giro de la cámara. Las referencias gráficas se consultan durante el modelado. El juego funciona sin descargarlas.

## Calles de la Almedina

En el plano real, **Rincones de barrio → Casco histórico** permite empezar también a los pies de la fortaleza.

| Vista | Recorrido |
|---|---|
| [Jazmines](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Jazmines) | Sube por Descanso, entre las casas de colores, y pasa bajo el emparrado hasta Espejo. |
| [Descanso](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Descanso) | Al coronar la primera escalera, gira a la izquierda hacia las sillas libres del Mirador. El tramo entre jardineras sale a la calle Joaquín Santiesteban. |
| [Baraka](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Baraka) | Desde la acera de la Alcazaba se ven las banderolas de la tetería, el balcón de forja y el remate de la azotea. |
| [Clarin](http://127.0.0.1:4173/?real&offline&barrio=Casco%20hist%C3%B3rico&vista=Clarin) | Cuatro tramos con descansillos enlazan las casas de Clarín con Cruces Bajas. |

El buscador también encuentra **Mirador de La Alcazaba**, **Almedina Baraka**, **Tetería Almedina** en Paz, 2 y los portales numerados de Molino Cepero. Las tres fachadas comerciales se visitan desde la calle. Las dos sillas de la mesa libre usan la interacción habitual de las terrazas.

Para las casas de puerta y ventana se ha consultado la [ruta monumental del Ayuntamiento](https://www.turismodealmeria.org/wp-content/uploads/2025/02/Ruta-monumental-alcazaba-catedral.pdf#page=7). La [descripción de la calle Descanso y su mirador](https://www.diariodealmeria.es/opinion/articulos/pie-alcazaba_0_2005379210.html), la [historia de la plaza](https://www.lavozdealmeria.com/almeria/191070/problema-plazas-rebeldes.html), la [ruta de la Almedina de Guía Repsol](https://www.guiarepsol.com/es/viajar/vamos-de-excursion/ruta-por-el-barrio-almeriense-de-la-almedina/) y la [ficha de Baraka](https://www.turismodealmeria.org/restauracion/teteria-almedina-baraka/) orientan el mobiliario y las fachadas. Las plantas y los accesos proceden de la cartografía incluida. Los tonos de cada finca, los huecos sin número, los desniveles y el reparto de peldaños y jardineras son interpretaciones.
