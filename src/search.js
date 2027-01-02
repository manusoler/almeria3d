import { nochevieja } from './uvas.js'
import { districts, places } from './almeria.js'
import { districtCorners, districtEntry } from './rincones.js'
import { streetKey } from './geo.js'

const alternative = {
  'Compañía de María':'edificio colegio iglesia conventual rambla obispo orberá 35 centro',
  'Llama y planta al viento':'goleta rotonda avenida la goleta antorcha juegos mediterraneos vega aca',
  'Gasolinera Carrefour':'túnel de lavado surtidores estación de servicio autolavado imo',
  'Patinete · Avenida del Mediterráneo':'electrico patinetes scooter vmp parque carrefour carril bici',
  'Surbus · Parque Carrefour':'autobus urbano bus parada 56 L3 L11 torrecárdenas articulado',
  'Surbus · Estadio Mediterráneo':'autobus urbano bus parada 385 388 L19 L30 manuel azaña',
  'Parada de taxis · La Intermodal':'taxi estacion intermodal de tren ferrocarril autobuses',
  'Estadio de la Juventud · Emilio Campra':'campo de futbol estadio pista de atletismo avenida de madrid ciudad jardin',
  'Pabellón Antonio Rivera':'polideportivo pabellon de deportes baloncesto isla de fuerteventura ciudad jardin',
  'IES Maestro Padilla':'instituto de educacion secundaria maestro padilla avenida del mediterraneo',
  'Fuente del Rafael Florido':'rotonda avenida del mediterraneo padre mendez carrera doctoral glorieta',
  'Glorieta de Sierra Alhamilla':'rotonda puente soterramiento avenida del mediterraneo elio antonio de nebrija',
  'Glorieta de Lentisco':'rotonda cortijo grande alpujarras avenida del mediterraneo',
  'Recinto Ferial · Portada':'feria de agosto casa de las mariposas paseo arbol del paraiso acebo la goleta',
  'Noria de la Feria':'atracciones cacharros feria de agosto recinto ferial',
  'Club Natación Almería':'cn almeria piscina la goleta tenis padel',
  'McDonald’s del Estadio':'mcdonalds macdonalds mcdonald preferencia',
  'Regiones Devastadas · Plaza de San Isidro':'mercado de regiones san isidro plaza de abastos centro vecinal',
  'Pabellón Moisés Ruiz':'pabellon de deportes voleibol voley diputacion',
  'Bola Azul':'hospital consultorio especialidades cruz de caravaca',
  'Iglesia de San Isidro Labrador':'parroquia regiones devastadas',
  'Ermita de la Virgen de la Luz':'capilla regiones devastadas',
  'Los Molinos · Plaza de Fátima':'barrio los molinos ermita de san antonio de padua antigua escuela',
  'Molino de los Díaz':'molino de viento de los molinos plaza molino',
  'Campo Constantino Cortés · Los Molinos':'campo de futbol de los molinos club los molinos cf municipal',
  'Tenis de Los Molinos':'pistas de tenis de instincion complejo deportivo municipal',
  'Puerta del Ingenio':'el ingenio de montserrat portada azucarera',
  'El Diezmo · Castillo del Diezmo':'barrio el diezmo polvorin plaza del diezmo',
  'Frontón Andarax':'fronton municipal rafael florido',
  'Parque del Generalife':'generalife fuente jardines',
  'Torres Trivium I':'torre trivium 1 las torres residencial carrera de los minerales',
  'Torres Trivium II':'torre trivium 2 las torres residencial carrera de las piedras',
  'IES Bahía de Almería':'instituto instituto de educacion secundaria bahia instituo manuel azaña',
  'Calle Manuel Azaña':'avenida manuel azana',
  'Complejo Deportivo Rafael Florido':'pabellon municipal fronton andarax polideportivo supera',
  'Parque del Diezmo':'parque de carrefour fuente parque del generalife jardines',
  'IES Azcona':'instituto secundaria padre mendez',
  'Avenida Padre Méndez':'calle padre mendez colegio cepr mar de alboran ceip adela diaz',
  'Real Conservatorio Profesional de Música':'julian arcas conservatorio musica danza sala de audiciones cuarteto cuerda batuta violin viola violonchelo dirigir',
  'Plaza de Nueva Andalucía':'parque de san isidro calle santiago centro vecinal el ocho skatepark monopatin patinar churros churreria quiosco kiosco luis marin fuente esfera homenaje madres vida',
  'Pista de atletismo del Anexo':'campo anexo de los juegos mediterraneos campo de entrenamiento pista anexa estadio de la ud almeria',
  'Palacio de los Juegos Mediterráneos':'pabellon de deportes palacio de los deportes pabellon de los juegos mediterraneos belladona',
  'Glorieta de los Juegos Mediterráneos':'fuente de los juegos mediterraneos rotonda del estadio',
  'Espacio ALMA':'centro de asociaciones igualdad discapacidad',
  'Parque de las Almadrabillas':'mauthausen gusen monumento a la tolerancia puerto',
  'Cuevas del Pecho':'la chanca pescaderia casas cueva',
  'Alcazaba':'fortaleza castillo conjunto monumental',
  'Mirador del Cable Inglés':'mirador cargadero mineral el alquife bahia muelle almadrabillas',
  'Cable Inglés':'muelle cargadero de mineral el alquife almadrabillas',
  'Puerta de Purchena':'casa de las mariposas cañillo',
  'Catedral de la Encarnación':'plaza de la catedral sol de portocarrero iglesia fortaleza',
  'Playa del Zapillo':'playa de san miguel paseo maritimo carmen de burgos glorieta adolfo suarez el palmeral chiringuito merendero ipanema sevillano tio pepe voley playa arena socorrismo salvamento puesta de sol patinete',
  'Rambla de Almería':'rambla federico garcia lorca',
  'Plaza Vieja':'plaza de la constitucion ayuntamiento casas consistoriales monumento a los martires de la libertad coloraos',
  'Estación de ferrocarril':'antigua estacion trenes renfe',
  'Estadio de los Juegos Mediterráneos':'campo de futbol ud almeria uda u d almeria stadium power horse tribuna preferencia',
  'Cerro de San Cristóbal':'muralla de jairan mirador',
  'La Cañada de San Urbano':'parroquia iglesia san urbano plaza antonio de torres',
  'Plaza de Barcelona':'antigua estacion autobuses plaza barcelona mercadona guillermo langle fuente plaza juan del aguila molina',
  'Plaza de Toros':'coso taurino',
  'Fuente de los Peces':'rotonda de los peces parque nuevo calle real puerto',
  'Parque Nicolás Salmerón':'parque viejo paseo del malecon pergolas',
  'Plaza de Pavía':'plaza pavia mercado pavia barrio la chanca',
  'Parque de las Familias':'recinto ferial parque infantil fuentes avenida del mediterraneo antonio muñoz zamora',
  'Mercado Central':'plaza de abastos',
  'Auditorio Maestro Padilla':'auditorio municipal de almeria plaza alfredo kraus teatro fuente de la sirena miguel moreno',
  'Plaza de las Velas':'fuente de las velas obelisco 103 pueblos',
  'Mirador del Muro de la Vela':'jardines alcazaba campana',
  'Casa del Cine':'cortijo romero finca santa isabel',
  'Universidad de Almería':'ual campus la cañada',
  'Centro Comercial Mediterráneo':'cc alcampo hipermercado supermercado frescos cajas tienda 109 aparcamiento sotano parking gasolinera avenida del mediterraneo centro comercial',
  'Hospital Universitario Torrecárdenas':'urgencias pediatria materno infantil princesa leonor hospital general consultas externas diagnostico bahia de almeria 061 ambulancias helipuerto',
  'Centro Comercial Torrecárdenas':'cc torrecardenas centro comercial plaza de las fuentes cine yelmo primark tiendas leroy merlin mediamarkt media markt kiwoko mercadona joma',
  'Estadio Juan Rojas':'antiguo campo municipal de futbol rugby franco navarro',
  'Carrefour Almería':'hipermercado supermercado avenida del mediterraneo 244'
}
function plain(s) {
  return streetKey(s).replace(/[.‘’',/ºª·-]/g,' ').replace(/\s+/g,' ').trim()
}
const stops=new Set(['el','la','los','las','de','del','en','al'])
export function terms(text) {
  const clean=plain(text).replace(/\bu d\b/,'ud').replace(/\bc c\b/,'cc')
    .replace(/^(av|avda) /,'avenida ').replace(/^(c|cl) /,'calle ')
    .replace(/^(ctra) /,'carretera ').replace(/^(pza|pl) /,'plaza ').replace(/^p o /,'paseo ')
  const all=clean.split(' ').filter(Boolean)
  const filtered=all.filter(t=>!stops.has(t))
  return filtered.length?filtered:all
}

const landmarks=places.map(item=>({item,base:terms(item.name).join(' '),extra:plain(alternative[item.name]||'')}))
const areas=districts.filter(([name])=>!places.some(item=>item.name===name || item.name.startsWith(name+' · '))).map(([name,x,z])=>({
  item:{name,icon:'pin',p:[x,z],district:true},base:terms(name).join(' '),extra:'barrio'
}))

export function nombreExacto(item,query){
  return item.nombres?.some(nombre=>terms(nombre).join(' ')===query)
}

// El lugar cuyo nombre empieza por lo escrito, o lo contiene como palabra
// completa, es lo que se busca antes que un plan o un taxi que lo citan.
export function lugarPrincipal(item,query){
  if(item?.id==null || !query)return false
  const base=terms(item.name).join(' ')
  return base.startsWith(query) || (' '+base+' ').includes(' '+query+' ')
}

export function cornerMatches(words,city){
  const query=words.join(' ')
  const hits=[],corners=districtCorners(city)
  // Una búsqueda por artista o por año sí lleva a su placa. Mantener la
  // lista de rincones y las búsquedas de «Centro» libres de duplicados.
  if(query.length>=3 && city?.estrellas)for(const [key,view] of city.estrellas){
    const base=plain(view.star.name+' '+view.star.year)
    if(words.some(w=>w.length>1 && base.includes(w)))
      corners.push({...districtEntry('Centro',key),...view})
  }
  for(const item of corners){
    const base=terms(item.description).join(' ')
    const extra=plain([item.name,item.aliases||'',item.nombres||''].join(' '))
    const text=base+' '+extra
    if(!words.every(w=>text.includes(w)))continue
    const exacto=base===query || nombreExacto(item,query)
    const rank=exacto?0:base.startsWith(query)?1:base.includes(query)?2:words.every(w=>base.includes(w))?3:4
    hits.push({item,rank})
  }
  return hits.sort((a,b)=>a.rank-b.rank)
}

export function landmarksFor(words,city=null) {
  if(!words.length)return places.slice()
  const q=words.join(' ')
  const results=[]
  for(const entry of landmarks.concat(areas)){
    const {item,base,extra}=entry
    const view=item.district && city?.districtViews?.get(item.name)
    const aliases=view?plain(view.description+' '+(view.aliases||'')):''
    const text=base+' '+extra+' '+aliases
    if(!words.every(w=>text.includes(w)))continue
    const rank=base===q?0:base.startsWith(q)?1:base.includes(q)||aliases.startsWith(q)?2:words.every(w=>base.includes(w))?3:4
    results.push({item,rank})
  }
  // Un lugar numerado y su vista de barrio pueden compartir la misma
  // llegada. Conservar también los nombres por los que se conoce la vista.
  for(const match of cornerMatches(words,city)){
    const id=match.item.lugarId
    const principal=id!=null && results.find(r=>r.item.id===id)
    if(principal)principal.rank=Math.min(principal.rank,match.rank)
    else results.push(match)
  }
  return results.sort((a,b)=>a.rank-b.rank).map(r=>r.item)
}

export function tip(item,player=null){
  if(item.bikeId!=null)return 'F para coger la bicicleta junto al soporte'
  if(item.district && item.roomId && !item.angles)return item.description+' · Acércate a la puerta para entrar'
  if(item.district && item.description)return item.name+' · '+item.description
  if(item.dock!=null)return 'F para coger el patinete junto al soporte'
  if(item.id===79)return 'Rambla Obispo Orberá, 35 · Elige el portón para ver la fachada de cerca'
  if(item.id===70)return 'Cruza el pórtico para llegar a la pista azul'
  if(item.id===73)return 'F para subir · L3 a Torrecárdenas y L11 a la Rambla'
  if(item.id===74)return 'F para subir · L19 a la UAL y L30 hacia el centro'
  if(item.id===77 && item.wash)return 'Elige Aparecer en coche y avanza por el túnel de lavado'
  if(item.id===76)return 'Sal en patinete por el carril bici junto a Carrefour'
  if(item.id===75)return 'Pulsa F para elegir destino en taxi'
  if(item.id===71)return 'Baja los escalones hasta la pista de baloncesto'
  if(item.id===72)return 'Pasa por la verja y recorre el patio'
  if(item.id===64)return 'Acércate a la taquilla para subir a la noria'
  if(item.id===65)return 'Sigue recto hasta la puerta de la piscina'
  if(item.id===9){
    if(item.variant==='TiendaEstadio' || item.variant==='Taquillas' || player && Math.hypot(player.x-2426,player.z+48.83)<26)
      return 'Tienda y taquillas del Estadio'
    if(item.variant==='Preferencia' || item.variant==='PreferenteEste')return 'Acceso de Preferencia'
    if(item.variant==='Norte' || item.variant==='Sur')return 'Acceso al fondo '+item.variant.toLowerCase()
    return 'Cruza el túnel de Tribuna para salir al campo'
  }
  if(item.id===1 || item.id===33)return 'Vuelve al inicio del Cable Inglés para bajar'
  if(item.id===3)return nochevieja()?'Mira el reloj de la torre para tomar las uvas':'Busca el Sol de Portocarrero en el muro oriental'
  if(item.id===7)return 'Puedes recorrer los soportales de la plaza'
  return item.name
}
