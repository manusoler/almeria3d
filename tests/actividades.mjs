import assert from 'node:assert/strict'
import { activities,activityEntry,activityMarkers,activityMatches,atEntrance,beginActivity,categories,starterPlans } from '../src/actividades.js'
import { accessWalk } from '../src/acceso-pie.js'
import { bikeStations } from '../src/bicicleta.js'
import { stopChoices } from '../src/choices.js'
import { freeStep,parkingClear } from '../src/contactos.js'
import { carCollision } from '../src/driving.js'
import { along,distance,offset } from '../src/math.js'
import { markerAt } from '../src/map-places.js'
import { restorable,snapshot } from '../src/partida.js'
import { penaltyPress } from '../src/penaltis.js'
import { spotPoint } from '../src/porteria.js'
import { parkingPoints } from '../src/patinetes.js'
import { terms } from '../src/search.js'
import { at,Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { suggest } from '../src/tutorial.js'
import { advance,follow } from './a-pie.mjs'

function active(sim,item){
  const {activity:key,start:p,action,goal,seat}=item
  if(p.trial)return sim.training?.meters===p.trial
  if(p.driver)return sim.car.work && sim.drive
  if(p.quickRide)return sim.passenger
  if(p.person)return sim.reading===p
  if(p.quickDrive)return sim.drive
  if(p.indoor){
    const room=sim.room
    if(!room || room.id!==p.roomId)return false
    if(room.watchAt && p.insideAt===room.watchAt)return sim.roomState.listening
    if(room.playAt && p.insideAt===room.playAt)return sim.roomState.playing
    return true
  }
  if(action==='cabalgata')return sim.cabalgata
  if(action==='scope')return sim.camera.scope
  if(p.trainStop)return action==='tren'?sim.passenger?.train:sim.boarding?.train
  if(key==='Damas')return sim.damas
  if(key==='Cometa')return sim.cometa
  if(key==='Titeres')return sim.camera.titeres
  if(action==='bike')return sim.bike
  if(key==='noria')return sim.ride
  if(p.kart)return sim.kart?.lane?.practica
  if(item.category==='ride')return sim.scooter
  if(goal)return sim.route?.guidedWalk
  if(seat)return sim.walker.bench?.seat===seat
  if(p.scale)return sim.weighing
  if(p.rayuela)return sim.rayuela
  if(key==='Penaltis')return sim.penalties
  if(p.skate)return sim.skate
  if(p.harbour)return sim.voyage
  if(p.course)return sim.agility
  if(p.practica)return sim.scooter?.lane?.practica
  return true
}

export function checkActivities(check,city,plan){
  const title=plan+' · Qué hacer · '
  check(title+'El tutorial propone planes del mapa sin mover al jugador hasta que elija Empezar',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    sim.traffic.enabled=false
    const original=snapshot(sim),plans=starterPlans(sim)
    const available=new Map(activities(sim).map(a=>[a.activity,a]))
    assert.ok(plans.length>1)
    assert.equal(new Set(plans.map(a=>a.activity)).size,plans.length)
    for(let i=0;i<plans.length;i++){
      const item=suggest(plans,null,()=>(i+.5)/plans.length)
      assert.equal(item,plans[i])
      assert.notEqual(suggest(plans,item,()=>0),item)
      assert.notEqual(suggest(plans,item,()=>.99999),item)
      const match=available.get(item.activity)
      assert.equal(match.name,item.name)
      assert.deepEqual(match.p,item.p)
      assert.ok(item.description && item.hint && sim.routeTo(item))
    }
    assert.deepEqual(snapshot(sim),original)
    for(const item of plans){
      assert.ok(beginActivity(sim,item),item.name)
      assert.ok(active(sim,item),item.name)
    }
  })
  check(title+'Las salas, los paseos y los planes especiales se pueden buscar y empezar',()=>{
    const s=new Simulation(city,{traffic:new Traffic(city)})
    const list=activities(s),here=at(s.player)
    assert.equal(new Set(list.map(a=>a.activity)).size,list.length)
    assert.ok(list.length>=(city.survey?140:90))
    assert.deepEqual(list.filter(a=>!['Uvas','Cabalgata'].includes(a.activity)).slice(0,5).map(a=>a.activity),['noria','Penaltis','Piano','Ensayo','Churros'])
    // Las nuevas llegadas de una sala y las vistas que declaran una
    // acción deben aparecer sin mantener una segunda lista en la prueba.
    for(const [id,room] of city.rooms){
      for(const key of [null,...Object.keys(room.arrivals||{})]){
        assert.ok(list.some(a=>a.start.roomId===id && a.start.insideAt===key),room.name+' · '+key)
      }
    }
    for(const [name,view] of city.districtViews){
      for(const entry of [view,...(view.angles||[])]){
        const info=entry.activityInfo
        if(!info)continue
        const plan=list.find(a=>a.activity===(info.id||entry.key||name))
        assert.ok(plan && plan.category===info.group && plan.hint===info.hint,name+' · '+entry.key)
        assert.ok(distance(plan.p,entry.access)<.01)
      }
    }
    for(const [query,key] of [['visita a la noria','noria'],['chutar a puerta','Penaltis'],['tocar el piano','Piano'],['ver el ensayo','Ensayo'],['tomar churros','Churros']]){
      assert.equal(activityMatches(list,terms(query),'all',here)[0]?.activity,key)
    }
    for(const [query,key] of [['ensayo','Ensayo'],['churrería','Churros'],['piano','Piano'],['aparcabicis','bici'],['monopatín','Monopatin']]){
      const matches=activityMatches(list,terms(query),'all',here)
      assert.ok(matches.some(a=>a.activity===key),key)
      assert.equal(activityEntry(s,key.toLowerCase())?.activity,key)
    }
    const nearest=activityMatches(list,[],'near',here)
    assert.equal(nearest.length,list.length)
    for(let i=1;i<nearest.length;i++)assert.ok(distance(here,nearest[i-1].p)<=distance(here,nearest[i].p))
    const music=activityMatches(list,[],'music',here)
    const baton=music.find(a=>a.activity==='Batuta')
    assert.ok(baton && music.every(a=>a.category==='music'))
    const hits=activityMarkers(music,([x,z])=>[x+4200,z+3800],14000,8000,baton)
    assert.equal(hits[0].item.activity,'Batuta')
    assert.ok(!hits.some(a=>a.item.activity==='Ensayo'))
    // Un banco cercano no debe tapar el pin del Conservatorio.
    // La cabeza, la punta y el rótulo eligen el plan destacado.
    const bank={activity:'banco',name:'Banco',p:[146,158]}
    const stage={...baton,p:[160,185]}
    const marked=activityMarkers([bank,stage],p=>p,320,551,stage)
    assert.equal(marked.length,1)
    for(const y of [159,169,185])assert.equal(markerAt(marked,160,y),stage)
    const atKerb=activityMarkers([bank,stage],p=>p,320,551,stage,[],[240,252])
    assert.equal(markerAt(atKerb,240,236),stage)
    assert.equal(markerAt(atKerb,146,158),bank)
    const shared=atEntrance(list,baton).map(item=>item.activity)
    assert.ok(shared.includes('Batuta') && shared.includes('Ensayo') && !shared.includes('Piano'))
    assert.deepEqual(activityMarkers([baton],()=>[70,125],480,640,baton,[[80,120,100,100]]),[])
    assert.ok(activityMatches(list,[],'walk',here).length>=12)
    for(const item of list){
      const key=item.activity
      assert.ok(categories[item.category] && item.icon && item.hint && item.description,key)
      assert.doesNotMatch(item.name+item.description+item.hint,/\[object|undefined/)
      assert.ok(beginActivity(s,item),key)
      assert.ok(active(s,item),key)
      s.update(1/30)
    }
    s.traffic.enabled=false
    assert.ok(!activities(s).some(a=>a.start.quickRide))
  })
  check(title+'El GPS termina junto a cada acceso y permite empezar allí sin mover el coche',()=>{
    const s=new Simulation(city,{traffic:new Traffic(city)}),home=new Simulation(city)
    for(const item of activities(s)){
      const {activity:key,start:p}=item
      const route=home.routeTo(item)
      assert.ok(route && distance(route.points.at(-1),item.p)<.2,key)
      const walk=accessWalk(city,item)
      if(walk && !item.streetWalk)for(let i=1;i<walk.points.length;i++){
        const a=walk.points[i-1],b=walk.points[i],steps=Math.ceil(distance(a,b)/.1)
        for(let j=0;j<=steps;j++)assert.ok(!city.collision(...along(a,b,j/steps),.33),key)
      }
      if(!(item.goal || item.seat || item.action || p.person || p.indoor || p.trial || p.scale || p.rayuela || p.skate || p.harbour || p.course || p.practica || p.kart || key==='noria' || key==='Penaltis'))continue
      assert.ok(s.travel(...item.p,false),key)
      const parked=at(s.car)
      s.target(item)
      for(let i=0;i<8;i++)s.update(1/30)
      assert.ok(!s.goal,key)
      assert.ok(s.nearbyPlan===item,key)
      assert.equal(stopChoices(s).length,0,key)
      s.interact()
      assert.ok(active(s,item),key)
      assert.deepEqual(at(s.car),parked)
    }
  })
  check(title+'Llegar en coche deja el GPS hasta la actividad, incluso con el tren en la parada',()=>{
    const keys=['TrenTuristico','TrenRegente','TrenAlcazaba','TrenEstacion','PaseoGaleno',
      'PaseoMediterraneo','PaseoTorrecardenas','PaseoDarrical','PaseoInfancia','Peonza','Canicas','Torculo',
      'PaseoCisterna','RayuelaEstacion','ColumpioEstacion','PaseoGredos','Damas','Cometa','PaseoDiezmo','Titeres',
      'PartidoPuche','sala-1012','PortadaVoz','RadioAlmeria','Hipermercado','Frescos','Cajas',
      'RiegoVillamaria','RiegoEsmeralda','RiegoAntoniaMerce']
    if(city.survey)keys.push('PaseoAzara','PaseoMendez','PaseoSanLuis','PaseoCostacabana',
      'Ciclos59','Chicles','CafeMendez','CafeLagarto','CafeAmigos')
    for(const key of keys){
      const s=new Simulation(city),item=activityEntry(s,key)
      assert.ok(item && beginActivity(s,item,true) && s.drive,key)
      advance(s,.63)
      const car=at(s.car)
      assert.ok(!carCollision(city,...car,s.car.yaw),key)
      assert.equal(s.goal?.activity,key)
      assert.ok(s.walkPreview?.total>0,key)
      assert.ok(distance(s.walkPreview.points.at(-1),item.access)<.2,key)
      s.interact()
      advance(s,1.82)
      assert.ok(!s.drive && s.route,key)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),item.access)<.2,key)
      if(item.start.trainStop)assert.ok(s.boarding?.train,key)
      s.interact()
      advance(s,.79)
      if(item.start.trainStop)assert.equal(s.passenger?.stop?.i,item.start.i,key)
      else if(key==='Ciclos59')assert.ok(s.camera.recuerdo59,key)
      else if(key==='Torculo')assert.ok(s.camera.torculo,key)
      else if(key==='Canicas')assert.ok(s.camera.canicas,key)
      else if(key==='Peonza')assert.ok(s.peonza,key)
      else if(key==='Chicles')assert.ok(s.chicle,key)
      else if(key.startsWith('Riego'))assert.ok(s.riego,key)
      else assert.ok(active(s,item),key)
      if(item.start.insideAt){
        const punto=s.room.point(...s.room.arrivals[item.start.insideAt])
        assert.ok(distance(at(s.player),punto)<.02,key)
      }
      assert.deepEqual(at(s.car),car,key)
    }
  })
  check(plan+' · Cada aparcabicis tiene una salida practicable y solo se retira la bici elegida',()=>{
    const s=new Simulation(city),stops=bikeStations(city)
    assert.ok(stops.length>=(city.survey?180:15))
    assert.equal(stops.length,city.bikeRacks.length)
    for(const place of stops){
      const {bikeId,street}=place
      assert.ok(s.visit(place,false),street)
      assert.equal(s.bikePickup?.id,bikeId,street)
      assert.equal(stopChoices(s).length,0,street)
      assert.ok(s.interact(),street)
      assert.equal(s.bike?.home,bikeId,street)
      assert.equal(s.viewpoint().emptyBike,bikeId)
      const before=s.distanceCycled
      // Pedalear hasta salir del soporte, cuesta arriba o en llano, sin
      // pasar del tramo que revisa la salida antes de frenar.
      for(let j=0;j<75 && s.distanceCycled-before<=4;j++)s.update(1/30,{forward:1})
      assert.ok(s.distanceCycled-before>3.5,street)
      s.interact()
      for(let j=0;j<45;j++)s.update(1/30)
      assert.ok(!s.rider,street)
      if(s.parkedBike)assert.ok(s.parkedBike===s.nearbyBike,street)
    }
    for(const place of parkingPoints(city)){
      if(!s.visit(place,false))continue
      assert.ok(!s.bikePickup,place.street)
      s.interact()
      assert.ok(s.scooter && !s.bike,place.street)
    }
  })
  check(title+'Penaltis en ambos fondos, acceso a pie, partida guardada y vuelta al paseo',()=>{
    const s=new Simulation(city)
    const item=activityEntry(s,'penaltis'),walk=accessWalk(city,item)
    assert.equal(item.category,'games')
    assert.ok(walk && walk.points.some(p=>distance(p,item.start.walkVia)<.01))
    assert.equal(city.penaltySpots.length,2)
    for(const spot of city.penaltySpots){
      assert.ok(s.travel(...spot.access,false))
      const here=at(s.car)
      assert.equal(s.nearbyPenalty,spot)
      assert.equal(stopChoices(s).length,0)
      assert.ok(s.interact())
      assert.equal(s.penalties.spot,spot)
      const player=at(s.walker),save=snapshot(s)
      assert.ok(distance(player,spot.access)<1.65 && freeStep(s,...player))
      assert.ok(penaltyPress(s,'key',true))
      for(let i=0;i<42;i++)s.update(1/60,{right:1})
      assert.ok(penaltyPress(s,'key',false))
      for(let i=0;i<78;i++)s.update(1/60)
      assert.equal(s.penalties.result,'goal')
      assert.deepEqual(at(s.walker),player)
      assert.deepEqual(snapshot(s),save)
      const fresh=new Simulation(city)
      fresh.resumeFrom(restorable(save,city.map))
      assert.ok(!fresh.penalties && fresh.nearbyPenalty===spot)
      assert.ok(s.interact() && !s.penalties)
      assert.deepEqual(at(s.car),here)
      assert.ok(s.interact() && s.penalties)
      s.target({name:'Centro del campo',p:[spot.field.x,spot.field.z]})
      assert.ok(!s.penalties)
      for(const bike of [true,false]){
        const [x,z]=spotPoint(spot,0,-6)
        assert.ok(!parkingClear(s,{x,z,yaw:spot.yaw},bike))
        const [a,b]=spotPoint(spot,2.4,0)
        assert.ok(parkingClear(s,{x:a,z:b,yaw:spot.yaw},bike))
      }
    }
    assert.ok(beginActivity(s,item) && s.penalties)
    s.returnToCar()
    assert.ok(!s.penalties)
    assert.ok(beginActivity(s,item) && s.penalties)
    s.recover()
    assert.ok(!s.penalties)
  })
  check(title+'La bici y el patinete dejan libres la raya de salida y las casillas de la rayuela',()=>{
    const s=new Simulation(city),board=city.nueva.rayuela
    const rack=parkingPoints(city)[0]
    for(const bike of [true,false]){
      // Solo la cartografía incluida tiene patinetes de préstamo.
      if(bike)assert.ok(beginActivity(s,activityEntry(s,'bici')))
      else if(rack)assert.ok(s.visit(rack,false) && s.interact() && s.scooter)
      const {access,face,yaw}=board
      const [x,z]=offset(along(access,face,.5),-1.46,0,yaw)
      // El centro queda al lado, pero una rueda pisa la pintura.
      assert.ok(!parkingClear(s,{x,z,yaw:yaw+Math.PI/2},bike))
      if(!bike && !rack)continue
      s.placeWalker(...offset(access,bike?.903:.792,0,yaw),yaw)
      assert.ok(s.interact() && !s.rider)
      const parked=bike?s.parkedBike:s.parkedRide
      assert.ok(parked && distance(at(parked),access)>1.4)
      assert.ok(s.interact() && s.rayuela)
      assert.ok(freeStep(s,...access))
      assert.ok(s.interact() && !s.rayuela)
    }
  })
  check(plan+' · Al reabrir el juego se conservan el préstamo, la luz, la distancia y el plan del GPS',()=>{
    const s=new Simulation(city)
    const target=activityEntry(s,'ensayo')
    assert.ok(beginActivity(s,activityEntry(s,'bici')))
    for(let i=0;i<90;i++)s.update(1/60,{forward:1})
    s.bike.lights=false
    s.target(target)
    const save=JSON.parse(JSON.stringify(snapshot(s)))
    const again=new Simulation(city)
    again.resumeFrom(restorable(save,city.map))
    assert.equal(again.bike?.home,s.bike.home)
    assert.equal(again.bike.lights,false)
    assert.ok(distance(at(s.player),at(again.player))<.1)
    assert.equal(again.bike.speed,0)
    assert.equal(again.distanceCycled,Math.round(s.distanceCycled))
    assert.equal(again.goal?.activity,'Ensayo')
    assert.ok(distance(again.goal.p,target.p)<.1)
    again.recover()
    assert.ok(!again.bike && !again.parkedBike)
  })
}
