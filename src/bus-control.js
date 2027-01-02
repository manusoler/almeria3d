import { embestir } from './golpes.js'
import { rollWheels } from './chassis.js'
import { signalColor } from './network.js'
import { coachLimit, crowded } from './bus-traffic.js'
import { coachParked, coachPeople, leavingProp, freeStep } from './contactos.js'
import { isArticulated, mini, trailer } from './bus-types.js'
import { angle,clamp,damp,distance,offset,point,pose,smooth } from './math.js'
import { busHit,followHitch,trailerPose } from './surbus.js'
import { busPath,design,nextDeparture,stopDistance } from './bus-trip.js'

const here=v=>[v.x,v.z]

export function busFit(c,city){
  const [a,b]=design(c).axles
  const lift=(u,v)=>city.land.base(...offset(here(c),u,v,c.yaw))
  const f=lift(0,a),r=lift(0,b)
  c.y=(f*b-r*a)/(b-a)+.024
  c.pitch=Math.atan2(f-r,b-a)
  c.roll=Math.atan2(lift(1.13,0)-lift(-1.13,0),2.26)
  if(c.articulated)followHitch(c,city)
}

export function busContact(city,traffic,v,previous){
  if(crowded(traffic,v,previous) || coachParked(city,v,previous))return 'car'
  if(traffic?.peds && coachPeople(traffic,v,previous))return 'pedestrian'
  const part=(body,type,last)=>{
    const nx=Math.sin(body.yaw),nz=Math.cos(body.yaw)
    for(const d of type.probes){
      const x=body.x-nx*d,z=body.z+nz*d
      const hit=city.collision(x,z,type.radius)
      if(hit && (hit!=='edge' || d<=0)){
        if(hit!=='prop' || !last || !leavingProp(city,city.objectAt(x,z,type.radius),last,x,z,d,type.radius))return hit
      }
      if(!traffic?.peds && traffic?.hitPerson?.(x,z,type.radius+.064))return 'pedestrian'
    }
    return null
  }
  return part(v,design(v),previous)||(v.articulated?part(trailerPose(v),trailer,previous && trailerPose(previous)):null)
}

function passengerKerb(city,c,door,span,sim=null){
  const sill=offset(here(c),1.78,door,c.yaw)
  if(city.collision(...sill,.217))return
  for(const u of [span,span-.64,span+.47,2.218]){
    for(const dz of [0,.383,-.383,.917,-.917]){
      const [x,z]=offset(here(c),u,door+dz,c.yaw)
      if(city.collision(x,z,.34))continue
      const step=sim && freeStep(sim,x,z,sill,.285)
      if(!sim || step)return {x,z,u,dz,step}
    }
  }
}

function nextLeg(sim,path){
  const c=sim.car,w=c.work
  w.path=path
  w.rider=null
  w.s=0
  w.signal=null
  w.speedLimit=Infinity
  c.indicated=0
  w.waiting=false
  c.requested=false
  c.displayName=path?.departure.next.name||'FIN DE LÍNEA'
  if(!path){
    w.assist=false
    sim.goal=sim.route=null
    sim.remaining=0
    return
  }
  const end=path.points.at(-1)
  const {x,z,yaw}=path.frame(path.total)
  const approach=passengerKerb(sim.city,{x,z,yaw},design(c).doors[0],3.39)
  if(approach)w.rider={...approach,yaw:yaw-Math.PI*.59}
  sim.goal={name:'L'+c.line+' · '+c.displayName,p:end,carAccess:end,busStop:true}
  sim.route=path.route
  sim.route.cursor=sim.route.progress=0
  sim.remaining=path.total
  sim.routeWait=2
}

export function takeBus(sim,departure){
  if(!departure?.link || sim.passenger || sim.rider || sim.transfer)return false
  const c=sim.car,articulated=isArticulated(departure.line)
  const path=busPath(sim.city,departure,articulated)
  if(!path)return false
  const start=path.frame(0)
  const ready={...start,articulated,line:departure.line,rearAxle:null,busAngle:0,trailerY:null,trailerPitch:0}
  busFit(ready,sim.city)
  if(busContact(sim.city,null,ready)){
    sim.announce('No cabe el autobús en esta parada')
    return false
  }
  if(c.work?.rank)c.work.rank.departed=false
  const work={kind:'bus',assist:true,opened:true,site:departure.start,origin:departure,
    trip:0,served:0,waiting:false,delay:0,exit:false}
  Object.assign(c,ready,{work,bus:true,line:departure.line,outbound:departure.outbound,
    speed:0,steer:0,spin:0,odometer:0,heave:0,chassis:null,wheels:null,travel:start.yaw,slide:0,dive:0,lean:0,gear:1,
    rev:0,brake:true,braking:true,door:1,signal:0,hazards:false,turned:false,carrying:true})
  sim.drive=true
  sim.bike=sim.scooter=sim.taxiRank=sim.transfer=sim.chosenBus=sim.tour=null
  sim.exitRequested=false
  nextLeg(sim,path)
  sim.resetCamera()
  const traffic=sim.traffic
  if(traffic){
    traffic.reset(c)
    traffic.cars=traffic.cars.filter(v=>!busHit(c,v.x,v.z,v.bus?11:3.26))
    traffic.peds=traffic.peds.filter(v=>!busHit(c,v.x,v.z,.66))
    if(traffic.riders)traffic.riders.list=traffic.riders.list.filter(v=>!busHit(c,v.x,v.z,1.07))
  }
  sim.announce('Al volante · L'+c.line+' · W cierra las puertas y acelera')
  return true
}
export function recoverBus(sim){
  const w=sim.car.work
  const departure=w.path?.departure||w.origin
  if(takeBus(sim,departure)){
    Object.assign(sim.car.work,{trip:w.trip,served:w.served,origin:w.origin})
    sim.announce('L'+sim.car.line+' · '+departure.start.name)
  }
}
export function busAssist(sim){
  const c=sim.car,w=c.work
  if(!sim.drive || !c.bus)return
  if(w.assist){
    w.assist=false
    sim.announce('Dirección manual · U para volver a la línea')
    return
  }
  if(!w.path){sim.announce('Fin del recorrido · R vuelve al inicio');return}
  const {gap,d}=w.path.close(c.x,c.z)
  const near=w.path.frame(d)
  if(gap>3.74 || Math.abs(angle(c.yaw-near.yaw))>1.08){
    sim.announce('Acércate al carril de tu línea · R para volver a la parada')
    return
  }
  const {path}=w
  if(!sim.goal?.busStop)nextLeg(sim,path)
  w.s=d
  w.assist=true
  w.join={d,x:c.x-near.x,z:c.z-near.z,yaw:angle(c.yaw-near.yaw)}
  sim.announce('L'+c.line+' · Dirección asistida')
}

export function busHint(sim){
  const c=sim.car,w=c.work
  if(w.exit)return 'Abriendo puertas'
  if(w.exchange)return 'Suben y bajan viajeros'
  if(w.opened)return w.path?'Cerrar puertas':'Cerrar · Fin de línea'
  if(c.door>.01)return 'Cerrando puertas'
  if(w.waiting || stopDistance(c)<10.3)return 'Atender parada'
  if(Math.abs(c.speed)<.25)return 'Abrir puertas'
  return null
}
function closeDoors(sim){
  const c=sim.car,w=c.work
  if(!w.opened || w.exchange || w.exit)return
  w.opened=false
  sim.event('closing')
  w.delay=.37
}
function openDoors(sim){
  const w=sim.car.work
  if(w.opened)return
  w.delay=0;w.opened=true
  sim.event('air')
}

export function busKey(sim){
  const c=sim.car,w=c.work
  if(w.exchange || w.exit)return
  if(Math.abs(c.speed)>.38){
    sim.announce('Frena para abrir las puertas')
    return
  }
  if(w.opened){closeDoors(sim);return}
  c.speed=c.dive=c.lean=0;c.brake=c.braking=true
  openDoors(sim)
  const path=w.path
  if(path && stopDistance(c)<11.62){
    const stop=path.departure.next
    const next=nextDeparture(path.departure)
    const [entrance,exit]=design(c).doors
    const off=passengerKerb(sim.city,c,exit,3.152,sim)
    const on=passengerKerb(sim.city,c,entrance,3.39,sim)
    const steps=[off?.step,on?.step].filter(Boolean)
    w.exchange={t:0,station:stop,off,on,steps,change:next?busPath(sim.city,next,c.articulated):null}
    w.waiting=false
    c.requested=false
    c.displayName=stop.name
    sim.announce('L'+c.line+' · '+stop.name)
  }
}
export function busNear(c,walker){
  if(!c.bus)return false
  const {doors}=design(c)
  return doors.some(v=>distance(offset(here(c),1.672,v,c.yaw),here(walker))<3.41)
}
export function enterBus(sim){
  const c=sim.car,w=c.work
  sim.drive=true
  sim.resetCamera()
  sim.event('ticket')
  if(!sim.goal && w.path)busAssist(sim)
  else if(!sim.goal?.busStop)sim.replan()
}

export function exitBus(sim){
  const c=sim.car,w=c.work
  if(w.exchange || !sim.drive)return
  sim.exitRequested=false
  c.speed=0;c.brake=c.braking=true
  openDoors(sim)
  if(c.door<.995){w.exit=true;return}
  w.exit=false
  for(const v of design(c).doors){
    const door=offset(here(c),design(c).width*.5+.38,v,c.yaw)
    for(const u of [2.236,2.94,1.914,3.493,4.118]){
      const p=offset(here(c),u,v,c.yaw)
      if(sim.city.collision(...p,.382) || sim.traffic?.hitCar(...p,1.399) ||
        sim.traffic?.hitPerson(...p,.359) || !freeStep(sim,...p,door))continue
      sim.drive=false
      sim.placeWalker(...p,c.yaw+Math.PI*.44)
      sim.resetCamera()
      sim.camera.yaw=c.yaw-.84
      sim.camera.pitch=.039
      sim.goal=sim.route=null
      w.assist=false
      sim.announce('F junto a la puerta para volver al volante')
      return true
    }
  }
  sim.announce('No hay sitio para bajar')
  return false
}

// Doors close before the transmission can engage. A new leg starts only
// after the people crossing the threshold have cleared the door leaves.
export function serviceBus(sim,input,dt){
  const c=sim.car,w=c.work
  if(w.exit && c.door>=.995){exitBus(sim);return}
  if(w.exchange){
    const a=w.exchange
    a.t+=dt
    if(a.t>1.412 && !a.paid){
      a.paid=true
      sim.event('ticket')
    }
    if(a.t>2.733){
      if(a.off){
        const style=1+w.served%7
        sim.traffic?.walkOn?.(a.off.x,a.off.z,c.yaw+Math.PI*.5,style,sim.time*9.163+style*.934)
      }
      w.site=a.station
      w.served++
      w.exchange=null
      const assisted=w.assist
      nextLeg(sim,a.change)
      if(a.change){
        if(assisted){
          const p=a.change.frame(0)
          w.join={d:0,x:c.x-p.x,z:c.z-p.z,yaw:angle(c.yaw-p.yaw)}
        }
        sim.announce('L'+c.line+' · Próxima parada · '+c.displayName)
      }else{
        sim.event('arrived')
        sim.announce('Fin de línea · '+w.served+' paradas atendidas')
      }
    }
  }
  if(input.forward && !w.exchange && !w.exit)closeDoors(sim)
  w.delay=Math.max(0,w.delay-dt)
  c.door=clamp(c.door+dt*(w.opened?1.85:w.delay>0?0:-1.71),0,1)
  if(w.assist && (Math.abs(input.right)>.08 || c.speed<-.085)){
    w.assist=w.waiting=false
    w.join=null
    sim.announce('Dirección manual · U para seguir la línea')
  }
  w.speedLimit=coachLimit(c,sim.traffic,dt)
  c.indicated=0
  w.signal=null
  if(w.assist && w.path && !w.waiting && !w.opened){
    const turn=w.path.turns.find(t=>t.d>w.s-2.61 && t.d<w.s+Math.max(14.92,c.speed*2.35))
    c.indicated=turn?.side||0
    // Use the very same phases and posts the driver sees. Once committed
    // to the intersection, clear it even if the next phase has started.
    for(const light of w.path.lights){
      const ahead=light.d-w.s
      if(ahead<-.15 || ahead>44 || light.clear)continue
      const color=signalColor(sim.time,light.phase)
      if(color==='green')continue
      if(ahead<c.speed*c.speed/9.744-.381){
        light.clear=true
        continue
      }
      const limit=Math.sqrt(Math.max(0,7.77*(ahead-.118)))
      if(limit<w.speedLimit){
        w.speedLimit=limit
        if(ahead<17.16)w.signal=color
      }
    }
  }
  if(w.path){
    const left=stopDistance(c)
    if(left<74 && !c.requested && !w.exchange){
      sim.event('request')
      c.requested=true
    }
    if(!w.assist)w.waiting=left<9.5 && c.requested
    if(sim.goal?.busStop)sim.remaining=left<16?left:Math.max(left,w.path.total-w.s)
  }
}

function guidedPose(w,s){
  const q=w.path.frame(s)
  if(w.join){
    const j=w.join,t=1-smooth(0,12.41,s-j.d)
    if(t<=0)w.join=null
    else{q.x+=j.x*t;q.z+=j.z*t;q.yaw+=j.yaw*t}
  }
  return q
}
export function moveBus(sim,dt,input){
  const c=sim.car,w=c.work
  const old=c.speed,v=Math.abs(old),gas=input.forward
  const locked=c.door>.0001 || w.opened || w.exchange || w.exit
  const brake=locked || input.brake || sim.exitRequested
  const assist=w.assist && w.path
  // Freno de mano al conducir sin asistencia. Con el volante girado la
  // zaga se desliza hacia fuera unos grados y vuelve sola al soltarlo.
  const hand=!!input.hand && !locked && !assist && !sim.exitRequested
  if(hand && !c.skid && old>4 && Math.abs(input.right)>.3)c.skid={n:0}
  const sk=assist || locked?c.skid=null:c.skid
  if(sk && hand)c.speed=Math.max(0,old-4.2*dt)
  else if(brake)c.speed=Math.sign(old)*Math.max(0,v-8.91*dt)
  else if(old*gas<-.05)c.speed=Math.sign(old)*Math.max(0,v-5.31*dt)
  else if(gas)c.speed=clamp(old+gas*dt*(gas<0?1.937:2.891-.052*v),-4.1,22.26)
  else c.speed=Math.sign(old)*Math.max(0,v-.756*dt)
  if(locked)c.speed=0
  if(assist && c.speed>=0){
    const left=assist.total-w.s
    const turn=Math.max(Math.abs(assist.corner(w.s)),Math.abs(assist.corner(w.s+6)))
    const target=Math.min(13.89,w.speedLimit??Infinity,Math.sqrt(Math.max(0,5.46*left)),Math.max(3.045,14.22/(1+turn*5.14)))
    c.speed=Math.min(c.speed,Math.max(target,old-4.872*dt))
    if(left<.054){
      c.speed=0
      w.waiting=true
    }
  }
  const [front,rear]=design(c).axles,wheelbase=rear-front
  const ds=c.speed*dt
  c.braking=c.brake=!!brake || Math.abs(c.speed)<v-dt*1.52 || c.speed===0
  const manual=input.right*.694/(1+v*.046+v*v*.004)
  const steer=assist?Math.atan2(assist.corner(w.s)*wheelbase,4.604):manual
  c.steer=damp(c.steer,clamp(steer,-.694,.694),Math.abs(input.right)>.08?4.897:7.348,dt)
  if(c.signal){
    if(c.signal*c.steer>.093 && v>.54)c.turned=true
    if(c.turned && c.signal*c.steer<.028)c.signal=0
  }
  if(ds){
    let step
    if(assist && ds>0)step=guidedPose(w,Math.min(w.s+ds,assist.total))
    else{
      // Integrate the rear axle, then place the centre of the coach in
      // front of it. The back sweeps outwards on a turn, also in reverse.
      // Al derrapar, el eje trasero avanza desviado del rumbo del morro.
      const n=sk?sk.n:0
      if(sk)sk.n=damp(n,hand?input.right*.4*smooth(4,9,v):0,hand?2.6:3.4,dt)
      const turn=Math.tan(c.steer)*ds/wheelbase+(sk?sk.n-n:0)
      const yaw=c.yaw+turn
      const axis=offset(here(c),0,rear,c.yaw)
      const [x,z]=offset(offset(axis,0,-ds,c.yaw+turn*.5-(sk?(n+sk.n)*.5:0)),0,-rear,yaw)
      step={x,z,yaw}
    }
    const candidate={...step,line:c.line,articulated:c.articulated,rearAxle:c.rearAxle}
    busFit(candidate,sim.city)
    const hit=busContact(sim.city,sim.traffic,candidate,c)
    let blow
    if(!hit){
      const omega=angle(step.yaw-c.yaw)/dt
      Object.assign(c,candidate)
      c.travel=c.yaw
      c.lean=damp(c.lean,clamp(omega*c.speed*.0067,-.053,.053),4.5,dt)
      rollWheels(c,design(c),ds,rear*omega*dt,omega*dt)
      c.odometer+=ds
      w.trip+=Math.abs(ds)
      sim.distanceDriven+=Math.abs(ds)
      if(assist)w.s=Math.min(assist.total,w.s+ds)
      w.blocked=0
    // La asistencia frena a tiempo. Al conducir a mano, el golpe es tuyo.
    }else if(!assist && (hit==='car' || hit==='pedestrian') && (blow=embestir(sim,c,candidate))){
      // Lo que se empuja sale por delante. El autobús avanza en el
      // siguiente paso, cuando ya le ha dejado sitio.
      w.blocked=0
      if(sim.impact<.1){
        sim.event('bump',blow.persona?blow.cierre*.35:blow.cierre)
        sim.impact=blow.persona?.14:clamp(blow.cierre/40,.16,.45)
      }
    }else{
      c.speed=0
      c.skid=null
      c.braking=c.brake=true
      if(v>3 && sim.impact<.1 && hit!=='pedestrian'){
        sim.event('bump',v)
        sim.impact=clamp(v/27,.18,.61)
      }
      w.blocked=(w.blocked||0)+dt
      if(w.blocked>2.65 && sim.time-sim.lastNotice>5.5){
        sim.lastNotice=sim.time
        sim.announce(hit==='car'||hit==='pedestrian'?'Espera a que se despeje el paso':'Maniobra con A y D · R para volver a la parada')
      }
    }
  }else c.lean=damp(c.lean,0,4.5,dt)
  if(sk){
    const lado=Math.abs(c.speed*Math.sin(sk.n))
    c.slide=damp(c.slide||0,hand?1.2+lado:lado,11,dt)
    // Las ruedas traseras marcan el asfalto mientras se arrastran.
    if(hand && c.skid && c.speed>1.4 && sim.huellas){
      const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw)
      for(const i of [2,3]){
        const u=i===2?-1.06:1.06
        sim.huellas.pisar(i,c.x+u*cs-rear*sn,c.y-.01,c.z+u*sn+rear*cs,.3,Math.min(.8,.4+c.slide*.06))
      }
    }
    if(!c.skid || c.speed<1.5 || !hand && Math.abs(sk.n)<.02){
      c.skid=null
      sim.huellas?.soltar()
    }
  }else if(c.slide)c.slide=c.slide<.02?0:damp(c.slide,0,11,dt)
  c.dive=damp(c.dive,clamp((c.speed-old)/dt*.0059,-.028,.024),5,dt)
  c.rev=damp(c.rev,.083+v*.036+Math.max(0,gas)*.111,7,dt)
  c.gear=c.speed<-.07?-1:c.articulated?Math.min(5,1+Math.floor(v/4.5)):'D'
  if(sim.exitRequested && Math.abs(c.speed)<.13)exitBus(sim)
}

export function busCabinView(sim,aspect,yaw,pitch){
  const c=sim.car
  const matrix=pose(c.x,c.y,c.z,c.yaw,c.pitch+c.dive,c.roll+c.lean)
  const back=smooth(1.46,2.7,Math.abs(angle(yaw-c.yaw)))
  const b=design(c)
  const eye=point(matrix,b===mini?[-.523+.504*back,1.791+.038*back,-2.137+.05*back]:
    [-.649+.629*back,1.886+.063*back,b.start+1.283+.04*back])
  const tilt=clamp(pitch-.09,-.92,.963)
  return {hour:sim.hour,eye,target:[eye[0]+Math.sin(yaw),eye[1]-Math.tan(tilt),eye[2]-Math.cos(yaw)],
    fov:1.169+clamp(1.19-aspect,0,.62)*.21,inside:true,yaw}
}
