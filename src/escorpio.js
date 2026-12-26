import { balconDos, escorpioDos, escorpioUno, esquinaSalitre } from './alzados-escorpio.js'
import { altoRambla } from './ejes-rambla.js'
import { escaparates } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { barAnfiteatro, chilecito, elDorado, lateralChilecito, laCalle, lolita } from './locales-escorpio.js'
import { portalRambla } from './locales-neyra.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { galeriaOscura, hueco } from './miradores-rambla.js'
import { apoyar } from './pares-altamira.js'
import { mesaCalle } from './terrazas-centro.js'

const avenida='Avenida Federico García Lorca',hueso=0xe6ded4

function local(t,b,i,l,r,number,modelo=t.modelo,aliases){
  return Object.assign(colocar(t,b,i,l,r),{street:avenida,number,modelo,aliases})
}

function llegada(city,t,u,v){
  const access=offset(altoRambla,u,v,altoRambla[2])
  const q=city.net.nearest(...access,{drive:true,radius:24,filter:e=>e.rambla && e.dz>0})
  if(q)t.arrival={access,face:t.face,carAccess:[q.x,q.z],pitch:-.044}
}

function bajo({m,w,nivel,y,cota,filas,semilla,detalle}){
  paño(m,0,(y+nivel)/2,0,w,nivel-y,hueso,M.marble,[0,0,w/3,(nivel-y)/3])
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  m.box(0,nivel-.081,.13,w,.162,.31,0xcac1b2,M.marble)
}

function vueltaBar(datos){
  const {m,w,nivel,cota,detalle}=datos
  const d=6.136,x=(w-d)/2,y=cota(x)
  bajo({...datos,filas:[{l:w-d,r:w}]})
  m.at(pose(x,y,0,0),()=>barAnfiteatro(m,null,d,nivel-y-.061,detalle))
}

function salitre(datos){
  const {m,w,nivel,cota,detalle}=datos
  const d=4.532,x=(d-w)/2,y=cota(x)
  bajo({...datos,filas:[{l:0,r:d}]})
  lateralChilecito(m,x,y,d,nivel-y-.078,detalle)
}

function uno(world,b){
  const [portal,bar]=b?.facades?.get(3)||[],chile=b?.facades?.get(4)?.[0]
  if(portal?.number!=='117' || bar?.title!=='Anfiteatro' || chile?.title!=='El Chilecito' ||
    b.plinth || contorno(b).length!==6)return
  const piso=apoyar(world.city,b,3.719)
  piso(508.23,-407.44,[1,3,5,6,7,9,11],escorpioUno)
  piso(501.14,-403.17)
  piso(507.53,-406.96)
  b.frentesCentro=[,,,vueltaBar,bajo,salitre]
  b.facades.delete(3)
  b.facades.set(4,[
    local(bar,b,4,.057,7.482,'117',barAnfiteatro,'Bar Anfiteatro'),
    local(portal,b,4,7.563,10.241,'117',portalRambla,'Edificio Escorpio I Rambla'),
    local(chile,b,4,10.283,14.181,'117',chilecito,'Pizzería Taquería El Chilecito')
  ])
  // En el hueco entre dos copas. La llegada oblicua que sirve para
  // la taquería deja el tronco entre la cámara y el portal del 117.
  llegada(world.city,portal,-35.28,-47.47)
  llegada(world.city,bar,-33.65,-43.1)
  const {x,z,yaw,w}=frente(contorno(b),3)
  forecourt(world,[x,z,yaw],site=>{
    for(let i=0;i<2;i++)mesaCalle(site,w/2-1.534-2.795*i,1.486,-Math.PI/2,i,null,0x714327,.069)
  },14,176)
}

function dos(city,b){
  const portal=b?.facades?.get(5)?.[0],dia=b?.facades?.get(4)?.[0]
  if(portal?.number!=='115' || dia?.title!=='Dia' || b.plinth || contorno(b).length!==6)return
  const piso=apoyar(city,b,3.716)
  b.frentesCentro=[,,,,bajo,bajo]
  b.facades.delete(5)
  b.facades.set(4,[
    local(portal,b,4,10.161,13.189,'115',portalRambla,'Edificio Escorpio II Rambla'),
    local(dia,b,4,13.272,22.608,'115')
  ])
  // El extracto deja vacío un piso bajo los dos casetones de la
  // cubierta. Diez alturas en Catastro, incluida la planta comercial.
  const cuerpo=(x,z,caras,modelo)=>{
    const t=piso(x,z,caras,modelo)
    if(t)Object.assign(t,{levels:9,height:b.height+9*3.1})
    return t
  }
  const bloque=cuerpo(502.39,-380.56,[6,10,12,17,21,25,29,30,35,36,38],escorpioDos)
  if(bloque){
    bloque.frentesCentro[10]=balconDos
    for(const i of [7,14,19])bloque.frentesCentro[i]=hueco
  }
  cuerpo(524.35,-373.16,[1],balconDos)
  cuerpo(523.09,-384.8,[4],balconDos)
  cuerpo(522.2,-392.58,[2],balconDos)
  cuerpo(513.67,-392.17,[0],escorpioDos)
  cuerpo(504.55,-389.94,[1],balconDos)
  cuerpo(494.99,-387.6,[0],balconDos)
  cuerpo(491.74,-386.81,[1],escorpioDos)
  piso(501.26,-369.28)
  piso(499.07,-377.6)
}

function vecinos(city,finca){
  const b=finca(515.01,-359.11)
  const [pub,puerta]=b?.facades?.get(4)||[]
  if(pub?.title==='La Calle' && puerta?.number==='113' && !b.plinth && contorno(b).length===6){
    const piso=apoyar(city,b,3.435)
    b.frentesCentro[4]=bajo
    local(pub,b,4,3.831,11.548,'113',laCalle,'La Calle Rock Café')
    local(puerta,b,4,12.493,15.147,'113',portalRambla)
    piso(515.01,-358.71,[17],hueco)
    piso(525.49,-358.46,[4,8,12],galeriaOscura)
    piso(512.54,-358.21)
  }
  const c=finca(504.82,-424.09),portal=c?.facades?.get(0)?.[0]
  if(portal?.number!=='119' || contorno(c).length!==4)return
  c.levels=10
  c.facades.delete(0)
  c.facades.set(1,[local(portal,c,1,4.413,7.117,'119',portalRambla,'Rambla 119')])
  const esquina=datos=>{
    bajo(datos)
    esquinaSalitre(datos)
  }
  c.frentesCentro=[esquina,esquina]
  alta(city,c,1,.086,4.353,'studio','El Dorado Electric Tattoo','119',elDorado,avenida)
  const salon=alta(city,c,0,8.893,14.26,'studio','Lolita Nails','119',lolita,avenida)
  // Entrar mirando a lo largo de la calle. De frente, la cámara
  // retrocedería hasta tropezar con los bajos de la acera de enfrente.
  llegada(city,salon,-46.917,-53.658)
}

// El bordillo describe una curva en este tramo. Seguir las normales
// de la calzada de bajada y dejar libre el paso de cebra del 115.
function arbolado({city,m,x:sx,z:sz,at}){
  const curva=e=>e.rambla && e.dz>0
  const fila=[-71.3,-64.5,-59.2,-52.7,-45.9,-39.8,-30.7,-20.4,-14.2,-8.2,-1.9,3.8,11.1]
  for(const v of [...fila,-67.8,-49.2,-33.5,-11.2,1.1]){
    const q=city.net.nearest(...offset(altoRambla,-23+.19*v,v,altoRambla[2]),{radius:11,filter:curva})
    if(!q)continue
    const {e}=q,luz=!fila.includes(v),palma=v===-39.8 || v===-14.2
    const [x,z]=offset([q.x,q.z],luz?4.216:4.71,0,e.yaw)
    if(city.collision(x,z,.866) || city.net.surface(x,z,.728,true))continue
    if(luz){
      const o=city.prop('lamp',x,z,e.yaw,.127,6.516)
      o.finish={family:'rambla',paint:0x848582}
      continue
    }
    const arbol=city.prop(palma?'palm':'tree',x,z,e.yaw,.222,palma?10.422:6.813)
    if(!palma)Object.assign(arbol,{copa:'ficus',poda:true,anchoCopa:2.486})
    at(x-sx,z-sz,e.yaw,()=>{
      m.box(0,.054,0,1.386,.161,1.386,0x948478,M.marble)
      m.floor(0,.14,0,1.248,1.248,0x5c5144,M.dirt)
      for(let j=-4;j<=4;j++)if(Math.abs(j)>1)
        m.box(0,.148,.133*j,1.183,.025,.077,0x403e38,M.metal)
    })
  }
}

export function* escorpio(world){
  const {city}=world,finca=fincasCentro(city)
  uno(world,finca(507.64,-407.03))
  yield
  dos(city,finca(502.11,-379.74))
  vecinos(city,finca)
  yield
  forecourt(world,[527,-393,0],arbolado,54,198)
  yield
}
