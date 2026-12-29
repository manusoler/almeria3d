// Las postales se añaden al final del álbum. Sus planes siguen sirviendo
// para jugar libremente, sin encargo ni condiciones de entrega.
export const encargos=[
  {
    id:'reparto',titulo:'La mitad de cada cual',barrio:'Cortijo Grande',min:4,hora:15.15,directa:true,
    historia:'«Una para compartir. Dani quiere las rodajas rojas y a mí ponme solo verdura». Te esperan en La Marquesina, junto al Parque de las Familias.',
    pasos:[
      {plan:'PizzaMitades',tipo:'mitades',texto:'Prepara las dos mitades de la nota y recoge la caja'},
      {plan:'Cortijo Grande-MarquesinaFamilias',tipo:'elegir',recogida:'PizzaLopez',texto:'Sal con el pedido y llévalo a La Marquesina',
        pregunta:'Antes de abrir la caja, ¿qué mitad le das a Dani?',
        opciones:['La de huerta','La de pepperoni','Las dos'],respuesta:1,pista:'Dani pidió la de las rodajas rojas.'}
    ],
    imagen:'PizzaMitades',postal:'Pizza López',
    dato:'En el número 82 de Argentinita se pueden encargar dos sabores. Para este reparto has cruzado hasta la terraza del parque.'
  },{
    id:'arroz',titulo:'¡Que salen los novios!',barrio:'Regiones Devastadas',min:4,hora:14.42,directa:true,
    historia:'Faltan dos fotos en el álbum de la boda. La primera, de la torre de San Isidro. Para la segunda, espera a que el arroz vuele sobre los novios.',
    pasos:[
      {plan:'TorreBurlo',tipo:'foto',toma:'torre',texto:'Fotografía la torre desde la plaza del Padre Burló'},
      {plan:'BodaBurlo',tipo:'foto',toma:'arroz',texto:'Encuadra a los dos novios y dispara cuando lancen el arroz'}
    ],
    imagen:'BodaBurlo',postal:'Boda en Regiones',
    dato:'El campanario se levanta en la esquina. Desde allí se ve la plaza del Padre Burló y, a unos pasos, la puerta de la boda.'
  },{
    id:'monitor',titulo:'El despiste del monitor',barrio:'Regiones Devastadas',min:3,hora:15.25,directa:true,
    historia:'En el parte de prácticas están mal apuntados los tres dibujos de la pista. Da una vuelta en el cochecillo y corrige el orden al llegar a cuadros.',
    pasos:[
      {plan:'KartTrafico',tipo:'dibujos',texto:'Completa la vuelta con la guía y fíjate en las tres figuras'},
      {plan:null,tipo:'elegir',parte:true,texto:'Corrige el parte junto a la línea de meta',
        pregunta:'¿En qué orden has pasado por las figuras?',
        opciones:['Estrella, rombo y círculo','Rombo, círculo y estrella','Rombo, estrella y círculo'],
        respuesta:2,pista:'La última no tiene esquinas. La primera tiene cuatro.'}
    ],
    imagen:'KartTrafico',postal:'Una vuelta de reconocimiento',
    dato:'Las tres marcas de colores se leen en el sentido de la vuelta. Los dos stop siguen en los cruces de la pista.'
  },{
    id:'hospital',titulo:'Aparca en Torrecárdenas',barrio:'Torrecárdenas',min:4,hora:11.2,directa:true,
    historia:'Día de consultas y ni un sitio a la vista. Dicen que acaba de irse un coche. Quizá dos. Fíjate en las letras de cada fila.',
    pasos:[
      {plan:'ParkingHospital',tipo:'explanada',texto:'Entra con tu coche al aparcamiento del hospital'},
      {plan:null,tipo:'encajar',texto:'Busca un hueco, aparca dentro de las rayas y frena'}
    ],
    imagen:'ParkingHospital',postal:'¡Aquí cabe!',
    dato:'Las letras te ayudan a encontrar tu coche a la vuelta. Al cargar otro mapa se sortean de nuevo los huecos.'
  },{
    id:'granada',titulo:'La bajada sin un roce',barrio:'Los Ángeles',min:7,hora:16.08,directa:true,
    historia:'Desde la entrada norte hasta la plaza de San Sebastián. Pasarás por Los Ángeles y por la calle Granada. Ojo a los coches en doble fila. No hay reloj.',
    pasos:[
      {plan:'BajadaGranada',tipo:'cabecera',texto:'Colócate en la entrada norte mirando hacia la ciudad'},
      {plan:null,tipo:'descenso',texto:'Baja hasta San Sebastián sin chocar ni salirte del recorrido'}
    ],
    imagen:'BajadaGranada',postal:'La carretera de Granada',
    dato:'En el tramo urbano la carretera da paso a la calle Granada. En el juego los coches en doble fila siguen ahí cuando vuelves a pasar por libre.'
  }
]
