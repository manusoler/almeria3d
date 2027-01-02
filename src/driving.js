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
import { quemar } from './humo.js'

const gravity=9.81

// Manejo de juego, no de simulador. Los neumáticos sujetan de lado más de
// lo que permitiría la goma real, para poder tomar las esquinas del centro
// a velocidad de calle. El margen baja en carretera, donde estorbaría. Al
// derrapar se aplica entero y en la conducción normal, la mitad.
const driftGrip=(grip,v)=>grip*mix(1.62,1.18,smooth(16,38,Math.abs(v)))
const lateralGrip=(grip,v)=>(grip+driftGrip(grip,v))*.5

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
function gearbox(c,s,gas,top,dt,v=Math.abs(c.speed)){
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
  // Si las ruedas motrices patinan, el motor sube hasta el corte.
  const rev=clamp(normalized,clutch,1)
  c.rev=damp(c.rev,mix(rev,Math.max(rev,.97),s.patinaje),s.shift?14:10,dt)
}

// De lado y con el acelerador pisado, las ruedas motrices giran más deprisa
// que el suelo. El cuentavueltas, el sonido y el humo comparten este valor,
// de cero a uno. También cuenta con el freno de mano echado: el embrague
// suelta el motor mientras las ruedas arrastran.
function patinar(s,input,brake,dt){
  const goal=(s.deriva || s.derrape>0) && !brake?Math.max(0,input.forward):0
  s.patinaje=damp(s.patinaje,goal,goal>s.patinaje?7:4.5,dt)
  if(!goal && s.patinaje<.01)s.patinaje=0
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
  const capacity=gravity*lateralGrip(grip,v)
  const use=clamp(force/capacity,-.957,.957)
  const available=capacity*Math.sqrt(1-use*use)
  const load=clamp((r-force*b.y*.319/gravity)/base,.26,.74)
  const front=tyre(frontSlip,75,available*load)*ca
  const rear=tyre(rearSlip,87,available*(1-load))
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
  // El morro entra al mover el volante, sin esperar a que los neumáticos
  // venzan la inercia, y deja de girar en cuanto se endereza.
  const slipping=smooth(.034,.12,Math.abs(rearSlip))
  const rate=damp(corrected,clamp(rolling,-limit,limit),2.7+slipping*5.2,dt)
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

// Derrape asistido. El freno de mano lo empieza y el acelerador lo lleva.
// Con gas las ruedas traseras patinan y la zaga se abre hacia donde pide el
// volante. Al levantar el pie vuelven a agarrar y el coche se cierra poco a
// poco, de modo que dando toques al gas se elige cuánto se cruza. El ángulo
// tiene un tope: no trompea aunque se mantenga pisado.
function drift(sim,c,s,b,model,input,brake,hand,grip,dt){
  const gas=hand?0:input.forward,top=model?.max??45
  const a=-b.front,r=b.rear,base=a+r
  let v=len2(c.speed,s.side)
  // Positivo cuando el morro mira a la derecha de la trayectoria.
  const nose=v>.01?Math.atan2(-s.side,c.speed):0
  const sn=Math.sin(nose),cs=Math.cos(nose)
  const stopping=brake || gas*c.speed<0
  if(hand && Math.abs(input.right)>.2)s.lado=Math.sign(input.right)
  else if(!s.lado)s.lado=Math.sign(nose)
  const into=input.right*s.lado,pisado=stopping || !s.sostiene?0:Math.max(0,input.forward)
  s.patina=damp(s.patina,pisado,pisado>s.patina?8:3.4,dt)
  if(hand)s.angulo=damp(s.angulo,s.sostiene?input.right*mix(1.22,.86,smooth(13,32,v)):0,9,dt)
  else{
    const goal=into>0?s.lado*Math.sqrt(into)*s.patina*mix(.96,.68,smooth(16,34,v)):0
    const opening=goal*s.lado>s.angulo*s.lado
    s.angulo=damp(s.angulo,goal,opening?4.2:stopping || !s.sostiene?4:into<0?2.1-1.9*into:2.1,dt)
  }

  const capacity=gravity*driftGrip(grip,v)
  const front=capacity*r/base,back=capacity*a/base
  const reaction=Math.max(1.65,v)
  // El seno vale igual hacia delante que marcha atrás.
  const frontSide=tyre(Math.asin(Math.sin(c.steer+nose))-a*s.yawRate/reaction,94,front*(stopping?.7:1))
  const rearSide=tyre(Math.asin(sn)+r*s.yawRate/reaction,38,back)*(hand?.72:1)
  const thrust=stopping?0:gas>0?gas*(model?.accel??7.93)*(1-.36*v/top):gas*4.21
  const push=clamp(thrust,-back,back)-gravity*Math.sin(c.pitch)
  const side=(frontSide+rearSide)*smooth(0,4,v)
  const slope=-gravity*Math.sin(c.roll)
  // De lado se pierde velocidad, pero sólo parte de la que rasparía la
  // goma. Con gas a fondo un deportivo mantiene la marcha.
  const drag=(stopping?.96*grip*gravity:hand?.37*grip*gravity:.235)+.018*v+.00217*v*v
  const along=push*cs-slope*sn-.36*Math.abs(side*sn)
  const across=push*sn+(side+slope)*Math.max(.7,Math.abs(cs))
  const bend=clamp(across/Math.max(3,v),-1.9,1.9)
  v=Math.max(0,v+along*dt-Math.min(v,drag*dt))

  // Marcha atrás, el volante lanza el morro hasta mirar hacia delante.
  const backwards=Math.abs(nose)>1.9
  let turn
  if(backwards && !hand)turn=bend+4*angle(Math.PI-Math.abs(nose))*Math.sign(nose)
  else if(backwards)turn=Math.abs(input.right)>.2?-Math.sign(input.right)*2.7:bend
  else turn=bend+(hand?3.9:4.6)*(s.angulo-nose)
  s.yawRate=damp(s.yawRate,clamp(turn,-2.8,2.8)*smooth(0,2.6,v),hand?9.5:12,dt)
  if((hand || stopping) && v<.45)v=s.yawRate=0

  const heading=c.yaw-nose+bend*dt*.5,swing=s.yawRate*dt
  const after=angle(nose+swing-bend*dt)
  c.speed=v*cs;s.side=-v*sn
  const hit=move(sim,c,s,b,Math.sin(heading)*v*dt,-Math.cos(heading)*v*dt,swing,v*Math.cos((nose+after)*.5)*dt,dt)
  if(!hit){
    c.speed=v*Math.cos(after)
    s.side=-v*Math.sin(after)
  }
  c.slide=damp(c.slide,v*(hand?.45+.55*Math.abs(sn):Math.abs(sn)),11,dt)
  // Al cruzar la trayectoria los neumáticos ya ruedan rectos. Terminar ahí
  // evita que un contravolante largo lance el coche hacia el otro lado. Si
  // el freno de mano acaba de pedir el lado contrario, falta por llegar.
  const straight=s.angulo*s.lado<.09 && after*s.lado<.07
  // Un golpe que lo endereza también corta el derrape.
  if(v<.8 || hit && !s.side || !hand && (straight || Math.abs(after)>2.9))s.deriva=false
  return side
}

export function driveCar(sim,dt,input){
  const c=sim.car,b=roadBody(c),model=personal(c)
  const s=c.chassis?.body===b?c.chassis:fitChassis(c,sim.city)
  const old=c.speed,speed=Math.abs(old),gas=input.forward
  // Espacio y su botón son el freno de mano, igual que en la bici y el
  // patinete. Se acciona al pulsar con el coche en marcha. Casi parado,
  // en la fila de taxis o en el túnel de lavado frena como el pedal.
  if(!input.hand || c.work?.lane || sim.city.tunnel?.distance)s.mano=false
  else if(!s.tirado && speed>2.2)s.mano=true
  s.tirado=!!input.hand
  const hand=s.mano
  const brake=sim.exitRequested || (input.hand?!hand:!!input.brake)
  // El contacto puede invertir brevemente la velocidad. La petición
  // de marcha atrás dura hasta que el jugador suelte el control.
  c.backing=!brake && gas<-.16
  const grip=surface(sim.city,c,b)
  // Casi parado, el freno de mano sólo sujeta el coche. En marcha
  // bloquea las ruedas traseras sin encender las luces de freno.
  const next=traction(c,s,model,hand?0:gas,brake || hand,grip,dt)
  if(hand && !brake)c.brake=false
  if(hand && !(s.derrape>0) && speed>2.2 && !s.deriva){
    s.deriva=true
    // Marcha atrás el morro da la vuelta entera y sale derecho.
    s.sostiene=old>0
    s.lado=s.angulo=s.patina=0
  }
  // Tras un golpe, quien pide volante o gas recupera el control en cuanto
  // pasa la sacudida, en lugar de esperar a que el coche se pare.
  if(s.derrape>0 && s.derrape<.72 && c.speed>2.2 && (input.right || gas>0)){
    s.derrape=s.lado=s.patina=0
    s.angulo=Math.atan2(-s.side,c.speed)
    s.deriva=true
    s.sostiene=false
  }
  c.speed=parkingSpeed(sim.city.land.carPark,c,beltLimit(sim.city.tunnel,next,dt),dt)
  // Al derrapar, el tope del volante es el giro que admiten los neumáticos
  // a esa velocidad más su deriva, y las ruedas miran solas hacia donde va
  // el coche. En la conducción normal el tope queda a medio camino de una
  // curva más suave con la velocidad, y el volante se mueve más despacio.
  const sliding=s.deriva,turning=Math.abs(input.right)>.08
  const reach=(b.rear-b.front)*gravity*driftGrip(grip,speed)/Math.max(1,speed*speed)
  const open=Math.min(.604,Math.atan(reach)+.085)
  const maxAngle=sliding?open:(open+.604/(1+speed*.034+.0053*speed*speed))*.5
  const counter=sliding && old>0?.8*Math.atan2(s.side,old):0
  const pace=sliding?(turning?13:15):turning?10.6:13.6,most=(sliding?5.2:4.5)*dt
  const steer=damp(c.steer,clamp(input.right*maxAngle+counter,-.604,.604),pace,dt)
  c.steer+=clamp(steer-c.steer,-most,most)
  if(c.signal){
    if(c.signal*c.steer>.093 && speed>.54)c.turned=true
    if(c.turned && c.signal*c.steer<.028)c.signal=0
  }
  patinar(s,input,brake,dt)
  if(s.derrape>0){
    c.speed=old
    s.deriva=false
    skid(sim,c,s,b,grip,brake || hand,dt)
    marcar(sim,c,s,b)
    quemar(sim,c,s,b,grip,dt)
    gearbox(c,s,gas,model?.max??45,dt)
    fitChassis(c,sim.city,dt,(c.speed-old)/dt,s.side*3)
    if(sim.exitRequested && Math.abs(c.speed)<.15)sim.exitVehicle()
    return
  }
  if(s.deriva){
    c.speed=old
    const locked=hand && c.wheels?.slice(2)
    const lateral=drift(sim,c,s,b,model,input,brake,hand,grip,dt)
    if(locked && c.wheels)c.wheels.set(locked,2)
    marcar(sim,c,s,b)
    quemar(sim,c,s,b,grip,dt)
    // De lado, las ruedas motrices giran al ritmo de toda la velocidad.
    gearbox(c,s,hand?0:gas,model?.max??45,dt,len2(c.speed,s.side))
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
