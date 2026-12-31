import { diaAlmeria } from './agenda.js'
import { angle, heading, offset, smooth } from './math.js'

// La agenda y la plaza comparten el día civil de Almería. Guardar sólo
// el minuto evita consultar Intl por cuadro y respeta los dos cambios de año.
let minuto,proximo
export function nochevieja(ahora=Date.now()){
  const m=Math.floor(ahora/60000)
  if(m!==minuto){
    const mañana=new Date((diaAlmeria(ahora)+1)*86400000)
    proximo=mañana.getUTCMonth()===0 && mañana.getUTCDate()===1?mañana.getUTCFullYear():0
    minuto=m
  }
  return proximo
}

// Usa los ejes de la plaza en cada plano. Hay que estar delante de la
// portada o del campanario, no al otro lado de la manzana.
export function miraReloj(sim){
  const plaza=sim.city.nochevieja
  if(!plaza)return false
  const {x,z}=sim.walker,dx=x-plaza.centro[0],dz=z-plaza.centro[1]
  if(Math.abs(dx)>49 || Math.abs(dz)>39 || sim.lookBack)return false
  const [u,v]=offset([0,0],dx,dz,-plaza.giro)
  return Math.abs(u)<plaza.ancho && Math.abs(v)<plaza.fondo &&
    Math.abs(angle(sim.camera.yaw-heading([x,z],plaza.face)))<.43 && !!nochevieja()
}

// Todos los instantes están referidos a las doce. Hay cuatro pares
// seguidos por silencio. El primer toque grave, exactamente a las doce.
const avisos=[]
for(let i=-18;i<=-6;i+=4)avisos.push([i,'cuarto',0],[i+.76,'cuarto',1])
for(let i=0;i<12;i++)avisos.push([3*i,'campanada',i+1])
export const finalUvas=36
export const cohetes=[.31,1.05,1.96,2.38,3.54,4.35,4.92,5.51,6.52,6.88,7.18,7.64,8.36,8.65,8.92,9.17]
for(const t of cohetes)avisos.push([finalUvas+t,'cohete',t])

export function tomarUvas(sim){
  const año=nochevieja()
  if(!año)return false
  sim.camera.uvas={año,t:-20,siguiente:0,ultimo:-Infinity,cantidad:0,temprano:-Infinity,
    comidas:Array(12).fill(null)}
  return true
}

export function avanzarUvas(sim,dt){
  const j=sim.uvas
  j.t+=dt
  while(j.siguiente<avisos.length && avisos[j.siguiente][0]<=j.t+1e-8){
    const [t,nombre,n]=avisos[j.siguiente++]
    if(nombre!=='cohete')j.ultimo=t
    sim.event(nombre,n)
  }
}

export const numeroUva=t=>Math.floor((t+1e-8)/3)
export const aTiempo=t=>t>=-1e-8 && t<finalUvas && t-3*numeroUva(t)<2.4

export function comerUva(sim){
  const j=sim.uvas,i=numeroUva(j.t)
  if(j.t<0)j.temprano=j.t
  if(!aTiempo(j.t) || j.comidas[i]!=null)return false
  j.comidas[i]=j.t
  j.cantidad++
  sim.event('uva')
  return true
}

export function accionUvas(sim,name){
  const t=sim.uvas.t
  if(name==='salirUvas' || name==='enter' && t>=finalUvas)sim.camera.uvas=null
  else if(name==='reset' && t>=finalUvas)tomarUvas(sim)
  else if(name==='enter')comerUva(sim)
  else return !['pause','sound','photo'].includes(name)
  return true
}

export function vistaUvas({x,y,z,yaw,r,lateral=-5},j,aspect,height=Infinity){
  const {t}=j
  const cerca=smooth(-20,-14,t)*(1-smooth(34.15,38.17,t))
  // La cámara vuela desde la plaza hasta la esfera y retrocede sobre
  // las palmeras. El encuadre deja sitio al rótulo también en vertical.
  const mitad=Math.max(.528,.372/aspect),fov=2*Math.atan(mitad)
  const bajo=height<=490,ancho=aspect>=.9
  const diametro=Math.min((bajo?.376:ancho?.446:.379),.716*aspect)
  const centro=bajo?.367:ancho?.414:.427
  const d=24*(1-cerca)+cerca/(diametro*mitad)
  const [a,b]=offset([x,z],(lateral+.31*Math.sin(t*.141))*(1-cerca)*r,d*r,yaw)
  const eje=y+cerca*(centro-.5)*2*r/diametro
  return {eye:[a,eje-3.83*r*(1-cerca),b],target:[x,eje+(t<0?1.72:4.16)*r*(1-cerca),z],
    yaw:heading([a,b],[x,z]),fov,hour:(24+t/3600)%24,hideActor:true,uvas:j}
}
