import { design, pivot, trailer } from './bus-types.js'
import { trailerPose } from './surbus.js'
import { riderGap } from './bus-traffic.js'
import { clamp,len2,nearest,turn } from './math.js'
import { boundsIn,chassis,contact,entersPlayer,person,strollerParts,twoWheels } from './contactos.js'

// Al iniciar la marcha atrás, dejar salir también a quienes esperan
// justo detrás del paragolpes. Elegir un lado donde quepan ambas ruedas
// o el carrito entero antes de dar el primer paso hacia él.
export function clearReverse(traffic,a,kind,dt,player,car,rider){
  const driving=player===car && !car.bus
  const v=driving?car:rider
  if(!v?.backing || v.speed>.08 || !traffic || traffic.onboard || !dt ||
    Math.abs(player.x-a.x)>5.6 || Math.abs(player.z-a.z)>5.6)return
  const b=driving?chassis(car):twoWheels(player,rider.cycle)
  const bike=kind==='rider'
  const parts=bike?[twoWheels(a,a.cycle)]:kind==='walker'?[person(a)]:strollerParts(a)
  let left=Infinity,right=-Infinity,front=Infinity,back=-Infinity
  for(const p of parts){
    const {x,z,w,n}=boundsIn(b,p)
    left=Math.min(left,x-w);right=Math.max(right,x+w)
    front=Math.min(front,z-n);back=Math.max(back,z+n)
  }
  const rear=b.n+b.r,width=b.w+b.r+.138
  if(back<rear-.22 || front>rear+.89 || left>width || right< -width)return
  const {city}=traffic
  const kerb=!city.net.surface(a.x,a.z,.09,true)
  const blocked=(x,z,r)=>city.collision(x,z,r) || traffic.neighbours?.blocks(x,z,r) ||
    kerb && city.net.surface(x,z,.09,true)
  const side=left+right<0?-1:1
  for(const sign of [side,-side]){
    const d=sign>0?width-left:width+right
    if(d<1e-5)return {x:a.x,z:a.z}
    // Si la acera se corta junto a la esquina redondeada, empezar en
    // diagonal para rodear el saliente antes de pasar al otro lado.
    const away=sign!==side && front<rear+.054?.54:0
    const dx=sign*b.u-away*b.v,dz=sign*b.v+away*b.u
    const to={x:a.x+dx*d,z:a.z+dz*d,yaw:a.yaw}
    if(entersPlayer(traffic,a,to,kind,player,car,rider))continue
    const free=p=>{
      const r=p.w+p.r,n=Math.ceil(d*Math.hypot(dx,dz)/.22)
      for(let i=1;i<=n;i++){
        const x=p.x+dx*d*i/n,z=p.z+dz*d*i/n
        if(blocked(x,z,r) || p.n && (blocked(x-p.v*p.n,z+p.u*p.n,r) ||
          blocked(x+p.v*p.n,z-p.u*p.n,r)))return false
      }
      return true
    }
    if(!parts.every(free))continue
    const step=Math.min(d,(bike?1.27:1.55)*dt/Math.hypot(dx,dz))
    return {x:a.x+dx*step,z:a.z+dz*step}
  }
}

// Dos peatones que se encuentran de frente toman cada uno su derecha.
// En estos pasos entersPlayer ya comprueba la carrocería exacta de
// cada coche aparcado. La caja genérica de una plaza puede ser más
// ancha e impedir que quien se levanta junto a la puerta la rodee.
export function obstaculoAcera(city,x,z,r){
  return city.collision(x,z,r,0,true) || city.objectAt?.(x,z,r,false)
}

// En un roce oblicuo se prefiere la tangente que más avanza por la acera.
// Comprobar el otro lado si hay un muro, un carrito u otra rueda cerca.
export function passOnFoot(traffic,p,step,hit,dt,player,car,rider){
  const dx=step.x-p.x,dz=step.z-p.z
  const length=Math.hypot(dx,dz),d=Math.min(length,1.81*dt)
  if(d<1e-6)return
  // La tangente parte de los pies. La normal en la posición prevista
  // ya habría girado y haría que el primer paso recortara la curva.
  const {nx,nz}=contact(person(p),hit.obstacle,length+.03) || hit
  const right=p.holdSideUntil>p.age?p.walkSide:dx*nz-dz*nx<-.14*d?-1:1
  for(const s of [right,-right]){
    // Antes de cambiar de lado dar al otro caminante la oportunidad
    // de pasar. Si los dos se desplazan a la vez se persiguen de lado.
    if(s!==right && p.age<(p.waitSince??=p.age)+.34)break
    // En el hueco entre el carrito y quien lo empuja, dejar un poco
    // más de margen para rodear ambos en un solo movimiento.
    for(const angle of [0,.39,.78,1.12]){
      const along=s*d*Math.cos(angle),away=d*Math.sin(angle)
      const x=p.x+nz*along+nx*away,z=p.z-nx*along+nz*away
      if(obstaculoAcera(traffic.city,x,z,.221) || traffic.neighbours?.blocks(x,z,.338))break
      if(entersPlayer(traffic,p,{x,z},'walker',player,car,rider))continue
      // Si la derecha termina en una pared, conservar la nueva elección
      // al volver al centro para no repetir el mismo paso lateral.
      p.walkSide=s
      p.holdSideUntil=p.age+.47
      p.waitSince=null
      return {x,z,yaw:turn(p.yaw,Math.atan2(x-p.x,p.z-z),7,dt)}
    }
  }
}

// Un peatón al lado de un autobús que gira necesita salir del barrido
// de la zaga aunque ya haya terminado de cruzar delante de la cabina.
export function stepOut(traffic,p,dt,player,car,rider){
  const q=p.yielding
  q.remaining-=dt
  if(!traffic.cars.includes(q.v) || q.remaining<0){p.yielding=null;return false}
  const speed=Math.max(1.63,p.base)
  const radius=traffic.city.collision(p.x,p.z,.248)?.17:.248
  for(const angle of [0,.68,-.68,1.22,-1.22,1.57,-1.57]){
    const c=Math.cos(angle),s=Math.sin(angle)
    const dx=q.x*c-q.z*s,dz=q.z*c+q.x*s
    const x=p.x+speed*dt*dx,z=p.z+speed*dt*dz
    if(traffic.city.collision(x,z,radius))continue
    if(traffic.hitCar(x,z,.39,.39,q.v) && !traffic.hitCar(p.x,p.z,.39,.39,q.v))continue
    if(entersPlayer(traffic,p,{x,z},'walker',player,car,rider))continue
    p.crossing=null
    p.x=x;p.z=z
    p.yaw=turn(p.yaw,Math.atan2(dx,-dz),8.1,dt)
    p.speed=speed
    p.gait=1;p.phase+=speed*dt*3.74
    p.y=traffic.city.land.base(x,z)+.086
    const t=nearest(x,z,p.e.a,p.e.b).t
    p.dist=clamp((p.reverse?1-t:t)*p.e.len,0,p.e.len-.005)
    return true
  }
  return false
}

// Complete an interrupted crossing. A rider can come to rest directly
// ahead of a yielding bumper, and then his normal look-ahead sees that
// same bumper. Steer into free space before following the path again.
export function clearCrossing(traffic,p,dt,bike=false,player=null,car=null,rider=null){
  const v=p.crossing
  if(!v)return false
  const tail=bike && v.articulated && (p.z-v.z)*Math.cos(v.yaw)-(p.x-v.x)*Math.sin(v.yaw)>pivot
  const body=tail?trailerPose(v):v
  const dx=p.x-body.x,dz=p.z-body.z
  const rx=Math.cos(body.yaw),rz=Math.sin(body.yaw)
  const side=dx*rx+dz*rz,along=dx*rz-dz*rx
  const width=v.bus?2.45:2.17
  const ahead=along-(v.bus?-design(v).start:2.32)
  const end=bike && v.bus?(tail?trailer:design(v)).end+1.6:3
  const beside=bike && (tail || ahead< -1.65)
  if(ahead>3.74 || along< -end || !bike && v.speed>3 || !traffic.cars.includes(v) || ++p.clearTicks*dt>6){
    p.crossing=null
    return false
  }
  if(Math.abs(side)>width && (beside || !(v.stuck>0 && ahead<.69)) &&
    (!p.sweep || riderGap(p.sweep,p)>.34)){
    if(bike)p.waitFor={v,time:0}
    p.crossing=null
    return false
  }
  // En la parte trasera hay que dejar sitio al barrido del lateral,
  // sin recorrer el costado entero hacia la cabina.
  const direction=beside && side?Math.sign(side):p.rightOfWay
  const nx=rx*direction,nz=rz*direction
  const t=beside?0:clamp(.692-ahead,.01,1.3)
  const speed=Math.min(bike?2.92:2.07,Math.max(1.63,p.base))
  // A pedestrian squeezed along a narrow pavement can start closer than
  // the preferred clearance to a wall. Use the same body radius as normal
  // walking until the kerb opens up again.
  const radius=!bike && traffic.city.collision(p.x,p.z,.283)?.17:.283
  for(const f of [t,t+.81,0,-.55,3.8,-2.31,7.92,-6.39]){
    const ux=nx+rz*f,uz=nz-rx*f
    const backwards=bike && ux*Math.sin(p.yaw)-uz*Math.cos(p.yaw)<0
    const distance=(backwards?1.08:speed)*dt/Math.hypot(1,f)
    const mx=ux*distance,mz=uz*distance
    const x=p.x+mx,z=p.z+mz
    if(traffic.city.collision(x,z,radius))continue
    if(traffic.hitCar(x,z,.447) && !traffic.hitCar(p.x,p.z,.447))continue
    // Detrás del primer ciclista puede haber otro esperando. Buscar
    // una diagonal en el mismo paso si la primera salida está ocupada.
    let yaw=turn(p.yaw,Math.atan2(mx,-mz)+(backwards?Math.PI:0),7.89,dt)
    if(entersPlayer(traffic,p,{x,z,yaw},bike?'rider':'walker',player,car,rider)){
      yaw=p.yaw
      if(!bike || entersPlayer(traffic,p,{x,z,yaw},'rider',player,car,rider))continue
    }
    p.x=x;p.z=z
    p.yaw=yaw
    p.speed=backwards?0:speed
    p.stuck=0
    p.gait=1
    if(bike)p.lean*=.837
    else p.phase+=speed*dt*3.74
    p.y=traffic.city.land.base(x,z)+.086
    const e=p.e
    if(e){
      const snap=nearest(x,z,e.a,e.b)
      p.dist=clamp((p.reverse?1-snap.t:snap.t)*e.len,0,e.len-.005)
    }
    return true
  }
  p.rightOfWay*=-1
  return true
}

// Cuando gira un coche, salir de delante del morro no basta. Mantén
// el hueco hasta que pase también la zaga y se pueda retomar el carril.
export function holdCrossing(traffic,p,dt){
  const {v}=p.waitFor
  const dx=p.x-v.x,dz=p.z-v.z
  const along=dx*Math.sin(v.yaw)-dz*Math.cos(v.yaw)
  p.waitFor.time+=dt
  const end=v.articulated?pivot+trailer.end-trailer.start:v.bus?design(v).end:2.79
  if(p.waitFor.time<3.6 && traffic.cars.includes(v) &&
    along> -end-1 && along<7 && len2(dx,dz)<end+7)return true
  p.waitFor=null
  return false
}

export function giveWay(v,p,sweep=null){
  if(!sweep && v.stuck<1.967 || p.crossing || v.door>.01)return
  const x=p.x-v.x,z=p.z-v.z
  if(!sweep && len2(x,z)>9.31)return
  const a=Math.sin(v.yaw),b=Math.cos(v.yaw)
  const side=b*x+a*z,forward=a*x-b*z
  if(!sweep && (Math.abs(side)>1.884 || forward<0 || forward> (v.bus?8.23:4.92)))return
  const crossing=Math.sin(p.yaw-v.yaw)
  p.rightOfWay=Math.sign((forward>(v.bus?6.26:2.7)&&Math.abs(crossing)>.45)?crossing:side)||1
  p.waitFor=null
  p.sweep=sweep
  p.crossing=v
  p.clearTicks=0
}
