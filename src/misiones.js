import { descubrir } from './descubrir.js'
import { encargos } from './encargos.js'

// Cada encargo tiene un identificador permanente para el álbum y la agenda.
// Los pasos apuntan a los mismos accesos y acciones que «Qué hacer».
// Un paso sin plan continúa en el lugar del anterior.
const paso=(plan,tipo,texto)=>({plan,tipo,texto})
const paseo=(plan,texto)=>paso(plan,'paseo',texto)
const foto=texto=>paso(null,'foto',texto)
const elegir=(plan,texto,pregunta,opciones,respuesta,pista)=>({
  ...paso(plan,'elegir',texto),pregunta,opciones,respuesta,pista
})
const americano=paso('Americano','cafe','Tómate un americano en el Kiosco Amalia')
const apuesta=elegir(null,'Resuelve la apuesta en la barra','¿Qué año aparece sobre el grifo de porcelana?',
  ['1920','1870','1898'],1,'Mira entre las botellas. El año termina en 70.')
const cherigan=plan=>elegir(plan,'Pide una tosta con alioli','¿Cómo se llama esa tapa de pan tostado con alioli?',
  ['Chérigan','Tabernero','Ensaladilla'],0,'Empieza por «ché».')
const bravas=plan=>elegir(plan,'Pide unas patatas con un toque picante','¿Qué patatas pides para compartir?',
  ['A lo pobre','Aliñadas','Bravas'],2,'Hoy las queremos con salsa brava.')
const rey=paso('Jayran','ficha','Lee la ficha de Jayrán junto a la alberca')
const santaClara='El Zapillo-TerrazaSantaClara'

const originales=[
  {
    id:'americano',titulo:'Un americano, por favor',barrio:'Centro',min:5,hora:10.4,
    historia:'«Voy con retraso. Pídete algo en el Amalia y nos vemos en el Pingurucho».',
    pasos:[americano,paseo('PaseoTiendas','Baja por la calle de las Tiendas hasta el Pingurucho')],
    local:{historia:'«Pídete algo en el Amalia y nos vemos junto a la estatua de Purchena».',
      pasos:[americano,paso('Salmeron','ficha','Lee la ficha de Nicolás Salmerón en Purchena')]},
    imagen:'Amalia',postal:'Kiosco Amalia',
    dato:'El americano de Purchena es rosa. Lleva leche, crema de cola, limón y canela.'
  },{
    id:'puga',titulo:'La apuesta de Casa Puga',barrio:'Centro',min:3,hora:13.6,
    historia:'Hay una tapa en juego. Tu amigo dice que la taberna ya estaba aquí hace más de 150 años. ¿Le das la razón?',
    pasos:[paseo('PaseoJovellanos','Baja desde La Sirena hasta Casa Puga'),
      paso('sala-1010','entrar','Entra en la taberna y busca el año sobre la barra'),apuesta],
    local:{historia:'Te llega una foto de Casa Puga. «La abrieron veinte años después de 1850». Quedáis en la plaza de los Burros para zanjar la apuesta.',
      pasos:[paseo('PaseoBurros','Ve al quiosco de la plaza de los Burros'),
        {...apuesta,texto:'Resuelve la apuesta con la pista del mensaje',pregunta:'¿En qué año abrió Casa Puga?',pista:'Suma veinte años a 1850.'}]},
    imagen:'BarraPuga',postal:'Casa Puga',
    dato:'¡Invita tu amigo! La taberna de la calle Jovellanos lleva «Casa fundada en 1870» sobre el grifo.'
  },{
    id:'indalo',titulo:'Del tomate al Indalo',barrio:'La Rambla',min:4,hora:12.3,
    historia:'Tu prima tiene una foto con el tomate de las Velas. Le falta otra con el Indalo junto al agua.',
    pasos:[paseo('PaseoVelas','Baja junto a las cascadas hasta el Indalo'),foto('Haz una foto junto al Indalo de los pueblos')],
    imagen:'IndaloPueblos',postal:'Indalo de los pueblos',
    dato:'En las letras de la plaza de las Velas, un tomate ocupa el lugar del corazón.'
  },{
    id:'feria',titulo:'Nos vamos de Feria',barrio:'La Goleta',min:7,hora:21.7,inicio:'Feria',
    historia:'Hay dos cosas que no se perdonan esta noche. Los churros de la entrada y una vuelta en la noria.',
    pasos:[paso('ChurrosFeria','cafe','Siéntate a tomar churros en la Feria'),
      paseo('PaseoFeria','Vuelve a la portada y sigue las luces hasta la taquilla'),
      paso('noria','noria','Sube a la noria y mira la ciudad desde arriba')],
    imagen:'Noria',postal:'La noria de la Feria',
    dato:'Desde lo alto de la noria se ve el Estadio de los Juegos Mediterráneos al otro lado de las luces.'
  },{
    id:'zapillo',titulo:'Una vuelta por el Zapillo',barrio:'El Zapillo',min:4,hora:12.1,
    historia:'«Estamos al final de la pasarela, debajo del toldo. ¡Trae la toalla!»',
    pasos:[paseo('PaseoZapillo','Pasea desde las Tres Torres hasta El Palmeral'),
      paso(null,'orilla','Baja a la orilla por la arena y mójate los pies')],
    imagen:'BanoPalmeral',postal:'El Palmeral',
    dato:'La pasarela de baño accesible de El Palmeral llega hasta la sombra. Allí están las sillas anfibias.'
  },{
    id:'cerro',titulo:'La mejor puesta de sol',barrio:'La Hoya',min:4,hora:19.2,
    historia:'Hoy el puerto se ve de cine. Sube al cerro y guarda la última luz del día.',
    pasos:[paseo('PaseoCerro','Sube al mirador de San Cristóbal'),foto('Fotografía la ciudad al atardecer')],
    imagen:'MiradorCerro',postal:'Cerro de San Cristóbal',
    dato:'La muralla de Jayrán enlaza el cerro de San Cristóbal con la Alcazaba.'
  },{
    id:'pavia',titulo:'Una mañana en Pavía',barrio:'La Chanca',min:3,hora:9.3,
    historia:'Tu vecina ya ha hecho la compra. Te guarda una silla junto a los puestos. ¡Que se enfrían los churros!',
    pasos:[paseo('PaseoPavia','Cruza el mercado bajo las velas'),paso('La Chanca-DesayunoPavia','cafe','Desayuna churros en la plaza')],
    imagen:'DesayunoPavia',postal:'Plaza de Pavía',
    dato:'Las velas del mercado dejan pasar la luz entre los puestos. La terraza de los churros queda en una esquina de la plaza.'
  },{
    id:'migas',titulo:'Han caído cuatro gotas',barrio:'Centro',min:3,hora:14,
    historia:'El grupo de la familia ya está preguntando dónde se come hoy. En cuanto llueve en Almería, se sabe lo que toca.',
    pasos:[paseo('PaseoBurros','Ve al quiosco de la plaza de los Burros'),
      elegir(null,'Elige el plato del día','¿Qué pedimos cuando caen cuatro gotas?',
        ['Gazpacho','Migas','Ensalada de verano'],1,'De harina, con ajos y unos buenos tropezones.')],
    imagen:'CafeColon',postal:'Plaza de los Burros',
    dato:'Pocas palabras hacen falta para organizar una comida en Almería. Basta con que alguien diga «está lloviendo».'
  },{
    id:'gol',titulo:'¡Vamos, Almería!',barrio:'La Goleta',min:3,hora:17,inicio:'Cesped',
    historia:'La grada te pide un gol. El primer tiro es a puerta vacía. Si hoy no entra, cuenta con terminar la tanda.',
    pasos:[paso('Penaltis','penaltis','Ve al punto de penalti y empieza la tanda'),
      paso(null,'gol','Marca un gol o tira los cinco penaltis')],
    imagen:'9',postal:'Juegos Mediterráneos',
    dato:'En cuanto marcas un gol, una ola rojiblanca recorre las vallas del campo.'
  },{
    id:'jayran',titulo:'El rey de la Hoya',barrio:'La Hoya',min:5,hora:17.2,
    historia:'Entre la muralla y el agua hay un rey que tiene algo que contarte. Busca su retrato verde y dorado.',
    pasos:[paseo('PaseoHoya','Sube por los jardines hasta la alberca alta'),rey],
    local:{inicio:'Partidor',pasos:[paso('Jayran','llegar','Ve desde el partidor hasta la alberca alta'),rey]},
    imagen:'AlbercaAlta',postal:'Jardines de la Hoya',
    dato:'La muralla que pasa sobre los jardines se levantó en tiempos de Jayrán, en el siglo XI.'
  },{
    id:'cine',titulo:'Almería de cine',barrio:'La Loma',min:3,hora:16.5,
    historia:'Tú llevas el proyector en la sesión de esta tarde. El público quiere ver otra postal de Almería.',
    pasos:[paseo('PaseoRomero','Atraviesa las pérgolas hasta la Casa del Cine'),
      paso('Postales','proyector','Entra y pasa una postal en el proyector')],
    imagen:'PortadaCine',postal:'Cortijo Romero',
    dato:'En la sala del proyector puedes recorrer ocho paisajes de la propia partida sin salir del cortijo.'
  },{
    id:'tapas',titulo:'De tapas por el centro',barrio:'Centro',min:5,hora:13.3,inicio:'SanPedro',
    historia:'«Primero una tosta con alioli y luego algo picante». Tú eliges las tapas en las dos paradas.',
    pasos:[cherigan('CafeFlores'),bravas('sala-1010')],
    local:{inicio:null,pasos:[cherigan('Americano'),bravas('Centro-ChurrosColon')]},
    imagen:'CafeFlores',postal:'Plaza de las Flores',
    dato:'El chérigan se prepara sobre una rebanada de pan tostado. ¿Qué le pondrías encima del alioli?'
  },{
    id:'sombrilla',titulo:'Guárdame un sitio',barrio:'El Zapillo',min:3,hora:12.8,inicio:'Palmera',
    historia:'Tú llevas la sombrilla y los demás se encargan de la nevera. Quedáis frente a las Tres Torres.',
    pasos:[elegir(santaClara,'Compra una sombrilla junto a la terraza','¿De qué color te llevas la sombrilla?',
      ['Coral','Turquesa','Amarilla'],null),paso('PaseoZapillo','plantar','Planta tu sombrilla frente a las Tres Torres')],
    imagen:'TresTorres',postal:'Las Tres Torres',
    dato:'Las pasarelas de madera conectan la arena con el paseo marítimo de Carmen de Burgos.'
  },{
    id:'aparcar',titulo:'La misión imposible',barrio:'El Zapillo',min:5,hora:12,inicio:'PioX',
    historia:'Agosto. Mediodía. El Zapillo. Te han chivado que hay un hueco cerca de la playa. ¡Y luego toca café!',
    pasos:[paso(santaClara,'aparcar','Llega en coche y baja en la zona marcada'),
      paso(santaClara,'cafe','Tómate un café junto al mar en Santa Clara')],
    imagen:'TerrazaSantaClara',postal:'Paseo de Carmen de Burgos',
    dato:'Ese paseo junto a la playa lleva el nombre de la periodista y escritora almeriense que firmaba como Colombine.'
  },{
    id:'guitarra',titulo:'Seis cuerdas',barrio:'Casco histórico',min:4,hora:11.2,
    historia:'A unos pasos de la Catedral hay una guitarra esperando a que alguien la haga sonar. Con una cuerda basta.',
    pasos:[paseo('PaseoGuitarra','Rodea la Catedral hasta el Museo de la Guitarra'),
      paso('Tocar','guitarra','Entra y toca una cuerda de la guitarra')],
    imagen:'CajaGuitarra',postal:'Museo de la Guitarra',
    dato:'También puedes subir a la galería del museo para asomarte al interior de la caja de la guitarra.'
  },
  {
    id:'cable',titulo:'Sobre el mar',barrio:'Las Almadrabillas',min:6,hora:18.8,
    historia:'La familia quiere ver el puerto desde el final de las vías. Esta vez vas a ser tú quien haga la foto.',
    pasos:[paseo('lugar-1','Recorre la pasarela del Cable Inglés'),foto('Haz una foto desde el mirador del cargadero')],
    imagen:'Bahia',postal:'Cable Inglés',
    dato:'Las vías del antiguo cargadero se adentran en el mar. Desde el extremo se ven los ferris de la bahía.'
  },{
    id:'apolo',titulo:'¡Arriba el telón!',barrio:'Centro',min:5,hora:18.3,
    historia:'Todo listo en el Apolo salvo una cosa. Tienes que llegar desde San Sebastián y descubrir el decorado.',
    pasos:[paseo('PaseoApolo','Sigue por Orberá hasta la marquesina del Apolo'),
      paso('sala-1011','telon','Entra y abre el telón desde el pasillo central')],
    imagen:'EscenarioApolo',postal:'Teatro Apolo',
    dato:'En el escenario del juego, los bastidores de madera recrean las casas de La Chanca al atardecer.'
  },{
    id:'fruta',titulo:'¿Me pones dos piezas?',barrio:'El Quemadero',min:3,hora:10,inicio:'AveMaria',
    historia:'Hoy echas una mano en el mercado. Te han pedido 210 gramos. Prueba con una pera y una mandarina.',
    pasos:[paso('Balanza','balanza','Acércate a la balanza del mercado'),paso(null,'pedido','Pesa y entrega el primer pedido')],
    imagen:'Balanza',postal:'Mercado de El Quemadero',
    dato:'En la balanza de este puesto la pera pesa 130 gramos y la mandarina 80. ¡Ni un gramo de más!'
  },{
    id:'faro',titulo:'El faro de poniente',barrio:'Barranco Caballar',min:4,hora:18.1,
    historia:'Un amigo quiere dibujar la silueta del faro de San Telmo. Te pide una foto desde la reja del fortín.',
    pasos:[paseo('PaseoSanTelmo','Sube los escalones hasta la reja de San Telmo'),foto('Haz la foto del faro desde fuera')],
    imagen:'SanTelmo',postal:'Faro de San Telmo',
    dato:'Al bajar, un ramal de la escalera lleva a un mirador con prismáticos frente a la bahía.'
  },{
    id:'faluca',titulo:'A vela por la bahía',barrio:'El Palmeral',min:4,hora:16.5,
    historia:'Hay hueco a bordo de la faluca Almariya. Lleva el timón o activa el piloto para pasar entre las boyas.',
    pasos:[paso('El Zapillo-Travesia','embarcar','Embarca en la faluca en El Palmeral'),
      paso(null,'navegar','Llega al Auditorio a vela. Puedes usar el piloto')],
    imagen:'BahiaPadilla',postal:'Faluca Almariya',
    dato:'Ocho parejas de boyas marcan la travesía del juego entre El Palmeral y el Auditorio Maestro Padilla.'
  },{
    id:'celia',titulo:'Hoy hay clase en la calle',barrio:'Oliveros',min:4,hora:9.1,
    historia:'Una poeta te espera a la derecha de la escalinata de su instituto. La clase empieza en la Compañía de María.',
    pasos:[paseo('PaseoJavierSanz','Baja por Javier Sanz hasta el instituto'),paso('CeliaVinas','ficha','Lee el retrato de Celia Viñas')],
    imagen:'PuertaCelia',postal:'Instituto Celia Viñas',
    dato:'Celia Viñas fue profesora y poeta. En sus clases de Almería también había sitio para el teatro.'
  },{
    id:'tren',titulo:'El tren más pequeño',barrio:'Oliveros',min:3,hora:11.5,inicio:'PatioIntermodal',
    historia:'Te toca llevar la estación. Entra en el vestíbulo histórico y dale una parada al tren de la maqueta.',
    pasos:[paso('Maqueta','entrar','Entra en la estación y busca la maqueta'),
      paso(null,'parar','Acciona la palanca para parar el tren'),paso(null,'arrancar','Dale salida de nuevo')],
    imagen:'Maqueta',postal:'Estación de ferrocarril',
    dato:'Los relojes de las dos vidrieras de la estación marcan la misma hora que el reloj de la partida.'
  },{
    id:'andarax',titulo:'Un banco a la sombra',barrio:'Vega de Acá',min:4,hora:17,
    historia:'Después de cruzar el puente de madera apetece un descanso. Busca el banco a la sombra del templete.',
    pasos:[paseo('PaseoAndarax','Bordea el lago hasta el templete de música'),
      paso('Vega de Acá-BancoTemplete','banco','Siéntate junto al templete del Andarax')],
    imagen:'TempleteAndarax',postal:'Parque del Andarax',
    dato:'Desde el puente de madera puedes ver la isla de los patos y los surtidores del lago.'
  },{
    id:'refugios',titulo:'Bajo el Paseo',barrio:'Centro',min:4,hora:10.1,
    historia:'Guillermo Langle tiene una pista para ti. Empieza por su retrato y busca la despensa bajo la ciudad.',
    pasos:[paso('Langle','ficha','Lee la ficha de Langle junto a los Refugios'),
      paso('sala-1006','entrar','Entra en los Refugios'),paso(null,'despensa','Baja por la pasarela y sigue hasta la despensa')],
    imagen:'RefugiosDespensa',postal:'Refugios de Almería',
    dato:'El arquitecto municipal Guillermo Langle proyectó con dos ingenieros los refugios que recorren el subsuelo del centro.'
  },{
    id:'canela',titulo:'Canela sale a correr',barrio:'Cortijo Grande',min:3,hora:17.3,inicio:'Coscoja',
    historia:'Canela ya se sabe el circuito de la plaza de Bizet. Corre con ella hasta la meta. Los fallos no importan.',
    pasos:[paso('Agility-Canela','circuito','Empieza el circuito con Canela'),paso(null,'meta','Llega a la meta con Canela')],
    imagen:'AroBizet',postal:'Plaza de Bizet',
    dato:'Canela entrena en Bizet. En el parque Gloria Fuertes te espera Nube y en el del Andarax, Trufa.'
  },{
    id:'estrellas',titulo:'Una estrella a tus pies',barrio:'Centro',min:3,hora:17.5,
    historia:'Quedáis en la puerta del Cervantes. Antes de entrar, elige una de las estrellas del suelo y descubre su historia.',
    pasos:[paso('PaseoFama','estrella','Lee cualquier estrella del Paseo de la Fama'),
      paso('sala-1003','entrar','Entra en el Teatro Cervantes')],
    imagen:'Cervantes',postal:'Teatro Cervantes',
    dato:'En el centro de cada estrella hay un Sol. Puedes ampliar cada placa para leer el nombre y el año.'
  },{
    id:'familias',titulo:'Otra Alcazaba',barrio:'Cortijo Grande',min:5,hora:16.8,
    historia:'Dicen que hay una Alcazaba de la que se baja en tobogán. Tendrás que traer una foto para que te crean.',
    pasos:[paseo('PaseoFamilias','Sube a la Alcazaba del Parque de las Familias'),foto('Guarda una foto desde lo alto de los juegos')],
    imagen:'AlcazabaFamilias',postal:'Parque de las Familias',
    dato:'El parque tiene su propia Alcazaba en miniatura. Una red roja da acceso al mirador de los toboganes.'
  },{
    id:'muelle',titulo:'Desde el muelle',barrio:'Puerto de Almería',min:6,hora:15.5,
    historia:'El barco se ve diminuto desde la rosa de los vientos. Baja al puerto y acércalo con los prismáticos.',
    pasos:[paseo('PaseoLevante','Sigue las palmeras hasta la Autoridad Portuaria'),
      paso('Puerto de Almería-visor','prismaticos','Sube a la grúa de Ribera I y usa los prismáticos')],
    local:{inicio:'Escalera',historia:'Desde el muelle apenas se distingue el barco. Sube a la grúa amarilla para verlo mejor.',
      pasos:[paso('Puerto de Almería-visor','llegar','Sube la escalera de la grúa hasta los prismáticos'),
        paso(null,'prismaticos','Mira por los prismáticos de Ribera I')]},
    imagen:'Ribera',postal:'Muelle de Levante',
    dato:'En el muelle puedes subir por la escalera de la grúa amarilla y rodear su cabina de madera.'
  },{
    id:'concierto',titulo:'En primera fila',barrio:'La Goleta',min:5,hora:21.1,
    historia:'Has venido por las luces de la noria y el concierto está a punto de empezar. Te han guardado un sitio en la valla.',
    pasos:[paseo('PaseoConciertos','Camina desde la noria hasta el recinto de conciertos'),
      paso('Cantante','ficha','Acércate al micrófono y abre la ficha del cantante')],
    imagen:'Feria',postal:'Recinto ferial',
    dato:'En el juego, si fallas los cinco penaltis antes de venir al concierto, puedes contestar al saludo.'
  },{
    id:'salazones',titulo:'El secreto de la Puerta',barrio:'Casco histórico',min:5,hora:11.3,
    historia:'En el camino del MUREC hacia el puerto hay una puerta que esconde unas balsas. Averigua para qué servían.',
    pasos:[paseo('PaseoHospital','Ve del patio del MUREC a la Puerta de Almería'),
      paseo('PaseoSalazones','Entra por el portón y busca las balsas'),
      elegir(null,'Recuerda el uso de las balsas','¿Qué se conservaba aquí con sal?',
        ['Pescado','Uvas','Almendras'],0,'Piensa en lo que llegaba del mar.')],
    imagen:'Salazones',postal:'Puerta de Almería',
    dato:'En el enclave de la Puerta de Almería puedes ver las balsas de salazón y un tramo de la antigua muralla.'
  }
]

export const misiones=[...originales,...descubrir,...encargos]
export const turnos=originales.flatMap((m,i)=>[m,descubrir[i]].filter(Boolean)).concat(descubrir.slice(originales.length))
// El turno cambia sin mover las sesenta primeras fotos del álbum.
for(const [i,m] of encargos.entries())turnos.splice(4+i*11,0,m)
export const distintivos=[
  [7,'Almeriense de adopción'],[15,'De aquí de toda la vida'],
  [30,'Más de Almería que el Indalo'],[50,'Pita de oro']
]
export const columnas=5
export const laminas=['recuerdos','descubrir','encargos']
export const porLamina=30
