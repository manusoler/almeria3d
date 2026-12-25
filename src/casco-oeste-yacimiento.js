import { M, tint } from './mesh.js'
import { offset } from './math.js'
import { forecourt } from './forecourt.js'
import { panel } from './levante-jardin.js'
import { esparto } from './levante-cite.js'
import { ribbon } from './suelo.js'

const tostado=0xe6b079,roca=0xffdbad,pavimento=0xe9c5a1,marmol=0xf5ebd6

// Las hiladas de tapial y mampostería siguen el desnivel de cada terraza.
// Cada muro tiene una sola colisión para todos sus trozos de coronación.
function resto({rect,m,h,rng},x,z,w,d,altura){
  const n=Math.ceil(Math.max(w,d)/1.382),dx=w>d?w/n:w,dz=d>w?d/n:d
  rect(x,z,w,d,altura+.129)
  for(let i=0;i<n;i++){
    const u=x+(w>d?dx*(i+.5-n/2):0),v=z+(d>w?dz*(i+.5-n/2):0)
    const y=h(u,v)+altura*(.645+.396*rng()),col=tint(roca,.856+rng()*.182)
    m.box(u,y-.786,v,dx+.015,1.572,dz+.015,col,M.stone)
    m.box(u,y+.042,v,dx+.032,.125,dz+.032,col,M.ashlar)
    if(rng()<.73)m.box(u+.072,y+.106,v-.014,dx*.756,rng()*.211,dz*.789,col,M.brick)
  }
}

// Pequeñas viviendas adosadas. Las plantas se leen en los tabiques, los
// suelos claros, las alcobas y la pileta de la cocina junto al patio.
function viviendas(s,u,v,n){
  const {m,h,rect,rng,patch}=s
  const paso=5.921,w=paso*n
  patch(u,v,w,8.483,pavimento,M.paving,.021,3.988)
  for(const sign of [-1,1])resto(s,u,v+sign*4.242,w,.472,sign>0?.436:.734)
  resto(s,u-w/2,v,.512,8.18,.911)
  for(let i=0;i<n;i++){
    const x=u-w/2+paso*(i+.5)
    resto(s,x+paso/2,v,.445,8.247,.742)
    const lado=i%2?1:-1
    resto(s,x+lado*.869,v-1.865,3.981,.418,.491)
    resto(s,x-lado*1.168,v+1.728,.372,4.792,.427)
    resto(s,x+lado*1.938,v+1.324,1.55,.374,.509)
    patch(x+lado*.774,v+.011,3.192,2.369,0xb5613a,M.brick,.112,2.221)
    patch(x,v-2.982,4.971,1.661,marmol,M.marble,.084,2.241)
    const a=x-lado*1.986,z=v+2.747,y=h(a,z)
    m.box(a,y+.069,z,1.181,.394,1.689,roca,M.ashlar)
    m.box(a,y+.285,z,.944,.048,1.415,0xc37852,M.brick)
    rect(a,z,1.187,1.677,.354)
    esparto(m,x+lado*2.519,h(x,v),v+1.773,.428+rng()*.527,rng)
    for(let j=0;j<4;j++){
      const b=x+(rng()-.5)*3.469,k=v-2.512
      m.box(b,h(b,k)+.138,k,.309,.074,.223,tint(roca,.873+rng()*.154),M.ashlar)
    }
  }
}

// En la cámara caliente se conservan los pilares que sostenían el suelo.
// La sala fría conserva fragmentos claros y en el extremo quedan las
// bases de la caldera, el horno y el conducto bajo la sala templada.
function hipocausto(s,x,z){
  const {m,h,patch,rect}=s
  patch(x,z,12.518,5.044,pavimento,M.brick,.036,2.988)
  for(const sign of [-1,1]){
    resto(s,x,z+sign*2.578,12.758,.511,.786)
    resto(s,x+sign*6.163,z,.466,4.823,.944)
    resto(s,x+3.223,z+sign*1.493,.483,1.479,.724)
    resto(s,x+.164,z+sign*1.472,.468,1.541,.561)
  }
  resto(s,x-2.928,z-.463,.411,3.541,.811)
  patch(x+4.693,z+.144,2.245,4.031,marmol,M.marble,.119,1.896)
  rect(x-1.416,z,2.815,4.423,.609)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const u=x-1.41+i*.913,v=z+j*1.256
    m.box(u,h(u,v)+.289,v,.393,.615,.399,tostado,M.brick)
    m.box(u,h(u,v)+.617,v,.519,.071,.541,roca,M.ashlar)
  }
  for(const sign of [-1,1]){
    const a=x-4.569,b=z+sign*1.09
    m.post(a,h(a,b)-.319,b,.812,.811,sign>0?roca:tostado,M.brick,16)
    m.post(a,h(a,b)+.492,b,.015,.612,0x523933,M.dirt,16)
    rect(a,b,1.511,1.518,.549)
    resto(s,x+1.552,z+sign*.397,2.893,.278,.422)
  }
}

export function* yacimiento(world){
  const {city}=world,real=city.survey
  const [x,z,a]=real?[-685.47,-112.38,.358]:[-641,-76,.35]
  const q=(u,v)=>[...offset([x,z],u,v,a),a]
  // Mantener los dos corredores que enlazan la Vela, la Odalisca y el
  // castillo. En el plano local hay otra fila de cipreses en la ladera.
  forecourt(world,q(-65,-14),s=>{
    viviendas(s,1.879,1.991,4)
    const v=real?-15.918:-26.551
    hipocausto(s,-.673,v)
    viviendas(s,12.138,v-1.319,1)
    panel(s,-.751,v+4.106,0,'ALCAZABA','BAÑOS DE LA TROPA')
    if(real)ribbon(s,[[42.466,14.107],[-1.972,13.859],[-28.238,18.652],[-54.936,30.491]],3.491,0xead8be,M.paving,-.041)
  },64,339)
  yield
  forecourt(world,q(-65,16),s=>{
    viviendas(s,9.917,-2.841,4)
    hipocausto(s,-15.682,.828)
    panel(s,-14.116,-3.477,Math.PI,'ALCAZABA','BAÑO PEQUEÑO')
  },31,312)
}
