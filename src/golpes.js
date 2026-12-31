import { personal,roadBody,trafficSpec } from './body-spec.js'
import { chassis,coachStrike,contact,ejeTendido,entersPlayer,entersScenery,person,radioBrazos,radioTendido,radioVecino,trafficConflict,vehicleParts } from './contactos.js'
import { distintoNivel } from './channel.js'
import { rollWheels } from './chassis.js'
import { trackNear } from './carril.js'
import { lanePoint } from './lane-space.js'
import { isPaseo } from './paseo.js'
import { design,trailer } from './bus-types.js'
import { angle,clamp,damp,len2,mix,mulLocal,nearest,offset,pose,smooth } from './math.js'

// Velocidad de cierre (m/s) a partir de la cual un contacto reparte
// impulso. Por debajo, el coche se detiene contra el obstáculo.
export const umbralChoque=2.4,umbralAtropello=2.2
const agarre=.36,frenando=5.4,atravesado=7.8,girando=4.1
const pesoPeaton=75

// Masa por el volumen exterior e inercia de una caja uniforme.
export function inercia(b){
  const l=b.n*2,w=b.w*2,m=118*l*w*b.y
  return {im:1/m,ii:12/(m*(l*l+w*w))}
}
const fijo={x:0,z:0,vx:0,vz:0,w:0,im:0,ii:0}

function enMundo(p,frente,lado,w,b){
  const s=Math.sin(p.yaw),c=Math.cos(p.yaw)
  return {x:p.x,z:p.z,vx:s*frente+c*lado,vz:s*lado-c*frente,w,...inercia(b)}
}

// Impulso entre dos cuerpos en un punto. La normal señala la salida del
// primero. Reparte avance y giro según las masas, con rebote y roce de
// Coulomb. Devuelve la velocidad de cierre, o cero si ya se separan.
export function impulso(a,b,nx,nz,px,pz,rebote){
  const ax=px-a.x,az=pz-a.z,bx=px-b.x,bz=pz-b.z
  const u=a.vx-a.w*az-b.vx+b.w*bz,v=a.vz+a.w*ax-b.vz-b.w*bx
  const cierre=-(u*nx+v*nz)
  if(cierre<1e-9)return 0
  const masa=(x,z)=>a.im+b.im+(ax*z-az*x)**2*a.ii+(bx*z-bz*x)**2*b.ii
  const aplicar=(jx,jz)=>{
    a.vx+=jx*a.im;a.vz+=jz*a.im;a.w+=(ax*jz-az*jx)*a.ii
    b.vx-=jx*b.im;b.vz-=jz*b.im;b.w-=(bx*jz-bz*jx)*b.ii
  }
  const e=rebote??Math.min(1.62/cierre,.095),normal=masa(nx,nz)
  const j=(1+e)*cierre/normal
  const tx=-nz,tz=nx,desliza=u*tx+v*tz
  const f=clamp(-desliza/masa(tx,tz),-agarre*j,agarre*j)
  aplicar(j*nx+f*tx,j*nz+f*tz)
  // En un golpe muy descentrado el roce también gira los cuerpos y puede
  // volver a acercarlos. Anular ese resto sin añadir rebote.
  const resto=-((a.vx-a.w*az-b.vx+b.w*bz)*nx+(a.vz+a.w*ax-b.vz-b.w*bx)*nz)
  if(resto>0)aplicar(resto/normal*nx,resto/normal*nz)
  return cierre
}

// Punto medio de las esquinas de cada huella que quedan sobre la otra.
// En un choque frontal desplazado es el centro del tramo que se toca.
export function puntoContacto(a,b,margen=.09){
  let x=0,z=0,n=0
  const esquinas=(p,q)=>{
    const w=p.w+p.r,l=p.n+p.r
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=p.x+i*w*p.u-j*l*p.v,v=p.z+i*w*p.v+j*l*p.u
      const dx=u-q.x,dz=v-q.z
      if(Math.abs(dx*q.u+dz*q.v)>q.w+q.r+margen || Math.abs(dz*q.u-dx*q.v)>q.n+q.r+margen)continue
      x+=u;z+=v;n++
    }
  }
  // Un disco no tiene esquinas. Basta su punto más cercano a la caja.
  if(a.w||a.n)esquinas(a,b)
  if(b.w||b.n)esquinas(b,a)
  if(n)return [x/n,z/n]
  const dx=b.x-a.x,dz=b.z-a.z
  const u=clamp(dx*a.u+dz*a.v,-a.w-a.r,a.w+a.r),v=clamp(dz*a.u-dx*a.v,-a.n-a.r,a.n+a.r)
  return [a.x+u*a.u-v*a.v,a.z+u*a.v+v*a.u]
}

// Los autobuses, los taxis con pasaje y quien tiene las puertas abiertas
// siguen siendo obstáculos fijos: su recorrido depende de una parada.
const movible=(t,a)=>!!t?.golpes && !!a && !a.bus && !a.hire && !a.carrying && !(a.door>.01) && t.cars.includes(a)
const vecino=(t,a)=>a.entry && t.neighbours?.cast?.includes(a)
const paseante=(t,a)=>!a.pushing && t.strollers?.list.includes(a)
const peaton=(t,a)=>!!t?.golpes && !!a && (t.peds.includes(a) || vecino(t,a) || paseante(t,a))
const ciclista=(t,a)=>!!t?.golpes && !!a && t.riders.list.includes(a)

function cuerpo(a){
  const b=trafficSpec(a),g=a.golpe
  if(g)return {x:a.x,z:a.z,vx:g.vx,vz:g.vz,w:g.w,...inercia(b)}
  return enMundo(a,a.speed||0,0,0,b)
}

function anotar(t,a,g){
  if(!a.golpe)t.golpes.push(a)
  a.golpe=g
}

function soltar(t,a,q){
  const nuevo=!a.golpe
  anotar(t,a,{vx:q.vx,vz:q.vz,w:clamp(q.w,-3.4,3.4),quieto:0,espera:2.3+(a.id||0)%5*.37})
  if(!nuevo)return false
  // Al perder el carril dejan de valer el giro y el adelantamiento.
  a.corner=a.choice=a.pass=null
  a.withdraw=a.edgeSpace=a.stuck=0
  a.hazards=a.braking=true
  a.passing=a.rejoin=false
  return true
}

// Ampliar el sondeo ante las fachadas. Para los objetos de la
// acera se mantiene el radio del torso.
function tropieza(city,x,z,r){
  const obstaculo=city.collision(x,z,r)
  return obstaculo && (obstaculo==='wall' || city.collision(x,z,radioTendido))
}

function puntaBloqueada(city,x,z,dx,dz,r){
  if(tropieza(city,x+dx,z+dz,r))return 1
  if(tropieza(city,x-dx,z-dz,r))return -1
  return 0
}

function cabeTendido(city,x,z,dx,dz,r){
  return !puntaBloqueada(city,x,z,dx,dz,r)
}

function orientarCaida(city,a,g,lado,contacto){
  const inicial=g.rumbo,ux=Math.sin(inicial),uz=-Math.cos(inicial)
  const nx=contacto?.nx??-ux,nz=contacto?.nz??-uz
  const salida=Math.max(.2,-nx*ux-nz*uz)
  let mejor=Infinity
  g.ancho=radioBrazos
  function espacio(rumbo){
    const dx=ejeTendido*Math.sin(rumbo),dz=-ejeTendido*Math.cos(rumbo)
    if(!cabeTendido(city,a.x,a.z,dx,dz,g.ancho))return false
    // Reservar el primer desplazamiento y el espacio que necesitará
    // el cuerpo al alargarse hacia el paragolpes.
    const avance=(Math.abs(nx*dx+nz*dz)+radioTendido)/salida
    const x=a.x+ux*avance,z=a.z+uz*avance
    const libre=!city.collision(x,z,.3) && cabeTendido(city,x,z,dx,dz,g.ancho)
    if(libre || avance<mejor){g.rumbo=rumbo;mejor=avance}
    return libre
  }
  if(![0,1,-1,2,-2,3].some(paso=>espacio(inicial+paso*lado*Math.PI/6))){
    // Junto a una fachada, buscar su tangente y conservar sólo el
    // deslizamiento paralelo al muro. En un rincón, afinar el ángulo.
    const pared=city.buildingAt && paredCercana(city,a.x,a.z,ejeTendido+radioBrazos)
    if(pared){
      const d=(a.x-pared.punto[0])*pared.nx+(a.z-pared.punto[1])*pared.nz
      if(d<radioBrazos)g.apoyoPared=pared
      g.ancho=clamp(d-.001,radioTendido,radioBrazos)
      mejor=Infinity
      espacio(inicial-.5*angle(2*(inicial-Math.atan2(pared.nz,pared.nx))))
      if(d-g.ancho<.1){
        g.pared=true
        const hacia=Math.min(0,g.vx*pared.nx+g.vz*pared.nz)
        g.vx-=hacia*pared.nx
        g.vz-=hacia*pared.nz
      }
    }
    if(!Number.isFinite(mejor)){
      for(let i=1;i<24;i++)if(i%4 && espacio(inicial+i*Math.PI/24))break
    }
  }
  g.dx=ejeTendido*Math.sin(g.rumbo)
  g.dz=-ejeTendido*Math.cos(g.rumbo)
  // Si puede topar con una fachada antes de quedar tendido,
  // dejar hueco para los brazos desde el inicio de la frenada.
  const h=Math.PI*.5/g.ritmo
  g.reservaBrazos=g.pared || !!city.buildingAt?.(a.x+g.vx*h,a.z+g.vz*h,ejeTendido+radioBrazos)
  // Con poco sitio, sacar los pies por delante incluso en un golpe
  // lento. Así los talones no vuelven hacia el morro al incorporarse.
  if(g.reservaBrazos)g.sentido=1
}

// Derribar a un peatón o a quien va sobre dos ruedas. El cuerpo sale
// hacia un costado para no quedar delante de las ruedas. No hay daños:
// se levanta al cabo de unos segundos y sigue su camino.
export function derribar(t,a,vx,vz,desde,contacto,cambio,salida){
  const v=len2(vx,vz)
  const lado=salida || Math.sign((a.z-desde.z)*vx-(a.x-desde.x)*vz)||((a.id||0)%2?1:-1)
  const caido=a.golpe
  if(ciclista(t,a)){
    const aparte=v?lado*(1.1+.13*v)/v:0,tope=Math.min(1,15/(v||1))*1.06
    const x=(vx-vz*aparte)*tope,z=(vz+vx*aparte)*tope
    const s=Math.sin(a.yaw),c=Math.cos(a.yaw)
    anotar(t,a,{vx:x,vz:z,w:0,rueda:true,lado:caido?.lado||Math.sign(x*c+z*s)||1,
      ang:caido?.ang||0,quieto:0,espera:1.9+.09*v,sube:0})
    a.turning=a.rest=null
    a.brake=true
  }else{
    // Un mismo contacto puede durar muchos pasos. No relanzar el cuerpo
    // cuando la huella se alarga o vuelve a alcanzarlo el paragolpes.
    if(caido)return
    // Disipar parte del impulso al girar y caer. Limitar gradualmente
    // el alcance para que se distinga también entre golpes rápidos.
    const k=1/Math.sqrt(1+(v/12)**2),velocidad=v*k
    const aparte=v?lado*Math.min(.51,(1.25+.14*velocidad)/v):0
    const x=vx*k-vz*aparte,z=vz*k+vx*aparte
    // El desplazamiento conserva la marcha que llevaba. Para la
    // elevación y el giro cuenta cuánto cambió su velocidad en el choque.
    const delta=cambio??v,empuje=delta/Math.sqrt(1+(delta/12)**2)
    anotar(t,a,{vx:x,vz:z,vy:.24*empuje,alto:0,
      rumbo:Math.atan2(x,-z),sentido:delta<6?-1:1,
      ritmo:3+.34*empuje,pared:false,ang:0,quieto:0,espera:1.18+.1*empuje,sube:0})
    // La marcha termina aquí. Guardar la zancada para que el cuerpo
    // empiece a caer con el mismo pie delante y el mismo balanceo.
    const {gait=0,speed=0,phase,style,yaw=0}=a
    const frontal=contacto?.nx==null?0:contacto.nx*Math.sin(yaw)-contacto.nz*Math.cos(yaw)
    a.golpe.paso={gait,speed,phase,style,frontal,inicial:gait,velocidad:speed}
    orientarCaida(t.city,a,a.golpe,lado,contacto)
    if(vecino(t,a)){
      a.regreso=true
      a.stance=null
      a.speech=a.gesture=a.turn=a.nod=a.glance=0
    }else if(paseante(t,a)){
      a.retomar??={x:a.x,z:a.z,d:a.d,shift:a.shift||0}
      a.retomar.meta=null
      a.retomar.reintento=0
      a.yieldSide=0
    }
    a.evade=0
    a.gait=0
    a.clearing=false
  }
  a.crossing=a.yielding=a.waitFor=null
  a.speed=a.stuck=0
}

// Respuesta del coche del jugador. Devuelve la velocidad de cierre, o
// nada si el contacto es lento o el obstáculo no tiene una normal.
export function chocar(sim,c,s,b,contacto,normal,roce=false){
  const {nx,nz}=normal
  if(nx==null)return
  const t=sim.traffic,otro=contacto.actor
  const a=enMundo(c,c.speed,s.side,s.yawRate,b)
  const libre=movible(t,otro)
  const q=libre?cuerpo(otro):fijo
  let punto
  if(contacto.obstacle)punto=puntoContacto(chassis(c,b),contacto.obstacle)
  else punto=[contacto.x-nx*contacto.r,contacto.z-nz*contacto.r]
  const cierre=impulso(a,q,nx,nz,...punto)
  if(cierre<umbralChoque)return
  if(libre && soltar(t,otro,q))sim.event?.('pito')
  // En un roce el coche sigue la tangente. Sólo se empuja al otro.
  if(roce)return cierre
  const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw)
  c.speed=clamp(a.vx*sn-a.vz*cs,-10.5,personal(c)?.max??45)
  s.side=a.vx*cs+a.vz*sn
  s.yawRate=clamp(a.w,-2.7,2.7)
  if(Math.abs(s.side)>.35 || Math.abs(s.yawRate)>.3)s.derrape=1.1
  return cierre
}

export function atropellar(sim,p,contacto,vx,vz,b,giro=0){
  const t=sim.traffic,a=contacto?.actor
  const aPie=peaton(t,a)
  if(contacto?.nx==null || (aPie?a.golpe:!ciclista(t,a)))return
  const {nx,nz}=contacto
  // El giro también mueve el morro y la zaga. La velocidad normal
  // depende del brazo hasta el punto de contacto sobre la carrocería.
  const dx=a.x-p.x,dz=a.z-p.z
  const cierre=-((vx-giro*dz)*nx+(vz+giro*dx)*nz)
  if(cierre<umbralAtropello)return
  const masa=b?inercia(b):{im:1/96,ii:0}
  let queda=1/(1+masa.im*pesoPeaton)
  if(aPie){
    const vehiculo={x:p.x,z:p.z,vx,vz,w:giro,...masa}
    const paso=a.speed||0,rumbo=a.yaw||0
    const persona={x:a.x,z:a.z,vx:Math.sin(rumbo)*paso,vz:-Math.cos(rumbo)*paso,w:0,im:1/pesoPeaton,ii:0}
    const r=contacto.obstacle?.r??.285
    const x=persona.vx,z=persona.vz
    // Al alcanzar a alguien por detrás, descontar su propio avance.
    const relativo=impulso(vehiculo,persona,nx,nz,a.x+r*nx,a.z+r*nz,0)
    if(relativo<umbralAtropello)return
    // La esquina ya desvía el impulso. Elegir el lado libre según
    // el avance del coche para no devolver al peatón al paragolpes.
    const lado=Math.sign(dz*vx-dx*vz)
    derribar(t,a,persona.vx,persona.vz,p,contacto,len2(persona.vx-x,persona.vz-z),lado)
    // Reservar el giro y la dirección que controla el conductor.
    const v2=vx*vx+vz*vz
    if(b && v2>.01)queda=clamp((vehiculo.vx*vx+vehiculo.vz*vz)/v2,.01,1)
  }else derribar(t,a,vx,vz,p)
  avisar(sim,t)
  // Fracción de velocidad que conserva quien empuja a esa persona.
  return queda
}

// Neumáticos deslizando: cuesta más arrastrar el coche de lado que a lo
// largo. Primero actúa el roce y después gira el sistema de referencia.
export function frenarDerrape(q,dt,largo=frenando,lateral=atravesado){
  const v=len2(q.f,q.l)
  if(v>1e-5){
    q.f-=q.f*Math.min(1,largo*dt/v)
    q.l-=q.l*Math.min(1,lateral*dt/v)
  }
  q.w-=clamp(q.w,-girando*dt,girando*dt)
}

// Normal y punto de la fachada más próxima, incluidos los patios.
export function paredCercana(city,x,z,r){
  const building=city.buildingAt(x,z,r)
  let best=null
  for(const ring of building?[building.points,...(building.holes||[])]:[])for(let i=0;i<ring.length;i++){
    const q=nearest(x,z,ring[i],ring[(i+1)%ring.length])
    if(!best || q.d<best.d)best=q
  }
  if(best && best.d>.001)return {nx:(x-best.x)/best.d,nz:(z-best.z)/best.d,punto:[best.x,best.z]}
}

function deslizar(t,a,dt,player,car,rider){
  const g=a.golpe,b=trafficSpec(a),{city}=t
  const sn=Math.sin(a.yaw),cs=Math.cos(a.yaw)
  const q={f:g.vx*sn-g.vz*cs,l:g.vx*cs+g.vz*sn,w:g.w}
  frenarDerrape(q,dt)
  g.vx=sn*q.f+cs*q.l;g.vz=sn*q.l-cs*q.f;g.w=q.w
  a.speed=Math.max(0,q.f)
  a.lean=damp(a.lean||0,clamp(q.l*.011,-.06,.06),9,dt)
  a.dive=damp(a.dive||0,clamp(-q.f*.004,-.024,.024),8,dt)
  if(len2(q.f,q.l)<.12 && Math.abs(q.w)<.1){
    g.vx=g.vz=g.w=0
    g.quieto+=dt
    if(g.quieto>g.espera)reincorporar(t,a)
    return
  }
  g.quieto=0
  const next={x:a.x+g.vx*dt,z:a.z+g.vz*dt,yaw:a.yaw+g.w*dt}
  for(const d of [-1.36,0,1.36]){
    const x=next.x+d*Math.sin(next.yaw),z=next.z-d*Math.cos(next.yaw)
    if(!city.collision(x,z,.86))continue
    const pared=paredCercana(city,x,z,.86)
    // Las farolas y los árboles se resuelven con su huella, más abajo.
    if(!pared && city.collision(x,z,.86,0,true)==null)continue
    if(!pared){g.vx=g.vz=g.w=0;return}
    const m=cuerpo(a)
    if(impulso(m,fijo,pared.nx,pared.nz,...pared.punto))Object.assign(g,{vx:m.vx,vz:m.vz,w:clamp(m.w,-3.4,3.4)})
    else g.w*=.5
    return
  }
  const hit=entersPlayer(t,a,next,'car',player,car,rider) || trafficConflict(t,a,next) || entersScenery(t,a,next)
  if(hit){
    const otro=hit.actor
    if((peaton(t,otro) && !otro.golpe || ciclista(t,otro)) && -(g.vx*hit.nx+g.vz*hit.nz)>umbralAtropello)
      return derribar(t,otro,g.vx,g.vz,a,hit)
    const m=cuerpo(a),libre=movible(t,otro),r=libre?cuerpo(otro):fijo
    const cierre=impulso(m,r,hit.nx,hit.nz,...puntoContacto(chassis(a,b),hit.obstacle))
    if(!cierre){g.w*=.5;return}
    Object.assign(g,{vx:m.vx,vz:m.vz,w:clamp(m.w,-3.4,3.4)})
    if(libre && cierre>.7)soltar(t,otro,r)
    return
  }
  rollWheels(a,b,q.f*dt,q.l*dt,g.w*dt)
  a.odometer=(a.odometer||0)+q.f*dt
  a.x=next.x;a.z=next.z;a.yaw=next.yaw
}

const transitable=e=>!e.road.foot && !e.road.parking && !e.road.private && !isPaseo(e.road) &&
  e.road.width>=4.2 && e.road.hw!=='track'

// Retomar la calle más próxima. Si es de doble sentido, seguir hacia
// donde haya quedado mirando el morro.
function reincorporar(t,a){
  a.golpe=null
  a.hazards=false
  a.speed=a.stuck=0
  let e=a.e
  if(!e)return
  if(nearest(a.x,a.z,e.a,e.b).d>e.road.width*.5+1.5)
    e=t.city.net.nearest?.(a.x,a.z,{drive:true,radius:25,filter:transitable})?.e||e
  if(e!==a.e){a.e=e;a.reverse=e.road.oneway?false:Math.cos(a.yaw-e.yaw)<0}
  else if(!e.road.oneway && Math.cos(a.yaw-e.yaw)*(a.reverse?-1:1)<-.2)a.reverse=!a.reverse
  a.service=null
  situar(a)
  a.rejoin=true
  a.desviado=0
}

// Tras un golpe la distancia recorrida del tramo ya no vale.
function situar(a){
  const {t}=nearest(a.x,a.z,a.e.a,a.e.b),k=a.reverse?1-t:t
  a.dist=clamp(k*a.e.len,0,a.e.len-.001)
}

// Volver al centro del carril con un radio de giro real. El recorrido
// normal corrige la posición en décimas y parecería un salto lateral.
export function volverAlCarril(a,dt){
  a.desviado+=dt
  const vista=5.4+a.speed*.6,resto=a.dist+vista-a.e.len
  const [u,v]=resto>0 && a.choice?lanePoint({...a.choice,dist:Math.min(resto,a.choice.e.len),side:1},false):
    lanePoint({...a,dist:Math.min(a.e.len,a.dist+vista)},false)
  const desvio=angle(Math.atan2(u-a.x,a.z-v)-a.yaw)
  // Si no cabe el giro hacia delante, recular con el volante al revés
  // y volver a intentarlo desde más atrás.
  if(a.stuck>1.4 && !(a.recula>0)){a.recula=1.7;a.stuck=0}
  if(a.recula>0){
    a.recula-=dt
    a.speed=0
    const d=1.15*dt,yaw=a.yaw+Math.sign(desvio)*Math.min(Math.abs(desvio),.2*d)
    return {x:a.x-Math.sin(yaw)*d,z:a.z+Math.cos(yaw)*d,yaw,travel:-d}
  }
  const giro=clamp(desvio,-.21*a.speed*dt,.21*a.speed*dt)
  const yaw=a.yaw+giro,h=a.yaw+giro*.5
  const x=a.x+Math.sin(h)*a.speed*dt,z=a.z-Math.cos(h)*a.speed*dt
  const [p,q]=lanePoint(a,false),rumbo=a.e.yaw+(a.reverse?Math.PI:0)
  const lateral=(x-p)*Math.cos(rumbo)+(z-q)*Math.sin(rumbo)
  if(Math.abs(lateral)<.2 && len2(x-p,z-q)<1.2 && Math.abs(angle(rumbo-yaw))<.1)a.rejoin=false
  const k=nearest(x,z,a.e.a,a.e.b).t,avance=a.reverse?1-k:k
  if(avance<1)a.dist=clamp(avance*a.e.len,0,a.e.len-.001)
  return {x,z,yaw}
}

// Al rozar una fachada la pared absorbe el movimiento perpendicular.
// Para el deslizamiento paralelo, el mismo límite de roce que al chocar.
function rozarPared(city,g,next,dt,punta,radio){
  if(!city.buildingAt)return false
  const x=next.x+punta*g.dx,z=next.z+punta*g.dz,r=punta?g.ancho:radio
  const pared=paredCercana(city,x,z,r)
  if(!pared)return false
  g.pared=g.reservaBrazos=true
  const {nx,nz,punto}=pared
  const normal=-(nx*g.vx+nz*g.vz)
  if(normal<=0)return false
  const tangente=nz*g.vx-nx*g.vz
  const queda=tangente-clamp(tangente,-agarre*normal,agarre*normal)
  if(Math.abs(queda)<.12)return false
  // Continuar sólo la fracción del paso que queda desde el contacto.
  // Dejar una décima de milímetro de holgura al seguir el muro.
  const falta=r-(x-punto[0])*nx-(z-punto[1])*nz
  const tiempo=clamp((falta+.0001)/normal,0,dt)
  const vx=nz*queda,vz=-nx*queda
  next.x+=(vx-g.vx)*tiempo
  next.z+=(vz-g.vz)*tiempo
  g.vx=vx
  g.vz=vz
  return !city.collision(next.x,next.z,radio) && cabeTendido(city,next.x,next.z,g.dx,g.dz,g.ancho)
}

// Caída, arrastre y vuelta a ponerse en pie.
function caer(t,a,dt,player,car,rider){
  const g=a.golpe,{city}=t
  g.alto=Math.max(0,g.alto+g.vy*dt-4.905*dt*dt)
  g.vy=g.alto?g.vy-9.81*dt:0
  if(g.sube){
    g.sube=Math.min(1,g.sube+dt/1.55)
    g.ang=Math.PI*.5*(1-smooth(.12,.94,g.sube))
    if(g.sube===1)levantado(a)
    return
  }
  const previo=g.ang,juntoAlMuro=g.pared
  g.ang=Math.min(Math.PI*.5,g.ang+g.ritmo*dt)
  arrastrar(g,g.alto?0:6.4,dt)
  if(!g.vx && !g.vz){
    if(g.alto)return
    g.quieto+=dt
    if(g.quieto>g.espera && !encima(a,car))g.sube=1e-6
    return
  }
  const next={x:a.x+g.vx*dt,z:a.z+g.vz*dt,yaw:a.yaw}
  const radio=a.regreso?radioVecino:.3
  const centro=city.collision(next.x,next.z,radio)
  const punta=centro?0:puntaBloqueada(city,next.x,next.z,g.dx,g.dz,g.ancho)
  const bloqueado=(centro||punta) && !rozarPared(city,g,next,dt,punta,radio)
  if(bloqueado || entersPlayer(t,a,next,a.retomar?'stroller':'walker',player,car,rider)){
    // Si el muro ha detenido el cuerpo, dar al coche un paso para
    // reservar el espacio que ocupará al seguir inclinándose.
    if(g.pared && !juntoAlMuro)g.ang=previo
    g.vx=g.vz=0
    return
  }
  a.x=next.x;a.z=next.z
}

// Inclinación de la bici o el patinete, compartida con el jugador. El
// manillar llega al suelo antes de los noventa grados.
const volcado=1.24
function inclinar(g,dt,tiempo){
  if(g.sube){
    g.sube=Math.min(1,g.sube+dt/tiempo)
    g.ang=volcado*(1-smooth(.1,.95,g.sube))
  }else g.ang=Math.min(volcado,g.ang+(1.2+5*g.ang)*dt)
}
function tumbar(a,g,dt){
  // El balanceo positivo inclina hacia la izquierda.
  a.lean=-g.lado*g.ang
  a.speed=0
  a.steer=damp(a.steer,g.lado*.4*Math.sin(g.ang),6,dt)
  if(a.cycle){
    a.cycle.apoyo=0
    a.cycle.suelo=a.cycle.paso=null
  }
}

function volcar(t,a,dt,player,car,rider){
  const g=a.golpe,{city}=t
  inclinar(g,dt,1.4)
  if(!g.sube){
    arrastrar(g,5.2,dt)
    if(!g.vx && !g.vz){
      g.quieto+=dt
      if(g.quieto>g.espera && !encima(a,car))g.sube=1e-6
    }else{
      const next={x:a.x+g.vx*dt,z:a.z+g.vz*dt,yaw:a.yaw}
      if(city.collision(next.x,next.z,.45) || t.hitCar(next.x,next.z,.6) && !t.hitCar(a.x,a.z,.6) ||
        entersPlayer(t,a,next,'rider',player,car,rider)){g.vx*=-.12;g.vz*=-.12}
      else{a.x=next.x;a.z=next.z}
    }
  }
  tumbar(a,g,dt)
  if(g.sube===1){
    const via=trackNear({city,walker:a})
    if(via)Object.assign(a,{e:via.e,reverse:via.reverse,dist:via.t*via.e.len,next:null,buscar:true})
    else{
      const {t:k}=nearest(a.x,a.z,a.e.a,a.e.b)
      a.dist=(a.reverse?1-k:k)*a.e.len
    }
    a.lean=0
    a.golpe=null
  }
}

// El jugador también se cae si se estrella sobre dos ruedas. Elige el
// lado con sitio para el cuerpo y conserva un pequeño rebote.
export const umbralCaida=4.2
export function caerse(sim,s,v){
  const p=sim.walker
  const libre=lado=>!sim.city.collision(...offset([p.x,p.z],lado*1.15,0,p.yaw),.3)
  const lado=s.steer<-.02?-1:1
  s.golpe={lado:libre(lado) || !libre(-lado)?lado:-lado,v:-.09*v,ang:0,quieto:0,sube:0}
  s.lane=null
}
// Avance hacia atrás durante el rebote. Al acelerar se levanta antes.
export function levantarse(s,dt,input){
  const g=s.golpe
  inclinar(g,dt,.95)
  tumbar(s,g,dt)
  g.v-=clamp(g.v,-2.6*dt,2.6*dt)
  if(!g.sube && g.ang===volcado){
    g.quieto+=dt
    if(g.quieto>1.1 || g.quieto>.25 && (input.forward || input.right))g.sube=1e-6
  }
  if(g.sube===1){
    s.golpe=null
    s.lean=s.steer=0
    s.bank={value:0,velocity:0}
  }
  return g.v*dt
}

// Quien cae se separa de la bici o el patinete. Al incorporarse vuelve
// junto al cuadro, donde coincide con la postura de apoyo.
export function jinete(a,casco){
  const g=a.golpe,k=Math.sin(g.ang/volcado*Math.PI*.5),rumbo=a.yaw+g.lado*1.3
  const [x,z]=offset([a.x,a.z],g.lado*.62*k,-.12*k,a.yaw)
  const vuelo=g.sube?0:.16*Math.sin(Math.PI*g.ang/volcado)
  return {x,y:a.y,z,yaw:a.yaw,style:a.style,phase:0,gait:0,speed:0,casco,
    golpe:{ang:g.ang/volcado*Math.PI*.5,alto:vuelo,rumbo,sentido:-1,sube:g.sube}}
}

// El autobús sigue la calzada: pierde velocidad según lo que empuja,
// pero ni el golpe ni el peso de un turismo le cambian el rumbo.
export function embestir(sim,c,candidata){
  const t=sim.traffic
  if(!t?.golpes || t.enabled===false)return
  const hit=coachStrike(t,candidata,c,a=>movible(t,a))
  if(!hit)return
  const sn=Math.sin(c.yaw),cs=Math.cos(c.yaw),vx=sn*c.speed,vz=-cs*c.speed
  const cierre=-(vx*hit.nx+vz*hit.nz)
  const b=design(c),largo=b.end-b.start+(c.articulated?trailer.end-trailer.start:0)
  const masa=118*largo*b.width*2.95
  if(hit.hit==='pedestrian'){
    if(cierre<umbralAtropello || hit.actor.golpe?.rumbo!=null)return
    derribar(t,hit.actor,vx,vz,c,hit)
    avisar(sim,t)
    c.speed*=masa/(masa+pesoPeaton)
    return {persona:true,cierre}
  }
  if(cierre<umbralChoque)return
  const a={x:c.x,z:c.z,vx,vz,w:0,im:1/masa,ii:0},q=cuerpo(hit.actor)
  if(!impulso(a,q,hit.nx,hit.nz,...puntoContacto(hit.part,hit.obstacle)))return
  if(soltar(t,hit.actor,q))sim.event?.('pito')
  c.speed=a.vx*sn-a.vz*cs
  return {cierre}
}

function avisar(sim,t){
  if(sim.time-(t.avisoGolpe??-9)<=4)return
  t.avisoGolpe=sim.time
  sim.announce?.('Has derribado a alguien · Frena ante los peatones')
}

function arrastrar(g,roce,dt){
  const v=len2(g.vx,g.vz),k=v?Math.max(0,1-roce*dt/v):0
  g.vx*=k;g.vz*=k
}
const encima=(a,car)=>len2(a.x-car.x,a.z-car.z)<2.9 && Math.abs(car.speed)>.3

function levantado(a){
  a.golpe=null
  a.gait=0
  if(a.e)situar(a)
}

// Recoger la zancada con el giro del cuerpo, también cuando el muro
// lo detiene durante un paso. Los espejos leen la misma postura.
function prepararCaida(city,a,car){
  const g=a.golpe,paso=g.paso
  if(paso){
    if(g.ang>=1.31)g.paso=null
    else{
      const k=1-smooth(.37,1.31,g.ang)
      paso.gait=paso.inicial*k
      paso.speed=paso.velocidad*k
    }
  }

  // Para la postura, usar la misma esquina redondeada que en el
  // choque. No aplicar otro impulso ni recalcular si ambos se paran.
  const borde=g.paragolpes
  g.paragolpes=null
  if(!car || distintoNivel(city,a,car))return
  const dx=a.x-car.x,dz=a.z-car.z
  if(!car.bus && dx*dx+dz*dz>21)return
  const forma=car.bus?null:roadBody(car)
  if(forma && borde?.forma===forma && dx===borde.dx && dz===borde.dz && car.yaw===borde.yaw){
    g.paragolpes=borde
    return
  }
  const alcance=1.3,centro=person(a,alcance)
  let cerca=null
  if(forma)cerca=contact(centro,chassis(car,forma))
  else for(const parte of vehicleParts(car,true)){
    const q=contact(centro,parte)
    if(q && (!cerca || q.gap<cerca.gap))cerca=q
  }
  if(cerca){
    const {nx,nz,gap}=cerca,d=gap+alcance
    g.paragolpes={nx,nz,d,cerca:1-smooth(.3,.6,d),forma,dx,dz,yaw:car.yaw}
  }
}

export function avanzarGolpes(t,dt,player,car,rider=null){
  if(!t?.golpes?.length)return
  // Un paso parcial evita que la carrocería atraviese a otra cuando la
  // llamada llega con el tiempo de un fotograma entero.
  const n=Math.max(1,Math.ceil(dt*120-1e-6)),h=dt/n
  for(let i=0;i<n;i++)for(let k=t.golpes.length-1;k>=0;k--){
    const a=t.golpes[k]
    // Quien ha salido de la calle por lejanía deja de moverse a ciegas.
    if(!vecino(t,a)){
      if(!t.enabled)continue
      if(!t.cars.includes(a) && !t.peds.includes(a) && !t.riders.list.includes(a) && !paseante(t,a))a.golpe=null
    }
    const g=a.golpe
    if(g)(g.rueda?volcar:g.rumbo!=null?caer:deslizar)(t,a,h,player,car,rider)
    if(i===n-1 && a.golpe?.rumbo!=null)prepararCaida(t.city,a,car)
    if(!a.golpe)t.golpes.splice(k,1)
  }
}

// El plano del cuerpo y de la sombra es el del pavimento. Basta con
// medirlo mientras cambia el punto de apoyo, una vez por fotograma.
function girarSuelo(p,rumbo,angulo){
  const m=mulLocal(pose(p.x,p.y,p.z,rumbo,angulo),pose(0,0,0,-rumbo))
  return mulLocal(m,pose(-p.x,-p.y,-p.z))
}

export function pendienteCaida(p,suelo){
  const {x,y,z,golpe:g}=p
  if(g.xSuelo===x && g.zSuelo===z && g.ySuelo===y)return
  g.xSuelo=x;g.zSuelo=z;g.ySuelo=y
  // Medir a lo largo y a lo ancho del cuerpo. Si un extremo está
  // sobre el bordillo, repartir la diferencia entre altura y giro.
  // Una planta distinta del edificio no sirve de apoyo.
  const u=Math.sin(g.rumbo),v=-Math.cos(g.rumbo)
  const nivel=(d,l)=>{
    const h=suelo(x+u*d-v*l,z+v*d+u*l)-y
    return Math.abs(h)<=.38?h:0
  }
  const a=nivel(.6,0),b=nivel(-.6,0),c=nivel(0,.3),d=nivel(0,-.3)
  const largo=(a-b)/1.2,ancho=(c-d)/.6
  const dx=u*largo-v*ancho,dz=v*largo+u*ancho,h=len2(dx,dz)
  g.resalte=clamp(.5*Math.max(a+b,c+d),0,.085)
  g.plano=null
  if(h<.003 && g.resalte<.003)return
  g.cuesta=Math.atan2(dx,-dz)
  g.pendiente=Math.atan(Math.min(h,.34))
  g.plano=girarSuelo(p,g.cuesta,g.pendiente)
}

// Apartar el cuerpo y su sombra del coche mientras recoge los pies.
// Si hay una pared detrás, reservarle sitio también a ese lado.
export function separarPose(m,p){
  const {ang,paso,paragolpes,apoyoPared}=p.golpe
  if(!apoyoPared && !paragolpes)return
  const k=Math.sin(ang)
  let x=0,z=0
  if(paragolpes){
    // Mientras recoge el pie, hacer sitio para la zancada. En el
    // suelo y al incorporarse basta con apartar la cadera unos cm.
    const margen=paso?.51:.66
    let d=Math.max(0,margen-paragolpes.d)
    if(paso)d*=paso.gait*smooth(0,.072,k)
    else{
      d=Math.min(mix(.086,.048,k),d)*smooth(0,.1,k)
      if(!p.golpe.sube)d*=smooth(1.31,1.56,ang)
    }
    x=d*paragolpes.nx
    z=d*paragolpes.nz
  }
  if(apoyoPared){
    const {punto,nx,nz}=apoyoPared
    const d=(p.x-punto[0])*nx+(p.z-punto[1])*nz
    const f=clamp(radioBrazos-d,0,radioBrazos-p.golpe.ancho)*smooth(0,.177,k)
    const hacia=Math.min(0,nx*x+nz*z+Math.max(0,d+f-(paso?.5:.405)))
    x+=(f-hacia)*nx
    z+=(f-hacia)*nz
  }
  m[12]+=x
  m[14]+=z
}

// Con el cuerpo tendido se dibuja girado alrededor de la cadera.
export function caidaPose(p){
  const g=p.golpe,k=Math.sin(g.ang)
  // Al rodar, los hombros terminan paralelos al suelo. Tomar el giro
  // más corto desde la orientación que llevaba al caminar.
  const delta=p.yaw-g.rumbo
  // Al levantarse, esperar a que el peso vuelva a los pies para girar.
  const cerca=g.paragolpes?.cerca||0
  const giro=delta-angle(2*delta)*.5*smooth(0,g.sube?mix(.66,.185,cerca):.92,k)
  const altura=.93*Math.cos(g.ang)+.17*k
  const base=pose(p.x,p.y+g.alto+altura,p.z,g.rumbo,g.sentido*g.ang)
  separarPose(base,p)
  const raiz=mulLocal(base,pose(0,-.93,0,giro))
  // De pie, mantener la vertical. Al caer, adaptarse a la pendiente.
  if(!g.plano || g.ang>=.84)return raiz
  return mulLocal(girarSuelo(p,g.cuesta,g.pendiente*(smooth(0,.84,g.ang)-1)),raiz)
}

export function caidaPostura(body,p,placeHips,root){
  const g=p.golpe,k=Math.sin(g.ang),vuelo=smooth(0,.25,g.alto)
  const bocaAbajo=g.sentido*Math.cos(p.yaw-g.rumbo)<0
  body.caida=true
  // Junto al coche, estirar antes las piernas para no meter la rodilla
  // en la carrocería al recuperar el rumbo del paseo.
  const limitado=g.paragolpes?g.paragolpes.cerca*smooth(.12,.58,g.sube):0
  const manos=[],sube=Math.sin(Math.PI*g.sube)*mix(1,.417,limitado)
  const t=g.paso?smooth(0,1.19,g.ang):1
  const frente=g.paso?.frontal||0
  const suelo=smooth(.74,.99,k)*(1-vuelo)*(1-smooth(.09,.38,g.sube))
  // De espaldas, empujar el suelo, recoger los talones y llevar el peso
  // hacia delante antes de extender las piernas.
  const plantar=bocaAbajo?0:smooth(.1,.36,g.sube)*(1-smooth(.72,.94,g.sube))
  const brazos=bocaAbajo?0:smooth(.21,.50,g.sube)*(1-smooth(.61,.93,g.sube))
  const alzar=bocaAbajo?0:smooth(.16,.48,g.sube)*(1-smooth(.52,.91,g.sube))
  const empuje=smooth(.04,.31,g.sube)*(1-smooth(.32,.54,g.sube))
  for(const [i,f] of body.feet.entries()){
    const s=i?1:-1
    f.x=mix(f.x,s*(.12+.09*k),t)
    // Recoger una rodilla en el aire y estirar las piernas al apoyar.
    const recogido=bocaAbajo?.14:i?-.16:.01
    const extendido=bocaAbajo?(i?-.018:-.043):(i?.028:.049)
    f.z=mix(f.z,mix(recogido,extendido,suelo)*k,t)
    f.y=mix(f.y,.087+mix(i?.18:.066,i?.047:.018,suelo)*k,t)
    f.yaw=mix(f.yaw,s*(bocaAbajo?1.31+.22*suelo:.68)*k,t)
    f.pitch=mix(f.pitch,-.4*k,t)
    f.roll*=1-t
    // El pie que avanza contra el vehículo se recoge primero.
    if(frente){
      const peso=smooth(.04,.28,-frente*f.z)
      f.z*=1-smooth(0,.29,g.ang)*peso
      f.pitch-=frente*peso*.31*smooth(0,.1,g.ang)*(1-smooth(.14,.41,g.ang))
    }
    if(plantar){
      f.y=mix(f.y,.54-.21*smooth(.4,.61,g.sube),plantar)
      f.z=mix(f.z,.107+.078*smooth(.34,.61,g.sube),plantar)
      f.yaw=mix(f.yaw,s*.18,plantar)
      // Nivelar las dos suelas durante el giro para ponerse de pie.
      const c=Math.cos(f.yaw),r=Math.sin(f.yaw)
      const x=root[1]*c+root[9]*r,z=root[9]*c-root[1]*r
      f.pitch=mix(f.pitch,Math.atan2(z,root[5]),plantar)
      f.roll=-Math.atan2(x,Math.hypot(root[5],z))*plantar
      f.y-=plantar*f.x*root[1]/Math.max(.4,root[5])
    }
    f.clearance=1
    const delante=bocaAbajo && i
    const y=bocaAbajo?mix(delante?.45:.203,.28,empuje):.203-.2*empuje
    const z=bocaAbajo?-.081-.24*empuje-.05*vuelo:.062-.18*vuelo-.55*brazos+.163*empuje
    // Mantener el codo separado del eje hombro-muñeca incluso en vuelo.
    const pole=bocaAbajo?[s*.89,delante?-.73:-.18,.81]:[s*.89,-.09-.74*brazos,-.92]
    manos.push({weight:Math.max(k,brazos),shape:'open',pole,
      pos:[s*(.403+.121*vuelo-.092*brazos),y+.18*vuelo,z],
      up:[s*.28,delante?1:-1,-brazos],across:[1,0,0]})
  }
  body.sway*=1-k
  const a=body.feet[0].hip,b=body.feet[1].hip
  const pelvis=t<1?(1-t)*Math.atan2(b[2]-a[2],b[0]-a[0]):0
  body.height=placeHips(body.feet,mix(body.height,.93,k)-.17*sube,body.sway,pelvis)
  const apoyo=bocaAbajo?(p.casco?.065:.048):.008
  return {hands:manos,twist:.04*k,lean:apoyo*k+(bocaAbajo?.053:-.48)*sube-.72*alzar,
    tilt:.04*k,nod:p.casco && bocaAbajo?.31*k:-.18*alzar,glance:.75*suelo*(bocaAbajo?1:-.5)}
}

// Proyectar el contorno sobre la vertical. En el calzado liso basta
// con las elipses de la suela. En el detallado mandan el talón, la
// parte ancha de la planta y la puntera, también al girar de lado.
function apoyoZapato(pie,suela){
  const x=Math.abs(pie[1]),y=pie[5],z=pie[9]
  if(!suela)return Math.min(-.086*y+.079*z-.026*x,-.087*y+.054*z-.049*x,
    -.087*y-.124*z-.06*x,-.086*y-.188*z-.036*x,-.072*y-.208*z-.025*x)
  let bajo=Infinity
  for(const a of suela)bajo=Math.min(bajo,a[0]*y+a[4]*z-len2(a[1]*x,a[2]*z))
  return bajo
}

// Durante la incorporación, la rodilla necesita algo más de espacio
// bajo la cadera mientras se recoge la pierna.
export function apoyarCaida(root,body,p,suela){
  const g=p.golpe,k=Math.sin(g.ang)
  const cadera=.16+.064*Math.cos(g.ang)+.03*Math.sin(Math.PI*g.sube)
  let suelo=root[13]+body.height*root[5]-cadera*k
  for(const f of body.feet){
    const pie=mulLocal(root,pose(f.x,f.y,f.z,f.yaw,f.pitch,f.roll))
    suelo=Math.min(suelo,pie[13]+apoyoZapato(pie,suela))
  }
  // Al inicio conservar la altura del paso. Corregir antes la suela
  // que toca el suelo que la que aún se está recogiendo.
  const dy=p.y+g.alto-suelo
  root[13]+=dy*(g.paso?smooth(0,dy<0?.208:.083,g.ang):1)
}

// El pecho sube antes de que los brazos vuelvan a los costados. Usar
// la vertical del mundo en los ejes del pecho para apoyar las palmas
// sobre el suelo, también cuando el cuerpo ha girado al caer.
export function apoyarManos(torso,body,p){
  // Llevar la normal del paragolpes al sistema de coordenadas del
  // pecho antes de resolver los codos y las muñecas.
  const borde=p.golpe.paragolpes
  if(borde){
    const {nx,nz,d}=borde
    body.limite={
      x:torso[0]*nx+torso[2]*nz,y:torso[4]*nx+torso[6]*nz,z:torso[8]*nx+torso[10]*nz,
      d:d+(torso[12]-p.x)*nx+(torso[14]-p.z)*nz}
  }
  const z=torso[9]
  const inicio=p.golpe.sube?.17:.375
  if(z<=.61 && z>=-inicio)return
  const x=torso[1],y=torso[5],g=p.golpe
  const apoyo=(z>0?smooth(.61,.91,z):smooth(inicio,.9,-z))*(1-smooth(.03,.24,g.alto))
  for(const {pos,up,across} of body.hands){
    const lado=Math.sign(pos[0])
    const altura=torso[13]-p.y-g.alto+x*pos[0]+y*pos[1]+z*pos[2]
    // Si aún está lejos, no tirar del brazo más allá de su alcance.
    pos[2]+=clamp((.063-altura)/z,-.34,.235)*apoyo
    up[2]=mix(up[2],-(x*up[0]+y*up[1])/z,apoyo)
    // En cada mano el eje X apunta hacia fuera. Al apoyar, hacia arriba.
    across[0]=mix(1,lado*x,apoyo)
    across[1]=apoyo*lado*y
    across[2]=apoyo*lado*z
  }
}
