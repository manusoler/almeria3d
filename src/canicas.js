import { clamp, offset, smooth } from './math.js'

// Distancias sobre el cajón medidas desde el centro. La dirección parte
// del norte local y la potencia marca hasta dónde rodaría sin el hoyo.
const salidas=[[0,.622],[-.278,.719],[.273,.518]]
export const gua=-.398, radio=.044
export const boca=.114
const freno=1.374,tope=.374
const turno=(i,tantos,time)=>({i,tantos,fase:'direccion',inicio:time})
const fraccion=t=>(1-Math.cos(t*Math.PI/1.82))/2

export function cercaCanicas({city,walker}){
  const m=city.canicas
  if(!m || Math.abs(walker.x-m.x)>3 || Math.abs(walker.z-m.z)>3)return false
  const [u,v]=offset([0,0],walker.x-m.x,walker.z-m.z,-m.giro)
  return Math.abs(u)<1.041 && v>1.051 && v<2.432
}

function punteria(j,time){
  const t=time-j.inicio,[x,z]=salidas[j.i]
  const giro=j.giro??tope*(2*fraccion(t)-1)
  const dx=Math.sin(giro),dz=-Math.cos(giro)
  // Limitar la carrera a la primera banda, también en los tiros cruzados.
  const maxima=Math.min((z+.887)/-dz,(.693-Math.sign(dx)*x)/Math.max(.001,Math.abs(dx)))
  const fuerza=fraccion(t*1.164)
  const d=.171+(maxima-.171)*fuerza
  return {x,z,dx,dz,giro,d,fuerza}
}

function lanzar(j,time){
  const {x,z,dx,dz,giro,d}=punteria(j,time)
  const proyeccion=-x*dx+(gua-z)*dz
  const desvio=Math.abs(x*dz+(gua-z)*dx)
  // Cabe el centro de la canica en la boca. Si llega demasiado deprisa
  // cruza el hoyo. En el acierto la última parte cae hacia el fondo.
  const centrado=desvio<boca-radio*.497
  const dentro=centrado && d>proyeccion-.072 && d<proyeccion+.149
  const recorrido=dentro?Math.min(d,proyeccion):d
  const velocidad=Math.sqrt(2*freno*d)
  const llegada=2*recorrido/(velocidad+Math.sqrt(2*freno*(d-recorrido)))
  const aviso=dentro?'¡Al gua!':!centrado?(x+dx*proyeccion<0?'Apunta más a la derecha':'Apunta más a la izquierda'):
    d<proyeccion?'Faltó fuerza':'Demasiada fuerza'
  Object.assign(j,{fase:'rodando',inicio:time,x,z,dx,dz,giro,recorrido,velocidad,llegada,dentro,aviso})
}

export function señalCanicas(sim){
  const j=sim.camera.canicas
  if(!j)return 'Jugar a las canicas'
  if(j.fase==='resultado')return j.i===2?'Otra partida · '+j.tantos+'/3':'Siguiente canica · '+(j.i+2)+'/3'
  if(j.fase==='direccion')return 'Fijar dirección · '+(j.i+1)+'/3'
  if(j.fase==='fuerza')return 'Lanzar · '+Math.round(100*punteria(j,sim.time).fuerza)+' %'
  return 'Rodando…'
}

export function jugarCanicas(sim){
  const {time,camera}=sim,j=camera.canicas
  if(!j || j.fase==='resultado'){
    camera.canicas=!j || j.i===2?turno(0,0,time):turno(j.i+1,j.tantos,time)
    sim.announce('Apunta la línea al hoyo')
  }else if(j.fase==='rodando' || time-j.inicio<.158)return true
  else if(j.fase==='direccion'){
    j.giro=punteria(j,time).giro
    j.inicio=time
    j.fase='fuerza'
    sim.announce('Lanza cuando el aro llegue al hoyo')
  }else{
    lanzar(j,time)
    sim.announce('Tiro '+(j.i+1)+' de 3',621)
  }
  sim.event('click',1)
  return true
}

export function pasoCanicas(sim,input){
  const j=sim.camera.canicas,t=sim.time-j.inicio
  if(input.forward || input.right || !sim.nearbyMarbles || t>(j.fase==='resultado'?7:45)){
    sim.camera.canicas=null
    return
  }
  if(j.fase!=='rodando' || t<j.llegada+.214)return
  j.fase='resultado'
  if(j.dentro)j.tantos++
  sim.event(j.dentro?'bell':'click',1)
  sim.announce(j.aviso+' · '+j.tantos+' de '+(j.i+1))
}

export function tiroCanicas(j,time){
  if(!j)return {x:0,z:salidas[0][1],y:radio,giro:0,vuelta:0}
  if(j.fase==='direccion' || j.fase==='fuerza'){
    const a=punteria(j,time)
    return {...a,y:radio,vuelta:0,guia:true,aro:j.fase==='fuerza'}
  }
  const t=clamp(time-j.inicio,0,j.llegada)
  const d=Math.min(j.recorrido,(j.velocidad-freno*t*.5)*t)
  const hundida=j.dentro?smooth(0,.202,time-j.inicio-j.llegada):0
  const x=(j.x+j.dx*d)*(1-hundida),z=(j.z+j.dz*d)*(1-hundida)+gua*hundida
  return {x,z,y:radio-.162*hundida,giro:j.giro,vuelta:-d/radio}
}

export function vistaCanicas({x,y,z,giro},hour,aspect){
  const [u,v]=offset([x,z],0,.594,giro)
  return {hour,eye:[u,y+2.462,v],target:[x,y,z],yaw:giro,fov:2*Math.atan(Math.max(.574,.418/aspect)),hideActor:true}
}
