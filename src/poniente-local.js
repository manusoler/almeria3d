import { M } from './mesh.js'
import { castellLocal } from './poniente-local-castell.js'
import { contorno, frente } from './levante-arquitectura.js'
import { forecourt } from './forecourt.js'
import { agave } from './nature.js'
import { settleGarden } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const marfil=0xffeed9,piedra=0xe6cfb2,losa=0xe1d7cb,metal=0x5c5b54,azul=0x367383
const inicio=5.164,fin=10.708,ancho=6.273,terraza=.094

function pretil({m,rect,rng,h},l,r){
  const u=(l+r)/2,w=r-l,v=inicio-.186
  m.box(u,-.19,v,w,1.507,.369,piedra,M.ashlar)
  m.box(u,.576,v,w+.074,.087,.417,marfil,M.marble)
  m.box(u,1.038,v,w,.079,.081,metal,M.metal)
  const n=Math.ceil(w/1.398)
  for(let i=0;i<=n;i++)m.post(l+.071+i*(w-.142)/n,.571,v,.482,.035,metal,M.metal,6)
  rect(u,v,w,.388,1.424)
  for(let i=0;i<Math.floor(w);i++){
    const x=l+.528+i,z=v+.949
    agave(m,x,h(x,z)-.079,z,.487+.223*rng(),rng,true)
  }
}

function farola({m,p,h,city,prop},x,z){
  const y=h(x,z),k=y+3.711,v=z-.434
  m.tube([x,y-.241,z],[x,k,v],.113,.069,metal,M.metal,8)
  m.post(x,k,v,.423,.127,0x849498,M.metal,11,.389)
  m.post(x,k+.412,v,.089,.37,0xffefcf,M.lamp,11,.408)
  m.post(x,k+.502,v,.069,.412,0xe8edeb,M.marble,11)
  city.fixture(p(x,v),city.land.base(...p(x,z))+4.123,.573)
  prop(x,z,.122,4.521)
}

function peldaños(s){
  const {m,p,a,y,h,city,rect}=s
  const n=6,pie=h(0,fin)+.016,salto=(terraza-pie)/n
  const d=(fin-inicio-1.312)/n,tramos=[]
  let v=inicio
  for(let i=0;i<n;i++){
    const fondo=d+(i===1 || i===3?.656:0),cota=terraza-i*salto
    const centro=v+fondo/2
    m.box(0,cota-.408,centro,ancho,.816,fondo+.008,piedra,M.ashlar)
    m.floor(0,cota+.003,centro,ancho,fondo+.008,losa,M.paving,[0,v/3,ancho/3,(v+fondo)/3])
    m.box(0,cota-.029,v+fondo,ancho,.066,.042,marfil,M.marble)
    city.addStep(...p(0,centro),ancho,fondo+.002,a,y+cota)
    tramos.push([cota,v+.061])
    v+=fondo
  }
  tramos.push([pie,fin+.042])
  for(const s of [-1,1]){
    const x=(ancho/2-.078)*s
    for(const [k,[t,z]] of tramos.entries()){
      m.post(x,t-.111,z,1.179,.042,metal,M.metal,6)
      if(!k)continue
      const [b,u]=tramos[k-1]
      for(const h of [.48,1.054])m.tube([x,t+h,z],[x,b+h,u],.033,.033,metal,M.metal,6)
    }
    rect(x,(inicio+fin)/2,.106,fin-inicio,1.192)
  }
}

function atrio(s){
  const {m,p,y,a,city,tree}=s,l=-11.443,r=6.579,x=(l+r)/2,w=r-l
  m.box(x,terraza-.391,inicio/2,w,.782,inicio+.019,piedra,M.ashlar)
  m.floor(x,terraza+.007,inicio/2,w,inicio,losa,M.paving,[0,0,w/4,inicio/4])
  city.addStep(...p(x,inicio/2),w,inicio+.002,a,y+terraza)
  for(const z of [.749,3.892])m.floor(x,terraza+.016,z,w,.106,azul,M.marble)
  for(let i=-5;i<=3;i++)m.floor(i*1.954,terraza+.015,2.336,.065,3.126,piedra,M.marble)
  for(const u of [-9.413,-4.402,4.767]){
    const v=u===-9.413?1.453:2.266
    const t=tree(u,v,'tree',u<0?4.128:3.983)
    if(t)t.copa='redonda'
    m.post(u,terraza+.016,v,.067,.783,piedra,M.marble,10)
    m.post(u,terraza+.085,v,.021,.694,0x8e795e,M.dirt,10)
  }
  peldaños(s)
  pretil(s,l+.054,-ancho/2-.179)
  pretil(s,ancho/2+.179,r-.149)
  farola(s,-6.926,3.191)
  farola(s,5.851,3.647)
}

// El desnivel desde la calle hasta la puerta es de medio metro en
// este plano. Los tres tramos se acortan para mantener ambas cotas.
function sanRoque(world){
  const {city}=world
  const b=city.blocks.cell(-1214.86,232.67).find(b=>b.modelo && Math.hypot(b.cx+1214.86,b.cz-232.67)<.1)
  if(!b)return
  const {x,z,yaw}=frente(contorno(b),2),first=city.streetProps.length
  const {p}=forecourt(world,[x,z,yaw],atrio,16,311)
  settleGarden(city,first)
  vistaBarrio(city,'Pescadería',{key:'Escalinata',description:'Escalinata de San Roque',
    access:p(-9.166,11.827),face:p(-2.328,2.117),pitch:-.278,hour:15.625})
}

export function* ponienteLocal(world){
  if(world.city.map.source!=='local')return
  sanRoque(world)
  yield* castellLocal(world)
  yield
}
