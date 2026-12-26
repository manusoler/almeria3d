import { altoRambla } from './ejes-rambla.js'
import { forecourt } from './forecourt.js'
import { distance, offset } from './math.js'
import { M } from './mesh.js'
import { aparcarMoto } from './motos-centro.js'
import { paving, ribbon, surface } from './suelo.js'

const losa=.134,azul=0x32669b,acero=0x55585a,cal=0xe7e3d8
const giro=altoRambla[2]
const punto=(u,v)=>offset(altoRambla,u,v,giro)
const local=(u,v)=>[u+34,v-47]
const posicion=([x,z])=>offset([0,0],x-altoRambla[0],z-altoRambla[1],-giro)
const bajada=(city,v)=>city.net.nearest(...punto(-18,v),{radius:3,filter:e=>e.rambla && e.dz>0})

// La fila sigue la curva de la calzada. Los mismos extremos sirven
// para el bordillo retranqueado, el itinerario a pie y las plazas.
function estacionamiento(site){
  const {city}=site,borde=[],fondo=2.168
  const tramos=[29,39,47,55,62].map(v=>bajada(city,v)?.e)
  if(tramos.some(e=>!e || city.parking.has(e.id)) || new Set(tramos).size!==5)return
  for(const [i,e] of tramos.entries()){
    const a=posicion(e.a)[1],b=posicion(e.b)[1]
    const start=Math.max(0,(26.952-a)*e.len/(b-a)),end=Math.min(e.len,(66.579-a)*e.len/(b-a))
    const pt=(d,f)=>local(...posicion(offset(e.a,e.road.width/2+f,-d,e.yaw)))
    e.reservas=[{s:1,start,end,depth:fondo}]
    city.parking.set(e.id,e.reservas)
    ;(e.walkEdge??=[0,0])[1]=3.984
    if(!i)borde.push(pt(start,.265))
    borde.push(pt(start,fondo+.179))
    if(i===tramos.length-1)borde.push(pt(end,fondo+.179),pt(end,.262))
    for(let d=start;d<end-.25;d+=1.844)
      ribbon(site,[pt(d,.173),pt(Math.min(end,d+.954),.173)],.128,azul,M.stripe,.041)
    for(const d of [start,end]){
      if(d===end && i!==4)continue
      ribbon(site,[pt(d,.132),pt(d,fondo-.119)],.103,azul,M.stripe,.042)
    }
  }
  for(const [v,color] of [[29.733,6],[41.371,3],[62.463,5]]){
    const {x,z,e}=bajada(city,v)
    const p=offset([x,z],(e.road.width+fondo)/2,0,e.yaw)
    if(city.inclinado(...p,e.yaw) || [-1.46,0,1.46].some(t=>city.collision(...offset(p,0,t,e.yaw),1.032)))continue
    city.prop('parked',...p,e.yaw,1.26,1.56,color).padHeight=.021
  }
  // La moto de la esquina queda en el último hueco de la banda
  // de aparcamiento. Quedan libres las losas hasta las jardineras.
  const {x,z,e}=bajada(city,65.816),yaw=e.yaw-1.433
  const p=offset([x,z],(e.road.width+fondo)/2,0,e.yaw)
  aparcarMoto(city,p,yaw,site.rng)
  return borde
}

// Ante el 57 se retranquea el bordillo otro coche. Mantener la
// salida del paso y los dos accesos laterales fuera de esa plaza.
function lateral(city){
  const q=city.net.nearest(...punto(-36.079,78.43),{drive:true,radius:1})
  if(q?.e.road.name!=='Calle Alcalde Muñoz' || q.e.dx>-.93)return []
  const {e,x,z}=q,d=q.t*e.len,w=e.road.width/2
  const plazas=city.parking.get(e.id)||[],depth=2.103
  if(plazas.some(b=>b.s===1 && b.end>d-2.861 && b.start<d+2.861))return []
  const pt=(r,t)=>local(...posicion(offset([x,z],w+r,-t,e.yaw)))
  const p=offset([x,z],w+depth/2,0,e.yaw)
  if(city.inclinado(...p,e.yaw) || [-1.46,0,1.46].some(t=>city.collision(...offset(p,0,t,e.yaw),1.032)))return []
  plazas.unshift({s:1,start:d-2.861,end:d+2.861,depth})
  e.reservas=plazas
  city.parking.set(e.id,plazas)
  city.prop('parked',...p,e.yaw,1.26,1.49,2).padHeight=.021
  return [pt(.167,-2.945),pt(depth+.185,-2.945),pt(depth+.185,2.945),pt(.167,2.945)]
}

function acera(site,borde){
  const {city,patch}=site
  const p=lista=>lista.map(q=>local(...q))
  const exterior=[...p([[-47.066,25.371],[-26.681,22.49],[-23.74,22.103],[-22.643,22.421],[-21.812,23.68]]),
    ...borde,...p([[-22.326,73.472],[-22.874,74.516],[-24.121,75.412],[-25.818,75.49]]),
    ...lateral(city),local(-43.274,74.497)]
  const cierre=p([[-43.179,68.834],[-28.677,69.415],[-27.966,51.631],[-28.246,26.602],
    [-30.244,24.988],[-47.012,27.331]])
  const contorno=exterior.concat(cierre)
  paving(site,contorno,0xa9a5a0,M.paving,losa,3.396,[],1.29)
  surface(site,contorno,losa)
  ribbon(site,exterior,.152,0xb4a89b,M.marble,-.057,false,.197)
  // El cruce genérico termina a escuadra. Continuar el asfalto
  // en las dos cuñas que dejan los bordillos redondeados.
  for(const esquina of [
    [[-21.902,73.392],[-22.112,75.892],[-25.963,75.707],[-25.818,75.46],
      [-24.143,75.389],[-22.906,74.487],[-22.353,73.439]],
    [[-26.614,22.376],[-21.644,21.587],[-21.493,23.787],[-21.839,23.717],
      [-22.665,22.487],[-23.785,22.157],[-26.681,22.524]]
  ]){
    const puntos=p(esquina)
    paving(site,puntos,0xf2f1e9,M.road,.011,7)
    surface(site,puntos,.011)
  }
  for(const v of [70.668,72.349])for(let i=0;i<8;i++){
    const u=-41.296+2.486*i
    if(v>72 && i>=1 && i<=3)continue
    patch(...local(u,v+.053*(u+33)),.493,.493,0x716964,M.paving,losa+.014,3.396,.053)
  }
  city.net.assignCrossings([punto(-25.763,19.178),punto(-25.814,78.988),punto(-18.539,71.912)])
  // Remate de botones en los tres desembarcos de esta acera.
  for(const [u,v,w,d,a] of [[-25.381,22.972,3.053,.883,-.138],[-25.619,74.822,3.055,.928,.051],
    [-22.879,71.614,.935,3.163,.071]])
    patch(...local(u,v),w,d,0xc79962,M.tactile,losa+.021,.077,a)
}

function fila(city){
  const luces=[25.39,44.616,67.237]
  for(const v of [29.352,38.47,49.834,63.619,...luces]){
    const {x,z,e}=bajada(city,v)
    const luz=luces.includes(v)
    const p=offset([x,z],luz?5.917:6.251,0,e.yaw)
    if(city.collision(...p,.653))continue
    const o=city.prop(luz?'lamp':'tree',...p,e.yaw,luz?.122:.217,luz?6.259:4.963)
    o.y=city.land.base(...p)+losa
    if(luz)o.finish={family:'rambla',paint:0x888882}
    else Object.assign(o,{copa:'ficus',poda:true,anchoCopa:1.482,alcorque:true})
  }
}

function señales({m,at,prop}){
  const paso=local(-23.813,74.564),entrada=local(-22.731,73.519)
  prop(...paso,.081,2.935)
  prop(...entrada,.081,3.126)
  at(...paso,0,()=>{
    m.post(0,0,0,2.556,.046,0x939597,M.metal,6)
    m.box(0,2.607,0,.672,.681,.056,cal,M.metal)
    m.box(0,2.607,0,.614,.622,.073,0x21508a,M.metal)
    m.box(0,2.607,-.038,.667,.681,.019,0x8d8982,M.metal)
    m.tri([-.284,2.381,.046],[.284,2.381,.046],[0,2.866,.046],cal,M.metal)
    const linea=(u,v,x,y)=>m.tube([u,v,.061],[x,y,.061],.017,.017,0x2d3539,M.metal,5,false)
    m.tube([.014,2.657,.055],[.014,2.657,.068],.037,.037,acero,M.metal,8)
    linea(.005,2.621,-.019,2.52)
    linea(-.019,2.52,-.092,2.438)
    linea(-.019,2.52,.058,2.439)
    linea(-.071,2.55,.006,2.595)
    linea(.006,2.595,.083,2.551)
    for(let i=-2;i<=2;i++)m.box(i*.092,2.412,.069,.061,.031,.013,acero,M.metal)
  })
  at(...entrada,.067,()=>{
    m.post(0,0,0,2.754,.049,0x777a76,M.metal,6)
    m.tube([0,2.811,-.031],[0,2.811,.031],.329,.329,0xbf3933,M.metal,20)
    m.tube([0,2.811,-.057],[0,2.811,-.027],.329,.329,0x92908a,M.metal,20)
    m.box(0,2.811,.046,.483,.131,.024,cal,M.metal)
  })
}

// Dos jardineras de chapa encuadran el paso de Alcalde Muñoz.
// El extracto ya trae el árbol que queda hacia el portal del 59.
function maceta({m,at,prop,city},u,v){
  const p=punto(u,v)
  let t=city.features.cell(...p).find(t=>t.type==='tree' && distance(p,[t.x,t.z])<.17)
  if(!t)t=city.prop('tree',...p,giro,.122,2.14)
  Object.assign(t,{copa:'bola',height:2.14,anchoCopa:.662,y:city.land.base(...p)+.656})
  const q=local(...posicion([t.x,t.z]))
  prop(...q,.547,.872)
  at(...q,.052,()=>{
    m.box(0,.485,0,.849,.618,.849,0x777779,M.metal)
    m.box(0,.789,0,.892,.071,.892,acero,M.metal)
    m.floor(0,.83,0,.787,.787,0x65523b,M.dirt)
    for(const x of [-.424,.424])for(const z of [-.424,.424])
      m.box(x,.464,z,.043,.764,.043,acero,M.metal)
  })
}

export function aceraMarmia(world){
  forecourt(world,[...punto(-34,47),giro],site=>{
    const borde=estacionamiento(site)
    if(!borde)return
    acera(site,borde)
    fila(site.city)
    maceta(site,-27.92,73.96)
    maceta(site,-23.842,73.51)
    señales(site)
  },38,213)
}
