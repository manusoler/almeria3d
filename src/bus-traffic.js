import { articulated, design, pivot, tow, trailer } from './bus-types.js'
import { turn } from './math.js'
import { busHit, trailerPose, towRear } from './surbus.js'
import { trafficSpec } from './body-spec.js'
import { rollWheels } from './chassis.js'
import { delantera, rueda, trasera } from './pedaleo.js'
import { coachContact, contact, crossingRoom, entersPlayer, entersScenery, trafficConflict, twoWheels, vehicleParts } from './contactos.js'

const saloon={start:-2.216,end:2.167,width:1.824}
const trafficBodies=[]
function trafficBody(v){
  if(v.bus)return housing(v)
  const id=v.modelId??v.style
  if(id==null)return saloon
  if(!trafficBodies[id]){
    const {w,n}=trafficSpec(v)
    trafficBodies[id]={width:w*2,start:-n,end:n}
  }
  return trafficBodies[id]
}

// The accordion fills the space between the two painted bodies. Include
// the joint in both headings so another bumper cannot slip between the
// two boxes and bring both vehicles to a halt at a crossing.
const tractor={...articulated,end:pivot+.065}
const rearBody={...trailer,start:-tow-.065}
const housing=v=>v.articulated?tractor:design(v)

// Signed clearance on the four separating axes of two oriented boxes.
// The joint splits a long coach into two boxes with independent headings.
function gap(a,body,b,other){
  const u=Math.cos(a.yaw),v=Math.sin(a.yaw)
  const r=Math.cos(b.yaw),s=Math.sin(b.yaw)
  const m=(body.start+body.end)*.5,n=(other.start+other.end)*.5
  const x=b.x-a.x+v*m-s*n,z=b.z-a.z-u*m+r*n
  const w=body.width*.5-.043,d=(body.end-body.start)*.5-.061
  const h=other.width*.5-.043,k=(other.end-other.start)*.5-.061
  const c=Math.abs(u*r+v*s),t=Math.abs(u*s-v*r)
  return Math.max(Math.abs(x*u+z*v)-w-h*c-k*t,Math.abs(z*u-x*v)-d-k*c-h*t,
    Math.abs(x*r+z*s)-h-w*c-d*t,Math.abs(z*r-x*s)-k-d*c-w*t)
}
export function vehicleGap(bus,v){
  const spec=bus.hire?trafficBody(bus):housing(bus),b=trafficBody(v)
  let d=gap(bus,spec,v,b)
  if(!bus.articulated && !v.articulated)return d
  const tail=bus.articulated?trailerPose(bus):null
  if(tail)d=Math.min(d,gap(tail,rearBody,v,b))
  if(v.articulated){
    const rear=trailerPose(v)
    d=Math.min(d,gap(bus,spec,rear,rearBody))
    if(tail)d=Math.min(d,gap(tail,rearBody,rear,rearBody))
  }
  return d
}
const bicycle={width:.726,start:delantera-rueda,end:trasera+rueda}
const scooter={width:.671,start:-.583,end:.583}
export function riderGap(v,p){
  const other=p.cycle?bicycle:scooter
  const d=gap(v,trafficBody(v),p,other)
  return v.articulated?Math.min(d,gap(trailerPose(v),rearBody,p,other)):d
}
export function crowded(traffic,candidate,previous){
  if(!traffic?.enabled)return false
  for(const a of traffic.cars){
    const r=(candidate.articulated?13:7)+(a.bus?a.articulated?13:7:3)+1
    if((a.x-candidate.x)**2+(a.z-candidate.z)**2>r*r)continue
    const margin=crossingRoom(candidate,a,.018)
    if(coachContact(candidate,previous,vehicleParts(a),margin))return true
  }
  return false
}

// Scan the bus's actual swept path, including a turning trailer. A bus
// approaching a junction must leave space for cross traffic to finish.
export function coachLimit(c,traffic,dt){
  const w=c.work
  if(!w.assist || !w.path || !traffic?.enabled || w.waiting || w.opened || w.exchange){
    w.yielding=w.crawling=0
    return Infinity
  }
  const speed=Math.max(0,c.speed),horizon=Math.max(6.6,4.421+speed*speed/8.05)
  const near=traffic.cars.filter(v=>(v.x-c.x)**2+(v.z-c.z)**2<(horizon+23)**2)
  let limit=Infinity
  if(near.length){
    const step={articulated:c.articulated,line:c.line,rearAxle:c.rearAxle}
    const current=near.map(v=>vehicleGap(c,v))
    for(let i=0;i<horizon;i+=i<5?.581:1.168){
      const d=i+.424
      Object.assign(step,w.path.frame(Math.min(w.path.total,w.s+d)))
      if(c.articulated)towRear(step)
      for(let j=0;j<near.length;j++){
        const a=near[j]
        const gap=vehicleGap(step,a)
        if(gap>.32 || current[j]<gap+.051)continue
        const follow=Math.max(0,Math.cos(a.yaw-step.yaw))
        const lead=a.speed*follow
        const space=Math.max(0,d-(a.bus?2.45:1.95))
        limit=Math.min(limit,Math.sqrt(7.823*space)+lead*.673)
      }
      if(limit<1.38)break
    }
  }
  if(speed>1.18)w.crawling=0
  else if(speed<.54 && limit<1.6)w.crawling=(w.crawling||0)+dt
  if(limit<.4 && speed<.4)w.yielding=(w.yielding||0)+dt
  else if(limit>1.13)w.yielding=0
  // At a standstill the comfort margin can be larger than the space
  // left by a car alongside. Creep up to the exact body clearance.
  return w.yielding>1.196 || w.crawling>2.66?Math.max(limit,1.091):limit
}

// Look ahead along the other driver's heading as well. Unlike a point
// follower this lets a vehicle cross just beyond the nose of a stopped bus.
export function yieldToCoach(a,c){
  const gap=vehicleGap(c,a)
  if(gap>17.49)return Infinity
  const forward=Math.sin(a.yaw),up=-Math.cos(a.yaw)
  const next={bus:a.bus,line:a.line,articulated:a.articulated,yaw:a.yaw,busAngle:a.busAngle,
    rearAxle:a.rearAxle,style:a.style,modelId:a.modelId}
  const angle=Math.cos(a.yaw-c.yaw)
  for(let d=.512;d<18.77;d+=1.054){
    next.x=a.x+forward*d
    next.z=a.z+up*d
    if(a.articulated)towRear(next)
    const here=vehicleGap(c,next)
    if(here>.48 || here>gap-.041)continue
    return Math.max(0,(d-2.03)*1.12+Math.max(0,c.speed*angle)*.42)
  }
  return Infinity
}

// A scooter or a pedestrian next to the tail also needs to clear the
// swept area. Step towards the nearest free pavement, not towards the
// middle of the junction or the other half of the same vehicle.
export function clearCoach(traffic,c,p,dt,bike=false){
  if(!c.bus || (p.x-c.x)**2+(p.z-c.z)**2>256)return false
  // La rueda delantera puede tocar el fuelle aunque el ciclista todavía
  // esté a casi un metro de la carrocería.
  if(!busHit(c,p.x,p.z,.764) && !(bike && riderGap(c,p)<.23))return false
  const body=design(c)
  let a=c,b=body
  if(c.articulated){
    const t=trailerPose(c)
    if((p.x-t.x)**2+(p.z-t.z)**2<(p.x-c.x)**2+(p.z-c.z)**2){a=t;b=trailer}
  }
  const u=Math.cos(a.yaw),v=Math.sin(a.yaw),x=p.x-a.x,z=p.z-a.z
  const side=x*u+z*v,long=z*u-x*v
  const end=long<b.start+.14?-1:long>b.end-.14?1:0
  const across=Math.sign(side)||Math.sign(Math.sin(p.yaw-a.yaw))||1
  const available=bike?.339:traffic.city.collision(p.x,p.z,.285)?.17:.285
  // Entre una pared y el autobús a veces sólo se puede avanzar en
  // paralelo al costado. Mantener el sentido elegido al rodear la pared
  // para no deshacer el paso en el siguiente fotograma.
  // En una acera estrecha el autobús puede avanzar unos milímetros
  // y reiniciar el contador de espera antes de que salga el peatón.
  const narrow=!end && (available<.285 || c.work?.blocked>.92)
  const along=end || narrow && p.alongBus || 1
  // En el extremo, agotar las diagonales que se alejan del morro o la
  // zaga antes de volver sobre el último paso y quedar oscilando.
  for(const [h,k] of [[across,end],[across,0],[across,1],[across,-1],[0,along],
    [-across*.42,along],[-across,along],[0,-along],[-across,0],[-across,-along],[-across*.42,-along]]){
    const step=(bike?1.98:1.817)*dt/Math.hypot(h,k)
    const dx=(u*h-v*k)*step,dz=(v*h+u*k)*step
    const px=p.x+dx,pz=p.z+dz
    if(traffic.city.collision(px,pz,available))continue
    // Si está entre dos autobuses, los márgenes de cortesía de ambos
    // pueden cubrir toda la acera. El barrido comprueba el hueco real.
    if(traffic.hitCar(px,pz,.5) && !traffic.hitCar(p.x,p.z,.5))continue
    // Si hay una farola junto al paragolpes, buscar también por el otro
    // lado antes de descartar el paso por acercarse al autobús.
    if(entersPlayer(traffic,p,{x:px,z:pz,yaw:p.yaw},bike?'rider':'walker',c,c))continue
    p.alongBus=narrow && !h?Math.sign(k):0
    p.x=px;p.z=pz
    p.yaw=turn(p.yaw,Math.atan2(dx,-dz),8.16,dt)
    p.speed=Math.hypot(dx,dz)/dt
    p.gait=1;p.stuck=0
    p.y=traffic.city.land.base(px,pz)+.086
    if(bike)p.lean*=.82
    else p.phase+=p.speed*dt*4.12
    return true
  }
  return false
}

// In a tight turn an adjacent car can get trapped between the bus's
// overhang and its own lane centre. Let that driver complete the turn
// or back up at walking speed, checking both the kerb and the queue.
export function makeRoom(traffic,c,a,dt,service=null){
  if(!(c.bus || c.hire) || a.door>.01)return false
  const w=service||c.work
  if(!w?.assist || Math.max(w.blocked||0,w.yielding||0)<.822)return false
  const gap=vehicleGap(c,a)
  // El margen de la predicción de tráfico es distinto al del contacto
  // físico. Si ya hay contacto, guiar la maniobra por su normal real.
  const stuck=service?c.obstruction?.actor===a && c.obstruction:
    w.blocked>.2 && gap<.26 && coachContact(c,null,vehicleParts(a),.045)
  if(!stuck && gap>1.18 || a.speed>1.514)return false
  // Never push a leading driver ahead in the queue. They need a chance
  // to accelerate normally when their light turns green.
  const forward=(a.x-c.x)*Math.sin(c.yaw)-(a.z-c.z)*Math.cos(c.yaw)
  // El que ya ha cruzado con el eje delantero tiene preferencia.
  // Dejar que termine el giro siguiendo su carril.
  // La articulación se endereza al avanzar. Si el primer cuerpo sigue
  // cruzando, hacerlo retroceder en ese instante vuelve a cerrar el paso.
  const crossing=a.bus && (service || a.articulated && (Math.abs(a.busAngle)>.312 && w.blocked>2.66 ||
    w.blocked>7.4 && Math.abs(Math.sin(a.yaw-c.yaw))>.78))
  if(crossing && (a.x-c.x)*Math.sin(a.yaw)-(a.z-c.z)*Math.cos(a.yaw)>2.7)return false
  if(forward>3.64 && Math.cos(a.yaw-c.yaw)>.81){
    const side=(a.x-c.x)*Math.cos(c.yaw)+(a.z-c.z)*Math.sin(c.yaw)
    if(service && Math.abs(side)<1.56 || !stuck && (gap>.081 || a.bus && forward>(a.articulated?13.7:8.61)))return false
  }
  const future=d=>{
    const v=w.path.frame(w.s+d)
    v.articulated=c.articulated;v.line=c.line;v.rearAxle=c.rearAxle
    if(c.hire){v.hire=c.hire;v.modelId=c.modelId;v.style=c.style}
    if(v.articulated)towRear(v)
    return v
  }
  const f=future(1.33),g=future(2.89)
  const before=vehicleGap(f,a),then=vehicleGap(g,a)
  if(!stuck && gap>.092 && Math.min(before,then,vehicleGap(future(.45),a))>.228)return false
  const u=Math.cos(a.yaw),v=Math.sin(a.yaw)
  const target=a.e.yaw+(a.reverse?Math.PI:0)
  // Once a car is turning it should keep its tangent. Snapping it back
  // towards the approach lane swings its rear into the waiting coach.
  const yaw=Math.cos(target-a.yaw)<(a.corner?.858:.956)?a.yaw:turn(a.yaw,target,1.048,dt)
  const move=yaw=>{
    const q={yaw,line:a.line,bus:a.bus,articulated:a.articulated,busAngle:a.busAngle,style:a.style,modelId:a.modelId}
    let best,score=gap<.084?-.865:-.12
    for(const sign of [1,-1]){
      // Si el cruce ya se está despejando, evitar que la predicción
      // de la zaga haga desandar al conductor el tramo recién ganado.
      if(sign<0 && a.bus && a.speed>.18 && (w.blocked>4 || w.yielding>4) &&
        (a.x-c.x)*v-(a.z-c.z)*u>2.7)continue
      const sharp=stuck || a.articulated && Math.abs(a.busAngle)>.312 && w.blocked>1.19
      for(const angle of sharp?[0,.16,-.16,.33,-.33,.68,-.68]:[0,.16,-.16,.33,-.33]){
        const x=v*sign+u*angle,z=-u*sign+v*angle
        const d=(sign>0?1.751:1.291)*dt
        q.x=a.x+x*d;q.z=a.z+z*d
        if(a.articulated){
          // A sideways shift at the front moves the rear in the opposite
          // direction. Check the real joint angle for this candidate.
          q.rearAxle=a.rearAxle
          towRear(q)
        }
        const test=vehicleGap(c,q)
        if(test<Math.min(.362,gap-.0002))continue
        const proj=vehicleGap(f,q),later=vehicleGap(g,q)
        const reward=((proj-before)*.53+(later-then)*.31+(test-gap)*.16)/d
          -Math.abs(angle)*.49+(sign>0?.19:0)-(stuck?1.56*(x*stuck.nx+z*stuck.nz):0)
        if(reward<=score)continue
        const fixed=service?.parked||c
        if(entersPlayer(traffic,a,q,'car',fixed,fixed))continue
        if(traffic.city.collision(q.x,q.z,a.bus?1.118:.842))continue
        const extent=sign*(a.bus?4:1.332)
        const nx=q.x+Math.sin(yaw)*extent,nz=q.z-Math.cos(yaw)*extent
        const hit=traffic.city.collision(nx,nz,a.bus?1.09:.881)
        if(hit){
          // A nose already alongside a bollard on a small roundabout can
          // only pull out if clearance *increases* throughout the turn.
          const obj=hit==='prop' && traffic.city.objectAt(nx,nz,a.bus?1.09:.881)
          if(!obj || (nx-obj.x)**2+(nz-obj.z)**2<=
            (a.x+v*extent-obj.x)**2+(a.z-u*extent-obj.z)**2)continue
        }
        if(traffic.hitPerson(nx,nz,1.08))continue
        const queue=clearanceBehind(traffic,c,a,q,sign,fixed)
        if(!queue)continue
        score=reward
        best={x:q.x,z:q.z,yaw,dir:sign*d,angle,queue}
      }
    }
    return best
  }
  // With two long vehicles on different tangents of a roundabout, just
  // easing the front towards the lane may already sweep the rear across
  // the waiting bus. Clear the corner along the old heading first.
  const best=move(yaw) || ((a.bus||service||stuck) && yaw!==a.yaw && move(a.yaw))
  if(!best)return false
  // Back a queue up together if a tight turn needs to be vacated.
  backQueue(traffic,best.queue)
  a.steer=best.angle
  rollWheels(a,a.bus?design(a):trafficSpec(a),best.dir,best.angle*Math.abs(best.dir),best.yaw-a.yaw)
  a.x=best.x;a.z=best.z;a.yaw=best.yaw
  a.dist+=best.dir
  a.edgeSpace=(a.edgeSpace||0)+best.angle*Math.abs(best.dir)
  a.y=traffic.city.land.base(a.x,a.z)+.026
  a.odometer=(a.odometer||0)+best.dir
  a.speed=0
  a.braking=true
  a.stuck+=dt
  a.slowPass=best.dir>0?.317:1.961
  if(a.articulated)towRear(a)
  return true
}

function backQueue(traffic,queue){
  for(const [p,dx,dz] of queue){
    p.x+=dx;p.z+=dz
    const ds=dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw)
    p.steer=0
    rollWheels(p,p.bus?design(p):trafficSpec(p),ds,0,0)
    p.dist+=ds
    p.odometer=(p.odometer||0)+ds
    p.speed=0;p.braking=true;p.slowPass=.812
    p.y=traffic.city.land.base(p.x,p.z)+.018
    if(p.articulated)towRear(p)
  }
}

// Un conductor detenido justo detrás del jugador puede dejarle un
// par de metros de maniobra. Sólo si el jugador pide marcha atrás,
// a paso de persona y sin cruzar la intersección anterior.
export function letBackOut(traffic,a,player,car,rider,dt){
  const driving=player===car && !car.bus
  const vehicle=driving?car:rider
  if(!vehicle?.backing){
    a.given=0
    return false
  }
  if(vehicle.speed>.08 || a.carrying || a.bus || a.door>.01 || a.speed>.16 || a.stuck<.54 ||
    Math.cos(a.yaw-player.yaw)<.76 || a.corner || a.dist<.21)return false
  const body=driving?vehicleParts(car,true)[0]:twoWheels(player,rider.cycle)
  const hit=contact(vehicleParts(a)[0],body,.94)
  const s=Math.sin(a.yaw),c=Math.cos(a.yaw)
  if(!hit || !a.given && hit.gap>-.58 || hit.nz*c-hit.nx*s<.61)return false
  const d=Math.min(1.054*dt,2.14-(a.given||0))
  if(d<=0)return false
  const dx=-s*d,dz=c*d
  const q={x:a.x+dx,z:a.z+dz,yaw:a.yaw}
  if(entersPlayer(traffic,a,q,'car',player,car,rider))return false
  const queue=clearanceBehind(traffic,car,a,q,-1,car,player,rider)
  if(!queue)return false
  queue.push([a,dx,dz])
  for(const [p] of queue){
    if(p.bus || p.corner || p.dist<.21 || p.carrying)return false
    const {n,w}=trafficSpec(p),rear=n-w
    const x=p.x+dx,z=p.z+dz
    if(entersScenery(traffic,p,{x,z,yaw:p.yaw}) || traffic.city.collision(x,z,w) ||
      traffic.city.collision(x-Math.sin(p.yaw)*rear,z+Math.cos(p.yaw)*rear,w))return false
  }
  backQueue(traffic,queue)
  a.given=(a.given||0)+d
  return true
}

// Descubrir la fila por las carrocerías que realmente van a tocarse.
// En un cruce en curva el siguiente paragolpes puede estar en otro
// tramo. Ninguno se mueve hasta que todos tengan sitio para retroceder.
function clearanceBehind(traffic,c,first,q,sign,parked,player=parked,rider=null){
  const moves=new Map([[first,q]]),result=[]
  const dx=q.x-first.x,dz=q.z-first.z
  for(;;){
    let another=false
    for(const [a,next] of moves){
      const hit=trafficConflict(traffic,a,next,null,moves.size>1?moves:null)
      if(!hit)continue
      const p=hit.actor
      if(sign>0 || hit.hit!=='car' || p===c || p.type==='parked' || moves.has(p) || p.speed>1 || p.door>.01 ||
        Math.cos(a.yaw-p.yaw)<.72 || moves.size>=8)return
      const behind=(p.z-a.z)*Math.cos(a.yaw)-(p.x-a.x)*Math.sin(a.yaw)
      if(behind<1.38)return
      const x=p.x+dx,z=p.z+dz,pose={x,z,yaw:p.yaw}
      if(entersPlayer(traffic,p,pose,'car',player,parked,rider) ||
        traffic.city.collision(x,z,p.bus?1.179:.874) || traffic.hitPerson(x,z,1.426))return
      moves.set(p,pose)
      result.push([p,dx,dz])
      another=true
      break
    }
    if(!another)return result
  }
}
