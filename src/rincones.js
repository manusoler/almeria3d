import { districts, places } from './almeria.js'
import { streetKey } from './geo.js'

// Las dos cartografías tienen aceras distintas. Reutiliza un acceso conocido
// (por su número de lugar) o una pareja de vistas en el plano incluido y local.
// Cada vista contiene el rótulo, los pies del jugador, la mirada y la inclinación.
const corners={
  'Centro':[
    ['Calle Ricardos',[36.32,59.3],[24.14,67.11],-.142,[65.47,220.11]],
    ['Paseo de Almería',[26.64,47.2],[20.68,58.86],-.142]],
  'Casco histórico':7,
  'La Chanca':[
    ['Calle Ruano',[-1120.24,-69.42],[-1133.37,-64.43],-.062],
    ['Calle de la Alfarería',[-918.02,115],[-926.6,126.12],-.062]],
  'Pescadería':[
    ['Calle Reverenda María Micaela',[-1334.56,73.5],[-1334.38,59.03],-.062],
    ['Calle de la Alfarería',[-1453.28,217.42],[-1443.95,206.93],-.062]],
  'El Quemadero':[
    ['Calle Largo Caballero',[-338.3,-783.31],[-352.74,-784.24],-.062],
    ['Calle de la Estrella',[-351.3,-967.32],[-339.97,-975.62],-.142]],
  'Plaza de Toros':11,
  'Barrio Alto':[
    ['Calle Madre Mazarelo',[815.47,-614.24],[804.63,-605.31],-.062],
    ['Avenida de Santa Isabel',[725.6,-692.95],[742.13,-694.47],-.142]],
  'Los Ángeles':[
    ['Calle José Luis Sampedro',[568.85,-1658.45],[582.66,-1655.93],-.062],
    ['Calle de Granada',[180.48,-1554.03],[166.38,-1545.76],-.142]],
  'Piedras Redondas':[
    ['Calle Sierra de Lúcar',[1307.77,-2087.46],[1298.93,-2098.37],-.062],
    ['Avenida de la Constitución',[1224.55,-2084.34],[1213.85,-2096.7],-.062]],
  'Torrecárdenas':26,
  'San Luis':52,
  'Regiones Devastadas':50,
  'Nueva Andalucía':47,
  'Los Molinos':53,
  'El Diezmo':59,
  'La Goleta':78,
  'Vega de Acá':[21,['Parque del Andarax',[3112,1640],[3058,1640],.038]],
  'Cortijo Grande':12,
  'Ciudad Jardín':70,
  'El Zapillo':[
    ['Arena y paseo marítimo',[1508.944,1743.444],[1481.498,1778.808],.106],
    4],
  'Nueva Almería':15,
  'Oliveros':8,
  'Puerto de Almería':[
    ['Vista del ferri',[-325.72,795.6],[-561,935],-.037],
    ['Muelle de Poniente',[-825.14,700.54],[-561,935],-.021]],
  'Las Almadrabillas':34,
  'San Miguel':[
    ['Paseo marítimo',[946.58,1310.27],[934.83,1312.36],-.118],
    ['Calle de Melilla',[992.11,1281.63],[995.99,1294.87],-.142]],
  'La Cañada':22,
  'Universidad':19,
  'Costacabana':[
    ['Calle Río de la Plata',[6727.86,635.58],[6741.32,639.56],-.062],
    ['Carretera de la Universidad',[7153.52,1037.41],[7143.56,1049.08],-.142]],
  'Barranco Caballar':17,
  'El Puche':60,
  'Araceli':[
    ['Calle Mosto',[1012.55,-1707.92],[1015.6,-1722.06],-.062],
    ['Calle de Nuestra Señora de Araceli',[891.42,-1716.89],[888.59,-1731.09],-.142]],
  'Altamira':[
    ['Calle Doctor Giménez Canga-Argüelles',[588.86,-6.13],[575.05,-3.59],-.062],
    ['Calle Doctor Aráez Pacheco',[577.72,46.86],[585.67,35.21],-.142]],
  'La Hoya':29,
  'La Loma':25
}

const entries=districts.map(([name,x,z])=>({name,p:[x,z],icon:'pin',district:true}))
  .sort((a,b)=>a.name.localeCompare(b.name,'es'))
const byName=new Map(entries.map(item=>[streetKey(item.name),item]))
const rooms=[
  ['Cortijo Grande','Escalada','Escalar en Climbbox','Climbbox'],
  ['Cortijo Grande','CrossFit','Entrenar en O3','O3'],
  ['Cortijo Grande','Redaccion','Visitar la redacción de La Voz','PortalLaura'],
  ['Cortijo Grande','PortadaVoz','Elegir la portada de La Voz','PortalLaura'],
  ['Cortijo Grande','RadioAlmeria','Estudio de SER Almería','PortalLaura'],
  ['Cortijo Grande','PizzaMitades','Pedir una pizza por mitades','PizzaLopez'],
  ['Centro','Palco','Ver desde el palco'],
  ['Altamira','LosMillares','Primera planta · Los Millares'],
  ['Altamira','ElArgar','Segunda planta · El Argar'],
  ['Altamira','RomaAlmeria','Galería de Roma y Al-Mariyya'],
  ['Barrio Alto','SegundoVaso','Reflejos en el segundo depósito'],
  ['Centro','VestibuloRefugios','Entrar en los Refugios','Refugios'],
  ['Centro','GaleriaRefugios','Galería bajo el Paseo','Refugios'],
  ['Centro','Despensa','Despensa de los Refugios','Refugios'],
  ['Centro','Quirofano','Quirófano de los Refugios','Refugios'],
  ['Centro','PatioApolo','Entrar en el patio de butacas del Apolo','MarquesinaApolo'],
  ['Centro','TelonApolo','Abrir el telón del Apolo','MarquesinaApolo'],
  ['Centro','EscenarioApolo','Salir al escenario del Apolo','MarquesinaApolo'],
  ['Centro','AnfiteatroApolo','Subir al anfiteatro del Apolo','MarquesinaApolo'],
  ['Centro','Tablao','Tablao de la Peña El Taranto','AljibesJayran'],
  ['Centro','BarraBrutus','Los reflejos rojos de Brutus','EntradaBrutus'],
  ['Centro','SalaKaraoke','Las mesas junto al escenario','EntradaBrutus'],
  ['Centro','Karaoke','Cantar en Brutus','EntradaBrutus'],
  ['Centro','MesaBillar','Las dos lámparas de Calle 13','PuertaTrece'],
  ['Centro','Billar','Billar de Calle 13','PuertaTrece'],
  ['Regiones Devastadas','MesasMasterpool','Las ocho mesas de Masterpool','Masterpool'],
  ['Regiones Devastadas','BarraMasterpool','La barra de Masterpool','Masterpool'],
  ['Regiones Devastadas','BillarMasterpool','Billar en Masterpool 3.0','Masterpool'],
  ['Centro','BelenProvincial','El portal del Belén Provincial','ZaguanLirola'],
  ['Centro','CastilloBelen','El castillo y la fragua del belén','ZaguanLirola'],
  ['Centro','ReyesBelen','Los Reyes Magos del belén','ZaguanLirola'],
  ['Centro','Croquetas','Tres croquetas en La Mala','LaMala'],
  ['Centro','Dardos','Los dardos del Porrón','PuertaPorron'],
  ['Centro','Futbolin','Futbolín del Psychedelic','PuertaRock'],
  ['Centro','PistaPaloSanto','Bailar en la pista de Palo Santo','EntradaPaloSanto'],
  ['Centro','CabinaPaloSanto','La cabina de Palo Santo Club','EntradaPaloSanto'],
  ['Centro','BarraPuga','Barra de Casa Puga','CasaPuga'],
  ['Centro','Bravas','Las bravas del Bonillo','Bonillo'],
  ['Centro','CafeAguja','La cafetera de La Cúpula','LaCupula'],
  ['El Zapillo','KebabRachid','Pedir un kebab en El Gran Kebab Rachid','Rachid'],
  ['La Goleta','KebabVega','En la barra de El Gran Kebab Rachid 2','RachidVega'],
  ['La Loma','AulaMarbe','La clase de inglés de Marbe en Villablanca','Marbe'],
  ['Centro','CastilloMesa','El castillo de madera de Neuroeducamos','Neuroeducamos'],
  ['Casco histórico','TeMoruno','El samovar de Almedina Baraka','PortalBaraka'],
  ['Centro','MiradorCIP','Terraza del Centro de Interpretación Patrimonial','PuertaCIP'],
  ['Nueva Andalucía','Ensayo','Ver el ensayo del cuarteto'],
  ['Nueva Andalucía','Batuta','Dirigir el cuarteto'],
  ['Nueva Almería','Piano','Tocar el piano de cola'],
  ['Oliveros','Maqueta','Tren en miniatura'],
  ['Oliveros','TresVientos','Tres vientos · Sala de Espacio 2','PuertaArte'],
  ['Casco histórico','Tocar','Tocar la guitarra'],
  ['Casco histórico','CajaGuitarra','Ver la guitarra desde arriba'],
  ['Casco histórico','Taller','Subir al taller de guitarras']
]

export function districtEntry(name,variant){
  if(typeof name!=='string')return null
  const place=byName.get(streetKey(name))
  if(!place)return null
  if(variant==='Interior')return {...place,indoor:true}
  if(place.name==='Cortijo Grande' && variant==='Climbox')variant='Climbbox'
  const sala=rooms.find(([name,key])=>place.name===name && variant===key)
  if(sala)return {...place,indoor:true,insideAt:variant,...(sala[3]?{corner:sala[3]}:{})}
  // Las vistas de barrio se resuelven en su propia ficha. Un parámetro
  // de otra galería nunca debe activar una atracción ni cambiar la hora.
  if(typeof variant==='string' && variant && variant.length<=40)return {...place,corner:variant}
  return place
}

// No se asigna id. El filtro no altera los descubrimientos, recorridos
// ni acciones especiales de los lugares que comparten un acceso.
export function districtVisit(city,item){
  const stop=item.corner==='Banco'?city.restStops?.get(item.name):item.corner==='Columpio' && city.swingStops?.get(item.name)
  if(stop)return {...item,...stop}
  const extra=item.corner && (city.vistasBarrio?.get(item.name)?.get(item.corner) ||
    item.name==='Centro' && city.estrellas?.get(item.corner))
  if(extra)return {...item,...extra}
  const fixed=city.districtViews?.get(item.name)
  if(fixed && item.corner!=='Calle'){
    const option=fixed.angles?.find(t=>t.key===item.corner)
    if(option)return {...item,...option,p:option.access}
    return {...item,...fixed}
  }
  const pair=corners[item.name],local=city.map.source==='local'
  if(pair==null || !local && !city.survey)return {...item,description:'Centro del barrio'}
  const view=Array.isArray(pair)?pair[local?1:0]:pair
  if(Number.isInteger(view)){
    const ref=city.entrances?.get(view)||places[view]
    const option=ref.views?.[item.corner]
    if(option?.description)return {...item,...option,p:option.access}
    const {name,access,p,face,pitch,carAccess}=ref
    const roomId=city.rooms?.has(view)?view:undefined
    // La entrada compartida puede quedar en un jardín peatonal. En
    // ese caso conservar el camino a pie sin heredar el id del hito.
    const llegada=ref.continueOnFoot && ref.streetWalk && (!ref.roadside || ref.streetWalk.leadIn)?
      {streetWalk:ref.streetWalk,continueOnFoot:true,roadside:ref.roadside}:null
    return {...item,description:name.split(' · ').at(-1),p:access||p,access:access||p,face,pitch,carAccess,roomId,...llegada}
  }
  const [description,access,face,pitch,carAccess]=view
  return {...item,description,p:access,access,face,pitch,carAccess}
}

export function districtVisits(city){
  return entries.map(item=>districtVisit(city,item))
}

// El nombre estable del barrio va al GPS. La descripción permite elegir
// el rincón por su nombre sin reservar un número de descubrimiento.
export function districtCorners(city){
  const corners=[]
  if(city?.vistasBarrio)for(const item of entries){
    for(const [corner,view] of city.vistasBarrio.get(item.name)||[])
      corners.push({...item,corner,...view})
  }
  return corners
}

export function districtOptions(item,city){
  const options=[]
  const view=city.districtViews?.get(item.name)
  const ref=corners[item.name]
  const room=city.rooms?.get(view?view.roomId:ref)
  if(room){
    options.push({name:room.playAt==='Batuta'?'Sala de audiciones · Julián Arcas':'Visitar el interior',place:districtEntry(item.name,'Interior')})
    for(const [district,key,name,corner] of rooms)
      if(!corner && district===item.name && room.arrivals?.[key])
        options.push({name,place:districtEntry(item.name,key)})
  }
  if(view){
    for(const angle of view.angles||[])options.push({name:angle.description,place:districtEntry(item.name,angle.key)})
    const street=districtVisit(city,districtEntry(item.name,'Calle'))
    options.push({name:street.description,place:street})
  }else if(Number.isInteger(ref)){
    for(const [key,angle] of Object.entries(city.entrances?.get(ref)?.views||{}))
      if(angle.description)options.push({name:angle.description,place:districtEntry(item.name,key)})
  }
  for(const angle of city.vistasBarrio?.get(item.name)?.values()||[]){
    options.push({name:angle.description,place:districtEntry(item.name,angle.key)})
    if(angle.roomId && city.rooms?.has(angle.roomId))for(const [district,key,name,corner] of rooms)
      if(district===item.name && corner===angle.key)options.push({name,place:districtEntry(item.name,key)})
  }
  if(city.restStops?.has(item.name))
    options.push({name:'Descansar en un banco',place:districtEntry(item.name,'Banco')})
  const swing=city.swingStops?.get(item.name)
  if(swing)options.push({name:'Columpiarse en '+(swing.seat.swingPark||'el parque'),place:districtEntry(item.name,'Columpio')})
  return options
}
