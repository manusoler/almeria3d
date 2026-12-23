import { angle, clamp, smooth } from './math.js'
import { boundsIn, closing, contact, person, twoWheels, vehicleParts } from './contactos.js'
import { cadence } from './marcha.js'

// Los juegos de pista tienen una trayectoria y un reloj propios. El
// deportista puede apartarse de su marca si alguien ocupa la calle,
// sin empujar al jugador ni trasladar el aro o la línea de meta.
function nearby(sim,a){
  const {player,car,rider,parkedBike,parkedRide}=sim,parts=[]
  const close=(p,d=6)=>p && Math.abs(a.x-p.x)<d && Math.abs(a.z-p.z)<d
  if(player!==car && close(player))parts.push(rider?twoWheels(player,rider.cycle):person(player,.318))
  if(close(car,car.bus?18:8))parts.push(...vehicleParts(car,true))
  if(close(parkedBike))parts.push(twoWheels(parkedBike,true))
  if(close(parkedRide))parts.push(twoWheels(parkedRide,false))
  return parts
}

// Empezar el desvío antes de tocar al jugador. La orientación del
// torso de un defensor no coincide siempre con su sentido de avance.
function target(a,last,r,obstacles,direction,team){
  const yaw=direction+(a.motion.direction||0),u=Math.cos(yaw),v=Math.sin(yaw)
  const previous=last.dx*u+last.dz*v
  let shift=0
  for(const p of obstacles){
    // En el dos contra dos no cabe apartar a todos el ancho de una
    // carrocería. Rodear su contorno con los pasos tangentes de abajo.
    if(team && p.w)continue
    const b=boundsIn({x:a.x,z:a.z,u,v},p)
    const width=b.w+r+.13,reach=b.n+r
    if(Math.abs(b.x)>width || b.z< -reach-2.7 || b.z>reach+2.7)continue
    const side=previous-b.x<-.072?-1:1
    const lead=Math.min(2.7,1.08+.54*a.speed)
    const amount=clamp(b.x+side*width,-width,width)*(1-smooth(reach,reach+lead,Math.abs(b.z)))
    if(Math.abs(amount)>Math.abs(shift))shift=amount
  }
  return {x:a.x+u*shift,z:a.z+v*shift}
}

// Comprobar la posición real del fotograma anterior. Si el personaje
// cambia de rumbo mientras lo esquivan, probar las dos tangentes y
// limitar también la velocidad de vuelta al recorrido.
export function stepAthlete(sim,a,team){
  const last=a.trackStep
  const phase=a.phase
  const q=a.trackStep={time:sim.time,x:a.x,z:a.z,dx:0,dz:0,yaw:a.yaw,phase}
  if(!last || sim.room || sim.training)return
  const dt=sim.time-last.time
  if(!dt && last.x===a.x && last.z===a.z){
    a.trackStep=last
    a.x+=last.dx;a.z+=last.dz;a.yaw=last.yaw;a.phase=last.phase
    if(last.gait!=null){
      a.gait=last.gait
      a.motion.speed=last.speed
      if(last.direction!=null)a.motion.direction=last.direction
    }
    return
  }
  if(dt<=0 || dt>.14)return
  const running=a.motion.direction==null,direction=a.yaw
  // Recuperar poco a poco la fase de la zancada al volver al carril.
  if(Math.abs(last.extra)>.001 && a.gait){
    q.extra=last.extra*Math.exp(-2.16*dt)
    a.phase=q.phase=phase+q.extra
  }
  if(running && last.steering){
    q.yaw=last.yaw+clamp(angle(a.yaw-last.yaw),-4.8*dt,4.8*dt)
    q.steering=Math.abs(angle(q.yaw-a.yaw))>1e-5
    a.yaw=q.yaw
  }
  const travel=Math.hypot(a.x-last.x,a.z-last.z)
  if(!travel && !last.dx && !last.dz)return
  const list=nearby(sim,a)
  if(!list.length && !last.dx && !last.dz)return
  const r=.285*a.size
  const x=last.x+last.dx,z=last.z+last.dz,origin=person({x,z},r)
  // El salto ya ha empezado. Mantener el apoyo previsto hasta caer.
  const goal=a.jump>0?{x,z}:target(a,last,r,list,direction,team)
  if(team)for(const other of team){
    const t=other.trackStep
    if(other!==a && t)list.push(person({x:t.x+t.dx,z:t.z+t.dz},.286*other.size))
  }
  const dist=Math.hypot(goal.x-x,goal.z-z)
  const step=Math.min(dist,travel+1.32*dt)
  const test=(x,z)=>{
    const next=person({x,z},r)
    for(const b of list){
      const hit=closing(origin,next,b,.022)
      if(hit)return contact(origin,b,step+.023)||hit
    }
    if(sim.city.collision(x,z,r))return {}
  }
  const f=step/(dist||1)
  let u=x+(goal.x-x)*f,v=z+(goal.z-z)*f
  const hit=test(u,v)
  if(hit){
    u=x;v=z
    if(hit.nx!=null){
      const {nx,nz}=hit
      const side=(goal.z-z)*nx-(goal.x-x)*nz<0?-1:1
      for(const k of [side,side*.93,side*.68,side*.31,0,-side*.51,-side]){
        const out=Math.sqrt(1-k*k)
        const dx=out*nx-k*nz,dz=out*nz+k*nx
        const tx=x+dx*step,tz=z+dz*step
        if(!test(tx,tz)){u=tx;v=tz;break}
      }
    }
  }
  q.dx=u-a.x;q.dz=v-a.z
  a.x=u;a.z=v
  if(!q.dx && !q.dz && !last.dx && !last.dz)return
  const heading=Math.atan2(u-x,z-v)
  const speed=Math.hypot(u-x,v-z)/dt
  a.motion.speed=q.speed=speed/a.size
  if(!running){
    a.motion.direction=q.direction=angle(heading-a.yaw)
  }else if(speed>.04){
    a.yaw=q.yaw=last.yaw+clamp(angle(heading-last.yaw),-4.8*dt,4.8*dt)
    q.steering=true
  }
  q.extra=angle(last.phase+q.speed*dt*cadence(q.speed)-phase)
  a.phase=q.phase=phase+q.extra
  a.gait=q.gait=smooth(.04,1.14,speed/a.size)
}
