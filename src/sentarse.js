import { angle, clamp, distance, mix, offset, smooth } from './math.js'
import { finishStep, placeHips } from './marcha.js'
import { cafeTable, seatHeight } from './mobiliario.js'
import { swingPosture, swingStep } from './balanceo.js'
import { exerciseActor, exercisePosture, exerciseStep } from './ejercicio.js'
import { cafeActor, cafePosture, cafeStep } from './terraza.js'
import { footing, musicActor, musicPosture, standGap } from './baquetas.js'
import { musicStep, startMusic } from './eco.js'

// El punto de pie permanece delante del banco, a salvo del respaldo y de
// su volumen de colisión. Sirve también al GPS y a la partida guardada.
const duration=1.23,sole=-.445
function blocked(sim,x,z){
  return sim.city.collision(x,z,.318) || sim.touchCar(x,z) || sim.neighbours.blocks(x,z,.32,sim.walker) ||
    sim.traffic?.hitCar(x,z,1.08) || sim.traffic?.hitPerson(x,z,.238,sim.walker)
}

export function availableBench(sim){
  const p=sim.walker
  if(sim.drive || sim.rider || sim.passenger || sim.ride || sim.room || sim.transfer || sim.training ||
     sim.neighbours.contact || p.onDeck || p.bench || p.airY!=null || p.speed>2.65)return
  let best=2.14,offer
  for(const seat of sim.city.obstacles.cell(p.x,p.z)){
    const {x,z,y,yaw,exercise,cafe,bars}=seat
    const front=exercise||bars
    if((seat.type!=='bench' && !seat.pew && !seat.swingHeight && !front && !cafe) ||
       !Number.isFinite(y) || seat.occupied && sim.traffic?.enabled)continue
    const [u,v]=offset([0,0],p.x-x,p.z-z,-yaw)
    const d=Math.hypot(u,v)
    if(d>=best || Math.abs(p.y-y)>.282)continue
    // Al aparato se entra de frente, a la mesa de lado y al banco de espaldas.
    if(cafe){
      if(u*cafe.side<.46 || Math.abs(v)>.947)continue
    }else{
      const width=front?.972:seat.swing?.width??1.286
      if(Math.abs(u)>width || (front?v:-v)<.414)continue
    }
    const origin=[x,z],gap=bars?standGap:Math.max(.854,seat.radius+.381)
    const stand=cafe?.stand||offset(origin,0,front?gap:-gap,yaw)
    const depth=bars?footing:exercise?0:cafe?cafeTable.sole:sole
    const feet=[-1,1].map(s=>sim.groundY(...offset(origin,s*(bars?.119:exercise?.139:.126),depth,yaw))-y)
    if(feet.some(h=>Math.abs(h)>.084) || Math.abs(sim.groundY(...stand)-y)>.149 ||
       sim.city.net.surface(...stand,.336,true))continue
    // Comprobar el trayecto completo impide cruzar un alcorque o una valla.
    const n=Math.max(1,Math.ceil(distance([p.x,p.z],stand)/.173))
    let safe=true
    for(let i=1;i<=n;i++){
      const a=mix(p.x,stand[0],i/n),b=mix(p.z,stand[1],i/n)
      if(blocked(sim,a,b) || Math.abs(sim.groundY(a,b)-p.y)>.24){safe=false;break}
    }
    if(!safe)continue
    best=d
    const startFeet=[-1,1].map(s=>sim.groundY(...offset(stand,s*.119,s*.037,yaw))-y)
    offer={seat,gap,stand,feet,startFeet}
  }
  return offer
}

export function sitDown(sim,offer){
  if(!offer)return false
  const p=sim.walker,{x,z,yaw}=p
  const approach=.447+distance([x,z],offer.stand)*.648
  p.bench={...offer,approach,x,z,yaw,view:sim.camera.yaw,elapsed:0,t:0,rising:false}
  if(p.motion)p.motion.restTime=p.motion.restWeight=0
  sim.camera.framed=null
  return true
}

export function rise(p){
  if(!p.bench)return
  if(!p.bench.t)p.bench=null
  else p.bench.rising=true
  return true
}

export function benchStep(sim,dt,input){
  if(dt<=0)return
  const p=sim.walker,b=p.bench
  b.elapsed+=dt
  const leave=b.seat.exercise?input.forward<-.17 || Math.abs(input.right)>.56:Math.hypot(input.forward,input.right)>.13
  if(b.elapsed>.325 && leave){
    rise(p)
    if(!p.bench)return
  }
  if(b.elapsed<=b.approach || !b.aligned){
    const t=Math.min(1,b.elapsed/b.approach)
    const u=smooth(0,.84,t)
    const x=mix(b.x,b.stand[0],u),z=mix(b.z,b.stand[1],u)
    if(blocked(sim,x,z)){
      p.bench=null
      p.vx=p.vz=0
      return
    }
    const dx=x-p.x,dz=z-p.z
    p.x=x;p.z=z
    p.vx=dx/dt;p.vz=dz/dt
    const turn=smooth(.138,.989,t)
    const dir=b.yaw+angle(b.seat.yaw-b.yaw)*turn
    if(sim.view===2 && sim.camera.manual<=0)
      sim.camera.yaw=b.view+angle(b.seat.yaw-b.view)*turn
    sim.distanceWalked+=finishStep(p,dt,dx,dz,sim.groundY(x,z),dir,dir,true,false,false,false,sim.walkSound)
    if(t===1){
      b.aligned=true
      p.stance=p.motion=null
      p.speed=p.gait=p.vx=p.vz=0
      p.y=sim.groundY(x,z)
    }else return
    dt=b.elapsed-b.approach
  }
  // La fracción del paso que sobrepasa el último apoyo ya pertenece a
  // la actividad. Al salir, su frenada devuelve el tiempo para levantarse.
  if(!b.rising && b.t<duration && b.t+dt>=duration){
    dt-=duration-b.t
    b.t=duration
    if(b.seat.exercise)b.exercise={time:0,turns:0,speed:1,angle:0,extent:sim.calm?.46:1,brake:0,reps:0}
    if(b.seat.swing)b.swing={time:0,brake:0,angle:0,push:0}
    if(b.seat.cafe)b.cafe={time:0,brake:0}
    if(b.seat.bars)b.music=startMusic(b.seat.bars.tone)
  }
  if(b.exercise)dt=exerciseStep(b,dt,sim.calm,input.forward)
  if(b.swing)dt=swingStep(b,dt,sim.calm)
  if(b.music && !b.rising)musicStep(b.music,dt,sim.event)
  if(b.cafe){
    dt=cafeStep(b,dt)
    if(dt)b.cafe=null
  }
  b.t=clamp(b.t+dt*(b.rising?-1.27:1),0,duration)
  if(b.rising && b.t===0)p.bench=null
}

// El origen de dibujo sigue la pelvis. Durante los pasos hacia atrás
// cada pie tiene su propia fase, después ambos quedan anclados al suelo.
export function benchActor(p,follow=true){
  const b=p.bench
  if(!b?.t)return p
  if(b.seat.exercise)return exerciseActor(p)
  if(b.seat.bars)return musicActor(p)
  if(b.seat.cafe)return cafeActor(p)
  const {seat,t,gap}=b
  const shift=[smooth(0,.275,t),smooth(.28,.564,t)]
  const bend=smooth(.423,1.171,t)
  const move=(shift[0]+shift[1])/2
  const radius=b.swing?seat.swing.length-.114:0
  const angle=follow?b.swing?.angle||0:0
  const v=mix(mix(-gap,sole,move),-.031,smooth(.483,1.146,t))-radius*Math.sin(angle)
  const [x,z]=offset([seat.x,seat.z],0,v,seat.yaw)
  const y=mix(p.y,seat.y,move)+radius*(1-Math.cos(angle))
  const extra=bend*((seat.swingHeight??seatHeight)-seatHeight)
  return {...p,x,y,z,settle:{shift,bend,move,v,base:seat.y-y,extra}}
}

export function sitPosture(body,p,time){
  if(p.bench.seat.exercise)return exercisePosture(body,p)
  if(p.bench.seat.bars)return musicPosture(body,p)
  if(p.bench.seat.cafe)return cafePosture(body,p)
  const {feet,startFeet,gap,elapsed}=p.bench
  const {shift,bend,move,v,base}=p.settle
  const rocking=Math.sin(Math.PI*bend),step=Math.sin(Math.PI*move)
  const sway=-.051*step*Math.sin(move*Math.PI*2)
  body.sway=body.sway*(1-move)+sway
  body.sit=bend
  body.height=mix(.963-.043*step,seatHeight+.114,bend)+p.settle.extra
  for(const [i,f] of body.feet.entries()){
    const s=i?1:-1,k=shift[i]
    f.x=s*mix(.119,.126,k)
    f.z=mix(-gap+s*.037,sole,k)-v
    f.floor=base+mix(startFeet[i],feet[i],k)
    f.clearance=.087*Math.sin(k*Math.PI)
    f.y=f.floor+.087+f.clearance
    f.yaw=s*.097
    f.pitch=f.incline=0
  }
  body.height=placeHips(body.feet,body.height,body.sway,0,p.bench.seat.swing && p.bench.t>1.02)
  if(p.bench.seat.swing)return swingPosture(body,p,rocking)
  const relax=smooth(2.93,4.117,elapsed)*bend
  const reach=relax*smooth(.28,.934,Math.sin(.412*elapsed))
  const hands=[-1,1].map(s=>({
    pos:[s*(.169+(s===1?.147:0)*reach),.127+.034*rocking+.116*reach,-.231-.131*rocking+.107*reach*s],
    pole:[s*.92,-.83,.41],weight:smooth(.115,.657,move),up:[-s*.146,-.236,-1],shape:'loose'
  }))
  return {twist:-.108*reach,lean:-.384*rocking+.021*bend+.016*bend*Math.sin(2.25*time),
    tilt:.036*reach,nod:-.085*rocking+.055*bend,glance:relax*.434*Math.sin(.527*elapsed),hands}
}
