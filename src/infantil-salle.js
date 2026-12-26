import { M, UP } from './mesh.js'
import { bounds, pose, TAU } from './math.js'
import { paño, volumen } from './levante-arquitectura.js'
import { bars } from './precinct.js'
import { ventana } from './ventanas.js'
import { letters } from './lettering.js'
import { forecourt } from './forecourt.js'
import { nozzle } from './familias.js'
import { cerramiento } from './patios-colegios.js'
import { pistasSalle } from './pistas-salle.js'
import { estrellaSalle, pabellonSalle, tapiaSalle } from './tapia-salle.js'

const blanco=0xf5ebd9,verde=0x536845,azul=0x244e98,vidrio=0x47535b
const colores=[0xc94129,0x469757,0xfdc129,azul]

// Las dos plantas no tienen la misma huella. La banda de una planta
// entre Infantil y las pistas lleva marquesinas azules sobre las puertas.
function infantil(m,b,city,detalle){
  const y=b.minHeight,alto=b.height,taller=b.taller
  return volumen(m,b,city,y || taller?blanco:verde,l=>{
    const {w,i,wall}=l
    wall()
    m.box(0,alto-.217,0,w,.223,.326,blanco,M.plaster)
    if(w<1.6)return
    const n=Math.max(1,Math.floor(w/3.53)),paso=w/n
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*paso
      if(taller && !i && (j===1 || j===n-2)){
        ventana(m,x,1.103,.04,2.52,2.857,0x979e99,vidrio,detalle,2,true)
        m.box(x,2.584,.404,2.839,.159,.939,azul,M.metal)
        m.box(x,2.438,.841,2.839,.254,.081,azul,M.metal)
      }else{
        const ancho=Math.min(2.465,paso*.719)
        ventana(m,x,y+1.57,.049,ancho,taller?.814:1.524,0x7d604e,vidrio,detalle,2,true)
        if(!y && !taller && detalle)m.at(pose(x,0,0),()=>bars(m,ancho,.2,.728,1.716,0x484946))
      }
    }
    if(!y && !taller && i>=3 && i<=8 && detalle){
      for(let j=0;j<w/.246;j++){
        const x=-w*.5+(j+.5)*.246
        paño(m,x,.344,.22,.209,1.13,colores[(i+j)%4],M.metal)
        m.post(x,.868,.217,.092,.102,colores[(i+j)%4],M.metal,6,.067)
      }
    }
  },alto,taller?0xaaa79f:0xc78160)
}

function pabellones(city,{punto}){
  const parcela=(x,z)=>city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.15 &&
    !t.monument && !t.modelo && !t.modelled && !t.passages && !t.facades && !t.plinth)
  const anexo=parcela(419.63,86.44)
  if(anexo && !anexo.minHeight && anexo.points.length===8){
    anexo.modelo=pabellonSalle
    anexo.height=3.253
  }
  const b=parcela(476.22,13.64),t=parcela(471.43,13.64)
  if(!b || !t || !t.minHeight || b.minHeight || t.datum)return
  // El ala junto a la Rambla pierde un piso antes de la verja del patio.
  const planta=[[-59.572,-27.76],[-59.5,0],[-51.3,0],[-51.4,-6.7],[-49.5,-6.7],[-49.62,-27.76]]
  const points=planta.map(p=>punto(...p))
  Object.assign(t,bounds(points),{points,outer:points})
  t.minHeight=b.height+city.land.base(b.cx,b.cz)-city.land.base(t.cx,t.cz)
  t.height=t.minHeight+3.173
  b.modelo=t.modelo=infantil
  const fondo=[[-54.447,-32.949],[-28.126,-32.787],[-28.109,-42.247],[-54.442,-42.226]].map(p=>punto(...p))
  const box=bounds(fondo)
  if(!city.available(fondo,box,null))return
  city.addBuilding({points:fondo,height:3.596,levels:1,type:'school'},box)
  const edificio=city.buildings.at(-1)
  edificio.taller=true
  edificio.modelo=infantil
}

function puerta({at,m,rect},u,v,w){
  at(u,v,0,()=>{
    m.box(0,.964,0,w,2.788,.132,azul,M.metal)
    m.box(0,1.255,.093,.055,2.218,.066,0x243b59,M.metal)
    for(const s of [-1,1]){
      m.box(s*w/2,1.094,0,.451,3.187,.521,blanco,M.plaster)
      m.box(s*w/2,2.706,0,.532,.132,.593,blanco,M.marble)
      m.box(s*.17,1.175,.174,.059,.346,.083,0xc0ad81,M.metal)
    }
    estrellaSalle(m,(x,y)=>[x,1.71+y,.134],.492)
  })
  rect(u,v,w,.268,2.38)
}

function recreo(site){
  const {m,p,city,at}=site
  city.land.platform(...p(-35.331,-17.847),12.758,13.946,site.a,2.804)
  site.patch(-35.132,-16.544,27.383,32.463,0xd19d53,M.rubber,-.028)
  at(-40.098,-18.483,Math.PI/2,()=>{
    estrellaSalle(m,(x,y)=>[x,.029,-y],2.467)
    for(const s of [-1,1]){
      letters(m,s<0?'La':'Salle',null,null,3.33,1.085,azul,(x,y)=>[x+s*3.387,.032,-y])
    }
    // Rayuela y camino de círculos de colores sobre el caucho.
    let k=0
    for(let i=0;i<7;i++)for(let j=0;j<(i%2?2:1);j++){
      const u=-9.622+i*.828,v=4.039+(i%2?j-.5:0)*.81
      m.floor(u,.021,v,.791,.788,colores[k%4],M.stripe)
      letters(m,String(++k),null,null,.682,.455,0x292d37,(x,y)=>[u+x,.025,v-y])
    }
    for(let i=0;i<22;i++){
      const u=9.584-i*.747,v=5.901+1.742*Math.sin(.498*i)
      const q=t=>[u+.38*Math.sin(t*TAU/10),.026,v+.38*Math.cos(t*TAU/10)]
      for(let j=0;j<10;j++)m.tri([u,.026,v],q(j),q(j+1),colores[i%3],M.stripe,UP)
    }
  })
  const pretil={color:blanco,altura:2.273,base:1.291,metal:azul}
  cerramiento(site,[-44.29,-.211],[-34.82,-.211],pretil)
  puerta(site,-32.28,-.211,5.08)
  cerramiento(site,[-29.74,-.211],[-21.597,-.211],pretil)
  cerramiento(site,[-28.179,-33.145],[-21.368,-33.145],pretil)
}

function fuente({at,m,rect,h,y}){
  const u=.218,v=-37.563,base=h(u,v)
  at(u,v,0,()=>{
    m.box(0,.01,0,4.118,.81,1.494,0xaaa18b,M.marble)
    m.floor(0,.436,0,3.892,1.293,0x81b3af,M.lake)
    for(const s of [-1,1]){
      m.box(0,.456,s*.726,4.222,.166,.216,blanco,M.marble)
      m.box(s*2.013,.456,0,.196,.165,1.279,blanco,M.marble)
    }
    for(let i=0;i<3;i++)nozzle(m,(i-1)*1.046,.446,0,i===1?.975:.718,i,y+base)
  })
  rect(u,v,4.217,1.606,.537)
}

export function patiosSalle(world,sede){
  const {f}=sede
  if(Math.abs(f.w-43.19)>.14)return
  pabellones(world.city,sede)
  forecourt(world,[f.x,f.z,f.yaw],site=>{
    recreo(site)
    fuente(site)
    pistasSalle(site)
    tapiaSalle(site)
    cerramiento(site,[-59.491,-38.45],[-59.473,-98.561],{altura:3.184,base:1.691,color:blanco,metal:azul})
  },92,318)
}
