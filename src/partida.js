// Where the player left off, kept between visits. Only plain situations
// are recorded: on foot in the street or at the wheel of the personal car.
// Inside a building the street door is kept. A passenger, or the driver of
// a Surbus or a taxi, is left on foot beside the vehicle. A driver finds
// their own car where the service vehicle stood. The Ferris wheel keeps the
// spot where the player boarded.
import { places } from './almeria.js'
import { districtEntry } from './rincones.js'
import { tours } from './tours.js'

export const gameKey='almeria.partida.v1'

// Cada pista tiene su propio tiempo. Al volver de otra pestaña se
// conserva el menor, aunque la carrera empezase con una marca anterior.
// En el HTML portátil la pestaña puede recuperar su copia al recargar.
export const courseKey=name=>'almeria.agility.'+name
export function syncBest(game,course,env=globalThis){
  const {name}=course,key=courseKey(name)
  let best=game.bests[name]
  const stores=env.location?.protocol==='file:'?['localStorage','sessionStorage']:['localStorage']
  const saved=[]
  for(const id of stores){
    try{
      const store=env[id],value=Number(store.getItem(key))
      if(Number.isFinite(value) && value>0 && (best==null || value<best))best=value
      saved.push({store,value})
    }catch{}
  }
  if(best==null)return
  game.bests[name]=best
  const race=game.agility
  if(race?.course===course){
    race.best=best
    if(race.record && best<race.time)race.record=false
  }
  for(const {store,value} of saved)if(best!==value){
    try{store.setItem(key,String(best))}catch{}
  }
}

// Each cartography keeps its own game, so a visit to the approximate plan
// leaves the one on the real map alone.
export const gameKeyFor=map=>gameKey+'.'+String(map.source||'mapa').replace(/[^a-z0-9_-]/gi,'')
const mapId=map=>[map.source,map.date||'',map.roads?.length||0].join('|')
const spot=({x,z,yaw})=>({x:Math.round(x*100)/100,z:Math.round(z*100)/100,yaw:Math.round(yaw*1000)/1000})

// Las partidas anteriores guardaban algunos destinos que ya no están en
// el plano. Comparar a la precisión del GPS evita borrar una calle próxima.
export function cleanRoute(data,sim){
  const p=data?.gps?.p
  if(data?.map!==mapId(sim.city.map) || !Array.isArray(p) || typeof data.gps.name!=='string')return data
  if(!sim.neighbours.cast.some(({x,z,entry})=>entry.legacyMarker &&
    Math.round(x*10)/10===p[0] && Math.round(z*10)/10===p[1]))return data
  const {gps,...rest}=data
  return rest
}

export function snapshot(sim){
  const {car,walker}=sim
  const service=!!(car.bus || car.work)
  const drive=!!sim.drive && !sim.passenger && !service
  // On the scooter the player is saved on foot at the same point.
  const ride=sim.passenger?.vehicle||(service && sim.drive?car:null)
  // A passenger steps out to the right, onto the pavement, when it is free.
  let kerb=ride && {x:ride.x+Math.cos(ride.yaw)*3.6,z:ride.z+Math.sin(ride.yaw)*3.6,yaw:ride.yaw}
  if(kerb && sim.city.collision?.(kerb.x,kerb.z,.36))kerb={x:ride.x,z:ride.z,yaw:ride.yaw}
  const foot=ride?kerb:sim.room || sim.ride?sim.outside||walker:walker
  if(![car.x,car.z,car.yaw,foot.x,foot.z,foot.yaw].every(Number.isFinite))return null
  // The GPS keeps a guided route, a listed place or a named street.
  const goal=sim.goal,p=goal?.p
  const gps=service?null:sim.tour?{tour:sim.tour.id,stop:sim.tour.index}:
    !goal || goal.parked?null:
    Number.isInteger(goal.id)?{place:goal.id}:
    goal.district?{district:goal.name,...(goal.corner && {corner:goal.corner})}:
    goal.name && p && Number.isFinite(p[0]) && Number.isFinite(p[1])?{name:String(goal.name),p:[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10]}:null
  return {map:mapId(sim.city.map),drive,...(walker.onDeck && !drive && !ride && !sim.ride && {deck:true}),...(gps && {gps}),car:{...spot(car),lights:!!car.lights},walker:spot(foot),view:sim.view||0,
    driven:Math.round(sim.distanceDriven||0),walked:Math.round(sim.distanceWalked||0),scooted:Math.round(sim.distanceScooted||0)}
}

// The saved game in the shape Simulation.resumeFrom() expects, or null
// when it is missing, damaged or belongs to another map.
export function restorable(data,map,color=0){
  if(!data || typeof data!=='object' || data.map!==mapId(map))return null
  const point=p=>p && [p.x,p.z,p.yaw].every(Number.isFinite) && Math.abs(p.x)<20000 && Math.abs(p.z)<20000
  if(!point(data.car) || !point(data.walker))return null
  const metres=n=>Number.isFinite(n) && n>0?Math.min(n,1e9):0
  const drive=!!data.drive
  const car={x:data.car.x,z:data.car.z,yaw:data.car.yaw,lights:data.car.lights!==false,signal:0,hazards:false,color}
  // The caller confirms the point is on the viaduct before using «deck».
  const walker={x:data.walker.x,z:data.walker.z,yaw:data.walker.yaw,onDeck:false}
  const deck=data.deck===true && !drive
  const player=drive?car:walker
  const gps=data.gps && typeof data.gps==='object'?data.gps:{}
  const tour=tours[gps.tour] && Number.isInteger(gps.stop) && gps.stop>=0 && gps.stop<tours[gps.tour].ids.length?{id:gps.tour,index:gps.stop}:null
  const goal=tour?null:Number.isInteger(gps.place) && places[gps.place]?{id:gps.place}:
    gps.district?districtEntry(gps.district,gps.corner):
    typeof gps.name==='string' && gps.name.length<120 && Array.isArray(gps.p) && gps.p.length===2 && gps.p.every(v=>Number.isFinite(v) && Math.abs(v)<20000)?{name:gps.name,p:[gps.p[0],gps.p[1]]}:null
  return {car,walker,player,drive,goal,tour,deck,camera:{yaw:player.yaw,pitch:drive?.203:.15},
    view:[0,1,2].includes(data.view)?data.view:0,time:0,
    distanceDriven:metres(data.driven),distanceWalked:metres(data.walked),distanceScooted:metres(data.scooted)}
}
