import { villaPlaza } from './villa-plan.js'
import { accelerate,finishStep,takeOff } from './marcha.js'
import { Friends } from './amigos.js'
import { runningTrial, leaveTrack, workout } from './cronometro.js'
import { parkingCeiling, parkingSpeed } from './mall-plan.js'
import { beltLimit, underRoof, washZone } from './tunnel.js'
import { advanceGates } from './parking-gates.js'
import { boardingPlaces } from './platforms.js'
import { busHit } from './surbus.js'
import { busAssist,busCabinView,busHint,busKey,busNear,enterBus,exitBus,moveBus,recoverBus,serviceBus,takeBus } from './bus-control.js'
import { takeTaxi,leaveRank,taxiStep,taxiHint,taxiKey } from './taxista.js'
import { callTaxi, taxiRoute } from './taxi-ride.js'
import { reverseAssist } from './reverse.js'
import { blindSpots } from './mirrors.js'
import { boardingOffer, boardBus, changeLine, movePassenger, passengerView, passengerCamera, stopRequest, leavePassenger, releaseSeat } from './passenger.js'
import { pathLevel } from './cycleways.js'
import { cycleAssist, trackNear } from './carril.js'
import { nearbyRide, parkingPoints } from './patinetes.js'
import { mount, dismount, scooterStep, scooterLamp } from './scooter.js'
import { startWheel, leaveWheel, moveCabin, wheelView } from './wheel.js'
import { stopsFor, tours } from './tours.js'
import { advanceTransfer, beginTransfer, transferView } from './transfer.js'
import { angle, clamp, damp, distance, heading, len2, mix, nearest, offset, smooth, turn } from './math.js'
import { makeRoute, routeProgress } from './network.js'
import { arrivalView, cablePath, cableWidth, district, places, destination } from './almeria.js'
import { personal } from './body-spec.js'
import { axle, wheelRadius } from './car.js'
import { SURFACE } from './terrain.js'

export const cameraNames=['Seguimiento','Panorámica','Primera persona']
export const asDistance=n=>n>=1000?(n/1000).toFixed(1).replace('.',',')+' km':Math.round(n)+' m'
export const at=(obj)=>[obj.x,obj.z]
export const newDriver=()=>({
  x:0,y:0,z:0,yaw:0,speed:0,steer:0,spin:0,roll:0,lean:0,dive:0,pitch:0,
  reverse:0,sonar:null,work:null,odometer:0,indicated:0,bus:false,articulated:false,carrying:false,color:0,brake:false,signal:0,hazards:false,turned:false,travel:0,slide:0,lights:true,gear:1,rev:0
})
const carrefour=places[30]
const noInput={forward:0,right:0,turn:0,run:false,brake:false,back:false,lookX:0,lookY:0}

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

function carCollision(city,x,z,yaw,traffic,body) {
  const r=body?body.w-.016:.893
  const reach=body?body.n+.044-r:1.395
  for(const shift of [-reach,0,reach]){
    const a=x-Math.sin(yaw)*shift,b=z+Math.cos(yaw)*shift
    const hit=city.collision(a,b,r)
    if(hit) return hit
    if(traffic?.hitCar(a,b,1.64)) return 'car'
    if(traffic?.hitPerson(a,b,.846)) return 'pedestrian'
  }
  return null
}
function slide(city,p,dx,dz,blocked) {
  if (!blocked(p.x+dx,p.z+dz)) {p.x+=dx;p.z+=dz;return}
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

export class Simulation {
  constructor(city,{announce=()=>{},event=()=>{},traffic=null}={}) {
    this.city=city
    this.announce=announce; this.event=event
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
    this.taxiRank=this.passenger=this.ride=this.scooter=this.parkedRide=null
    this.room=null
    this.view=0
    this.drive=true
    this.time=0
    this.hour=17.16
    this.cycle=false
    this.distanceWalked=this.distanceScooted=0
    this.distanceDriven=0
    this.found=new Set()
    this.visited=new Set()
    this.streetTimer=0
    this.goal=null
    this.tour=null
    this.route=null
    this.traffic=traffic
    this.friends=new Friends(this)
    if(traffic)traffic.friends=this.friends
    this.routeWait=0
    this.lastNotice=-2
    this.impact=0
    this.exitRequested=false
    this.camera={yaw:0,pitch:.195,length:6.7,manual:0}
    this.visit(carrefour,false)
  }
  get player(){return this.drive?this.car:this.walker}
  get toCar(){return len2(this.car.x-this.walker.x,this.car.z-this.walker.z)}
  get boarding(){
    // Two bays share a pavement with a bus stop. Honour the destination
    // selected on the map until the player steps away from that stand.
    if(this.dockTarget!=null && this.nearbyRide?.dock===this.dockTarget)return null
    return boardingOffer(this)
  }
  switchLine(){return changeLine(this)}
  get canRide(){
    const w=this.city.wheel
    return !!w && !this.passenger && !this.scooter && !this.drive && !this.ride && !this.room && !this.walker.onDeck && distance(at(this.walker),w.entry)<5.88
  }
  get nearCar(){return !this.passenger && !this.scooter && !this.ride && !this.room && !this.walker.onDeck && (this.car.bus?busNear(this.car,this.walker):this.toCar<3.65)}
  get doorway(){
    if(!this.drive && !this.passenger && !this.scooter && !this.room && !this.walker.onDeck && this.city.rooms)
      for(const room of this.city.rooms.values())if(room.nearby(this.walker.x,this.walker.z))return room
    return null
  }
  enterRoom(room=this.doorway,position=null,silent=false){
    if(!room || this.drive || this.room || this.passenger || this.scooter || this.walker.onDeck)return false
    const door=room.doorAt(this.walker.x,this.walker.z)
    const [u,v,a=0,pitch=.038,level=0]=position || door?.[4] || room.entry
    room.ensure()
    room.deck=level
    const [x,z]=room.point(u,v)
    if(room.blocked(x,z))return false
    this.outside={x:this.walker.x,z:this.walker.z,yaw:this.camera.yaw,approach:door?.[3]}
    this.room=room
    this.placeWalker(x,z,room.yaw+a)
    this.resetCamera()
    this.camera.pitch=pitch
    this.replan()
    if(!this.found.has(room.id)){
      this.found.add(room.id)
      this.event('discover',places[room.id])
    }
    if(!silent){
      this.announce(room.title+' · F para salir')
      this.event('inside',room.id)
    }
    return true
  }
  get exitDoor(){
    return this.room?.exitAt?.(...this.room.local(this.walker.x,this.walker.z),this.room.deck)
  }
  leaveRoom(){
    if(!this.room)return false
    const gate=this.exitDoor
    const dest=this.room.doors[gate]
    const open=dest && !this.city.collision(dest[0],dest[1],.35) && !this.touchCar(dest[0],dest[1])
    const [x,z]=open?dest:[this.outside.x,this.outside.z]
    const a=open?dest[3]:this.outside.approach??this.room.approach
    let pos=[x,z]
    for(let d=.47;d<=4.32;d+=.47){
      const p=offset([x,z],0,d,a)
      if(this.city.collision(...p,.35) || this.touchCar(...p) || !this.room.nearby(...p))break
      pos=p
    }
    const label=this.room.label
    this.room=this.outside=null
    const dir=label==='Carrefour' && distance(at(this.car),pos)<64?heading(pos,at(this.car)):a+Math.PI
    this.placeWalker(...pos,dir)
    this.resetCamera()
    this.traffic?.reset(this.player)
    this.replan()
    this.announce('Salida · '+label)
    this.event('inside')
    return true
  }
  resolve(place){
    if(place?.surveyView && !this.city.survey)place=places[place.id]
    const entry=this.city.entrances?.get(place?.id)
    if(place?.surveyView && !this.city.collision(...place.access,.34))return {...entry,...place,p:entry?.p||place.p,carAccess:entry?.carAccess||place.carAccess}
    const view=place?.variant && entry?.views?.[place.variant]
    if(view && !this.city.collision(...view.access,.41))return {...entry,pitch:place.pitch,...view}
    if(place?.variant && entry?.transform){
      const access=entry.transform(place.access,place.variant)
      if(!this.city.collision(...access,.41))return {...entry,access,face:entry.transform(place.face,place.variant),pitch:place.pitch}
    }
    return entry||place
  }
  get canBoard(){return !this.scooter && !this.drive && !this.room && !this.walker.onDeck && distance(at(this.walker),cablePath[0])<6}
  get canLeaveDeck(){return !this.drive && this.walker.onDeck && distance(at(this.walker),cablePath[0])<5}
  get location(){
    if(this.ride)return {name:'Noria de la Feria',area:'La Goleta'}
    if(this.room)return {name:this.room.name,area:this.room.title}
    const {x,z}=this.player
    const nearest=this.city.net.nearest(x,z,{named:true,drive:this.drive,radius:36})
    const area=district(x,z)
    if(!this.drive && this.city.survey){
      if(villaPlaza(x,z))return {name:'Plaza Villa Pepita',area:'El Zapillo'}
      const stop=this.friends.near?.entry
      if(stop && this.friends.near.distance<8.64 && distance([x,z],stop.p)<8.7){
        if(stop.friend==='pedro')return {name:'Calle Pérez Galdós, 22',area}
        if(stop.friend==='paco')return {name:'Av. Santa Isabel · San Miguel Arcángel',area}
        if(stop.friend==='lucas')return {name:'IES Azcona · Padre Méndez',area:'Nueva Andalucía'}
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
    const outside=previous.outside || previous.player
    this.travel(outside.x,outside.z,drive)
    const street=this.city.net.surface(car.x,car.z,.6,true)
    if(street && !carCollision(this.city,car.x,car.z,car.yaw) &&
      (drive || distance(at(walker),at(this.walker))<.2 || distance(at(car),at(this.walker))>3.1)){
      Object.assign(this.car,newDriver(),{x:car.x,z:car.z,yaw:car.yaw,travel:car.yaw})
      this.fitCar()
      this.drive=drive
    }else if(!drive && distance(at(car),at(walker))>35){
      const parked=this.city.safeSpawn(car.x,car.z,true)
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
    }else if(!this.drive)this.walker.yaw=walker.yaw
    this.view=previous.view
    this.distanceDriven=previous.distanceDriven
    this.distanceWalked=previous.distanceWalked
    this.distanceScooted=previous.distanceScooted||0
    this.time=previous.time
    this.resetCamera()
    if(this.drive===drive && (!drive || Math.abs(angle(car.yaw-this.car.yaw))<.3))
      Object.assign(this.camera,{yaw:camera.yaw,pitch:camera.pitch})
    this.traffic?.reset(this.player)
    if(previous.room && !this.drive) {
      const room=this.city.rooms?.get(previous.room.id)
      if(room){
        const position=[...previous.room.local(walker.x,walker.z),camera.yaw-previous.room.yaw,camera.pitch,previous.room.deck]
        this.camera.yaw=outside.yaw+room.yaw-previous.room.yaw
        if(!this.enterRoom(room,position,true))this.enterRoom(room,null,true)
      }
    }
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
    if(goal){
      this.tour=previous.tour
      if(goal.parked)this.goal={...goal,p:at(this.car)}
      else if(goal.id!=null)this.goal=this.resolve(places[goal.id])
      else this.goal={p:goal.p,name:goal.name,edges:this.city.net.names.get(goal.name)?.edges}
    }
    this.replan()
  }
  travel(x,z,drive=this.drive,preferred=null,parking=null) {
    const c=this.city
    const dest=c.safeSpawn(x,z,drive,preferred)
    if (!dest) {this.announce('No hay una calle libre cerca de ese punto.');return false}
    let car=drive?dest:c.safeSpawn(...(parking||[x,z]),true)
    if(!drive && car && (len2(car.x-x,car.z-z)<9 || deckAt(car.x,car.z).d<6)){
      // Park nearby, clear of the pedestrian's arrival camera and the viaduct.
      for (const [u,v] of [[0,18],[-18,8],[18,8],[0,-19],[0,38]]) {
        const q=c.safeSpawn(...offset([x,z],u,v,car.yaw),true)
        if(q && len2(q.x-x,q.z-z)>11 && deckAt(q.x,q.z).d>7){car=q;break}
      }
    }
    leaveTrack(this)
    this.friends.reset()
    if(this.car.work?.rank)this.car.work.rank.departed=false
    this.car.work=this.transfer=null
    if (car) {
      Object.assign(this.car,newDriver(),{x:car.x,z:car.z,yaw:car.yaw,travel:car.yaw,color:this.car.color})
      this.fitCar()
    }
    releaseSeat(this)
    this.taxiRank=this.chosenBus=this.ride=this.scooter=this.parkedRide=this.room=this.outside=null
    this.dockTarget=null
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
    this.traffic?.reset(this.player)
    this.replan()
    return true
  }
  // Face the shop with the driver's door one step away. Follow the
  // orientation of the façade if an imported footprint moved the entrance.
  parkAtShop(place){
    if(place.parkingPose){
      const [x,z,yaw]=place.parkingPose
      if(!carCollision(this.city,x,z,yaw)){
        Object.assign(this.car,{x,z,yaw,travel:yaw})
        this.fitCar()
        this.traffic?.reset(this.player)
        return
      }
    }
    const a=heading(place.access,place.face)-heading(carrefour.access,carrefour.face)
    const p=at(this.walker)
    for(const [u,v] of [[2.2,2.44],[2.25,-2.36],[1.84,1.52],[2.5,-1.47]]){
      const [x,z]=offset(p,u,v,a)
      const nearby=this.city.net.surface(x,z,3.8,true)
      if(!nearby || nearby.e.road.foot || carCollision(this.city,x,z,a))continue
      Object.assign(this.car,{x,z,yaw:a,travel:a})
      this.fitCar()
      this.traffic?.reset(this.player)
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
    const to=stadiumParking?place.access:mirador?cablePath[0].slice(0,2):destination(place,drive)
    if(!this.travel(...to,drive,preferred,place.carAccess))return false
    if(!drive && place.dock!=null)this.dockTarget=place.dock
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
      if(place.id===1 || mirador)this.board(mirador)
    }else if(drive && place.face && this.view!==2){
      const target=arrivalView(place)
      this.camera.yaw=heading(at(this.car),target)
      this.camera.pitch=target[2]+this.car.pitch*.72-(this.view===1?.108:0)
      this.camera.framed=target
      const side=Math.sin(this.camera.yaw-this.car.yaw)
      this.camera.offset=-Math.sign(side)*smooth(.49,.95,Math.abs(side))*1.46
    }
    this.target(null)
    if(['Feria','Noria','Anillo','Surtidores','Agua','CinePlaza','SirenaLuz','Marcador'].includes(variant))this.hour=21.6
    if(variant==='Atardecer')this.hour=19.36
    if(!drive && trial){
      const track=place.id===70?this.city.campra:this.city.track
      if(track)runningTrial(this,track,trial)
    }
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
    if(quickRide && !drive && this.traffic?.enabled){
      if(taxiTo!=null){
        if(this.interact()==='taxi' && !this.bookTaxi(places[taxiTo]))this.taxiRank=null
      }else if(this.boarding)this.interact()
    }
    if(indoors && !drive){
      const room=this.city.rooms?.get(place.id)
      if(room){
        const door=room.doors.find(([x,z])=>!this.city.collision(x,z,.35) && !this.touchCar(x,z))
        if(door){
          this.placeWalker(door[0],door[1],room.approach)
          this.camera.yaw=room.approach
        }
        this.enterRoom(room,room.arrivals?.[insideAt])
      }
    }
    return true
  }
  board(mirador=false){
    const w=this.walker
    const p=mirador?places[33].access:cablePath[0]
    this.placeWalker(p[0],p[1],heading(p,mirador?places[33].face:cablePath[1]))
    w.y=deckAt(p[0],p[1],this.city.cable).y
    w.onDeck=true
    this.resetCamera()
    this.camera.pitch=mirador?places[33].pitch:.105
    this.replan()
    this.announce('Cable Inglés · Vuelve al inicio para bajar')
  }
  resetCamera() {
    this.transfer=null
    const bus=this.drive && this.car.bus
    this.camera={yaw:this.player.yaw,pitch:bus?(this.view===2?.272:.227):this.drive?.203:this.scooter?(this.view===2?.282:.146):.15,length:bus?(this.car.line===1?9.7:this.car.articulated?21.91:14.11):this.drive?6.62:this.scooter?4.3:3.46,manual:0}
    this.impact=0
  }
  returnToCar(){
    leaveTrack(this)
    releaseSeat(this)
    this.ride=this.scooter=this.room=this.outside=null
    this.drive=true
    this.exitRequested=false
    this.resetCamera()
    this.traffic?.reset(this.player)
    if(this.goal?.parked)this.goal=null
    this.replan()
    this.event('door')
  }
  recover() {
    leaveTrack(this)
    if(this.passenger)return leavePassenger(this,'Has bajado junto a la acera')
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
      const p=this.city.safeSpawn(this.car.x,this.car.z,true)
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
      const s=this.city.safeSpawn(x,z,true)
      if (s && !this.walker.onDeck && len2(s.x-x,s.z-z)>2.8 && len2(s.x-x,s.z-z)<55) {
        Object.assign(this.car,newDriver(),{x:s.x,z:s.z,yaw:s.yaw,travel:s.yaw,color:this.car.color})
        this.fitCar()
        this.traffic?.reset(this.player)
        this.announce('Coche aparcado a '+asDistance(this.toCar))
        return
      }
    }
    if (this.travel(this.player.x,this.player.z,true)) this.announce('Coche recolocado en la calzada')
  }
  fitCar() {
    const c=this.car, ground=this.city.land
    const base=at(c)
    const elev=(x,z)=>ground.base(...offset(base,x,z,c.yaw))
    const front=elev(0,-axle),back=elev(0,axle)
    c.y=(front+back)*.5+.019
    c.pitch=Math.atan2(front-back,2*axle)
    c.roll=Math.atan2(elev(.8,0)-elev(-.8,0),1.6)
  }
  placeWalker(x,z,yaw) {
    const y=this.groundY(x,z)
    Object.assign(this.walker,{x,z,y,yaw,phase:0,airY:null,motion:null,vy:0,vx:0,vz:0,speed:0,jump:0,gait:0,gesture:0,elapsed:0,onDeck:false})
  }
  touchCar(x,z){
    if(this.car.bus)return busHit(this.car,x,z,.327)
    const c=this.car,dx=x-c.x,dz=z-c.z
    const a=Math.sin(c.yaw),b=Math.cos(c.yaw)
    const body=personal(c)?.b
    return Math.abs(dx*b+dz*a)<(body?body.w+.305:1.22) && Math.abs(dx*a-dz*b)<(body?body.n+.308:2.57)
  }
  groundY(x,z) {
    if(this.room)return this.room.floor(x,z)
    if(this.city.map.source==='local' && Math.abs(x+299)<36 && z>=135 && z<=171)return this.city.land.base(x,z)-.024
    const stair=this.city.stepAt(x,z)
    if(stair!=null)return stair
    const hall=this.city.hallAt(x,z)
    if(hall && hall.floor!=null)return hall.y+hall.floor
    const track=this.city.track
    if(track && Math.abs(x-track.x)<120 && Math.abs(z-track.z)<120){
      const [u,v]=offset([0,0],x-track.x,z-track.z,-track.yaw)
      if(len2(u,Math.max(0,Math.abs(v)-42.195))<48.5)return track.y+.018
    }
    if(x<-1850 && z>195 && !this.city.net.surface(x,z,0))return this.city.land.triangleHeight(x,z)-.103
    const h=pathLevel(this.city.net,x,z)
    if(h!=null)return this.city.land.base(x,z)+h
    return this.city.land.height(x,z)-.1
  }
  get nearbyRide(){return nearbyRide(this)}
  toggleScooter(){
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
  get onCycleTrack(){return !!this.scooter && (!!this.scooter.lane || !!trackNear(this))}
  switchAssist(){
    const t=this.training
    if(t){
      if(t.finish)return runningTrial(this,t.track,t.meters)
      leaveTrack(this)
      this.announce('Cronómetro detenido · Paseo libre')
      return true
    }
    return this.scooter?cycleAssist(this):busAssist(this)
  }
  serviceAction(){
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
    if(this.passenger)return stopRequest(this)
    if(this.car.work?.exchange)return
    if(!this.drive && this.car.bus && this.nearCar)return enterBus(this)
    if(this.scooter)return this.toggleScooter()
    if(this.ride)return leaveWheel(this)
    if(this.canRide)return startWheel(this)
    if(this.room)return this.leaveRoom()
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
    } else if(this.nearbyRide)return this.toggleScooter()
    else this.announce('Coche a '+asDistance(this.toCar)+' · R para recuperarlo')
  }
  exitVehicle() {
    if(this.car.bus)return exitBus(this)
    const c=this.car
    const target=this.camera.framed
    const preferred=target && Math.sin(this.camera.yaw-c.yaw)>0?1:-1
    c.speed=c.slide=c.steer=0
    this.exitRequested=false
    for (const side of [preferred,-preferred]) for(const u of [1.62,2.1,2.72]) for(const v of [1.086,.51,0,-.9,1.7,-1.7]) {
      const p=offset(at(c),u*side,v,c.yaw)
      if(this.city.collision(...p,.4) || this.traffic?.hitCar(...p,1.3)) continue
      const before=this.viewpoint(0,this.aspect)
      this.drive=false
      this.placeWalker(...p,target?heading(p,target):c.yaw)
      const transfer=beginTransfer(this,before,false)
      this.resetCamera()
      this.transfer=transfer
      if(target)this.camera.pitch=target[2]
      this.replan()
      this.event('door')
      return true
    }
    this.announce('Acércate a una zona con más espacio para bajar.')
    return false
  }
  jump() {
    if(this.ride||this.passenger||this.scooter)return
    this.transfer=null
    if(!this.drive)takeOff(this.walker)
  }
  look(dx,dy){
    if(this.friends.contact && (Math.abs(dx)+Math.abs(dy))>.001)this.friends.override=true
    this.camera.framed=null
    this.camera.yaw+=dx
    this.camera.pitch=clamp(this.camera.pitch+dy,-.45,1.14)
    this.camera.manual=2.3
  }
  changeCamera(){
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
    const lane=this.scooter.lane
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
      this.announce('Ruta completada · '+tours[t.id].name)
    }
  }
  target(place){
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
    if (place) this.announce(this.route?'GPS · '+place.name:'Destino marcado · Sin ruta continua')
  }
  routeTo(place,origin=null){
    if(!place)return null
    if(this.taxiRank && !origin)return taxiRoute(this,place)
    const start=origin||at(this.outside||this.player),goal=destination(place,this.drive)
    const deck=!origin && !this.drive && this.walker.onDeck
    const far=!this.drive && place.id===33
    if(!deck && !far)return this.city.net.route(start,goal,this.drive,!!this.scooter)
    const gate=cablePath[0].slice(0,2)
    const part=deck?deckAt(...start).index:1
    let points
    if(far){
      const approach=deck?null:this.city.net.route(start,gate,false)
      if(!deck && !approach && distance(start,gate)>50)return null
      points=deck?[start]:[...(approach?.points||[start]),gate]
      points.push(...cablePath.slice(part,-1).map(p=>p.slice(0,2)),goal)
    }else{
      const path=this.city.net.route(gate,goal,false)
      if(!path && distance(gate,goal)>50)return null
      points=[start,...cablePath.slice(0,part).reverse().map(p=>p.slice(0,2)),...(path?.points||[goal])]
    }
    const route=makeRoute(points,false,points.map(()=>({road:{name:'Cable Inglés'}})))
    route.deck=true
    return route
  }
  replan(){
    this.routeWait=2
    const dest=destination(this.goal,this.drive)
    this.route=this.passenger?.route||this.routeTo(this.goal)
    this.remaining=this.route?.total??(dest?distance(at(this.player),dest):0)
  }
  navigation(dt) {
    if(this.room)return
    this.routeWait-=dt
    const p=this.player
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
      if(this.route){
        const progress=routeProgress(this.route,p.x,p.z)
        this.remaining=progress.left
        if(progress.off>(this.drive?22:14) && this.routeWait<0) this.replan()
      } else {
        this.remaining=direct
        if(this.routeWait<0) this.replan()
      }
      // The stadium lane first passes the end of the circuit on the
      // opposite side of the road. Finish only on the final approach.
      if ((direct<9 && !this.route?.cycleTrip) || (this.remaining<10 && this.route && direct<150)){
        const name=this.goal.name
        this.event('arrived')
        if(this.tour)this.nextStop()
        else{
          const w=this.car.work
          this.target(null)
          if(this.drive && w?.kind==='taxi' && w.customer){
            w.due=true
            this.announce('Detén el taxi · Y para dejar al pasajero')
          }else this.announce('Has llegado · '+name)
        }
      }
    }
    for(const original of places){
      if(this.found.has(original.id))continue
      const place=this.resolve(original)
      if(distance(at(p),place.p)<45 || (place.access && distance(at(p),destination(place,this.drive))<40)){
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
    const c=this.car,old=c.speed,model=personal(c)
    const abs=Math.abs(old),hand=input.brake||this.exitRequested
    let acceleration=0
    const gas=input.forward
    c.brake=!!hand || gas*c.speed<-.02
    if (hand) acceleration=-Math.sign(old)*Math.min(abs/dt,12.76)
    else if (gas*old<-.1) acceleration=gas*13.9
    else if (gas>0) acceleration=gas*(model?.accel||7.93)*(1-(3.1/7.93)*clamp(abs/38,0,1))
    else if (gas<0 && old>-10.5) acceleration=gas*5.7
    else acceleration=-Math.sign(old)*Math.min(abs/dt,1.88)
    const paved=this.city.net.surface(c.x,c.z,1)
    const land=this.city.land.type(c.x,c.z)
    const off=!paved && land!==SURFACE.plaza && land!==SURFACE.parking
    let drag=.00222*old*abs+(off?.39:.018)*old
    if (Math.abs(old)<.08 && (!gas || hand)) drag=0
    const next=beltLimit(this.city.tunnel,clamp(old+(acceleration-drag)*dt,-10.51,model?.max||45),dt)
    c.speed=parkingSpeed(this.city.land.carPark,c,next,dt)
    if ((hand || !gas) && (old*c.speed<=0 || Math.abs(c.speed)<.018)) c.speed=0
    const maxAngle=.604/(1+abs*.057+.00425*abs*abs)
    c.steer=damp(c.steer,input.right*maxAngle,Math.abs(input.right)>.08?8.3:12.3,dt)
    if(c.signal){
      if(c.signal*c.steer>.093 && abs>.54)c.turned=true
      if(c.turned && c.signal*c.steer<.028)c.signal=0
    }
    const limit=1.47-.018*abs
    const omega=clamp(c.speed*Math.tan(c.steer)/(model?.base||2*axle),-limit,limit)*(hand?1.38:1)
    let yaw=c.yaw+omega*dt
    c.travel=turn(c.travel,yaw,hand?2.45:off?6.9:14.5,dt)
    c.slide=Math.abs(angle(c.travel-c.yaw))*abs
    let dx=Math.sin(c.travel)*c.speed*dt, dz=-Math.cos(c.travel)*c.speed*dt
    if(c.work?.lane){
      const merge=leaveRank(c,dt,input)
      if(merge)[dx,dz,yaw]=merge
    }
    const hit=carCollision(this.city,c.x+dx,c.z+dz,yaw,this.traffic,model?.b)
    if (!hit) {
      c.x+=dx; c.z+=dz; c.yaw=yaw
      this.distanceDriven+=Math.abs(c.speed)*dt
      c.spin+=c.speed*dt/(model?.b.r||wheelRadius)
      c.odometer+=c.speed*dt
    } else {
      if (abs>2.9 && this.impact<.1 && hit!=='pedestrian') {
        this.event('bump',abs)
        this.impact=clamp(abs/32,.18,.8)
      }
      if ((hit==='edge' || hit==='water') && this.time-this.lastNotice>3){
        this.lastNotice=this.time
        this.announce(hit==='edge'?'Límite del mapa':'Orilla del Mediterráneo')
      }
      if(c.work?.lane){c.speed=0;c.brake=true}
      else if (Math.abs(omega)>.008 && !carCollision(this.city,c.x+dx,c.z+dz,c.yaw,this.traffic,model?.b)) {
        c.x+=dx; c.z+=dz; c.speed*=.96
      } else {
        c.speed=hit==='pedestrian'?0:abs>.95?-old*.168:0
        c.travel=c.yaw
      }
    }
    c.lean=damp(c.lean,clamp(omega*c.speed*.003,-.048,.048),6,dt)
    c.dive=damp(c.dive,clamp(acceleration*.0028,-.028,.024),7,dt)
    c.gear=c.speed<-.05?-1:Math.min(6,1+Math.floor(abs/7.64))
    c.rev=damp(c.rev,c.gear<0?abs*.066:.119+.51*(gas>0?1:.1)*((abs%7.64)/7.64)+abs*.0078,8,dt)
    this.fitCar()
    if (this.exitRequested && Math.abs(c.speed)<.15) this.exitVehicle()
  }
  updateWalk(dt,input){
    const p=this.walker
    const dir=this.camera.yaw
    const wish=accelerate(p,input,dir,dt)
    const x0=p.x,z0=p.z
    const conveyor=this.room?.conveyor
    const onBelt=conveyor?.(...this.room.local(p.x,p.z))
    const training=workout(this,dt,input)
    if(!training && this.room)this.room.advance(p,p.vx*dt,p.vz*dt,!!this.traffic?.enabled,dt)
    else if(!training && p.onDeck){
      slide(this.city,p,p.vx*dt,p.vz*dt,(x,z)=>{
        const d=deckAt(x,z);return d.outside || d.d>d.width
      })
    } else if(!training){
      slide(this.city,p,p.vx*dt,p.vz*dt,(x,z)=>this.city.collision(x,z,.318,p.jump) ||
        this.touchCar(x,z) || this.friends.blocks(x,z) || this.traffic?.hitCar(x,z,1.08) || this.traffic?.hitPerson(x,z,.238))
    }
    const target=p.onDeck?deckAt(p.x,p.z,this.city.cable).y:this.groundY(p.x,p.z)
    const belt=onBelt || conveyor?.(...this.room.local(p.x,p.z))
    this.distanceWalked+=finishStep(p,dt,p.x-x0,p.z-z0,target,wish,dir,this.view===2,
      training,belt,this.room,this.walkSound)
  }
  update(dt,keys=noInput) {
    if(this.passenger && keys.brake){
      const step={...keys,brake:false}
      const original=this.passenger.stop
      for(let i=0;i<6 && this.passenger && this.passenger.stop===original;i++)this.update(dt,step)
      return
    }
    const input={...noInput,...keys}
    this.time+=dt
    advanceGates(this,dt)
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
    if (input.turn || input.lookY || input.lookX) this.look((input.turn+input.lookX)*dt*2.28,input.lookY*dt*1.55)
    if(this.passenger){
      this.friends.reset()
      this.traffic.step(dt,this.walker,this.car,this.time)
      movePassenger(this,dt,input)
      this.navigation(dt)
      this.lookBack=input.back
      return
    }
    if(this.ride){
      this.friends.reset()
      moveCabin(this)
      this.traffic?.step(dt,this.player,this.car,this.time)
      this.lookBack=input.back
      return
    }
    const steps=Math.max(1,Math.ceil(dt*120)), tick=dt/steps
    for(let i=0;i<steps;i++){
      if(this.drive && this.car.bus)moveBus(this,tick,input)
      else if (this.drive) this.updateCar(tick,input)
      else if(this.scooter)scooterStep(this,tick,input)
      else this.updateWalk(tick,input)
    }
    if(this.drive && (this.car.hazards || this.car.signal || this.car.indicated)){
      const blink=(this.time*1.41)%1<=.52
      if(blink!==this.car.flashing && this.car.flashing!=null)this.event('click',blink?1:0)
      this.car.flashing=blink
    }
    if(!this.room)this.traffic?.step(dt,this.player,this.car,this.time,this.scooter)
    reverseAssist(this,dt,input)
    if(this.drive && this.view===2)blindSpots(this.car,this.traffic)
    this.navigation(dt)
    if(this.scooter && !input.back && this.camera.manual<=0 && (this.player.speed>.099 || this.view===2)){
      this.camera.yaw=turn(this.camera.yaw,this.player.yaw,this.view===2?39:8.42,dt)
      this.camera.pitch=damp(this.camera.pitch,this.view===2?.282:.146,3.83,dt)
    }
    if (this.drive && !input.back && this.camera.manual<=0 && !this.camera.framed) {
      const speed=Math.abs(this.car.speed)
      const rate=this.view===2?24:clamp(speed*.93,3,11)
      this.camera.yaw=turn(this.camera.yaw,this.car.yaw,rate,dt)
      const target=this.car.bus?(this.view===2?.272:.227):.203
      this.camera.pitch=damp(this.camera.pitch,target,2.32,dt)
    }
    this.lookBack=input.back
    this.friends.update(this,dt)
  }
  viewpoint(dt=1/60,aspect=1.78) {
    this.aspect=aspect
    const camera=this.passenger?passengerView(this,aspect):this.ride?wheelView(this):this.currentView(dt,aspect)
    if(this.room)camera.room=this.room
    if(this.scooter)camera.rider=scooterLamp(this.player,this.scooter)
    const view=this.transfer?transferView(this,camera):camera
    view.emptyDock=this.scooter?.dock??this.parkedRide?.dock
    view.parkedRide=this.parkedRide
    view.time=this.time
    return this.friends.view(view,aspect)
  }
  currentView(dt,aspect) {
    const p=this.player,c=this.camera,drive=this.drive,first=this.view===2
    // On a phone the central display lies outside the portrait frame.
    // Glance towards it in reverse until the driver manually looks round.
    const gaze=first && drive && !p.bus && p.reverse>0 && !this.lookBack && c.manual<=0?
      clamp((1.648-aspect)*1.074,0,1):0
    c.gaze=first?damp(c.gaze||0,gaze,9.3,dt):0
    const yaw=c.yaw+(this.lookBack?Math.PI:0)+c.gaze*.59
    const speed=Math.abs(p.speed)
    const shake=this.impact*Math.sin(this.time*122)*.053
    let pitch=c.pitch+shake
    const slope=drive?this.car.pitch:(this.scooter?.pitch||0)*.62
    pitch-=slope*.72
    const forward=[Math.sin(yaw),-Math.cos(yaw)]
    if(first && this.scooter){
      const s=this.scooter
      const [x,z]=offset(at(p),-1.651*s.lean,.223-s.crouch*.047,p.yaw)
      const y=p.y+1.756-.089*s.crouch-.497*s.lean*s.lean
      pitch=clamp(pitch-.046,-.81,1.22)
      return {hour:this.hour,eye:[x,y,z],target:[x+forward[0],y-Math.tan(pitch),z+forward[1]],fov:1.348,inside:true,yaw}
    }
    const bus=drive && p.bus
    if(first && bus)return busCabinView(this,aspect,yaw,pitch)
    if (first) {
      // Lean into the gap between the seats when checking the rear window.
      const back=drive?smooth(1.63,2.38,Math.abs(angle(yaw-p.yaw))):0
      const model=drive && personal(p),taxi=drive && (p.work?.kind==='taxi'||model)
      const [x,z]=drive?offset(at(p),(taxi?-.382:-.366)*(1-back),(taxi?.15:.236)+.328*back,p.yaw):at(p)
      const bob=drive?0:-Math.cos(p.phase*2-1.752*(p.motion?.run||0))*.025*p.gait-.097*(p.motion?.land||0)
      const y=p.y+(drive?(taxi?1.224+(model?.lift||0):1.175)+.056*back:1.647)+bob
      pitch=clamp(pitch-(taxi?.034:drive?.126:.12)+c.gaze*(taxi?.259:.304),-.82,.89)
      return {hour:this.hour,eye:[x,y,z],target:[x+forward[0],y-Math.tan(pitch),z+forward[1]],fov:drive?1.09:1.17,inside:true,yaw}
    }
    const wide=this.view===1, narrow=clamp(1.05-aspect,0,.7)
    const aim=bus?2.16:drive?(wide?1.3:1.42)+(personal(p)?.lift||0)*1.71:(this.room?.aim||1.28)+Math.max(0,-pitch)*1.95
    // Keep an unobstructed view past the right shoulder on arrival. Pull
    // back to the centre on portrait screens and in tight alleyways.
    const reach=this.room?.reach || (this.scooter?(wide?.534:.699):(wide?.72:.825))
    if(c.offset && !c.framed)c.offset=damp(c.offset,0,6.6,dt)
    let shoulder=drive?(c.offset||0)*clamp(aspect-1,0,.78):reach*clamp(aspect*.61,.4,1)
    if(!drive && !p.onDeck && !this.room) {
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
      if(this.scooter){
        const blocked=side=>{
          for(let t=.31;t<4.96;t+=.36){
            const q=offset(at(p),side,t,yaw)
            const item=this.city.objectAt(...q,.279)
            if(item && item.type!=='parked' && item.height>1.17)return true
          }
          return false
        }
        let target=1
        if(blocked(shoulder))target=blocked(0)?blocked(-shoulder)?1:-1:0
        c.trackSide=target<1?target:damp(c.trackSide??1,1,6.8,dt)
        shoulder*=c.trackSide
      }
    }
    if(Math.abs(shoulder)>.34){
      const sign=Math.sign(shoulder)
      for(let d=.34;d<Math.abs(shoulder)+.18;d+=.18){
        const [u,v]=offset(at(p),sign*d,0,yaw)
        if(this.room?this.room.blocked(u,v,.21,p.y+aim,!!this.traffic?.enabled):this.city.buildingAt(u,v,.21,aim) || this.city.objectAt(u,v,.166)){
          shoulder=sign*(d-.21);break
        }
      }
    }
    const [ax,az]=offset(at(p),shoulder,0,yaw)
    const range=(bus?(p.line===1?wide?13.01:9.55:p.articulated?wide?26.97:22.83:wide?18.56:13.177):drive?(wide?9.47:6.65):this.scooter?(wide?6.34:4.3):wide?5.26:3.55)*(1+narrow*.68)
    pitch+=wide?(drive?.128:.085):0
    let ay=p.y+aim+shake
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
    let maxLength=range
    for(let t=drive?1.44:.34;t<range+.3;t+=.27) {
      const x=ax-forward[0]*t,z=az-forward[1]*t, y=ay+t*Math.tan(pitch)
      if(this.room){
        if(this.room.blocked(x,z,.195,y,!!this.traffic?.enabled)){maxLength=Math.max(.31,t-.34);break}
        continue
      }
      const ground=this.city.land.height(x,z)
      const object=this.city.objectAt(x,z,.176)
      const obstacle=object && (object.height || (object.type==='parked'?1.7:1.03))>y-ground
      if (ground+.22>y || obstacle || this.city.buildingAt(x,z,.18,y-ground) || (!drive && this.touchCar(x,z) && y<this.car.y+(this.car.bus?3.35:1.53))) {
        maxLength=Math.max(.31,t-.34);break
      }
    }
    c.length=maxLength<c.length?maxLength:damp(c.length,maxLength,6.6,dt)
    const d=c.length,ex=ax-forward[0]*d,ez=az-forward[1]*d
    let ey=Math.max((this.room?this.room.floor(ex,ez):this.city.stepAt(ex,ez)??this.city.land.height(ex,ez))+.36,ay+d*Math.tan(pitch))
    if(bus && busHit(p,ex,ez,.153))ey=Math.max(ey,p.y+(p.line===1?3.12:3.766))
    if(!this.room){
      ey=parkingCeiling(this.city.land.carPark,ex,ez,underRoof(this.city.tunnel,ex,ez,ey))
      ey=this.city.belowCeiling(ex,ez,ey,p.y)
    }
    return {hour:this.hour,eye:[ex,ey,ez],target:[ax,ay,az],yaw,
      fov:(drive?.956:1.025)+narrow*.22+(wide?.06:0)+smooth(6,38,speed)*.156,
      hideActor:d<(bus?3.32:drive?2.35:.69)}
  }
}
