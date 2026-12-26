import { viviendasVillaespesa } from './balcones-villaespesa.js'
import { pisosSobre } from './fincas.js'
import { forecourt } from './forecourt.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alacena, bancoArtes } from './locales-artes.js'
import { alta, colocar } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { liceo, waisen } from './locales-villaespesa.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { jardinVillaespesa } from './jardin-villaespesa.js'
import { vistaBarrio } from './vistas-barrio.js'
import { retiro } from './porticos-villaespesa.js'
import { paving, ribbon, surface } from './suelo.js'
import { lonja, sobreViviendas, torresArtes } from './torres-artes.js'

const plaza='Plaza Doctor Antonio Villaespesa',machado='Calle Hermanos Machado'
const ingeniero='Calle Ingeniero López Rodríguez'

// La llegada, entre las columnas y el escaparate, debe dejar a la
// espalda un arco libre para que el pilar no tape al personaje.
function llegada(city,t,calle,u,v=1.683){
  if(!t)return
  const access=offset(t.wall,u,v,Math.atan2(t.dz,t.dx))
  const q=calle && city.net.nearest(...access,{drive:true,radius:14,filter:e=>e.road.name===calle})
  t.arrival={access,face:t.face,carAccess:q && [q.x,q.z],pitch:-.146}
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
  const {height,levels}=b
  lonja(city,b,bajos)
  pisosSobre(city,b,pisos,levels-1,height-b.height).modelo=viviendasVillaespesa
  sobreViviendas(city,b,atico)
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

// El bajo de La Alacena sigue en el extracto junto al Santander.
// Mantener la misma ficha al llevar la tienda a la plaza del Vicario.
function unoATres(city,finca,p,giro){
  const b=city.blocks.cell(421.26,408.47).find(t=>Math.hypot(t.cx-421.26,t.cz-408.47)<.1 &&
    t.passages?.length===1 && t.clearance===3.1 && !t.modelo && !t.modelled)
  const aticos=[finca(416.01,391.95),finca(418.51,409.65),finca(422.81,424.9)]
  const tienda=b?.facades?.get(13)?.[0],banco=b?.facades?.get(15)?.[0]
  const bajo=finca(481.5,456.1)
  if(!b?.plinth || b.facades?.size!==2 || b.levels!==9 || aticos.some(t=>t?.minHeight!==b.height) ||
    tienda?.title!=='La Alacena Castellana' || banco?.title!=='Banco Santander' ||
    !bajo || bajo.facades?.size || bajo.points.length!==10 || frente(contorno(bajo),8).w<15.71)return
  torresArtes(city,b,aticos,p,giro)
  b.facades=new Map([[2,[colocar(banco,b,2,14.585,42.284)]]])
  const artes='Calle José Artés de Arcos',techo=b.height+city.land.base(b.cx,b.cz)-city.land.base(...banco.wall)
  Object.assign(banco,{number:'8',modelo:bancoArtes,techo})
  const puerta=(banco.l-banco.r)*2/7
  banco.face=offset(banco.wall,puerta,.165,Math.atan2(banco.dz,banco.dx))
  llegada(city,banco,artes,puerta+1.507)
  const uno=alta(city,b,3,4.466,8.396,'door','','1',portalRambla,plaza)
  llegada(city,uno,ingeniero,-.642)
  const dos=alta(city,b,0,20.991,25.002,'door','','2',portalRambla,plaza)
  llegada(city,dos,null,-.523)
  // Llegar por el jardín y aparcar al lado, sin tapar el eje del paseo.
  if(dos)Object.assign(dos.arrival,{carAccess:p(34.642,0),streetGate:p(30.461,0)})
  const tres=alta(city,b,2,4.139,8.167,'door','','3',portalRambla,plaza)
  llegada(city,tres,artes,-.761)
  bajo.facades=new Map([[8,[colocar(tienda,bajo,8,.183,8.396)]]])
  Object.assign(tienda,{number:'2',street:'Plaza Vicario Andrés Pérez Molina',modelo:alacena})
  llegada(city,tienda,null,-1.896,3.682)
  tienda.arrival.carAccess=p(84.72,-61.01)
}

function losas(site){
  const norte=[4.81,-49.987],sur=[60.416,-49.257]
  const contorno=[[4.506,-3.404],[58.676,-3.404],[58.676,-31.917],[60.346,-32.054],
    sur,norte,[4.512,-33.715]]
  paving(site,contorno,0xd09987,M.tile,.134,3.319,[],1.516)
  surface(site,contorno,.134)
  ribbon(site,[[4.986,-32.735],[58.618,-32.008],[58.885,-49.268]],.174,0xf0cea7,M.marble,.151)
  const calle=[norte,sur,[60.457,-55.489],[4.966,-56.734]]
  paving(site,calle,0xb7b6b9,M.paving,.144,2.966,[],1.439)
  surface(site,calle,.144)
  ribbon(site,[[5.171,-56.621],[60.351,-55.392]],.155,0x959392,M.marble,.163)
  jardinVillaespesa(site)
}

export function* villaespesa(world,e,finca){
  const {city}=world,giro=Math.atan2(e.dz,e.dx),p=(u,v)=>offset(e.a,u,v,giro)
  cuatro(city,finca,p)
  yield
  cinco(city,finca,p)
  yield
  unoATres(city,finca,p,giro)
  yield
  forecourt(world,[...e.a,giro],losas,85,198)
  vistaBarrio(city,'Oliveros',{key:'PlazaVillaespesa',description:plaza,aliases:['Soportales de Oliveros'],
    access:p(30.461,-7.535),face:p(30.874,-24.347),carAccess:p(30.461,0),pitch:-.143,hour:11.396})
  yield
}
