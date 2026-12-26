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
