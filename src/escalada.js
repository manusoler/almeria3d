import { deportista } from './ropa-deporte.js'
import { clamp, mix, mul, point, pose, smooth, TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { performer } from './actuacion.js'
import { posicion } from './interior-deporte.js'
import { encuadre, marca, repetir } from './deporte-sala.js'
import { vias } from './vias-climbbox.js'

const duracion=.681
const tecla=input=>{
  const x=input.right || input.turn || 0,y=input.forward || 0
  if(Math.abs(x)>.42 && Math.abs(x)>=Math.abs(y)*.78)return Math.sign(x)
  if(y>.42)return 0
  if(y<-.42)return 2
  return null
}

function inicio(sitio){
  return {sitio,paso:0,mov:0,t:0,ultimo:null,fallos:0,tiempo:0,error:0,espera:.189}
}

export function siguiente(p){
  return p.sitio.apoyos[p.paso+2]
}

function avanzar(p,dir,sim){
  if(p.mov || p.fin || p.error>0 || p.espera>0)return
  if(dir===2){
    if(!p.paso)return
    p.mov=-1
  }else if(dir===siguiente(p).direccion)p.mov=1
  else{
    p.error=.39
    p.fallos++
    sim.event('click',.34)
  }
  p.t=0
}

function paso(p,dt,input,sim){
  if(p.fin)return
  if(p.paso || p.mov || p.fallos)p.tiempo+=dt
  p.error=Math.max(0,p.error-dt)
  p.espera=Math.max(0,p.espera-dt)
  const dir=tecla(input)
  if(!p.mov && dir!=null && (dir!==p.ultimo || dir===siguiente(p).direccion))avanzar(p,dir,sim)
  p.ultimo=dir
  if(!p.mov)return
  p.t+=dt/duracion
  if(p.t<1)return
  p.paso+=p.mov
  p.mov=p.t=0
  p.espera=.134
  if(p.paso===p.sitio.pasos){
    p.fin=true
    marca(sim,p,p.tiempo+p.fallos*2)
  }else sim.event('click',.63)
}

function pulsar(p,sim){
  if(p.fin)return repetir(sim)
  avanzar(p,p.ultimo??0,sim)
}

const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))

// Los apoyos se van alternando. Se libera primero el pie y se carga el otro
// antes de extender el brazo. El otro par permanece anclado al tablero.
export function posturaEscalada(sitio,avance,time){
  const {apoyos,pendiente}=sitio
  const i=Math.floor(avance),t=avance-i
  const a=apoyos[i],b=apoyos[i+1],c=apoyos[i+2]||b
  const k=smooth(.088,.948,t),lado=b.signo
  const x=mix((a.x+b.x)/2,(b.x+c.x)/2,k)+lado*.062*Math.sin(k*Math.PI)
  const y=mix(b.h,c.h,k)-.058-.099*pendiente-.028*Math.sin(Math.PI*t)+.006*Math.sin(time*2.7)
  const hip=[x,y,pendiente*y+.405+.033*Math.sin(k*Math.PI)]
  const yaw=-lado*.076*Math.sin(k*Math.PI)
  const torso=pose(...hip,yaw,Math.atan(pendiente)-.108,lado*.075*Math.cos(k*Math.PI))
  const head=pose(0,.614,-.018,.289*(c.mano[0]-x),.296,-lado*.074)
  return {hip,yaw,torso,head,limbs(s){
    const pie=s===lado?b.pie:lerp(a.pie,c.pie,smooth(0,.71,t))
    const [u,h,z]=s===lado?b.mano:lerp(a.mano,c.mano,smooth(.241,1,t))
    const alcance=s===lado?0:Math.sin(Math.PI*smooth(.241,1,t))
    const flex=s===lado?0:Math.sin(Math.PI*smooth(0,.71,t))
    const hand=pose(u,h+.024,z+.093+alcance*.117,0,.962)
    return {hand,grip:true,wrist:point(hand,[0,.029,.056]),elbowPole:[s*.921,-1,.495],
      ankle:[pie[0]-.041*s,pie[1]+.099+flex*.086,pie[2]+.172+flex*.146],
      foot:[s*.286,-.115-.314*flex],kneePole:[s*.99,.03,-.57]}
  }}
}

const avance=p=>p.paso+p.mov*p.t
function camara(p,room,hour,aspect){
  const sitio=p.sitio,{hip:[x,y,z]}=posturaEscalada(sitio,avance(p),0)
  const lateral=p.side?1.992:.251
  const ojo=[x+lateral,y+(p.side?-.138:.858),z+(p.side?1.627:2.754)]
  return encuadre(room,sitio,hour,ojo,[x,y+.067,z-.131],Math.max(p.side?1.059:1.021,.76/aspect))
}

// Estas piezas se suben con el resto de la sala. El aro rodea la próxima
// presa y el cabo de la vía larga une el arnés y el descuelgue superior.
export function guias(r){
  const aro=new Mesh(),cuerda=new Mesh(),arnes=new Mesh()
  for(let i=0;i<20;i++){
    const p=j=>[.153*Math.cos(TAU*j/20),.153*Math.sin(TAU*j/20),0]
    aro.tube(p(i),p(i+1),.012,.012,0xfffcab,M.light,6,false)
  }
  cuerda.post(0,0,0,1,.012,0xeb4c2b,M.cloth,7)
  arnes.ellipsoid(0,.039,0,.197,.061,.142,0x263344,M.cloth,10,5)
  arnes.ellipsoid(0,.019,.119,.047,.048,.045,0xff9023,M.metal,8,5)
  r.frame=(time,state)=>{
    const p=state?.practica
    if(!p)return
    const base=posicion(r,p.sitio),q=siguiente(p),f={}
    if(q){
      const [x,y,z]=q.mano
      f.aro=mul(base,pose(x,y,z+.118,0,Math.atan(p.sitio.pendiente)))
    }
    if(!p.sitio.s){
      const {alto,pendiente}=p.sitio
      const {hip}=posturaEscalada(p.sitio,avance(p),time)
      f.arnes=mul(base,pose(...hip))
      const [x,y,z]=hip
      const cabo=pose(x,y+.019,z+.131)
      cabo[4]=-x;cabo[5]=alto-y-.05;cabo[6]=alto*pendiente+.437-z
      f.cuerda=mul(base,cabo)
    }
    return f
  }
  r.mobiles=[{mesh:aro,motion:(t,s,f)=>f?.aro},{mesh:arnes,motion:(t,s,f)=>f?.arnes},
    {mesh:cuerda,motion:(t,s,f)=>f?.cuerda}]
}

function actores(items,people,camera){
  const {room,time,roomState:{practica:p}}=camera
  for(const [sitio,style,ritmo] of [[vias[1],3,.79],[vias[2],7,.608]]){
    if(p?.sitio===sitio)continue
    const t=(time*ritmo+style)%(sitio.pasos*2+2)
    const n=clamp(sitio.pasos+1-Math.abs(t-sitio.pasos-1),0,sitio.pasos)
    performer(items,deportista(people,style,room.juego.modo),time,posicion(room,sitio),posturaEscalada(sitio,n,time))
  }
  if(!p)return false
  performer(items,deportista(people,0,room.juego.modo),time,posicion(room,p.sitio),posturaEscalada(p.sitio,avance(p),time))
  return true
}

export const escalada={modo:'escalada',puestos:vias,salir:'Bajar de la vía',inicio,paso,pulsar,camara,actores,
  elegir(p,orden,sim){
    const dir={presaIzq:-1,presaArriba:0,presaDer:1,presaBajar:2}[orden]
    if(dir==null)return false
    if(!p.mov && dir===p.ultimo)return true
    if(!p.mov)p.espera=0
    avanzar(p,dir,sim)
    p.ultimo=dir
    return true
  }
}
