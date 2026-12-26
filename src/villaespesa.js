import { aticosVillaespesa, viviendasVillaespesa } from './balcones-villaespesa.js'
import { pisosSobre, replantear } from './fincas.js'
import { forecourt } from './forecourt.js'
import { alta, colocar } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { liceo, waisen } from './locales-villaespesa.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { jardinVillaespesa } from './jardin-villaespesa.js'
import { vistaBarrio } from './vistas-barrio.js'
import { porticos, retiro, soportal } from './porticos-villaespesa.js'
import { paving, surface } from './suelo.js'

const plaza='Plaza Doctor Antonio Villaespesa',machado='Calle Hermanos Machado'
const ingeniero='Calle Ingeniero López Rodríguez'

// La llegada, entre las columnas y el escaparate, debe dejar a la
// espalda un arco libre para que el pilar no tape al personaje.
function llegada(city,t,calle,u,v=1.683){
  if(!t)return
  const access=offset(t.wall,u,v,Math.atan2(t.dz,t.dx))
  const q=city.net.nearest(...access,{drive:true,radius:14,filter:e=>e.road.name===calle})
  t.arrival={access,face:t.face,carAccess:q && [q.x,q.z],pitch:-.146}
}

// El ático ahora descansa sobre las viviendas. La cota del nuevo
// zócalo sólo sirve para el volumen que empieza justo encima de él.
function sobreViviendas(city,b,atico){
  const diferencia=city.land.base(b.cx,b.cz)-city.land.base(atico.cx,atico.cz)
  delete atico.datum
  atico.minHeight+=diferencia
  atico.height+=diferencia
}

// Desde General Moscardó hacia la plaza. Bajo las viviendas hay una
// lonja más pequeña. Los retranqueos de los patios empiezan en el primer
// piso, mientras la fila de arcos da la vuelta completa a cada manzana.
function bloque(city,b,atico,p,x,z,w,d){
  const a=retiro,l=w-a,r=d-a
  const forma=pts=>pts.map(([u,v])=>p(x+u,z-v))
  const bajos=forma([[a,a],[l,a],[l,r],[a,r]])
  const pisos=forma([[0,0],[w,0],[w,6.802],[l,6.802],[l,d-6.802],[w,d-6.802],
    [w,d],[0,d],[0,d-6.802],[a,d-6.802],[a,6.802],[0,6.802]])
  replantear(city,b,bajos)
  // El recorte automático del segundo bloque dejaba un falso túnel
  // sobre la calzada. Ninguna de las dos huellas alcanza ahora el carril.
  delete b.passages
  delete b.clearance
  const {height,levels}=b
  b.height=4.039
  b.levels=1
  b.frentesCentro=bajos.map(()=>soportal)
  pisosSobre(city,b,pisos,levels-1,height-b.height).modelo=viviendasVillaespesa
  sobreViviendas(city,b,atico)
  atico.modelo=aticosVillaespesa
  porticos(city,b)
}

function cuatro(city,finca,p){
  const b=finca(388.47,396.94),atico=finca(388.17,396.94)
  const t=b?.facades?.get(11)?.[0]
  if(t?.title!=='Café bar Liceo' || b.facades.size!==1 || !b.plinth || atico?.minHeight!==b.height)return
  bloque(city,b,atico,p,4.467,-3.791,18.963,19.746)
  b.facades.delete(11)
  b.facades.set(0,[colocar(t,b,0,.048,8.094)])
  t.modelo=liceo
  t.number='6'
  llegada(city,t,t.street,-1.371)
  const puerta=alta(city,b,3,5.384,8.998,'door','','4',portalRambla,plaza)
  llegada(city,puerta,ingeniero,-.967)
}

function cinco(city,finca,p){
  const b=city.blocks.cell(392.61,429.44).find(t=>Math.hypot(t.cx-392.61,t.cz-429.44)<.1 &&
    t.passages?.length===1 && t.clearance===4.15 && !t.modelo && !t.modelled && !t.facades?.size)
  const atico=finca(392.99,428.77)
  if(!b?.plinth || atico?.minHeight!==b.height)return
  bloque(city,b,atico,p,37.28,-3.566,19.54,19.538)
  const puerta=alta(city,b,1,5.169,8.795,'door','','5',portalRambla,plaza)
  llegada(city,puerta,machado,-.826)
  const farmacia=alta(city,b,1,8.889,14.143,'pharmacy','Farmacia Waisen','29',waisen,machado)
  llegada(city,farmacia,machado,1.371,1.546)
}

function losas(site){
  const contorno=[[4.506,-3.404],[58.676,-3.404],[58.676,-32.107],[4.506,-33.818]]
  paving(site,contorno,0xd09987,M.tile,.134,3.319,[],1.516)
  surface(site,contorno,.134)
  jardinVillaespesa(site)
}

export function* villaespesa(world,e,finca){
  const {city}=world,giro=Math.atan2(e.dz,e.dx),p=(u,v)=>offset(e.a,u,v,giro)
  cuatro(city,finca,p)
  yield
  cinco(city,finca,p)
  yield
  forecourt(world,[...e.a,giro],losas,70,181)
  vistaBarrio(city,'Oliveros',{key:'PlazaVillaespesa',description:plaza,aliases:['Soportales de Oliveros'],
    access:p(30.461,-7.535),face:p(30.874,-24.347),carAccess:p(30.461,0),pitch:-.143,hour:11.396})
  yield
}
