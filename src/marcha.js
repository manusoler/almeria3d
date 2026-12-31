import { angle, clamp, damp, len2, mix, offset, smooth, TAU, turn } from './math.js'

// Walking and sprinting share a distance clock. There are two contacts
// per cycle. The support time falls below half a cycle once running.
export const stride=speed=>.354+.207*clamp(speed,0,6.35)
export const cadence=speed=>Math.PI/stride(speed)
// Con poco recorrido del mando, reducir la distancia entre pisadas a
// la vez que el alcance de la pierna. La curva 1 - (1 - t)³ evita que
// al ir muy despacio cada apoyo dure varios segundos.
const pasoEntero=1.211,inicioPaso=.025
const pasoCorto=t=>t*(3-t*(3-t))
const duty=run=>mix(.551,.286,run)
const reach=run=>mix(.438,.166,run)
// La misma fracción del apoyo rige el peso de la huella y cuándo olvidarla.
const release=1.16
// Pivotes durante el giro y, por separado, los límites físicos de la suela.
const toe=-.196,heel=.072
const talon=.081,puntera=.209
const sinPaso=[0,0,0,false],enSuelo={jump:0,rise:0,tuck:0}
const gravity=9.81,soltarPie=.152,soltarSuelo=.192
// Altura libre sobre el terreno a partir de la cual la zancada queda
// fuera del alcance de los peldaños. Un saliente aún puede quedar detrás.
const libreEnVuelo=.466
// Los desniveles mayores quedan fuera del ajuste de la zancada.
const altoPeldaño=.28

export function locomotion(p){
  return p.motion??={
    phase:0,speed:0,run:0,corto:0,forward:0,pendiente:0,escalon:0,bank:0,head:0,direction:0,ground:p.y,
    vistaFija:false,giroPaso:0,air:0,ajusteY:0,kick:1,land:0,landing:1,impact:0,contact:0,brace:0,locks:[null,null]
  }
}

export function takeOff(p,ground){
  if(p.jump>.001 || p.vy>0 || p.airY!=null)return false
  launch(p,locomotion(p),3.79,ground)
  return true
}

// La huella puede retener el tobillo mientras el cuerpo frena o gira.
// Medir sólo la corrección, en los ejes de la zancada, antes de soltarla.
function soltarHuella(p,m,s,i){
  if(!m.locks[i])return null
  const tobillo=()=>pisada(p,s,p.gait||0,m.run,enSuelo,0,null,true,m.giroPaso||0)
  const pie=tobillo()
  m.locks[i]=null
  const libre=tobillo()
  return {x:pie.x-libre.x,z:pie.z-libre.z,yaw:pie.yaw-libre.yaw}
}

function launch(p,m,impulse,ground,dx=0,dz=0){
  // Al perder pie ya se ha avanzado un paso de simulación. Reconstruir
  // el último apoyo en la posición anterior, aunque nadie lo dibujara.
  const antes=impulse?p:{...p,x:p.x-dx,z:p.z-dz}
  m.saliente=null
  m.origen=null
  if(ground){
    const pie=s=>soles(antes,s,p.gait||0,m.run,enSuelo,0,ground)
    m.origen={pies:[pie(-1),pie(1)],suelo:clamp(m.ground-p.y,-.014,.014),escalon:m.escalon}
    if(!impulse && (dx || dz)){
      const distancia=len2(dx,dz)
      m.saliente={x:p.x-.5*dx,z:p.z-.5*dz,u:dx/distancia,v:dz/distancia,h:m.ground}
    }
  }
  // Conservar la flexión si se encadenan dos saltos. Si un pie se
  // estaba recogiendo, llevarlo con el cuerpo, sin anclarlo al suelo.
  m.flexion=m.land
  if(p.stance)p.stance.salida={x:antes.x,z:antes.z,rumbo:p.yaw+(m.giroPaso||0)}
  m.despegue=m.locks[0] || m.locks[1]?
    [soltarHuella(antes,m,-1,0),soltarHuella(antes,m,1,1)]:null
  p.vy=impulse
  p.airY=p.y
  m.air=0
  m.landing=1
  m.salidaY=p.y
  m.impulse=impulse
  // The knee is already driving forward while the heel is still up.
  // Preserve the leading leg and unwind towards its next heel strike.
  m.kick=Math.cos(p.phase+.48+.565*m.run)>=0?1:-1
  m.departure=p.phase
  m.touchdown=p.phase+angle((m.kick>0?0:Math.PI)-p.phase)
  // Hacia atrás se aterriza con la pierna que queda detrás de la
  // rodilla levantada. Conservar el reloj del pie que recibe el peso.
  if(m.vistaFija && Math.cos(m.direction)<0)m.kick=-m.kick
}

export function accelerate(p,input,dir,dt){
  const m=locomotion(p)
  const active=len2(input.forward,input.right), length=Math.max(1,active)
  const speed=input.run?5.89:2.08
  // Sólo adaptamos el paso a una velocidad solicitada pequeña. Una
  // frenada o un cambio de sentido a fondo también pasan por cero.
  const meta=active*speed,leve=meta>inicioPaso && meta<pasoEntero
  if(leve || m.corto){
    m.corto=damp(m.corto||0,leve?1:0,leve?16:6.9,dt)
    if(m.corto<.0001)m.corto=0
  }
  const f=input.forward/length,r=input.right/length
  const vx=(Math.sin(dir)*f+Math.cos(dir)*r)*speed
  const vz=(-Math.cos(dir)*f+Math.sin(dir)*r)*speed
  const inAir=p.airY!=null && (m.air>.209 || p.speed>2.065)
  const brake=p.vx*(vx-p.vx)+p.vz*(vz-p.vz)<-.01
  // Bound the *vector* impulse. Reversing while airborne mustn't erase
  // the velocity imparted by the last supporting step.
  const cap=inAir?(active>.01?2.287:.32):brake?13.52:input.run?10.645:8.925
  const k=Math.min(1-Math.exp(-16.38*dt),dt*cap/(len2(vx-p.vx,vz-p.vz)||.001))
  p.vx+=(vx-p.vx)*k
  p.vz+=(vz-p.vz)*k
  return meta>inicioPaso?Math.atan2(vx,-vz):null
}

function vertical(p,target,m,dt,event,ground,dx,dz){
  if(p.airY==null && m.ground-target>.289 && p.y>target+.25){
    // Step off a ledge. Short stairs are followed by the planted feet.
    launch(p,m,0,ground,dx,dz)
  }
  m.ground=target
  m.landing+=dt
  if(p.airY!=null){
    const alto=p.y+(m.ajusteY||0)
    m.air+=dt
    p.airY+=p.vy*dt-.5*gravity*dt*dt
    p.vy-=gravity*dt
    // Predict the remaining flight against the actual landing level. A
    // step down needs an extension, without the tuck of a deliberate leap.
    const height=Math.max(0,p.airY-target)
    const falta=(p.vy+Math.sqrt(p.vy*p.vy+2*gravity*height))/gravity
    const t=m.air/(m.air+falta)
    // Un peldaño puede adelantar de golpe la previsión de aterrizaje.
    // Filtrar sólo la extensión de las piernas. El reloj sigue en tiempo real.
    const previo=(m.remaining||0)-dt
    m.remaining=m.air===dt || !falta || Math.abs(previo-falta)<.00001?falta:
      Math.min(falta*1.6+.012,damp(previo,falta,18,dt))
    p.phase=mix(m.departure,m.touchdown,smooth(.08,.84,t))
    if(p.airY<=target && p.vy<0){
      p.y=target
      m.impact=clamp(-p.vy/4,.125,1.52)
      m.landing=0
      event('land',m.impact)
      if(p.stance?.salida)p.stance=null
      p.airY=null
      p.jump=p.vy=0
    }else{
      p.jump=height
      p.y=Math.max(target,p.airY)
    }
    // Si al subir nos recibe un escalón más alto que la trayectoria,
    // completar ese ascenso con las rodillas, sin mover al jugador.
    m.ajusteY=clamp(alto+dt*4.01-p.y,-.163,0)
    if(m.despegue && (m.air>=soltarPie || p.airY==null))m.despegue=null
    if(m.origen && m.air>=soltarSuelo)m.origen=null
  }else{
    p.jump=p.vy=0
    p.y=damp(p.y,target,42,dt)
    if(m.origen)m.origen=null
    const borde=m.saliente
    if(borde && (m.landing>1.3 || len2(p.x-borde.x,p.z-borde.z)>1.3))m.saliente=null
    if(m.ajusteY){
      m.ajusteY=damp(m.ajusteY,0,24,dt)
      if(m.ajusteY>-.0001)m.ajusteY=0
    }
  }
  // Compliant landing. Almost all the downward impulse is absorbed
  // during the first 90 ms, with a slower rise after the knees flex.
  m.land=p.airY!=null?m.flexion*(1-smooth(0,soltarPie,m.air)):
    m.impact*smooth(0,.086,m.landing)*(1-smooth(.086,.346,m.landing))
}

function plant(p,m,s,index,prev,conveyor){
  const shift=s<0?.5:0,phase=p.phase/TAU+shift,cycle=Math.floor(phase)
  const u=phase-cycle,support=duty(m.run)
  // En un paso corto la huella de salida permite anticipar el bordillo
  // incluso después de levantar el pie. Al posar el talón se renueva.
  const minimo=m.corto ? .049 : .315
  if(conveyor || p.airY!=null || m.speed<minimo || !m.corto && u>=support*release){
    m.locks[index]=null
    return false
  }
  if(u>=support)return false
  const start=cycle!==Math.floor(prev/TAU+shift)
  if(start || !m.locks[index]){
    // Tomar la postura que se va a dibujar, incluido el paso lateral.
    // Eliminar primero la huella anterior por si se ha saltado un apoyo.
    m.locks[index]=null
    const f=soles(p,s,p.gait,m.run,flight(p),0,null,true)
    const [x,z]=offset([p.x,p.z],f.x,f.z,p.yaw)
    m.locks[index]={x,z,yaw:p.yaw+f.yaw}
  }
  return start
}

// Con la vista fija las piernas pueden avanzar de lado. Si el ángulo
// supera 90° es más cómodo retroceder. Dar margen al giro que ya ha
// empezado para que una oscilación de la palanca no invierta la zancada.
function pasoLateral(m,direccion,giro,dt){
  let destino=0
  if(direccion){
    const limite=Math.PI/2+.31*Math.sign(direccion*m.giroPaso)
    const avance=Math.abs(direccion)>limite?direccion-Math.sign(direccion)*Math.PI:direccion
    destino=clamp(avance,-Math.PI/2,Math.PI/2)*smooth(.028,.091,m.speed)
  }
  // Al girar la cámara, la cadera acompaña solo parte del giro.
  const desde=(m.giroPaso||0)-clamp(giro,-10.51,10.51)*dt*.55
  const cambio=damp(desde,destino,17,dt)-desde
  const lateral=clamp(desde+clamp(cambio,-4*dt,4*dt),-1.6,1.6)
  return Math.abs(lateral)>.00001?lateral:0
}

// Resolves animation after collision, so pressing W against a wall
// doesn't keep playing footsteps or store up a sprint on release.
export function finishStep(p,dt,dx,dz,target,wish,dir,first,training,conveyor,indoor,event,ground){
  const m=locomotion(p),corto=m.corto||0
  const step=conveyor && p.jump<.08?len2(p.vx,p.vz)*dt:len2(dx,dz)
  const before=m.speed,previous=p.phase
  const intended=len2(p.vx,p.vz)
  p.speed=step/dt
  if(!conveyor && !training && !indoor && intended>p.speed+.0001){
    const loss=intended-p.speed
    if(loss>.76)m.contact=Math.min(1,loss*.273)
    p.vx=dx/dt
    p.vz=dz/dt
  }
  m.contact=Math.max(0,m.contact-dt*3.54)
  m.brace=damp(m.brace,m.contact,22,dt)
  const old=p.yaw
  if(!training){
    if(first)p.yaw=dir
    else if(wish!=null){
      const look=p.speed>.618?Math.atan2(p.vx,-p.vz):wish
      const giro=(1-.27*corto)*dt
      p.yaw+=clamp(angle(look-p.yaw)*(1-Math.exp(-16.77*giro)),-10.51*giro,10.51*giro)
    }
  }
  const yawRate=angle(p.yaw-old)/dt
  const direction=p.speed>mix(.263,.041,corto)?angle(Math.atan2(p.vx,-p.vz)-p.yaw):0
  const fija=first && !training && !conveyor && !p.bench
  // Al cambiar de vista terminar el paso antes de recoger los brazos.
  m.vistaFija=fija || m.vistaFija && Math.abs(angle(m.direction))>.023
  if(m.giroPaso || fija && Math.abs(direction)>.014){
    m.giroPaso=pasoLateral(m,fija?direction:0,yawRate,dt)
  }
  const relativo=direction-(m.giroPaso||0)
  // Al invertir la marcha, la velocidad pasa por cero antes de que
  // la cadera termine de girar. Guiar las piernas sin adelantar el pie
  // al otro lado del cuerpo en un solo paso de física.
  const orienta=turn(m.direction,relativo,23-9*corto,dt)
  const limite=dt*(first?10.51:3.8)
  m.direction+=clamp(orienta-m.direction,-limite,limite)
  m.speed=damp(before,p.speed,p.speed<before?13.51:16.87,dt)
  m.run=smooth(2.139,4.84,m.speed)
  const mirada=fija ? .12*Math.sin(direction) : clamp(angle((wish??p.yaw)-p.yaw)*.376,-.55,.55)
  m.head=damp(m.head,mirada,10,dt)
  m.bank=damp(m.bank,clamp(-yawRate*m.speed*.021,-.284,.284),8.78,dt)
  m.forward=damp(m.forward,clamp((before-m.speed)*.015/dt,-.164,.162),9.37,dt)
  // El desnivel del paso ya se conoce. Descartar los peldaños y
  // amortiguar la inclinación al entrar y salir de una cuesta.
  const rise=target-m.ground
  if(rise || m.pendiente){
    const pendiente=step>.001 && p.airY==null && !conveyor && Math.abs(rise)<step*.34?
      rise/step*Math.cos(relativo):0
    m.pendiente=damp(m.pendiente||0,clamp(pendiente,-.24,.24),11,dt)
    if(Math.abs(m.pendiente)<1e-5)m.pendiente=0
  }
  const altura=p.y
  vertical(p,target,m,dt,event,ground,dx,dz)
  // Una arista cambia la cota de los pies antes que la del tronco.
  // Al bajar hay que absorber el cambio antes del siguiente apoyo.
  if(m.escalon || Math.abs(rise)>Math.max(.027,step*.34)){
    if(p.airY!=null || m.landing<.096 || conveyor || Math.abs(rise)>altoPeldaño)m.escalon=0
    else{
      const desnivel=m.escalon+(altura-p.y)*.9
      m.escalon=clamp(damp(desnivel,0,desnivel>0?42:22,dt),-.117,.105)
      if(Math.abs(m.escalon)<.0001)m.escalon=0
    }
  }
  const ritmo=Math.min(1,m.speed/pasoEntero)
  p.gait=damp(p.gait,ritmo,16.3,dt)
  if(p.airY==null){
    const amplitud=corto?Math.max(.05,mix(1,pasoCorto(ritmo),corto)):1
    p.phase+=step*cadence(m.speed)/amplitud
  }
  const left=plant(p,m,-1,0,previous,conveyor),right=plant(p,m,1,1,previous,conveyor)
  // Al reanudar la marcha o invertir el sentido se abandona la postura
  // de reposo en el mismo tiempo, también con un mando analógico.
  const camina=corto && wish!=null?p.speed>inicioPaso:p.speed>.085 && (corto>.32 || p.speed>=m.speed)
  if(conveyor || training)p.stance=null
  else if(p.stance && (p.stance.release || p.airY!=null || p.speed>.48 || camina)){
    p.stance.release=(p.stance.release||0)+dt/soltarPie
    if(p.stance.release>=1)p.stance=null
  }else if(p.airY==null && p.speed<=.48 && !camina)settleFeet(p,dt,old)
  if((left || right || conveyor && Math.floor(previous/Math.PI)!==Math.floor(p.phase/Math.PI)) &&
      m.landing>.155 && p.speed>.29)event('step',p.speed)
  return step
}

function footPath(u,run,length){
  // La extensión del tobillo continúa al despegar la punta. El talón
  // alcanza su altura máxima antes que la rodilla al correr.
  const support=duty(run),lead=length*reach(run),t=u/support
  const angleIn=.224-.107*run,tip=(.69+.61*run)*smooth(.59-.019*run,1.18+.036*run,t)
  if(u<support)return [2*length*u-lead,0,angleIn*(1-smooth(0,.27-.054*run,t))-tip,true]

  // Conservar la velocidad del suelo en ambos extremos, sin lanzar la
  // pierna tan lejos que obligue a bajar la cadera para alcanzarla.
  const a=(u-support)/(1-support),arc=a*(1-a)
  const extra=2*length*(1-support)*arc*(1-2*a)*(1-(1.34+1.97*run)*arc)
  const z=mix(2*length*support-lead,-lead,smooth(0,1,a))+extra
  const curve=Math.sin(Math.PI*a),flex=(.141+.164*run)*curve
  const swing=run?Math.sin(Math.PI*(a+.39*run*arc)):curve
  const lift=(.056+.272*run)*swing*swing+(.031+.146*run)*curve*curve*a*a*a
  const pitch=mix(-tip,angleIn,smooth(.272,.95,a))-(.081+.073*run)*curve*curve
  // Durante el vuelo redondear el cambio de pivote de la punta al talón.
  const roll=(heel-toe)*.5*(Math.sqrt(pitch*pitch+flex*flex)-Math.abs(pitch))
  return [z,lift+roll,pitch,false]
}

function flight(p){
  const m=p.motion
  if(p.airY==null || !m?.air)return p.jump?{jump:smooth(0,.561,p.jump),rise:0,tuck:0}:enSuelo
  const rise=clamp(p.vy/3.79,-1,1)
  // Al correr de espaldas hace falta más tiempo para extender la
  // pierna. Si el suelo ha subido, terminar de abrirla antes de tocarlo.
  const carrera=m.impulse ? m.run : 0
  const estira=carrera && m.vistaFija ? .085*carrera*smooth(1.7,2.95,Math.abs(m.direction)) : 0
  const prepara=carrera && m.ground>m.salidaY+.065 ? .033*carrera : 0
  const jump=smooth(0,soltarSuelo,m.air)*smooth(prepara,.233+estira,m.remaining)
  const tuck=m.impulse?1-rise*rise:0
  return {jump,rise,tuck}
}

// When stopping or turning on the spot, move one foot at a time. Store
// the anchors in world coordinates, independent of the render frequency.
export function settleFeet(p,dt,oldYaw){
  if(!p.stance){
    const feet=[-1,1].map(s=>{
      const {x,z,yaw,pitch,lift}=soles(p,s,p.gait||0,p.motion?.run||0,flight(p),0,null,true)
      const [X,Z]=offset([p.x,p.z],x,z,oldYaw)
      return {x:X,z:Z,yaw:oldYaw+yaw,pitch,lift,s,giroPaso:p.motion?.giroPaso}
    })
    p.stance={feet}
  }
  const stance=p.stance
  if(!stance.move){
    let best=.032
    for(const f of stance.feet){
      const [x,z]=offset([p.x,p.z],.119*f.s,.037*f.s,p.yaw)
      const yaw=p.yaw+.097*f.s
      const score=len2(f.x-x,f.z-z)+(f.lift>0?.1+f.lift:0)+Math.abs(f.pitch)*.12+.071*Math.abs(angle(yaw-f.yaw))
      if(score>best){
        best=score
        // Basta un pequeño ajuste de tobillo si el pie ya está cerca.
        const peso=Math.min(1,score/.168)
        const span=clamp(.142+.237*score,.147,.236)+(p.motion?.corto ? .019 : 0)
        stance.move={f,from:{...f},x,z,yaw,t:0,peso,span}
      }
    }
  }
  const step=stance.move
  if(!step)return
  const {f,from,x,z,yaw,span}=step
  step.t+=dt
  const u=Math.min(1,step.t/span),t=smooth(0,1,u)
  f.x=mix(from.x,x,t)
  f.z=mix(from.z,z,t)
  f.yaw=from.yaw+angle(yaw-from.yaw)*t
  f.pitch=from.pitch*(1-t)-.141*step.peso*Math.sin(TAU*u)
  f.lift=from.lift*(1-t)+.058*step.peso*Math.sin(Math.PI*u)**2
  if(u===1){
    f.lift=f.pitch=0
    stance.move=null
  }
}

// Extremos de la zapatilla al girar (ropa.js). Los puntos de contacto
// de la suela y los límites de la puntera y el talón son distintos.
function apoyoSuela(level,dh,altura,continuo,pitch,largo,retroceso,corto){
  // Un resalte corto puede quedar entre las dos puntas de la zapatilla.
  if(continuo)return Math.max(altura,level(0))
  if(dh*pitch<=0)return altura
  // La suela ya está inclinada al despegar. Acotar la arista desde el
  // pivote sólo cuando el extremo alto cruza un escalón. Tres divisiones
  // dejan un margen de 2 cm para un escalón de 16 cm.
  const pivote=dh>0?heel:toe
  // Hacia atrás el pie gira casi en vertical. Conservar parte de la
  // altura del talón hasta que la puntera quede sobre el escalón.
  const tope=dh<0 && dh>=-altoPeldaño?mix(1.46,.7,retroceso):1.46
  const alto=Math.abs(dh),ratio=Math.tan(Math.min(tope,Math.abs(pitch)))
  let cerca=0,lejos=Math.min(largo,alto/ratio)
  // En un paso corto la suela queda a ras de suelo más tiempo. Mantener
  // la precisión al cambiar la presión de la palanca.
  const margen=lejos*ratio
  const cortes=corto || alto>altoPeldaño || margen>.08 ? 3 : margen>.04 ? 2 : margen>.02 ? 1 : 0
  for(let i=0;i<cortes;i++){
    const d=(cerca+lejos)*.5
    if(level(pivote+(dh>0?-d:d))>altura-alto*.5)lejos=d
    else cerca=d
  }
  return altura-cerca*ratio
}

// Entre dos alturas se busca el canto. Si toda la suela está al mismo
// nivel, basta comprobar el desnivel respecto al suelo del cuerpo.
function sobreEscalon(m,frente,talon,retroceso,vuelo){
  const desnivel=frente-talon
  if(desnivel>=.068)return desnivel<=altoPeldaño
  if(talon< -altoPeldaño || desnivel>.014)return false
  if(frente>.045)return true
  if(retroceso<=.2)return false
  if(talon<-.041 || m.escalon)return true
  return m.impulse && (vuelo || m.landing<.56) && Math.abs(m.ground-m.salidaY)>.068
}

// Buscar la arista sólo si la prolongación de la pisada alcanza
// otro peldaño. El pie gana altura al acercarse a él o la pierde al salir.
function alturaBorde(level,z,d,base,minimo){
  // Dos cortes sitúan el canto a 1, 3, 5 o 7 octavos de la punta.
  // Parar si hasta el borde más cercano queda por debajo de la suela.
  if(base+altoPeldaño*.875<=minimo)return base
  const alto=level(z+d)
  if(alto-base<.068 || alto-base>altoPeldaño || mix(alto,base,.125)<=minimo)return base
  const cota=base+.057
  const cerca=level(z+d*.5)>cota
  if(!cerca && mix(alto,base,.625)<=minimo)return base
  const centro=cerca ? .25 : .75
  return mix(alto,base,level(z+d*centro)>cota ? centro-.125 : centro+.125)
}

// Altura de una huella de reposo en el mundo. Al recoger los pies ya
// se conocen la posición de salida y la de llegada.
function alturaHuella(f,ground){
  const sin=Math.sin(f.yaw),cos=Math.cos(f.yaw)
  return Math.max(ground(f.x+puntera*sin,f.z-puntera*cos),ground(f.x-talon*sin,f.z+talon*cos))
}

// Al dar media vuelta, la huella queda orientada al revés. Reducir
// el giro que todavía transmite al tobillo antes de cruzar ±π.
function giroApoyo(giro,limite){
  const a=Math.abs(giro)>Math.PI?angle(giro):giro
  const arco=Math.abs(a)
  if(arco<=limite)return a
  return Math.sign(a)*limite*(1-smooth(1.15,Math.PI,arco))
}

// Resolver la huella y la altura del suelo en los ejes de la zancada.
// Devolver el tobillo en los ejes del personaje, también al plantar el pie.
function soles(p,s,gait,run,air,sit,ground,anchor=false){
  const lateral=sit?0:p.motion?.giroPaso||0
  const f=pisada(p,s,gait,run,air,sit,ground,anchor,lateral)
  if(lateral){
    const c=Math.cos(lateral),sn=Math.sin(lateral),x=f.x
    f.x=x*c-f.z*sn
    f.z=x*sn+f.z*c
    f.yaw+=lateral
  }
  return f
}

function pisada(p,s,gait,run,air,sit,ground,anchor,lateral){
  const rumbo=p.yaw+lateral
  const {jump,rise,tuck}=air
  const m=p.motion
  const speed=m?.speed??p.speed??0,dir=m?.direction?angle(m.direction):0
  const phase=(p.phase||0)/TAU+(s<0?.5:0),u=phase-Math.floor(phase)
  const length=stride(speed)
  const scale=gait*(1-jump)
  const across=Math.sin(dir),ahead=Math.cos(dir)
  // Al retroceder, el pie llega de punta y despega de talón.
  // Recorrer la misma curva en sentido inverso sin cambiar los
  // instantes de contacto ni el ritmo que marca la simulación.
  const reverse=scale && ahead<0?smooth(.04,.93,-ahead):0
  let [step,lift,slope,contact]=scale?footPath(u,run,length):sinPaso
  if(reverse){
    const t=duty(run)-u
    const [back,up,tilt]=footPath(t<0?1+t:t,run,length)
    step=mix(step,-back,reverse)
    lift=mix(lift,up,reverse)
    slope=mix(slope,tilt,reverse)
  }
  // En diagonal la puntera acompaña el giro. Al dar un paso de lado
  // vuelve a apuntar al frente sin retorcer la rodilla.
  const yaw=ahead>0?across*(1-Math.abs(across))*scale:0
  const span=s*(.119-.023*scale)
  // Al cambiar de dirección se recoge la pierna para que no cruce la otra.
  const desvio=m?.vistaFija && ahead<0?Math.PI-Math.abs(dir):Math.abs(dir)
  const corto=m?.corto && !sit?m.corto*(1-smooth(.14,1.67,desvio)):0
  const amplitud=corto?mix(gait,pasoCorto(gait),corto)*(1-jump):scale
  const lento=corto?corto*(1-smooth(.78,1,scale))*(1-smooth(.21,.82,desvio))*(1-jump):0
  const delta=step*amplitud
  const side=-across*.78
  let x=span+side*delta
  let z=.037*s*(1-scale)+ahead*delta
  let facing=yaw+s*(.097-.063*scale)
  const lock=m?.locks[s>0?1:0]
  // Reutilizar el giro de la huella al pasar la suela al mundo. Los
  // peatones sin apoyo fijo ni consultas de suelo no necesitan ese giro.
  let cosRumbo,sinRumbo
  if(lock && scale>.045){
    cosRumbo=Math.cos(rumbo)
    sinRumbo=Math.sin(rumbo)
    // Soltar gradualmente el apoyo durante el giro sobre la punta.
    // Una vez en el aire sólo se arrastra la diferencia con la huella.
    const lx=lock.x-p.x,lz=lock.z-p.z
    const lead=reverse?mix(reach(run),2*duty(run)-reach(run),reverse):reach(run)
    const avance=contact?0:(2*length*u-lead*length-step)*amplitud
    const dx=lx*cosRumbo+lz*sinRumbo-x-side*avance
    const dz=lz*cosRumbo-lx*sinRumbo-z-ahead*avance
    const peso=1-smooth(mix(.64,1,lento),mix(release,1.48,lento),u/duty(run))
    const firme=lento?lento*(1-.64*smooth(.02,.58,desvio)):0
    // Limitar cuánto puede retrasarse el pie sin soltar a la vez
    // su orientación. Así la puntera puede servir de pivote.
    const pesoPie=Math.max(smooth(.08,.889,scale),firme)*peso
    const adjust=pesoPie*.136/Math.max(.136,len2(dx,dz))
    x+=dx*adjust
    z+=dz*adjust
    facing+=giroApoyo(lock.yaw-rumbo-facing,.513)*pesoPie
  }
  if(p.airY!=null && m?.despegue){
    const previo=m.despegue[s>0?1:0]
    if(previo){
      const t=1-smooth(0,soltarPie,m.air)
      x+=previo.x*t
      z+=previo.z*t
      facing+=previo.yaw*t
    }
  }
  const rear=(m?.kick??1)!==s
  const drive=.18+.82*gait
  z+=jump*(rear?.073+drive*(.33+.112*rise):-.112-drive*(.204-.126*rise))
  x+=s*.019*jump
  const flex=rear?-.508-.534*drive-.169*rise:-.34-.272*rise
  let pitch=slope*scale+flex*jump,clearance=scale*lift
  if(anchor)return {x,z,yaw:facing,pitch,lift:clearance}
  const rest=!sit && p.stance?.feet[s>0?1:0]
  let objetivo=0,anticipa=0
  if(rest){
    const t=1-smooth(0,1,p.stance.release||0)
    const paso=p.stance.move
    let rx=rest.x,rz=rest.z
    if(ground && m?.corto && paso && paso.f===rest && t){
      const desde=paso.from
      const y0=alturaHuella(desde,ground)-p.y,y1=alturaHuella(paso,ground)-p.y
      const dh=y1-y0
      if(Math.abs(dh)>.068){
        // Primero subir, después avanzar. Para bajar se invierte el orden.
        const u=Math.min(1,paso.t/paso.span)
        const ajuste=smooth(.32,.68,u)-smooth(0,1,u)
        rx+=(paso.x-desde.x)*ajuste
        rz+=(paso.z-desde.z)*ajuste
        const avance=dh>0?smooth(0,.478,u):smooth(.522,1,u)
        objetivo=mix(y0,y1,avance)-.72*rest.lift
        anticipa=t*smooth(0,.105,Math.min(u,1-u))
      }
    }
    const origen=p.stance.salida||p,base=p.stance.salida?.rumbo??rumbo
    const [u,v]=offset([0,0],rx-origen.x,rz-origen.z,-base)
    x=mix(x,u,t)
    z=mix(z,v,t)
    facing=mix(facing,giroApoyo(rest.yaw-base,.965),t)
    pitch=mix(pitch,rest.pitch,t)
    clearance=mix(clearance,rest.lift,t)
  }
  // Al frenar el pie libre gira primero. Evitar que su puntera lleve
  // la rodilla hacia la otra mientras el segundo pie sigue de lado.
  if(lateral || rest?.giroPaso){
    const angulo=s*facing
    const tope=clamp(angulo,-.033,.29)
    const anterior=rest?.giroPaso?Math.abs(rest.giroPaso)*(1-(p.stance.release||0)):0
    facing=s*mix(angulo,tope,smooth(0,.164,Math.abs(lateral)+anterior))
  }
  x=s*clamp(s*x,.059,.298)
  const rodilla=jump*(.074*tuck+(rear?.079*drive:(.096+.21*drive)*tuck+.065*rise))
  const vuelo=p.airY!=null
  let floor=0,incline=0,roll=0,relieve=vuelo?p.jump||0:0
  const c=Math.cos(facing),sn=Math.sin(facing)
  // En el aire sólo necesitamos el relieve hasta que la suela deja
  // atrás los escalones. Conservar la inclinación durante el despegue.
  const origen=vuelo && ground && !sit && m.origen
  if(origen){
    const f=origen.pies[s>0?1:0],t=1-smooth(0,soltarSuelo,m.air)
    floor=f.floor*t
    incline=f.incline*t
    roll=f.roll*t
    relieve+=floor
  }
  if(ground && !sit && (vuelo?p.jump<libreEnVuelo || m.saliente:jump<.999)){
    cosRumbo??=Math.cos(rumbo)
    sinRumbo??=Math.sin(rumbo)
    let X=p.x+x*cosRumbo-z*sinRumbo,Z=p.z+x*sinRumbo+z*cosRumbo
    const aim=rumbo+facing,sin=Math.sin(aim),cos=Math.cos(aim)
    const base=vuelo?m.ground:p.y
    const punta=puntera+.008*mix(smooth(.1,.77,-pitch),1,Math.max(reverse,lento)),largo=punta+talon
    const proximo=lento>.1
    const bajada=vuelo && m.impulse && m.salidaY>base+.065
    // Al saltar hacia abajo el pie ya no sigue la zancada del suelo.
    // En un paso corto también se corrige el avance horizontal.
    if(!rest && !contact && !bajada && (proximo || !origen && scale>.26) && Math.abs(dir)<.481){
      // Medir la salida y el destino del paso. Cruzar el escalón con
      // el pie en alto, sin sumarle otra vez toda la elevación del paso.
      const support=duty(run),progress=(u-support)/(1-support)
      const recorrido=m?.corto?mix(1,pasoCorto(gait),m.corto):1
      const avance=2*length*u-reach(run)*length-step
      const origin=avance*recorrido
      // Proyectar los dos apoyos sobre la trayectoria del paso. El pie
      // se abre hacia fuera, pero su puntera no cambia el rumbo.
      const sy=sin*c-cos*sn,cy=cos*c+sin*sn
      const dx=side*cy-ahead*sy,dz=side*sy+ahead*cy
      const paso=2*length*recorrido
      // En un paso corto el talón puede seguir sobre el escalón de
      // salida cuando la punta ya alcanza el siguiente.
      const salida=proximo?talon:toe,llegada=proximo?-punta:toe
      const fijo=proximo && lock
      const x0=(fijo?lock.x:X+origin*dx)-salida*sin
      const z0=(fijo?lock.z:Z+origin*dz)+salida*cos
      const x1=X-llegada*sin+(origin-paso)*dx,z1=Z+llegada*cos+(origin-paso)*dz
      let from=ground(x0,z0)-base,to=ground(x1,z1)-base
      if(proximo && Math.abs(from-to)>.035){
        from=Math.max(from,ground(x0+largo*sin,z0-largo*cos)-base)
        to=Math.max(to,ground(x1-largo*sin,z1+largo*cos)-base)
      }
      const desnivel=Math.abs(from-to)
      // Descontar la subida que corresponde a una rampa continua. El
      // tobillo ya la sigue a través de los dos extremos de la suela.
      const distancia=fijo?(x0-x1+largo*sin)*dx+(z0-z1-largo*cos)*dz:paso
      const escalon=Math.min(desnivel,Math.abs(to-from-(m?.pendiente||0)*distancia))
      if(escalon>.035){
        const fin=mix(.33+.08*run,.213,lento)
        const arista=smooth(.035,mix(.15,.08,lento),escalon)
        const t=to>from?smooth(0,fin,progress):smooth(1-fin,1,progress)
        const recta=clamp(avance/(2*length),0,1)
        // En una cuesta larga seguir el avance horizontal del pie.
        objetivo=mix(from,to,mix(recta,t,Math.min(1,(.22-.085*run)/desnivel)))
        // Al despegar y al posar el talón manda la huella bajo la suela.
        // Enlazar la trayectoria prevista sin saltar a la cota de la punta.
        const tiempo=Math.min(progress,1-progress)
        const enlace=smooth(0,mix(.085,.15,lento),tiempo)
        anticipa=arista*enlace*Math.max(lento,smooth(.26,.76,scale))
        if(proximo){
          // Al frenar, devolver el peso antes del ajuste de reposo.
          const freno=smooth(.008,.042,speed-p.speed)*(1-smooth(.085,.33,p.speed))
          anticipa*=1-freno
          // Dar margen a la punta mientras sube. Acotar la corrección
          // al virar o al cambiar el destino del paso con la palanca.
          const regular=1-smooth(.005,.147,Math.abs(speed-p.speed))
          const acorta=lento*regular*arista*(1-smooth(.139,.381,tiempo))
          const ajuste=clamp(progress<.5?origin:origin-paso,-.027,.027)*acorta
          const ajusteX=s*clamp(s*(x+side*ajuste),.059,.298)-x
          const avanceZ=ahead*ajuste
          x+=ajusteX
          z+=avanceZ
          X+=ajusteX*cy-avanceZ*sy
          Z+=ajusteX*sy+avanceZ*cy
        }
      }
    }
    const level=z=>ground(X-z*sin,Z+z*cos)-base
    const front=level(-punta),back=level(talon)
    const dh=front-back
    const smoothFloor=Math.abs(dh)<.068
    const levelAtFoot=smoothFloor?mix(front,back,punta/largo):Math.max(front,back)
    const apoyo=scale && !rest?apoyoSuela(level,dh,levelAtFoot,smoothFloor,pitch,largo,reverse,corto):levelAtFoot
    let alto=apoyo
    // La puntera libre puede alcanzar el peldaño antes que el cuerpo.
    // Al retroceder también hay que acompañarla al salir del borde.
    const buscaBorde=vuelo ? p.vy<0 && (p.jump<.366 || reverse>.2) : !contact && apoyo<.315
    if(buscaBorde && !rest && !origen && m && !m.corto && !m.saliente && dh>=0 &&
       sobreEscalon(m,front,back,reverse,vuelo)){
      // No medir aristas que ya salva la trayectoria prevista del pie.
      const despeje=vuelo ? p.y-base+Math.min(0,clearance+rodilla+m.ajusteY-.012) :
        anticipa===1 ? objetivo+clearance*.88 : apoyo
      const avance=Math.min(.292,.105+.032*speed)
      const puntaAlta=Math.max(0,pitch)*(heel-toe)
      const borde=alturaBorde(level,-punta,-avance,front,Math.max(apoyo,despeje)+puntaAlta)
      if(borde>front){
        // Al recibir el peso el pie de apoyo queda libre para bajar.
        // El otro acompaña el borde hasta soltar la huella.
        let peso=contact ? .8 : 1
        if(!vuelo){
          const suelto=smooth(0,.028,Math.min(u-duty(run),1-u))
          peso=mix(1,suelto,smooth(0,.096,m.landing))
        }
        alto+=Math.max(0,borde-puntaAlta-apoyo)*peso
      }
    }
    let offsetY=anticipa?mix(alto,Math.max(alto-clearance*.88,objetivo),anticipa):alto
    if(m && !rest && scale>.05 && (offsetY<0 || !contact && m.escalon>.022)){
      // Repartir el desnivel al recibir y soltar el peso. En mitad
      // del apoyo, el pie descansa por completo sobre el escalón.
      const limite=Math.min(0,-z*(m.pendiente||0))-.014
      const support=duty(run),t=u/support,sostiene=contact?1-smooth(0,.4,t)+smooth(.58,.94,t):1
      // El pie libre acompaña la bajada hasta recibir el peso.
      const libre=!contact && m.escalon>0?
        smooth(0,mix(.068,.05,run),Math.min(u-support,1-u))*Math.min(1,m.escalon/.022):0
      offsetY+=Math.max(0,limite-offsetY)*sostiene*smooth(.05,.87,scale)*(.74+.18*libre)
      // En carrera el talón de delante aún puede tirar de la cadera.
      // Acompañar el descenso hasta que el pie reciba el peso.
      if(libre && run && z<0)offsetY+=Math.max(0,m.escalon-.022)*libre*run*smooth(0,.21,-z)*.36
    }
    // Un pie puede cruzar dos contrahuellas antes que el cuerpo. Al
    // retroceder la punta casi vertical necesita margen hasta el extremo
    // de la zapatilla. Descontar la altura que ya ha ganado al despegar.
    const techo=offsetY>.32 && (z<0 || reverse)?
      clamp(apoyo-clearance+.012*reverse,.32,.32+(.08+.024*reverse)*scale):.32
    // Con la punta aún arriba, el talón puede estar ya sobre el vacío.
    // No estirar la pierna hasta el suelo inferior antes de perder pie.
    const corte=apoyo+base-(m?.ground??base)
    const maximo=corte>.36?Math.max(techo,Math.min(.536,apoyo-clearance+.012)):techo
    if(!origen)floor=clamp(offsetY,corte<-.36?-.045:-.222,maximo)*(1-jump)
    // La sombra se queda en la huella. Si se ha recortado la subida
    // del pie, esa parte de la elevación ya está ocupada por el peldaño.
    relieve=floor-apoyo*(1-jump)
    if(!origen && smoothFloor){
      const peso=vuelo?(1-jump)*(1-smooth(.367,libreEnVuelo,p.jump)):1-jump
      incline=Math.atan2(dh,largo)*peso
      // Talón, puntera y apoyo del cuerpo definen el plano sin otra
      // consulta de terreno. Evitar el caso casi colineal y los bordillos.
      const side=x*c+z*sn
      if(Math.abs(side)>.018 && !p.seat && !p.settle && !p.golpe){
        const along=z*c-x*sn,centre=(m?.ground??base)-base
        const slope=(levelAtFoot-centre+along*dh/largo)/side
        if(Math.abs(slope)<.31){
          const support=smooth(.018,.051,Math.abs(side))*(1-smooth(.234,.31,Math.abs(slope)))
          roll=Math.atan(slope*Math.cos(incline))*support*peso
        }
      }
    }
    if(vuelo){
      const margen=p.y-base
      if(!origen){
        // Al bajar, la trayectoria del salto ya cubre parte del desnivel.
        // Evitar que el talón recogido copie cada peldaño que deja atrás.
        floor=Math.max(0,floor-margen)
        if(bajada && clearance>.185)floor*=1-.55*smooth(.185,.292,clearance)*(1-reverse)
      }
      const limite=alto-margen-clearance-rodilla
      const reserva=clamp(clearance+rodilla,0,Math.min(.012,.4*m.air))
      floor=Math.max(floor+m.ajusteY,limite+reserva)
      relieve=floor-apoyo+margen
    }else if(m?.landing<.1 && (floor<0 || m.ajusteY)){
      // El pie libre termina de buscar el suelo al amortiguar la caída.
      const limite=apoyo-clearance+Math.min(clearance,.012)
      floor=Math.max(limite,mix(m.ajusteY,floor,smooth(0,.1,m.landing)))
      relieve=floor-apoyo
    }
    if(m?.saliente){
      // Sostener el extremo de la zapatilla que aún no ha cruzado
      // el borde. Después, soltarla a lo largo del siguiente paso.
      const l=m.saliente
      const proy=cos*l.v-sin*l.u
      const d=(X-l.x)*l.u+(Z-l.z)*l.v-Math.max(punta*proy,-talon*proy)
      const hueco=l.h-p.y
      const borde=Math.min(.52,hueco)-clearance-rodilla
      if(borde>floor && hueco>.015){
        const peso=(1-smooth(0,.128+.054*speed,d))*smooth(.015,.136,hueco)
        const sube=(borde-floor)*peso
        relieve+=sube
        floor+=sube
      }
    }
  }
  // First roll about the loaded heel or toe, then align that entire
  // contact frame to the ramp. The sole stays flush on either gradient.
  const pivot=pitch>=0?heel:toe
  const flexion=pitch+incline
  const ankle=.087*Math.cos(roll),dx=-.087*Math.sin(roll)
  const dz=pivot*(Math.cos(incline)-Math.cos(flexion))+ankle*Math.sin(flexion)
  // La sombra se centra bajo el tobillo, desplazado respecto al apoyo.
  const shadowLift=roll || incline?(dx*Math.tan(roll)-dz*Math.sin(incline))/Math.cos(incline):0
  x+=c*dx-sn*dz
  z+=sn*dx+c*dz
  let y=floor+ankle*Math.cos(flexion)+pivot*(Math.sin(flexion)-Math.sin(incline))+clearance+rodilla
  if(sit){
    x=mix(x,s*.112,sit)
    z=mix(z,-.325,sit)
    y=mix(y,-.187,sit)
    facing=mix(facing,s*.094,sit)
  }
  const planted=!vuelo && (rest?clearance<.001:contact && !jump && gait>.024)
  return {x,y,z,pitch:mix(flexion,-.075,sit),yaw:facing,roll,contact:planted,floor,incline,
    shadowLift:shadowLift-relieve,clearance:Math.max(0,clearance+relieve+(vuelo?rodilla:0))}
}

// La marcha, los bancos y los aparatos respetan el mismo alcance de la
// pierna. Si los pies cuelgan, manda la altura del asiento.
export function placeHips(feet,height,sway,pelvis=0,suspended=false,along=0){
  const x=.094*Math.cos(pelvis),z=.094*Math.sin(pelvis)
  for(let i=0;i<feet.length;i++){
    const foot=feet[i],s=i?1:-1
    foot.hip=[sway+s*x,0,s*z+along]
    if(suspended)continue
    const horizontal=(foot.x-foot.hip[0])**2+(foot.z-foot.hip[2])**2
    height=Math.min(height,foot.y+Math.sqrt(Math.max(.064,.893**2-horizontal)))
  }
  for(let i=0;i<feet.length;i++)feet[i].hip[1]=height
  return height
}

// Al recibir el peso en un escalón, la cadera ya está baja. Plegar
// menos el talón libre para que la rodilla siga mirando hacia delante.
// Redondear el límite durante 72 mm y reservar un margen bajo la suela.
function recogerTalon(pie,techo){
  const sobra=pie.y-techo
  if(pie.clearance<=.012)return
  const quita=sobra<.072?sobra*sobra/.144:sobra-.036
  const baja=Math.min(pie.clearance-.012,quita)
  pie.y-=baja
  pie.clearance-=baja
}

export function posture(p,time,ground,sit=0){
  const phase=p.phase||0,m=p.motion
  const run=(m?.run??smooth(2.139,4.84,p.speed||0))*(1-sit)
  const gait=(p.gait||0)*(1-sit)
  const air=flight(p),{jump,rise,tuck}=air
  const land=m?.land||0
  const feet=[soles(p,-1,gait,run,air,sit,ground),soles(p,1,gait,run,air,sit,ground)]
  const stride=gait*(1-jump),idle=(1-gait)*(1-sit)
  // Primero se recibe el peso y después se recupera la altura.
  // Al correr, suavizar la parte alta del arco, con los dos pies en el aire.
  const base=Math.cos(phase*2-(.24+1.53*run))
  const bounce=-base*(.024+.012*run)-.0044*run*(2*base*base-1)
  const weight=p.stance?.move
  const shift=weight?-.037*weight.peso*weight.f.s*(1-(p.stance.release||0))*Math.sin(Math.PI*weight.t/weight.span)**2:0
  let sway=(.031-.014*run)*Math.sin(phase+.16+.43*run)*stride+(.019*Math.sin(.861*time+1.23*(p.style||0))+shift)*idle
  let bed=(feet[0].floor+feet[1].floor)*.5
  // Repartir el desnivel entre los tobillos, la cadera y el tronco.
  // Al pasar una arista la cabeza acompaña más al cuerpo que al pie libre.
  const pendiente=ground?(m?.pendiente||0)*stride:0
  if(ground && m?.ground!=null && stride){
    const origen=p.airY!=null && m.origen
    if(origen)bed=(origen.pies[0].floor+origen.pies[1].floor)*.5*(1-jump)
    else if(p.airY!=null)bed=0
    const suelo=origen?origen.suelo:p.airY==null?clamp(m.ground-p.y,-.014,.014):0
    bed=mix(bed,suelo,stride*.78)-pendiente*pendiente*.84
    const escalon=origen?origen.escalon:m.escalon
    if(escalon)bed+=escalon*stride
    if(m.landing<.096)bed*=smooth(0,.096,m.landing)
  }
  // El balanceo se mide entre las piernas, sea cual sea el rumbo.
  let along=pendiente*.81
  const lateral=sit?0:m?.giroPaso||0
  if(lateral){
    const c=Math.cos(lateral),sn=Math.sin(lateral),x=sway
    sway=c*x-sn*along
    along=sn*x+c*along
  }
  const relaxed=.967+.005*Math.sin(time*2.67+.78*(p.style||0))
  const flexion=.084*run*(1-run)
  let h=mix(relaxed,.937-.028*run+bounce-flexion,stride)+bed
  const frente=m?.vistaFija?Math.cos(m.direction):1
  // Al retroceder en carrera, reservar espacio entre el talón libre
  // y la cadera mientras la otra pierna amortigua la caída.
  const amortigua=frente<0 ? .174+.066*frente*run : .174
  h=mix(h,.943-.051*tuck,jump)-land*amortigua-.041*(m?.brace||0)-.139*(p.crouch||0)
  if(m?.ajusteY)h+=m.ajusteY
  // Con la cámara fija, el pecho y los brazos invierten el balanceo
  // al retroceder. Al aterrizar de lado el torso acompaña a la cadera.
  const pelvis=lateral-Math.cos(phase+.094+.311*run)*.118*stride*frente
  const acompaña=lateral?lateral*(.679+.156*Math.max(land,run*(1-frente*frente))):0
  const giro=Math.cos(phase+.182+.47*run)*(.134+.063*run)*stride*frente+acompaña
  const height=placeHips(feet,mix(h,.304,sit),sway,pelvis,sit,along)
  if(!sit){
    const techo=height-.304
    if(feet[0].y>techo)recogerTalon(feet[0],techo)
    if(feet[1].y>techo)recogerTalon(feet[1],techo)
  }
  return {feet,height,sway,along,phase,gait,run,jump,rise,tuck,sit,land,frente,
    twist:giro+.013*idle*Math.sin(1.48*time)+jump*.185*gait*(m?.kick||1),
    pitch:-.039-pendiente*.62-.04*gait-.135*run-base*(.016+.012*run)*stride-
      .214*land-.114*(p.crouch||0)+(.116*rise-.077*tuck)*jump+(m?.forward||0),
    roll:-sway*(.852-.081*stride)+(m?.bank||0),
    look:(m?.head||0)-.792*giro,
    brace:m?.brace||0}
}
