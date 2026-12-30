import { trafficSpec, roadBody } from './body-spec.js'
import { distintoNivel } from './channel.js'
import { articulated, design, pivot, tow, trailer } from './bus-types.js'
import { angle, clamp, distance, heading, mix } from './math.js'
import { delantera, rueda, trasera } from './pedaleo.js'
import { goal } from './porteria.js'
import { towRear, trailerPose } from './surbus.js'

// Huella sobre el suelo. w y n son las semidimensiones del núcleo
// rectangular, r redondea las esquinas. Si w=0 resulta una cápsula
// (las dos ruedas), y con n=0 también, el disco de un peatón.
function box(p,w,start,end,r,hit){
  const u=Math.cos(p.yaw||0),v=Math.sin(p.yaw||0),d=(start+end)*.5
  return {x:p.x-v*d,z:p.z+u*d,u,v,w:w-r,n:(end-start)*.5-r,r,hit}
}
export const person=(p,r=.285,hit='pedestrian')=>({x:p.x,z:p.z,u:1,v:0,w:0,n:0,r,hit})
// Al inclinarse, la huella se alarga poco a poco hasta los 1,68 m.
// Evita que, de un paso al siguiente, aparezca dentro del paragolpes.
export const radioVecino=.326,radioPaseante=.247
export const radioTendido=.27,ejeTendido=.57
// A los lados del cuerpo también hay que dejar sitio para las manos.
// Reservar este margen sólo si una pared puede cortar la caída.
export const radioBrazos=.61
const alcanceAPie=(p,r)=>p.golpe?.rumbo==null?r:p.golpe.reservaBrazos?ejeTendido+radioBrazos:.85
export function standing(p,r=.285,g=p.golpe){
  if(g?.rumbo==null)return person(p,r)
  const k=Math.sin(g.ang)**2,ancho=mix(r,radioTendido,k),largo=ancho+ejeTendido*k
  return box({x:p.x,z:p.z,yaw:g.rumbo},ancho,-largo,largo,ancho,'pedestrian')
}
// También al bajar de un vehículo o dejar un banco cuentan los extremos
// del cuerpo. Si ya hay contacto, permitir el paso que aleja a la persona.
export function tocaTendido(p,x,z,r,ancho,desde){
  if(Math.abs(x-p.x)>r+.85 || Math.abs(z-p.z)>r+.85)return false
  const cuerpo=standing(p,ancho),q=contact(person({x,z},r),cuerpo)
  return !!q && (!desde || q.gap<=(contact(person(desde,r),cuerpo)?.gap??0))
}
export function twoWheels(p,bike){
  return bike?box(p,.326,delantera-rueda,trasera+rueda,.326,'pedestrian'):
    box(p,.298,-.583,.583,.298,'pedestrian')
}
export function chassis(p,b=roadBody(p)){
  return box(p,b.w,-b.n,b.n,.236,'car')
}
const motor=v=>chassis(v,trafficSpec(v))

// Extremos de una huella en los ejes de otra. Sirven para calcular
// cuánto hay que apartarse, incluso ante una bicicleta atravesada.
export function boundsIn(frame,p){
  const {u,v}=frame,dx=p.x-frame.x,dz=p.z-frame.z
  const c=Math.abs(p.u*u+p.v*v),s=Math.abs(p.u*v-p.v*u)
  return {x:dx*u+dz*v,z:dz*u-dx*v,w:p.w*c+p.n*s+p.r,n:p.w*s+p.n*c+p.r}
}

export function vehicleParts(v,personal=false){
  if(!v.bus)return [personal?chassis(v):motor(v)]
  return coachParts(v)
}

function coachBody(p,b){
  return box(p,b.width*.5,b===trailer?-tow-.065:b.start,b===articulated?pivot+.065:b.end,.236,'car')
}

function coachParts(v){
  const front=coachBody(v,design(v))
  if(!v.articulated)return [front]
  const rear=coachBody(trailerPose(v),trailer)
  return [front,rear]
}

// Distancia exacta entre núcleos disjuntos. El punto más cercano de
// cada pareja de segmentos se alcanza en un extremo de al menos uno.
function corners(a,b,normal,sign){
  const dx=a.x-b.x,dz=a.z-b.z
  const x=dx*b.u+dz*b.v,z=dz*b.u-dx*b.v
  const c=a.u*b.u+a.v*b.v,s=a.v*b.u-a.u*b.v
  for(let i=-1;i<=1;i+=2){
    for(let j=-1;j<=1;j+=2){
      const u=x+i*a.w*c-j*a.n*s,v=z+i*a.w*s+j*a.n*c
      const du=u-clamp(u,-b.w,b.w),dv=v-clamp(v,-b.n,b.n)
      const d2=du*du+dv*dv
      if(d2<normal.d2){
        normal.d2=d2
        normal.nx=sign*(b.u*du-b.v*dv)
        normal.nz=sign*(b.v*du+b.u*dv)
      }
      if(!a.n)break
    }
    if(!a.w)break
  }
}

// Los cuatro ejes separadores dan la mínima traslación al solaparse
// los núcleos. Si sólo se rozan los cantos, usar la normal del redondeo.
// La normal siempre indica por dónde puede salir el primer cuerpo.
export function contact(a,b,pad=0){
  const x=a.x-b.x,z=a.z-b.z,r=a.r+b.r+pad
  const c=Math.abs(a.u*b.u+a.v*b.v),s=Math.abs(a.u*b.v-a.v*b.u)
  const u=x*a.u+z*a.v,v=z*a.u-x*a.v
  const l=x*b.u+z*b.v,k=z*b.u-x*b.v
  const d1=Math.abs(u)-a.w-b.w*c-b.n*s,d2=Math.abs(v)-a.n-b.n*c-b.w*s
  const d3=Math.abs(l)-b.w-a.w*c-a.n*s,d4=Math.abs(k)-b.n-a.n*c-a.w*s
  const d=Math.max(d1,d2,d3,d4)
  if(d>=r)return null
  let nx,nz,gap=d-r
  if(d>1e-8){
    const q={d2:r*r}
    if(b.w||b.n || !a.w && !a.n)corners(a,b,q,1)
    if(a.w||a.n)corners(b,a,q,-1)
    if(q.d2>=r*r)return null
    const dist=Math.sqrt(q.d2)
    nx=q.nx/dist;nz=q.nz/dist;gap=dist-r
  }else if(d===d1){
    const sign=u<0?-1:1
    nx=sign*a.u;nz=sign*a.v
  }else if(d===d2){
    const sign=v<0?-1:1
    nx=-sign*a.v;nz=sign*a.u
  }else if(d===d3){
    const sign=l<0?-1:1
    nx=sign*b.u;nz=sign*b.v
  }else{
    const sign=k<0?-1:1
    nx=-sign*b.v;nz=sign*b.u
  }
  // El redondeo numérico en un contacto exacto no es una penetración.
  return gap< -1e-10?{gap,nx,nz,hit:b.hit}:null
}

// Comparar cada pareja por separado. Ganar sitio respecto de un coche
// no autoriza a acercarse más a otro que tenemos detrás.
export function closing(before,after,other,pad=0,from=other){
  const next=contact(after,other,pad)
  if(!next)return null
  const now=before && contact(before,from,pad)
  const delta=(now?.gap||0)-next.gap
  return delta>1e-8?{...next,delta}:null
}

// Conservar el desplazamiento tangente y sólo la parte del avance que
// cabe antes de tocar. Una normal que gira al doblar una esquina nunca
// debe alargar el paso ni convertir la corrección en un empujón.
export function slideContact(hit,dx,dz,limit=1){
  const {nx,nz,delta}=hit
  const length=Math.hypot(dx,dz)
  if(!length)return
  const approach=-(dx*nx+dz*nz)
  const loss=Math.max(0,approach/length)
  if(loss>limit)return
  const out=delta-approach+Math.min(.00001,length*.005)
  if(out>length)return
  const max=Math.sqrt(Math.max(0,length*length-out*out))
  const tangent=clamp(dz*nx-dx*nz,-max,max)
  return {x:out*nx-tangent*nz,z:out*nz+tangent*nx,loss}
}

// Sólo si hay carrito hay que reservar 1,35 m por delante. A pie se
// comprueba el disco o, durante una caída, el cuerpo entero.
const alcancePaseante=p=>p.pushing?1.36:alcanceAPie(p,radioPaseante)

export function strollerParts(p){
  const parts=[standing(p,radioPaseante)]
  if(p.pushing)parts.push(box(p,.249,-1.304,-.479,.092,'pedestrian'))
  return parts
}

function addParked(list,{parkedBike,parkedRide},near,omit){
  if(parkedBike && parkedBike!==omit && near(parkedBike,.96))list.push(twoWheels(parkedBike,true))
  if(parkedRide && parkedRide!==omit && near(parkedRide,.68))list.push(twoWheels(parkedRide,false))
}

// Las plazas incluyen los taxis en espera. Al salir del puesto el
// mismo taxi pasa a la lista móvil y deja libre su hueco en la fila.
function parkedCars(list,city,a,near){
  const grid=city?.parkedCars||city?.obstacles
  for(const v of grid?.cell(a.x,a.z)||[]){
    if(v.type==='parked' && !v.departed && near(v,2.52)){
      const body=motor(v)
      body.actor=v
      list.push(body)
    }
  }
}

// El jugador recorre menos de 40 cm por subpaso. Reutilizar este entorno
// para los sondeos intermedios de frenada, giro y deslizamiento.
function nearbySolids(sim,p,span,omit){
  const {city,traffic,car}=sim,list=[]
  const near=(o,r)=>Math.abs(o.x-p.x)<span+r && Math.abs(o.z-p.z)<span+r && !distintoNivel(city,p,o)
  for(const a of city.obstacles?.cell(p.x,p.z)||[]){
    if(a.type!=='parked' && near(a,a.radius))list.push(person(a,a.radius,'prop'))
  }
  parkedCars(list,city,p,near)
  const close=v=>near(v,reach(v))
  if(car && car!==p && close(car))list.push(...vehicleParts(car,true))
  const tren=sim.tren||traffic?.tren
  if(tren)for(const c of tren.coches)if(near(c,2.26))list.push(c.huella)
  addParked(list,sim,near,omit)
  if(traffic && traffic.enabled!==false){
    for(const a of traffic.cars||[])if(a!==p && close(a))for(const b of vehicleParts(a)){
      b.actor=a
      list.push(b)
    }
  }
  addPeople(list,traffic,sim.neighbours||traffic?.neighbours,near)
  return list
}

// Comprobar la huella entera al apoyar una bici o un patinete. Cabe
// aparcar los dos a la vez, pero nunca en el mismo sitio.
export function parkingClear(sim,p,bike){
  const shape=twoWheels(p,bike)
  // Al jugar se salta desde la raya hasta el cielo. Reservar la franja
  // solo al aparcar, para que se pueda cruzar a pie o sobre dos ruedas.
  for(const board of sim.city.rayuelas||[]){
    const {access,face,yaw,scale}=board,[x,z]=access
    const strip=box({x,z,yaw},scale,-distance(access,face)-scale,scale,0)
    if(contact(shape,strip,.036))return false
  }
  // Dejar sitio para la carrera y el tiro en los dos fondos. A los
  // lados del punto aún se puede aparcar y empezar la tanda a pie.
  for(const spot of sim.city.penaltySpots||[]){
    const {access:[x,z],yaw,s}=spot
    if(Math.hypot(p.x-x,p.z-z)>16)continue
    const origin={x,z,yaw}
    if(contact(shape,box(origin,1.29*s,-1.62*s,1.846*s,0),.036) ||
      contact(shape,box(origin,(goal.half+.654)*s,-(goal.mark+goal.net)*s,-1.62*s,0),.036))return false
  }
  return !nearbySolids(sim,p,1).some(b=>contact(shape,b,.036))
}

export function stepBody(x,z,from=null,r=.318){
  const d=from?Math.hypot(x-from[0],z-from[1]):0
  return d?box({x,z,yaw:heading(from,[x,z])},r,-r,d+r,r,'pedestrian'):person({x,z},r)
}

// Al abrir una puerta debe caber el cuerpo en la acera y en el paso
// hasta ella. Una rueda o el extremo de un carrito pueden cortar el
// camino aunque el centro de ambos quede lejos del punto de llegada.
export function freeStep(sim,x,z,from=null,r=.318){
  const step=stepBody(x,z,from,r)
  return nearbySolids(sim,step,r+step.n+.026).some(b=>contact(step,b,.026))?null:step
}

function addPeople(list,traffic,locals,near){
  for(const a of locals?.cast||[])if(near(a,alcanceAPie(a,radioVecino))){
    const b=standing(a,radioVecino)
    b.actor=a
    list.push(b)
  }
  for(const a of locals?.athletes||[])if(near(a,.285*a.size))list.push(person(a,.285*a.size))
  if(traffic && traffic.enabled!==false){
    const add=(a,b)=>{b.actor=a;list.push(b)}
    for(const a of traffic.peds||[])if(near(a,alcanceAPie(a,.285)))add(a,standing(a))
    for(const a of traffic.riders?.list||[])if(near(a,.96))add(a,twoWheels(a,a.cycle))
    for(const a of traffic.strollers?.list||[])if(near(a,alcancePaseante(a))){
      if(a.pushing)list.push(...strollerParts(a))
      else add(a,standing(a,radioPaseante))
    }
  }
}

// Las poses calculadas por la guía del Surbus sólo llevan la línea y
// la articulación. Incluir la caja completa y la zaga también en ellas.
export function coachContact(v,previous,list,pad){
  if(!list.length)return false
  const parts=coachParts(v),before=previous && coachParts(previous)
  for(let i=0;i<parts.length;i++)for(const p of list){
    const hit=closing(before?.[i],parts[i],p,pad)
    if(hit)return hit
  }
  return false
}

// Primer coche, peatón o ciclista que alcanza la carrocería, con la
// caja del autobús que lo toca y la normal para repartir el golpe.
export function coachStrike(traffic,v,previous,movable){
  const list=[],span=coachReach(v)+2.6
  const near=(o,r)=>Math.abs(o.x-v.x)<span+r && Math.abs(o.z-v.z)<span+r
  for(const a of traffic.cars)if(movable(a) && near(a,0))for(const b of vehicleParts(a)){
    b.actor=a
    list.push(b)
  }
  addPeople(list,traffic,null,near)
  const parts=coachParts(v),before=coachParts(previous)
  for(let i=0;i<parts.length;i++)for(const b of list){
    const hit=b.actor && closing(before[i],parts[i],b,.05)
    if(hit)return {...hit,part:parts[i],obstacle:b,actor:b.actor}
  }
}

export function coachPeople(traffic,v,previous){
  const list=[],span=coachReach(v)+.041
  const near=(o,r)=>Math.abs(o.x-v.x)<span+r && Math.abs(o.z-v.z)<span+r
  addPeople(list,traffic,traffic.neighbours,near)
  addParked(list,traffic,near)
  return !!coachContact(v,previous,list,.041)
}

export function coachParked(city,v,previous){
  const list=[],span=coachReach(v)+.02
  parkedCars(list,city,v,(a,r)=>Math.abs(a.x-v.x)<span+r && Math.abs(a.z-v.z)<span+r)
  return !!coachContact(v,previous,list,0)
}

// Al trazar la guía, el morro y el remolque se corrigen por separado.
// Usar las mismas esquinas que se comprobarán al volante.
export function parkedAtSection(city,p,b,pad){
  const list=[],span=6.16+pad
  parkedCars(list,city,p,(a,r)=>Math.abs(a.x-p.x)<span+r && Math.abs(a.z-p.z)<span+r)
  if(!list.length)return false
  const section=coachBody(p,b)
  return list.some(v=>contact(section,v,pad))
}

export function leavingProp(city,obj,last,x,z,d,r){
  if(!last || !obj)return false
  const u=last.x-Math.sin(last.yaw)*d,v=last.z+Math.cos(last.yaw)*d
  if(city.objectAt(u,v,r)!==obj)return false
  const other=obj.type==='parked'?motor(obj):person(obj,obj.radius)
  const before=person({x:u,z:v},r),after=person({x,z},r)
  return !closing(before,after,other)
}

// Para el terreno se mantienen los sondeos del vehículo (muros, escalones,
// agua y bordes). Los objetos de la cuadrícula se comprueban por separado.
export function probe(sim,x,z,r,y=0,from=null){
  const {traffic,city}=sim
  const hit=city.collision(x,z,r,y,true,sim.player?.y)
  if(hit)return {hit,x,z,r}
  if(!sim.car && sim.touchCar?.(x,z))return {hit:'car'}
  if(traffic && !traffic.cars && traffic.hitCar?.(x,z,r+.747,r+.106))return {hit:'car'}
  if(traffic && !traffic.peds && traffic.hitPerson?.(x,z,r*.95,from))return {hit:'pedestrian'}
  if(sim.neighbours && !sim.neighbours.cast && sim.neighbours.blocks(x,z,r,from))return {hit:'pedestrian'}
}

// Si dos paragolpes se oponen o hay una pared al lado, una salida
// tangencial puede mantener la profundidad unos metros antes de
// reducirla. Comprobar que hay salida y dar sólo un paso hacia ella.
function sideExit(p,shape,blocked,other,{nx,nz,gap},step){
  const directions=[1,-1]
  for(let d=step;d<5 && directions.length;d+=.204){
    for(let i=directions.length-1;i>=0;i--){
      const side=directions[i],x=p.x-nz*d*side,z=p.z+nx*d*side
      if(blocked(x,z,p.yaw)){
        directions.splice(i,1)
        continue
      }
      if((contact(shape({x,z,yaw:p.yaw}),other)?.gap??0)>gap+Math.min(1e-6,-gap*.5)){
        p.x-=nz*side*step
        p.z+=nx*side*step
        return true
      }
    }
  }
}

function separate(p,shape,blocked,other,deepest,dt){
  const {nx,nz,gap}=deepest
  // La corrección debe poder seguir el alargamiento de la huella
  // cuando el cuerpo ha quedado entre la chapa y una fachada.
  const step=Math.min(Math.max(2.42*dt,other.crece||0),.001-gap)
  let second
  const shift=(u,v)=>{
    for(let d=step;d>=step/16;d*=.5){
      const x=p.x+u*d,z=p.z+v*d
      const hit=blocked(x,z,p.yaw)
      if(hit){
        if(hit.nx!=null)second=hit
        continue
      }
      if((contact(shape({x,z,yaw:p.yaw}),other)?.gap??0)<=gap)return false
      p.x=x;p.z=z
      return true
    }
  }
  if(shift(nx,nz))return true
  // Entre dos carrocerías oblicuas la bisectriz ensancha ambos huecos.
  if(second){
    const u=nx+second.nx,v=nz+second.nz,d=Math.hypot(u,v)
    if(d>.0001 && shift(u/d,v/d))return true
  }
  // Cuando los centros coinciden también puede servir la opuesta.
  return shift(-nx,-nz)
}

// Al recuperar una partida o aparecer un actor puede haber penetración
// antes de tocar los controles. Separar a velocidad limitada, sin sumar
// kilómetros ni energía, y sólo si hay espacio libre para hacerlo.
export function movement(sim,p,shape,span,barrier,dt=0,omit){
  const list=nearbySolids(sim,p,span+.46,omit)
  let origin=dt && list.length?shape(p):null
  function blocked(x,z,yaw){
    const wall=barrier(x,z,yaw)
    if(wall || !list.length)return wall
    const next=shape({x,z,yaw})
    for(const b of list){
      const hit=closing(origin,next,b)
      if(hit)return {...hit,obstacle:b,actor:b.actor}
    }
    return null
  }
  if(origin){
    const caidas=p===sim.car && sim.traffic?.golpes?.length
    let deepest,other
    for(const b of list){
      // Un peatón conserva el control al cruzarse con un vecino o un
      // deportista. Puede dar el paso que los separe en cualquier sentido.
      if(!origin.w && !origin.n && !b.n && b.hit==='pedestrian')continue
      // Si una pared ha desviado al peatón, alargar la huella
      // hasta el siguiente apoyo antes de mover el coche.
      const g=caidas && b.actor?.golpe
      if(g && g.pared && !g.sube && g.ang<Math.PI*.5){
        const ang=Math.min(Math.PI*.5,g.ang+dt*g.ritmo)
        const n=ejeTendido*Math.sin(ang)**2
        b.crece=n-b.n
        b.n=n
      }
      const q=contact(origin,b)
      if(q && (!deepest || q.gap<deepest.gap)){deepest=q;other=b}
    }
    if(deepest && (separate(p,shape,blocked,other,deepest,dt) ||
      (origin.w||origin.n||other.n) && sideExit(p,shape,blocked,other,deepest,1.66*dt)))origin=shape(p)
    // Antes de avanzar, dejar sitio para que termine de caer. Ampliar
    // sólo el barrido del coche, después de resolver el contacto real,
    // para no empujar la carrocería hacia atrás al alargarse la huella.
    if(caidas)for(let i=list.length-1;i>=0;i--){
      const b=list[i],g=b.actor?.golpe
      if(g?.rumbo==null || g.sube || g.ang>=Math.PI*.5 && !g.reservaBrazos)continue
      list.push({...b,n:ejeTendido,r:g.reservaBrazos?radioBrazos:radioTendido})
    }
  }
  return blocked
}

// El tráfico avanza una vez por fotograma. En una curva, la zaga de un
// autobús puede barrer más de un metro aunque el conductor haya frenado.
const coachReach=v=>v.articulated?13.14:6.16
const reach=v=>v.bus?coachReach(v):2.52

function apoyoAlCaer(a,p,radio){
  const g=a.golpe,b=standing(p,radio,g)
  if(!g?.reservaBrazos || g.sube)return [b]
  // El muro puede desviar a quien cae hacia el coche. Mantener el
  // mismo espacio para el cuerpo y los brazos en ambos barridos.
  return [b,{...b,n:ejeTendido,r:radioBrazos}]
}

function agentParts(a,p,kind){
  if(kind==='walker')return apoyoAlCaer(a,p,a.regreso?radioVecino:.285)
  if(kind==='rider')return [twoWheels(p,a.cycle)]
  if(kind==='stroller')return a.pushing?strollerParts({...p,pushing:true}):apoyoAlCaer(a,p,radioPaseante)
  const v={x:p.x,z:p.z,yaw:p.yaw,style:a.style,modelId:a.modelId,bus:a.bus,
    line:a.line,articulated:a.articulated,rearAxle:a.rearAxle,busAngle:a.busAngle}
  if(v.articulated && p!==a)towRear(v)
  return vehicleParts(v)
}

const onFootOrRiding=(p,rider)=>rider?twoWheels(p,rider.cycle):person(p,.318)

// Al poblar una calle aún no hay una pose anterior que comparar.
// Usar las mismas huellas que durante el movimiento, incluido el coche
// que se dejó en otra manzana al ir andando o tomar una bicicleta.
export function canSpawn(traffic,a,kind,player,car,rider){
  const {city,parkedBike,parkedRide}=traffic
  const span=kind==='car'?reach(a):kind==='stroller'?alcancePaseante(a):kind==='rider'?.96:.285
  const list=nearbySolids({city,traffic,car,parkedBike,parkedRide},a,span+.03)
  if(traffic.tren)list.push(...traffic.tren.paso)
  if(player && player!==car && !player.onDeck)list.push(onFootOrRiding(player,rider))
  return !agentParts(a,a,kind).some(p=>list.some(b=>contact(p,b,.01)))
}

// En una maniobra marcha atrás la esquina del paragolpes puede alcanzar
// un coche aparcado o una farola aunque el centro del carril esté libre.
export function entersScenery({city,neighbours},a,next){
  const list=nearbySolids({city,neighbours},a,2.81)
  return list.length>0 && sweep(a,next,'car',reach(a),list)
}

export function entersPlayer(traffic,a,next,kind,player,car,rider){
  const radius=kind==='car'?reach(a):kind==='stroller'?alcancePaseante(a):kind==='rider'?.95:
    alcanceAPie(a,a.regreso?radioVecino:.285)
  const dx=next.x-a.x,dz=next.z-a.z
  const near=(p,r)=>Math.abs(a.x-p.x)<radius+r+Math.abs(dx)+.05 &&
    Math.abs(a.z-p.z)<radius+r+Math.abs(dz)+.05 && !distintoNivel(traffic?.city,a,p)
  const vehicle=car && near(car,reach(car))
  // La pasarela del Cable Inglés tiene su propio suelo y sus propias
  // barandillas. Bajo el tablero se sigue circulando por la calle.
  const pedestrian=player!==car && !traffic?.onboard && !player.onDeck && near(player,rider?.96:.318)
  const cabin=traffic?.cabin
  const aboard=cabin && cabin!==a && near(cabin,reach(cabin))
  const obstacles=vehicle?vehicleParts(car,true):[]
  // Durante la apertura de puertas los viajeros aún no han pasado a
  // la lista de peatones. Dejar libre su camino hasta la acera.
  const steps=car?.work?.exchange?.steps
  if(steps)for(const step of steps)if(near(step,step.n+step.r))obstacles.push(step)
  if(pedestrian)obstacles.push(onFootOrRiding(player,rider))
  if(aboard)obstacles.push(...vehicleParts(cabin))
  if(traffic?.tren)for(const b of traffic.tren.paso)if(near(b,2.42))obstacles.push(b)
  if(traffic)addParked(obstacles,traffic,near)
  // El paso de los peatones y las dos ruedas se resuelve después del
  // tráfico. No cerrar el hueco que dejó un vehículo al ceder el paso.
  if(kind!=='car' && traffic){
    // El sondeo de la acera permite acercarse al bordillo. Proteger
    // también los extremos reales de cada coche de la fila aparcada.
    parkedCars(obstacles,traffic.city,a,near)
    for(const v of traffic.cars||[]){
      if(v!==cabin && near(v,reach(v)))obstacles.push(...vehicleParts(v))
    }
    // Al apartarse de un autobús se comprueba la pose después de mover
    // al actor. En ese caso es «next» quien ya está en la lista.
    addPeople(obstacles,traffic,null,(p,r)=>p!==a && p!==next && near(p,r))
  }
  return obstacles.length>0 && sweep(a,next,kind,radius,obstacles)
}

// En un cruce se deja margen para el barrido de la zaga. La parte
// delantera puede haber acabado ya el giro.
export function crossingRoom(a,p,margin){
  if(!p.articulated || Math.abs(Math.cos(p.yaw-a.yaw))>=.84)return margin
  const x=p.x-a.x,z=p.z-a.z
  const crossing=x*Math.sin(p.yaw)-z*Math.cos(p.yaw)>0 && x*Math.sin(a.yaw)-z*Math.cos(a.yaw)>0
  return (a.carrying || crossing) ? .786 : margin
}

// También entre dos vehículos del tráfico. Identificar a quien tiene
// que terminar el cruce antes de que pueda continuar el conductor.
export function trafficConflict(traffic,a,next,coach,queue){
  const radius=reach(a),r=radius+Math.hypot(next.x-a.x,next.z-a.z)+(queue?.46:.05)
  const near=(p,d)=>Math.abs(a.x-p.x)<r+d && Math.abs(a.z-p.z)<r+d
  const list=[]
  const add=(p,parts)=>{
    const room=crossingRoom(a,p,.026),to=queue?.get(p)
    for(let i=0;i<parts.length;i++){
      const b=parts[i]
      b.actor=p
      b.room=room
      if(to)b.motion={to,index:i}
      list.push(b)
    }
  }
  for(const p of traffic.cars)if(p!==a && near(p,reach(p)))add(p,vehicleParts(p))
  parkedCars(list,traffic.city,a,near)
  if(coach && near(coach,reach(coach)))add(coach,vehicleParts(coach))
  for(const p of traffic.peds||[])if(near(p,alcanceAPie(p,.285)))add(p,[standing(p)])
  for(const p of traffic.strollers?.list||[])if(near(p,alcancePaseante(p)))add(p,strollerParts(p))
  for(const p of traffic.riders?.list||[])if(near(p,.96))add(p,[twoWheels(p,p.cycle)])
  if(list.length)return sweep(a,next,'car',radius,list,queue?2:1)
}

// En una fila que retrocede a la vez hay que comparar las dos
// carrocerías en el mismo instante, incluidos los remolques.
function poseAt(a,b,t){
  if(t===1)return b
  return {x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),yaw:b.yaw==null?a.yaw:a.yaw+angle(b.yaw-a.yaw)*t}
}

function sweep(a,next,kind,radius,obstacles,minimum=1){
  const dx=next.x-a.x,dz=next.z-a.z
  // Sin carrito la huella no gira al cambiar de dirección. Al volver
  // a pie puede haber sólo una posición de destino, sin ángulo final.
  const turn=kind==='walker' || kind==='stroller' && !a.pushing?0:angle(next.yaw-a.yaw)
  const n=Math.max(minimum,Math.ceil((Math.hypot(dx,dz)+radius*Math.abs(turn))/.216))
  let previous=agentParts(a,a,kind)
  for(let i=1;i<=n;i++){
    const pose=poseAt(a,next,i/n)
    const parts=agentParts(a,pose,kind)
    for(const b of obstacles){
      const m=b.motion
      const target=m?agentParts(b.actor,poseAt(b.actor,m.to,i/n),'car')[m.index]:b
      for(let j=0;j<parts.length;j++){
        const hit=closing(previous[j],parts[j],target,b.room??.026,m?.start||b)
        if(hit)return {...hit,actor:b.actor,obstacle:target}
      }
      if(m)m.start=target
    }
    previous=parts
  }
}
