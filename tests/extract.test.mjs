import { checkPlaza } from './plaza-espana.mjs'
import { checkDistricts } from './recorridos-barrios.mjs'
import { checkTrenTuristico } from './tren-turistico.mjs'
import { checkCentrosComerciales } from './centros-comerciales.mjs'
import { checkFerrocarril } from './ferrocarril.mjs'
import { checkRooms } from './salas.mjs'
import { checkParatas } from './paratas.mjs'
import { checkAlmanzor } from './almanzor.mjs'
import { checkGravina } from './gravina.mjs'
import { checkSolis } from './solis.mjs'
import { checkCatedral } from './catedral.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync,readFileSync } from 'node:fs'
import { readData } from '../src/data.js'
import { inAlmeria } from '../src/survey.js'
import { Simulation,at } from '../src/simulation.js'
import { City } from '../src/city.js'
import { World } from '../src/world.js'
import { Traffic } from '../src/traffic.js'
import { riderGap } from '../src/bus-traffic.js'
import { contact,person,strollerParts,twoWheels,vehicleParts } from '../src/contactos.js'
import { districts, places } from '../src/almeria.js'
import { leerPlan } from '../docs/capital.js'
import { distance,along,heading,offset } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { playGuitar } from '../src/cuerdas.js'
import { districtRooms } from '../src/rooms.js'
import { point as meson, level as terraceLevel } from '../src/meson-plan.js'
import { galleryEntry,otherViews } from '../src/arrivals.js'
import { AirCamera,panoramas,airStart,roofLevel } from '../src/panoramas.js'
import { activities,activityMatches,activityEntry,beginActivity } from '../src/actividades.js'
import { terms } from '../src/search.js'
import { AirPanel } from '../src/vuelo.js'
import { heightAt } from '../src/elevation.js'

const url=new URL('../assets/almeria.json.gz',import.meta.url)
const map=existsSync(url)?await readData(readFileSync(url),{bundled:true}):null
const regional=map && inAlmeria(map)
const verify=(title,fn)=>test(title,{skip:regional?false:'Esta prueba requiere el extracto de Almería'},fn)
function pavimento(){
  const detalles=[]
  map.roads.forEach(({name,enlosado,enrasada},i)=>{
    if(enlosado!=null || enrasada!=null)detalles.push([i,name,enlosado,enrasada])
  })
  return detalles
}
const pavimentoOriginal=regional && pavimento()
const city=regional?new City(map):null
const world=city && new World(city,{upload:()=>0,free(){}})
verify('El enlosado de la Almedina se ve en la ciudad y deja intactas las vías del mapa exportable',()=>{
  assert.deepEqual(pavimento(),pavimentoOriginal)
  const calles=city.net.names
  assert.ok(calles.get('Calle Demóstenes').edges.some(e=>e.road.enrasada && e.road.enlosado))
  if(city.land.ascent)assert.ok(calles.get('Calle Descanso').edges.some(e=>e.road.enlosado))
})
verify('El plan de la capital cubre los barrios y enlaza cada acceso en su posición real',()=>{
  const plan=leerPlan(readFileSync(new URL('../docs/capital.md',import.meta.url),'utf8'))
  assert.deepEqual(new Set(plan.map(f=>f.barrio)),new Set(districts.map(([b])=>b)))
  assert.equal(new Set(plan.map(f=>f.id)).size,plan.length)
  const s=new Simulation(city)
  for(const f of plan){
    for(const {url,titulo,tipo} of f.destacados){
      const params=new URLSearchParams(url)
      if(params.has('plan')){
        const key=params.get('plan'),ruta=activityEntry(s,key)
        assert.ok(ruta && beginActivity(s,ruta),f.id)
        if(tipo==='paseo')assert.ok(s.route?.guidedWalk,f.id)
        else if(ruta.seat?.cafe){
          const {seat}=city.vistasBarrio.get(f.barrio).get(ruta.start.corner)
          assert.ok(seat.cafe && s.walker.bench?.seat===seat,f.id)
        }else if(ruta.seat && ruta.icon==='bench'){
          const {seat}=city.vistasBarrio.get(f.barrio).get(ruta.start.corner)
          assert.ok(seat && s.walker.bench?.seat===seat,f.id)
        }else if(key.startsWith('sala-')){
          assert.ok(s.room && s.room.id===ruta.start.roomId && key==='sala-'+s.room.id,f.id)
        }else if(key==='CromosPlaza'){
          assert.ok(s.nearbyStickers && s.camera.sobre && s.camera.sobre.fin==null,f.id)
          assert.equal(s.viewpoint(1/60).cromos,s.camera.sobre,f.id)
        }else if(key==='AulaMarbe' || key==='SalaKaraoke'){
          // Son visitas a una sala. La actividad comienza en otro punto.
          const id=key==='AulaMarbe'?districtRooms.marbe:districtRooms.brutus
          assert.equal(ruta.start.insideAt,key,f.id)
          assert.ok(s.room?.id===id && s.room.arrivals[key],f.id)
          const [u,v,,,piso=0]=s.room.arrivals[key]
          assert.ok(distance(at(s.walker),s.room.point(u,v))<.1,f.id)
          assert.equal(s.room.deck,piso,f.id)
          if(key==='SalaKaraoke')assert.ok(piso>0 && !s.roomState.practica,f.id)
        }else if(key==='BalanzaAltamira'){
          const {scale}=city.vistasBarrio.get(f.barrio).get(key)
          assert.ok(scale && s.weighing?.scale===scale,f.id)
        }else if(key==='BarrasMar'){
          const seat=city.vistasBarrio.get(f.barrio).get(key).seat
          assert.ok(seat.exercise && s.walker.bench?.seat===seat,f.id)
        }else if(ruta.start.salidaCoche){
          const {x,z,yaw}=ruta.start.salidaCoche
          assert.ok(ruta.start.quickDrive && s.drive && !s.room,f.id)
          assert.ok(Math.hypot(s.car.x-x,s.car.z-z)<.01,f.id)
          assert.ok(Math.cos(s.car.yaw-yaw)>.999,f.id)
        }else if(key==='Ciclos59'){
          assert.ok(s.juntoAl59 && s.interact() && s.camera.recuerdo59,f.id)
        }else if(key==='Torculo'){
          assert.ok(s.nearbyPress && s.interact() && s.camera.torculo,f.id)
        }else if(key==='Canicas'){
          assert.ok(s.nearbyMarbles && s.interact() && s.camera.canicas,f.id)
        }else if(key.startsWith('Pesca')){
          const puesto=s.juntoPesca
          assert.ok(puesto && ruta.start.corner===key,f.id)
          assert.ok(s.interact() && s.pesca?.puesto===puesto,f.id)
        }else if(key==='KartTrafico'){
          assert.ok(ruta.start.kart && s.kart?.lane?.practica,f.id)
          assert.deepEqual(s.kart.lane.points[0],city.parqueTrafico.vuelta.points[0])
        }else if(key==='Autoescuela'){
          assert.ok(ruta.start.practica && s.scooter?.lane?.practica,f.id)
          assert.deepEqual(s.scooter.lane.points[0],city.parqueTrafico.vuelta.points[0])
        }else{
          assert.equal(ruta.start.insideAt,key,f.id)
          assert.ok(s.room?.arrivals?.[key] && s.roomAction,f.id)
        }
      }else{
        const sitio=galleryEntry(params)
        assert.ok(sitio && s.visit(sitio,false),f.id)
        assert.ok(titulo.includes(sitio.name),f.id)
      }
    }
    const key=new URLSearchParams(f.query).get('vista')
    const lugar=city.vistasBarrio.get(f.barrio)?.get(key)
    assert.ok(lugar,f.id+' · '+key)
    assert.deepEqual(lugar.access.map(Math.round),[f.x,f.z],f.id+' · '+f.zona)
    assert.equal(f.p==='0',f.trabajo==='—',f.id)
  }
})
const game=()=>{
  const traffic=new Traffic(city)
  traffic.quality=1
  return new Simulation(city,{traffic})
}
function tick(s,t,input={}){
  for(let i=0;i<30*t;i++)s.update(1/30,input)
}
verify('Las casetas sin altura no se convierten en torres y no crecen árboles bajo techo',()=>{
  for(const [x,z] of [[2044,609],[2130,-1602],[2358,503],[655,572]]){
    const near=city.buildings.filter(b=>Math.hypot(b.cx-x,b.cz-z)<6)
    assert.ok(near.length,`${x},${z}`)
    for(const b of near)assert.ok(b.height<4,`${x},${z}: ${b.height}`)
  }
  const indoors=city.streetProps.filter(o=>o.y==null && /^(tree|palm)$/.test(o.type) && city.hallAt(o.x,o.z))
  assert.deepEqual(indoors.map(o=>[o.x,o.z]),[])
})
verify('Qué hacer busca por comienzo de palabra y pone delante los nombres que coinciden',()=>{
  const sim=game(),find=text=>activityMatches(activities(sim),terms(text),'all',at(sim.player)).map(a=>a.name)
  assert.deepEqual(find('fruta'),['Pesar fruta en Naranjito','Pesar fruta en la balanza','La balanza de Los Ángeles',
    'El Mesón → Naranjito','Rambla · Humilladero → Balanza de Los Ángeles'])
  assert.ok(find('taxi').length>1 && /taxi/i.test(find('taxi')[0]))
  assert.ok(find('piano')[0].includes('piano'))
})
verify('El suelo cercano aparece en el acto y completa su detalle por partes',()=>{
  const renderer={quality:1,width:1280,height:720,profile:{near:146,far:545},upload:m=>({count:m.data().indices.length,bytes:1}),free(){}}
  const streets=Object.assign(Object.create(World.prototype),world,{renderer,cache:new Map(),job:null,local:null,bytes:0,pending:0}),sim=game()
  sim.visit(places[8],false)
  const eye=sim.viewpoint(.5)
  streets.visible(eye,0)
  assert.ok(streets.cache.size>0 && streets.pending>0)
  let n=0
  while(streets.pending && n++<20000)streets.visible(eye,6)
  assert.equal(streets.pending,0)
  assert.ok([...streets.cache.values()].some(b=>b.lod===2))
})
verify('Al girar desde Orberá hacia Javier Sanz las fachadas de enfrente llegan antes que el detalle de la acera',()=>{
  const renderer={quality:1,width:1280,height:720,profile:{near:146,far:545},upload:()=>({bytes:1}),free(){}}
  const sim=game()
  assert.ok(beginActivity(sim,activityEntry(sim,'PaseoJavierSanz')))
  const camera=sim.viewpoint(.5)
  // Una calle sin teselas en memoria y con tiempo ajustado. A la izquierda
  // se ve la Compañía de María, al otro lado de un límite de tesela.
  const streets=Object.assign(Object.create(World.prototype),world,
    {renderer,cache:new Map(),job:null,local:null,bytes:0,last:camera.eye,arrival:0})
  const colegio=streets.tile(295.35,-9.72)
  const delante=streets.tile(306.32,36.17)
  const falta=new Set([colegio,delante])
  for(let n=0;n<1500 && falta.size;n++){
    streets.visible(camera,1)
    for(const [k,b] of streets.cache){
      if(b.lod===2)assert.equal(falta.size,0,'Se empezó el detalle con un hueco visible')
      falta.delete(streets.tiles.get(k))
    }
  }
  assert.equal(falta.size,0)
})
verify('Las aceras en desmonte comparten la rasante de la calzada',()=>{
  // Autovía bajo la sierra: la acera subía más de 40 grados por el talud.
  for(const [x,z] of [[-2550.94,802.48],[-2527.52,787.13],[-2537.22,832.2]]){
    const {e}=city.net.nearest(x,z,{radius:12})
    const u=Math.sign(e.dx*(z-e.a[1])-e.dz*(x-e.a[0])),t=(x-e.a[0])*e.dx+(z-e.a[1])*e.dz,w=e.road.width/2
    const y=d=>city.land.base(e.a[0]+e.dx*t-e.dz*u*d,e.a[1]+e.dz*t+e.dx*u*d)
    assert.ok(Math.abs(y(w+4)-y(w+.2))<.9,`${x},${z}: ${y(w+4)-y(w+.2)}`)
  }
})
verify('Se abre en la puerta de Carrefour con el coche accesible y calles de la capital',()=>{
  const sim=game()
  assert.equal(sim.drive,false)
  assert.ok(sim.nearCar)
  assert.equal(sim.location.name,places[30].name)
  assert.ok(distance(at(sim.player),[1755,-163])<32)
  assert.ok(city.net.streets.length>1800)
  assert.ok(map.buildings.length>30000)
  sim.interact()
  assert.ok(sim.drive && sim.transfer)
  tick(sim,1.5)
  sim.interact()
  tick(sim,1.5)
  assert.equal(sim.drive,false)
  assert.ok(sim.toggleScooter())
  assert.ok(sim.scooter)
  assert.ok(sim.toggleScooter())
})
verify('El relieve medido conserva el desnivel de la Alcazaba al mar',()=>{
  if(map.heights?.mdt){
    assert.ok(city.land.base(-733,-113)-city.land.base(-285,527)>19)
    for(const p of [[1754,-166],[2535,-36],[-690,-115],[1291,-386]]){
      const h=heightAt(map.heights,...p)
      assert.ok(Number.isFinite(h))
    }
  }
})
verify('La red de calzadas y caminos no atraviesa los hitos de la ciudad',()=>{
  let count=0
  for(const e of city.net.edges){
    const n=Math.max(Math.ceil(e.len/2.5),1)
    for(let i=0;i<=n;i++){
      const p=along(e.a,e.b,i/n)
      const collision=city.collision(...p,e.road.foot?.324:.916)
      if(collision && collision!=='edge')assert.fail([e.road.name||e.road.hw,p,collision].join(' · '))
      count++
    }
  }
  assert.ok(count>220000)
})
verify('Es posible bajar y subir en los destinos reales sin cambiar de cámara',()=>{
  const sim=new Simulation(city)
  for(const place of places){
    assert.ok(sim.visit(place,false),place.name)
    assert.ok(sim.viewpoint().eye.every(Number.isFinite))
    assert.ok(sim.visit(place,true),place.name)
    sim.interact()
    assert.ok(!sim.drive && sim.transfer,place.name+' al salir')
    tick(sim,1.45)
    sim.interact()
    assert.ok(sim.drive && sim.transfer,place.name+' al volver')
    tick(sim,1.45)
  }
})
verify('La línea 19 enlaza con la UAL y la parada 21 con ambas entradas de Torrecárdenas',()=>{
  const stop=id=>city.transit.find(s=>s.ref===id)
  assert.ok(stop(482)?.p[0]>4900)
  assert.ok(stop(109)?.p[0]<1450)
  assert.ok(stop(21)?.lines.includes(3))
  const id=city.services.find(s=>s.line===3&&s.outbound)
  assert.deepEqual(id.stops.slice(-4).map(s=>s.ref),[19,20,21,22])
  for(const [where,key,line,next] of [[73,'',3,57],[73,'Articulado',11,57],[74,'',19,482],[74,'CentroBus',30,389]]){
    const sim=game()
    const place=galleryEntry(new URLSearchParams('lugar='+where+'&vista='+key))
    sim.visit(place,false)
    assert.equal(sim.boarding?.vehicle.line,line)
    sim.interact()
    assert.equal(sim.passenger.next.ref,next)
    assert.ok(sim.passenger.route.total>120)
    assert.ok(sim.viewpoint().inside)
    sim.changeCamera()
    assert.equal(sim.viewpoint().inside,false)
    sim.changeCamera()
    assert.ok(sim.viewpoint().inside)
    assert.equal(sim.toggleScooter(),false)
    sim.interact()
    assert.ok(!sim.passenger && !sim.drive)
    assert.ok(!city.collision(...at(sim.player),.33))
  }
})
verify('Pedir parada en Parque Carrefour lleva al Generalife y deja al viajero a pie',()=>{
  const sim=game()
  sim.visit(places[73],false)
  const car=at(sim.car)
  const bus=sim.boarding.vehicle
  sim.interact()
  tick(sim,3.8)
  assert.ok(bus.carrying && !sim.passenger.wait && sim.player.speed>0)
  sim.interact()
  assert.ok(sim.passenger.called && bus.requested)
  sim.interact()
  assert.equal(bus.requested,false)
  sim.interact()
  for(let i=0;i<300 && sim.passenger;i++)sim.update(1/30,{brake:true})
  assert.equal(sim.passenger,null)
  assert.ok(!bus.carrying && !bus.requested)
  assert.equal(bus.lastStop.ref,57)
  assert.ok(distance(bus.lastStop.p,at(sim.player))<11)
  assert.ok(!sim.drive && !sim.traffic.hitCar(...at(sim.walker),.9))
  assert.deepEqual(car,at(sim.car))
  assert.ok(sim.toggleScooter())
})

verify('El taxi de la Intermodal sale de la fila y deja al viajero junto al acceso al Estadio',()=>{
  const sim=game()
  sim.visit(places[75],false)
  const car=at(sim.car)
  assert.equal(sim.interact(),'taxi')
  const rank=sim.taxiRank
  assert.ok(rank && !rank.departed)
  assert.ok(sim.bookTaxi(places[9]))
  const v=sim.passenger.vehicle
  const roadEnd=sim.passenger.route.points.at(-1)
  assert.ok(rank.departed && v.carrying && !sim.passenger.bus)
  assert.equal(sim.taxiRank,null)
  assert.equal(v.modelId,rank.modelId)
  assert.ok(!sim.bookTaxi(places[30]))
  for(let i=0;i<2700 && sim.passenger;i++)sim.update(1/24,{brake:true})
  assert.equal(sim.passenger,null)
  assert.ok(distance(at(v),roadEnd)<5)
  assert.ok(distance(at(sim.player),roadEnd)<15)
  assert.ok(!rank.departed && !v.carrying && !v.hire && !sim.goal && !sim.route)
  assert.ok(!city.collision(...at(sim.player),.33))
  assert.deepEqual(car,at(sim.car))
})
verify('Se puede pedir al taxi que se detenga antes y recuperar el patinete junto a la acera',()=>{
  const sim=game()
  sim.visit(places[75],false)
  sim.interact()
  assert.ok(sim.bookTaxi(places[30]))
  const v=sim.passenger.vehicle
  tick(sim,4)
  assert.ok(v.speed>.5)
  sim.interact()
  assert.ok(sim.passenger.called && v.hire.exit)
  sim.interact()
  assert.equal(v.hire.exit,false)
  sim.interact()
  tick(sim,5)
  assert.equal(sim.passenger,null)
  assert.ok(distance(at(sim.player),at(v))<13)
  assert.ok(sim.toggleScooter())
})

verify('Las plantas y cuerpos retranqueados conservan el callejero de origen y apoyan en la base común',()=>{
  const models=city.buildings
  assert.ok(models.filter(b=>b.sourceHeight===0).length>6000)
  assert.ok(models.filter(b=>b.plinth).length>650)
  const colours=models.map(b=>b.roofPaint).filter(Boolean)
  assert.ok(colours.length>33000)
  assert.equal(new Set(colours).size,16)
  const bases=new Map(models.filter(b=>b.plinth).map(b=>[[b.cx,b.cz].join(),b]))
  const upper=models.filter(b=>b.datum)
  assert.ok(upper.length>760)
  for(const b of upper){
    const base=bases.get(b.datum.join())
    assert.ok(base && b.height>b.minHeight)
    assert.equal(b.minHeight,base.height)
    assert.ok(b.levels>=1)
  }
  const name='Biblioteca Francisco Villaespesa'
  const original=map.buildings.find(b=>b.name===name)
  const current=models.find(b=>b.name===name)
  if(original?.height===77.5){
    assert.equal(current.levels,4)
    assert.ok(current.height>14 && current.height<18)
    assert.equal(current.sourceHeight,original.height)
  }
})

verify('En California y Cortijo Grande el giro libra la fila aparcada con ambos tipos de Surbus',async()=>{
  const {busPath}=await import('../src/bus-trip.js')
  const {towRear}=await import('../src/surbus.js')
  for(const [line,ref,to] of [[4,279,56],[12,166,41],[18,166,41]]){
    const departure=city.transit.find(s=>s.ref===ref).departures.find(d=>d.line===line && d.next.ref===to)
    const path=busPath(city,departure)
    const v={bus:true,line,articulated:line===12}
    let alongside=false
    for(let i=0,n=Math.ceil(path.total/.14);i<=n;i++){
      Object.assign(v,path.frame(path.total*i/n))
      if(v.articulated)towRear(v)
      const bodies=vehicleParts(v)
      for(const car of city.parkedCars.cell(v.x,v.z)){
        if(Math.hypot(car.x-v.x,car.z-v.z)>16 || car.departed)continue
        alongside=true
        const [parked]=vehicleParts(car)
        assert.ok(!bodies.some(body=>contact(body,parked)),'L'+line+' · '+i)
      }
    }
    assert.ok(alongside)
  }
})

verify('En San Telmo y en la Intermodal se aparca fuera de la glorieta y del giro de los autobuses',async()=>{
  const { boardingPlaces }=await import('../src/platforms.js')
  const sim=game()
  for(const key of ['Bahia','Prismaticos']){
    assert.ok(sim.visit(districtEntry('Barranco Caballar',key),false))
    const street=city.net.nearest(...at(sim.car),{drive:true,radius:7})
    assert.ok(street && !street.e.road.roundabout)
  }
  const item=boardingPlaces(city).find(p=>p.platform.ref===292)
  for(const line of [1,19]){
    const departure=item.platform.departures.find(d=>d.line===line)
    assert.ok(sim.visit({...item,departure},false) && sim.interact())
    const bus=sim.passenger.vehicle,start=at(bus)
    for(let i=0;i<60*31 && distance(start,at(bus))<37;i++){
      sim.update(1/60)
      if(sim.passenger && !sim.passenger.wait && !sim.passenger.called)sim.interact()
    }
    assert.ok(distance(start,at(bus))>=37,'Salida de la L'+line)
  }
})

verify('Cada salida de Surbus se aborda desde su acera y reconoce la siguiente parada en la línea',async()=>{
  const { boardingPlaces,lineTrace }=await import('../src/platforms.js')
  const { lineMatches }=await import('../src/map-transit.js')
  const { stopClip }=await import('../src/announcements.js')
  const sim=game()
  const list=boardingPlaces(city)
  assert.ok(list.length>=215)
  let count=0
  for(const item of list)for(const d of item.platform.departures){
    const tag=item.name+' · L'+d.line+' ('+item.platform.ref+')'
    const plan=lineTrace(d)
    assert.ok(plan.points.length>=2,tag)
    assert.equal(plan.stops[0].ref,d.next.ref,tag)
    assert.ok(stopClip(d.next),tag+' · '+d.next.name)
    assert.ok(sim.visit({...item,departure:d},false),tag)
    const road=city.net.nearest(sim.car.x,sim.car.z,{drive:true,radius:5})?.e.road
    assert.ok(!road?.roundabout,tag+' · coche estacionado en la glorieta')
    const body=vehicleParts(sim.car,true)[0],walker=person(sim.player,.318)
    for(const v of sim.traffic.cars)for(const part of vehicleParts(v)){
      assert.ok(!contact(body,part),tag+' · coche aparcado')
      assert.ok(!contact(walker,part),tag+' · esperando en la acera')
      for(const car of city.parkedCars.cell(v.x,v.z)){
        if(car.departed || Math.hypot(car.x-part.x,car.z-part.z)>9)continue
        assert.ok(!contact(part,vehicleParts(car)[0]),tag+' · fila junto a la acera')
      }
    }
    const offer=sim.boarding
    assert.ok(offer?.vehicle,tag)
    assert.equal(offer.departure===d,true,tag)
    assert.equal(offer.vehicle.outbound,d.outbound,tag)
    assert.ok(sim.interact(),tag)
    assert.equal(sim.passenger.next.ref,d.next.ref,tag)
    count++
  }
  assert.ok(count>=500)
  const l3=lineMatches(city,['l3'],places[30].p)
  assert.ok(l3.some(e=>e.platform.ref===56))
  assert.ok(l3.every(e=>e.departure.line===3))
  assert.ok(!l3.some(e=>e.lineNames.every(n=>n==='L30')))
})
verify('Se puede dejar pasar el bus en Carrefour, cambiar de línea y elegir la segunda parada',async()=>{
  const { requestLater, ridingLine, lineTrace }=await import('../src/platforms.js')
  const sim=game()
  sim.visit(places[73],false)
  const first=sim.boarding.vehicle
  tick(sim,16)
  assert.ok(!first.door)
  const offer=sim.boarding
  assert.ok(offer.stop.ref===56 && offer.count>=3)
  for(let i=0;i<offer.count && sim.boarding.departure.line!==4;i++)assert.ok(sim.switchLine())
  assert.equal(sim.boarding.departure.line,4)
  assert.ok(sim.interact())
  assert.equal(sim.passenger.vehicle.line,4)
  const route=lineTrace(ridingLine(sim.passenger))
  assert.equal(route.stops[0].ref,57)
  assert.equal(route.stops[1].ref,58)
  assert.ok(!requestLater(sim,offer.stop))
  assert.ok(requestLater(sim,route.stops[1]))
  assert.ok(!sim.passenger.called)
  assert.ok(requestLater(sim,route.stops[1]))
  assert.equal(sim.passenger.alight,null)
  assert.ok(requestLater(sim,route.stops[1]))
  const v=sim.passenger.vehicle
  let rang=false
  for(let i=0;i<750 && sim.passenger;i++){
    sim.update(1/24,{brake:true})
    if(v.requested)rang=true
  }
  assert.ok(rang)
  assert.equal(sim.passenger,null)
  assert.equal(v.lastStop.ref,58)
  assert.ok(distance(v.lastStop.p,at(sim.player))<15)
})
verify('La L3 alcanza Torrecárdenas desde Parque Carrefour y la L4 enlaza con la Vega de Acá',async()=>{
  const { boardingPlaces,lineTrace }=await import('../src/platforms.js')
  const list=boardingPlaces(city)
  const route=(ref,id)=>lineTrace(list.find(p=>p.platform.ref===ref).platform.departures.find(d=>d.line===id)).stops
  const outbound=route(56,3)
  assert.equal(outbound.at(-1).ref,22)
  assert.ok(outbound.find(s=>s.ref===321).p[0]>2100)
  assert.ok(route(71,4).some(s=>s.ref===437))
  assert.ok(route(56,4).find(s=>s.ref===61).p[0]>1400)
  assert.equal(route(384,30)[0].ref,385)
  assert.equal(route(385,19)[0].ref,482)
})

verify('Carteles, carros y bicicletas dejan un paso a la puerta central',()=>{
  const sim=game()
  assert.ok(sim.traffic.strollers.list.some(v=>v.pushing))
  tick(sim,11.76,{forward:1})
  assert.equal(sim.doorway?.id,30)
  sim.interact()
  assert.equal(sim.room?.id,30)
})
verify('Se abre la barrera del carril de salida en coche y se vuelve a cerrar',()=>{
  const sim=game()
  assert.equal(city.barriers.length,8)
  sim.interact()
  tick(sim,4.61,{forward:1})
  const open=city.barriers.filter(g=>g.height>.9)
  assert.equal(open.length,1)
  assert.ok(distance(at(sim.car),[open[0].x,open[0].z])<9)
  tick(sim,.76,{forward:1})
  assert.ok(sim.car.x<1658 && sim.car.speed>0)
  tick(sim,5,{brake:true})
  assert.ok(city.barriers.every(g=>g.height===0))
})
verify('El carril de lavado se recorre sin salirse del eje ni atravesar las vigas con la cámara',()=>{
  const sim=game()
  sim.visit(places[77],true)
  tick(sim,4,{forward:1})
  assert.ok(city.tunnel.active)
  tick(sim,.8,{brake:true})
  assert.equal(sim.car.speed,0)
  for(let i=0;i<80;i++){
    tick(sim,.166,{forward:1})
    if(city.tunnel.active){
      assert.ok(Math.abs(city.tunnel.lateral)<.12 && sim.car.speed<2)
      const [x,y,z]=sim.viewpoint(.166,1.77).eye
      if(Math.hypot(x-city.tunnel.x,z-city.tunnel.z)<10)
        assert.ok(y-city.tunnel.y<2.34)
    }
  }
  assert.ok(!city.tunnel.active && sim.car.x<1887)
})

verify('El acceso occidental del Rafael Florido comunica con el pabellón y la piscina, y el frontón tiene entrada independiente',()=>{
  const counts={}
  for(const b of city.courts)if(b.id===44)counts[b.kind]=(counts[b.kind]||0)+1
  assert.deepEqual(counts,{basket:1,pool:1,school:4,padel:5})
  const sim=new Simulation(city)
  const passage=(...ps)=>{
    for(let i=1;i<ps.length;i++){
      const n=Math.ceil(distance(ps[i],ps[i-1])/.24)
      for(let j=0;j<=n;j++){
        const p=along(ps[i-1],ps[i],j/n)
        assert.ok(!city.collision(...p,.338),'Obstáculo en '+p.join())
      }
    }
  }
  sim.visit(places[44],false)
  const lobby=[1506,-39.55]
  passage(at(sim.player),[1500,-39.827],lobby,[1506,-6.984],[1521,-6.501])
  passage(lobby,[1507,-51.9],[1507,-67.43])
  sim.visit(galleryEntry(new URLSearchParams('lugar=44&vista=Natacion')),false)
  assert.match(city.hallAt(...at(sim.player)).name,/Piscina cubierta/)
  sim.visit(places[57],false)
  const fronton=city.courts.find(b=>b.id===57)
  assert.equal(fronton.kind,'fronton')
  passage(at(sim.player),[1622.9,-12],[fronton.x,fronton.z])
})

verify('El taxi de la Intermodal sale del arcén e inicia el giro sin subirse a la acera',()=>{
  const sim=game()
  sim.visit(places[75],false)
  sim.interact()
  const rank=sim.taxiRank
  const p=city.net.nearest(rank.x,rank.z,{drive:true,radius:14})
  assert.ok(city.parking.get(p.e.id)?.some(b=>b.taxi>2.9))
  assert.ok(sim.bookTaxi(places[30]))
  const v=sim.passenger.vehicle
  assert.ok(v.hire.bend)
  for(let i=0;i<195 && v.odometer<14.25;i++){
    sim.update(1/30)
    const lane=city.net.surface(v.x,v.z,3,true)
    assert.ok(lane)
    if(v.odometer>8.5)assert.ok(lane.delta<-.85)
    if(v.odometer>12)assert.ok(lane.delta<-1.4)
    assert.ok(v.y-city.land.base(v.x,v.z)<.046)
  }
  assert.ok(v.odometer>12)
  sim.recover()
})

verify('Los accesos rápidos de Carrefour, el Estadio y la Intermodal usan vehículos jugables',()=>{
  const sim=game()
  for(const [id,key,line] of [[30,'Surbus3',3],[30,'Surbus11',11],[9,'Surbus19',19],[74,'Surbus30',30]]){
    const place=galleryEntry(new URLSearchParams({lugar:id,vista:key}))
    const choices=otherViews(places[id],city,sim.traffic)
    assert.ok(choices.some(o=>o.place.quickRide && o.place.variant===place.variant && o.place.id===place.id))
    assert.ok(sim.visit(place,false))
    assert.equal(sim.passenger?.vehicle.line,line)
    sim.recover()
  }
  for(const [id,key,to] of [[75,'TaxiCarrefour',30],[75,'TaxiEstadio',9],[75,'TaxiCatedral',3]]){
    assert.ok(sim.visit(galleryEntry(new URLSearchParams({lugar:id,vista:key})),false))
    assert.equal(sim.passenger?.vehicle.style,9)
    assert.equal(sim.goal.id,to)
    sim.recover()
  }
  sim.visit(galleryEntry(new URLSearchParams('lugar=30&vista=Patinete')),false)
  assert.ok(sim.scooter)
  sim.visit(galleryEntry(new URLSearchParams('lugar=30&vista=Lavado')),false)
  assert.ok(sim.drive && !sim.scooter)
  assert.ok(!otherViews(places[30],city,{enabled:false}).some(v=>v.place.quickRide))
})
verify('De la entrada al césped, al ruedo y a la colina de los toboganes',()=>{
  const sim=new Simulation(city)
  // La carrera de Vilches empieza en la isleta, a 57 m del centro.
  for(const [id,t] of [[61,11.3],[70,13.8],[11,9.85]]){
    assert.ok(sim.visit(places[id],false))
    tick(sim,t,{run:true,forward:1})
    // The side entrance at Los Molinos lines up outside the goalposts.
    const center=sim.resolve(places[id]).p
    const middle=id===61?offset(center,7.433,0,-.183755):center
    assert.ok(distance(at(sim.player),middle)<2.05,places[id].name)
    assert.ok(!city.collision(...at(sim.player),.332))
  }
  const courts=city.courts.filter(b=>b.id===61)
  assert.equal(courts.filter(b=>b.kind==='padel').length,2)
  assert.equal(courts.find(b=>b.kind==='football' && !b.seven).s,1)
  assert.ok(courts.some(b=>b.seven))
  assert.ok(sim.visit(galleryEntry(new URLSearchParams('lugar=12&vista=Colina')),false))
  const before=sim.player.y
  tick(sim,4.087,{run:true,forward:1})
  assert.ok(sim.player.y>before+5)
})

verify('El puente del Andarax se cruza sin pisar el agua y las escaleras del templete llevan arriba',()=>{
  const sim=new Simulation(city)
  assert.ok(city.land.water(3005.75,1454.93))
  assert.ok(city.land.water(3019.38,1522.14))
  assert.ok(sim.visit(places[21],false))
  tick(sim,3.06,{run:true,forward:1})
  assert.ok(distance(at(sim.player),[3006.24,1484.875])<1.6)
  assert.ok(sim.player.y>city.land.lagoon.level+.205)
  tick(sim,2.4,{run:true,forward:1})
  assert.ok(distance(at(sim.player),[3020,1480.73])<1.65)
  assert.ok(!city.land.water(...at(sim.player)))
  assert.ok(sim.visit(galleryEntry(new URLSearchParams('lugar=21&vista=Templete')),false))
  const initial=sim.player.y
  tick(sim,3.095,{run:true,forward:1})
  assert.ok(sim.player.y>initial+1.15)
  assert.ok(distance(at(sim.player),[3021.63,1659.76])<1.59)
})

verify('Taxi de servicio con la puerta trasera, pasajeros sucesivos y volante libre tras la salida del arcén',()=>{
  const sim=game()
  assert.ok(sim.visit(galleryEntry(new URLSearchParams('lugar=75&vista=Taxista')),false))
  const {work}=sim.car,{rank}=work
  assert.ok(sim.drive && work.seated && rank.departed)
  assert.equal(sim.goal.id,9)
  assert.ok(sim.route?.total>1000)
  sim.changeCamera();sim.changeCamera()
  assert.ok(sim.viewpoint().inside)
  sim.target({p:[715.01,566.48],name:'Salida de la estación'})
  tick(sim,3.54,{forward:1})
  tick(sim,.68,{brake:true})
  assert.equal(work.lane,null)
  assert.ok(work.trip>13 && work.trip<21)
  assert.ok(sim.car.z<567 && sim.car.x<717)
  assert.ok(work.due)
  sim.serviceAction()
  tick(sim,1.27,{forward:1})
  assert.equal(sim.car.speed,0)
  assert.ok(work.exchange.door>.89 && !work.seated)
  tick(sim,2.7)
  assert.equal(work.passengers,1)
  assert.ok(sim.traffic.peds.some(p=>p.alighted))
  assert.ok(!work.customer && !work.exchange)
  sim.serviceAction()
  tick(sim,2.6)
  assert.ok(work.customer && work.seated && !work.exchange)
  assert.equal(sim.goal.id,30)
  assert.equal(work.trip,0)
  sim.interact();tick(sim,1.55)
  assert.ok(!sim.drive && sim.nearCar)
  sim.interact();tick(sim,1.56)
  assert.ok(sim.drive)
  assert.equal(sim.car.work,work)
  sim.visit(places[30],false)
  assert.ok(!sim.drive && !sim.car.work && !rank.departed)
  sim.visit(places[75],false)
  sim.serviceAction()
  tick(sim,.9,{forward:1,right:1})
  assert.ok(sim.drive && sim.car.work.kind==='taxi')
  assert.equal(sim.car.work.lane,null)
  assert.ok(sim.car.steer>.07)
  sim.visit(places[30],false)
})

verify('Conducción de L3 y L11 desde Carrefour con enclavamiento de puertas y relevo de pasajeros',()=>{
  for(const line of [3,11]){
    const sim=game()
    const place=galleryEntry(new URLSearchParams('lugar=30&vista=Conducir'+line))
    assert.ok(sim.visit(place,false))
    const {car}=sim,w=car.work
    assert.ok(sim.drive && car.bus && w.assist && w.opened)
    assert.equal(car.line,line)
    assert.equal(car.articulated,line===11)
    assert.equal(w.site.ref,56)
    assert.equal(w.path.departure.next.ref,57)
    tick(sim,.55,{forward:1})
    assert.ok(car.door>.01 && !w.opened)
    assert.equal(car.speed,0)
    tick(sim,4,{forward:1})
    assert.ok(car.speed>1 && w.trip>5 && !car.door)
    sim.serviceAction()
    assert.equal(w.opened,false)
    for(let i=0;i<42 && !w.waiting;i++)tick(sim,1,{forward:1})
    assert.ok(w.waiting && car.requested && car.speed===0)
    assert.ok(distance(at(car),w.path.points.at(-1))<.2)
    sim.serviceAction()
    tick(sim,1.31,{forward:1})
    assert.ok(car.door>.94 && w.exchange && w.opened && !car.speed)
    tick(sim,1.65)
    assert.equal(w.site.ref,57)
    assert.ok(sim.traffic.peds.some(p=>p.alighted))
    assert.equal(w.served,1)
    assert.equal(w.path.departure.next.ref,58)
    assert.equal(w.assist,true)
    assert.equal(w.exchange,null)
    tick(sim,2.4,{forward:1})
    assert.ok(car.speed>1 && w.s>1)
    sim.interact()
    tick(sim,2.34)
    assert.ok(!sim.drive && sim.nearCar)
    sim.interact()
    assert.ok(sim.drive && sim.car.bus && sim.car.work.assist)
    sim.recover()
    assert.equal(sim.car.work.served,1)
    assert.equal(sim.car.work.site.ref,57)
  }
})
verify('El volante manual se desacopla al girar y la línea se recupera cerca del carril',()=>{
  const sim=game()
  sim.visit(places[73],false)
  sim.serviceAction()
  const c=sim.car,w=c.work
  assert.ok(c.bus && w.assist && w.site.ref===56)
  sim.switchAssist()
  assert.equal(w.assist,false)
  sim.switchAssist()
  assert.equal(w.assist,true)
  tick(sim,1.37,{right:1,forward:1})
  assert.ok(c.speed>0 && c.steer>.11 && !w.assist)
  sim.switchAssist()
  assert.ok(w.assist && w.join)
  tick(sim,1.3,{brake:true})
  sim.serviceAction()
  tick(sim,1)
  assert.ok(w.opened && !w.exchange)
  sim.interact()
  assert.equal(sim.drive,false)
  sim.visit(places[30],false)
  assert.equal(sim.car.bus,false)
  assert.equal(sim.car.work,null)
})
verify('La L1 tiene microbús de dos puertas y cabina propia junto a la Alcazaba',async()=>{
  const { design,mini }=await import('../src/bus-types.js')
  const { nextDeparture }=await import('../src/bus-trip.js')
  const sim=game()
  const view=name=>galleryEntry(new URLSearchParams('lugar=0&vista='+name))
  sim.visit(view('Surbus1'),false)
  assert.ok(sim.passenger)
  assert.equal(design(sim.passenger.vehicle),mini)
  assert.equal(mini.doors.length,2)
  assert.equal(sim.passenger.next.ref,410)
  sim.visit(view('Conducir1'),false)
  assert.ok(sim.drive && sim.car.bus)
  assert.equal(design(sim.car),mini)
  assert.equal(sim.car.work.site.ref,409)
  assert.equal(nextDeparture(sim.car.work.path.departure).start.ref,410)
  assert.equal(city.transit.find(s=>s.ref===210).e.road.name,'Carretera de Níjar')
  assert.equal(city.transit.find(s=>s.ref===349).e.road.hw,'service')
})

verify('El Surbus asistido espera detrás del semáforo de Manuel Azaña y vuelve a arrancar con el verde',async()=>{
  const { busFit }=await import('../src/bus-control.js')
  const { signalColor }=await import('../src/network.js')
  const s=game()
  s.traffic.enabled=false
  s.visit(galleryEntry(new URLSearchParams('lugar=74&vista=Conducir30')),false)
  const c=s.car,w=c.work,light=w.path.lights[0]
  assert.ok(light)
  s.time=16-light.phase
  w.s=light.d-8.5
  w.opened=false
  c.door=0
  Object.assign(c,w.path.frame(w.s))
  busFit(c,city)
  tick(s,5,{forward:1})
  assert.equal(signalColor(s.time,light.phase),'red')
  assert.equal(w.signal,'red')
  assert.equal(c.speed,0)
  assert.ok(light.d-w.s>=0 && light.d-w.s<.26)
  tick(s,4.5,{forward:1})
  assert.equal(signalColor(s.time,light.phase),'green')
  assert.ok(c.speed>1 && w.s>light.d)
  assert.equal(w.signal,null)
})

verify('Los doce coches salen desde Carrefour, conservan el modelo y pueden cruzar el túnel de lavado',async()=>{
  const {catalogue,personal}=await import('../src/body-spec.js')
  const sim=game()
  sim.traffic.enabled=false
  assert.equal(catalogue.length,12)
  for(const car of catalogue){
    sim.car.garage=car.id
    sim.visit(places[30],false)
    assert.ok(sim.nearCar)
    sim.interact()
    tick(sim,1.8)
    assert.ok(sim.drive,car.name)
    const start=at(sim.car)
    tick(sim,3.54,{forward:1})
    assert.ok(distance(at(sim.car),start)>15,car.name+' en la barrera')
    assert.equal(personal(sim.car)?.id??-1,car.id)
    sim.visit(places[77],true)
    const wash=at(sim.car)
    tick(sim,15.51,{forward:1})
    assert.equal(personal(sim.car)?.id??-1,car.id)
    assert.ok(distance(at(sim.car),wash)>24,car.name+' en el lavado')
  }
})

verify('Los cinco carriles de Alcampo admiten el coupé y la furgoneta a velocidad de maniobra',async()=>{
  const {mallOrigin,parkingDistance}=await import('../src/mall-plan.js')
  const park=city.land.carPark
  assert.ok(city.mallParking.bays>450 && city.mallParking.cars>154)
  const sim=new Simulation(city)
  const start=galleryEntry(new URLSearchParams('lugar=23&vista=Parking'))
  assert.ok(start.quickDrive)
  const [,,a]=mallOrigin
  for(const [u,v,turn] of [[28.628,136.708,0],[24.92,96.56,Math.PI],[-27.8,94.5,Math.PI],
    [-55,84.82,Math.PI/2],[-16.293,81.29,-Math.PI/2]]){
    const [x,z]=offset(mallOrigin,u,v,a)
    for(const id of [-1,7]){
      sim.car.garage=id
      sim.visit(start,false)
      assert.ok(sim.drive)
      const yaw=a+turn
      if(turn){
        Object.assign(sim.car,{x,z,yaw,travel:yaw})
        sim.fitCar()
        sim.resetCamera()
      }else assert.ok(distance(at(sim.car),[x,z])<.11)
      let under=false,elapsed=0
      while(distance(at(sim.car),[x,z])<49.25 && elapsed<10.7){
        sim.update(1/30,{forward:1})
        elapsed+=1/30
        if(parkingDistance(park,...at(sim.car))<-.51){
          under=true
          assert.ok(Math.abs(sim.car.y-park.y)<.22)
          assert.ok(sim.car.speed<5.64)
        }
        const {eye}=sim.viewpoint(1/30)
        if(parkingDistance(park,eye[0],eye[2])<0)assert.ok(eye[1]<park.y+2.42)
      }
      assert.ok(under && elapsed<10.69,[u,v,id].join(','))
    }
  }
})

verify('Las entradas de la antigua estación dejan libre la plaza y los arcos de la fuente',()=>{
  const p=city.entrances.get(27)
  assert.ok(distance(p.p,[683.86,389.77])<.03)
  const sim=new Simulation(city)
  for(const key of ['','Langle','Mercadona']){
    const option=galleryEntry(new URLSearchParams({lugar:27,vista:key}))
    sim.visit(option,false)
    assert.ok(!sim.drive && !city.collision(...at(sim.player),.332))
    assert.ok(distance(at(sim.player),[675,364])<42)
  }
  assert.ok(city.collision(...p.p,.3))
})

verify('Las cintas del Mediterráneo mueven al jugador entre plantas sin animar pasos en reposo',()=>{
  const sim=game()
  const room=city.rooms.get(23)
  sim.visit(places[23],false)
  tick(sim,3.8,{forward:1,run:true})
  assert.equal(sim.doorway?.id,23)
  const parked=at(sim.car)
  sim.interact()
  assert.equal(sim.room?.id,23)
  tick(sim,1.4,{forward:1,run:true})
  const ride=()=>{
    for(let k=0;k<41;k++){
      tick(sim,.5)
      const cam=sim.viewpoint(.5,1.74)
      assert.ok(cam.eye[1]>sim.player.y+.65)
      if(k>2)assert.ok(sim.walker.gait<.01)
    }
  }
  ride()
  assert.ok(Math.abs(sim.player.y-room.y-5.34)<.005)
  tick(sim,11/30,{right:1,run:true})
  tick(sim,1/3)
  sim.camera.yaw+=Math.PI
  tick(sim,.4,{forward:1})
  ride()
  assert.ok(Math.abs(sim.player.y-room.y)<.005)
  tick(sim,6.6,{forward:1})
  assert.equal(sim.exitDoor,0)
  sim.interact()
  assert.ok(!sim.room && !city.collision(...at(sim.player),.32))
  assert.deepEqual(at(sim.car),parked)
})

verify('Entradas, ascensores y pasarelas del Mediterráneo desde el mapa y a pie',()=>{
  const sim=game(),r=city.rooms.get(23)
  for(const vista of ['Interior','Tiendas','Cines','PlantaAlta','Ascensor','PaseoNorte']){
    sim.visit(galleryEntry(new URLSearchParams({lugar:23,vista})),false)
    if(vista==='Ascensor'||vista==='PaseoNorte'){
      tick(sim,3,{forward:1,run:true})
      assert.equal(sim.doorway?.id,23,vista)
      sim.interact()
    }
    assert.equal(sim.room?.id,23,vista)
    assert.ok(!r.blocked(...at(sim.player)),vista)
    const upstairs=vista==='Cines'||vista==='PlantaAlta'
    assert.equal(r.deck,upstairs?5.34:0)
    if(vista==='Ascensor'){
      sim.camera.yaw=r.yaw-Math.PI/2
      tick(sim,1.55,{forward:1})
      assert.equal(sim.exitDoor,2)
    }
    sim.interact()
    if(vista==='Ascensor')assert.ok(distance(at(sim.player),city.lift)<3.65)
    assert.ok(!sim.room && !city.collision(...at(sim.player),.32),vista)
  }
})

verify('Juan Rojas deja pasar por el túnel de Preferencia y las seis escaleras',()=>{
  const sim=game()
  const {x,z,yaw}=city.courts.find(b=>b.id===26)
  const point=(u,v)=>offset([x,z],u,v,yaw)
  const level=city.land.base(x,z)
  sim.visit(places[26],false)
  tick(sim,13.2,{forward:1,run:true})
  assert.ok(distance(at(sim.player),[x,z])<1.6)
  sim.visit(galleryEntry(new URLSearchParams('lugar=26&vista=TunelRojas')),false)
  tick(sim,9.96,{forward:1,run:true})
  assert.ok(distance(at(sim.player),[x,z])<2)
  for(const s of [-1,1])for(const v of [11.408,26.424,41.44]){
    sim.placeWalker(...point(33,s*v),yaw+Math.PI*.5)
    sim.resetCamera()
    tick(sim,3.54,{forward:1,run:true})
    assert.ok(sim.player.y>level+7.3)
    sim.camera.yaw=yaw-Math.PI*.5
    tick(sim,4,{forward:1,run:true})
    assert.ok(sim.player.y<level+.12)
  }
})

verify('Torrecárdenas tiene ocho accesos libres y se puede circular bajo las marquesinas',async()=>{
  const {hospitalBase}=await import('../src/hospital-plan.js')
  const sim=new Simulation(city)
  const [x,z,a]=hospitalBase,pt=(u,v)=>offset(hospitalBase,u,v,a)
  for(const vista of ['Materno','Urgencias','General','Pediatria','Ambulancias','Diagnostico','Helipuerto','']){
    const option=galleryEntry(new URLSearchParams({lugar:24,vista}))
    sim.visit(option,false)
    assert.ok(!city.collision(...at(sim.player),.32),vista)
    assert.ok(distance(at(sim.player),sim.resolve(option).access)<.1,vista)
  }
  tick(sim,8.4,{forward:1,run:true})
  assert.ok(distance(at(sim.player),pt(-68.78,24.023))<1)
  const canopy=city.land.base(...pt(18.731,61.28))+.024+3.99
  for(const [u,v,turn,length] of [[-117.23,16.26,0,45],[-8,65.432,1.5789,59]]){
    sim.visit(places[24],true)
    const start=pt(u,v),yaw=a+turn
    Object.assign(sim.car,{x:start[0],z:start[1],yaw,travel:yaw})
    sim.fitCar()
    sim.view=1
    sim.resetCamera()
    let progress=0
    for(let i=0;i<142 && progress<length;i++){
      sim.update(1/30,{forward:1})
      const {eye}=sim.viewpoint(1/30,1.77)
      const [east,south]=offset([0,0],eye[0]-x,eye[2]-z,-a)
      if(east>9 && east<28 && south>60 && south<66.4)assert.ok(eye[1]<canopy-.125)
      progress=distance(at(sim.player),start)
    }
    assert.ok(progress>length)
  }
  assert.ok(city.collision(...pt(35.483,60.152),.32))
  assert.ok(city.collision(...pt(-113.952,-18.454),.32))
})

verify('El Centro Comercial Torrecárdenas permite cruzar la galería y subir a la terraza',async()=>{
  const {torreOrigin}=await import('../src/torre-plan.js')
  const [x,z,a]=torreOrigin,pt=(u,v)=>offset(torreOrigin,u,v,a)
  const sim=new Simulation(city)
  const walk={forward:1,run:true}
  for(const vista of ['CinePlaza','CineMirador','CineTiendas','MediaMarkt','LeroyMerlin','CineSur','PaseoCine','CineEscalera']){
    const option=galleryEntry(new URLSearchParams({lugar:25,vista}))
    sim.visit(option,false)
    assert.ok(!city.collision(...at(sim.player),.32),vista)
    assert.ok(distance(at(sim.player),option.access)<.1,vista)
    if(vista==='CinePlaza')assert.equal(sim.hour,21.6)
    if(vista==='PaseoCine'||vista==='CineSur'){
      tick(sim,11.7,walk)
      assert.ok(distance(at(sim.player),vista==='PaseoCine'?pt(54.5,-37.61):pt(57.5,19.65))<1)
    }
  }
  tick(sim,5.55,walk)
  const y=city.land.base(x,z)
  assert.ok(sim.player.y>y+6.25)
  sim.camera.yaw=a
  tick(sim,4.23,walk)
  assert.ok(sim.player.y<y+.15)
  sim.visit(places[25],true)
  const start=at(sim.player)
  assert.ok(distance(start,pt(-39.25,-40))<1)
  tick(sim,4.4,{forward:1})
  assert.ok(distance(start,at(sim.player))>53)
})

verify('Los paseantes y sus carros de compra libran bancos, árboles y fuentes',async()=>{
  const {sidewalkPose}=await import('../src/paseantes.js')
  for(const path of city.promenades){
    const checks=path.people.some(p=>p[3])?[0,.54,1.27]:[0]
    for(let d=0;d<path.lap;d+=.135){
      const {x,z,yaw}=sidewalkPose(path,d)
      for(const depth of checks){
        const [u,v]=offset([x,z],0,-depth,yaw)
        assert.ok(!city.collision(u,v,.29),'Paseo en '+u+', '+v)
      }
    }
  }
})

verify('Ningún peatón comparte la ropa flexible del jugador',()=>{
  const residents=[...city.tables.flatMap(t=>t.residents),...city.promenades.flatMap(w=>w.people.map(p=>({style:p[1]})))]
  assert.ok(residents.length>40)
  for(const {style} of residents)assert.ok(style>=1 && style<=9,'Estilo '+style)
})

verify('El acceso al tenis de Los Molinos se pisa sobre la losa',()=>{
  const sim=new Simulation(city)
  sim.visit(places[62],false)
  const {x,z,y}=sim.player,step=city.stepAt(x,z)
  assert.ok(step!=null && Math.abs(y-step)<.03,y+' '+step)
})

verify('Carmen de Burgos tiene paso continuo y salidas en patinete en ambos sentidos',async()=>{
  const {alongBeach,beachU,beachV,promenadeV}=await import('../src/carmen-plan.js')
  const from=alongBeach(-975),end=alongBeach(1104)
  const route=city.net.route(from,end,false)
  const length=route.points.slice(1).reduce((s,p,i)=>s+distance(p,route.points[i]),0)
  assert.ok(length>2079 && length<2103)
  for(const p of route.points)assert.ok(Math.abs(beachV(...p)-promenadeV(beachU(...p)))<1.6)
  for(let i=-950;i<1130;i+=.327){
    for(const d of [0,1.66,3.54])assert.ok(!city.collision(...alongBeach(i,d),.325))
  }
  const sim=game()
  for(const vista of ['PatineteMar','PatineteOeste','PatineteKraus']){
    sim.visit(galleryEntry(new URLSearchParams({lugar:4,vista})),false)
    assert.ok(sim.scooter)
    const start=at(sim.player)
    tick(sim,13.3,{forward:1})
    assert.ok(distance(start,at(sim.player))>61,vista)
    assert.ok(city.net.surface(...at(sim.player),.05)?.e.road.hw==='cycleway')
  }
  sim.visit(galleryEntry(new URLSearchParams('lugar=4&vista=Arena')),false)
  const start=at(sim.player),y=sim.player.y
  tick(sim,8.3,{forward:1,run:true})
  assert.ok(distance(start,at(sim.player))>44)
  assert.ok(y-sim.player.y>.7 && !city.land.water(...at(sim.player)))
})

verify('La dirección del patinete sigue el carril del Zapillo y cede al mando del jugador',async()=>{
  const {bike}=await import('../src/carril.js')
  const s=new Simulation(city)
  s.visit(galleryEntry(new URLSearchParams('lugar=4&vista=PatineteMar')),false)
  const {scooter,car}=s
  assert.ok(s.onCycleTrack && s.switchAssist())
  const lamp=s.viewpoint(0).rider
  assert.ok(lamp.on && Math.abs(lamp.y-s.player.y-1.188)<.02)
  const lights=car.lights
  scooter.lights=false
  assert.equal(s.viewpoint(0).rider.on,false)
  assert.equal(car.lights,lights)
  let peak=0
  for(let i=0;i<30*68;i++){
    s.update(1/30,{forward:1})
    const {x,z}=s.player
    const n=city.net.nearest(x,z,{filter:bike,radius:5})
    assert.ok(n.d<n.e.road.width*.5+.048,'Curva en '+x+', '+z)
    peak=Math.max(peak,Math.abs(scooter.lean))
  }
  assert.ok(scooter.lane.progress>406 && peak>.11)
  s.update(1/30,{forward:1,right:1})
  assert.equal(scooter.lane,null)
  s.interact()
  tick(s,2.1)
  assert.ok(!s.scooter && !s.viewpoint(0).rider)
})

verify('Los vehículos, peatones y ciclistas se cruzan en Nueva Andalucía sin atravesarse',()=>{
  const sim=game()
  sim.traffic.quality=2
  sim.visit(places[48],false)
  let encounters=0,crossings=0,passes=0
  // Con la nueva disposición de los aparcamientos cambian las tandas.
  // Observar la plaza hasta que se den los tres tipos de cruce y comprobar
  // unos segundos más de circulación tras el último encuentro.
  let completos=0
  for(let i=0;i<20*480;i++){
    if(encounters && crossings && passes && ++completos>20*5 && i>=20*70)break
    sim.update(1/20)
    const {cars:motors,peds,riders,strollers}=sim.traffic
    const cars=motors.filter(a=>distance(at(a),at(sim.player))<80)
    for(let j=0;j<cars.length;j++)for(let k=0;k<j;k++){
      const a=cars[j],b=cars[k]
      if(distance(at(a),at(b))>(a.bus||b.bus?27:6))continue
      for(const u of vehicleParts(a))for(const v of vehicleParts(b)){
        const hit=contact(u,v,.7)
        if(!hit)continue
        assert.ok(hit.gap>=-.7001,'Cruce de '+a.id+' y '+b.id+' en '+at(a))
        if(Math.abs(Math.cos(a.yaw-b.yaw))<.96)encounters++
      }
    }
    const people=[
      ...peds.map(p=>[p,[person(p)]]),
      ...strollers.list.map(p=>[p,strollerParts(p)]),
      ...riders.list.map(p=>[p,[twoWheels(p,p.cycle)]])
    ]
    for(const [a,body] of [...people,...cars.map(v=>[v,vehicleParts(v)])]){
      for(const parked of city.parkedCars.cell(a.x,a.z)){
        if(parked.departed || Math.hypot(a.x-parked.x,a.z-parked.z)>(a.bus?16:5.1))continue
        const [other]=vehicleParts(parked)
        assert.ok(!body.some(u=>contact(u,other)),'Coche aparcado en '+at(parked)+' y paso por '+at(a))
      }
    }
    for(let j=0;j<people.length;j++){
      const [a,body]=people[j]
      for(const car of cars){
        const range=car.bus?15:4.7
        if(Math.abs(car.x-a.x)>range || Math.abs(car.z-a.z)>range)continue
        for(const v of vehicleParts(car))for(const u of body){
          const hit=contact(v,u,.48)
          if(!hit)continue
          assert.ok(hit.gap>=-.4801,'Vehículo '+car.id+' y peatón o ciclista en '+at(a))
          passes++
        }
      }
      for(let k=0;k<j;k++){
        const [b,other]=people[k]
        if(Math.abs(a.x-b.x)>3 || Math.abs(a.z-b.z)>3)continue
        for(const u of body)for(const v of other){
          const hit=contact(u,v,.35)
          if(!hit)continue
          assert.ok(hit.gap>=-.3501,'Paso compartido en '+at(a)+' y '+at(b))
          if(a.cycle || b.cycle)crossings++
        }
      }
    }
  }
  assert.ok(encounters>0 && crossings>0 && passes>0,JSON.stringify({encounters,crossings,passes}))
})

verify('En la plaza de Barcelona la bici deja terminar el giro del coche y sigue por su carril',()=>{
  const sim=game()
  sim.traffic.quality=2
  sim.visit(places[27],false)
  // La cola puede encadenar varios giros. Mantenemos el límite para
  // ceder el paso y medimos aparte lo que tarda en retomar el carril
  // cuando ya ha pasado el último coche.
  const limite=30*18,reanudar=30*4
  let stopped=false,passed=false,where,turning,ultimo
  for(let i=0;i<limite+reanudar;i++){
    sim.update(1/30,{})
    for(const a of sim.traffic.riders.list)if(a.cycle){
      for(const v of sim.traffic.cars)if(distance(at(a),at(v))<(v.bus?14:5)){
        assert.ok(riderGap(v,a)>.09,'Espacio para terminar la maniobra en '+at(a))
      }
      if(!stopped && a.cycle.apoyo>.965 && (a.crossing || a.waitFor)){
        stopped=true;turning=a;where=at(a)
      }
      if(a!==turning || passed)continue
      if(a.crossing || a.waitFor){
        assert.ok(i<limite,'La bici sigue cediendo el paso al terminar la maniobra')
        ultimo=i
      }else if(a.speed>3 && a.cycle.apoyo<.02 && distance(where,at(a))>8){
        assert.ok(i-ultimo<=reanudar,'La bici tarda en volver al carril')
        passed=true
      }
    }
  }
  assert.ok(stopped && passed)
})

verify('El patinete asistido frena al final del carril sin circular marcha atrás',()=>{
  const s=new Simulation(city)
  s.visit(places[76],false)
  assert.ok(s.switchAssist())
  tick(s,118,{forward:1})
  const {lane,speed}=s.scooter
  assert.ok(lane.end && lane.progress>585)
  assert.equal(speed,0)
  assert.ok(lane.total-lane.progress<1.6)
  tick(s,1.3,{forward:-1})
  assert.ok(!s.scooter.lane && s.scooter.speed<0)
})

verify('La salida de noche del Zapillo abre el carril en primera persona y funciona el timbre',()=>{
  const sim=game()
  const night=otherViews(places[4],city,sim.traffic).find(v=>v.name.includes('Patinete de noche'))
  assert.ok(night)
  sim.visit(night.place,false)
  const {player:p,scooter,car}=sim
  assert.ok(sim.view===2 && sim.hour>21 && scooter.lane && sim.viewpoint(0).inside)
  const [x,z]=offset([p.x,p.z],.12,-4,p.yaw)
  const near={x,z},behind={x:p.x,z:p.z},far={x:x+23,z}
  sim.traffic.peds=[near,behind,far]
  sim.traffic.riders.bell(p,car)
  assert.ok(near.evade>.2)
  assert.ok(!behind.evade && !far.evade)
})

verify('Las entradas de la biblioteca se comunican por el vestíbulo y el patio',async()=>{
  const {libraryFrame:[x,z,a]}=await import('../src/ual-biblioteca.js')
  const s=game(),v=()=>offset([0,0],s.player.x-x,s.player.z-z,-a)[1]
  s.visit(galleryEntry(new URLSearchParams('lugar=19&vista=Biblioteca')),false)
  const base=s.player.y
  assert.ok(v()>57)
  tick(s,12,{forward:1})
  assert.equal(city.hallAt(...at(s.player))?.name,'Biblioteca Nicolás Salmerón')
  assert.ok(s.player.y>base+.975)
  tick(s,15,{forward:1})
  assert.ok(Math.abs(v())<6 && !city.hallAt(...at(s.player)))
  tick(s,15,{forward:1})
  assert.equal(city.hallAt(...at(s.player))?.name,'Biblioteca Nicolás Salmerón')
  tick(s,12,{forward:1})
  assert.ok(v() < -50 && s.player.y<base+.6)
})

verify('El campus permite subir a las dos líneas y recorrer el carril del litoral',()=>{
  const s=game(),visit=vista=>s.visit(galleryEntry(new URLSearchParams({lugar:19,vista})),false)
  for(const item of otherViews(places[19],city,s.traffic)){
    if(!item.place.variant)continue
    s.visit(item.place,false)
    assert.ok(distance(at(s.player),item.place.access)<.05,item.name)
  }
  for(const line of [19,11]){
    visit('Surbus'+line)
    assert.equal(s.passenger.vehicle.line,line)
    visit('Conducir'+line)
    assert.ok(s.drive && s.car.line===line)
  }
  visit('PatineteUAL')
  assert.ok(s.scooter && s.onCycleTrack && s.switchAssist())
  tick(s,20,{forward:1})
  assert.ok(s.scooter.lane.progress>65 && s.onCycleTrack)
})

verify('Los locales y portales de Manuel Azaña se buscan sin tildes y tienen acceso desde la vía',async()=>{
  const {addressEntry,directory,shopAccess,localMatches}=await import('../src/map-fronts.js')
  const s=new Simulation(city),start=at(s.player)
  assert.ok(directory(city).filter(t=>!t.door).length>1350)
  assert.ok(directory(city).filter(t=>t.door).length>2300)
  const pharmacy=addressEntry(city,'farmacia manuel azana',start)
  assert.equal(pharmacy.premise.kind,'pharmacy')
  assert.equal(pharmacy.premise.street,'Calle Manuel Azaña')
  assert.equal(addressEntry(city,'Manuel Azaña 127',start).premise.number,'127')
  const found=localMatches(city,['manuel','azana'],start)
  assert.ok(found.length>25)
  for(const item of found){
    shopAccess(city,item)
    assert.ok(item.carAccess && distance(item.carAccess,item.face)<45,item.name)
    assert.ok(s.visit(item,false))
    assert.ok(distance(at(s.player),item.access)<.02,item.name)
    const d=distance(item.face,item.access)
    assert.ok(d<10 && d>.45,item.name)
    for(let i=.461;i<d;i+=.31)assert.ok(!city.buildingAt(...along(item.face,item.access,i/d),.123),item.name)
    assert.ok(s.visit(item,true) && s.drive)
    assert.ok(distance(at(s.car),item.face)<48,item.name)
  }
})

verify('Los portales y los comercios del plano tienen salida a la calle sin atravesar patios cerrados',async()=>{
  const {directory,shopAccess}=await import('../src/map-fronts.js')
  const {accessWalk}=await import('../src/acceso-pie.js')
  const {walkLevel}=await import('../src/suelo.js')
  const puertas=directory(city)
  assert.ok(puertas.length>=4316)
  for(const entry of puertas){
    const item=shopAccess(city,entry)
    const {name,access}=item
    assert.ok(access && !city.collision(...access,.316),name)
    const via=accessWalk(city,item)
    if(!via){
      assert.ok(city.net.nearest(...access,{walk:true,radius:1})?.d<.061,name)
      continue
    }
    const {points}=via
    assert.ok(distance(points.at(-1),access)<.051,name)
    assert.ok(city.net.nearest(...points[0],{walk:true,radius:1})?.d<.015,name)
    let y=walkLevel(city,...points[0])
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],n=Math.ceil(distance(a,b)/.126)
      for(let j=0;j<=n;j++){
        const q=along(a,b,j/n),nivel=walkLevel(city,...q)
        assert.equal(city.collision(...q,.316),null,name)
        assert.ok(Math.abs(y-nivel)<.22,name)
        y=nivel
      }
    }
  }
})

verify('El patinete de Carrefour sale del soporte y conserva el color al volver a subir',async()=>{
  const {parkingPoints}=await import('../src/patinetes.js')
  const s=game(),points=parkingPoints(city)
  assert.ok(points.length>130)
  s.visit(galleryEntry(new URLSearchParams('lugar=30&vista=Recogida')),false)
  const ride=s.nearbyRide
  assert.ok(ride && distance([ride.x,ride.z],at(s.player))<2.8 && !s.nearCar)
  s.interact()
  assert.equal(s.scooter.finish,ride.finish)
  assert.equal(s.viewpoint().emptyDock,ride.dock)
  // Parar antes de la puerta del hipermercado, que tiene prioridad sobre el patinete.
  tick(s,1.6,{forward:1})
  s.interact()
  tick(s,2.1)
  assert.ok(!s.scooter && s.parkedRide)
  assert.equal(s.nearbyRide,s.parkedRide)
  assert.equal(s.viewpoint().emptyDock,ride.dock)
  s.interact()
  assert.ok(s.scooter && !s.parkedRide)
  assert.equal(s.scooter.finish,ride.finish)
  s.visit(places[30],false)
  assert.ok(!s.scooter && !s.parkedRide)
  assert.equal(s.viewpoint().emptyDock,undefined)
})

verify('Cada acceso de patinetes deja sitio para salir con tráfico, incluso junto al Surbus',async()=>{
  const {parkingPoints}=await import('../src/patinetes.js')
  const s=game()
  for(const station of parkingPoints(city)){
    assert.ok(s.visit(station,false),station.name)
    assert.equal(s.nearbyRide?.dock,station.dock,station.name)
    s.interact()
    assert.equal(s.scooter?.dock,station.dock,station.name)
    assert.ok(!s.passenger && !s.drive)
  }
})

verify('La terraza de Hazaña deja un paso continuo desde el banco a lo largo de los escaparates',async()=>{
  const {addressEntry}=await import('../src/map-fronts.js')
  const s=game()
  s.visit(places[43],false)
  const start=at(s.player)
  const shop=addressEntry(city,'Manuel Azaña 119',start)
  assert.equal(shop.name,'Cafetería Hazaña')
  assert.ok(city.streetProps.filter(p=>p.diagonal).length>20)
  tick(s,10,{forward:1,run:true})
  assert.ok(distance(start,at(s.player))>56)
  for(const name of ['Escaparates','Terraza','Diagonal','Panaderia']){
    const v=galleryEntry(new URLSearchParams({lugar:43,vista:name}))
    assert.equal(v.variant,name)
    assert.equal(city.collision(...v.access,.378),null)
    s.visit(v,false)
    assert.ok(distance(v.access,at(s.player))<.5)
  }
})

verify('Manuel Azaña conecta a pie con el Generalife y permite buscar la oficina del INSS',async()=>{
  const {generalifeOrigin:o,passage}=await import('../src/generalife-plan.js')
  const {addressEntry}=await import('../src/map-fronts.js')
  const sim=game()
  const address=addressEntry(city,'INSS',at(sim.player))
  assert.equal(address.premise.number,'14')
  assert.equal(address.premise.street,'Calle Manuel Azaña')
  assert.ok(sim.visit(address,false))
  assert.ok(distance(at(sim.player),address.face)<6.4)
  const door=galleryEntry(new URLSearchParams('lugar=43&vista=Generalife'))
  assert.ok(sim.visit(door,false))
  assert.ok(distance(at(sim.player),door.access)<.01)
  for(let i=0;i<30*5.96;i++){
    sim.update(1/30,{forward:1,run:true})
    const p=sim.player
    const [u,v]=offset([0,0],p.x-o[0],p.z-o[1],-o[2])
    if(v<-4 && v>-25){
      assert.ok(Math.abs(u-passage)<.22)
      assert.ok(sim.viewpoint(1/30,1.8).eye[1]<28.36)
    }
  }
  assert.ok(distance(door.access,at(sim.player))>32.2)
})

verify('El patinete tiene gálibo en los dos sentidos de las vías ciclistas',async()=>{
  const {bike,laneOffset}=await import('../src/carril.js')
  for(const e of city.net.edges){
    if(!bike(e))continue
    for(const dir of e.road.oneway?[1]:[-1,1]){
      const n=Math.ceil(e.len/.205)
      for(let i=0;i<=n;++i){
        const p=offset(along(e.a,e.b,i/n),dir*laneOffset(e),0,e.yaw)
        if(city.collision(...p,.355))assert.fail('Obstáculo en el carril '+e.id+' a la altura de '+p)
      }
    }
  }
})

verify('El carril asistido de Manuel Azaña mantiene el GPS hasta la explanada sur del Estadio',()=>{
  const sim=new Simulation(city)
  const cases=[
    [43,'PatineteAzana',2082,[2560,170]],
    [43,'PatineteGeneralife',789,[1493,-1]],
    [30,'PatineteEstadio',2284,[2560,170]]
  ]
  for(const [lugar,vista,meters,last] of cases){
    assert.ok(sim.visit(galleryEntry(new URLSearchParams({lugar,vista})),false))
    const {lane}=sim.scooter
    assert.ok(lane && !lane.end)
    assert.ok(!sim.viewpoint().hideActor)
    assert.ok(Math.abs(sim.remaining-meters)<15)
    assert.ok(distance(sim.goal.p,last)<5)
    let i=0
    while(!lane.end && i++<30*410){
      sim.update(1/30,{forward:1})
      if(lane.total-lane.progress>20)assert.ok(sim.goal && sim.route)
    }
    assert.ok(lane.end && lane.progress>meters-5)
    assert.ok(distance(at(sim.player),last)<5)
    assert.equal(sim.goal,null)
    sim.interact()
    tick(sim,1.21)
  }
})

verify('Las llegadas en coche enseñan el vehículo entero y Cuevas del Pecho mira a la ladera',()=>{
  const sim=new Simulation(city)
  for(const id of [0,40,41,56]){
    assert.ok(sim.visit(places[id],true))
    const {eye}=sim.viewpoint(),p=sim.player
    assert.ok(distance([eye[0],eye[2]],at(p))>5,places[id].name)
  }
  assert.ok(sim.visit(places.find(p=>p.name==='Cuevas del Pecho'),false))
  assert.ok(distance(at(sim.player),[-889,-97])<4)
})

verify('La cámara aérea mantiene el viaje y evita los tejados en todos los encuadres',()=>{
  const sim=game()
  sim.visit(places[9],false)
  const p={...sim.player},hour=sim.hour,yaw=sim.camera.yaw,time=sim.time
  assert.ok(panoramas.size>=38)
  for(const [id,preset] of panoramas){
    const place=sim.resolve(places[id])
    const camera=new AirCamera(city,airStart(sim,place),hour)
    assert.deepEqual(camera.start,preset,place.name)
    const start=camera.viewpoint()
    assert.ok(start.aerial && start.altitude>1)
    assert.ok(!camera.moved)
    camera.orbit=true
    camera.hour=22.25
    for(let i=0;i<60;i++){
      camera.step(.1,{})
      const {eye,target,yaw,altitude,radius,fov}=camera.viewpoint(.48,.1)
      assert.ok([...eye,...target,yaw,altitude,radius,fov].every(Number.isFinite),place.name)
      assert.ok(eye[1]>roofLevel(city,eye[0],eye[2]))
    }
    const before=camera.pitch
    camera.overhead()
    const {eye,target,radius}=camera.viewpoint()
    assert.ok(Math.hypot(eye[0]-target[0],eye[2]-target[2])<radius*.005)
    camera.overhead()
    assert.equal(before,camera.pitch)
    camera.step(.2,{forward:1,right:1,rise:1,fast:true})
    assert.ok(camera.moved)
    camera.zoom(.001)
    assert.ok(camera.radius>=5)
    camera.zoom(1e6)
    assert.ok(camera.radius<500)
    camera.reset()
    assert.equal(camera.hour,22.25)
    assert.ok(!camera.moved && !camera.orbit)
    assert.deepEqual(camera.viewpoint().eye,start.eye)
    for(const drive of [false,true])assert.ok(city.safeSpawn(preset[0],preset[1],drive),place.name)
  }
  assert.deepEqual(sim.player,p)
  assert.equal(sim.camera.yaw,yaw)
  assert.equal(sim.hour,hour)
  assert.equal(sim.time,time)
})

import { racePose, athletes, trialTime } from '../src/cronometro.js'
import { inner, width, lapLength, runningPosition } from '../src/sports-plan.js'

const tripFromMap=(id,key)=>galleryEntry(new URLSearchParams({lugar:id,vista:key}))

verify('La barrera de Tribuna deja entrar en coche y se llega por el paseo a la tienda del Estadio',()=>{
  const sim=game()
  const gate=city.venueGate
  assert.ok(sim.visit(tripFromMap(9,'Barrera'),false))
  assert.ok(sim.drive)
  const start=at(sim.car)
  const axis=()=>offset([0,0],sim.car.x-2545,sim.car.z+4,-.055)
  tick(sim,1.52,{forward:1})
  assert.ok(gate.height>.9)
  tick(sim,3.54,{forward:1})
  assert.ok(distance(start,at(sim.car))>77)
  const [u,v]=axis()
  assert.ok(Math.abs(v)<1 && u>-92 && u<-85)
  assert.ok(sim.visit(tripFromMap(9,'ParkingEstadio'),false))
  assert.ok(sim.drive)
  const entrance=at(sim.car)
  tick(sim,4.4,{forward:1})
  assert.ok(distance(entrance,at(sim.car))>59)
  assert.ok(gate.height<.06)
  assert.ok(sim.visit(tripFromMap(9,'TiendaEstadio'),false))
  assert.ok(!sim.drive)
  const old=sim.player.y
  tick(sim,3.15,{forward:1,run:true})
  const shop=[2426.01,-48.33]
  assert.ok(distance(at(sim.player),shop)<1)
  assert.ok(sim.player.y>old+.36)
  assert.equal(city.collision(...at(sim.player),.322),null)
  assert.ok(sim.visit(tripFromMap(9,'Marcador'),false))
  assert.ok(sim.hour>21)
})
verify('Se puede subir por las catorce escaleras del Palacio y transitar entre sus sectores',()=>{
  const sim=new Simulation(city)
  const hall=city.halls.find(o=>o.skylight)
  const point=(u,v)=>offset([hall.x,hall.z],u,v,Math.atan2(hall.sin,hall.cos))
  for(const s of [-1,1]){
    for(let i=-3;i<=3;i++){
      const v=i*12.7,yaw=Math.atan2(hall.sin,hall.cos)+s*Math.PI*.5
      sim.placeWalker(...point(13*s,v),yaw)
      sim.resetCamera()
      const steps=new Set()
      // Include the acceleration from rest before checking the landing.
      for(let j=0;j<155;j++){
        sim.update(.025,{run:true,forward:1})
        const atStep=city.stepAt(...at(sim.player))
        if(atStep!=null)steps.add(atStep.toFixed(2))
      }
      assert.equal(steps.size,32)
      assert.ok(Math.abs(sim.player.y-hall.y-7.232)<.012)
      assert.ok(distance(at(sim.player),point(34.15*s,v))<.31)
    }
    for(let v=-44;v<=44;v+=.19){
      const xy=point(33.64*s,v)
      assert.equal(city.collision(...xy,.42),null)
      assert.ok(city.stepAt(...xy)>hall.y+7.2)
    }
  }
  assert.ok(sim.visit(tripFromMap(37,'PalcoJuegos'),false))
  assert.ok(sim.player.y>hall.y+7.2)
  assert.ok(sim.visit(places[37],false))
  tick(sim,14.4,{run:true,forward:1})
  assert.ok(distance(at(sim.player),[hall.x,hall.z])<6)
})
verify('El Anexo deja libres las ocho calles y la subida a las gradas entre los dos bloques de asientos',()=>{
  const t=city.track
  for(let lane=1;lane<=8;lane++){
    const lap=lapLength(inner+(lane-.5)*width)
    for(let d=0;d<lap;d+=.247){
      const p=runningPosition(t,d,lane)
      assert.equal(city.collision(p.x,p.z,.433),null,'Calle '+lane+' en '+d)
    }
  }
  const sim=new Simulation(city)
  sim.visit(tripFromMap(36,'PistaGrada'),false)
  tick(sim,2.6,{run:true,forward:1})
  assert.ok(sim.player.y>t.y+1.79)
  assert.ok(distance(at(sim.player),offset([t.x,t.z],-55.99,0,t.yaw))<.366)
})
verify('Los tiempos de la recta y de la vuelta se miden desde el primer paso y se paran en meta en ambas pistas',()=>{
  const sim=new Simulation(city)
  for(const id of [36,70])for(const key of ['Cien','Vuelta']){
    const meters=key==='Cien'?100:400,track=id===36?city.track:city.campra
    assert.ok(sim.visit(tripFromMap(id,key),false))
    const session=sim.training
    assert.equal(session.meters,meters)
    const begin=at(sim.player)
    tick(sim,.363)
    assert.equal(session.time,0)
    assert.equal(athletes(session).length,4)
    for(let i=0;i<2300 && !session.finish;i++){
      sim.update(1/30,{run:true,forward:1})
      assert.equal(sim.training,session)
    }
    assert.ok(session.finish)
    assert.equal(session.progress,meters)
    const end=racePose(track,meters,meters)
    assert.ok(distance(at(sim.player),at(end))<.02)
    assert.ok(Math.abs(distance(begin,at(end))-(meters===100?100:0))<.01)
    assert.equal(session.split,meters===100?0:3)
    const seconds=session.time
    assert.ok(Math.abs(seconds-meters/5.89)<.156)
    tick(sim,.6)
    assert.equal(session.time,seconds)
    assert.ok(sim.switchAssist())
    assert.equal(sim.training.progress,0)
    sim.update(.06,{right:1})
    assert.equal(sim.training,null)
  }
  assert.equal(trialTime(60.938),'1:00,94')
})

import { courtPoint } from '../src/baloncesto.js'
import { cleanRoute, snapshot, restorable } from '../src/partida.js'

verify('La vista aérea congela la jugada sin mover la partida ni activar el diálogo',()=>{
  const sim=game()
  tick(sim,1.8)
  const start=[...at(sim.player),sim.time],panel=Object.create(AirPanel.prototype)
  panel.sim=sim
  for(const [spot,count,balls] of [[city.adela,1,1],[city.pickup,4,1],[sim.sports.runner,1,0]]){
    const p=at(spot)
    panel.camera=new AirCamera(city,airStart(sim,{p}),sim.hour)
    const {eye,target}=panel.camera.viewpoint(.48)
    assert.ok(eye[1]>roofLevel(city,eye[0],eye[2]))
    assert.deepEqual([target[0],target[2]],p)
    const {near,sports}=panel.context()
    assert.ok(!near)
    assert.notEqual(sports,sim.sports)
    assert.equal(sports.actors.length,count)
    assert.equal(sports.balls.length,balls)
    assert.deepEqual([...at(sim.player),sim.time],start)
    assert.equal(sim.sports.actors.length,0)
    assert.equal(sim.neighbours.message,null)
  }
})

verify('La animación de carrera recorre 400 m y deja libre la calle al cronometrar una vuelta',()=>{
  const sim=new Simulation(city),s=sim.sports,a=s.runner
  const start=at(a),period=400/a.speed
  sim.target(places[36])
  const gps=sim.goal
  let length=0,previous=start
  for(let i=1;i<=2000;i++){
    sim.time=i*period/2000
    s.update(sim)
    const q=racePose(city.track,400,a.meters)
    assert.ok(distance(at(q),at(a))<.0001)
    assert.ok(!city.collision(a.x,a.z,.24))
    assert.equal(sim.goal,gps)
    length+=distance(previous,at(a))
    previous=at(a)
  }
  assert.ok(Math.abs(length-400)<.005)
  assert.ok(distance(at(a),start)<.0001)
  for(let i=0;i<32;i++){
    sim.time=i*period/32
    s.update(sim)
    assert.ok(sim.travel(...offset(at(a),2.25,0,a.yaw),false))
    sim.update(1/60)
    assert.equal(sim.neighbours.near,a)
    assert.equal(sim.neighbours.contact,null)
    assert.equal(sim.neighbours.message,null)
  }
  sim.visit(tripFromMap(36,'Vuelta'),false)
  assert.ok(!s.actors.includes(a))
  sim.update(.03)
  assert.ok(!s.actors.includes(a))
  assert.ok(sim.visit(places[36],false))
  assert.ok(s.actors.includes(a))
})

verify('El diálogo de la cancha se activa al acercarse y se repite al volver desde la banda',()=>{
  const heard=[],sim=new Simulation(city,{event:(...args)=>{
    if(args[0]==='greet')heard.push(args)
  }})
  const {sports:s,neighbours:f}=sim
  assert.equal(city.courts.filter(c=>c.kind==='street').length,2)
  assert.ok(sim.travel(...courtPoint(city.adela,4.18,7),false))
  assert.equal(s.shooter.y,sim.groundY(s.shooter.x,s.shooter.z))
  assert.ok(distance(at(s.shooter),at(city.adela))<40)
  assert.equal(s.team.length,4)
  assert.equal(new Set(s.team.map(a=>a.style)).size,4)
  const p=courtPoint(city.pickup,4.18,9)
  assert.ok(sim.visit({p,face:courtPoint(city.pickup,3.68,0)},false))
  tick(sim,.1)
  assert.equal(f.near,s.team[0])
  assert.equal(f.message,null)
  tick(sim,2,{forward:1})
  tick(sim,.35)
  assert.equal(f.contact,s.team[0])
  assert.ok(f.message.who.entry.voice)
  assert.equal(f.zoom,0)
  assert.match(sim.location.name,/ferial/)
  tick(sim,21)
  assert.deepEqual(heard,[['greet']])
  assert.equal(f.message,null)
  assert.ok(f.greet(sim,true))
  assert.equal(f.message.who,s.team[0])
  tick(sim,3,{forward:-1})
  assert.equal(f.contact,null)
  tick(sim,3,{forward:1})
  assert.equal(f.message?.who,s.team[0])
  assert.equal(heard.length,3)
})

verify('Una conversación en la acera permite repetir la frase y no genera una ficha ni un destino',()=>{
  const heard=[],sim=new Simulation(city,{event:(...args)=>{
    if(args[0]==='greet')heard.push(args)
  }})
  const f=sim.neighbours
  assert.equal(sim.walker.gesture,0)
  const ids=new Set()
  for(const a of f.cast){
    const {p,toward,line,style}=a.entry
    assert.ok(!city.collision(...p,.312))
    assert.ok(!city.collision(...toward,.32))
    assert.ok(distance(p,toward)>5.2)
    assert.ok(!ids.has(style))
    ids.add(style)
    assert.ok(sim.visit({p:toward,face:p},false))
    tick(sim,.1)
    assert.equal(f.near,a)
    assert.equal(f.contact,null)
    assert.equal(f.greet(sim,true),false)
    tick(sim,2,{forward:1})
    tick(sim,.647)
    assert.equal(f.contact,a)
    assert.ok(line)
    assert.equal(f.message.who.entry.line,line)
    assert.equal(f.message.who.entry.name,undefined)
    assert.deepEqual(heard.at(-1),['greet'])
    assert.ok(f.contact.gesture>.45)
    assert.ok(sim.viewpoint(.016,1.77).talking)
    assert.equal(f.greet(sim,true),true)
    assert.deepEqual(heard.at(-1),['greet'])
    assert.equal(snapshot(sim).gps,undefined)
    assert.equal(sim.goal,null)
    tick(sim,7.2)
    assert.equal(f.message,null)
    assert.equal(f.contact.gesture,0)
    assert.equal(sim.walker.gesture,0)
    tick(sim,1.6,{forward:1})
    assert.ok(distance(at(sim.player),p)>.641)
    assert.equal(f.contact,a)
    tick(sim,3.8,{forward:-1})
    assert.equal(f.contact,null)
    assert.equal(f.greet(sim,true),false)
  }
  assert.deepEqual(ids,new Set([10,11,12,13,16]))
  assert.equal(heard.length,2*ids.size)
  sim.visit(places[30],false)
  tick(sim,.1)
  assert.equal(f.near,null)
  assert.equal(f.message,null)
  assert.ok(sim.nearCar)
})

verify('Al caminar hacia el arco del IES Bahía de Almería el autor saluda una sola vez y deja pasar',()=>{
  const heard=[]
  const sim=new Simulation(city,{event:name=>{if(name==='greet')heard.push(name)}})
  assert.ok(sim.visit(places[42],false))
  const start=at(sim.player),f=sim.neighbours
  tick(sim,.5)
  assert.equal(f.message,null)
  tick(sim,1.9,{forward:1})
  const {entry}=f.message.who
  assert.equal(entry.style,16)
  assert.equal(entry.line,'¡Espero que estés disfrutando del juego!')
  assert.equal(entry.voice,'bienvenida')
  assert.equal(f.contact,f.message.who)
  tick(sim,4,{forward:1})
  assert.ok(distance(at(sim.player),start)>10)
  assert.equal(f.contact,null)
  assert.deepEqual(heard,['greet'])
})

verify('La migración del GPS elimina únicamente las etiquetas obsoletas de la partida anterior',()=>{
  const sim=game()
  sim.distanceWalked=35
  sim.distanceDriven=488
  const original=snapshot(sim)
  const host=sim.neighbours.cast.find(p=>p.style===16)
  for(const p of sim.neighbours.cast.filter(p=>p!==host)){
    sim.goal={p:at(p),name:'Destino antiguo'}
    const saved=snapshot(sim)
    assert.ok(saved.gps)
    assert.deepEqual(cleanRoute(saved,sim),original)
    const restored=restorable(cleanRoute(saved,sim),city.map)
    assert.equal(restored.goal,null)
    assert.deepEqual(at(restored.walker),at(original.walker))
    assert.equal(restored.distanceWalked,35)
    assert.equal(restored.distanceDriven,488)
  }
  for(const goal of [{p:[10,20],name:'Calle Real'},{p:at(host),name:'Mi punto de encuentro'},places[36],null]){
    sim.goal=goal
    const saved=snapshot(sim)
    assert.equal(cleanRoute(saved,sim),saved)
  }
})

checkDistricts(verify,city,world,'Mapa incluido')
checkTrenTuristico(verify,city,'Mapa incluido')
checkCentrosComerciales(verify,city,world,'Mapa incluido')
checkFerrocarril(verify,city)
checkPlaza(verify,city,world)
checkRooms(verify,city)
checkCatedral(verify,city,world)
checkSolis(verify,city)
checkGravina(verify,city)
checkAlmanzor(verify,city,world)
checkParatas(verify,city)

verify('El claustro permite dar la vuelta por las cuatro galerías y regresar a la ronda',()=>{
  const sim=new Simulation(city)
  const {point:p,level,steps}=city.cloister
  const entry=otherViews(places[3],city).find(q=>q.place.variant==='Claustro')
  assert.ok(entry && sim.visit(entry.place,false))
  assert.ok(distance(at(sim.player),entry.place.access)<.01)
  assert.equal(sim.walker.y,level)
  assert.ok(city.collision(...p(31.041,24.329),.35))
  const path=[[0,28.17],[0,11.063],[-13.328,11.063],[-13.328,-19.646],
    [13.17,-19.646],[13.17,19.561],[3.126,19.561],[3.126,11.063],[0,11.063],[0,27.452]]
  for(const hz of [20,60]){
    assert.ok(sim.travel(...p(...path[0]),false))
    for(let i=1;i<path.length;i++){
      const end=p(...path[i]),heights=new Set()
      for(let j=0;j<20*hz && distance(at(sim.player),end)>.118;j++){
        sim.camera.yaw=heading(at(sim.player),end)
        sim.update(1/hz,{forward:1})
        const y=city.stepAt(...at(sim.player))
        if(y!=null){
          heights.add(y)
          assert.ok(y>city.land.triangleHeight(...at(sim.player)))
        }
        assert.ok(sim.viewpoint(1/hz).eye.every(Number.isFinite))
      }
      assert.ok(distance(at(sim.player),end)<.12)
      for(let j=0;j<hz;j++)sim.update(1/hz,{})
      if(i===1 || i===path.length-1)assert.equal(heights.size,steps)
      else assert.deepEqual([...heights],[level])
    }
  }
})

verify('En Ciudad Jardín el pórtico continúa las aceras y permite subir los tres peldaños por los lados',()=>{
  const sim=new Simulation(city)
  const angle=.27286287,origin=[947.02,875.9]
  const point=(x,z)=>offset(origin,x,z,angle)
  assert.ok(city.bells && distance([city.bells.x,city.bells.z],point(-6,-4))<1)
  const options=otherViews(districtEntry('Ciudad Jardín'),city)
  assert.ok(options.some(q=>q.place.corner==='Portico'))
  for(const hz of [20,60,120]){
    for(const [x,z,turn] of [[-13,5.786,0],[2.43,5.68,0],[13,5.786,0],[-14.68,1.56,Math.PI/2],[15.27,1.633,-Math.PI/2]]){
      sim.visit(districtEntry('Ciudad Jardín'),false)
      sim.placeWalker(...point(x,z),angle+turn)
      sim.resetCamera()
      const high=new Set()
      for(let i=0;i<2*hz;i++){
        const pos=at(sim.walker)
        high.add(city.stepAt(...pos))
        assert.ok(!city.collision(...pos,.31))
        sim.update(1/hz,{forward:1,run:true})
      }
      assert.equal(high.size,4)
      const heights=[...high]
      for(let i=1;i<4;i++)assert.ok(Math.abs(heights[i]-heights[i-1]-.151)<.001)
      assert.ok(distance(at(sim.walker),point(x,z))>(turn?8:5.23))
    }
  }
})

verify('Los interiores de barrio admiten entrada desde la calle, vistas animadas y salida a pie',()=>{
  const sim=new Simulation(city)
  for(const [name,id] of [['Centro',districtRooms.theatre],['Altamira',districtRooms.museum],
    ['Casco histórico',districtRooms.guitar],
    ['Barrio Alto',districtRooms.cistern],['El Puche',districtRooms.mill]]){
    const visit=districtEntry(name),room=city.rooms.get(id)
    assert.ok(sim.visit(visit,false),name)
    assert.equal(sim.resolve(visit).roomId,id)
    for(let i=0;i<600 && !sim.doorway;i++)sim.update(1/60,{forward:1,run:true})
    assert.equal(sim.doorway,room,name)
    assert.ok(sim.interact())
    assert.equal(sim.room,room)
    assert.ok(!sim.found.has(id))
    for(const mesh of [room.mesh,room.roof,room.glazing,room.tiles,...(room.mobiles||[]).map(o=>o.mesh)]){
      if(!mesh)continue
      for(let j=0;j<mesh.n;j++){
        const k=j*7,f=mesh.floats
        if(![f[k],f[k+1],f[k+2],f[k+5],f[k+6]].every(Number.isFinite))assert.fail(name+' · vértice '+j)
      }
    }
    if(id===districtRooms.cistern){
      assert.ok(room.pool<0)
      assert.ok(room.blocked(...room.point(7,0),.32))
      assert.ok(!room.blocked(...room.point(0,0),.32))
    }else{
      const motions=(room.mobiles||room.handle).filter(o=>o.motion)
      assert.ok(motions.length>=7)
      let moving=0
      for(const {motion} of motions){
        const a=motion(3.43)
        assert.ok(a.every(Number.isFinite))
        const b=motion(23.37)
        if(a.some((v,i)=>Math.abs(v-b[i])>.0001))moving++
        assert.deepEqual(motion(3.43),a)
      }
      assert.ok(moving>2)
    }
    assert.ok(sim.interact())
    assert.ok(!sim.room && !city.collision(...at(sim.player),.359),name)
  }
})

verify('En El Puche la compuerta actúa por proximidad y no comparte el giro entre partidas o cámaras',()=>{
  const sim=new Simulation(city),other=new Simulation(city),name='El Puche'
  const options=otherViews(districtEntry(name),city)
  assert.ok(options.some(q=>q.place.corner==='Acequia'))
  assert.ok(options.some(q=>q.place.corner==='Calle'))
  assert.ok(sim.visit(districtEntry(name,'Interior'),false))
  assert.equal(sim.roomAction,undefined)
  for(let j=0;j<84;j++)sim.update(1/30,{forward:1})
  const {room}=sim
  assert.ok(room && !room.blocked(...at(sim.player)))
  assert.equal(sim.roomAction,'Cerrar compuerta')
  assert.ok(sim.interact())
  for(let j=0;j<22;j++)sim.update(1/30,{})
  assert.equal(sim.roomAction,'Abrir compuerta')
  const camera=sim.viewpoint(0)
  const models=c=>room.upload(world.renderer,c.time,c.roomState).map(item=>item.model)
  const partial=models(camera)
  other.resumeFrom(sim)
  assert.deepEqual(other.roomState,sim.roomState)
  assert.notEqual(other.roomState,sim.roomState)
  assert.ok(other.interact())
  for(let j=0;j<300;j++)sim.update(1/30,{})
  assert.ok(!sim.roomState.speed && other.roomState.speed>0)
  assert.ok(other.roomState.open && !sim.roomState.open)
  const stopped=models(sim.viewpoint(0))
  assert.ok(stopped.length<partial.length)
  sim.update(.1,{})
  assert.deepEqual(stopped,models(sim.viewpoint(0)))
  assert.deepEqual(partial,models(camera))
  assert.ok(sim.interact())
  sim.update(.1,{})
  assert.ok(sim.roomState.speed>0)
  for(let j=0;j<44;j++)sim.update(1/30,{forward:-1})
  assert.ok(!sim.roomAction)
  assert.ok(sim.interact() && !sim.room && !sim.roomState)
  assert.ok(other.visit(districtEntry(name,'Acequia'),false))
  assert.ok(!other.room && !other.roomState)
})

verify('La guitarra se toca en la planta baja sin mover al visitante ni cambiar de cámara al volver',()=>{
  const sim=new Simulation(city)
  assert.ok(sim.visit(districtEntry('Casco histórico','Interior'),false))
  const room=sim.room
  assert.ok(!sim.roomAction)
  tick(sim,3,{forward:1})
  assert.equal(sim.roomAction,'Tocar la guitarra')
  const [x,z]=at(sim.walker),before={yaw:sim.camera.yaw,pitch:sim.camera.pitch}
  assert.ok(sim.interact() && sim.roomState.playing)
  const eye=sim.viewpoint(0).eye
  sim.jump()
  sim.look(1.02,.16)
  tick(sim,1.5,{forward:1,right:-1,run:true,turn:.614})
  assert.deepEqual(at(sim.walker),[x,z])
  assert.deepEqual(sim.viewpoint(0).eye,eye)
  assert.equal(sim.walker.jump,0)
  assert.ok(playGuitar(sim,'chordNext') && playGuitar(sim,'strum'))
  const camera=sim.viewpoint(0)
  const segments=(room.mobiles||room.handle).filter(o=>o.copies)
  const parts=()=>segments.flatMap(m=>m.copies(camera.time+.224,camera.roomState))
  const result=parts()
  assert.ok(result.length>=44 && result.every(m=>m.every(Number.isFinite)))
  assert.ok(sim.interact() && !sim.roomState.playing)
  assert.deepEqual(parts(),result)
  assert.equal(sim.camera.yaw,before.yaw)
  assert.equal(sim.camera.pitch,before.pitch)
  tick(sim,1.71,{forward:-1})
  assert.ok(!sim.roomAction && sim.interact() && !sim.room)
  assert.ok(sim.visit(districtEntry('Casco histórico','Tocar'),false))
  assert.ok(sim.roomState.playing && sim.roomState.chord===0)
  assert.ok(sim.visit(districtEntry('Casco histórico','Taller'),false))
  assert.ok(!sim.roomAction && !sim.roomState.playing)
  assert.ok(sim.visit(places[30],false))
  assert.ok(!sim.roomState && !playGuitar(sim,'strum'))
})

verify('Escaleras y pisos superpuestos del teatro y los museos en los dos sentidos',()=>{
  const sim=new Simulation(city)
  for(const [name,step,axis,start] of [['Centro',3.44,11.42,5.88],['Altamira',4.32,8.5,8],
    ['Casco histórico',3.78,6.416,6.342]]){
    const theatre=name==='Centro'
    assert.ok(sim.visit(districtEntry(name,'Interior'),false))
    const room=sim.room,n=theatre?3:2
    for(const up of [true,false])for(let i=0;i<n;i++){
      const flight=up?i:n-1-i,sign=(theatre || !flight)===up?1:-1
      const x=theatre || !flight?axis:-axis
      const z=sign*start
      sim.placeWalker(...room.point(x,z),room.yaw+(sign>0?0:Math.PI))
      sim.resetCamera()
      for(let k=0;k<442;k++)sim.update(1/60,{forward:1})
      assert.ok(Math.abs(room.deck-step*(up?i+1:n-1-i))<.001,name)
      assert.ok(Math.abs(sim.walker.y-room.y-room.deck)<.001)
      assert.ok(sim.viewpoint(.01).eye.every(Number.isFinite))
    }
    assert.ok(sim.leaveRoom())
  }
  for(const [name,view,y] of [['Centro','Palco',6.88],['Casco histórico','Taller',3.78]]){
    assert.ok(sim.visit(districtEntry(name,view),false))
    assert.ok(Math.abs(sim.room.deck-y)<.001)
    assert.ok(sim.leaveRoom() && !city.collision(...at(sim.player),.36))
  }
})

verify('Se recorren la subida a San Telmo, las escaleras del Mesón Gitano y la terraza del paseo',()=>{
  const sim=new Simulation(city)
  const points=city.net.edges.find(e=>e.road.climb).road.points
  const view=(name,key)=>sim.resolve(districtEntry(name,key))
  const terrace=view('San Miguel','Terraza')
  const mirador=view('Barranco Caballar')
  const ramal=sim.routeTo(mirador,points.at(-1))
  assert.ok(ramal && distance(ramal.points.at(-1),mirador.access)<.01)
  const downhill=offset(terrace.access,0,-8.07,heading(terrace.access,terrace.face))
  const climbs=[
    [...points,...ramal.points.slice(1)],
    [view('La Chanca','Escalera').access,meson(39.41,-8.4)],
    [downhill,terrace.access]
  ]
  for(const path of climbs){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.ceil(distance(a,b)/.058)
      let height=sim.groundY(...a)
      for(let j=1;j<=n;j++){
        const p=along(a,b,j/n),current=sim.groundY(...p)
        assert.ok(!city.collision(...p,.338),String(p))
        assert.ok(Math.abs(current-height)<.21,p+' · '+height+' → '+current)
        height=current
      }
    }
    for(const [hz,route] of [[20,path],[60,path.slice().reverse()]]){
      assert.ok(sim.travel(...route[0],false))
      for(let i=1;i<route.length;i++){
        const end=route[i],limit=(distance(route[i-1],end)/1.44+1.6)*hz
        for(let k=0;k<limit && distance(at(sim.player),end)>.18;k++){
          sim.camera.yaw=heading(at(sim.player),end)
          sim.update(1/hz,{forward:1})
        }
        assert.ok(distance(at(sim.player),end)<.19,String(end))
      }
    }
  }
  assert.equal(sim.groundY(...meson(39.41,-8.4)),terraceLevel)
})

verify('Costacabana conserva sus siete bajadas a la arena y el eje transitable de los cuatro espigones',()=>{
  const sim=new Simulation(city)
  const sites=[...new Set(city.steps.scan(6750,415,7410,822))]
  const boards=sites.filter(s=>s.profile && s.w<1.1 && s.d>8)
  const arms=sites.filter(s=>!s.profile && s.d>2 && s.d<2.1 && s.w>14)
  assert.equal(boards.length,7)
  assert.equal(arms.length,4)
  for(const s of boards){
    const at=v=>[s.x-v*s.s,s.z+v*s.c]
    let prev=sim.groundY(...at(-s.d-2.7))
    for(let v=-s.d-2.7;v<s.d;v+=.117){
      const p=at(v),y=sim.groundY(...p)
      assert.ok(!city.collision(...p,.338) && !city.land.water(...p))
      assert.ok(Math.abs(y-prev)<.125,String(p))
      prev=y
    }
    assert.ok(prev<sim.groundY(...at(-s.d)))
  }
  for(const s of arms)for(let u=-s.w+.42;u<s.w-.42;u+=.25){
    const p=[s.x+u*s.c,s.z+u*s.s]
    assert.ok(!city.collision(...p,.331))
    assert.ok(sim.groundY(...p)>.212)
  }
})

verify('El enlace de búsqueda lleva al lugar o a la calle de ese nombre antes que a un comercio que lo cita',async()=>{
  const {addressEntry,localMatches}=await import('../src/map-fronts.js')
  const s=new Simulation(city),desde=at(s.player)
  // Comparar por identidad: si fallara, assert.equal intentaría escribir
  // la diferencia entre dos objetos de los que cuelga toda la red.
  const es=(a,b,texto)=>assert.ok(a===b,texto+' → '+(a?.name??a))
  for(const texto of ['Alcazaba','alcazaba','  ALCAZABA ','La Alcazaba'])
    es(addressEntry(city,texto,desde),places.find(p=>p.name==='Alcazaba'),texto)
  assert.equal(addressEntry(city,'Catedral de la Encarnación',desde)?.id,places.find(p=>p.name==='Catedral de la Encarnación').id)
  // El Paseo tiene su propia vista de llegada, que conserva la entrada.
  for(const texto of ['Paseo de Almería','paseo de almeria']){
    const paseo=addressEntry(city,texto,desde)
    assert.ok(paseo?.name==='Paseo de Almería' && !paseo.premise,texto+' → '+paseo?.name)
  }
  for(const [texto,nombre] of [['Calle Real','Calle Real'],['C/ Real','Calle Real']]){
    const via=addressEntry(city,texto,desde)
    es(via,city.net.names.get(nombre),texto)
    assert.ok(via.edges.length && !via.premise && s.visit(via,false),texto)
    assert.ok(via.edges.some(e=>distance(at(s.player),along(e.a,e.b,.5))<e.len),texto)
  }
  // La vista propia de un lugar sigue siendo su llegada.
  assert.equal(addressEntry(city,'Compañía de María',desde)?.key,'CompaniaMaria')
  // Quien nombra el comercio, su portal o solo una palabra sigue
  // llegando al local más cercano que coincide.
  for(const texto of ['Mudanzas Alcazaba','Real Track Systems','Vitaldent','Chamberí','Reyes Católicos 10','Calle Real 2']){
    const local=addressEntry(city,texto,desde)
    assert.ok(local?.premise,texto)
    assert.ok(local.premise===localMatches(city,terms(texto),desde)[0].premise,texto)
  }
})
