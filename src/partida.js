// Where the player left off, kept between visits. Ordinary positions
// are recorded: on foot, on a borrowed bicycle or in the personal car.
// Inside a building the street door is kept. A passenger, or the driver of
// a Surbus or a taxi, is left on foot beside the vehicle. A driver finds
// their own car where the service vehicle stood. The Ferris wheel keeps the
// spot where the player boarded.
import { places } from './almeria.js'
import { districtEntry } from './rincones.js'
import { tours } from './tours.js'
import { heading } from './math.js'

export const gameKey='almeria.partida.v1'

// Una llamada por segundo. Conduciendo basta con guardar cada cinco
// segundos o cada sesenta metros, lo que llegue antes, y al parar: un
// cierre sin aviso deja como mucho ese tramo sin registrar. `mark`
// cambia con los saltos (un viaje, otro plano) y obliga a guardar en esa
// misma llamada, también a pie. El resto sigue a doce segundos. Ante un
// fallo o dos escrituras seguidas de más de un fotograma solo cuenta
// el tiempo. Un guardado rechazado conserva la marca para reintentarlo.
export const checkpointSeconds=5,checkpointMetres=60
export class CheckpointClock {
  constructor(save){
    this.save=save
    this.seconds=this.next=this.metres=0
    this.moving=this.slow=this.wait=false
    this.mark=undefined
  }
  tick(moving,limit,metres=0,mark){
    const t=++this.seconds
    const far=moving && !this.wait && Math.abs(metres-this.metres)>=checkpointMetres
    if(mark!==this.mark || (moving?t>=this.next || far:this.moving || t%12===0)){
      const start=performance.now()
      const ok=this.save()
      const budget=1000/Math.min(60,limit||60)
      const slow=performance.now()-start>budget
      this.next=t+checkpointSeconds
      this.wait=ok===false || slow && this.slow
      this.slow=slow
      this.metres=metres
      if(ok!==false)this.mark=mark
    }
    this.moving=moving
  }
}

// Cada juego tiene la misma puntuación máxima en las dos cartografías.
// Se conserva la mejor marca al terminar, incluso antes de salir.
export const skateKey='almeria.ocho.marca'
export const rayuelaKey='almeria.rayuela.marca'
export const penaltyKey='almeria.penaltis.marca'
export const syncPenalties=(game,env=globalThis)=>syncPoints(game,'penalties',penaltyKey,env,5)
export const syncSkate=(game,env=globalThis)=>syncPoints(game,'skate',skateKey,env)
export const syncRayuela=(game,env=globalThis)=>syncPoints(game,'rayuela',rayuelaKey,env,750)
function syncPoints(game,name,id,env,limit=Infinity){
  const stores=['localStorage']
  if(env.location?.protocol==='file:')stores.push('sessionStorage')
  let best=game[name+'Best']||0
  for(const key of stores)try{
    const n=Number(env[key].getItem(id))
    if(Number.isSafeInteger(n) && n>best && n<=limit)best=n
  }catch{}
  if(!best)return
  game[name+'Best']=best
  const active=game[name]
  if(active){
    active.best=best
    if(active.points<best)active.record=false
  }
  for(const key of stores)try{
    if(Number(env[key].getItem(id))!==best)env[key].setItem(id,String(best))
  }catch{}
}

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
import { readGame, writeGame } from './guardado.js'
export { readGame, writeGame }

// Escribe la partida solo si lo serializado ha cambiado. Devuelve el
// texto que queda guardado, el anterior si no había nada nuevo, o null
// si el almacén rechaza la escritura.
export function storeGame(sim,last,env=globalThis){
  const state=snapshot(sim),text=state && JSON.stringify(state)
  if(!text || text===last)return last
  return writeGame(gameKeyFor(sim.city.map),text,env)?text:null
}

const mapId=map=>[map.source,map.date||'',map.roads?.length||0].join('|')
const spot=({x,z,yaw})=>({x:Math.round(x*100)/100,z:Math.round(z*100)/100,yaw:Math.round(yaw*1000)/1000})

// Al abrir una partida solo se reconocen las llegadas automáticas, a la
// precisión de la posición y el giro guardados. La acción Recuperar coche
// también puede sacar de ese tramo a quien haya aparcado a mano.
export function previousParking(city,car,wholeLane=false){
  if(!city.survey)return
  const lane=wholeLane && city.net.nearest(car.x,car.z,{drive:true,radius:5})
  for(const entry of city.entrances.values()){
    if(!entry.previousParking)continue
    const old=city.net.spawn(...entry.previousParking)
    if(!old)continue
    const {x,z,yaw}=spot(old)
    if(lane && lane.e===old.e || x===car.x && z===car.z && yaw===car.yaw)return entry.carAccess
  }
}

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

// Conservar solo la planta del cruce. La cota real se obtiene del nuevo
// terreno al volver a abrir la partida, también tras cambiar de mapa.
function posicion(city,p){
  const q=spot(p)
  if(city.land?.channel?.rampas && city.land.channel.edge(p.x,p.z)<0 &&
    p.y<city.land.base(p.x,p.z)-1.52)q.cauce=true
  return q
}

export function snapshot(sim){
  const {car,walker}=sim
  const service=!!(car.bus || car.work)
  const drive=!!sim.drive && !sim.passenger && !service
  // La bicicleta conserva la posición del peatón. Identificar el préstamo
  // por su soporte físico además del índice por si cambia la cartografía.
  const home=sim.city.bicycles?.[sim.bike?.home]
  const bike=home && {home:home.id,x:home.x,z:home.z,lights:sim.bike.lights}
  const ride=sim.passenger?.vehicle||(service && sim.drive?car:null)
  // A passenger steps out to the right, onto the pavement, when it is free.
  let kerb=ride && {x:ride.x+Math.cos(ride.yaw)*3.6,z:ride.z+Math.sin(ride.yaw)*3.6,yaw:ride.yaw}
  if(kerb && sim.city.collision?.(kerb.x,kerb.z,.36))kerb={x:ride.x,z:ride.z,yaw:ride.yaw}
  if(sim.passenger?.train){
    const {p,face}=sim.passenger.stop
    kerb={x:p[0],z:p[1],yaw:heading(p,face)}
  }
  const rink=sim.skate?.rink
  const foot=rink?{x:rink.access[0],z:rink.access[1],yaw:heading(rink.access,rink.face)}:
    ride?kerb:sim.room || sim.ride?sim.outside||walker:walker
  if(![car.x,car.z,car.yaw,foot.x,foot.z,foot.yaw].every(Number.isFinite))return null
  // The GPS keeps a guided route, a listed place or a named street.
  // La agenda y la crónica reconstruyen su propio GPS al volver.
  // No confundir un tramo pendiente con una ruta libre.
  const goal=sim.goal===sim.destinoDiario || sim.goal===sim.destinoCronica?null:sim.goal,p=goal?.p
  const gps=service?null:sim.tour?{tour:sim.tour.id,stop:sim.tour.index}:
    !goal || goal.parked?null:
    Number.isInteger(goal.id)?{place:goal.id,...(goal.variant && {variant:goal.variant})}:
    goal.district?{district:goal.name,...(goal.corner && {corner:goal.corner})}:
    goal.name && p && Number.isFinite(p[0]) && Number.isFinite(p[1])?{name:String(goal.name),
      p:[Math.round(p[0]*10)/10,Math.round(p[1]*10)/10],...(goal.activity && {activity:goal.activity})}:null
  return {map:mapId(sim.city.map),drive,...(walker.onDeck && !drive && !ride && !sim.ride && {deck:true}),...(gps && {gps}),car:{...posicion(sim.city,car),lights:!!car.lights},walker:posicion(sim.city,foot),view:sim.view||0,
    driven:Math.round(sim.distanceDriven||0),walked:Math.round(sim.distanceWalked||0),scooted:Math.round(sim.distanceScooted||0),
    ...(bike && {bike}),...(sim.distanceCycled>0 && {cycled:Math.round(sim.distanceCycled)})}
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
  if(data.car.cauce===true)car.cauce=true
  if(data.walker.cauce===true)walker.cauce=true
  const deck=data.deck===true && !drive
  const player=drive?car:walker
  const gps=data.gps && typeof data.gps==='object'?data.gps:{}
  const tour=Number.isInteger(gps.tour) && tours[gps.tour] && Number.isInteger(gps.stop) && gps.stop>=0 && gps.stop<tours[gps.tour].ids.length?{id:gps.tour,index:gps.stop}:null
  // Una imagen secundaria, por ejemplo el reloj o el andén, puede
  // acabar en la otra cara del edificio. Las partidas sin vista siguen
  // llevando a la entrada principal.
  const variante=typeof gps.variant==='string' && /^[A-Z][A-Za-z0-9]{0,39}$/.test(gps.variant)
  const goal=tour?null:Number.isInteger(gps.place) && places[gps.place]?
    {id:gps.place,...(variante && {variant:gps.variant})}:
    gps.district?districtEntry(gps.district,gps.corner):
    typeof gps.name==='string' && gps.name.length<120 && Array.isArray(gps.p) && gps.p.length===2 && gps.p.every(v=>Number.isFinite(v) && Math.abs(v)<20000)?{name:gps.name,p:[gps.p[0],gps.p[1]]}:null
  if(goal?.p && typeof gps.activity==='string' && gps.activity.length<120)goal.activity=gps.activity
  const loan=data.bike
  const bike=!drive && !deck && Number.isSafeInteger(loan?.home) && loan.home>=0 &&
    Number.isFinite(loan.x) && Number.isFinite(loan.z) &&
    {home:loan.home,x:loan.x,z:loan.z,lights:loan.lights!==false}
  return {car,walker,player,drive,goal,tour,deck,...(bike && {bike}),camera:{yaw:player.yaw,pitch:drive?.203:.15},
    view:[0,1,2].includes(data.view)?data.view:0,time:0,
    distanceDriven:metres(data.driven),distanceWalked:metres(data.walked),distanceScooted:metres(data.scooted),distanceCycled:metres(data.cycled)}
}
