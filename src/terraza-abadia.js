import { forecourt } from './forecourt.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { ejePuerta } from './pub-abadia.js'
import { mesaCalle } from './terrazas-centro.js'
import { nombreAbadia } from './vidrieras-abadia.js'

const lienzo=0xfff0d7,acero=0xb3b6b7,grafito=0x343032

// Cada toldo cubre una fila de mesas. Los montantes y el antepecho
// dejan un paso continuo desde el bordillo hasta la puerta del pub.
function toldo({m,rect,prop},x,z,w,d,y){
  const u=w/2-.133,v=z-d
  m.box(x,y+3.377,v,w,.183,.192,grafito,M.metal)
  const l=Math.hypot(d,.291)
  m.at(pose(x,y+3.241,(z+v)/2,0,Math.atan2(.291,d)),()=>{
    m.box(0,0,0,w,.063,l,lienzo,M.cloth)
    for(const s of [-1,0,1])m.box(u*s,-.067,0,.057,.094,l,acero,M.metal)
  })
  m.box(x,y+2.861,z,w,.501,.065,lienzo,M.cloth)
  for(const s of [-1,1])m.box(x,y+2.865+s*.226,z+.036,w,.035,.021,acero,M.metal)
  nombreAbadia(m,x,y+2.859,z+.049,Math.min(w*.808,2.994),.366,grafito)
  const baranda=z-.114
  for(const s of [-1,1]){
    const a=x+s*u
    m.box(a,y+1.566,baranda,.107,3.126,.109,grafito,M.metal)
    m.box(a,y+.924,v,.075,1.833,.075,grafito,M.metal)
    m.ellipsoid(a,y+1.887,v,.118,.123,.119,lienzo,M.lamp,8,4)
    prop(a,v,.069,1.944)
  }
  for(const h of [.111,.942])m.box(x,y+h,baranda,2*u,.049,.051,acero,M.metal)
  const n=Math.round(2*u/1.26),paso=2*u/n
  for(let i=0;i<n;i++){
    const a=x-u+i*paso
    if(i)m.box(a,y+.47,baranda,.046,.928,.05,acero,M.metal)
    for(const s of [-1,1])m.tube([a,y+.527+.402*s,baranda],[a+paso,y+.527-.402*s,baranda],
      .024,.024,acero,M.metal,5)
  }
  rect(x,baranda,2*u+.147,.156,1.022)
}

function macetero({m,prop},x,y){
  const z=.466
  m.box(x,y+.228,z,.544,.44,.527,0xe4cbb1,M.marble)
  m.box(x,y+.45,z,.488,.019,.454,0x6a483d,M.dirt)
  for(let i=0;i<8;i++){
    const a=i*2.479
    m.tube([x,y+.442,z],[x+.184*Math.cos(a),y+1.147-.056*i,z+.174*Math.sin(a)],
      .063,.014,i%3?0x477653:0x89995b,M.grass,5)
  }
  prop(x,z,.315,1.148)
}

export function terrazaAbadia(world,{x,z,w,yaw}){
  let seat
  forecourt(world,[x,z,yaw],site=>{
    const {m,a,city,p,h,y}=site,real=city.survey
    // En el plano local la acera es más estrecha y cabe una sola
    // mesa por toldo sin interrumpir el paso por el bordillo.
    const filas=real?[
      [-3.048,4.987,5.299,2.527,[-4.334,-1.815]],
      [3.718,5.379,5.221,2.693,[2.497,4.967]]
    ]:[
      [-2.889,4.347,3.824,2.066,[-2.806]],
      [2.786,4.309,3.759,2.024,[2.774]]
    ]
    const nivel=real?.13:.173,fondo=real?5.179:4.439
    const base=(u,v,an,d)=>{
      m.box(u,nivel-.227,v,an,.446,d,0xd7bda7,M.paving)
      city.addStep(...p(u,v),an,d,a,y+nivel)
    }
    base(0,fondo/2,w-.474,fondo)
    if(real)base(3.71,5.341,5.381,.325)
    for(const s of [-1,1]){
      macetero(site,ejePuerta+1.386*s,nivel)
      city.fixture(p(ejePuerta+s*1.231,.615),y+4.332,.349)
    }
    let i=real?1:0
    for(const [u,v,an,d,mesas] of filas){
      toldo(site,u,v,an,d,nivel)
      for(const centro of mesas){
        const libre=mesaCalle(site,centro,v-d/2,Math.PI/2,i,null,acero,nivel+.022-h(centro,v-d/2))
        if(libre && !seat)seat=libre
        i++
      }
      city.fixture(p(u,v-.44),y+2.936,.445)
    }
  },10,182)
  return seat
}
