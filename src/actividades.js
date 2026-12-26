import { places } from './almeria.js'
import { galleryEntry,otherViews } from './arrivals.js'
import { courtPoint } from './baloncesto.js'
import { nearestBike,takeBike } from './bicicleta.js'
import { racePose } from './cronometro.js'
import { distance,heading,offset } from './math.js'
import { connectStreet, faceWalk } from './paseos.js'
import { parkingPoints } from './patinetes.js'
import { boardingPlaces } from './platforms.js'
import { observe } from './prismaticos.js'
import { districtEntry,districtVisit } from './rincones.js'
import { terms } from './search.js'

export const categories={
  all:'Todos los planes',near:'Por cercanía',music:'Música y teatro',games:'Juegos y deporte',people:'Gente de Almería',
  cafe:'Café y descanso',sea:'Mar y playa',culture:'Cultura y miradores',walk:'Paseos con GPS',
  ride:'Bici y patinete',travel:'Coche y transporte'
}

const highlights=['noria','Penaltis','Piano','Ensayo','Churros','Escalada','CrossFit','Americano','Cantante','Batuta','bici','Monopatin','Tocar','El Zapillo-Travesia',
  'Agility-Canela','Maqueta','Metalofono','Palco','patinete','Rayuela','PaseoAlmeria']
const featured=key=>highlights.includes(key)?highlights.indexOf(key):highlights.length
const link=(id,vista)=>galleryEntry(new URLSearchParams({lugar:id,vista}))

// Los interiores pueden tener varias actividades a unos metros de distancia.
// El GPS llega hasta la puerta y la visita directa utiliza la posición que
// ya conoce la sala. Cualquier nueva llegada aparece también sin texto extra.
const rooms={
  3:['Recorrer la Catedral','Entra en la nave y rodea la girola.','church'],
  8:['Cruzar el vestíbulo histórico','Sigue el pasillo de la estación hasta el andén.','train'],
  15:['Visitar el patio de butacas','Pasea por el Auditorio y sube al escenario.','music'],
  23:['Subir por la cinta mecánica','Cruza la galería y toma la cinta de la izquierda.','store'],
  30:['Entrar en el hipermercado','Recorre los pasillos y las cajas de Carrefour.','store'],
  49:['Visitar la sala de audiciones','Busca el atril o una butaca junto al cuarteto.','music'],
  1001:['Explorar el Museo de Almería','Rodea la columna estratigráfica y recorre las salas.','door'],
  1002:['Visitar los depósitos de agua','Recorre las galerías bajo las bóvedas de Santa Isabel.','door'],
  1003:['Recorrer el Teatro Cervantes','Entra en el patio de butacas y busca la escalera lateral.','music'],
  1004:['Poner en marcha el molino','Acércate al volante rojo para abrir o cerrar el paso del agua.','valve'],
  1005:['Explorar el Museo de la Guitarra','Busca la guitarra de la planta baja y la escalera del taller.','guitar'],
  1006:['Bajar a los Refugios','Cruza la pasarela del pabellón y baja a la galería del Paseo.','door'],
  1007:['Visitar el rocódromo','Busca las cuatro vías de colores junto a las colchonetas.','door'],
  1008:['Visitar el box de O3','Entra en la sala y mira al grupo entrenar.','door'],
  Escalada:['Escalar en Climbbox','Sigue las flechas de la vía verde. Hay tres vías más y una zona de cuerda al fondo.','exercise'],
  CrossFit:['Hacer CrossFit en O3','Empieza con sentadillas. Prueba también el press, el salto al cajón y las dominadas.','exercise'],
  GaleriaRefugios:['Recorrer la galería de los Refugios','Sigue las luces hasta las escaleras de General Tamayo.','door'],
  Despensa:['Visitar la despensa de los Refugios','Entra en la cámara lateral y mira los víveres en los estantes.','door'],
  Quirofano:['Visitar el quirófano de los Refugios','Busca el instrumental entre las paredes de azulejos azules.','door'],
  Palco:['Ver la función desde el palco','La función se repite. Mira el escenario desde la galería superior.','music'],
  Maqueta:['Manejar el tren en miniatura','Acciona la palanca para parar y arrancar la locomotora.','train'],
  Piano:['Tocar el piano de cola','Toca libremente o aprende «Brisa de levante» en el escenario.','piano'],
  Ensayo:['Ver el ensayo del cuarteto','Toma asiento y escucha «Palmeras de San Isidro». Puedes pausar y cambiar de vista.','music'],
  Batuta:['Dirigir el cuarteto','Marca el pulso con la batuta y ajusta el tempo de los músicos.','music'],
  Tocar:['Tocar la guitarra','Cambia de acorde y pulsa o rasguea las seis cuerdas.','guitar'],
  Taller:['Subir al taller de guitarras','Explora las herramientas y los instrumentos del taller.','guitar'],
  Cines:['Visitar las taquillas del cine','Acércate a la cartelera de Kinépolis.','store'],
  Tiendas:['Pasear por las tiendas','Recorre los escaparates de la galería.','store'],
  PlantaAlta:['Explorar la planta de restauración','Mira la galería desde arriba y baja por la cinta.','store']
}

function indoors(city,add){
  for(const [id,room] of city.rooms||[]){
    const district=Array.from(city.districtViews||[]).find(([,v])=>v.roomId===id)?.[0]
    const access=room.doors[0].slice(0,2)
    const site=places[id]||district && districtEntry(district)||{roomId:id,name:room.name,p:access,carAccess:room.carAccess}
    const door={access,carAccess:room.carAccess||city.entrances?.get(id)?.carAccess,streetWalk:room.streetWalk}
    for(const key of [null,...Object.keys(room.arrivals||{})]){
      const [name,hint,icon]=rooms[key||id]||[key||room.title,'Visita el interior de '+room.name+'.','door']
      const music=['piano','guitar','music'].includes(icon)
      const place={...site,roomId:id,indoor:true,insideAt:key}
      add(key||'sala-'+id,room.juego?'games':music?'music':'culture',name,room.name,icon,hint,place,
        {door,aliases:[district,room.title,room.label,room.aliases,key,id===49?'violín viola violonchelo':''].join(' ')})
    }
  }
}

function neighbourhoods(city,add){
  if(city.bahiaGate){
    const {p,toward}=city.bahiaGate
    const access=offset(p,0,-2.5,heading(p,toward))
    add('saludo','culture','Escuchar el saludo de bienvenida','IES Bahía de Almería','door',
      'Acércate al arco de entrada para escuchar al autor del juego.',{p:access,face:p},{aliases:'saludar saludo entrada instituto'})
  }
  for(const [court,key,where] of [[city.adela,'canastas','CEIP Adela Díaz'],[city.pickup,'partido','Antiguo recinto ferial']]){
    if(!court)continue
    const match=court===city.pickup
    const p=courtPoint(court,4.18,match?9:7),start={p,face:courtPoint(court,3.68,0)}
    if(court.approach){
      start.access=p
      start.carAccess=court.carAccess
      start.description=where
      connectStreet(city,start,...court.approach)
    }
    add(key,'games',match?'Ver el partido de baloncesto':'Ver el entrenamiento de baloncesto',where,'stadium',
      match?'Acércate a la pista y escucha el saludo de los jugadores.':'Sigue los botes y los lanzamientos desde la banda.',
      start,{aliases:'canasta baloncesto básquet basket'})
  }
  const paths=new Map(),exercises=new Set()
  const register=(walk,place)=>{
    if(!walk?.points)return
    if(!paths.has(walk))paths.set(walk,[])
    const ends=paths.get(walk)
    for(const i of [0,1])if(!ends[i] && distance(walk.points.at(i?-1:0),place.access)<.15)ends[i]=place
  }
  const barrios=new Set([...(city.districtViews?.keys()||[]),...(city.vistasBarrio?.keys()||[])])
  for(const name of barrios){
    const view=city.districtViews?.get(name)
    const views=view?[view,...(view.angles||[])]:[]
    for(const angle of [...views,...(city.vistasBarrio?.get(name)?.values()||[])]){
      const k=angle.key
      const place=districtVisit(city,districtEntry(name,k))
      const {seat,course,harbour,skate,description,activityInfo}=angle
      register(angle.parkWalk,place)
      if(seat?.bars)register(city.birdWalk,place)
      if(seat?.exercise)exercises.add(seat.exercise.name)
      // Una nueva vista puede definir su ficha en el mismo sitio donde
      // se construye. La llegada y la ruta reutilizan su acceso físico.
      if(activityInfo){
        const {id,group,title,venue,icon,hint,aliases}=activityInfo
        add(id||k||name,group,title||description,venue||name,icon,hint,place,{aliases})
      }else if(seat?.bars)add(k,'music',description,name,'music',
        'Prueba las láminas o juega al eco de los pájaros repitiendo sus notas.',place,{aliases:'eco mirlo pájaros melodía instrumentos'})
      else if(seat?.cafe)add(name+'-'+k,'cafe',description,name,'cafe',
        'Toma asiento en la terraza.',place,{aliases:'café desayunar cafetería'})
      else if(seat?.exercise)add(k,'games',seat.exercise.name,name,'exercise',
        'Sube al aparato y marca el ritmo para hacer ejercicio.',place,{aliases:description+' gimnasio parque biosaludable'})
      else if(skate)add(k,'games',description,name,'skate',
        'Salta en las rampas y combina trucos. Puedes soltar la guía y patinar libremente.',place,{aliases:'tabla monopatín skatepark ollie kickflip'})
      else if(course)add('Agility-'+course.dog,'games','Circuito con '+course.dog,course.name+' · '+name,'paw',
        'Corre junto a tu perro y guíalo por los obstáculos del parque canino.',place,{aliases:'perros agility obstáculos saltos'})
      else if(harbour)add(name+'-'+k,'sea',description,name+' · Faluca Almariya','sail',
        'Lleva el timón o activa el piloto. Sigue las boyas hasta el otro embarcadero.',place,{aliases:'barco navegación mar travesía vela'})
      else if(k==='Prismaticos')add(name+'-visor','culture','Mirar por los prismáticos',name,'scope',
        'Apunta al horizonte y cambia los aumentos del visor.',place,{action:'scope',aliases:view.description+' mirador observar'})
      else if(seat)add(name+'-'+k,'cafe',description,name,'bench','Toma asiento y mira a tu alrededor.',place)
    }
  }
  for(const seat of city.exerciseStops||[])if(!exercises.has(seat.exercise.name)){
    const access=offset([seat.x,seat.z],0,Math.max(.854,seat.radius+.381),seat.yaw)
    const name=seat.exercise.name
    exercises.add(name)
    add('aparato-'+seat.seed,'games',name,'Parque biosaludable · Ciudad Jardín','exercise',
      'Mueve el aparato y cuenta las repeticiones junto a la fuente.',
      {district:true,name:'Ciudad Jardín',seat,access,p:access,face:[seat.x,seat.z]},{aliases:'ejercicio gimnasio'})
  }
  for(const [name,stop] of city.swingStops||[])add('columpio-'+name,'games','Columpiarse en '+(stop.seat.swingPark||'el parque'),
    name,'swing','Siéntate y déjate llevar: el columpio se balancea solo.',districtEntry(name,'Columpio'),{aliases:'columpios balanceo parque infantil'})
  for(const [walk,[a,b]] of paths){
    if(!a || !b)continue
    const length=walk.points.slice(1).reduce((s,q,i)=>s+distance(walk.points[i],q),0)
    const from=typeof walk.from==='string'?walk.from:a.description
    const to=typeof walk.to==='string'?walk.to:b.description
    const title=walk===city.birdWalk?'Paseo de los pájaros':from+' → '+to
    const where=a.name===b.name?a.name:a.name+' · '+b.name
    // Se empieza de pie aunque el recorrido enlace dos instrumentos.
    const start={...a,district:false,seat:null,course:null,harbour:null,skate:null}
    const metres=Math.round(length).toLocaleString('es-ES')+'\u00a0m'
    add(walk.activity||'paseo-'+a.name+'-'+(a.corner||'inicio'),'walk',title,where,'nav',
      walk.hint?walk.hint+' ('+metres+').':'Sigue a pie el GPS durante '+metres+' hasta '+b.description+'.',start,
      {goal:b,aliases:'ruta paseo sendero '+a.description+' '+b.description+' '+(walk.aliases||'')})
  }
  for(const [name] of city.restStops||[])add('banco-'+name,'cafe','Descansar en un banco',name,'bench',
    'Siéntate un rato y gira la cámara para ver el barrio.',districtEntry(name,'Banco'))
}

// Las salidas de línea y las visitas especiales se habilitan con los
// mismos datos que en Lugares. No ofrecer viajes sin vehículo disponible.
function trips(sim,add,here){
  const {city,traffic}=sim
  const bike=nearestBike(city,here)
  if(bike)add('bici','ride','Coger una bicicleta',bike.street,'bike',
    'Saca una bici del aparcabicis más cercano. Pedalea, toca el timbre y devuélvela en cualquier fila.',bike,
    {action:'bike',aliases:'bicis aparcabicicletas bicicletas carril bici préstamo'})
  const stands=parkingPoints(city)
  const scooter=stands.reduce((a,b)=>!a||distance(here,b.access)<distance(here,a.access)?b:a,null)
  add('patinete','ride','Coger un patinete',scooter?.street||places[76].name,'scooter',
    'Sal en patinete eléctrico y busca las marcas del carril bici para activar la dirección asistida.',
    scooter||places[76],{action:scooter?'scooter':null,aliases:'scooter patinetes ruedas'})
  const refFor=place=>place.ref??(place.id===73?56:place.variant==='CentroBus'||place.driver===30?388:385)
  const stations=boardingPlaces(city)
  for(const id of [0,19,73,74,75,77,23,4,43,30,9,36,70]){
    for(const {place,name} of otherViews(places[id],city,traffic)){
      const key=place.variant,driver=place.driver
      if(place.trial){
        const track=id===70?city.campra:city.track
        const {x,z}=racePose(track,place.trial,0)
        add('carrera-'+id+'-'+place.trial,'games',name,places[id].name,'stadium',
          'Arranca cuando quieras. El cronómetro empieza al dar el primer paso.',place,
          {door:{access:[x,z],carAccess:sim.resolve(place).carAccess},aliases:'correr atletismo pista carrera'})
      }else if(key==='Penaltis'){
        add(key,'games',name,places[id].name,'football',
          'Apunta y carga el tiro. El primero es a puerta vacía. Después, fíjate en el portero.',
          {...place,walkVia:sim.resolve(link(id,'Cesped')).access},
          {aliases:'penalti penalty penaltis tanda gol balón portería fútbol chutar disparar UDA UD Almería'})
      }else if(key?.startsWith('Patinete') && city.survey){
        add(key,'ride',name,places[id].name,'scooter','Circula por el carril bici. Puedes activar o soltar la guía.',place)
      }else if(place.quickDrive && id!==30 || key==='Barrera' || key==='ParkingEstadio'){
        const wash=place.id===77
        add(key||'parking-'+id,'travel',wash?'Pasar por el túnel de lavado':name,places[id].name,'car',
          wash?'Avanza hasta la cinta y deja que los rodillos laven el coche.':'Conduce despacio y sigue las señales del aparcamiento.',place,
          {aliases:'garaje coche parking autolavado'})
      }else if(id===75 && (driver || place.quickRide)){
        add(driver||'taxi-'+place.taxiTo,'travel',name,'Estación Intermodal','car',
          driver?'Recoge clientes y sigue el GPS hasta sus destinos.':'Disfruta del trayecto como pasajero hasta la parada de destino.',place)
      }else if((driver || place.quickRide) && id!==30 && id!==9){
        const ref=refFor(place),door=stations.find(s=>s.platform.ref===ref)
        const line=driver||place.line||(id===73?key==='Articulado'?11:3:key==='CentroBus'?30:19)
        if(!door?.platform.departures.some(d=>d.line===line))continue
        add((driver?'conducir':'bus')+'-'+ref+'-'+line,'travel',name,door.name,'bus',
          driver?'Sigue la línea con dirección asistida y abre las puertas en cada parada.':'Sube como pasajero y pide la parada para bajar.',place,
          {door,aliases:'autobús surbus transporte público L'+line})
      }
    }
  }
}

const sites=[
  [1,null,'culture','Recorrer el Cable Inglés','pier','Sigue la pasarela elevada hasta el mirador del puerto.'],
  [33,'Bahia','sea','Ver pasar el ferri','pier','Mira hacia la bahía desde el extremo del cargadero.'],
  [63,'Feria','culture','Ver la Feria de noche','moon','Pasea bajo la iluminación de la portada del recinto ferial.'],
  [3,'Claustro','culture','Recorrer el claustro','church','Explora las cuatro galerías y la escalera del muro sur.'],
  [21,'Patos','sea','Observar los patos del lago','palm','Mira los patos y los surtidores desde la isla.'],
  [4,'Atardecer','sea','Ver el atardecer en la playa','sun','Acércate a la orilla desde el paseo de El Zapillo.'],
  [15,'SirenaLuz','sea','Ver la Sirena iluminada','moon','Mira los surtidores al anochecer junto al Auditorio.'],
  [9,'Cesped','games','Salir al césped del Estadio','stadium','Recorre el campo y busca el túnel de Tribuna.'],
  [11,'Ruedo','culture','Salir al ruedo','plaza','Contempla el graderío desde el centro de la plaza.'],
  [12,'Agua','culture','Visitar la fuente iluminada','moon','Pasea entre las luces y los chorros del parque.'],
  [9,'Marcador','games','Ver el marcador de noche','stadium','Mira la pantalla desde la grada de Tribuna.'],
  [65,'Piscina','games','Visitar la piscina cubierta','beach','Entra en el recinto y recorre el borde de la piscina.'],
  [37,'EscalerasPalacio','games','Subir a la grada del Palacio','stadium','Sube las escaleras hasta la grada A5.'],
  [19,'Biblioteca','culture','Atravesar la biblioteca','door','Cruza los vestíbulos, el patio y la escalinata del campus.']
]

export function activities(sim,here=[sim.player.x,sim.player.z]){
  const {city}=sim,list=[]
  function add(activity,category,name,venue,icon,hint,start,options={}){
    const target=options.door||sim.resolve(start),p=target?.access||target?.p
    if(!p)return
    const {seat,parkWalk,streetWalk,carAccess,bikeId,dock}=target
    const search=terms([name,venue,hint,options.aliases].join(' ')).join(' ')
    list.push({activity,category,name,description:venue,icon,hint,search,start,p,access:p,
      carAccess,seat,parkWalk,streetWalk,bikeId,dock,action:options.action,goal:options.goal,deck:start.id===33})
  }
  if(city.wheel)add('noria','games','Subir a la noria','Recinto Ferial · La Goleta','wheel',
    'Da una vuelta en cabina. Cambia de cámara para ver la ciudad desde arriba.',link(64,'Cabina'),
    {aliases:'visitar feria atracciones taquilla cabina rueda panorámica'})
  indoors(city,add)
  trips(sim,add,here)
  neighbourhoods(city,add)
  for(const spot of city.encuentros||[]){
    const p=spot.person
    add(p.key,'people',p.name,p.where,'album',p.clue,spot,
      {aliases:'Gente de Almería álbum personaje retrato conocer '+p.aliases})
  }
  for(const [id,key,category,name,icon,hint] of sites){
    const start=key?link(id,key):places[id]
    if(start.surveyView && !city.survey || !city.survey && city.map.source!=='local' && !city.entrances?.has(id))continue
    add(key||'lugar-'+id,category,name,places[id].name,icon,hint,start)
  }
  return list.sort((a,b)=>featured(a.activity)-featured(b.activity))
}

export function activityMatches(list,term,filter,here){
  // Por comienzo de palabra: «fruta» no debe encontrar «disfruta».
  const has=(text,t)=>(' '+text).includes(' '+t)
  const results=list.filter(a=>(filter==='all'||filter==='near'||a.category===filter) && term.every(t=>has(a.search,t)))
  if(term.length){
    // Primero el nombre, después el sitio y al final la descripción.
    const order=new Map(results.map(a=>{
      const name=terms(a.name).join(' '),site=name+' '+terms(a.description).join(' ')
      return [a,term.every(t=>has(name,t))?0:term.every(t=>has(site,t))?1:2]
    }))
    results.sort((a,b)=>order.get(a)-order.get(b))
  }
  if(filter==='near')results.sort((a,b)=>distance(a.p,here)-distance(b.p,here))
  return results
}

// Ofrecer los mismos destacados que encabezan «Qué hacer», siempre que
// existan en este plano. En una ciudad importada puede haber muy pocos.
export function starterPlans(sim){
  const all=activities(sim),plans=all.filter(item=>highlights.includes(item.activity))
  return plans.length>1?plans:all
}

// Agrupar por acceso físico. Al alejar la cámara dos estrellas de calles
// distintas pueden coincidir en pantalla, pero siguen siendo dos visitas.
export function atEntrance(list,item){
  return list.filter(a=>distance(item.p,a.p)<.8)
}

// Enlaces a una actividad concreta. Una búsqueda ambigua no debe
// llevar al primer resultado si el plano no contiene ese destino.
export function activityEntry(sim,key){
  if(!key)return
  const list=activities(sim)
  const name=terms(key).join(' ')
  return list.find(item=>terms(item.activity).join(' ')===name)
}

export function beginActivity(sim,item){
  if(!sim.visit(item.start,false))return false
  if(item.action==='bike')return takeBike(sim)
  if(item.action==='scooter')return sim.toggleScooter()
  else if(item.action==='scope')observe(sim,sim.nearbyScope)
  else if(item.goal){sim.target(item.goal);faceWalk(sim)}
  return true
}

// El rótulo y el punto comparten área de pulsación. Cuando varias
// actividades comparten una entrada, la seleccionada tiene preferencia.
export function activityMarkers(list,xy,w,h,selected,panels=[],access=selected?.p){
  const hits=[]
  const show=(item,pin=false)=>{
    const [u,y]=xy(pin?access:item.p)
    // La punta marca el destino del GPS. Centrar el área táctil en
    // la chincheta para incluir también la estrella de la cabeza.
    const v=pin?y-12:y
    if(u<0 || v<0 || u>w || v>h)return
    if(panels.some(([x,y,a,b])=>Math.abs(u-x)<a*.5+5 && Math.abs(v-y)<b*.5+5))return
    if(hits.some(p=>(p.u-u)**2+(p.v-v)**2<(p.pin?36:23)**2))return
    hits.push({item,u,v,pin,text:item.name})
  }
  if(selected?.activity)show(selected,true)
  for(const item of list)if(item.activity!==selected?.activity)show(item)
  return hits
}
