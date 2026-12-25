import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { forecourt } from './forecourt.js'
import { ribbon } from './suelo.js'
import { solado, visita } from './plazas.js'
import { cafePair, parasol, table } from './merenderos.js'
import { bloquesBalneario } from './zapillo-barrio-bloques.js'

const eje=[773,1042,.494],cota=-.013
const borde=[
  [-11.93,-26.91],[18.88,-28.24],[19.43,-19.35],[13.88,-18.95],
  [14.44,-8.71],[20.82,-8.98],[20.89,-6.49],[13.46,-6.08],
  [14.09,4.76],[19.84,4.27],[20.37,14.18],[18.41,15.92],
  [0,16.76],[-.18,13.87],[-.58,5.19],[-3.29,5.25],[-3.31,4.46],
  [-9.18,4.69],[-9.17,5.34],[-16.33,5.58],[-16.33,4.62],[-23.05,4.87],
  [-23.08,5.64],[-25.59,5.73],[-25.82,1.21],[-40.13,1.53],[-40.41,-6.91],
  [-35.94,-7.77],[-24.11,-8.25],[-24.29,-16.46],[-21.45,-16.57],[-21.43,-15.99],
  [-15.68,-16.23],[-15.72,-15.45],[-10.57,-15.69],[-10.71,-18.02],[-11.26,-18.11]
]
// La manzana aproximada se abre al norte. El paso al sur rodea el testero
// de la librería y desemboca entre los dos bloques en ángulo.
const bordeLocal=[
  [-22.38,-17.16],[7.35,-20.47],[29.21,-11.03],[31.68,5.818],
  [24.12,8.91],[22.56,6.27],[7.481,11.88],[12.33,24.91],[2.12,18.43],
  [9.47,1.13],[-5.61,-5.352],[-7.61,-.162],[-23.81,-7.12]
]

function luminaria({m,city,h,p,y,rect},u,v){
  const b=h(u,v)+cota
  m.post(u,b-.235,v,.654,.119,0x67696b,M.metal,8,.096)
  m.post(u,b+.397,v,3.257,.086,0xd1d4d8,M.metal,7,.053)
  m.post(u,b+3.611,v,.221,.106,0x646973,M.metal,9,.419)
  m.post(u,b+3.824,v,.078,.432,0xffefcf,M.lamp,10)
  m.post(u,b+3.887,v,.063,.473,0x606975,M.metal,10,.437)
  m.post(u,b+3.933,v,.081,.412,0x838991,M.metal,10,.121)
  rect(u,v,.211,.211,4.014)
  city.fixture(p(u,v),y+b+3.841,.471)
}

function terraza({m,p,a,h,city,rect,y},u,v,giro,n,pareja,acento){
  for(let i=0;i<n;i++){
    const [x,z]=offset([u,v],0,(i-(n-1)*.5)*3.764,giro)
    const punto=p(x,z),b=h(x,z)+cota
    if(!city.site(...punto,1.352,2.407,a+giro,0))continue
    m.at(pose(x,b,z,giro),()=>{
      table(m,acento,0,1)
      parasol(m,0,0,0,1.76,3.103,0xfffdf1)
    })
    rect(x,z,.85,1.961,.934,giro)
    if(i===1)cafePair(city,punto,y+b,a+giro,pareja,pareja*1.651)
  }
}

function baldosas(s,real){
  solado(s,real?borde:bordeLocal,0xe6d7ce,M.paving,cota,3.427)
  const tramos=real?[
    [[-9.17,-26.72],[-8.75,-14.5],[-8.062,2.65],[-24.756,3.36]],
    [[16.22,-27.9],[16.48,-21.88],[11.39,-21.65],[12.57,6.34],[17.681,6.083],[18.11,15.73]],
    [[1.788,16.258],[1.376,2.293],[-8.062,2.65]],
    [[-38.33,-5.94],[-6.57,-7.16],[9.682,-7.87]]
  ]:[
    [[-19.71,-14.77],[7.07,-17.81],[26.74,-9.41],[28.03,4.61]],
    [[-20.95,-8.613],[-6.66,-2.62],[-4.436,-7.89],[12.2,-.038],[4.99,17.31]]
  ]
  for(const path of tramos)ribbon(s,path,.316,0xc58a72,M.tile,cota+.018)
}

export function balneario(world){
  const {city}=world,real=city.survey
  bloquesBalneario(city)
  const s=forecourt(world,eje,site=>{
    baldosas(site,real)
    if(real){
      terraza(site,9.407,-.547,-.047,3,2,0x296858)
      terraza(site,-18.576,.803,1.531,3,5,0xa14335)
      for(const punto of [[-8.755,-14.41],[-7.97,2.53],[1.68,14.29],[11.75,-17.2]])luminaria(site,...punto)
    }else{
      terraza(site,17.21,2.832,-1.936,3,2,0x296858)
      terraza(site,-14.91,-8.33,1.982,3,5,0xa14335)
      for(const punto of [[-5.241,-13.21],[11.55,-4.76],[23.745,-5.239]])luminaria(site,...punto)
    }
  },47,262)
  visita(s,'San Miguel','Balneario','Plaza del Balneario · Terrazas de San Miguel',
    real?[.553,-14.351]:[10,-18],real?[4.913,2.27]:[1,0],real?-.037:.024,12.784,
    ['Balneario San Miguel','El Cable Inglés','VAM Bar'])
  visita(s,'San Miguel','Zebras','Librería Zebras · Plaza del Balneario',
    real?[6.936,7.298]:[5.228,-6.994],real?[-.74,11.133]:[.248,-2.743],.014,15.17,
    ['Papelería Zebras','Espacio Zebras'])
}
