import { anexo } from './alzados-terriza.js'
import { arcadaColegio, casaOrden as residencial } from './colegio-san-leonardo.js'
import { pisosSobre, replantear, sobreZocalo } from './fincas.js'
import { forecourt } from './forecourt.js'
import { contorno } from './levante-arquitectura.js'
import { along, offset } from './math.js'
import { M } from './mesh.js'
import { cerramiento } from './patios-colegios.js'

const inicio=[422.92,-36.96],giro=-2.53435
const punto=(u,v)=>offset(inicio,u,v,giro)
const planta=p=>p.map(([u,v])=>punto(u,v))

// En el 2 hay una sola planta sobre la galería del patio y el
// pabellón principal tiene dos. El hueco arranca sobre el zócalo.
function pabellon(city,b){
  if(!b || b.plinth || b.facades || contorno(b).length!==8)return
  const p=contorno(b)
  b.levels=1
  b.height=4.817
  const alto=pisosSobre(city,b,[p[0],p[1],p[6],p[7]],1,3.546)
  const patio=planta([[134.63,-66.45],[116.95,-66.76],[116.67,-56.65],[134.36,-56.38]])
  alto.holes=[patio]
  anexo(city,b,0xc3a48e,{fachadas:[0,3,5,6],leonardo:arcadaColegio,acceso:{i:7,x:1.55,num:'2'}})
  anexo(city,alto,0xe6c9ac,{anillo:patio,relieve:1.117,leonardo:arcadaColegio})
}

// La crujía que da a Terriza acaba una planta antes que la de
// San Leonardo. Dos patios de luces flanquean el cuerpo central.
function casaOrden(city,b){
  if(!b?.plinth || b.facades || contorno(b).length!==6)return
  const [alto]=sobreZocalo(city,b)
  if(!alto || alto.levels!==3 || alto.modelo)return
  const p=contorno(b),c=along(p[5],p[0],.261)
  b.height=5.314
  alto.minHeight=b.height
  alto.height=b.height+9.653
  replantear(city,alto,[p[0],p[1],p[2],c])
  const ala=pisosSobre(city,b,[c,p[2],p[3],p[4],p[5]],2,6.434)
  const sur=planta([[135.1,-38.35],[126.19,-38.51],[126.16,-31.01],[134.89,-30.72]])
  const norte=planta([[134.72,-24.04],[125.71,-24.14],[125.58,-17.36],[134.53,-17.1]])
  alto.holes=[sur,norte]
  const torre=pisosSobre(city,alto,[sur[3],sur[2],punto(123.52,-31.23),punto(123.64,-27.1),
    punto(125.77,-27.05),norte[1],norte[0]],2,5.825)
  anexo(city,b,0xc9af99,{leonardo:residencial,acceso:{i:5,x:3.171,num:'4'}})
  anexo(city,ala,0xe1c0ab,{fachadas:[2,3],leonardo:residencial})
  anexo(city,alto,0xe2c1a8,{anillo:[sur[0],sur[1],norte[2],norte[3]],relieve:1.089,leonardo:residencial})
  anexo(city,torre,0xe8c5a5,{fachadas:[0,1,5,6]})
}

function recreo(site){
  const {m,tree,h,patch,rect,rng}=site
  patch(-1,-.324,51.25,48.842,0xbfb8ab,M.plaster,-.032)
  for(const u of [-21.293,-13.688,-5.815,1.752,9.731,16.909,23.172]){
    const arbol=tree(u,-18.484+rng()*1.23,'tree',7.493+rng()*2.13)
    if(!arbol)continue
    arbol.copa='extendida'
    arbol.anchoCopa=3.649+rng()*.831
  }
  for(const [u,v] of [[-21,8.4],[-7.847,12.88],[14.67,9.791],[19.769,-6.34]]){
    const y=h(u,v)
    m.box(u,y-.016,v,1.746,.86,1.748,0xdac6ae,M.plaster)
    m.floor(u,y+.418,v,1.443,1.443,0x645b47,M.dirt)
    rect(u,v,1.733,1.733,.473)
    m.ellipsoid(u,y+.93,v,.873,.836,.918,0x576c38,M.grass,8,4)
    for(const s of [-1,1])tree(u+s*2.169,v,'bench',.937,Math.PI/2)
  }
}

function tapia(site){
  const {m,h,patch,rect}=site
  patch(0,-8.667,44.871,17.996,0xd0b499,M.tile,-.036)
  // Los últimos metros de la calle quedan entre la escuela y la casa
  // de la orden. El muro cierra también la esquina de los dos patios.
  const cerco={altura:3.566,base:2.536,color:0xbb9a86,metal:0x493f3a}
  cerramiento(site,[-22.22,0],[4.351,.014],cerco)
  cerramiento(site,[8.671,.015],[22.19,.047],cerco)
  cerramiento(site,[21.742,-10.51],[21.742,-16.52],cerco)
  const u=6.511,y=h(u,0)
  m.box(u,y+1.414,0,4.421,3.988,.207,0x544d42,M.metal)
  for(let i=0;i<36;i++)m.box(u+(i-17.5)*.117,y+1.366,.122,.034,3.978,.039,0x766458,M.metal)
  m.box(u,y+3.434,0,4.435,.181,.437,0xe0cdb6,M.marble)
  rect(u,0,4.438,.246,3.49)
}

export function* anexosMaria(world,finca){
  const {city}=world
  pabellon(city,finca(288.74,-59.91))
  casaOrden(city,finca(304.27,-91.52))
  const aulas=finca(344.53,-65.01),sur=finca(349.8,6.39)
  if(aulas && contorno(aulas).length===12 && !aulas.facades){
    aulas.height=12.344
    anexo(city,aulas,0xddb49d,{fachadas:[0,1,3,5,7,8,10,11]})
  }
  if(sur && contorno(sur).length===11 && !sur.facades)anexo(city,sur,0xd9b39a)
  yield
  forecourt(world,[...punto(84,-52),giro],recreo,39,232)
  forecourt(world,[...punto(92,-4.736),giro],tapia,32,214)
}
