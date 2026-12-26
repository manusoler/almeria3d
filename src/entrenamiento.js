import { deportista } from './ropa-deporte.js'
import { clamp, point, pose, smooth } from './math.js'
import { performer } from './actuacion.js'
import { encuadre, marca, repetir } from './deporte-sala.js'
import { posicion, rojo } from './interior-deporte.js'

export const alturaCaja=.483,distanciaCaja=.874,barraAlta=2.415
const datos={
  pesa:['Sentadilla con pesa',6,1.671],
  press:['Press de hombros',5,1.582],
  cajon:['Salto al cajón',4,2.603],
  barra:['Dominadas',5,1.847]
}

function puesto(tipo,u,v,estilo=0,giro=0,ritmo=1){
  const [nombre,meta,duracion]=datos[tipo]
  const acceso=[u,v+(tipo==='cajon'?1.985:1.324),1.752]
  return {tipo,nombre,u,v,yaw:Math.PI+giro,estilo,ritmo,acceso,meta,duracion,
    accion:'Entrenar · '+nombre.toLowerCase(),color:rojo}
}
export const estaciones=[puesto('pesa',1.674,9.183),puesto('press',-1.657,3.588),
  puesto('cajon',1.674,-2.681),puesto('barra',-1.783,-11.682)]
export const equipo=[
  puesto('press',-1.725,9.183,3,-.069,.93),puesto('pesa',1.68,3.588,7,.087,1.06),
  puesto('cajon',-1.719,-2.682,5,0,.96),puesto('press',1.619,-7.821,1,.051,1.12),
  puesto('barra',1.847,-13.65,8,0,.86),puesto('pesa',-1.714,-6.701,2,-.159,.814)
]
export const puestos=[...estaciones,...equipo]

function inicio(sitio){
  return {sitio,t:0,tiempo:0,reps:0,racha:0,aviso:0,fallos:0,perfectas:0}
}

// Tras la primera repetición, la aguja recorre una vuelta por pulso.
// La zona verde se amplía al volver a intentarlo después de un fallo.
export function pulso(p){
  const periodo=p.sitio.duracion+.498
  const delta=p.t-periodo
  const margen=p.fallos>1?.379:.272
  return {delta,margen,periodo,listo:!p.iniciado || Math.abs(delta)<=margen}
}
function pulsar(p,sim){
  if(p.fin)return repetir(sim)
  if(p.activo || p.aviso>.264 || p.reps>=p.sitio.meta)return
  const {listo,delta}=pulso(p)
  if(!listo){
    p.aviso=.59
    p.texto='Un poco más tarde'
    p.fallos++
    p.racha=0
    return
  }
  const perfecto=p.iniciado && Math.abs(delta)<.112
  if(perfecto)p.perfectas++
  p.racha++
  p.texto=perfecto?'¡Justo a tiempo!':p.iniciado?'¡Bien!':'¡Vamos!'
  p.iniciado=p.activo=true
  p.t=0
  p.aviso=.68
  sim.event('click',.77)
}
function paso(p,dt,input,sim){
  if(p.fin || !p.iniciado)return
  p.t+=dt
  p.tiempo+=dt
  p.aviso=Math.max(0,p.aviso-dt)
  if(p.activo && p.t>=p.sitio.duracion){
    p.activo=false
    p.reps++
    if(p.reps===p.sitio.meta){
      p.fin=true
      marca(sim,p,p.tiempo)
      return
    }
    sim.event('click',.41)
  }
  const {delta,periodo,margen}=pulso(p)
  if(delta>margen){
    p.t-=periodo
    p.racha=0
    p.fallos++
    p.aviso=.879
    p.texto='Recupera el ritmo'
  }
}

function ciclo(t,abajo,arriba,fin){
  return smooth(0,abajo,t)*(1-smooth(arriba,fin,t))
}

// Despegue con las dos piernas. El centro de masas sigue la parábola hasta
// que los dos pies tocan el cajón. Antes del segundo vuelo se extiende de pie.
function salto(t){
  const g=9.81
  const vuelo=(v,h)=>(v+Math.sqrt(v*v-2*g*h))/g
  const a=.573,b=a+vuelo(3.485,alturaCaja),c=1.704,d=c+vuelo(.826,-alturaCaja)
  let suelo=0,z=0,flex=0,vueloY=0,rodillas=0,brazos=0
  if(t<a){
    flex=ciclo(t,.334,.341,a)
    brazos=-.469*flex+smooth(.369,a,t)
  }else if(t<b || t>=c && t<d){
    const sube=t<b,dt=t-(sube?a:c),k=dt/(sube?b-a:d-c)
    suelo=sube?0:alturaCaja
    vueloY=(sube?3.485:.826)*dt-.5*g*dt*dt
    rodillas=Math.sin(k*Math.PI)*(sube?.282:.236)
    z=-distanciaCaja*(sube?k:1-k)
    brazos=sube?1-.69*smooth(.327,1,k):.344+.33*Math.sin(k*Math.PI)
  }else if(t<c){
    suelo=alturaCaja
    z=-distanciaCaja
    flex=ciclo(t-b,.123,.14,.461)*.917+ciclo(t-b,.522,.532,c-b)*.233
    brazos=.31+.246*flex+.034*smooth(b,c,t)
  }else{
    flex=ciclo(t-d,.131,.142,.494)*.784
    brazos=.344*(1-smooth(d,d+.469,t))+.377*flex
  }
  return {suelo,z,flex,vueloY,rodillas,brazos}
}

// Un único esquema de articulaciones para quien juega y para el grupo.
// Las manos se colocan en el eje del mango o de la barra y el codo se
// resuelve desde el hombro. Las pesas comparten esos mismos puntos.
export function posturaEntreno(tipo,t){
  const sentadilla=tipo==='pesa',press=tipo==='press',cajon=tipo==='cajon',barra=tipo==='barra'
  const f=cajon?salto(t*datos.cajon[2]):null
  const up=press?ciclo(t,.411,.584,1):barra?ciclo(t,.44,.535,1):0
  const flex=sentadilla?ciclo(t,.486,.541,1):f?.flex||0
  const piso=f?.suelo||0,aire=f?.vueloY||0,z=f?.z||0
  const y=barra?barraAlta-.986+up*.469:.953-.412*flex+piso+aire
  const hip=[0,y,barra?.092+.183*up+.033*Math.sin(up*Math.PI):z+.019+.291*flex]
  const pitch=barra?.122-.247*up:press?.074*(1-up):-.058-.581*flex
  const torso=pose(...hip,0,pitch),head=pose(0,.614,-.023,0,-pitch*.76+(barra?.251:.017))
  const carga=sentadilla?point(torso,[0,.456,-.329]):
    press?[0,1.397+up*.563,-.216+.187*smooth(.59,.952,up)]:
    barra?[0,barraAlta,0]:null
  return {hip,yaw:0,torso,head,carga,limbs(s){
    const ankle=barra?[s*.126,y-.776,.394+.123*up]:
      [s*(sentadilla?.237:.154),.086+piso+aire+(f?.rodillas||0),z+(f?.rodillas||0)*.087]
    const foot=[s*.138,barra?-.74:-(f?.rodillas||0)*1.32]
    if(cajon){
      const theta=.367+f.brazos*1.529
      const wrist=point(torso,[s*.251,.433-.487*Math.cos(theta),-.487*Math.sin(theta)])
      return {ankle,foot,wrist,hand:pose(...wrist,0,theta+.358-pitch),elbowPole:[s*.674,-.649,.831]}
    }
    const hand=pose(s*(sentadilla?.081:press?.338:.324),carga[1],carga[2],0,sentadilla?1.008:1.496)
    const wrist=point(hand,[0,.029,.056])
    return {ankle,foot,hand,wrist,grip:true,elbowPole:[s*(sentadilla?.324:1),-1,barra?.446:-.294]}
  }}
}

export function faseEntreno(sitio,p,time){
  if(sitio.estilo)return clamp(((time*sitio.ritmo/sitio.duracion+sitio.estilo*.214)%1.221),0,1)
  if(sitio!==p?.sitio)return null
  return p.activo?p.t/sitio.duracion:0
}

function actores(items,people,camera){
  const {room,time,roomState:{practica:p}}=camera
  for(const s of puestos){
    const t=faseEntreno(s,p,time)
    if(t==null)continue
    const base=posicion(room,s)
    items.push({mesh:s.tipo==='barra' || s.tipo==='cajon'?people.high:people.shadow,model:base,blend:true})
    performer(items,deportista(people,s.estilo,room.juego.modo),time,base,posturaEntreno(s.tipo,t))
  }
  return !!p
}

function camara(p,room,hour,aspect){
  const {sitio,side}=p,barra=sitio.tipo==='barra',salto=sitio.tipo==='cajon'
  const h=barra?1.565:salto?1.262:1.087
  const dx=side?2.798:salto?2.42:1.367
  const s=Math.sign(sitio.u)
  const eye=[dx*s,h+(side?.434:.21),side?-.947:salto?-2.552:-2.981]
  const target=[0,h,salto?-.423:0]
  return encuadre(room,sitio,hour,eye,target,Math.max(.987,(sitio.tipo==='press'?.928:.748)/aspect))
}

export const entrenamiento={modo:'crossfit',puestos:estaciones,salir:'Terminar la serie',inicio,paso,pulsar,actores,camara}
