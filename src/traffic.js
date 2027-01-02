import { trafficSpec } from './body-spec.js'
import { canSpawn, entersPlayer, entersScenery, leavingProp, tocaTendido, trafficConflict } from './contactos.js'
import { rollWheels } from './chassis.js'
import { cadence } from './marcha.js'
import { avanzarGolpes, pendienteCaida, volverAlCarril } from './golpes.js'
import { drawStrollers, Strollers } from './paseantes.js'
import { drawNeighbours } from './bancos.js'
import { giveWay,clearCrossing,clearReverse,obstaculoAcera,passOnFoot,stepOut } from './crossing.js'
import { avoidParked, lanePoint, alongCurb, checkLane, passingCoaches } from './lane-space.js'
import { taxiDriving, taxiMerge } from './taxi-ride.js'
import { pathLevel } from './cycleways.js'
import { cotaPista } from './channel.js'
import { clearCoach, letBackOut, makeRoom, riderGap, vehicleGap, yieldToCoach } from './bus-traffic.js'
import { design,isArticulated,pivot,tow,trailer } from './bus-types.js'
import { Riders } from './riders.js'
import { fleet } from './fleet.js'
import { ModeloTren } from './modelo-tren.js'
import { athletes } from './cronometro.js'
import { Pitidos } from './pitidos.js'
import { runningPosition } from './sports-plan.js'
import { isPaseo } from './paseo.js'
import { angle, clamp, curvePose, damp, distance, len2, mix, nearest, offset, poseF, random, turn } from './math.js'
import { M, Mesh } from './mesh.js'
import { simpleVehicle, vehiclePaints } from './props.js'
import { signalPhase, signalColor } from './network.js'
import { Surbus, busCall, busHit, followHitch, towRear, trailerPose } from './surbus.js'

// Una misma avenida puede estar dividida en tramos más cortos que
// el propio autobús. Medir hasta las franjas por los tramos que ya
// ha elegido el conductor, sin suponer que sigue recto en un cruce.
function markedLimit(a,p,u,v,nose){
  let limit=Infinity,at=-a.dist
  let link=a
  for(let i=0;i<5 && link?.e && at<29;i++){
    const {e,reverse}=link
    if((reverse?-1:1)*(e.dx*u+e.dz*v)<.8)break
    if(e.crossings){
      const x=p.x-e.a[0],z=p.z-e.a[1]
      if(Math.abs(e.dx*z-e.dz*x)<e.road.width*.5+3.72){
        const along=x*e.dx+z*e.dz
        for(const mark of e.crossings)if(Math.abs(along-mark)<2.33){
          const room=at+(reverse?e.len-mark:mark)-nose
          // Con el peatón aún lejos, no detener sobre las franjas un
          // coche que ya no llega a frenar antes de ellas (9 m/s²).
          if(room>a.speed*a.speed/18+.31)limit=Math.min(limit,Math.sqrt(Math.max(0,room-2.28)*9.4))
        }
      }
    }
    at+=e.len
    link=i===0?a.choice||a.service?.next:link.next
  }
  return limit
}

// Frenar solo al tener al peatón o al patinete delante puede dejar el
// morro sobre el paso. A pie se puede cruzar de lado o de espaldas, así
// que se proyecta la velocidad de los pies, no la dirección de la mirada.
export function crossingLimit(a,p,scooter){
  const {vx=0,vz=0}=p
  const speed=scooter?scooter.speed:len2(vx,vz)
  if(speed<.215 || p.onDeck)return Infinity
  const u=Math.sin(a.yaw),v=-Math.cos(a.yaw)
  const x=p.x-a.x,z=p.z-a.z
  const dx=scooter?Math.sin(p.yaw):vx/speed,dz=scooter?-Math.cos(p.yaw):vz/speed
  const cross=u*dz-v*dx
  const angle=Math.abs(cross)
  if(angle<.37)return Infinity
  const d=(x*dz-z*dx)/cross,along=(x*v-z*u)/cross
  const nose=a.bus?-design(a).start:2.369
  if(d<nose-.32 || along< -1.087 || along>17.31)return Infinity
  // En un paso marcado el peatón puede ir más despacio al llegar al
  // bordillo y volver a correr al cruzar. Empezar a ceder en la acera.
  const limit=scooter?Infinity:markedLimit(a,p,u,v,nose)
  const eta=Math.max(0,along-.69)/Math.max(speed,.438)
  if(eta>2.161 || eta>(d-nose+3.066)/Math.max(2.84,a.speed)+.82)return limit
  const space=d-nose-1.968/angle
  return Math.min(limit,Math.sqrt(Math.max(0,space)*11.83))
}

const motorway=e=>/^(?:motorway|trunk)(?:_link)?$/.test(e.road.hw)
function nextLink(agent,walk,rng) {
  if(agent.service?.next)return agent.service.next
  if(agent.hire)return null
  const end=agent.reverse?agent.e.from:agent.e.to
  let best=-Infinity,choice=null
  for(const e of end.edges){
    if(walk && motorway(e))continue
    if (e===agent.e || e.road.private) continue
    const reverse=end===e.to
    if (!walk && (e.road.foot || e.road.parking || isPaseo(e.road) || e.road.width<4.2 || e.road.hw==='track' || e.road.oneway && reverse)) continue
    if(agent.bus && !e.road.major && e.road.width<7.8)continue
    const yaw=e.yaw+(reverse?Math.PI:0)
    const da=Math.abs(angle(yaw-agent.yaw))
    const score=Math.cos(da)+rng()*(walk?2.3:1.04)+
      (walk&&e.road.foot?.65:e.road.major?.26:0)+(e.road.name===agent.e.road.name?(agent.bus?3:.31):0)
    if (score>best){best=score;choice={e,reverse}}
  }
  if(!choice && !agent.bus && (walk || !agent.e.road.oneway)) return {e:agent.e,reverse:!agent.reverse}
  return choice
}

export function cornerFor(a,choice) {
  const e=a.e,b=choice.e
  const dist=Math.min(e.len*.44,b.len*.44,Math.max(4,e.road.width*.54,b.road.width*.54))
  const d1=e.yaw+(a.reverse?Math.PI:0),d2=b.yaw+(choice.reverse?Math.PI:0)
  const change=angle(d2-d1)
  if(dist<1.6 || Math.abs(change)<.13 || Math.abs(change)>2.58)return null
  let enter=dist,leave=dist
  let A=lanePoint({...a,dist:e.len-enter},false)
  let B=lanePoint({...choice,dist:leave,side:a.side},false)
  // Wide avenues can meet a small roundabout only a few metres after
  // a split in the map. Find the intersection of the actual lane lines.
  // Ending a turn BEFORE that point makes a cubic fold back on itself.
  const span=(q,p,yaw)=>((q[0]-p[0])*Math.cos(yaw)+(q[1]-p[1])*Math.sin(yaw))/Math.sin(change)
  let r=distance(A,B)*.368,s=r
  if(Math.abs(change)>.44 && Math.min(span(A,B,d2),span(B,A,d1))<.871){
    enter=Math.min(e.len-.124,dist+Math.max(0,1.563-span(A,B,d2)))
    leave=Math.min(b.len-.124,dist+Math.max(0,1.563-span(B,A,d1)))
    A=lanePoint({...a,dist:e.len-enter},false)
    B=lanePoint({...choice,dist:leave,side:a.side},false)
    const p=span(A,B,d2),q=span(B,A,d1)
    if(Math.min(p,q)<.207){
      // A tiny connector leaves no tangent length. Ease the direction
      // between the two road headings instead of turning about in place.
      return {enter,leave,change,A,B,C:A,D:B,next:false,d1}
    }
    const factor=.667/(1+Math.tan(change*.25)**2)
    r=p*factor;s=q*factor
  }
  const C=offset(A,0,-r,d1),D=offset(B,0,s,d2)
  return {enter,leave,change,A,B,C,D,next:false}
}
function lanePose(a,walk) {
  const bend=a.corner
  if(bend){
    const {enter,leave}=bend
    const t=(enter+(bend.next?a.dist:a.dist-a.e.len))/(enter+leave)
    if(t>=1)a.corner=null
    if(t>=0 && t<1){
      const p=curvePose(bend,t)
      if(bend.d1!=null)p[2]=bend.d1+bend.change*t
      return p
    }
  }
  return [...lanePoint(a,walk),a.e.yaw+(a.reverse?Math.PI:0)]
}

// En un taxi o Surbus de pasajeros el recorrido se guarda como una
// cadena de tramos. Consultar el próximo giro sin adelantar el vehículo.
function passengerPath(a,parked){
  const frame=d=>{
    const v={...a,corner:a.corner && {...a.corner},dist:a.dist+d,odometer:(a.odometer||0)+d}
    for(let i=0;i<8 && v.dist>v.e.len;i++){
      const link=v.choice||v.service?.next
      if(!link)break
      v.dist-=v.e.len
      v.e=link.e;v.reverse=link.reverse
      if(v.corner)v.corner.next=true
      v.service=link;v.choice=null
    }
    let [x,z,yaw]=lanePose(v,false)
    if(v.hire)[x,z,yaw]=taxiMerge(v,x,z,yaw)
    return {x,z,yaw}
  }
  return {parked,blocked:a.stuck,assist:true,path:{frame},s:0}
}

// La vía puede estrecharse por debajo del margen que se pide para
// maniobrar. Si el coche ya está arrimado, dejar que se aleje sin
// reducir la separación que tenía al empezar a girar.
function easingOut(city,a,q,r){
  const hit=city.collision(q.x,q.z,r)
  if(!hit)return true
  if(hit==='prop')return leavingProp(city,city.objectAt(q.x,q.z,r),a,q.x,q.z,0,r)
  if(hit!=='wall' || city.collision(q.x,q.z,.61))return false
  const b=city.buildingAt(q.x,q.z,r)
  if(!b || city.buildingAt(a.x,a.z,r)!==b)return false
  for(const ring of [b.points,...(b.holes||[])])for(let i=0;i<ring.length;i++){
    const u=ring[i],v=ring[(i+1)%ring.length],d=nearest(q.x,q.z,u,v).d
    if(d<r && d<nearest(a.x,a.z,u,v).d-1e-8)return false
  }
  return true
}

// Avanzar unos centímetros entre dos frenadas no deshace por sí solo
// un atasco. Contar también el tiempo cediendo el paso en el cruce.
const heldUp=(c,seconds=4)=>c?.bus && (c.work?.blocked>seconds || c.work?.yielding>seconds)

// Entre una fachada y un coche en paralelo, unos centímetros de
// marcha atrás no despejan la esquina. Conservar la maniobra hasta
// que haya paso y comprobar la zaga de nuevo en cada fotograma.
function backFromWall(traffic,a,car,dt){
  if(heldUp(car) && !(a.door>.01)){
    const side=Math.sign(a.withdraw),d=Math.min(dt*.89,Math.abs(a.withdraw))
    const s=Math.sin(a.yaw),c=Math.cos(a.yaw)
    for(const slope of [.38,.16,0,-.29,.58]){
      const h=side*slope
      const q={x:a.x+d*(-s+h*c),z:a.z+d*(c+h*s),yaw:a.yaw}
      if(trafficConflict(traffic,a,q,car) || entersPlayer(traffic,a,q,'car',car,car) ||
        entersScenery(traffic,a,q) || !easingOut(traffic.city,a,q,.872))continue
      if(traffic.city.collision(q.x-1.36*s,q.z+1.36*c,.818))continue
      a.withdraw-=side*d
      a.x=q.x;a.z=q.z;a.dist-=d
      a.y=traffic.city.land.base(a.x,a.z)+.018
      a.speed=0;a.stuck+=dt;a.braking=true;a.slowPass=1.27
      a.steer=-Math.atan(h)
      rollWheels(a,trafficSpec(a),-d,h*d,0)
      a.odometer=(a.odometer||0)-d
      return true
    }
  }
  a.withdraw=0
  return false
}

// Cuando dos carriles se estrechan en un giro no basta con parar los
// dos coches. A paso de maniobra, arrimarse al lado libre y conservar
// el avance sobre el carril. El control de contacto incluye las dos
// cajas de un articulado y también los vehículos que van detrás.
function passAside(traffic,a,hit,dt,player,car,rider){
  const fixed=hit.actor?.type==='parked'
  if(a.carrying && !fixed || a.door>.01 || hit.hit!=='car')return
  const tight=a.bus && heldUp(car) && Math.hypot(a.x-car.x,a.z-car.z)<32
  if(a.stuck<.54 && !a.passing && hit.actor!==car && !tight)return
  const b=hit.actor,s=Math.sin(a.yaw),c=Math.cos(a.yaw)
  const right=hit.nx*c+hit.nz*s,forward=hit.nx*s-hit.nz*c
  const dx=b.x-a.x,dz=b.z-a.z
  if(fixed && !a.pass)avoidParked(traffic.city,a,b)
  const following=!fixed && Math.cos(a.yaw-b.yaw)>.76 && dx*s-dz*c>2.31 && Math.abs(dx*c+dz*s)<1.41
  // En una cola el último coche puede dejar sitio para que gire la
  // trasera del autobús. Asegurarse antes de que tiene libre la zaga.
  const giveRoom=b.bus && a.stuck>2.66 && (b.stuck>2.66 || b.work?.blocked>2.66)
  if(following && !giveRoom)return
  const theta=a.bus?angle(a.e.yaw+(a.reverse?Math.PI:0)-a.yaw):0
  // Con otro coche pegado por detrás, la normal apunta hacia delante.
  // En ese caso salir por el lado del giro, también si es a la izquierda.
  const side=fixed?Math.sign(a.pass?.amount)||-Math.sign(dx*c+dz*s)||1:
    Math.abs(right)>.162?Math.sign(right):(tight && forward>.5 && Math.sign(theta))||1
  const v=forward<-.46?-1:1
  if(!a.bus && a.stuck>1.3 && !following && player===car && heldUp(car,7.4) &&
    Math.abs(right)>.45 && Math.hypot(car.x-a.x,car.z-a.z)<14 &&
    traffic.city.collision(a.x,a.z,.872)==='wall')a.withdraw=side*3.65
  const steps=giveRoom?[[-.78,0],[-.67,.31],[-.51,.64],[-.67,-.31],[-.51,-.64]]:[]
  if(!following)steps.push([1,0],[1,.42],[.79,.72],[.34,.74],[0,.64],[.83,-.4],[.57,-.72],[0,-.64],[v*.52,.67],[v,.23])
  // En un giro muy cerrado el morro puede quedar ante el bordillo y
  // la trasera junto al coche de detrás. Probar un pequeño contragiro
  // de salida, dejando espacio a ambos extremos del autobús.
  if(a.bus && (a.stuck>2.66 || tight)){
    if(Math.abs(theta)>.043){
      const w=Math.sign(theta)*.148
      steps.push([.33,.16,w],[0,.18,w],[-.21,.2,w],[-.34,.58,w],[-.412,0,w])
    }
    // Con la zaga junto a un muro puede quedar sitio para girar sólo
    // el morro. Conservar casi fijo el eje trasero de la primera caja.
    if((a.stuck>3.68 || tight) && !a.articulated){
      const direction=Math.cos(b.yaw-a.yaw)<-.78?side:Math.sign(theta)||side
      const w=direction*.144,h=w*side*design(a).axles[1]
      // Si el morro encuentra el bordillo, orientarlo antes de
      // desplazar todo el autobús de lado en cada intento.
      if(tight && Math.abs(theta)>.26)steps.unshift([.87,h,w],[.55,h,w],[.19,h,w],[0,h,w],[0,0,w],[-.11,h,w])
      steps.push([.1,h,w],[0,h,w],[-.11,h,w],[.16,h*1.72,w],[0,h*.36,w],[-.1,0,w*.5])
      // De frente, apartarse del otro autobús puede cerrar la salida
      // junto a una fachada. Probar también el giro hacia el carril.
      if(tight && a.stuck>3.68 && Math.abs(theta)>.043){
        const steer=Math.sign(theta)*.144,across=steer*side*design(a).axles[1]
        steps.push([.23,across*1.54,steer],[.11,across*1.4,steer],[.1,across,steer],[0,0,steer])
      }
    }
  }
  const q={}
  for(const [f,h,w=0] of steps){
    const across=side*h
    q.yaw=a.yaw+w*dt
    q.x=a.x+(s*f+c*across)*dt
    q.z=a.z+(-c*f+s*across)*dt
    if(trafficConflict(traffic,a,q) || entersPlayer(traffic,a,q,'car',player,car,rider))continue
    if(!easingOut(traffic.city,a,q,a.bus?1.12:.872))continue
    const d=(Math.sign(f)||v)*(a.bus?4:1.35),r=a.bus?1.07:.808
    const entersKerb=d=>traffic.city.collision(q.x+Math.sin(q.yaw)*d,q.z-Math.cos(q.yaw)*d,r) &&
      !traffic.city.collision(a.x+s*d,a.z-c*d,r)
    if(entersKerb(d) || w && entersKerb(-d))continue
    a.edgeSpace=(a.edgeSpace||0)+across*dt
    a.dist=Math.max(0,a.dist+(f-a.speed)*dt)
    // Para el vehículo de detrás estamos parados al ceder el paso.
    // Las ruedas sí deben recorrer el arco con su signo real.
    q.travel=f*dt
    q.side=across*dt
    a.speed=Math.max(0,f)
    a.passing=true
    return q
  }
}

function sueloPeaton(city,x,z){
  return city.stepAt(x,z)??city.land.base(x,z)+(pathLevel(city.net,x,z)??-.094)
}

export class Traffic {
  constructor(city) {
    this.city=city
    this.cars=[]
    this.peds=[]
    this.riders=new Riders(this)
    this.strollers=new Strollers(city)
    this.enabled=true
    this.quality=1
    this.rng=random(405)
    this.serial=0
    this.cooldown=0
    // Quien está deslizando o en el suelo tras un golpe.
    this.golpes=[]
    this.pitidos=new Pitidos()
  }
  reset(player,car=player.bus!=null?player:null,rider=null) {
    this.cabin=null
    this.onboard=false
    this.cars.length=this.peds.length=this.golpes.length=0
    // Los vecinos siguen en la calle al cambiar el ajuste de tráfico.
    for(const a of this.neighbours?.cast||[])if(a.golpe)this.golpes.push(a)
    this.riders.reset()
    this.pitidos.reset()
    this.strollers.reset(player,car,this,rider)
    this.rng=random(91)
    this.serial=0
    this.populate(player,true,car)
    this.cooldown=.64
    this.jamCheck=0
  }
  // A passenger is still part of the street after the door closes. Pick
  // a reachable side of a nearby street and walk on from the exact spot
  // where the animation left them, independent of the departing vehicle.
  walkOn(x,z,yaw,style,phase){
    if(!this.enabled || this.city.collision(x,z,.237))return
    let path,score=Infinity
    for(const e of this.city.net.grid.cell(x,z)){
      if(motorway(e) || e.road.private || e.road.hw==='cycleway')continue
      const t=clamp((x-e.a[0])*e.dx+(z-e.a[1])*e.dz,0,e.len)
      for(const reverse of [false,true])for(const side of [-1,1]){
        const v={e,reverse,side,dist:reverse?e.len-t:t}
        const [u,w]=lanePoint(v,true)
        const gap=len2(u-x,w-z)
        const cost=gap+(e.road.foot?0:.18)+(v.dist>e.len-.1?.67:0)
          +.243*(1-Math.cos(e.yaw+(reverse?Math.PI:0)-yaw))
        if(cost>=score || gap>13)continue
        if(this.city.collision(u,w,.223) || this.city.collision((u+x)*.5,(w+z)*.5,.23))continue
        path=v
        score=cost
      }
    }
    if(!path)return
    const base=1.09+(style%4)*.107
    const p={...path,id:this.serial++,x,z,yaw,style,phase,y:this.city.land.base(x,z)+(pathLevel(this.city.net,x,z)??.063),
      gait:1,speed:base,base,age:0,stuck:0,alighted:true}
    this.peds.push(p)
    return p
  }
  // A direct visit to a transport stop starts during a call. As soon
  // as the doors close, this is a regular vehicle on the line again.
  arriveAt(ref,line,time,departure=null){
    if(!this.enabled)return
    const s=typeof ref==='object'?ref:this.city.transit.find(s=>s.ref===ref)
    if(!s)return
    const {reverse,e}=s
    const route=departure?.link||s.departures?.find(d=>d.line===line)?.link||e.services?.find(l=>l.line===line && l.reverse===reverse)
    const articulated=isArticulated(line)
    let link=route||s,dist=(reverse?e.len-s.d:s.d)+design({line,articulated}).doors[0]
    while(dist<0 && link.previous){
      link=link.previous
      dist+=link.e.len
    }
    const a={id:this.serial++,e:link.e,reverse:link.reverse,dist,side:1,base:8.51,speed:0,
      yaw:link.e.yaw+(link.reverse?Math.PI:0),style:0,age:0,phase:0,stuck:0,gait:1,braking:true,
      bus:true,line,articulated,service:route?link:null,outbound:link.outbound??(s.ref!==388 && line!==11),
      door:1,hazards:true,invited:true,waitUntil:time+(route?12.6:6.653),lastStop:s}
    const [x,z]=lanePoint(a,false)
    if(this.city.collision(x,z,.932))return
    a.x=x;a.z=z;a.y=this.city.land.base(x,z)+.019
    if(articulated)followHitch(a,this.city)
    this.cars=this.cars.filter(v=>len2(v.x-x,v.z-z)>(v.bus?31:17))
    this.peds=this.peds.filter(p=>!busHit(a,p.x,p.z,.47))
    this.riders.list=this.riders.list.filter(p=>!busHit(a,p.x,p.z,.47))
    this.cars.push(a)
    return a
  }
  populate(player,first=false,car=null) {
    if(!this.enabled) return
    const {x,z}=player,r=this.rng
    const edges=[...this.city.net.grid.near(x,z,178)]
    const nearby=edges.filter(e=>e.len>=9 && e.road.hw!=='track' && e.road.hw!=='steps' && e.road.hw!=='cycleway' && !e.road.private)
    const main=nearby.filter(e=>!e.road.foot && !e.road.parking && !isPaseo(e.road) && (e.road.major || e.road.width>=6.3))
    const closest=this.city.net.nearest(x,z,{drive:true,radius:20})
    const paseo=nearby.filter(e=>isPaseo(e.road))
    const same=closest?main.filter(e=>e.road.name && e.road.name===closest.e.road.name):[]
    const busRoads=nearby.filter(e=>e.services?.length && e.road.width>=5.74)
    const preferred=busRoads.filter(e=>e.road.name && e.road.name===closest?.e.road.name)
    let busCount=this.cars.reduce((sum,c)=>sum+Number(!!c.bus),0)
    for(const walk of [false,true]) {
      const pool=walk?nearby.filter(e=>!motorway(e)):main
      if(!pool.length) continue
      const group=walk?this.peds:this.cars
      const limit=walk?8+this.quality*6:7+this.quality*5
      const tries=first?limit*7:21
      // Los intentos descartados por caer en el encuadre se repiten para
      // que la calle se llene al mismo ritmo por donde no se mira.
      let repite=walk || first?0:21
      for(let i=0;i<tries && group.length<limit;i++){
        const serviceRun=!walk && busRoads.length && (busCount===0 || this.quality>=1 && busCount<2 && i%6===5)
        const candidates=serviceRun?(i<9 && preferred.length && !busCount?preferred:busRoads):
          walk?(paseo.length && i%3!==0?paseo:pool):i<13 && same.length?same:pool
        const e=candidates[Math.floor(r()*candidates.length)]
        const service=serviceRun?e.services[Math.floor(r()*e.services.length)]:null
        const reverse=service?service.reverse:(walk || !e.road.oneway) && r()<.5
        const speed=walk?.92+r()*.7:6.7+r()*5.82
        const agent={id:this.serial++,e,reverse,dist:e.len*r(),yaw:e.yaw+(reverse?Math.PI:0),speed,base:speed,
          side:r()<.5?-1:1,phase:r()*6.28,style:walk?1+Math.floor(r()*9):Math.floor(r()*12),
          age:0,stuck:0,gait:1,braking:false}
        const alongCoast=/Cabo de Gata|Nueva Almería|Universidad/.test(e.road.name)
        const localLine=alongCoast?11:/Manuel Azaña|Estadio/.test(e.road.name)?30:
          /Padre Méndez|Níjar/.test(e.road.name)?6:/Mediterráneo/.test(e.road.name)?3:0
        if(service || (!walk && !this.city.services?.length && e.road.width>=6.3 && localLine &&
          agent.dist>7 && e.len-agent.dist>7 && !busCount)){
          agent.bus=true
          agent.line=service?.line||localLine
          agent.service=service
          agent.side=1
          agent.base=agent.speed=Math.min(9.6,speed)
          agent.outbound=service?.outbound??(alongCoast?Math.sin(agent.yaw)>0:Math.cos(agent.yaw)>0)
          agent.articulated=isArticulated(agent.line) && e.road.width>=6.68
        }
        const [u,v]=lanePoint(agent,walk)
        const d=len2(x-u,z-v)
        if (d<(first?(walk?9:24):80) || d>(walk?115:169)) continue
        if (group.some(o=>len2(o.x-u,o.z-v)<(walk?4.8:o.bus && agent.bus?47:agent.articulated || o.articulated?18.22:13.5))) continue
        if(walk && this.neighbours?.blocks(u,v,.341))continue
        if(this.city.collision(u,v,walk?.29:agent.bus?1.22:.92)) continue
        if(agent.bus){
          const samples=agent.line===1?[-3.29,3.29]:agent.articulated?[-4.7,3.456,6.874,9.43,11.633]:[-5.21,4.981]
          if(samples.some(d=>this.city.collision(...offset([u,v],0,d,agent.yaw),1.194)))continue
        }
        agent.x=u;agent.z=v
        // Un turismo no se materializa delante de la cámara. Al llegar de
        // un salto toda la escena es nueva y los autobuses siguen su línea.
        if(!walk && !first && !agent.bus && this.aLaVista(agent,player)){
          if(repite-->0)i--
          continue
        }
        if(!canSpawn(this,agent,walk?'walker':'car',player,car))continue
        if(agent.bus)busCount++
        agent.y=(walk?this.city.stepAt(u,v):null)??this.city.land.base(u,v)+(walk?pathLevel(this.city.net,u,v)??-.094:.015)
        group.push(agent)
      }
    }
    this.riders.populate(edges,player,first,this.quality,car)
  }
  hitCar(x,z,radius,busRadius=radius,skip=null) {
    if(!this.enabled) return false
    for(const a of this.cars){
      if(a===skip)continue
      const dx=x-a.x,dz=z-a.z,d2=dx*dx+dz*dz
      if(a.bus){
        if(d2<289 && busHit(a,x,z,busRadius))return true
        continue
      }
      if(d2>16)continue
      const nx=Math.sin(a.yaw),nz=-Math.cos(a.yaw)
      if(Math.abs(dx*nx+dz*nz)<radius+1.26 && Math.abs(dx*nz-dz*nx)<radius)return true
    }
    return false
  }
  hitPerson(x,z,radius,from){
    if(this.neighbours?.blocks(x,z,radius,from))return true
    if(!this.enabled)return false
    const r2=(radius+.285)**2
    if(this.strollers.hit(x,z,radius,from))return true
    for(const p of this.peds){
      if(p.golpe?tocaTendido(p,x,z,radius,.285,from):(p.x-x)**2+(p.z-z)**2<r2)return true
    }
    const rueda=(radius+.373)**2
    for(const p of this.riders.list)if((p.x-x)**2+(p.z-z)**2<rueda)return true
    return false
  }
  updateAgent(a,dt,player,car,time,walk,scooter) {
    const near=len2(a.x-player.x,a.z-player.z)
    if (near>(walk?149:218)) return false
    const {e,reverse}=a
    const end=reverse?e.from:e.to
    const toJunction=e.len-a.dist
    const nx=Math.sin(a.yaw),nz=-Math.cos(a.yaw)
    if(a.golpe){
      a.stuck=0
      this.settle(a,walk,near)
      return true
    }
    let target=a.base
    let walkingLimit=Infinity
    a.age+=dt
    if(!walk){
      if(!this.onboard && (player===car && !car.bus || scooter) && (a.given || near<7) &&
        letBackOut(this,a,player,car,scooter,dt))return true
      if(a.rejoin)target=Math.min(target,3.1)
      if(a.withdraw && player===car && backFromWall(this,a,car,dt))return true
      if(player===car && near<28 && makeRoom(this,car,a,dt))return true
      // Si un segundo autobús está atravesado en el cruce, dejarle
      // espacio también en la calzada que cruza al autobús del jugador.
      if(player===car && heldUp(car) && !a.bus && near<38){
        for(const v of this.cars)if(v.bus && v.stuck>3.16 && !v.door && Math.hypot(a.x-v.x,a.z-v.z)<15 &&
          makeRoom(this,v,a,dt,passengerPath(v,car)))return true
      }
      if(this.cabin && a!==this.cabin && near<29){
        if(this.approach && makeRoom(this,this.cabin,a,dt,this.approach))return true
        target=Math.min(target,yieldToCoach(a,this.cabin))
      }
      if(a.slowPass>0){
        a.slowPass-=dt
        if(a.articulated)followHitch(a,this.city)
        return true
      }
      checkLane(this.city,e,reverse,a.side>0)
      if(!a.corner && !a.choice && toJunction<14){
        a.choice=nextLink(a,false,this.rng)
        if(a.choice){
          checkLane(this.city,a.choice.e,a.choice.reverse,a.side>0)
          a.corner=cornerFor(a,a.choice)
        }
      }
      if(a.corner)target=Math.min(target,Math.max(3.2,8.35-2.14*Math.abs(a.corner.change)))
      // In short two-way connectors the two lane centres can come
      // closer than the width of a car. Both drivers keep right to pass.
      // Si dos morros han quedado frente a frente, pasar por el lado
      // libre cuando el jugador está parado. El que espera detrás en
      // su mismo carril sigue guardando la fila.
      const faceToFace=!car.bus && (a.pass || a.stuck>1.3 && Math.cos(a.yaw-car.yaw)<-.76)
      const parked=(player!==car || faceToFace) && Math.abs(car.speed)<.13
      const bypass=a.pass?.parked || parked?avoidParked(this.city,a,a.pass?.parked||car):0
      let space=0
      const opposite=car.bus && near<29?[...this.cars,car]:this.cars
      for(const other of opposite){
        if(other===a || !(a.bus && other.bus) && (other.x-a.x)**2+(other.z-a.z)**2>200 ||
          Math.cos(other.yaw-a.yaw)>=-.835)continue
        if(a.bus && other.bus && other!==car){
          const gain=passingCoaches(a,other)
          space=Math.max(space,gain)
          if(gain>.21)target=Math.min(target,4.52)
          continue
        }
        const x=other.x-a.x,z=other.z-a.z
        const ahead=nx*x+nz*z
        if(ahead< -5 || ahead>13.6)continue
        const side=nx*z-nz*x
        if(side< -3.1 || side>(a.stuck>2?.92:.46))continue
        const width=2.522+(a.bus?.245:0)+(other.bus?.245:0)
        // When an oncoming car is already going around a parked vehicle,
        // take up more of the available space on this side of the road.
        const factor=other===car?.953:other.pass?.amount<0 && !bypass?.84:.5
        const gain=(width+side+Math.max(0,a.edgeSpace||0)+Math.max(0,other.edgeSpace||0))*factor
        space=Math.max(space,Math.min(a.stuck>1.3 || other.stuck>1.3?2.96:1.75,gain))
        if(gain>.21)target=Math.min(target,4.52)
      }
      a.edgeSpace=damp(a.edgeSpace||0,bypass?bypass+space:space,bypass?1.944:space>0?4.8:1.955,dt)
      if(bypass)target=Math.min(target,4.2)
      if(a.stuck>2.66)a.cautious=time+2.35
      // Car following and a shared light phase for opposing approaches.
      let waitForTail=false,crossing=Infinity
      const following=(o,buffer,halfWidth)=>{
        // Ni el hueco más largo ni la caja más ancha llegan a esta distancia.
        if((o.x-a.x)**2+(o.z-a.z)**2>500)return
        if(a.bus){buffer+=a.line===1?1.948:a.articulated?3.235:3.721;halfWidth+=a.line===1?.061:.256}
        if(o.bus)halfWidth+=o.line===1?.076:.294
        const x=o.x-a.x,z=o.z-a.z
        const d=nx*x+nz*z
        const lateral=Math.abs(nx*z-nz*x)
        if (d<=0 || d>22 || lateral>halfWidth) return
        const parallel=Math.cos(a.yaw-o.yaw)
        // Al enderezarse, la zaga vuelve a ocupar el centro del carril.
        // Reservarle sitio aunque el eje del remolque esté en otro carril
        // y el semáforo lleve tiempo en rojo.
        if(o.articulated && parallel>.81 && lateral<2.3){
          buffer+=pivot+tow+trailer.end-2.25
          if(d<buffer)waitForTail=true
        }else if(o.bus)buffer+=o.line===1?1.957:o.articulated?2.894:3.722
        if(a.cautious>time){
          // A stopped queue on a traffic circle needs room to turn. Reduce
          // separation at walking pace and release side-by-side vehicles.
          const motor=o.base>5 || o.bus || o===car
          target=Math.min(target,2.77)
          if(o===car && parked){
            // Body half-widths plus a small margin. When the road changes
            // heading the original passing offset alone may be too small.
            const gap=(a.bus?2.31:2.045)+Math.abs(Math.sin(a.yaw-o.yaw))*.46
            if(lateral>gap || d<2.8 && lateral>gap-.182)return
          }
          if(motor && o!==car){
            if(lateral>2.03+(a.bus&&o.bus?.26:0) && d<2.47)return
            if(d<1.46 && lateral>1.16 && a.carrying && !o.carrying)return
            buffer-=.648
          }
          if(!motor && lateral>(a.bus?1.592:1.307))return
        }
        // If a vehicle has come to a halt beside the tail of a vehicle
        // crossing the junction, allow the crossing vehicle to clear it.
        if(o.e && o.base>5 && a.stuck>1.92 && o.stuck>1.84 && Math.abs(parallel)<.805){
          const theirGap=-x*Math.sin(o.yaw)+z*Math.cos(o.yaw)
          // If the two noses are exactly abreast, break the tie using
          // a stable order instead of waiting for both drivers to move.
          if(d<2.52 && (d+1.6<theirGap || theirGap>0 && Math.abs(d-theirGap)<=1.6 && a.id<o.id))return
        }
        const forward=Math.max(0,parallel*(o.speed||0))
        const limit=Math.max(0,(d-buffer)*1.12+forward*.42)
        target=Math.min(target,limit)
        // Al esperar detrás del jugador conservar el hueco, también
        // después de varios segundos parado en un semáforo.
        if(o===player && !this.onboard && !o.bus && parallel>.76 &&
          (o===car || scooter) && lateral<(o===car?1.79:1.16))crossing=Math.min(crossing,limit)
      }
      if(car.bus){
        if(near<45 || player!==car)target=Math.min(target,yieldToCoach(a,car))
      }else following(car,6.32,2.24)
      if(player!==car && !this.onboard && !player.onDeck){
        following(player,4.24,1.52)
        if(near<29){
          const limit=crossingLimit(a,player,scooter)
          if(scooter)target=Math.min(target,limit)
          else walkingLimit=limit
        }
      }
      for(const other of this.cars) if(other!==a) {
        following(other,5.45,1.93)
        if(other.articulated)following({...trailerPose(other),speed:other.speed},6.91,2.184)
        // Al cruzar una calle, la carrocería del autobús puede ocupar
        // el paso aunque el conductor ya esté en la manzana siguiente.
        if(a.carrying && other.bus && Math.abs(Math.cos(other.yaw-a.yaw))<.81 &&
          (other.x-a.x)*Math.sin(other.yaw)-(other.z-a.z)*Math.cos(other.yaw)>0)
          crossing=Math.min(crossing,yieldToCoach(a,other))
        if(!end.signal && end.junction && toJunction<18 && (other.reverse?other.e.from:other.e.to)===end){
          const across=Math.abs(e.dx*other.e.dx+e.dz*other.e.dz)<.72
          const priority=other.e.road.roundabout!==e.road.roundabout?!!other.e.road.roundabout:
            other.e.road.major!==e.road.major?other.e.road.major:other.id<a.id
          if(across && priority && other.e.len-other.dist<14 && other.speed>1 && toJunction>end.radius+1.6){
            target=Math.min(target,Math.max(0,toJunction-end.radius-3.1))
          }
        }
      }
      for(const p of this.peds){following(p,3.8,1.4);giveWay(a,p)}
      for(const p of this.riders.list){following(p,4.22,1.48);giveWay(a,p)}
      // Si dos conductores esperan por la distancia de cortesía, avanzar
      // despacio hasta el margen físico. Siguen mandando el semáforo,
      // la parada y el espacio real. Si dos autobuses se siguen muy
      // cerca en el giro, conservar el hueco. Tras el tiempo de una
      // parada, sólo el de delante puede reanudar el avance lento.
      const inLine=a.bus && player===car && near<13 && heldUp(car) && Math.cos(a.yaw-car.yaw)>.5 &&
        ((a.x-car.x)*nx+(a.z-car.z)*nz<0 || !heldUp(car,7.4))
      if(a.cautious>time && !waitForTail && !inLine)target=Math.max(target,.943)
      target=Math.min(target,crossing,walkingLimit)
      if (!e.road.major) target*=.7
      const light=(phase,ahead)=>{
        const state=signalColor(time,phase)
        if(state==='green' || ahead< -1.6 || (state==='amber' && ahead<a.speed*a.speed/14))return
        target=Math.min(target,Math.max(0,Math.min(1.7*ahead,Math.sqrt(Math.max(0,ahead*13.8)))))
      }
      const clearance=a.bus?-design(a).start-2.17:0
      const sign=reverse?e.fromSign:e.toSign
      if(e.road.limit)target=Math.min(target,e.road.limit/3.6)
      if(sign==='stop' && a.gaveWay!==end){
        const ahead=toJunction-end.radius-5.01-clearance
        if(ahead<.37){
          target=0
          if(a.speed<.19){
            a.pause=(a.pause||0)+dt
            if(a.pause>.85){a.gaveWay=end;a.pause=0}
          }
        }else target=Math.min(target,Math.sqrt(ahead*9.44))
      }else if(sign==='yield' && toJunction<14)target=Math.min(target,4.27)
      if(end.signal)light(signalPhase(e,end),toJunction-end.radius-6.57-clearance)
      for(const d of e.midSignals||[])light(e.id%16,(reverse?e.len-d:d)-a.dist-4.9-clearance)
      if(a.bus)target=Math.min(target,busCall(a,time,dt))
      if(a.hire)target=taxiDriving(a,time,target)
      if(a.leavingAt){
        if(a.leavingAt>time)target=0
        else {a.hazards=false;a.leavingAt=0}
      }
      a.braking=a.speed>target+1 || target<.4
    } else {
      const aside=clearReverse(this,a,'walker',dt,player,car,scooter)
      if(aside){
        const dx=aside.x-a.x,dz=aside.z-a.z,d=len2(dx,dz)
        a.x=aside.x;a.z=aside.z;a.speed=d/dt;a.gait=clamp(a.speed,0,1)
        if(d)a.yaw=turn(a.yaw,Math.atan2(dx,-dz),9,dt)
        a.phase+=d*cadence(a.speed)
        a.y=sueloPeaton(this.city,a.x,a.z)
        return true
      }
      if(a.yielding && stepOut(this,a,dt,player,car,scooter))return true
      if(a.crossing || car.bus){
        const last={x:a.x,z:a.z,y:a.y,yaw:a.yaw,phase:a.phase}
        if(clearCoach(this,car,a,dt) || clearCrossing(this,a,dt,false,player,car,scooter)){
          if(entersPlayer(this,last,a,'walker',player,car,scooter))Object.assign(a,last,{speed:0,gait:0})
          return true
        }
      }
      if(scooter && near<4.8 && !(a.rang>0))this.riders.stepAside(a,player)
      if(this.hitCar(a.x+nx,a.z+nz,1.52))target=0
      // At a crossing both the pedestrian and the driver can yield.
      // Let the walker finish crossing instead of waiting at the bumper.
      for(const v of this.cars){
        if(v.speed>1.7 || v.door>.31)continue
        const dx=a.x-v.x,dz=a.z-v.z
        if(Math.abs(dx)>10 || Math.abs(dz)>10)continue
        const r=Math.cos(v.yaw),s=Math.sin(v.yaw)
        const along=dx*s-dz*r,side=dx*r+dz*s
        const gap=along-(v.bus?-design(v).start:2.25)
        if(along< -1.87 || gap>2.65 || Math.abs(side)>(v.bus?2.06:1.78))continue
        const lateral=nx*r+nz*s
        const toward=Math.sign(Math.abs(side)<.16 || gap>.79 && Math.abs(lateral)>.73?lateral:side)||1
        a.evadeX=r*toward+s*.362
        a.evadeZ=s*toward-r*.362
        a.evade=.47
        a.clearing=true
        break
      }
      const [rx,rz]=offset([0,0],1,0,car.yaw)
      const lateral=(a.x-car.x)*rx+(a.z-car.z)*rz
      const ahead=(a.x-car.x)*rz-(a.z-car.z)*rx
      const range=3.45+Math.max(0,car.speed)*.86
      if(Math.abs(lateral)<1.86 && ahead> -3.1 && ahead<range){
        // En el centro del morro, continuar el cruce en el sentido de
        // la marcha. Un redondeo de milímetros no debe invertir el paso.
        const cruce=nx*rx+nz*rz
        const dir=Math.abs(lateral)<.16 && Math.abs(cruce)>.35?Math.sign(cruce):lateral<0?-1:1
        a.evadeX=rx*dir;a.evadeZ=rz*dir;a.evade=.67
      }else if(a.rang>0){
        a.rang-=dt
      }else if(player!==car && !player.onDeck && near<1.66){
        a.evadeX=(a.x-player.x)/(near||1);a.evadeZ=(a.z-player.z)/(near||1);a.evade=.38
      }
      if(a.evade>0) {
        a.evade-=dt
        const x=a.x+a.evadeX*dt*2.7,z=a.z+a.evadeZ*dt*2.7
        if(!this.city.collision(x,z,.25) && (!this.hitCar(x,z,.398) || a.clearing && this.hitCar(a.x,a.z,.437)) &&
          !entersPlayer(this,a,{x,z},'walker',player,car,scooter)){
          if(a.evade<=0)a.clearing=false
          a.x=x;a.z=z;a.yaw=turn(a.yaw,Math.atan2(a.evadeX,-a.evadeZ),9,dt)
          a.phase+=dt*8.15;a.y=this.city.land.base(x,z)+.07;a.gait=1
          return true
        }
      }
      a.clearing=false
      if(!player.onDeck && near<1.15 || len2(a.x-car.x,a.z-car.z)<2.6)target=0
    }
    a.speed+=clamp(target-a.speed,-dt*9,dt*3.47)
    a.stuck=a.speed<.24?a.stuck+dt:0
    // Un turismo atascado a la vista aguarda a que dejen de mirarlo.
    if (a.stuck>13 && near>26 && !(!walk && a.stuck<28 && this.retiene(a,player,0))) return false
    a.dist+=a.speed*dt
    for(let i=0;a.dist>=a.e.len && i<10;i++){
      const choice=a.choice||nextLink(a,walk,this.rng)
      if(!choice) return !walk && this.retiene(a,player,dt)
      a.choice=null
      if(a.corner)a.corner.next=true
      a.dist-=a.e.len
      if (a.e===choice.e && walk) a.side*=-1
      a.e=choice.e; a.reverse=choice.reverse
      if(a.hire)a.service=choice
      else if(a.bus)a.service=choice.line?choice:null
      a.pause=0;a.gaveWay=null
    }
    let [u,v,targetAngle]=lanePose(a,walk)
    if(a.hire)[u,v,targetAngle]=taxiMerge(a,u,v,targetAngle)
    if(Math.abs(a.edgeSpace)>.01){
      const px=u+Math.cos(targetAngle)*a.edgeSpace,pz=v+Math.sin(targetAngle)*a.edgeSpace
      if(!this.city.collision(px,pz,a.bus?1.194:.956)){u=px;v=pz}
    }
    // Quien no logra volver tras muchos intentos se retira sin que se vea.
    if(a.rejoin && a.desviado>14 && near>12 && !this.inSight(a,player))return false
    const back=!walk && a.rejoin?volverAlCarril(a,dt):null
    if(back){u=back.x;v=back.z;targetAngle=back.yaw}
    const k=back?1:1-Math.exp(-dt*(walk?5.8:8.2))
    const step=len2(u-a.x,v-a.z)
    const smooth=walk && step>0?Math.min(k,2.2*dt/step):k
    let x=mix(a.x,u,smooth),z=mix(a.z,v,smooth)
    // Al salir de detrás de un coche aparcado, orientar el morro
    // hacia el hueco y limitar el desplazamiento lateral de cada paso.
    if(a.pass?.parked){
      const cross=nz*(a.x-x)+nx*(z-a.z),limit=1.18*dt
      const correction=clamp(cross,-limit,limit)-cross
      x-=nz*correction
      z+=nx*correction
      targetAngle+=clamp((cross+correction)/(Math.max(1.9,a.speed)*dt),-.28,.28)
    }
    const coach=car.bus && near<29?car:null
    const tight=a.stuck>=.54 || a.passing || a.articulated && coach?.work?.blocked>2.66 || a.bus && heldUp(coach)
    if(!walk && coach && !tight){
      const heading=turn(a.yaw,targetAngle,7.8,dt)
      const pose={...a,x,z,yaw:heading}
      if(pose.articulated)towRear(pose)
      let gap=vehicleGap(car,pose)
      const current=vehicleGap(car,a)
      // A bus close behind can prevent a lead vehicle from recentring
      // itself. Accelerate along its present tangent until the rear can
      // swing clear. This also keeps its itinerary and stop cursor live.
      if(gap<.27 && gap<current && a.speed>0 && (a.x-car.x)*nx+(a.z-car.z)*nz>3.64){
        const tx=a.x+nx*a.speed*dt,tz=a.z+nz*a.speed*dt
        const straight={...a,x:tx,z:tz}
        if(straight.articulated)towRear(straight)
        const direct=vehicleGap(car,straight)
        if(direct>current && !this.city.collision(tx,tz,a.bus?1.115:.864)){
          x=tx;z=tz
          targetAngle=a.yaw;gap=direct
        }
      }
      if(gap<.268 && gap<current){
        a.dist=Math.max(0,a.dist-a.speed*dt)
        a.braking=true
        a.speed=0
        return true
      }
    }
    if(walk && car.bus && busHit(car,x,z,.482) && !busHit(car,a.x,a.z,.475)){
      a.speed=0
      return true
    }
    if(walk && this.hitCar(x,z,.453) && !this.hitCar(a.x,a.z,.452)){
      a.speed=0
      a.gait=0
      return true
    }
    if(walk && this.neighbours?.blocks(x,z,.338)){
      a.reverse=!a.reverse;a.dist=a.e.len-a.dist
      a.speed=0;a.gait=0
      return true
    }
    if (walk?obstaculoAcera(this.city,x,z,.17):this.city.collision(x,z,.61)) {
      if (walk) {
        a.side*=-1
        const [rx,rz]=lanePoint(a,true)
        if (len2(rx-a.x,rz-a.z)>3 || this.city.collision(rx,rz,.181)) {
          a.side*=-1
          a.reverse=!a.reverse;a.dist=a.e.len-a.dist
        }
        x=a.x;z=a.z
      } else {
        if(back){a.speed=0;a.braking=true;return true}
        const adjusted=alongCurb(this.city,a,x,z)
        if(!adjusted)return this.retiene(a,player,dt)
        x=adjusted[0];z=adjusted[1]
      }
    }
    const previous=a.yaw
    let yaw=back?back.yaw:turn(a.yaw,targetAngle,walk?7:7.8,dt),manoeuvre
    const leading=coach && a.bus && (a.x-car.x)*nx+(a.z-car.z)*nz>3.64
    // Alguien puede llegar al costado cuando el vehículo ya está sobre
    // el paso. Al arrancar, no girar la zaga hacia el peatón. El avance
    // recto sigue sujeto al barrido de ambas carrocerías y al tráfico.
    const beside=!walk && player!==car && !scooter && !this.onboard && !player.onDeck &&
      a.cautious>time && near<(a.bus?7:3) && a.speed>0 &&
      Math.abs((player.x-a.x)*nz-(player.z-a.z)*nx)>(a.bus?design(a).width/2:trafficSpec(a).w)
    if(!walk && (a.pass || this.cabin && a!==this.cabin || leading || beside) &&
      entersPlayer(this,a,{x,z,yaw},'car',player,car,scooter)){
      // Al adelantar, no recuperar la trayectoria si aún hay un
      // coche a la altura de la zaga. Continuar por la tangente.
      const tx=a.x+nx*a.speed*dt,tz=a.z+nz*a.speed*dt
      if(!this.city.collision(tx,tz,a.bus?1.115:.864)){x=tx;z=tz;yaw=a.yaw}
    }
    if(!walk){
      const waiting=tight?coach:null
      let hit=trafficConflict(this,a,{x,z,yaw},waiting)
      // Si al recuperar el centro del carril se invade la vía de al
      // lado, terminar de rebasar al otro vehículo sin girar la zaga.
      if(hit && a.speed>0 && Math.cos(targetAngle-a.yaw)>.86){
        const tx=a.x+nx*a.speed*dt,tz=a.z+nz*a.speed*dt
        if(!this.city.collision(tx,tz,a.bus?1.115:.864) && !trafficConflict(this,a,{x:tx,z:tz,yaw:a.yaw},waiting)){
          x=tx;z=tz;yaw=a.yaw;hit=null
        }
      }
      // El avance lento para salir de una cola tampoco puede invadir
      // las franjas mientras el peatón se acerca al carril.
      if(hit && walkingLimit>=1){
        manoeuvre=passAside(this,a,hit,dt,player,car,scooter)
        if(manoeuvre){x=manoeuvre.x;z=manoeuvre.z;yaw=manoeuvre.yaw;hit=null}
      }else a.passing=false
      if(a.carrying)a.obstruction=hit
      if(hit){
        if(hit.hit==='pedestrian'){
          const p=hit.actor
          if(this.peds.includes(p))p.yielding={v:a,x:-hit.nx,z:-hit.nz,remaining:.48}
          else giveWay(a,p,{x,z,yaw,bus:a.bus,articulated:a.articulated,
            busAngle:a.busAngle,line:a.line,style:a.style,modelId:a.modelId})
        }
        a.dist=Math.max(0,a.dist-a.speed*dt)
        a.speed=0
        a.braking=true
        return true
      }
    }
    const proposed={x,z,yaw}
    const blocked=entersPlayer(this,a,proposed,walk?'walker':'car',player,car,scooter)
    if(blocked){
      const pass=walk && (blocked.hit==='pedestrian' || blocked.actor?.type==='parked')
      const free=pass && passOnFoot(this,a,proposed,blocked,dt,player,car,scooter)
      if(!free){
        a.dist=Math.max(0,a.dist-a.speed*dt)
        a.speed=0
        if(walk)a.gait=0
        else a.braking=true
        return true
      }
      x=free.x;z=free.z;yaw=free.yaw
    }else if(walk)a.waitSince=null
    // El barrido lateral en una curva puede alcanzar el carril bici
    // incluso al terminar de frenar. Comprueba la pose que se va a dibujar.
    if(!walk)for(const p of this.riders.list){
      if((x-p.x)**2+(z-p.z)**2>(a.bus?196:25))continue
      const next={x,z,yaw,bus:a.bus,line:a.line,articulated:a.articulated,busAngle:a.busAngle,
        style:a.style,modelId:a.modelId}
      const gap=riderGap(next,p)
      if(gap<.158 && gap<riderGap(a,p)){
        giveWay(a,p,next)
        a.dist=Math.max(0,a.dist-a.speed*dt)
        a.braking=true;a.speed=0
        return true
      }
    }
    a.x=x;a.z=z;a.yaw=yaw
    if(!walk){
      const yawRate=angle(a.yaw-previous)/Math.max(.0001,dt)
      const b=a.bus?design(a):trafficSpec(a)
      const [front,rear]=b.axles
      a.steer=damp(a.steer||0,clamp(Math.atan2(yawRate*(rear-front),Math.max(1.7,a.speed)),-.57,.57),9.2,dt)
      const travel=manoeuvre?.travel??back?.travel??a.speed*dt
      rollWheels(a,b,travel,manoeuvre?.side??rear*yawRate*dt,yawRate*dt)
      a.lean=damp(a.lean||0,clamp(yawRate*a.speed*.004,-.046,.046),8,dt)
      a.dive=damp(a.dive||0,a.braking && a.speed>.5?-.018:0,7,dt)
      a.odometer=(a.odometer||0)+travel
      const turnAngle=a.corner?.change||0
      a.signal=Math.abs(turnAngle)>.33?Math.sign(turnAngle):0
      if(a.hire){
        if(a.odometer<a.hire.length)a.signal=-Math.sign(a.hire.width)
        if(a.hire.remaining<18 || a.hire.exit)a.signal=1
      }
    }
    a.gait=damp(a.gait,Math.min(1,a.speed),9,dt)
    a.phase+=a.speed*dt*cadence(a.speed)
    this.settle(a,walk,near)
    return true
  }
  // Altura e inclinación sobre el suelo que pisa cada uno.
  settle(a,walk,near){
    if(walk){
      a.y=a.e?.vado?cotaPista(this.city.land,a.x,a.z)-.027:sueloPeaton(this.city,a.x,a.z)
      if(a.golpe)pendienteCaida(a,(x,z)=>a.e?.vado?cotaPista(this.city.land,x,z)-.027:sueloPeaton(this.city,x,z))
      return
    }
    a.y=a.e?.vado?cotaPista(this.city.land,a.x,a.z)-.027:
      this.city.land.base(a.x,a.z)+(a.hire && a.odometer<5?.034-.0032*a.odometer:.018)
    // De lejos no se aprecia la inclinación de cada metro. Medirla en uno
    // de cada cuatro pasos y conservar entretanto la anterior.
    if(near>75 && a.pitch!=null && (a.inclina=(a.inclina||0)+1)%4){
      if(a.articulated)followHitch(a,this.city)
    }else{
      const nx=Math.sin(a.yaw),nz=-Math.cos(a.yaw)
      const h=(dx,dz)=>a.e?.vado?cotaPista(this.city.land,a.x+dx,a.z+dz):this.city.land.base(a.x+dx,a.z+dz)
      a.pitch=Math.atan2(h(nx,nz)-h(-nx,-nz),2)
      a.roll=Math.atan2(h(-nz,nx)-h(nz,-nx),2)
      if(a.articulated)followHitch(a,this.city)
    }
  }
  // Casi ningún paso retira a nadie: conservar entonces la misma lista en
  // lugar de copiarla entera. Como con `filter`, la lista no cambia durante
  // el recorrido y solo se visitan quienes estaban al empezar.
  avanzar(list,dt,player,car,time,walk,scooter){
    let keep=null
    for(let i=0,n=list.length;i<n;i++){
      const a=list[i]
      if(!this.updateAgent(a,dt,player,car,time,walk,scooter))keep??=list.slice(0,i)
      else if(keep)keep.push(a)
    }
    return keep||list
  }
  step(dt,player,car,time,scooter=null) {
    if(!this.enabled) return
    this.cabin=this.cars.find(a=>a.carrying)
    this.onboard=!!(this.cabin || this.tren?.coches[2].carrying)
    this.approach=this.cabin?.stuck>.82 && !(this.cabin.door>.01)?passengerPath(this.cabin,car):null
    if(this.golpeado)this.golpeado=false
    else avanzarGolpes(this,dt,player,car,scooter)
    this.cooldown-=dt
    if(this.cooldown<=0){this.populate(player,false,car);this.cooldown=.71}
    this.cars=this.avanzar(this.cars,dt,player,car,time,false,scooter)
    this.peds=this.avanzar(this.peds,dt,player,car,time,true,scooter)
    this.riders.step(dt,player,car,scooter)
    this.strollers.step(dt,player,car,scooter,this)
    this.pitidos.step(dt,this,player,car,time,scooter)
    this.jamCheck=(this.jamCheck||0)-dt
    if(this.jamCheck<=0)this.jamCheck=this.easeJam(player,car,scooter)?3.2:.5
  }
  // Un semáforo tarda poco más de ocho segundos. Quien lleva mucho más sin
  // moverse está en un cruce cerrado: retirar un solo vehículo cada vez y
  // dejar que los demás recuperen el paso. Esperar más si está a la vista.
  easeJam(player,car,scooter){
    let worst=null
    for(const a of this.cars){
      if(a.stuck<22)continue
      const first=this.headOfQueue(a,player,car,scooter)
      if(!first || first.stuck<22 || first.carrying || first.door>.01 || first.leavingAt ||
        first.stuck<35 && this.inSight(first,player))continue
      if(!worst || first.stuck>worst.stuck)worst=first
    }
    if(worst)this.cars=this.cars.filter(a=>a!==worst)
    return !!worst
  }
  inSight(a,player){
    const view=this.sight?.()
    if(!view)return true
    const u=Math.sin(view.yaw),v=-Math.cos(view.yaw)
    const x=a.x-player.x+u*view.length,z=a.z-player.z+v*view.length
    return x*u+z*v>.25*len2(x,z)-(a.bus?6:2.2)
  }
  // Si la cámara distingue al coche: dentro del encuadre, a menos de
  // `lejos` metros y sin una manzana que lo tape entero. Sin cámara, como
  // en las pruebas que no la definen, nada está a la vista.
  aLaVista(a,player,lejos=150){
    const view=this.sight?.()
    if(!view || !this.inSight(a,player))return false
    const cx=player.x-Math.sin(view.yaw)*view.length,cz=player.z+Math.cos(view.yaw)*view.length
    if(len2(a.x-cx,a.z-cz)>=lejos)return false
    // La cámara real se acerca al jugador cuando tiene una pared detrás.
    // Solo está tapado el coche cuyo morro y cuya zaga quedan tras un
    // edificio tanto desde la cámara como desde el jugador.
    const tapa=(x,z,u,v)=>{
      const n=Math.ceil(len2(u-x,v-z)/3)
      for(let i=1;i<n;i++)if(this.city.buildingAt(mix(x,u,i/n),mix(z,v,i/n),0,1.4))return true
      return false
    }
    const dx=Math.sin(a.yaw)*2.3,dz=-Math.cos(a.yaw)*2.3
    for(const k of [1,-1]){
      const u=a.x+dx*k,v=a.z+dz*k
      if(!tapa(cx,cz,u,v) || view.length && !tapa(player.x,player.z,u,v))return true
    }
    return false
  }
  // Un turismo que debe retirarse a la vista espera detenido a salir del
  // encuadre o a que el jugador se aleje. El tope de doce segundos en toda
  // su vida evita que se acumulen. Autobuses y taxis conservan su servicio.
  retiene(a,player,dt){
    if(a.bus || a.hire || a.espera>=12 || !this.aLaVista(a,player))return false
    a.espera=(a.espera||0)+dt
    if(dt){
      a.dist=Math.max(0,a.dist-a.speed*dt)
      a.speed=0;a.braking=true
    }
    return true
  }
  // Quien abre la fila de un vehículo parado. No hay atasco si la abre el
  // jugador: esperar detrás de su coche o cederle el paso a pie es correcto.
  // En una rotonda la fila puede morderse la cola y abrirla cualquiera.
  headOfQueue(a,player,car,scooter){
    const seen=new Set()
    for(;;){
      if(seen.has(a))return a
      seen.add(a)
      const u=Math.sin(a.yaw),v=-Math.cos(a.yaw),nose=a.bus?-design(a).start:2.3
      const ahead=(p,gap,width)=>{
        const x=p.x-a.x,z=p.z-a.z,along=x*u+z*v
        return along>0 && along<nose+gap && Math.abs(x*v-z*u)<width
      }
      const follows=p=>Math.cos(p.yaw-a.yaw)>.6
      if(player===car){
        if(follows(car) && ahead(car,car.bus?13:7,1.9))return null
      }else if(!player.onDeck && ahead(player,scooter?6:4.5,1.5))return null
      const next=this.cars.find(o=>o!==a && o.stuck>4 && follows(o) && ahead(o,o.bus?10:4.5,1.6))
      if(!next)return a
      a=next
    }
  }
}

// Velocidad relativa proyectada sobre la separación. A pie se puede
// andar de lado o de espaldas y al derrapar el rumbo difiere del giro.
function approaching(player,a){
  const dx=a.x-player.x,dz=a.z-player.z
  const yaw=player.travel??player.yaw
  const vx=player.vx??Math.sin(yaw)*player.speed,vz=player.vz??-Math.cos(yaw)*player.speed
  return dx*vx+dz*vz>(Math.sin(a.yaw)*dx-Math.cos(a.yaw)*dz)*a.speed
}

// Tinte de los coches lejanos, con y sin luz de freno. Al compartirlo,
// los del mismo modelo pueden salir además en un solo lote.
const rodando=[1,1,1,0],frenando=[1,1,1,1]
export class TrafficView {
  constructor(renderer,people){
    this.people=people
    this.cycles=people.cycles
    this.fleet=fleet(renderer)
    this.r=renderer
    this.bodies=vehiclePaints.map((col,i)=>{
      const m=new Mesh()
      simpleVehicle(m,col,i,true)
      return renderer.upload(m)
    })
    this.surbus=new Surbus(renderer)
    const shadow=new Mesh()
    shadow.floor(0,.032,0,3.8,6.93,0x131014,M.shade)
    this.blob=renderer.upload(shadow)
  }
  draw(items,traffic,player,time,camera) {
    this.people.eye=camera.eye
    if(camera.room){
      if(traffic.enabled)for(const v of camera.room.guests){
        if(len2(player.x-v.x,player.z-v.z)>55)continue
        if(v.actuar){
          v.actuar(items,this.people,v,time,camera)
          continue
        }
        const yaw=v.yaw+.266*Math.cos(time*.54+v.phase)
        this.people.draw(items,{...v,yaw},v.style,time+v.phase)
      }
      return
    }
    if(traffic.tren){
      this.tren??=new ModeloTren(this.r)
      this.tren.draw(items,traffic.tren,this.people,time,camera)
    }
    if(!traffic.enabled) return
    const yaw=camera.yaw,nx=camera.aerial?0:Math.sin(yaw),nz=camera.aerial?0:-Math.cos(yaw)
    const detail=24+this.r.quality*6.8
    for (const a of traffic.cars) {
      const dist=len2(player.x-a.x,player.z-a.z)
      if (dist>185 || (!camera.inside && nx*(a.x-player.x)+nz*(a.z-player.z)<-20)) continue
      const model=poseF(a.x,a.y,a.z,a.yaw,a.pitch,a.roll)
      if(a.bus){
        // A chase camera can end up directly above the next bus in the
        // queue. Keep that roof out of the foreground, including when
        // the driver looks back. Mirrors and in-cab views remain intact.
        if(!camera.inside && !camera.aerial && player.bus){
          const clearance=player.articulated?12.23:design(player).end
          const d=Math.hypot(player.x-camera.eye[0],player.z-camera.eye[2])
          const near=clearance+.84
          let inWay=false
          for(let t=near;t<d+1.4;t+=1.17){
            if(busHit(a,player.x-t*nx,player.z-t*nz,.566)){inWay=true;break}
          }
          if(inWay)continue
        }
        this.surbus.draw(items,a,model,dist)
        continue
      }
      if(dist<detail)this.fleet.draw(items,a,model,vehiclePaints[a.style])
      else {
        const style=a.modelId??a.style
        if(!camera.aerial && !a.hire && dist<detail+this.fleet.gap && !this.fleet.models[style] && approaching(player,a))
          this.fleet.approach(style,vehiclePaints[a.style],dist-detail)
        const mesh=this.bodies[a.style]
        items.push({mesh,model,vehicle:a,cast:dist<115,tint:a.braking?frenando:rodando})
      }
      items.push({mesh:this.blob,model,blend:true})
    }
    for(const a of traffic.riders.list){
      if(len2(player.x-a.x,player.z-a.z)>69 || nx*(a.x-player.x)+nz*(a.z-player.z)<-11)continue
      if(a.cycle)this.cycles.draw(items,a,time)
      else this.people.drawScooter(items,a,a,a.style,time)
    }
    for (const a of traffic.peds) {
      if (len2(player.x-a.x,player.z-a.z)>84 || nx*(a.x-player.x)+nz*(a.z-player.z)<-14) continue
      this.people.draw(items,a,a.style,time)
    }
    drawStrollers(this,items,traffic,player,time,nx,nz)
    drawNeighbours(this,items,traffic.city,camera,time,player.bench?.seat)
    for(const track of [traffic.city.track,traffic.city.campra]){
      if(!track || len2(track.x-player.x,track.z-player.z)>=195)continue
      if(traffic.training?.track===track){
        for(const a of athletes(traffic.training)){
          if(len2(player.x-a.x,player.z-a.z)<98 && nx*(a.x-player.x)+nz*(a.z-player.z)>-9)this.people.draw(items,a,a.style,time)
        }
        continue
      }
      for(const [lane,speed,d,style] of [[2,4,311,2],[3,4,313,3],[6,5.6,236,4],[1,3.8,253,5],[5,4.4,87,7],[7,4.7,386,6],[4,4.7,383,1]]){
        const p=runningPosition(track,d+speed*time,lane===1 && track===traffic.city.track?8:lane)
        if(len2(player.x-p.x,player.z-p.z)>109 || nx*(p.x-player.x)+nz*(p.z-player.z)<-9)continue
        this.people.draw(items,{...p,phase:(d+time*speed)*cadence(speed),gait:1,speed},style,time)
      }
    }
    for(const v of traffic.city.vendors){
      if(len2(player.x-v.x,player.z-v.z)>54 || nx*(v.x-player.x)+nz*(v.z-player.z)<-8)continue
      const sway=Math.cos(v.phase*6+time*.64)*.258
      this.people.draw(items,{...v,yaw:v.yaw+sway},v.style,time+v.phase)
    }
  }
}
