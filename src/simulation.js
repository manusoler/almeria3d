import { empezarPesca, pasoPesca, puestoCercano, pulsarPesca } from './pesca.js'
import { vistaPesca } from './cana.js'
import { accionReyes, avanzarReyes, diaDeReyes, empezarReyes, terminarSiCaduca, vistaReyes } from './cabalgata.js'
import { avanzarUvas, comerUva, miraReloj, tomarUvas, vistaUvas } from './uvas.js'
import { repetir } from './deporte-sala.js'
import { penaltyStep, startPenalties } from './penaltis.js'
import { penaltyView } from './camara-penaltis.js'
import { hop, rayuelaStep, rayuelaView, startRayuela } from './rayuela.js'
import { scaleView, startWeighing, weighStep } from './balanza.js'
import { cercaDel59, paso59, recuerdo59, vista59 } from './dinamo.js'
import { cercaTaller, pasoTaller, usarTorculo, vistaTaller } from './torculo.js'
import { cercaCanicas, jugarCanicas, pasoCanicas, vistaCanicas } from './canicas.js'
import { jugarPeonza, vistaPeonza } from './peonza.js'
import { abrirSobre, vistaCromos } from './cromos.js'
import { girarManivela, maquinaCercana, vistaChicles } from './chicles.js'
import { campanilla, juntoAlTeatro, pasoTiteres, vistaTiteres } from './titeres.js'
import { accionarRiego, llaveCercana, vistaRiego } from './riego.js'
import { empezarDamas, pasoDamas } from './damas.js'
import { vistaDamas } from './mesa-damas.js'
import { pasoCometa, soltarCometa, vistaCometa } from './cometa.js'
import { landBoat, nearbyHarbour, sailLook, sailStep, sailView, setSail, toggleHelm } from './travesia.js'
import { nuevaLocation } from './nueva-plan.js'
import { accessWalk, walkFromCar } from './acceso-pie.js'
import { savedPremise } from './map-fronts.js'
import { fromVisit } from './salidas-pie.js'
import { activities, parkForActivity } from './actividades.js'
import { previousParking } from './partida.js'
import { villaPlaza } from './villa-plan.js'
import { accelerate,finishStep,takeOff } from './marcha.js'
import { restStep } from './descanso.js'
import { availableBench, benchActor, benchStep, rise, sitDown } from './sentarse.js'
import { swingFrame } from './balanceo.js'
import { approachBars, musicView } from './baquetas.js'
import { aim, changeZoom, nearbyScope, observe, placaCercana, putAway, scopeView } from './prismaticos.js'
import { rotuloBarrio } from './vistas-barrio.js'
import { districtVisit } from './rincones.js'
import { canApproach, faceWalk, joinWalk, streetRoute } from './paseos.js'
import { sobrePlataforma } from './paseo.js'
import { footAccess, fromFootpaths, linkedWalk } from './enlaces-pie.js'
import { followPark, nearbyWalk } from './paseo-vega.js'
import { birdRoute } from './paseo-pajaros.js'
import { bar } from './ejercicio.js'
import { leaveSkate, nearbyRink, skateAssist, skateJump, skateStep, skateView, startSkate } from './monopatin.js'
import { courseStep, courseView, nearbyCourse, signalDog, startCourse } from './circuito-canino.js'
import { startle } from './bandadas.js'
import { Neighbours } from './vecindario.js'
import { Sports } from './pistas.js'
import { runningTrial, leaveTrack, workout } from './cronometro.js'
import { parkingCeiling } from './mall-plan.js'
import { parkingLane, parkingRoute } from './salida-aparcamiento.js'
import { underRoof, washZone } from './tunnel.js'
import { advanceGates } from './parking-gates.js'
import { abrirCorrederas } from './puertas-mediterraneo.js'
import { boardingPlaces } from './platforms.js'
import { busHit } from './surbus.js'
import { busAssist,busCabinView,busHint,busKey,busNear,enterBus,exitBus,moveBus,recoverBus,serviceBus,takeBus } from './bus-control.js'
import { pasoRua } from './casa-rua.js'
import { takeTaxi,taxiStep,taxiHint,taxiKey } from './taxista.js'
import { callTaxi, taxiRoute } from './taxi-ride.js'
import { reverseAssist } from './reverse.js'
import { blindSpots } from './mirrors.js'
import { boardingOffer, boardBus, changeLine, movePassenger, passengerView, passengerCamera, stopRequest, leavePassenger, releaseSeat } from './passenger.js'
import { moverTren, prepararTren } from './tren-turistico.js'
import { walkLevel } from './suelo.js'
import { cycleAssist, trackNear } from './carril.js'
import { distintoNivel, sueloVado } from './channel.js'
import { bikeLamp, bikeStep, handlebarView, leaveBike, nearbyBike, nearestBike, resumeBike, stopBike, takeBike } from './bicicleta.js'
import { nearbyRide, parkingPoints } from './patinetes.js'
import { bajarKart, guiaKart, pasoKart, salidaKart, vistaKart } from './kart.js'
import { mount, dismount, scooterStep, scooterLamp, empezarVuelta } from './scooter.js'
import { riderPose } from './equilibrio.js'
import { startWheel, leaveWheel, moveCabin, wheelView, recuperarEmbarque } from './wheel.js'
import { stopsFor, tours } from './tours.js'
import { advanceTransfer, beginTransfer, transferView } from './transfer.js'
import { angle, clamp, damp, distance, heading, len2, mix, nearest, offset, point, smooth, turn } from './math.js'
import { makeRoute, routeProgress } from './network.js'
import { arrivalView, cablePath, cableWidth, district, places, destination } from './almeria.js'
import { personal, roadBody } from './body-spec.js'
import { bodyFrame, fitChassis } from './chassis.js'
import { carCollision,driveCar } from './driving.js'
import { movement,person,probe,slideContact,freeStep } from './contactos.js'
import { roofAngle } from './camara-trafico.js'
import { canopyPitch } from './camara-cubierta.js'
import { SURFACE } from './terrain.js'
import { avanzarGolpes } from './golpes.js'
import { Huellas } from './huellas.js'
import { Humo } from './humo.js'

export const cameraNames=['Seguimiento','Panorámica','Primera persona']
export const asDistance=n=>n>=1000?(n/1000).toFixed(1).replace('.',',')+' km':Math.round(n)+' m'
export const at=(obj)=>[obj.x,obj.z]
export const newDriver=()=>({
  x:0,y:0,z:0,yaw:0,speed:0,steer:0,spin:0,roll:0,lean:0,dive:0,pitch:0,heave:0,chassis:null,wheels:null,
  reverse:0,backing:false,sonar:null,work:null,odometer:0,indicated:0,bus:false,articulated:false,carrying:false,color:0,brake:false,signal:0,hazards:false,turned:false,travel:0,slide:0,lights:true,gear:1,rev:0
})
const carrefour=places[30]
const nearArrival=(direct,route,left)=>direct<9 && !route?.cycleTrip || route && left<10 && direct<150
const noInput={forward:0,right:0,turn:0,run:false,brake:false,back:false,lookX:0,lookY:0}

// En los giros cerrados puede caber el centro del vehículo y rozar el
// morro con un pilar. Usar también la comprobación de la marcha normal.
function carSpot(city,x,z,body,preferred){
  return city.safeSpawn(x,z,true,preferred,(u,v,yaw)=>!carCollision(city,u,v,yaw,null,body))
}

// Algunas vías de servicio de Padre Méndez terminan en la acera. Antes
// de aparcar en una de sentido único, seguir los giros permitidos hasta
// que haya una salida a la calle, incluso si hay un bucle entre plazas.
function serviceExit(edge){
  if(edge.road.hw!=='service' || !edge.road.oneway)return true
  const pending=new Set([edge.to])
  for(const node of pending)for(const e of node.edges){
    if(e.road.foot || e.road.oneway && node===e.to)continue
    if(e.road.hw!=='service')return true
    pending.add(e.from===node?e.to:e.from)
  }
  return false
}

// En una visita a pie la llegada puede caer sobre un paso de peatones
// o en una glorieta. Dejar libre toda la franja, aunque el paso esté
// dibujado en el tramo contiguo al que se ancló el coche.
function parkNear(city,x,z,body){
  const car=carSpot(city,x,z,body)
  const grid=city.net.grid
  if(!car || !grid)return car
  const radius=Math.hypot(body.w,body.n)
  const clearance=radius+2.06
  const blocked=(u,v)=>{
    for(const e of grid.cell(u,v)){
      if(sobrePlataforma(e,u,v,radius))return true
      if(e.road.roundabout && nearest(u,v,e.a,e.b).d<e.road.width*.5+radius)return true
      if(!e.crossings)continue
      const x=u-e.a[0],z=v-e.a[1]
      if(Math.abs(x*e.dz-z*e.dx)>e.road.width*.5+radius)continue
      const d=x*e.dx+z*e.dz
      if(e.crossings.some(t=>Math.abs(t-d)<clearance))return true
    }
    return false
  }
  if(!blocked(car.x,car.z) && serviceExit(car.e))return car
  // En un mirador la primera calzada puede quedar a más de 80 m.
  // Si el punto de llegada está lejos, buscar junto al vehículo.
  if(len2(x-car.x,z-car.z)>24){x=car.x;z=car.z}
  let best=Infinity,choice
  for(const e of grid.near(x,z,78)){
    const r=e.road
    if(r.roundabout || r.foot || r.private || e.len<8.5 || !serviceExit(e))continue
    const d=clamp(nearest(x,z,e.a,e.b).t*e.len,3.8,e.len-3.8)
    const spots=[d,e.len*.5]
    for(const t of e.crossings||[])spots.push(t-clearance-.12,t+clearance+.12)
    for(const at of spots)for(const s of r.oneway?[1]:[1,-1]){
      if(at<3.8 || at>e.len-3.8)continue
      const curb=Math.max(0,r.width*.5-body.w-.215)*s
      const [u,v]=offset(e.a,curb,-at,e.yaw)
      const gap=len2(x-u,z-v)
      if(gap>=best || gap>103 || blocked(u,v))continue
      // En las dársenas, la calle de servicio puede compartir asfalto
      // con el giro de salida de varias líneas de autobús.
      const bus=e.services?.length || grid.cell(u,v).some(q=>q.services?.length &&
        nearest(u,v,q.a,q.b).d<q.road.width*.5+radius)
      const cost=gap+(r.parking?0:r.major||bus?24:7)
      if(cost>=best)continue
      const yaw=e.yaw+(s<0?Math.PI:0)
      if(carCollision(city,u,v,yaw,null,body))continue
      best=cost;choice={x:u,z:v,yaw,e}
    }
  }
  return choice||car
}

export function deckAt(x,z,route=cablePath) {
  let best=null
  for(let i=1;i<route.length;i++){
    const a=route[i-1],b=route[i]
    const p=nearest(x,z,a,b)
    if (!best || p.d<best.d){
      const last=i===cablePath.length-1
      const axial=((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/distance(a,b)
      const outside=(i===1 && axial<-.091) || (last && axial>distance(a,b)-.32)
      best={...p,index:i,y:mix(a[2],b[2],p.t),width:cableWidth(i)*.5-.298,outside}
    }
  }
  return best
}

function slide(city,p,dx,dz,blocked) {
  const hit=blocked(p.x+dx,p.z+dz)
  if (!hit) {p.x+=dx;p.z+=dz;return}
  if(hit.nx!=null){
    const step=slideContact(hit,dx,dz)
    if(step && !blocked(p.x+step.x,p.z+step.z)){p.x+=step.x;p.z+=step.z;return}
  }
  if(!p.onDeck && city.rooms)for(const r of city.rooms.values())
    if(r.nearby(p.x,p.z) && r.approaching(dx,dz,p.x,p.z))return
  // Project along the closest wall so diagonal input slides around corners.
  const b=city.buildingAt(p.x+dx,p.z+dz,.35)
  if (b) {
    let edge=null,dist=Infinity
    b.points.forEach((v,i)=>{
      const w=b.points[(i+1)%b.points.length],q=nearest(p.x,p.z,v,w)
      if (q.d<dist) { edge=[v,w];dist=q.d }
    })
    if (edge) {
      const [a,d]=edge,l=distance(...edge)||1
      const u=(a[0]-d[0])/l,v=(a[1]-d[1])/l
      const along=dx*u+dz*v
      if (!blocked(p.x+along*u,p.z+along*v)) {p.x+=along*u;p.z+=along*v;return}
    }
  }
  if (!blocked(p.x+dx,p.z)) p.x+=dx
  if (!blocked(p.x,p.z+dz)) p.z+=dz
}

// A lo largo de un soportal, el encuadre sobre el hombro chocaría con
// cada columna. Acercarlo al eje del peatón hasta que pase el último
// pilar. Al mirar de frente a una tienda se conserva el encuadre normal.
function margenSoportal(city,p,forward){
  if(!city.ceilings)return 1
  let margen=1
  for(const t of city.ceilings.cell(p.x,p.z)){
    if(!t.soportal || p.y>=t.y)continue
    const u=p.x-t.x,v=p.z-t.z
    const lateral=Math.abs(v*t.c-u*t.s)-t.d
    const extremo=Math.abs(u*t.c+v*t.s)-t.w
    const rumbo=Math.abs(forward[0]*t.c+forward[1]*t.s)
    const peso=smooth(.761,.985,rumbo)*(1-smooth(.16,.947,lateral))*(1-smooth(3.564,6,extremo))
    margen=Math.min(margen,1-.876*peso)
  }
  return margen
}

export class Simulation {
  constructor(city,{announce=()=>{},event=()=>{},traffic=null}={}) {
    this.city=city
    this.announce=announce; this.event=event
    this.walkFloor=(x,z)=>this.groundY(x,z)
    this.walkSound=(name,value)=>{
      const p=this.walker
      if(name==='step'){
        const s=this.city.land.type(p.x,p.z)
        if(this.room)name='echo'
        else if(p.onDeck)name='deck'
        else if(this.training)name='rubber'
        else if(s===SURFACE.sand)name='sand'
        else if(s===SURFACE.park || s===SURFACE.pitch || s===SURFACE.fields)name='grass'
      }
      this.event(name,value)
    }
    this.car=newDriver()
    this.walker={x:0,z:0,y:0,yaw:0,speed:0,phase:0,vx:0,vz:0,vy:0,jump:0,gait:0,onDeck:false}
    this.taxiRank=this.passenger=this.ride=this.bike=this.parkedBike=this.kart=this.scooter=this.parkedRide=null
    this.room=null
    this.view=0
    this.drive=true
    this.time=0
    this.flights=new Map()
    this.skate=this.agility=this.weighing=this.cometa=this.damas=this.rayuela=this.penalties=this.voyage=null
    this.bests={}
    this.hour=17.16
    this.cycle=false
    this.distanceWalked=this.distanceScooted=this.distanceCycled=0
    this.distanceDriven=0
    this.roces=this.traslados=0
    this.found=new Set()
    // Set when the system asks for less motion: no camera shake or head bob.
    this.calm=false
    // Guided routes followed to their last stop.
    this.toursDone=new Set()
    this.visited=new Set()
    this.streetTimer=0
    this.placeTimer=0
    this.placeAt=[Infinity,Infinity]
    this.goal=null
    this.tour=null
    this.route=null
    this.traffic=traffic
    this.neighbours=new Neighbours(this)
    this.sports=new Sports(this)
    this.neighbours.athletes=this.sports.actors
    if(traffic)traffic.neighbours=this.neighbours
    this.routeWait=0
    this.lastNotice=-2
    this.impact=0
    this.huellas=new Huellas()
    this.humo=new Humo()
    this.exitRequested=false
    this.camera={yaw:0,pitch:.195,length:6.7,manual:0}
    if(traffic)traffic.sight=()=>({yaw:this.camera.yaw+(this.lookBack?Math.PI:0),length:this.view===2?0:this.camera.length})
    this.visit(carrefour,false)
  }
  get rider(){return this.bike||this.scooter||this.kart}
  get player(){return this.drive?this.car:this.walker}
  // Un mirador puede compartir ascensor y colisiones con el museo de
  // abajo, pero se ve, se ilumina y tiene tráfico como el resto de la calle.
  get exterior(){return !this.room || !!this.room.exterior?.(this.room.deck)}
  get toCar(){return len2(this.car.x-this.walker.x,this.car.z-this.walker.z)}
  get boarding(){
    if(this.walker.bench || this.skate || this.agility || this.weighing || this.cometa || this.damas || this.rayuela || this.penalties || this.voyage)return null
    // Two bays share a pavement with a bus stop. Honour the destination
    // selected on the map until the player steps away from that stand.
    if(this.dockTarget!=null && this.nearbyRide?.dock===this.dockTarget)return null
    if((this.bikeTarget!=null || this.goal?.bikeId!=null) && this.bikePickup)return null
    return boardingOffer(this)
  }
  switchLine(){return changeLine(this)}
  get nearbyBench(){return availableBench(this)}
  get swing(){
    const b=this.walker.bench
    if(b?.seat.swing)return swingFrame(b,this.time)
  }
  get exercise(){
    const b=this.walker.bench
    if(b?.seat.exercise)return {seat:b.seat,angle:b.exercise?.angle||0}
  }
  get music(){
    const b=this.walker.bench
    if(!b?.rising)return b?.music
  }
  get musicFrame(){
    const s=this.music
    if(s){
      const age=s.time-Math.max(...s.struck)
      return {seat:this.walker.bench.seat,pulse:this.calm || age>1?0:Math.sin(14*age)*Math.exp(-5*age)}
    }
  }
  get nearbyScope(){return nearbyScope(this)}
  get nearbyPuppets(){
    return !!this.city.titeres && juntoAlTeatro(this) && canApproach(this)
  }
  get pesca(){return this.camera.pesca}
  get juntoPesca(){
    const puesto=puestoCercano(this)
    if(puesto && canApproach(this))return puesto
  }
  get cabalgata(){return this.camera.cabalgata}
  get uvas(){return this.camera.uvas}
  get juntoReloj(){return !this.uvas && miraReloj(this) && canApproach(this)}
  get nearbyValve(){
    if(this.city.riegos && canApproach(this))return llaveCercana(this)
  }
  get nearbyStickers(){
    const a=this.city.cromos
    if(!a || Math.abs(this.walker.x-a.x)>3.92 || Math.abs(this.walker.z-a.z)>3.92 || !canApproach(this))return false
    const [u,v]=offset([0,0],this.walker.x-a.x,this.walker.z-a.z,-a.giro)
    return Math.abs(u)<1.36 && v>.21 && v<3.319
  }
  get juntoAl59(){return cercaDel59(this) && canApproach(this)}
  get nearbyPress(){return !!this.city.torculo && cercaTaller(this) && canApproach(this)}
  get nearbyMarbles(){return !!this.city.canicas && cercaCanicas(this) && canApproach(this)}
  get nearbyTop(){
    const m=this.city.peonza
    if(!m || !canApproach(this))return false
    return (this.walker.x-m.x)**2+(this.walker.z-m.z)**2<1.787**2
  }
  get nearbyGumballs(){
    return !!this.city.urnas && canApproach(this) && maquinaCercana(this.city,this.walker)
  }
  get nearbyStar(){
    if(this.city.placas && canApproach(this))return placaCercana(this.city,this.walker.x,this.walker.z)
  }
  get nearbyHarbour(){return nearbyHarbour(this)}
  get nearbyRink(){return nearbyRink(this)}
  get nearbyCourse(){return nearbyCourse(this)}
  get nearbyKart(){
    const kart=this.city.parqueTrafico?.kart
    return !!kart && canApproach(this) && distance(at(this.walker),kart.access)<1.76
  }
  get nearbySchool(){
    const pista=this.city.parqueTrafico
    if(!pista?.vuelta || !canApproach(this))return false
    const p=at(this.walker)
    return distance(p,pista.vuelta.points[0])<2.12 || distance(p,pista.access)<1.17
  }
  get nearbyPenalty(){
    const spots=this.city.penaltySpots
    if(!spots || !canApproach(this))return
    const here=at(this.walker)
    return spots.find(p=>distance(here,p.access)<1.65)
  }
  get nearbyRayuela(){
    const pistas=this.city.rayuelas
    if(!pistas || !canApproach(this))return
    const here=at(this.walker)
    return pistas.find(p=>distance(here,p.access)<1.65)
  }
  get nearbyScale(){
    if(!canApproach(this))return
    const p=at(this.walker)
    return this.city.scales?.find(t=>distance(p,t.access)<1.65)
  }
  get nearbyDamas(){
    const mesa=this.city.mesaDamas
    return !!mesa && canApproach(this) && distance(at(this.walker),mesa.access)<1.17
  }
  get nearbyKite(){
    const playa=this.city.cometa
    if(!playa || !canApproach(this))return false
    const p=at(this.walker)
    return distance(p,playa.access)<1.868 || distance(p,playa.sitio)<1.636
  }
  get nearbyEncounter(){
    const lista=this.city.encuentros
    if(!lista || !canApproach(this))return
    const here=at(this.walker)
    for(const spot of lista){
      // La muralla de la Hoya está a menos de tres metros del panel,
      // pero la alberca queda varios metros por debajo.
      if(Math.abs(this.walker.y-spot.level)>1.06)continue
      if(distance(here,spot.access)<1.65)return spot
      // También se puede leer pegado a la lámina. No ofrecer la
      // interacción desde detrás de la valla ni al otro lado de un muro.
      const [x,z]=spot.panel,dx=here[0]-x,dz=here[1]-z
      if(dz*Math.cos(spot.yaw)-dx*Math.sin(spot.yaw)<=0)continue
      if(dx*dx+dz*dz<6.25 || spot.figura && distance(here,spot.figura)<2.5)return spot
    }
  }
  readPortrait(spot){
    this.reading=spot
    return true
  }
  get nearbyWalk(){return nearbyWalk(this)}
  // Mantener la acción elegida al terminar el GPS. Una misma puerta
  // permite, por ejemplo, escuchar el ensayo o dirigir el cuarteto.
  get nearbyPlan(){
    const plan=this.goal?.activity?this.goal:this.planHere
    if(!plan || !canApproach(this))return
    const {start,goal,seat,action}=plan
    if(start.person)return this.nearbyEncounter===start?plan:undefined
    if(distance(at(this.walker),plan.p)>1.65)return
    if(action==='cabalgata')return diaDeReyes()?plan:undefined
    if(goal || start.trial || start.indoor && this.doorway?.id===start.roomId ||
       seat && this.nearbyBench?.seat===seat || action==='bike' && this.bikePickup ||
       action==='tren' && this.boarding?.train ||
       action==='scooter' && this.nearbyRide || action==='scope' && this.nearbyScope ||
       start.variant==='Penaltis' && this.nearbyPenalty ||
       start.kart && this.nearbyKart ||
       start.practica && this.nearbySchool || start.rayuela && this.nearbyRayuela===start.rayuela ||
       start.scale && this.nearbyScale || start.skate && this.nearbyRink || start.course && this.nearbyCourse ||
       start.harbour && this.nearbyHarbour || start.variant==='Cabina' && this.canRide)return plan
  }
  startPlanHere(plan){
    const {start,goal,seat,action}=plan
    this.target(null)
    if(action==='cabalgata')return empezarReyes(this,plan)
    if(goal){
      // Llegar con el GPS a la cancela debe dar el mismo paseo sobre
      // el tablero que empezar la visita desde «Qué hacer».
      if(start.id===1 && this.canBoard)this.board()
      this.target(goal)
      faceWalk(this)
      return true
    }
    if(start.person)return this.readPortrait(start)
    if(start.indoor)return this.visitRoom(this.doorway,start.insideAt)
    if(start.trial)return this.startTrial(start)
    if(seat)return sitDown(this,this.nearbyBench)
    if(action==='tren')return boardBus(this,this.boarding)
    if(action==='bike')return takeBike(this)
    if(action==='scooter')return this.toggleScooter()
    if(action==='scope')return observe(this,this.nearbyScope)
    if(start.practica)return empezarVuelta(this)
    if(start.kart)return salidaKart(this)
    if(start.variant==='Penaltis')return startPenalties(this)
    if(start.rayuela)return startRayuela(this)
    if(start.scale)return startWeighing(this)
    if(start.skate)return startSkate(this,this.nearbyRink)
    if(start.course)return startCourse(this,this.nearbyCourse)
    if(start.harbour)return setSail(this,this.nearbyHarbour,start.sailCamera)
    if(start.variant==='Cabina')return startWheel(this)
  }
  get canRide(){
    const w=this.city.wheel
    return !!w && !this.passenger && !this.rider && !this.drive && !this.ride && !this.room && !this.walker.onDeck && distance(at(this.walker),w.entry)<5.88
  }
  get nearCar(){return !this.passenger && !this.rider && !this.ride && !this.room && !this.walker.onDeck && (this.car.bus?busNear(this.car,this.walker):this.toCar<3.65) && !distintoNivel(this.city,this.walker,this.car)}
  get doorway(){
    if(!this.drive && !this.passenger && !this.rider && !this.room && !this.walker.onDeck && this.city.rooms)
      for(const room of this.city.rooms.values())if(room.nearby(this.walker.x,this.walker.z))return room
    return null
  }
  visitRoom(room,insideAt){
    if(!this.enterRoom(room,room.arrivals?.[insideAt]))return false
    if(insideAt && (room.playAt===insideAt || room.watchAt===insideAt || room.startAt===insideAt) && this.roomAction)this.interact()
    return true
  }
  startTrial(place){
    const track=place.id===70?this.city.campra:this.city.track
    if(!track || !runningTrial(this,track,place.trial))return false
    this.sports.update(this)
    return true
  }
  enterRoom(room=this.doorway,position=null,silent=false){
    if(!room || this.drive || this.room || this.passenger || this.rider || this.walker.onDeck)return false
    const door=room.doorAt(this.walker.x,this.walker.z)
    const [u,v,a=0,pitch=.038,level=0]=position || door?.[4] || room.entry
    room.ensure()
    room.deck=level
    const [x,z]=room.point(u,v)
    if(room.blocked(x,z))return false
    this.outside={x:this.walker.x,z:this.walker.z,yaw:this.camera.yaw,approach:door?.[3]}
    this.room=room
    this.roomState=room.start?.(this.time)
    this.placeWalker(x,z,room.yaw+a)
    this.resetCamera()
    this.camera.pitch=pitch
    this.replan()
    if(places[room.id] && !this.found.has(room.id)){
      this.found.add(room.id)
      this.event('discover',places[room.id])
    }
    if(!silent){
      this.announce(!(position && this.roomAction) && room.hint||(this.roomAction?room.title:room.title+' · F para salir'))
      this.event('inside',room.id)
    }
    return true
  }
  get exitDoor(){
    return this.room?.exitAt?.(...this.room.local(this.walker.x,this.walker.z),this.room.deck)
  }
  get roomAction(){
    return this.room?.action?.(this.roomState,...this.room.local(this.walker.x,this.walker.z),this.room.deck)
  }
  leaveRoom(){
    if(!this.room)return false
    const gate=this.exitDoor
    const dest=this.room.doors[gate]
    const open=dest && !this.city.collision(dest[0],dest[1],.35) && !this.touchCar(dest[0],dest[1])
    const [x,z]=open?dest:[this.outside.x,this.outside.z]
    const a=open?dest[3]:this.outside.approach??this.room.approach
    let pos=[x,z]
    // En calles estrechas, la salida de una sala termina en la acera.
    const limite=this.room.exitDistance??4.32
    for(let d=.47;d<=limite;d+=.47){
      const p=offset([x,z],0,d,a)
      if(this.city.collision(...p,.35) || this.touchCar(...p) || !this.room.nearby(...p))break
      pos=p
    }
    const label=this.room.label
    this.room=this.roomState=this.outside=null
    const dir=label==='Carrefour' && distance(at(this.car),pos)<64?heading(pos,at(this.car)):a+Math.PI
    this.placeWalker(...pos,dir)
    this.resetCamera()
    this.traffic?.reset(this.player,this.car)
    this.replan()
    this.announce('Salida · '+label)
    this.event('inside')
    return true
  }
  resolve(place){
    if(place?.variant==='Bicicleta'){
      const site=this.city.entrances?.get(place.id)||place
      return site.views?.Bicicleta||nearestBike(this.city,site.access||site.p)||site
    }
    if(place?.district)return place.access?place:districtVisit(this.city,place)
    if(place?.variant==='Penaltis'){
      const point=this.city.penaltySpots?.[0]
      const stadium=this.city.entrances?.get(9)||places[9]
      return point?{...stadium,access:point.access,face:point.face,variant:place.variant}:stadium
    }
    if(place?.surveyView && !this.city.survey)place=places[place.id]
    const entry=this.city.entrances?.get(place?.id)
    if(place?.surveyView && !this.city.collision(...place.access,.34))return {...entry,...place,p:entry?.p||place.p,carAccess:entry?.carAccess||place.carAccess}
    const view=place?.variant && entry?.views?.[place.variant]
    if(view && (view.deck || !this.city.collision(...view.access,.41)))
      return {...entry,pitch:place.pitch,...view,variant:place.variant}
    if(place?.variant && entry?.transform){
      const access=entry.transform(place.access,place.variant)
      if(!this.city.collision(...access,.41))return {...entry,access,face:entry.transform(place.face,place.variant),pitch:place.pitch}
    }
    return entry||place
  }
  get canBoard(){return !this.rider && !this.drive && !this.room && !this.walker.onDeck && distance(at(this.walker),cablePath[0])<6}
  get canLeaveDeck(){return !this.drive && this.walker.onDeck && distance(at(this.walker),cablePath[0])<5}
  get location(){
    if(this.kart || this.scooter?.lane?.practica || this.nearbyKart || this.nearbySchool)
      return {name:'Parque Infantil de Tráfico',area:'Regiones Devastadas'}
    if(this.skate || this.nearbyRink)return {name:'El Ocho · Parque de San Isidro',area:'Nueva Andalucía'}
    if(this.voyage)return {name:'Faluca Almariya',area:'Bahía de Almería'}
    if(this.ride)return {name:'Noria de la Feria',area:'La Goleta'}
    const course=this.agility?.course||this.nearbyCourse
    if(course)return {name:course.title,area:course.area}
    if(this.room)return {name:this.room.name,area:this.room.title}
    const {x,z}=this.player
    // Los pasadizos de los refugios discurren por debajo del Paseo.
    // Para el rótulo de la calle usar los caminos de la superficie.
    const nearest=this.city.net.nearest(x,z,{named:true,drive:this.drive,radius:36,
      filter:e=>!(e.road.foot && e.road.layer<0)})
    const corner=rotuloBarrio(this.city,x,z,this.drive)
    const area=corner?.area||district(x,z)
    if(!this.drive){
      const star=placaCercana(this.city,x,z)
      if(star)return {name:star.name,area:'Paseo de la Fama · '+star.year}
      if(corner?.name)return corner
      const {adela,pickup,vega,nueva}=this.city
      const garden=nuevaLocation(nueva,x,z)
      if(garden)return {name:garden,area:'Nueva Andalucía'}
      if(vega?.gate && distance([x,z],vega.gate.access)<15)return {name:vega.gate.description,area:'Vega de Acá'}
      if(adela && len2(x-adela.x,z-adela.z)<19)return {name:'CEIP Adela Díaz',area:'Nueva Andalucía'}
      if(pickup && len2(x-pickup.x,z-pickup.z)<19)return {name:'Pistas del antiguo ferial',area}
      if(this.city.survey && villaPlaza(x,z))return {name:'Plaza Villa Pepita',area:'El Zapillo'}
      const bars=this.walker.bench?.seat.bars
      if(bars)return {name:bars.name,area}
      const view=this.city.districtViews?.get(area)
      if(view){
        for(const ref of view.angles||[])if(distance([x,z],ref.access)<8.5)return {name:ref.seat?.bars?.name||ref.description,area}
        if(distance([x,z],view.access)<16)return {name:view.description,area}
      }
    }
    const track=this.city.track
    const onTrack=track && Math.abs(x-track.x)<120 && Math.abs(z-track.z)<120 && (()=>{
      const [u,v]=offset([0,0],x-track.x,z-track.z,-track.yaw)
      return len2(u,Math.max(0,Math.abs(v)-42.195))<53
    })()
    const field=(x-2545)**2/96**2+(z+4)**2/120**2<1
    const shop=distance([x,z],this.resolve(carrefour).access)<42 || this.city.rooms?.get(30)?.nearby(x,z)
    const name=shop?carrefour.name:(!this.drive && this.walker.onDeck)?'Cable Inglés':field?places[9].name:onTrack?places[36].name:
      this.city.hallAt(x,z)?.name || nearest?.e.road.name || area
    return {name,area:name===area?'Almería':area}
  }
  // Keep the outing in progress while replacing the map or the height field.
  // A road can have moved, so re-check each vehicle position before reusing it.
  resumeFrom(previous) {
    const {car,walker,goal,drive,camera}=previous
    let outside=previous.outside || previous.player
    if(!drive && (previous.ride || !previous.city))
      outside=recuperarEmbarque(this.city,outside,!!previous.ride)
    const access=drive && !previous.city && (goal || previous.tour) && previousParking(this.city,car)
    const relocated=access && this.travel(...access,true)
    if(!relocated)this.travel(outside.x,outside.z,drive)
    const hospital=this.city.parkingHospital
    // Al volante se puede reanudar la partida en el Paseo, parado y sin
    // colisiones. En los cruces puede ganar otra vía al buscar la superficie
    // más próxima. Usar la misma plataforma que al aparcar y al caminar.
    const street=this.city.net.surface(car.x,car.z,.6,true) || parkingLane(this.city,at(car)) ||
      hospital?.dentro(car.x,car.z) || drive && !previous.city &&
      this.city.net.grid.cell(car.x,car.z).some(e=>e.paseo && sobrePlataforma(e,car.x,car.z))
    const body=roadBody(this.car)
    if(!relocated && street && !carCollision(this.city,car.x,car.z,car.yaw,null,body) &&
      (drive || distance(at(walker),at(this.walker))<.2 || distance(at(car),at(this.walker))>3.1)){
      Object.assign(this.car,newDriver(),{x:car.x,z:car.z,yaw:car.yaw,travel:car.yaw})
      this.fitCar(car.cauce?-Infinity:car.y)
      this.drive=drive
    }else if(!drive && distance(at(car),at(walker))>35){
      const parked=parkNear(this.city,car.x,car.z,body)
      if(parked && distance(at(parked),at(this.walker))>3.1){
        Object.assign(this.car,{x:parked.x,z:parked.z,yaw:parked.yaw,travel:parked.yaw})
        this.fitCar()
      }
    }
    this.car.lights=car.lights
    this.car.signal=car.signal
    this.car.hazards=car.hazards
    this.car.color=car.color
    if(!drive && walker.onDeck){
      this.drive=false
      this.placeWalker(walker.x,walker.z,walker.yaw)
      this.walker.y=deckAt(walker.x,walker.z,this.city.cable).y
      this.walker.onDeck=true
    }else if(!this.drive){
      this.walker.yaw=walker.yaw
      const {x,z}=this.walker
      if(walker.cauce || previous.city)this.walker.y=sueloVado(this.city,x,z,walker.cauce?-Infinity:walker.y)??this.walker.y
    }
    this.view=previous.view
    this.distanceDriven=previous.distanceDriven
    this.distanceWalked=previous.distanceWalked
    this.distanceScooted=previous.distanceScooted||0
    this.distanceCycled=previous.distanceCycled||0
    this.time=previous.time
    this.sports.update(this)
    this.resetCamera()
    if(!relocated && this.drive===drive && (!drive || Math.abs(angle(car.yaw-this.car.yaw))<.3))
      Object.assign(this.camera,{yaw:camera.yaw,pitch:camera.pitch})
    this.traffic?.reset(this.player,this.car)
    if(previous.room && !this.drive) {
      const room=this.city.rooms?.get(previous.room.id)
      if(room){
        const position=[...previous.room.local(walker.x,walker.z),camera.yaw-previous.room.yaw,camera.pitch,previous.room.deck]
        this.camera.yaw=outside.yaw+room.yaw-previous.room.yaw
        if(!this.enterRoom(room,position,true))this.enterRoom(room,null,true)
        if(this.room && previous.roomState)this.roomState={...previous.roomState}
      }
    }
    if(previous.bike)resumeBike(this,previous)
    if(previous.scooter && !this.drive && !this.room){
      this.camera.yaw=walker.yaw
      if(mount(this,true)){
        this.scooter={...previous.scooter,lane:null,dock:undefined}
        Object.assign(this.camera,{yaw:camera.yaw,pitch:camera.pitch})
      }
    }
    if(previous.ride && this.city.wheel && !this.drive && startWheel(this,true)){
      this.ride={...previous.ride}
      Object.assign(this.camera,{yaw:camera.yaw,pitch:camera.pitch})
      moveCabin(this)
    }
    if(goal && goal!==previous.destinoDiario && goal!==previous.destinoCronica){
      this.tour=previous.tour
      if(goal.parked)this.goal={...goal,p:at(this.car)}
      else if(goal.district)this.goal=districtVisit(this.city,goal)
      else if(goal.id!=null){
        const ficha=places[goal.id],vistas=this.city.entrances?.get(goal.id)?.views
        this.goal=this.resolve(vistas && Object.hasOwn(vistas,goal.variant)?{...ficha,variant:goal.variant}:ficha)
      }else {
        const plan=goal.activity && activities(this,goal.p).find(a=>a.activity===goal.activity)
        this.goal=plan||savedPremise(this.city,goal)||{p:goal.p,name:goal.name,edges:this.city.net.names.get(goal.name)?.edges}
      }
    }
    this.replan()
    return !!relocated
  }
  travel(x,z,drive=this.drive,preferred=null,parking=null,salida=null) {
    const c=this.city
    const body=roadBody({garage:this.car.garage})
    // Las prácticas empiezan ya orientadas en la boca de entrada. Si
    // cambió la cartografía se mantiene la salida habitual a la calle.
    const libre=drive && salida && !carCollision(c,salida.x,salida.z,salida.yaw,null,body)
    const dest=libre?salida:drive?carSpot(c,x,z,body,preferred):c.safeSpawn(x,z,false,preferred)
    if (!dest) {this.announce('No hay una calle libre cerca de ese punto.');return false}
    const park=(u,v)=>parkNear(c,u,v,body)
    this.traslados++
    let car=drive?dest:park(...(parking||[x,z]))
    if(!drive && car && (len2(car.x-x,car.z-z)<9 || deckAt(car.x,car.z).d<6)){
      // Park nearby, clear of the pedestrian's arrival camera and the viaduct.
      for (const [u,v] of [[0,18],[-18,8],[18,8],[0,-19],[0,38]]) {
        const q=park(...offset([x,z],u,v,car.yaw))
        if(q && len2(q.x-x,q.z-z)>11 && deckAt(q.x,q.z).d>7){car=q;break}
      }
    }
    leaveTrack(this)
    this.neighbours.reset()
    this.skate=this.agility=this.weighing=this.cometa=this.damas=this.rayuela=this.penalties=this.voyage=null
    this.walker.bench=null
    this.walker.onDeck=false
    if(this.car.work?.rank)this.car.work.rank.departed=false
    this.car.work=this.transfer=null
    if (car) {
      Object.assign(this.car,newDriver(),{x:car.x,z:car.z,yaw:car.yaw,travel:car.yaw,color:this.car.color})
      this.fitCar()
    }
    releaseSeat(this)
    this.taxiRank=this.chosenBus=this.ride=this.bike=this.parkedBike=this.kart=this.scooter=this.parkedRide=this.room=this.roomState=this.outside=null
    this.dockTarget=this.bikeTarget=this.planHere=this.reading=this.chicle=this.peonza=this.riego=null
    this.drive=drive
    if (!drive) {
      const options=[[x,z],[dest.x,dest.z]]
      for (let d=1.6;d<6;d+=.95) for (const s of [-1,1]) {
        options.push(offset(at(dest),s*d,0,dest.yaw))
        if (car) options.push(offset(at(car),s*d,0,car.yaw))
      }
      const p=options.find(q=>!c.collision(...q,.33) && !this.touchCar(...q))
      if (!p) {this.drive=true;this.announce('No hay sitio para bajar aquí.');return false}
      this.placeWalker(...p,dest.yaw)
    }
    this.exitRequested=false
    this.streetTimer=0
    this.resetCamera()
    this.sports.update(this)
    prepararTren(this)
    if(this.city.correderas)for(const puerta of this.city.correderas)puerta.apertura=0
    this.traffic?.reset(this.player,this.car)
    this.replan()
    return true
  }
  // Face the shop with the driver's door one step away. Follow the
  // orientation of the façade if an imported footprint moved the entrance.
  parkAtShop(place){
    if(place.parkingPose){
      const [x,z,yaw]=place.parkingPose
      if(!carCollision(this.city,x,z,yaw,null,roadBody(this.car))){
        Object.assign(this.car,{x,z,yaw,travel:yaw})
        this.fitCar()
        this.traffic?.reset(this.player,this.car)
        return
      }
    }
    const a=heading(place.access,place.face)-heading(carrefour.access,carrefour.face)
    const p=at(this.walker)
    for(const [u,v] of [[2.2,2.44],[2.25,-2.36],[1.84,1.52],[2.5,-1.47]]){
      const [x,z]=offset(p,u,v,a)
      const nearby=this.city.net.surface(x,z,3.8,true)
      if(!nearby || nearby.e.road.foot || carCollision(this.city,x,z,a,null,roadBody(this.car)))continue
      Object.assign(this.car,{x,z,yaw:a,travel:a})
      this.fitCar()
      this.traffic?.reset(this.player,this.car)
      return
    }
  }
  visit(place,drive){
    if(!drive && place.variant==='Recogida' && this.city.survey)
      place=parkingPoints(this.city).find(p=>p.street==='Carrefour Almería')||place
    const {quickDrive,quickRide,taxiTo,driver,fromCab,trial}=place
    if(place.ref && place.line && !drive){
      const stop=boardingPlaces(this.city).find(q=>q.platform.ref===place.ref)
      const departure=stop?.platform.departures.find(d=>d.line===place.line)
      if(departure)place={...stop,departure}
    }
    if(quickDrive)drive=true
    const indoors=place?.indoor,variant=place?.variant,insideAt=place?.insideAt
    place=this.resolve(place)
    const stadiumParking=this.city.survey && (variant==='Barrera'||variant==='ParkingEstadio')
    if(stadiumParking)drive=true
    const preferred=place.edges?r=>r.name===place.name:null
    const mirador=place.id===33 && !drive
    const to=stadiumParking?place.access:mirador?cablePath[0].slice(0,2):
      quickDrive && place.parkingEntry || destination(place,drive)
    if(!this.travel(...to,drive,preferred,place.carAccess,place.salidaCoche))return false
    if(!drive && place.dock!=null)this.dockTarget=place.dock
    if(!drive && place.bikeId!=null)this.bikeTarget=place.bikeId
    if(!drive && place.face) {
      const yaw=heading(at(this.walker),place.face)
      this.walker.yaw=this.camera.yaw=yaw
      this.camera.pitch=place.pitch??.07
      if(place.id===carrefour.id)this.parkAtShop(place)
      if(place.platform){
        const d=place.departure||place.platform.departures[0]
        this.traffic?.arriveAt(place.platform,d.line,this.time,d)
      }
      if(place.id===73)this.traffic?.arriveAt(56,variant==='Articulado'?11:3,this.time)
      if(place.id===74){
        const back=variant==='CentroBus'
        this.traffic?.arriveAt(back?388:385,back?30:19,this.time)
      }
      if(place.id===1 || mirador)this.board(mirador,place)
      if(place.district && place.seat){
        const offer=this.nearbyBench
        if(offer?.seat===place.seat){
          if(this.view===2)this.walker.yaw=this.camera.yaw=place.seat.yaw
          sitDown(this,offer)
        }
      }
    }else if(drive && place.face && this.view!==2){
      const target=arrivalView(place)
      this.camera.yaw=heading(at(this.car),target)
      this.camera.pitch=target[2]+this.car.pitch*.72-(this.view===1?.108:0)
      this.camera.framed=target
      const side=Math.sin(this.camera.yaw-this.car.yaw)
      this.camera.offset=-Math.sign(side)*smooth(.49,.95,Math.abs(side))*1.46
      this.frameCar()
    }
    this.target(null)
    if(!drive && place.person){
      if(Number.isFinite(place.hour))this.hour=place.hour
      this.readPortrait(place)
    }
    if(!drive && place.variant==='Penaltis')startPenalties(this)
    if(!drive && place.rayuela)startRayuela(this)
    if(!drive && place.practica)empezarVuelta(this)
    if(!drive && place.scale)startWeighing(this)
    if(!drive && place.skate)startSkate(this,place.skate)
    if(!drive && place.course && this.nearbyCourse===place.course)startCourse(this,place.course)
    if(!drive && place.harbour)setSail(this,place.harbour,place.sailCamera)
    if(['Feria','Noria','Anillo','Surtidores','Agua','CinePlaza','SirenaLuz','Marcador'].includes(variant))this.hour=21.6
    if(variant==='Atardecer')this.hour=19.36
    if(!drive && place.district && Number.isFinite(place.hour))this.hour=place.hour
    if(!drive && trial)this.startTrial({...place,trial})
    const laneRide=(place.id===4 || place.id===19 || place.id===43 || variant==='PatineteEstadio') && this.city.survey && variant?.startsWith('Patinete')
    if(!drive && (place.id===76 || laneRide) && this.toggleScooter())this.camera.pitch=this.view===2?.282:place.pitch
    if(laneRide && this.scooter){
      if(variant==='PatineteEstadio')this.laneTrip('Estadio · Carril sur',[1562.61,-355.16])
      if(variant==='PatineteAzana')this.laneTrip('Estadio · Carril sur')
      if(variant==='PatineteGeneralife')this.laneTrip('Pabellón Rafael Florido')
    }
    if(variant==='PatineteLuz' && this.scooter){
      this.view=2
      this.hour=21.6
      this.resetCamera()
      this.switchAssist()
    }
    if(variant==='Cabina' && !drive && this.canRide)startWheel(this)
    if(Number.isInteger(driver)){
      const ref=place.platform?.ref??(driver===1?409:place.id===73?56:driver===30?388:385)
      const station=this.city.transit?.find(s=>s.ref===ref)
      const departure=station?.departures?.find(d=>d.line===driver)
      if(!takeBus(this,departure))this.announce('Sin salida de la L'+driver+' en este punto')
      else if(fromCab){this.view=2;this.resetCamera()}
      return true
    }
    if(driver==='taxi'){
      if(!takeTaxi(this))this.announce('No hay un taxi disponible en esta parada')
      return true
    }
    if(stadiumParking){
      // A one-way approach into Tribuna in the arrival view. A free
      // visit to the map still chooses either side of the service road.
      const car=this.car,dir=heading(at(car),place.face)
      if(Math.cos(car.yaw-dir)<0){
        car.yaw=car.travel=angle(car.yaw+Math.PI)
        this.fitCar()
      }
    }
    if(quickDrive || stadiumParking)this.resetCamera()
    // Conservar la foto desde el coche aunque el último tramo guiado
    // empiece en la propia parada, como ocurre en la plaza de la Estación.
    const tramo=place.streetWalk
    if(drive && place.continueOnFoot &&
      (place.rincon || place.id===33 || tramo && (!place.roadside || tramo.leadIn)))this.target(place)
    if(quickRide && !drive && this.traffic?.enabled){
      if(taxiTo!=null){
        if(this.interact()==='taxi' && !this.bookTaxi(places[taxiTo]))this.taxiRank=null
      }else if(this.boarding)this.interact()
    }
    if(indoors && !drive){
      const room=this.city.rooms?.get(place.roomId??place.id)
      if(room){
        const door=room.doors.find(([x,z])=>!this.city.collision(x,z,.35) && !this.touchCar(x,z))
        if(door){
          this.placeWalker(door[0],door[1],room.approach)
          this.camera.yaw=room.approach
        }
        this.visitRoom(room,insideAt)
      }
    }
    return true
  }
  board(mirador=false,view=places[33]){
    const w=this.walker
    const p=mirador?view.access:cablePath[0]
    this.placeWalker(p[0],p[1],heading(p,mirador?view.face:cablePath[1]))
    w.y=deckAt(p[0],p[1],this.city.cable).y
    w.onDeck=true
    this.resetCamera()
    this.camera.pitch=mirador?view.pitch:.105
    this.replan()
    this.announce('Cable Inglés · Vuelve al inicio para bajar')
  }
  resetCamera() {
    this.transfer=null
    const bus=this.drive && this.car.bus
    this.camera={yaw:this.player.yaw,pitch:bus?(this.view===2?.272:.227):this.drive?.203:this.rider?(this.view===2?.282:.146):.15,length:bus?(this.car.line===1?9.7:this.car.articulated?21.91:14.11):this.drive?6.62:this.rider?4.3:3.46,manual:0}
    this.impact=0
  }
  returnToCar(){
    this.skate=this.agility=this.weighing=this.cometa=this.damas=this.rayuela=this.penalties=this.voyage=null
    leaveTrack(this)
    this.walker.bench=null
    releaseSeat(this)
    this.ride=this.bike=this.kart=this.scooter=this.room=this.roomState=this.outside=null
    this.drive=true
    this.exitRequested=false
    this.resetCamera()
    this.traffic?.reset(this.player,this.car)
    if(this.goal?.parked)this.goal=null
    this.replan()
    this.event('door')
  }
  get streetRecovery(){
    if(this.drive && this.goal && !this.route && !this.car.work && !this.car.bus)
      return previousParking(this.city,this.car,true)
  }
  recover() {
    this.reading=null
    if(this.roomState?.practica)return repetir(this)
    leaveSkate(this)
    this.agility=this.weighing=this.cometa=this.damas=this.rayuela=this.penalties=this.voyage=null
    putAway(this)
    this.walker.bench=null
    leaveTrack(this)
    if(this.passenger)return leavePassenger(this,'Has bajado junto a la acera')
    if(this.bike)return leaveBike(this,true)
    if(this.kart)return bajarKart(this,true)
    if(this.scooter){
      dismount(this,true)
      this.announce('Patinete guardado · R para recuperar el coche')
      return
    }
    if(this.ride){leaveWheel(this);return}
    if(this.room){this.leaveRoom();return}
    this.transfer=null
    if(this.car.bus)return recoverBus(this)
    if(this.car.work?.kind==='taxi'){
      const p=carSpot(this.city,this.car.x,this.car.z,roadBody(this.car))
      if(p){
        const {work,color}=this.car
        work.lane=null
        Object.assign(this.car,newDriver(),{x:p.x,z:p.z,yaw:p.yaw,travel:p.yaw,work,color})
        this.fitCar();this.returnToCar()
        this.announce('Taxi recolocado en la calzada')
      }
      return
    }
    if (!this.drive) {
      const {x,z}=this.walker
      const s=parkNear(this.city,x,z,roadBody(this.car))
      if (s && !this.walker.onDeck && len2(s.x-x,s.z-z)>2.8 && len2(s.x-x,s.z-z)<55) {
        Object.assign(this.car,newDriver(),{x:s.x,z:s.z,yaw:s.yaw,travel:s.yaw,color:this.car.color})
        this.fitCar()
        this.traffic?.reset(this.player,this.car)
        this.announce('Coche aparcado a '+asDistance(this.toCar))
        return
      }
    }
    const access=this.streetRecovery || this.drive && previousParking(this.city,this.car)
    const {lights}=this.car
    if(this.travel(...(access||at(this.player)),true)){
      if(access)this.car.lights=lights
      this.announce(access?'Coche recuperado · '+this.location.name:'Coche recolocado en la calzada')
    }
  }
  fitCar(nivel) {
    fitChassis(this.car,this.city,0,0,0,nivel)
  }
  placeWalker(x,z,yaw,nivel) {
    const y=this.groundY(x,z,nivel)
    Object.assign(this.walker,{x,z,y,yaw,phase:0,airY:null,motion:null,stance:null,bench:null,vy:0,vx:0,vz:0,speed:0,jump:0,gait:0,gesture:0,elapsed:0,onDeck:false})
  }
  touchCar(x,z){
    if(!this.drive && distintoNivel(this.city,this.walker,this.car))return false
    if(this.car.bus)return busHit(this.car,x,z,.327)
    const c=this.car,dx=x-c.x,dz=z-c.z
    const a=Math.sin(c.yaw),b=Math.cos(c.yaw)
    const body=personal(c)?.b
    return Math.abs(dx*b+dz*a)<(body?body.w+.305:1.22) && Math.abs(dx*a-dz*b)<(body?body.n+.308:2.57)
  }
  groundY(x,z,nivel) {
    if(this.room)return this.room.floor(x,z)
    const p=this.walker
    return walkLevel(this.city,x,z,nivel??(p && Math.abs(x-p.x)<3 && Math.abs(z-p.z)<3?p.y:undefined))
  }
  get nearbyRide(){return nearbyRide(this)}
  get nearbyBike(){return nearbyBike(this)}
  get bikePickup(){
    const b=this.nearbyBike
    if(!b)return
    if(this.bikeTarget===b.id || this.goal?.bikeId===b.id || b===this.parkedBike)return b
    const ride=this.nearbyRide
    if(ride && (ride===this.parkedRide || ride.dock===this.dockTarget || ride.dock===this.goal?.dock))return
    return b
  }
  toggleScooter(){
    if(this.kart)return bajarKart(this)
    if(this.bike)return stopBike(this)
    if(this.rayuela)return hop(this,2)
    if(this.skate)return skateJump(this.skate,true)
    if(this.agility || this.weighing || this.cometa || this.damas || this.penalties || this.voyage)return false
    putAway(this)
    leaveTrack(this)
    if(this.passenger)return false
    const s=this.scooter
    if(!s)return mount(this)
    if(Math.abs(s.speed)<.5)return dismount(this)
    s.exit=!s.exit
    this.announce(s.exit?'Frenando para bajar…':'Sigues en el patinete')
    return true
  }
  bookTaxi(place){
    if(!callTaxi(this,this.resolve(place)))return false
    movePassenger(this,0,{})
    return true
  }
  get serviceHint(){
    if(!this.drive)return null
    if(this.car.bus)return busHint(this)
    if(this.car.work?.kind==='taxi')return taxiHint(this)
    return null
  }
  get onCycleTrack(){return !!this.kart || !!this.rider && (!!this.rider.lane || !!trackNear(this))}
  switchAssist(){
    if(this.kart)return guiaKart(this)
    if(this.weighing || this.cometa || this.damas || this.rayuela || this.penalties)return false
    if(this.skate)return skateAssist(this.skate)
    if(this.voyage)return toggleHelm(this.voyage)
    if(this.agility)return signalDog(this.agility,'right')
    const t=this.training
    if(t){
      if(t.finish)return runningTrial(this,t.track,t.meters)
      leaveTrack(this)
      this.announce('Cronómetro detenido · Paseo libre')
      return true
    }
    return this.rider?cycleAssist(this):busAssist(this)
  }
  serviceAction(){
    if(this.skate || this.weighing || this.cometa || this.damas || this.rayuela || this.penalties || this.voyage)return
    if(this.agility)return signalDog(this.agility,'left')
    if(!this.drive){
      const offer=this.boarding
      if(offer?.taxi)takeTaxi(this)
      else if(offer?.departure)takeBus(this,offer.departure)
      return
    }
    if(this.car.bus)busKey(this)
    else if(this.car.work?.kind==='taxi')taxiKey(this)
  }
  interact(){
    if(this.pesca)return pulsarPesca(this)
    const puesto=this.juntoPesca
    if(puesto)return empezarPesca(this,puesto)
    if(this.cabalgata)return accionReyes(this,'enter')
    if(this.uvas)return comerUva(this)
    if(this.juntoReloj)return tomarUvas(this)
    const plan=this.nearbyPlan
    if(plan)return this.startPlanHere(plan)
    if(this.cometa){
      this.cometa=null
      this.resetCamera()
      return true
    }
    if(this.damas){
      this.damas=null
      return true
    }
    if(this.weighing){
      this.weighing=null
      return true
    }
    if(this.rayuela){
      this.rayuela=null
      return true
    }
    if(this.penalties){
      this.penalties=null
      this.resetCamera()
      return true
    }
    if(this.nearbyPenalty)return startPenalties(this)
    if(this.nearbyRayuela)return startRayuela(this)
    if(this.nearbyKart)return salidaKart(this)
    if(this.nearbySchool)return empezarVuelta(this)
    if(this.nearbyScale)return startWeighing(this)
    if(this.nearbyDamas)return empezarDamas(this)
    if(this.nearbyPuppets)return campanilla(this)
    if(this.nearbyKite)return soltarCometa(this)
    if(this.skate)return leaveSkate(this)
    if(this.voyage)return landBoat(this)
    const harbour=this.nearbyHarbour
    if(harbour)return setSail(this,harbour)
    if(this.agility){
      this.agility=null
      return true
    }
    if(putAway(this))return true
    if(this.walker.bench)return rise(this.walker)
    if(this.passenger)return stopRequest(this)
    if(this.car.work?.exchange)return
    if(!this.drive && this.car.bus && this.nearCar)return enterBus(this)
    if(this.rider)return this.toggleScooter()
    if(this.ride)return leaveWheel(this)
    if(this.bikeTarget!=null && this.bikePickup)return takeBike(this)
    if(this.canRide)return startWheel(this)
    if(this.room){
      if(!this.roomAction)return this.leaveRoom()
      const message=this.room.operate(this.roomState,this)
      if(message)this.announce(message)
      this.event('click',1)
      return true
    }
    if(this.doorway)return this.enterRoom()
    const offer=this.boarding
    if(offer?.taxi){
      this.taxiRank=offer.taxi
      return 'taxi'
    }
    if(offer)return boardBus(this,offer)
    if (this.drive) {
      if (Math.abs(this.car.speed)>.88){
        this.exitRequested=!this.exitRequested
        this.announce(this.exitRequested?'Frenando para bajar…':'Sigues al volante')
      } else this.exitVehicle()
    } else if (this.canBoard) this.board()
    else if (this.nearCar) {
      const transfer=beginTransfer(this,this.viewpoint(0,this.aspect),true)
      this.drive=true
      this.resetCamera()
      this.transfer=transfer
      this.replan()
      this.event('door')
    } else if (this.canLeaveDeck) {
      const yaw=heading(cablePath[0],cablePath[1])+Math.PI
      for (const d of [7,8,6,5,4,0]) {
        const [x,z]=offset(cablePath[0],0,-d,yaw)
        if(!this.city.collision(x,z,.34) && !this.touchCar(x,z)){
          this.placeWalker(x,z,yaw)
          this.resetCamera();this.replan();break
        }
      }
    } else if(this.bikePickup)return takeBike(this)
    else if(this.nearbyRide)return this.toggleScooter()
    else if(startSkate(this,this.nearbyRink))return true
    else if(startCourse(this,this.nearbyCourse))return true
    else if(observe(this,this.nearbyScope || this.nearbyStar))return true
    else if(this.juntoAl59)return recuerdo59(this)
    else if(this.nearbyPress)return usarTorculo(this)
    else if(this.nearbyMarbles)return jugarCanicas(this)
    else if(this.nearbyTop)return jugarPeonza(this)
    else if(this.nearbyStickers)return abrirSobre(this)
    else if(this.nearbyGumballs)return girarManivela(this)
    else if(accionarRiego(this,this.nearbyValve))return true
    else if(sitDown(this,this.nearbyBench))return true
    else if(followPark(this))return true
    else if(this.nearbyEncounter)return this.readPortrait(this.nearbyEncounter)
    else this.announce('Coche a '+asDistance(this.toCar)+' · R para recuperarlo')
  }
  exitVehicle() {
    if(this.car.bus)return exitBus(this)
    const c=this.car
    const target=this.camera.framed
    const preferred=target && Math.sin(this.camera.yaw-c.yaw)>0?1:-1
    c.speed=c.slide=c.steer=0
    if(c.chassis){
      c.chassis.side=c.chassis.yawRate=c.chassis.derrape=c.chassis.patinaje=0
      c.chassis.deriva=c.chassis.mano=false
    }
    this.exitRequested=false
    for (const side of [preferred,-preferred]) {
      const door=offset(at(c),side*(roadBody(c).w+.38),0,c.yaw)
      if(this.city.collision(...door,.33))continue
      for(const u of [1.62,2.1,2.72]) for(const v of [1.086,.51,0,-.9,1.7,-1.7]) {
        const p=offset(at(c),u*side,v,c.yaw)
        if(this.city.collision(...p,.4) || this.traffic?.hitCar(...p,1.3) || !freeStep(this,...p,door))continue
        const before=this.viewpoint(0,this.aspect)
        this.drive=false
        this.placeWalker(...p,target?heading(p,target):c.yaw,c.y)
        const transfer=beginTransfer(this,before,false)
        this.resetCamera()
        this.transfer=transfer
        if(target)this.camera.pitch=target[2]
        this.replan()
        this.event('door')
        return true
      }
    }
    this.announce('Acércate a una zona con más espacio para bajar.')
    return false
  }
  jump() {
    if(this.uvas || this.pesca || this.cabalgata)return
    if(this.roomState?.practica)return this.room.juego.pulsar(this.roomState.practica,this)
    if(this.penalties)return
    if(this.rayuela)return hop(this,1)
    if(this.skate)return skateJump(this.skate)
    if(this.voyage)return
    if(this.agility)return signalDog(this.agility,'jump')
    if(this.weighing || this.cometa || this.damas || this.roomState?.playing || this.music)return
    if(putAway(this))return true
    if(this.walker.bench)return rise(this.walker)
    if(this.ride||this.passenger||this.rider)return
    this.transfer=null
    if(!this.drive)takeOff(this.walker,this.walker.onDeck?null:this.walkFloor)
  }
  look(dx,dy){
    if(this.uvas || this.pesca || this.cabalgata)return
    if(this.roomState?.practica)return
    if(this.skate || this.rayuela || this.penalties)return
    if(this.voyage)return sailLook(this.voyage,dx,dy)
    if(this.weighing || this.cometa || this.damas || this.roomState?.playing || this.music || this.agility)return
    if(this.camera.scope)return aim(this,dx,dy)
    this.camera.chicles=this.camera.peonza=this.camera.riego=false
    this.camera.titeres=this.camera.canicas=this.camera.torculo=this.camera.recuerdo59=null
    this.camera.sobre=null
    if(this.neighbours.contact && (Math.abs(dx)+Math.abs(dy))>.001)this.neighbours.override=true
    this.camera.framed=null
    this.camera.yaw+=dx
    this.camera.pitch=clamp(this.camera.pitch+dy,-.45,1.14)
    this.camera.manual=2.3
  }
  changeCamera(){
    if(this.uvas || this.pesca || this.cabalgata)return
    if(this.cometa){
      this.cometa.camara=(this.cometa.camara+1)%3
      return
    }
    if(this.damas)return
    if(this.penalties){
      if(this.penalties.phase!=='finished')this.penalties.close=!this.penalties.close
      return
    }
    const game=this.weighing||this.rayuela||this.roomState?.practica
    if(game){
      game.side=!game.side
      return
    }
    if(this.voyage){
      const t=this.voyage
      t.camera=(t.camera+1)%4
      t.tilt=t.orbit=t.manual=0
      return
    }
    if(this.skate){
      this.skate.camera=(this.skate.camera+1)%3
      return
    }
    if(this.agility){
      this.agility.camera=(this.agility.camera+1)%3
      return
    }
    if(this.camera.scope)return changeZoom(this)
    if(this.passenger)return passengerCamera(this)
    if(this.ride){
      this.ride.view=(this.ride.view+1)%3
      this.announce(['Desde la cabina','Exterior de la noria','Panorámica de la Feria'][this.ride.view])
      return
    }
    this.view=(this.view+1)%3
    this.resetCamera()
    this.announce(cameraNames[this.view])
  }
  // Keep the GPS on the exact marked cycleway, including the side of
  // a roundabout selected by steering assistance. After a manual detour
  // normal route planning resumes from the player's current street.
  laneTrip(name,via=null){
    const preferred=via&&this.city.net.route(at(this.player),via,false,true)
    if(!cycleAssist(this,preferred))return
    const lane=this.rider.lane
    this.goal={name,p:lane.nodes.at(-1),icon:'pin'}
    this.route=makeRoute(lane.nodes,false,lane.edges)
    this.route.cycleTrip=true
    this.remaining=this.route.total
    this.routeWait=2
    this.announce('Patinete · '+name+' · Mantén pulsado el acelerador')
  }
  startTour(id,index=0) {
    const tour=tours[id]
    if(!tour || !Number.isInteger(index) || index<0 || index>=tour.ids.length)return false
    if(this.kart)bajarKart(this,true)
    leaveSkate(this)
    this.agility=this.weighing=this.cometa=this.damas=this.rayuela=this.penalties=this.voyage=null
    this.tour={id,index}
    const stops=stopsFor(this.tour,this)
    this.goal=stops[index]
    this.replan()
    this.announce('Parada '+(index+1)+' de '+stops.length+' · '+this.goal.name)
    return true
  }
  get stopCount(){return this.tour?stopsFor(this.tour,this).length:0}
  nextStop(){
    const t=this.tour
    if(!t)return
    if(t.index+1<this.stopCount)this.startTour(t.id,t.index+1)
    else {
      this.target(null)
      this.toursDone.add(t.id)
      this.announce('Ruta completada · '+tours[t.id].name)
      this.event('tour',t.id)
    }
  }
  target(place){
    this.planHere=null
    this.lastMetres=false
    if(place){
      if(this.kart)bajarKart(this,true)
      if(this.scooter?.lane?.practica)this.scooter.lane=null
      leaveSkate(this)
      this.agility=this.weighing=this.cometa=this.damas=this.rayuela=this.penalties=this.voyage=null
    }
    if(this.training && place)leaveTrack(this)
    this.tour=null
    this.goal=this.resolve(place)
    const work=this.car.work
    if(this.car.bus && !this.goal?.busStop && work)work.assist=false
    if(this.drive && work?.kind==='taxi' && work.customer && place){
      work.destination=this.goal
      work.due=false
    }
    this.replan()
    if (place) this.announce(this.route?'GPS · '+(this.goal.parkWalk?this.goal.description:place.name):'Destino marcado · Sin ruta continua')
  }
  walkingRoute(start,place){
    const walk=place.parkWalk,street=footAccess(this.city,place)
    const path=walk?joinWalk(this.city,start,walk,distance(place.access,walk.points[0])<.1):
      place.seat?.bars && birdRoute(this.city,start,place)
    // Al pedir la ruta al inicio de un plan se puede llegar por la
    // acera. Una vez iniciado, conservar el paseo en el sentido elegido.
    if(path && (!place.goal || !walk?.canJoin))return path
    return street && joinWalk(this.city,start,street,false) ||
      linkedWalk(this.city,start,destination(place,false),!!street) || path
  }
  routeTo(place,origin=null){
    if(!place)return null
    if(this.taxiRank && !origin)return taxiRoute(this,place)
    const route=this.planRoute(place,origin)
    return origin?route:this.avoidCar(route,place)
  }
  // La vista previa del mapa, el GPS y la vuelta a la acera deben dar
  // la misma salida a pie. Las siguientes etapas empiezan en otra calle.
  avoidCar(route,place){
    if(!route || this.drive || this.passenger || this.rider || this.room || this.walker.onDeck ||
      this.car.bus || place.parked || this.toCar>=12 && this.toCar>(route.departure||0)+5)return route
    return walkFromCar(this.city,at(this.walker),this.car,route)
  }
  // Al elegir otro destino con el coche ya en su entrada, el mapa y el
  // navegador muestran el mismo tramo a pie. Al bajar, replan ajusta
  // el inicio al lado por el que haya salido el personaje.
  parkingPreview(place,route,left=route?.total){
    if(!this.drive || this.car.work || this.taxiRank ||
      !parkForActivity(place) && !(place.continueOnFoot && (place.streetWalk || place.id===33 || place.deck)))return null
    const start=at(this.car)
    if(!nearArrival(distance(start,destination(place,true)),route,left))return null
    const walk=this.planRoute(place,start,false)
    return walk && {...walk,parkedAt:start}
  }
  planRoute(place,origin,drive=this.drive){
    const start=origin||at(this.outside||this.player),goal=destination(place,drive)
    const deck=!origin && !drive && this.walker.onDeck
    const far=!drive && (place.id===33 || place.deck)
    if(drive && !this.car.work && !this.car.bus){
      const exit=parkingRoute(this.city,start,goal)
      if(exit)return exit
    }
    if(!drive && !this.rider && !deck && !far){
      const walk=this.walkingRoute(start,place)
      if(walk)return walk
      const street=footAccess(this.city,place)||accessWalk(this.city,place)
      const exit=!far && (fromFootpaths(this.city,start,goal,street) || fromVisit(this.city,start,goal,street))
      if(exit)return exit
      if(street){
        const trail=(!place.streetWalk && joinWalk(this.city,start,street,false)) || streetRoute(this.city,start,street)
        if(trail)return trail
      }
    }
    if(!deck && !far)return this.city.net.route(start,goal,drive,!!this.rider)
    const gate=cablePath[0].slice(0,2)
    const part=deck?deckAt(...start).index:1
    let points,before=[],after=[]
    if(far){
      const rampa=this.city.entrances?.get(1)?.streetWalk
      const approach=deck?null:(!this.rider && (rampa && joinWalk(this.city,start,rampa,false) ||
        linkedWalk(this.city,start,gate) || fromFootpaths(this.city,start,gate) ||
        fromVisit(this.city,start,gate))) || this.city.net.route(start,gate,false)
      if(!deck && !approach && distance(start,gate)>50)return null
      if(approach)before=approach.edges
      points=deck?[start]:[...(approach?.points||[start]),gate]
      // Terminar en el tramo del mirador elegido. Al volver hacia la
      // explanada desde el extremo, recorrer los quiebros en orden inverso.
      const end=deckAt(...goal).index
      const via=end>=part?cablePath.slice(part,end):cablePath.slice(end,part).reverse()
      points.push(...via.map(p=>p.slice(0,2)),goal)
    }else{
      // Desde el pie de la pasarela se sigue la misma ruta que al bajar,
      // incluidos la acera y el último tramo hasta la puerta.
      const path=this.routeTo(place,gate)
      if(!path && distance(gate,goal)>50)return null
      if(path)after=path.edges
      points=[start,...cablePath.slice(0,part).reverse().map(p=>p.slice(0,2)),...(path?.points||[goal])]
    }
    const bridge=Array(points.length-1-before.length-after.length).fill({road:{name:'Cable Inglés'}})
    const route=makeRoute(points,false,[...before,...bridge,...after])
    route.deck=true
    if(deck && far)route.guidedWalk=true
    return route
  }
  replan(){
    this.routeWait=2
    const dest=destination(this.goal,this.drive)
    this.route=this.passenger?.route||this.routeTo(this.goal)
    this.remaining=this.route?.total??(dest?distance(at(this.player),dest):0)
    this.walkPreview=this.goal && !this.tour?this.parkingPreview(this.goal,this.route):null
    if(!this.walkPreview)this.lastMetres=false
  }
  navigation(dt) {
    if(this.room)return
    this.routeWait-=dt
    const p=this.player
    if(this.planHere && distance(at(p),this.planHere.p)>3.6)this.planHere=null
    this.streetTimer-=dt
    if(this.streetTimer<=0 && (this.drive || !this.walker.onDeck)){
      this.streetTimer=.21
      const snap=this.city.net.nearest(p.x,p.z,{drive:this.drive,walk:!this.drive,named:true,radius:14})
      const road=snap?.e.road
      const aligned=!this.drive || Math.abs(Math.cos(p.yaw-snap?.e.yaw))>.49
      if(road && aligned && snap.d<road.width*.5+(this.drive?.57:road.foot?.87:3.74) && !this.visited.has(road.name)){
        this.visited.add(road.name)
        this.event('street',road.name)
      }
    }
    if(this.goal?.busStop && this.car.bus && this.drive && this.route){
      const p=routeProgress(this.route,this.car.x,this.car.z)
      if(!this.car.work.assist)this.remaining=p.left
    }else if (this.goal && !this.passenger) {
      const direct=distance(at(p),destination(this.goal,this.drive))
      const guided=!this.drive && !this.rider &&
        (this.goal.seat?.bars || this.goal.parkWalk || this.route?.guidedWalk || footAccess(this.city,this.goal))
      if(this.route){
        const progress=routeProgress(this.route,p.x,p.z)
        this.remaining=progress.left
        if(progress.off>(this.drive?22:14) && this.routeWait<0)this.replan()
        else if(guided && !this.route.guidedWalk && this.routeWait<0){
          // Al volver del desvío, recuperar la acera del paseo aunque
          // el GPS aún tenga una ruta válida por la calle paralela.
          const walk=this.walkingRoute(at(p),this.goal)
          if(walk){
            this.route=this.avoidCar(walk,this.goal)
            this.remaining=this.route.total
          }
          this.routeWait=1
        }
      } else {
        this.remaining=direct
        if(this.routeWait<0) this.replan()
      }
      // The stadium lane first passes the end of the circuit on the
      // opposite side of the road. Finish only on the final approach.
      const arrived=guided?direct<.81:this.goal.activity && !this.drive && !this.rider?direct<1.346:
        nearArrival(direct,this.route,this.remaining)
      // El fin de la calzada no tiene por qué coincidir con el destino.
      // Conservar la puerta al bajar del vehículo y terminar a pie.
      const plan=this.goal.activity && this.goal
      const approach=!this.car.work && ((this.rider || this.drive) && parkForActivity(this.goal) ||
        this.drive && !this.tour && this.goal.continueOnFoot)
      if(arrived && approach){
        if(!this.lastMetres)this.announce(this.drive?'Aparca y sigue a pie':'Baja para continuar a pie')
        if(this.walkPreview?distance(at(p),this.walkPreview.parkedAt)>3:!this.lastMetres)
          this.walkPreview=this.parkingPreview(this.goal,this.route,this.remaining)
        this.lastMetres=true
      }else if(arrived){
        const name=this.goal.parkWalk && !plan?this.goal.description:this.goal.name
        this.event('arrived')
        if(this.tour)this.nextStop()
        else{
          const w=this.car.work
          const {bikeId,dock}=this.goal
          this.target(null)
          if(!this.drive && !this.rider){
            if(plan)this.planHere=plan
            if(bikeId!=null)this.bikeTarget=bikeId
            if(dock!=null)this.dockTarget=dock
          }
          if(this.drive && w?.kind==='taxi' && w.customer){
            w.due=true
            this.announce('Detén el taxi · Y para dejar al pasajero')
          }else this.announce('Has llegado · '+name)
        }
      }else{
        this.lastMetres=false
        this.walkPreview=null
      }
    }
    // Los radios son de 40 y 45 m: basta mirar cada 0,21 s, como el rótulo
    // de la calle. Un viaje o la salida de un interior mueven al jugador
    // de golpe y se atienden en el mismo paso, sin esperar al turno.
    this.placeTimer-=dt
    const here=this.placeAt
    if(this.placeTimer>0 && len2(p.x-here[0],p.z-here[1])<12)return
    this.placeTimer=.21
    here[0]=p.x;here[1]=p.z
    for(const original of places){
      if(this.found.has(original.id))continue
      const place=this.resolve(original)
      if(distance(here,place.p)<45 || (place.access && distance(here,destination(place,this.drive))<40)){
        this.found.add(place.id)
        this.event('discover',place)
      }
    }
  }
  indicate(side){
    if(!this.drive)return
    const c=this.car
    if(!side){c.hazards=!c.hazards;c.signal=0}
    else {c.signal=c.signal===side?0:side;c.hazards=false}
    c.turned=false
    c.flashing=null
    if(!side)this.announce(c.hazards?'Luces de emergencia':'Emergencia desactivada')
    this.event('click',1)
  }
  updateCar(dt,input) {
    driveCar(this,dt,input)
  }
  updateWalk(dt,input){
    if(this.roomState?.practica)return this.room.juego.paso(this.roomState.practica,dt,input,this)
    const p=this.walker
    if(this.roomState?.playing || this.music){
      p.vx=p.vz=0
      input=noInput
    }
    if(this.camera.scope)return aim(this,input.right*dt*1.63,-input.forward*dt)
    if(p.bench)return benchStep(this,dt,input)
    const dir=this.camera.yaw
    const wish=accelerate(p,input,dir,dt)
    let x0=p.x,z0=p.z
    const conveyor=this.room?.conveyor
    const onBelt=conveyor?.(...this.room.local(p.x,p.z))
    const training=workout(this,dt,input)
    if(!training && this.room)this.room.advance(p,p.vx*dt,p.vz*dt,!!this.traffic?.enabled,dt)
    else if(!training && p.onDeck){
      slide(this.city,p,p.vx*dt,p.vz*dt,(x,z)=>{
        const d=deckAt(x,z);return d.outside || d.d>d.width
      })
    } else if(!training){
      const blocked=movement(this,p,q=>person(q,.318),.318,(x,z)=>probe(this,x,z,.318,p.jump,p),dt)
      x0=p.x;z0=p.z
      slide(this.city,p,p.vx*dt,p.vz*dt,blocked)
    }
    const target=p.onDeck?deckAt(p.x,p.z,this.city.cable).y:this.groundY(p.x,p.z)
    const belt=onBelt || conveyor?.(...this.room.local(p.x,p.z))
    this.distanceWalked+=finishStep(p,dt,p.x-x0,p.z-z0,target,wish,dir,this.view===2,
      training,belt,this.room,this.walkSound,p.onDeck?null:this.walkFloor)
    restStep(p,dt,wish==null && !training && !belt && !this.transfer && !this.neighbours.contact,
      !this.room && this.hour>9 && this.hour<19 && !this.city.hallAt(p.x,p.z))
  }
  update(dt,keys=noInput) {
    if(this.cabalgata && !terminarSiCaduca(this))return avanzarReyes(this.cabalgata,dt)
    if(this.uvas)return avanzarUvas(this,dt)
    if(this.passenger && keys.brake){
      const step={...keys,brake:false}
      const original=this.passenger.stop
      // On a slow device the sixfold advance yields after its time budget.
      const limit=this.skipBudget?performance.now()+this.skipBudget:Infinity
      for(let i=0;i<6 && this.passenger && this.passenger.stop===original;i++){
        this.update(dt,step)
        if(i && performance.now()>limit)break
      }
      return
    }
    const input={...noInput,...keys}
    this.time+=dt
    this.humo?.avanzar(dt,this)
    pasoRua(this,dt)
    if(this.camera.recuerdo59)paso59(this,input)
    if(this.camera.torculo)pasoTaller(this,input)
    if(this.camera.canicas)pasoCanicas(this,input)
    if(this.camera.titeres)pasoTiteres(this,input)
    if(this.camera.sobre && (input.forward || input.right || !this.nearbyStickers ||
      this.camera.sobre.fin!=null && this.time-this.camera.sobre.fin>3.317))this.camera.sobre=null
    if(this.camera.peonza && (input.forward || input.right ||
      this.time-this.peonza.inicio>this.peonza.parada+1.23))this.camera.peonza=false
    if(this.camera.chicles && (input.forward || input.right || this.time-this.chicle.inicio>2.65))this.camera.chicles=false
    if(this.camera.riego && (input.forward || input.right || this.time-this.riego.inicio>4.5))this.camera.riego=false
    if(this.riego && this.time-this.riego.fin>41)this.riego=null
    moverTren(this,dt)
    if(this.traffic){
      this.traffic.parkedBike=this.parkedBike
      this.traffic.parkedRide=this.parkedRide
    }
    this.room?.advanceMotion?.(this.roomState,dt,this)
    this.sports.update(this)
    advanceGates(this,dt)
    if(this.city.correderas)abrirCorrederas(this,dt)
    washZone(this)
    if(this.drive && this.car.bus)serviceBus(this,input,dt)
    if(this.drive && this.car.work?.kind==='taxi'){
      taxiStep(this,dt)
      if(this.car.work.exchange){input.forward=input.right=0;input.brake=true}
    }
    if(this.transfer){
      const active=input.forward || input.right || input.turn || input.run
      this.transfer=advanceTransfer(this.transfer,dt,active)
      if(this.drive && this.transfer && this.transfer.t>.35)input.forward=0
    }
    if (this.cycle) this.hour=(this.hour+dt/120)%24
    this.impact=Math.max(0,this.impact-dt*1.95)
    this.camera.manual-=dt
    if(input.forward || input.right || Math.abs(this.car.speed)>.15)this.camera.framed=null
    const pan=this.voyage?input.lookX:input.turn+input.lookX
    if(pan || input.lookY)this.look(pan*dt*2.28,input.lookY*dt*1.55)
    if(this.passenger){
      this.neighbours.reset()
      this.traffic?.step(dt,this.walker,this.car,this.time)
      movePassenger(this,dt,input)
      this.navigation(dt)
      this.lookBack=input.back
      return
    }
    if(this.ride){
      this.neighbours.reset()
      moveCabin(this)
      this.traffic?.step(dt,this.player,this.car,this.time)
      this.lookBack=input.back
      return
    }
    const steps=Math.max(1,Math.ceil(dt*120)), tick=dt/steps
    if(this.skate || this.agility || this.weighing || this.cometa || this.damas || this.rayuela || this.penalties || this.voyage || this.pesca){
      if(this.pesca)pasoPesca(this,dt)
      else if(this.penalties){
        penaltyStep(this,dt,input)
      }else if(this.rayuela){
        for(let i=0;i<steps;i++)rayuelaStep(this,tick)
      }else if(this.cometa){
        for(let i=0;i<steps;i++)pasoCometa(this,tick,input)
      }else if(this.damas)pasoDamas(this,dt,input)
      else if(this.weighing){
        for(let i=0;i<steps;i++)weighStep(this.weighing,tick,this.calm)
      }else if(this.skate)skateStep(this,dt,input)
      else{
        const step=this.voyage?sailStep:courseStep
        for(let i=0;i<steps;i++)step(this,tick,input)
      }
      if(this.skate || this.voyage)this.lookBack=input.back
      this.traffic?.step(dt,this.player,this.car,this.time)
      return
    }
    for(let i=0;i<steps;i++){
      if(this.drive && this.car.bus)moveBus(this,tick,input)
      else if (this.drive) this.updateCar(tick,input)
      else if(this.bike)bikeStep(this,tick,input)
      else if(this.scooter)scooterStep(this,tick,input)
      else if(this.kart)pasoKart(this,tick,input)
      else this.updateWalk(tick,input)
      if(this.traffic?.golpes?.length){
        avanzarGolpes(this.traffic,tick,this.player,this.car,this.rider)
        this.traffic.golpeado=true
      }
      if(this.city.flocks)startle(this,this.time-(steps-i-1)*tick)
    }
    if(!this.drive && !this.car.bus && this.transfer)fitChassis(this.car,this.city,dt)
    if(this.drive && (this.car.hazards || this.car.signal || this.car.indicated)){
      const blink=(this.time*1.41)%1<=.52
      if(blink!==this.car.flashing && this.car.flashing!=null)this.event('click',blink?1:0)
      this.car.flashing=blink
    }
    if(this.exterior)this.traffic?.step(dt,this.player,this.car,this.time,this.rider)
    reverseAssist(this,dt,input)
    if(this.drive && this.view===2)blindSpots(this.car,this.traffic)
    this.navigation(dt)
    if(this.rider && !input.back && this.camera.manual<=0 && (this.player.speed>.099 || this.view===2)){
      // Al derrapar, mirar en parte hacia donde se desliza la rueda.
      const r=this.rider,slip=this.view!==2 && r.derrape?clamp(Math.atan2(r.side,r.speed),-1.2,1.2)*.6:0
      this.camera.yaw=turn(this.camera.yaw,this.player.yaw+slip,this.view===2?39:8.42,dt)
      this.camera.pitch=damp(this.camera.pitch,this.view===2?.282:.146,3.83,dt)
    }
    if (this.drive && !input.back && this.camera.manual<=0 && !this.camera.framed) {
      const speed=Math.abs(this.car.speed)
      const rate=this.view===2?24:clamp(speed*.93,3,11)
      // En pleno derrape, mirar en parte hacia donde se desliza el coche.
      const slip=this.view!==2 && this.car.chassis?.deriva && speed>1?clamp(angle(this.car.travel-this.car.yaw),-1.2,1.2)*.72:0
      this.camera.yaw=turn(this.camera.yaw,this.car.yaw+slip,rate,dt)
      const target=this.car.bus?(this.view===2?.272:.227):.203
      this.camera.pitch=damp(this.camera.pitch,target,2.32,dt)
    }
    this.lookBack=input.back
    this.neighbours.update(this,dt)
  }
  // Al mirar hacia arriba en cuesta, la cámara toca el suelo y se pega al
  // coche. Subirla lo justo para que quepa entero, sin perder el destino.
  frameCar(){
    const c=this.camera,{pitch}=c,free=this.view===1?8:5.6
    let best=null
    for(let lift=0;lift<.4;lift+=.05){
      Object.assign(c,{pitch:pitch+lift,length:99,lift:0,roof:0})
      this.currentView(0,this.aspect||1.78,Infinity)
      if(!best || c.length>best.length+.2)best={pitch:pitch+lift,length:c.length}
      if(c.length>=free)break
    }
    Object.assign(c,best,{lift:0,roof:0})
  }
  viewpoint(dt=1/60,aspect=1.78,height=Infinity) {
    this.aspect=aspect
    const camera=this.passenger?passengerView(this,aspect):this.ride?wheelView(this):this.currentView(dt,aspect,height)
    if(!this.exterior){
      camera.room=this.room
      if(this.roomState)camera.roomState={...this.roomState}
    }
    if(this.bike)camera.rider=bikeLamp(this.player,this.bike)
    if(this.scooter)camera.rider=scooterLamp(this.player,this.scooter)
    if(this.kart){
      const p=this.walker,[x,z]=offset(at(p),0,-.851,p.yaw)
      camera.rider={x,y:p.y+.36,z,dx:Math.sin(p.yaw),dz:-Math.cos(p.yaw),
        pitch:Math.tan(this.kart.pitch)-.057,on:this.kart.lights}
    }
    const view=this.transfer?transferView(this,camera):camera
    view.emptyBike=this.bike?.home??this.parkedBike?.id
    view.parkedBike=this.parkedBike
    view.emptyDock=this.scooter?.dock??this.parkedRide?.dock
    view.parkedRide=this.parkedRide
    view.time=this.time
    view.swing=this.swing
    view.exercise=this.exercise
    view.music=this.musicFrame
    view.peonza=this.peonza
    view.chicle=this.chicle
    view.riego=this.riego
    view.titeres=this.camera.titeres
    view.canicas=this.camera.canicas
    view.torculo=this.camera.torculo
    view.recuerdo59=this.camera.recuerdo59
    view.cometa=this.cometa
    view.partidaMesa=this.partidaMesa
    view.agility=this.agility
    view.voyage=this.voyage
    view.flights=this.flights
    return this.neighbours.view(view,aspect)
  }
  currentView(dt,aspect,height) {
    if(this.cabalgata)return vistaReyes(this,aspect)
    if(this.pesca)return vistaPesca(this.pesca,this.hour,aspect)
    if(this.uvas)return vistaUvas(this.city.nochevieja.reloj,this.uvas,aspect,height)
    if(this.skate)return skateView(this,aspect)
    if(this.voyage)return sailView(this,aspect)
    if(this.penalties)return penaltyView(this,aspect,height)
    if(this.rayuela)return rayuelaView(this,aspect,height)
    if(this.weighing)return scaleView(this.weighing.scale,this.weighing,this.hour,aspect)
    if(this.damas)return vistaDamas(this.city.mesaDamas,this.damas,this.hour,aspect,height)
    if(this.cometa)return vistaCometa(this,aspect,height)
    if(this.camera.recuerdo59 && this.juntoAl59)return vista59(this.city.recuerdo59,this.camera.recuerdo59,this.time,this.hour,aspect,height)
    if(this.camera.torculo && this.nearbyPress)return vistaTaller(this.city.torculo,this.camera.torculo,this.time,this.hour,aspect,height)
    if(this.camera.canicas && this.nearbyMarbles)return vistaCanicas(this.city.canicas,this.hour,aspect)
    if(this.camera.titeres && this.nearbyPuppets)return vistaTiteres(this.city.titeres,this.hour,aspect)
    if(this.camera.peonza && this.nearbyTop)return vistaPeonza(this.city.peonza,this.hour,aspect)
    if(this.camera.sobre && this.nearbyStickers)return vistaCromos(this.city.cromos,this.camera.sobre,this.hour,aspect)
    if(this.camera.chicles && this.nearbyGumballs)return vistaChicles(this.chicle.maquina,this.hour,aspect)
    if(this.camera.riego && this.nearbyValve)return vistaRiego(this.riego.toma,this.hour,aspect)
    if(this.agility)return courseView(this,aspect)
    if(this.roomState?.practica)return this.room.juego.camara(this.roomState.practica,this.room,this.hour,aspect,height)
    if(this.roomState?.detalle && this.room?.detailView && this.roomAction)
      return this.room.detailView(this.hour,aspect,this.roomState)
    if(this.roomState?.playing)return this.room.playView(this.hour,aspect,this.roomState)
    if(this.music)return musicView(this.walker.bench.seat,this.music.close,this.hour,aspect)
    if(this.camera.scope)return scopeView(this)
    const c=this.camera,drive=this.drive,first=this.view===2
    // Desde fuera el encuadre se apoya en el travesaño. Seguir el vaivén
    // de la silla haría que la cámara atravesara los postes laterales.
    const p=benchActor(this.player,first && !this.calm)
    const seated=p.settle?.bend||0
    // On a phone the central display lies outside the portrait frame.
    // Glance towards it in reverse until the driver manually looks round.
    const gaze=first && drive && !p.bus && p.reverse>0 && !this.lookBack && c.manual<=0?
      clamp((1.648-aspect)*1.074,0,1):0
    c.gaze=first?damp(c.gaze||0,gaze,9.3,dt):0
    const yaw=c.yaw+(this.lookBack?Math.PI:0)+c.gaze*.59
    const speed=Math.abs(p.speed)
    const shake=this.calm?0:this.impact*Math.sin(this.time*122)*.053
    let pitch=c.pitch+shake
    const slope=drive?this.car.pitch:(this.rider?.pitch||0)*.62
    pitch-=slope*.72
    const forward=[Math.sin(yaw),-Math.cos(yaw)]
    if(first && this.kart)return vistaKart(p,this.kart,this.hour,yaw,pitch)
    if(first && this.bike)return handlebarView(p,this.bike,this.time,this.hour,yaw,pitch)
    if(first && this.scooter){
      const s=this.scooter
      const [x,z]=offset(at(p),-1.591*s.lean,.266-s.crouch*.013,p.yaw)
      const {height}=riderPose(s,this.time)
      const y=p.y+.721+height-.497*s.lean*s.lean
      pitch=clamp(pitch-.046,-.81,1.22)
      return {hour:this.hour,eye:[x,y,z],target:[x+forward[0],y-Math.tan(pitch),z+forward[1]],fov:1.348,inside:true,yaw}
    }
    const bus=drive && p.bus
    if(first && bus)return busCabinView(this,aspect,yaw,pitch)
    if (first) {
      // Lean into the gap between the seats when checking the rear window.
      const back=drive?smooth(1.63,2.38,Math.abs(angle(yaw-p.yaw))):0
      const model=drive && personal(p),taxi=drive && (p.work?.kind==='taxi'||model)
      const eye=drive?point(bodyFrame(p),[(taxi?-.382:-.366)*(1-back),
        (taxi?1.224+(model?.lift||0):1.175)+.056*back,(taxi?.15:.236)+.328*back]):null
      const [x,z]=drive?[eye[0],eye[2]]:at(p)
      const bob=drive || this.calm?0:-Math.cos(p.phase*2-1.752*(p.motion?.run||0))*.025*p.gait-.097*(p.motion?.land||0)
      const y=drive?eye[1]:p.y+1.647+bob-.389*seated+(p.settle?.extra||0)
      // Al acercarse al aparato se ven sus mandos. Al girar la cabeza
      // o dar el paso de salida se recupera la vista de la plaza.
      const grip=p.bench?.seat.exercise?smooth(.28,1.21,p.bench.t):0
      const cup=p.bench?.seat.cafe?seated:0
      if(grip || cup){
        const aim=p.bench.seat.exercise===bar?Math.atan2(y-p.y-bar.axis,-bar.z):.706
        pitch+=(aim*grip+.538*cup)*smooth(.12,.87,Math.cos(yaw-p.yaw))
      }
      pitch=clamp(pitch-(taxi?.034:drive?.126:.12)+c.gaze*(taxi?.259:.304),-.82,.89)
      const view={hour:this.hour,eye:[x,y,z],target:[x+forward[0],y-Math.tan(pitch),z+forward[1]],fov:drive?1.09:1.17+.197*grip,inside:true,yaw}
      return p.bench?.seat.bars?approachBars(view,p.bench,aspect):view
    }
    const wide=this.view===1, narrow=clamp(1.05-aspect,0,.7)
    const aim=bus?2.16:drive?(wide?1.3:1.42)+(personal(p)?.lift||0)*1.71:(this.room?.aim||1.28)+Math.max(0,-pitch)*1.95
    // Keep an unobstructed view past the right shoulder on arrival. Pull
    // back to the centre on portrait screens and in tight alleyways.
    const reach=this.room?.reach || (this.rider?(wide?.534:.699):(wide?.72:.825))
    if(c.offset && !c.framed)c.offset=damp(c.offset,0,6.6,dt)
    let shoulder=drive?(c.offset||0)*clamp(aspect-1,0,.78):reach*clamp(aspect*.61,.4,1)
    if(!drive && !p.onDeck && !this.room) {
      if(!this.rider && !p.bench)shoulder*=margenSoportal(this.city,p,forward)
      // The usual right shoulder can sit inside the rear quarter of a car
      // when stepping out on the left. Keep the camera on the free side.
      if(this.toCar<3.65 && Math.abs(Math.cos(yaw-this.car.yaw))>.518){
        for(const depth of [.24,.76,1.35]){
          const q=offset(at(p),shoulder,depth,yaw)
          if(this.touchCar(...q)){c.side=-1;break}
        }
      }else if(c.side<1)c.side=damp(c.side,1,7.1,dt)
      shoulder*=c.side??1
      // A pole just behind the right shoulder shouldn't force a first-person
      // view. Bring the camera to the centre, or over the other shoulder.
      if(this.rider || !p.bench && !this.transfer){
        const depth=this.rider?4.96:2.08
        const blocked=side=>{
          for(let t=.31;t<depth;t+=.36){
            const q=offset(at(p),side,t,yaw)
            const item=this.city.objectAt(...q,.279)
            if(item && item.type!=='parked' && item.height>1.17)return true
            // Una fachada en esa línea acercaría la cámara de golpe hasta
            // ocultar al personaje: igual que un poste, se rodea por el lado libre.
            if(!this.rider && this.city.buildingAt(...q,.18,aim))return true
          }
          // Y entre el cuerpo y la cámara, que no miran por la misma línea.
          if(side && !this.rider)for(let t=.4;t<c.length;t+=.36){
            const item=this.city.objectAt(...offset(at(p),side*t/c.length,t,yaw),.06)
            if(item && item.type!=='parked' && item.height>1.6)return true
          }
          return false
        }
        let target=1
        if(blocked(shoulder))target=blocked(0)?blocked(-shoulder)?1:-1:0
        c.trackSide=damp(c.trackSide??target,target,target<1?16:6.8,dt)
        shoulder*=c.trackSide
      }
    }
    if(Math.abs(shoulder)>.34){
      const sign=Math.sign(shoulder)
      for(let d=.34;d<Math.abs(shoulder)+.18;d+=.18){
        const [u,v]=offset(at(p),sign*d,0,yaw)
        const object=!this.room && this.city.objectAt(u,v,.166)
        if(this.room?this.room.blocked(u,v,.21,p.y+aim,!!this.traffic?.enabled):this.city.buildingAt(u,v,.21,aim) || object && object!==p.bench?.seat){
          shoulder=sign*(d-.21);break
        }
      }
    }
    let [ax,az]=offset(at(p),shoulder,0,yaw)
    let range=(bus?(p.line===1?wide?13.01:9.55:p.articulated?wide?26.97:22.83:wide?18.56:13.177):drive?(wide?9.47:6.65):this.rider?(wide?6.34:4.3):wide?5.26:3.55)*(1+narrow*.68)
    pitch+=wide?(drive?.128:.085):0
    let ay=p.y+aim+shake-.294*seated
    if(!drive && !p.onDeck && !this.room){
      let over=0
      if(this.toCar<range+3.1){
        for(let t=.28;t<range+.28;t+=.32){
          if(this.touchCar(ax-forward[0]*t,az-forward[1]*t)){
            over=Math.max(over,1-smooth(range-.23,range+.2,t))
          }
        }
      }
      c.over=over>(c.over||0)?over:damp(c.over||0,over,6.45,dt)
      if(c.over>.002){
        ay=mix(ay,Math.max(ay,this.car.y+(this.car.bus?3.693:1.603)),c.over)
        if(c.manual<=0)pitch=mix(pitch,Math.max(.174,pitch),c.over)
      }
    }
    // A neighbouring car can sit directly behind the avatar at a kerb.
    // Keep the eye above its roof instead of pushing the view into the
    // character's back. Relax the lift once the camera passes the bay.
    let lift=0,stairPitch=-Infinity
    if(!this.room && !p.onDeck){
      for(let t=drive?1.12:.22;t<range+.49;t+=.43){
        const x=ax-forward[0]*t,z=az-forward[1]*t
        // Follow a rising flight behind the player. A modelled tread can
        // be well above the terrain in a sunken court or on a terrace.
        if(!drive){
          const step=this.city.stepAt(x,z)
          if(step!=null && step>p.y+.06)
            stairPitch=Math.max(stairPitch,Math.atan((step+Math.min(1.167,.37*t)-ay)/t))
        }
        const obstacle=this.city.objectAt(x,z,.453)
        if(obstacle?.type!=='parked')continue
        const level=this.city.land.height(x,z)+1.895
        lift=Math.max(lift,level-ay-t*Math.tan(pitch))
      }
    }
    c.lift=Math.min(1.59,Math.max(lift,damp(c.lift||0,lift,5.9,dt)))
    if(c.lift>.01){
      pitch+=Math.atan(c.lift/range)*.688
      ay+=c.lift*(drive?.915:.898)
    }
    const climb=Math.max(0,stairPitch-pitch)
    c.climb=Math.max(climb,damp(c.climb||0,climb,7.4,dt))
    pitch+=c.climb
    // Orbitar hacia arriba sin alejar la cámara del personaje.
    // Al despejarse el hueco, recuperar poco a poco la altura anterior.
    if(!this.room && !p.onDeck && !bus){
      const top=roofAngle(this.traffic,p,ax,ay,az,forward,range)
      c.roof=Math.max(top,damp(c.roof||0,top,5.87,dt))
      if(c.roof>.01 && c.roof>pitch){
        const ratio=Math.cos(c.roof)/Math.cos(Math.max(0,pitch))
        ax=mix(p.x,ax,ratio)
        az=mix(p.z,az,ratio)
        range=Math.max(.19,range*ratio)
        pitch=c.roof
      }
    }
    // La vista amplia sube por encima de una marquesina y solo enseña su
    // cubierta. Bajar la mirada hasta pasar bajo el alero, con suavidad
    // al entrar y al salir, y sin retraso al cambiar de cámara.
    if(wide && !this.room && !p.onDeck && !bus){
      const drop=pitch-canopyPitch(this.city,ax,ay,az,forward,range,pitch,c.cover>.01)
      c.cover=damp(c.cover??drop,drop,drop>c.cover?6.6:3.3,dt)
      if(c.cover>.001)pitch-=c.cover
    }
    let maxLength=range
    for(let t=drive?1.44:.34;t<range+.3;t+=.27) {
      const x=ax-forward[0]*t,z=az-forward[1]*t, y=ay+t*Math.tan(pitch)
      if(this.room){
        if(this.room.blocked(x,z,.195,y,!!this.traffic?.enabled)){maxLength=Math.max(.31,t-.34);break}
        continue
      }
      const ground=this.city.land.height(x,z)
      const object=this.city.objectAt(x,z,.176)
      const obstacle=object && object!==p.bench?.seat && (object.height || (object.type==='parked'?1.7:1.03))>y-ground
      if (ground+.22>y || obstacle || this.city.buildingAt(x,z,.18,y-ground) || (!drive && this.touchCar(x,z) && y<this.car.y+(this.car.bus?3.35:1.53))) {
        maxLength=Math.max(.31,t-.34);break
      }
    }
    c.length=maxLength<c.length?maxLength:damp(c.length,maxLength,6.6,dt)
    const d=c.length
    // En calles estrechas, el retroceso mínimo de 31 cm más el
    // desplazamiento del hombro puede meter el ojo en la pared. Al
    // ocultarse el personaje, acercar el ojo al eje del cuerpo sin
    // cambiar el ángulo ni hacer coincidir el objetivo con el ojo.
    if(d<.69 && !drive && !this.room && !this.rider && !p.onDeck && !p.bench && !(c.roof>.01)){
      const libre=smooth(.31,.69,d)
      ax=mix(p.x+forward[0]*d,ax,libre)
      az=mix(p.z+forward[1]*d,az,libre)
    }
    const ex=ax-forward[0]*d,ez=az-forward[1]*d
    let ey=Math.max((this.room?this.room.floor(ex,ez):this.city.stepAt(ex,ez)??this.city.land.height(ex,ez))+.36,ay+d*Math.tan(pitch))
    if(bus && busHit(p,ex,ez,.153))ey=Math.max(ey,p.y+(p.line===1?3.12:3.766))
    if(!this.room){
      ey=parkingCeiling(this.city.land.carPark,ex,ez,underRoof(this.city.tunnel,ex,ez,ey))
      ey=this.city.belowCeiling(ex,ez,ey,p.y)
    }
    return {hour:this.hour,eye:[ex,ey,ez],target:[ax,ay,az],yaw,
      fov:(drive?.956:1.025)+narrow*.22+(wide?.06:0)+smooth(6,38,speed)*.156,
      hideActor:d<(bus?3.32:drive?2.35:.69) && (!(c.roof>.01) || ey-p.y<(drive?2.7:2.13))}
  }
}
