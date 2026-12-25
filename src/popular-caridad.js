import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { clamp, offset, pose } from './math.js'
import { M, tint } from './mesh.js'
import { agave } from './nature.js'
import { fachadaCaridad } from './popular-caridad-fachadas.js'
import { walkLevel } from './suelo.js'
import { diamondRail, panel } from './viviendas.js'
import { vistaBarrio } from './vistas-barrio.js'

// Parcela a parcela, del 73 al 105. La numeración se apoya en la línea
// de la acera, mientras que los edificios están retranqueados 8 a 11 m.
const eje=[-71.423,-898.217,-.557],verja=-1.988
const centros=[
  [-106.2,-896.1],[-102.8,-898.2],[-99.3,-900],[-94.1,-903.2],[-88.6,-905.5],
  [-86.7,-909.9],[-81.6,-909.4],[-82.6,-917.9],[-78,-918.2],[-72.4,-917.1],
  [-68.2,-918.1],[-65.4,-921.4],[-61.1,-921.7],[-59,-925.5],[-55.5,-927.5],
  [-50.8,-927.6],[-48.5,-931.7]
]
const cal=0xece1cf,marmol=0xe3d5bf
const local=([x,z])=>offset([0,0],x-eje[0],z-eje[1],-eje[2])
const punto=(u,v)=>offset(eje,u,v,eje[2])

function parcela(city,i){
  const [x,z]=centros[i]
  const b=city.blocks.cell(x,z).find(b=>!b.modelled && !b.modelo && !b.monument &&
    !b.minHeight && !b.passages && !b.holes && !b.facades?.size && !b.name &&
    b.points.length>=4 && Math.hypot(b.cx-x,b.cz-z)<.09)
  if(!b)return
  const [[l,vl],[r,vr]]=b.points.map(local).sort((a,b)=>b[1]-a[1]).slice(0,2).sort((a,b)=>a[0]-b[0])
  const v=(vl+vr)*.5,frente=punto((l+r)*.5,v)
  const cota=Math.max(city.land.base(...punto(l,vl)),city.land.base(...punto(r,vr)),city.land.base(...frente))+.159
  return {i,b,l,r,v,frente,cota}
}

function escalinata({m,city,p,a,y},q){
  const {u,y0,y1,izq,der,fondo}=q
  const n=Math.ceil((y1-y0)/.18),alto=(y1-y0)/n
  const huella=Math.min(.341,(verja-fondo-1.189)/(n-1))
  const ancho=der-izq,x=(der+izq)*.5,prof=verja-fondo
  for(let j=0;j<n;j++){
    const z=verja-j*huella,bajo=y0+j*alto,cima=bajo+alto
    const d=j===n-1?z-fondo:huella
    panel(m,x,bajo-(j?0:.32),z,ancho,alto+(j?0:.32),0xd6c6b1,M.plaster)
    m.floor(x,cima,z-d*.5,ancho,d,0xf2e5d1,M.tile,[0,0,ancho/2,d/2])
    panel(m,x,cima-.035,z+.006,ancho,.035,0xfff9eb)
  }
  // El perfil se mide desde la cara de la primera contrahuella. La
  // meseta de la puerta, más profunda, forma parte del último peldaño.
  city.addStep(...p(x,verja-prof*.5),ancho,prof,a,y+y0,(_,v)=>
    alto*Math.min(n,1+Math.floor((prof*.5-v)/huella)))
  for(const s of [-1,1]){
    m.at(pose(u+s*.618,y0+.287,verja-.449,Math.PI*.5),()=>{
      const hierro=q.i%3===0?0xe5ddd1:0x43433b
      diamondRail(m,0,0,0,.686,.947,hierro)
      panel(m,0,.24,.007,.676,.389,hierro,M.rail,[0,0,.691,1])
    })
  }
}

// Albardilla inclinada sobre el murete que separa dos fincas o un
// arriate y una escalera. La colisión no se extiende a los peldaños.
function tapia({m,rect},x,z0,z1,a,b,y,w){
  const l=x-w*.5,r=x+w*.5
  m.quad([l,y,z0],[r,y,z0],[r,a,z0],[l,a,z0],cal,M.plaster)
  m.quad([r,y,z0],[r,y,z1],[r,b,z1],[r,a,z0],cal,M.plaster)
  m.quad([l,y,z1],[l,y,z0],[l,a,z0],[l,b,z1],cal,M.plaster)
  m.quad([l,a,z0],[r,a,z0],[r,b,z1],[l,b,z1],marmol,M.marble)
  m.quad([r,y,z1],[l,y,z1],[l,b,z1],[r,b,z1],cal,M.plaster)
  rect(x,(z0+z1)*.5,w,z0-z1,Math.max(a,b)-y)
}

function celosia({m,rect},l,r,y,i){
  if(r-l<.078)return
  const w=r-l,x=(l+r)*.5
  m.box(x,y+.126,verja,w,1.263,.173,cal,M.plaster,false)
  const n=Math.max(1,Math.round(w/.392)),modulo=w/n
  const c=i%4?0xf4ebd9:0xe1d6ca
  for(let k=0;k<=2;k++){
    const base=y+.772+k*.216
    m.box(x,base,verja,w,.057,.206,c,M.plaster)
    if(k===2)break
    for(let j=0;j<n;j++){
      const u=l+modulo*(j+.5)
      // Bloques calados de dos filas, estrechos en el centro.
      const f=modulo*.379,d=modulo*.091
      for(const s of [-1,1]){
        const z=verja+.087*s
        m.quad([u-f,base,z],[u+f,base,z],[u+d,base+.107,z],[u-d,base+.107,z],c,M.plaster)
        m.quad([u-d,base+.107,z],[u+d,base+.107,z],[u+f,base+.215,z],[u-f,base+.215,z],c,M.plaster)
      }
    }
  }
  m.box(x,y+1.261,verja,w,.057,.235,marmol,M.marble)
  rect(x,verja,w,.198,1.34)
}

function portada(site,q){
  const {m,rect}=site,{u,y0:y,l,r,i}=q
  const c=i%4?0x263e48:0x315173
  celosia(site,l+.071,u-.924,y,i)
  celosia(site,u+.924,r-.071,y,i)
  for(const s of [-1,1]){
    const x=u+s*.789
    m.box(x,y+.527,verja,.274,1.879,.287,cal,M.plaster,false)
    m.box(x,y+1.49,verja,.322,.09,.335,marmol,M.marble)
    rect(x,verja,.282,.295,1.548)
    if(s>0){
      panel(m,x,y+1.242,verja+.151,.223,.159,c,M.porcelain)
      letters(m,String(73+2*i),[x,y+1.322,verja+.161],[1,0],.176,.123,0xfffbef)
    }
  }
}

function naranjo({m,rng},x,y,z){
  m.post(x,y,z,1.569,.077,0x765540,M.bark,6,.053)
  for(let j=0;j<4;j++){
    const a=1.57*j,dx=Math.sin(a)*.32,dz=Math.cos(a)*.329
    const h=y+1.706+rng()*.58
    m.tube([x,y+.963,z],[x+dx,h,z+dz],.053,.031,0x765540,M.bark,5,false)
    m.ellipsoid(x+dx,h,z+dz,.553,.706,.601,tint(0x447430,.74+.46*rng()),M.plain,6,4)
    for(let k=0;k<2;k++){
      const f=2.254+rng()*.249
      m.ellipsoid(x+dx*f+.25-k*.42,h-.3,z+dz*f,.057,.057,.057,0xe7852c,M.plain,4,3)
    }
  }
}

function bancales(site,q){
  const {m,rng,rect}=site,{der,r,y0,y1,fondo,i}=q
  const w=r-der-.214,x=der+.143+w*.5
  const n=Math.ceil((y1-y0)/.689),d=(verja-fondo)/n
  for(let j=0;j<n;j++){
    const z=verja-(j+.5)*d-.057,alto=y0+(y1-y0)*(j+1)/n+.128
    const y=y0-.48
    m.box(x,(alto+y)*.5,z,w,alto-y,d-.004,cal,M.plaster,false)
    m.floor(x,alto+.012,z,w-.117,d-.118,0x916b52,M.dirt)
    if(j===0 && i%4===0)naranjo(site,x,alto,z-.226)
    else agave(m,x,alto,z,.414+rng()*.381,rng,false)
  }
  rect(x,verja-d*n*.5,w,d*n,y1-y0+.213)
}

function patio(site,q,anterior,siguiente){
  const {city,p,y}=site,{i,v}=q
  const l=anterior?(q.l+anterior.r)*.5:q.l-.125
  const r=siguiente?(q.r+siguiente.l)*.5:q.r+.122
  const u=clamp(q.l+(q.r-q.l)*.265,l+1.036,r-1.72)
  const izq=l+.067,der=u+.724,fondo=v-.262
  const y0=walkLevel(city,...p(u,verja+.001))-y,y1=q.cota-y
  const t={i,l,r,u,izq,der,fondo,y0,y1}
  escalinata(site,t)
  bancales(site,t)
  portada(site,t)
  tapia(site,der+.07,verja-.12,fondo,y0+.759,y1+.537,y0-.593,.144)
  const pared=anterior?Math.min(fondo,anterior.v-.258):fondo
  tapia(site,l,verja,pared,y0+1.384,y1+1.137,y0-.598,.142)
  if(!siguiente)tapia(site,r,verja,fondo,y0+1.384,y1+1.136,y0-.591,.142)
  q.b.modelo=(m,b,city,detalle)=>fachadaCaridad(m,b,city,detalle,q)
}

export function* caridad(world){
  const {city}=world
  if(!city.survey)return
  const casas=centros.map((_,i)=>parcela(city,i))
  if(casas.some(q=>!q))return
  for(let i=0;i<casas.length;i+=6){
    forecourt(world,eje,site=>{
      for(let j=i;j<Math.min(i+6,casas.length);j++)patio(site,casas[j],casas[j-1],casas[j+1])
    },43,248)
    yield
  }
  vistaBarrio(city,'Plaza de Toros',{key:'Caridad',description:'Paseo de la Caridad · Casas de puerta y ventana',
    access:punto(24.78,9.438),face:punto(10.221,-8.12),pitch:-.185,hour:12.42})
}
