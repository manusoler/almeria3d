import { forecourt } from './forecourt.js'
import { colocar } from './locales-centro.js'
import { bounds, offset, pose, TAU } from './math.js'
import { cafePair, table } from './merenderos.js'
import { M } from './mesh.js'
import { cafeTable } from './mobiliario.js'
import { piedraPaseo } from './paseo.js'
import { puestoAmalia, mostrador } from './puesto-amalia.js'
import { paving, surface } from './suelo.js'
import { freeTable } from './terraza.js'
import { vistaBarrio } from './vistas-barrio.js'

const suelo=.093,azul=0x203757

// La plaza se estrecha entre las dos calles. Mantener el itinerario
// a pie de los Refugios por detrás del puesto y el bordillo al norte.
function enlosado(site){
  const {city,tree,y,h}=site
  const borde=city.survey?[[-12.442,-3.758],[-9.584,-4.211],[12.754,-4.085],
    [13.211,5.323],[6.003,4.191],[3.451,3.63],[-12.864,9.945]]:
    [[-8.606,-3.512],[10.509,-3.512],[10.331,2.416],[-6.532,10.384],[-8.607,6.351]]
  paving(site,borde,piedraPaseo,M.tile,suelo,2.928,[],1.382)
  surface(site,borde,suelo)
  for(const [u,v] of city.survey?[[-8.647,3.682],[10.924,.168]]:[[-7.211,3.841]]){
    const t=tree(u,v,'tree',7.464)
    if(t)Object.assign(t,{y:y+h(u,v)+suelo,copa:'redonda',alcorque:true})
  }
}

function velador(site,u,v,ocupado){
  const {m,p,city,y,h,a,rect}=site
  const base=h(u,v)+suelo+.026,giro=u>0?-Math.PI/2:Math.PI/2
  m.at(pose(u,base,v,giro),()=>{
    m.box(0,-.125,0,1.514,.248,2.215,piedraPaseo,M.tile)
    table(m,0xdbae79,0,1,azul)
    for(const s of [-1,1]){
      const z=s*(cafeTable.chair+.188)
      m.box(0,.866,z,.459,.048,.06,azul,M.metal)
      m.box(0,.629,z,.459,.035,.058,azul,M.metal)
      for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)
        m.box(i*.075,.666+j*.072,z,.019,.018,.064,azul)
      // Solo un filete en el borde, sin recrecer el apoyo del vaso.
      const {x,surface,plate,z:centro}=cafeTable
      const borde=(i,r)=>[s*x+r*Math.cos(i*TAU/24),surface+plate+.001,s*centro+r*Math.sin(i*TAU/24)]
      for(let i=0;i<24;i++)m.quad(borde(i,.137),borde(i,.131),borde(i+1,.131),borde(i+1,.137),0x833731,M.porcelain)
    }
  })
  city.addStep(...p(u,v),1.514,2.215,a+giro,y+base)
  rect(u,v,.953,2.04,ocupado?1.57:1.04,giro)
  if(ocupado)cafePair(city,p(u,v),y+base,a+giro,u>0?5:3,2.27)
  else return freeTable(city,p(u,v),y+base,a+giro,{order:'americano',side:-1})
}

// En el callejero el nodo del quiosco estaba asignado a una tienda
// de la manzana de La Castiza. Conservar su ficha y su índice.
function situar(city,p){
  const {ancho,fondo}=mostrador,w=ancho/2,d=fondo/2
  const points=[p(w,-d),p(-w,-d),p(-w,d),p(w,d)]
  city.addBuilding({points,type:'kiosk',height:3.72,levels:1},bounds(points))
  const b=city.buildings.at(-1)
  b.modelled=true
  if(!city.survey)return
  const casa=city.blocks.cell(-43.18,-167.2).find(t=>Math.hypot(t.cx+43.18,t.cz+167.2)<.15)
  const fila=casa?.facades?.get(1),t=fila?.find(t=>t.title==='Quiosco Amalia')
  if(!t)return
  casa.facades.set(1,fila.filter(o=>o!==t))
  colocar(t,b,3,.042,fondo-.042)
  t.street='Plaza Manuel Pérez García'
  t.aliases='Kiosco Amalia Kiosko Amalia Puerta de Purchena'
  b.facades=new Map([[3,[t]]])
  return t
}

export function* amalia(world){
  const {city}=world,real=city.survey
  // En el plano aproximado Cruces Bajas pasa por la posición real.
  const a=real?-.201:-.186
  const centro=real?[-34.32,-185.64]:offset([-20.86,-183.97],0,1.563,a)
  const sitio=[...centro,a]
  let ficha
  forecourt(world,sitio,site=>{
    ficha=situar(city,site.p)
    enlosado(site)
  },17,262)
  yield
  forecourt(world,sitio,site=>puestoAmalia(site,suelo),6,198)
  yield
  let silla
  const {p}=forecourt(world,sitio,site=>{
    // Al este el carril bici termina a la altura de la primera mesa.
    // Hacia los Refugios la acera se ensancha y cabe otra fila.
    silla=velador(site,5.412,-.152,false)
    velador(site,-5.151,-.721,true)
    velador(site,-5.151,1.573,false)
  },9,123)
  const carAccess=p(5.31,real?-7.735:-6.58)
  const llegada={access:p(4.402,1.291),face:p(0,0),pitch:-.121,carAccess}
  if(ficha)ficha.arrival=llegada
  vistaBarrio(city,'Centro',{key:'Amalia',description:'Kiosco Amalia',
    aliases:['Quiosco Amalia','Kiosko Amalia','Plaza Manuel Pérez García','Puerta de Purchena'],
    ...llegada,hour:11.151})
  vistaBarrio(city,'Centro',{key:'Americano',description:'Americano en el Kiosco Amalia',
    aliases:['Tomar un americano','Kiosko Amalia','Quiosco Amalia','Puerta de Purchena'],
    access:silla.cafe.stand,seat:silla,face:p(0,3.435),pitch:.068,hour:11.151,carAccess,
    activityInfo:{group:'cafe',icon:'cafe',title:'Tomar un americano',venue:'Kiosco Amalia · Puerta de Purchena',
      hint:'Siéntate en la terraza y prueba la bebida rosa con leche, crema de cola, limón y canela.',
      aliases:'quiosco kiosko plaza Manuel Pérez García terraza Almería'}})
}
