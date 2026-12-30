import { coupe,personal,roadBody } from './body-spec.js'
import { chassis,contact,ejeTendido,movement,probe,slideContact } from './contactos.js'
import { fitChassis,rollWheels } from './chassis.js'
import { angle,clamp,damp,len2,mix,smooth } from './math.js'
import { SURFACE } from './terrain.js'
import { parkingSpeed } from './mall-plan.js'
import { beltLimit } from './tunnel.js'
import { leaveRank } from './taxista.js'
import { marcar } from './huellas.js'
import { atropellar,chocar,frenarDerrape,paredCercana,umbralAtropello } from './golpes.js'

const gravity=9.81

function carMotion(sim,c,b,dt){
  const r=b===coupe?.893:b.w-.016
  const reach=b===coupe?1.395:b.n+.044-r
  return movement(sim,c,q=>chassis(q,b),2.52,(x,z,yaw)=>{
    const sn=Math.sin(yaw)*reach,cs=Math.cos(yaw)*reach
    return probe(sim,x+sn,z-cs,r) || probe(sim,x,z,r) || probe(sim,x-sn,z+cs,r)
  },dt)
}

export function carCollision(city,x,z,yaw,traffic,body){
  return carMotion({city,traffic},{x,z,yaw},body||coupe,0)(x,z,yaw)
}

// Six overlapping ranges. Engine speed depends on wheel speed in the
// selected gear, including when coasting. Hysteresis prevents hunting.
const ratios=[.29,.471,.646,.818,.985,1.165]
function gearbox(c,s,gas,top,dt){
  const v=Math.abs(c.speed)
  s.shift=Math.max(0,s.shift-dt)
  if(c.speed<-.04)c.gear=-1
  else if(c.gear<1 || v<.4)c.gear=1
  if(!s.shift && c.gear>0){
    const was=c.gear
    const shiftAt=top*(.61+.28*Math.max(0,gas))
    if(was<6 && v>shiftAt*ratios[was-1])c.gear++
    else if(was>1 && v<shiftAt*ratios[was-2]*.74)c.gear--
    if(was!==c.gear)s.shift=.18
  }
  const normalized=v/(c.gear<0?14:top*ratios[c.gear-1])
  const clutch=.126+Math.abs(gas)*.127*(1-smooth(0,4,v))
  c.rev=damp(c.rev,clamp(normalized,clutch,1),s.shift?14:10,dt)
}

function surface(city,c,b){
  const road=city.net.surface(c.x,c.z,.55,true)
  const type=city.land.type(c.x,c.z)
  if(road && road.e?.road.hw!=='track' || type===SURFACE.parking || type===SURFACE.plaza)
    return b.tall?.946:b.classic?.902:1.032
  if(type===SURFACE.sand)return .398
  if(type===SURFACE.park || type===SURFACE.fields || type===SURFACE.pitch)return .528
  return .716
}

function traction(c,s,model,gas,brake,grip,dt){
  const v=c.speed,speed=Math.abs(v),top=model?.max??45
  const stopping=brake || gas*v<0
  c.brake=!!stopping
  const loose=clamp((.88-grip)*2.12,0,1)
  const drag=speed*(.018+.213*loose+.00217*speed)+.235+.87*loose
  const shift=1-.39*Math.sin(Math.PI*s.shift/.18)
  const thrust=gas<0?4.21:(model?.accel??7.93)*(1-.36*speed/top)
  const demand=stopping?-Math.sign(v)*(brake?10.4:10.1*Math.abs(gas)):gas*thrust*shift
  const force=clamp(demand,-grip*gravity,grip*gravity)
  const grade=gravity*Math.sin(c.pitch)
  const coast=!gas && !stopping?.683:0
  const resistance=(drag+coast)*Math.sign(v)
  const next=v+dt*(force-grade-resistance)
  // Hold a stationary vehicle on a slope and finish a stop before
  // selecting reverse. External drag must never start a rollback.
  if((stopping || !gas) && (v*next<=0 || Math.abs(next)<.013) || !v && gas*next<0)return 0
  return clamp(next,-10.51,top)
}

// Lateral tyre force per unit mass. The remaining friction circle shrinks
// under power and braking. Keep the low-slip region proportional to slip.
function tyre(slip,stiffness,limit){
  const demand=stiffness*slip
  return demand/Math.sqrt(1+(demand/limit)**2)
}

function cornering(c,s,b,v,force,grip,dt){
  const speed=Math.abs(v),a=-b.front,r=b.rear,base=a+r
  const sa=Math.sin(c.steer),ca=Math.cos(c.steer)
  const lock=smooth(1.65,5.75,speed)
  const curvature=Math.tan(c.steer)/base
  const rolling=v*curvature
  const previous=s.side,omega=s.yawRate
  // At manoeuvring speed the rear axle rolls without lateral slip.
  // Above walking pace integrate lateral and yaw momentum separately.
  const forward=v*ca+(previous+a*omega)*sa
  const frontSlip=Math.atan2(v*sa-(previous+a*omega)*ca,Math.max(1.65,Math.abs(forward)))
  const rearSlip=Math.atan2(r*omega-previous,Math.max(1.65,speed))
  const capacity=gravity*grip
  const use=clamp(force/capacity,-.975,.975)
  const available=capacity*Math.sqrt(1-use*use)
  const load=clamp((r-force*b.y*.319/gravity)/base,.26,.74)
  const front=tyre(frontSlip,56,available*load)*ca
  const rear=tyre(rearSlip,65,available*(1-load))
  const yawAccel=(a*front-r*rear)/(.235*base*base)
  const lateral=front+rear-gravity*Math.sin(c.roll)
  const turnLimit=capacity/Math.max(1.65,speed)
  const target=clamp(rolling,-turnLimit,turnLimit)
  // Stability control: at saturation a lightly loaded rear axle can no
  // longer arrest yaw on its own. Reduce the excess over the cornering
  // budget progressively, keeping headroom to straighten the vehicle.
  const limit=available*.92/Math.max(1.65,speed)
  const predicted=omega+yawAccel*dt
  const excess=predicted-clamp(predicted,-limit,limit)
  const corrected=predicted-excess*(1-Math.exp(-16*dt))
  const drift=smooth(.034,.12,Math.abs(rearSlip))
  const rate=damp(corrected,clamp(rolling,-limit,limit),drift*6.8,dt)
  const side=previous+(lateral-v*(rate+omega)*.5)*dt
  // Rolling backwards is inherently unstable in a forward-facing
  // bicycle model. Blend to a rear-axle turn at the reverse speed cap.
  const amount=v<0?0:lock
  s.yawRate=mix(target,rate,amount)
  s.side=mix(target*r,side,amount)
  // The rotating body frame transfers speed between its two axes.
  // Include tyre scrub so a skid cannot generate kinetic energy.
  if(amount)c.speed=Math.max(0,c.speed+(previous*omega-front*Math.tan(c.steer))*amount*dt)
  const slip=Math.max(Math.abs(Math.sin(frontSlip)*forward),Math.abs(rearSlip*v))
  c.slide=damp(c.slide,slip*amount,11,dt)
  return mix(target*v,lateral,amount)
}

// En una esquina redondeada la normal gira deprisa. Si se toma al final
// del paso, un coche más rápido puede parecer que sólo roza a la persona.
// Acotar el primer contacto de esas dos huellas, sin sondear otra vez toda
// la calle. El resto del paso se resuelve con los obstáculos originales.
function alcanzar(sim,c,b,hit,dx,dz,giro,vx,vz,w){
  const {actor,obstacle}=hit
  if(!actor || actor.golpe?.rumbo!=null || !w && vx*vx+vz*vz<umbralAtropello**2)return
  if(!obstacle || obstacle.n || obstacle.w)
    return atropellar(sim,c,hit,vx,vz,b,w)
  let lo=0,hi=1,normal=hit
  const p={x:c.x,z:c.z,yaw:c.yaw}
  for(let i=0;i<9;i++){
    const t=(lo+hi)*.5
    p.x=c.x+t*dx;p.z=c.z+t*dz;p.yaw=c.yaw+t*giro
    const q=contact(chassis(p,b),obstacle)
    if(q){hi=t;normal=q}
    else lo=t
  }
  p.x=c.x+hi*dx;p.z=c.z+hi*dz
  return atropellar(sim,p,{actor,obstacle,nx:normal.nx,nz:normal.nz},vx,vz,b,w)
}

function move(sim,c,s,b,dx,dz,turn,ds,dt){
  const blocked=carMotion(sim,c,b,dt)
  if(!dx && !dz && !turn)return
  const collision=(x,z,a)=>blocked(c.x+x,c.z+z,c.yaw+a)
  const hit=collision(dx,dz,turn)
  const old=c.speed,heading=c.yaw
  if(hit){
    // Un roce a paso de persona también cuenta, aunque no suene el golpe.
    sim.roces=(sim.roces||0)+1
    const straight=turn && !c.work?.lane?collision(dx,dz,0):hit
    const kind=straight?.hit==='pedestrian'?'pedestrian':hit.hit
    if((kind==='edge' || kind==='water') && sim.time-sim.lastNotice>3){
      sim.lastNotice=sim.time
      sim.announce(kind==='edge'?'Límite del mapa':'Orilla del Mediterráneo')
    }
    let speed=Math.abs(old),crash
    const sn=Math.sin(heading),cs=Math.cos(heading)
    // También puede alcanzar a alguien el barrido de una esquina al
    // girar, aunque haya espacio para seguir en línea recta.
    const persona=hit.hit==='pedestrian' && (!straight || straight.hit==='pedestrian')?hit:
      straight?.hit==='pedestrian'?straight:null
    const kept=persona && alcanzar(sim,c,b,persona,dx,dz,persona===hit?turn:0,
      sn*old+cs*s.side,cs*-old+sn*s.side,s.yawRate)
    if(kept){
      // El cuerpo cede y el coche apenas pierde velocidad. Esperar un
      // subpaso para que se aparte antes de seguir avanzando.
      dx=dz=turn=ds=0
      c.speed*=kept
      s.side*=kept
      sim.event('bump',speed*.35)
      sim.impact=Math.max(sim.impact,.16)
      s.pitch.velocity-=Math.sign(old)*Math.min(.16,speed*.012)
      speed=0
    }else if(!straight){
      // The nose or tail brushed the verge. Allow the car to straighten.
      turn=0
      c.speed*=Math.exp(-2.915*dt)
      s.yawRate=0
      speed=0
    }else{
      // Stop at the last clear position. The 120 Hz substeps already
      // bound travel to less than the radius of a collision probe.
      let lo=0,hi=1
      if(speed>.4)for(let i=0;i<7;i++){
        const f=(hi+lo)*.5
        if(collision(dx*f,dz*f,turn*f))hi=f
        else lo=f
      }
      let normal=straight
      if(straight.hit==='wall'){
        const wall=paredCercana(sim.city,straight.x,straight.z,straight.r)
        if(wall){
          const {nx,nz}=wall,into=nx*dx+nz*dz
          if(into<0)normal={nx,nz,delta:-(1-lo)*into}
        }
      }
      // Al rozar una pared el peatón puede desviarse. Frenar para
      // dejarlo salir sin seguirlo de lado con el paragolpes.
      const g=persona?.actor?.golpe
      const step=normal.nx!=null && !c.work?.lane && speed>0 &&
        !g?.reservaBrazos && slideContact(normal,dx,dz,.67)
      if(step && !collision(step.x,step.z,0)){
        turn=0
        dx=step.x;dz=step.z
        c.speed*=Math.exp(-dt*(.26+step.loss*step.loss*8))
        ds=dx*Math.sin(heading)-dz*Math.cos(heading)
        speed*=step.loss
        chocar(sim,c,s,b,straight,normal,true)
        s.side=s.yawRate=0
      }else{
        dx*=lo;dz*=lo;ds*=lo;turn*=lo
        crash=!c.work?.lane && kind!=='pedestrian' && chocar(sim,c,s,b,straight,normal)
        if(crash)speed=crash
        else{
          if(g?.rumbo!=null && !c.work?.lane){
            // Si el cuerpo aún se aparta, frenar sólo hasta su velocidad
            // de separación. Reservar sitio para el resto de la caída.
            const {nx,nz}=persona
            const salida=-(g.vx*nx+g.vz*nz)-ejeTendido*g.ritmo*Math.sin(2*g.ang)
            const avance=Math.sign(old)*(cs*nz-sn*nx)
            c.speed=avance>0?Math.sign(old)*clamp(salida/avance,0,speed):0
          }else c.speed=c.work?.lane || kind==='pedestrian' || speed<1.6?0:-Math.sign(old)*Math.min(1.62,speed*.095)
          s.side=s.yawRate=0
        }
        c.brake=true
      }
    }
    if(speed>2.9 && sim.impact<.1 && kind!=='pedestrian'){
      sim.event('bump',speed)
      sim.impact=clamp(speed/32,.18,.8)
      s.pitch.velocity-=Math.sign(old)*Math.min(.44,speed*.032)
    }
  }
  const mid=heading+turn*.5
  c.x+=dx;c.z+=dz;c.yaw+=turn
  c.travel=c.yaw+Math.atan2(s.side*Math.sign(c.speed),Math.abs(c.speed))
  const right=dx*Math.cos(mid)+dz*Math.sin(mid)
  rollWheels(c,s.body,ds,right,turn)
  c.odometer+=ds
  c.spin=c.odometer/s.body.r
  sim.distanceDriven+=len2(dx,dz)
  return hit
}

// Tras un golpe descentrado las ruedas patinan. El coche conserva su
// velocidad en la calle mientras gira, hasta que los neumáticos agarran.
function skid(sim,c,s,b,grip,brake,dt){
  const q={f:c.speed,l:s.side,w:s.yawRate}
  frenarDerrape(q,dt,(brake?8.6:2.4)*grip,8.4*grip)
  c.speed=q.f;s.side=q.l;s.yawRate=q.w
  const turn=q.w*dt,mid=c.yaw+turn*.5,sn=Math.sin(mid),cs=Math.cos(mid)
  const hit=move(sim,c,s,b,(sn*q.f+cs*q.l)*dt,(sn*q.l-cs*q.f)*dt,turn,q.f*dt,dt)
  if(!hit){
    const u=Math.cos(turn),v=Math.sin(turn)
    c.speed=q.f*u+q.l*v
    s.side=q.l*u-q.f*v
  }
  c.slide=damp(c.slide,Math.abs(q.l),11,dt)
  s.derrape=Math.abs(s.side)<.4 && Math.abs(s.yawRate)<.3?0:Math.max(0,s.derrape-dt)
}

// Con el freno de mano las ruedas traseras se bloquean: su roce se opone
// a todo el deslizamiento y ya no sujeta la zaga. Las delanteras siguen
// dirigiendo. Se integra en la calle, porque el coche puede cruzarse del
// todo, y se vuelve al modelo normal cuando la trasera deja de patinar.
function drift(sim,c,s,b,model,gas,brake,hand,grip,dt){
  const a=-b.front,r=b.rear,base=a+r,top=model?.max??45
  let f=c.speed,l=s.side,w=s.yawRate
  const capacity=grip*gravity,front=capacity*r/base,back=capacity*a/base
  const lr=l-r*w,lf=l+a*w
  let fx,rear
  if(hand || brake){
    const k=back*.84/Math.max(.7,len2(f,lr))
    fx=-k*f;rear=-k*lr
  }else{
    const thrust=gas>0?gas*(model?.accel??7.93)*Math.max(0,1-.36*Math.abs(f)/top):gas*4.21
    fx=clamp(thrust,-back*.9,back*.9)
    rear=-tyre(Math.atan2(lr,Math.max(1.65,Math.abs(f))),65,back*Math.sqrt(1-(fx/back)**2))
  }
  const sa=Math.sin(c.steer),ca=Math.cos(c.steer)
  const along=f*ca+lf*sa,lat=lf*ca-f*sa
  const turnIn=-tyre(Math.atan2(lat,Math.max(1.65,Math.abs(along))),56,front*(brake?.74:1))
  const stop=brake?-front*.62*clamp(along,-1,1):0
  fx+=stop*ca-turnIn*sa-Math.sign(f)*Math.min(Math.abs(f),.235+.018*Math.abs(f)+.00217*f*f)-gravity*Math.sin(c.pitch)
  const nose=turnIn*ca+stop*sa
  f+=fx*dt
  l+=(nose+rear-gravity*Math.sin(c.roll))*dt
  w=clamp(w+(a*nose-r*rear)/(.235*base*base)*dt,-3.1,3.1)*Math.exp(-.45*dt)
  if((hand || brake) && len2(f,l)<.45)f=l=w=0
  c.speed=f;s.side=l;s.yawRate=w
  const turn=w*dt,mid=c.yaw+turn*.5,sn=Math.sin(mid),cs=Math.cos(mid)
  const hit=move(sim,c,s,b,(sn*f+cs*l)*dt,(sn*l-cs*f)*dt,turn,f*dt,dt)
  if(!hit){
    const u=Math.cos(turn),v=Math.sin(turn)
    c.speed=f*u+l*v
    s.side=l*u-f*v
  }
  c.slide=damp(c.slide,hand?len2(f,lr)*.8:Math.max(Math.abs(lr),Math.abs(lat)*.6),11,dt)
  if(len2(f,l)<.8 || !hand && Math.abs(lr)<.5 && Math.abs(l)<1 && Math.abs(w)<1.2)s.deriva=false
  return nose+rear
}

export function driveCar(sim,dt,input){
  const c=sim.car,b=roadBody(c),model=personal(c)
  const s=c.chassis?.body===b?c.chassis:fitChassis(c,sim.city)
  const old=c.speed,speed=Math.abs(old),gas=input.forward
  const brake=input.brake || sim.exitRequested
  // Se acciona al pulsar con el coche en marcha. Quien arranca con la
  // tecla de correr ya pulsada no se queda frenado sin saber por qué.
  if(!input.run || c.work?.lane || sim.city.tunnel?.distance)s.mano=false
  else if(!s.tirado && speed>2.2)s.mano=true
  s.tirado=!!input.run
  const hand=s.mano
  // El contacto puede invertir brevemente la velocidad. La petición
  // de marcha atrás dura hasta que el jugador suelte el control.
  c.backing=!brake && gas<-.16
  const grip=surface(sim.city,c,b)
  // Casi parado, el freno de mano sólo sujeta el coche. En marcha
  // bloquea las ruedas traseras sin encender las luces de freno.
  const next=traction(c,s,model,hand?0:gas,brake || hand,grip,dt)
  if(hand && !brake)c.brake=false
  if(hand && !(s.derrape>0) && speed>2.2)s.deriva=true
  c.speed=parkingSpeed(sim.city.land.carPark,c,beltLimit(sim.city.tunnel,next,dt),dt)
  // Al derrapar hace falta más volante para contravolantear.
  const maxAngle=.604/(s.deriva?1+speed*.022:1+speed*.034+.0053*speed*speed)
  const steer=damp(c.steer,input.right*maxAngle,Math.abs(input.right)>.08?8.3:12.3,dt)
  c.steer+=clamp(steer-c.steer,-3.76*dt,3.76*dt)
  if(c.signal){
    if(c.signal*c.steer>.093 && speed>.54)c.turned=true
    if(c.turned && c.signal*c.steer<.028)c.signal=0
  }
  if(s.derrape>0){
    c.speed=old
    s.deriva=false
    skid(sim,c,s,b,grip,brake || hand,dt)
    marcar(sim,c,s,b)
    gearbox(c,s,gas,model?.max??45,dt)
    fitChassis(c,sim.city,dt,(c.speed-old)/dt,s.side*3)
    if(sim.exitRequested && Math.abs(c.speed)<.15)sim.exitVehicle()
    return
  }
  if(s.deriva){
    c.speed=old
    const locked=hand && c.wheels?.slice(2)
    const lateral=drift(sim,c,s,b,model,gas,brake,hand,grip,dt)
    if(locked && c.wheels)c.wheels.set(locked,2)
    marcar(sim,c,s,b)
    gearbox(c,s,hand?0:gas,model?.max??45,dt)
    fitChassis(c,sim.city,dt,(c.speed-old)/dt,lateral)
    if(sim.exitRequested && Math.abs(c.speed)<.15)sim.exitVehicle()
    return
  }
  sim.huellas?.soltar()
  const v=(old+c.speed)*.5,force=(c.speed-old)/dt+gravity*Math.sin(c.pitch)
  let lateral=cornering(c,s,b,v,force,grip,dt)
  const merge=c.work?.lane && leaveRank(c,dt,input)
  if(merge){
    const [dx,dz,yaw]=merge,turn=angle(yaw-c.yaw)
    s.yawRate=turn/dt
    s.side=0
    lateral=c.speed*s.yawRate
    move(sim,c,s,b,dx,dz,turn,c.speed*dt,dt)
  }else{
    const turn=s.yawRate*dt,mid=c.yaw+turn*.5
    const sn=Math.sin(mid),cs=Math.cos(mid)
    const ds=v*dt
    move(sim,c,s,b,sn*ds+cs*s.side*dt,-cs*ds+sn*s.side*dt,turn,ds,dt)
  }
  gearbox(c,s,gas,model?.max??45,dt)
  fitChassis(c,sim.city,dt,(c.speed-old)/dt,lateral)
  if(sim.exitRequested && Math.abs(c.speed)<.15)sim.exitVehicle()
}
