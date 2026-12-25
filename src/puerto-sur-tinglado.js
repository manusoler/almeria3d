import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { pose, smooth, TAU } from './math.js'
import { M } from './mesh.js'
import { walkLevel } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { plataforma } from './puerto-sur-plataforma.js'

const hierro=0x8c3f34,sombra=0x642e2d,cal=0xf5f2e9,piedra=0xcfc9b7,gris=0x696b69
const centro=[-152.52,649.2,.605],vano=8,pilares=19,ancho=8.64,alero=5.64
const largo=(pilares-1)*vano
const altura=z=>alero+2.231*(1-(z/ancho)**2)

function suelo(site,base){
  const {m}=site
  plataforma(site,base,-75,-12.5,151.5,30,0xe3ded3,M.plaster,4.561,
    (x,z)=>Math.max(smooth(72.5,75,Math.abs(x)),smooth(9.2,12.5,-z),smooth(9.2,17.5,z)))
  for(let i=0;i<pilares;i++){
    const x=i*vano-largo*.5
    m.floor(x,.017,0,.197,17.493,piedra,M.marble)
    m.floor(x+.061,.021,0,.027,17.493,gris,M.metal)
  }
  for(const z of [-ancho,0,ancho]){
    m.floor(0,.026,z,largo,.197,piedra,M.marble)
    m.floor(0,.031,z+.061,largo,.027,gris,M.metal)
  }
}

function cubierta({m,p,a,city,rect},base){
  const punta=(x,z)=>[x,altura(z)+.21,z]
  for(let j=0;j<=16;j++){
    const v=(j-8)*ancho/8
    m.box(0,altura(v)+.129,v,largo+.611,.157,.089,hierro,M.metal)
    if(j===16)continue
    const w=v+ancho/8,x=largo*.5+.348
    m.quad(punta(-x,w),punta(x,w),punta(x,v),punta(-x,v),j%2?0xd4d3cb:0xe1dfd5,M.metal)
  }
  for(const s of [-1,1]){
    const z=s*ancho
    m.box(0,alero-.26,z,largo+.233,.573,.147,hierro,M.metal)
    for(const dy of [-.526,.047])m.box(0,alero+dy,z,largo+.32,.105,.36,sombra,M.metal)
    for(let i=0;i<pilares;i++){
      const x=i*vano-largo*.5
      m.box(x,.282,z,1.078,.574,1.079,piedra,M.ashlar)
      m.box(x,.584,z,.844,.104,.855,gris,M.metal)
      m.box(x,2.973,z,.216,4.781,.146,hierro,M.metal)
      for(const q of [-1,1])m.box(x+.119*q,2.974,z,.044,4.786,.288,sombra,M.metal)
      rect(x,z,1.068,1.067,alero)
    }
  }
  city.addCeiling(...p(0,0),largo,2*ancho,a,base+alero-.393)
}

// Las cartelas originales conservan una abertura circular bajo la viga y
// un cuarto de arco que descarga sobre cada lado de la columna.
function mensula(m,x,z,s){
  const c=[x+s*1.225,alero-1.691,z]
  const p=(j,r)=>[c[0]-s*r*Math.cos(j*Math.PI/12),c[1]+r*Math.sin(j*Math.PI/12),z]
  for(let j=0;j<6;j++){
    m.quad(p(j,1.038),p(j+1,1.038),p(j+1,1.173),p(j,1.173),hierro,M.metal)
    m.tube(p(j,1.051),p(j+1,1.051),.043,.043,sombra,M.metal,4,false)
  }
  const q=(j,r)=>[x+s*(.393+r*Math.cos(TAU*j/10)),alero-.808+r*Math.sin(TAU*j/10),z]
  for(let j=0;j<10;j++)m.quad(q(j,.173),q(j+1,.173),q(j+1,.234),q(j,.234),hierro,M.metal)
}

function cerchas({m,city,p},base){
  for(let i=0;i<pilares;i++){
    const x=i*vano-largo*.5
    m.box(x,alero,0,.131,.152,ancho*2,hierro,M.metal)
    for(let j=0;j<16;j++){
      const a=ancho*(j/8-1),b=ancho*((j+1)/8-1)
      const qa=[x,altura(a),a],qb=[x,altura(b),b]
      m.tube(qa,qb,.091,.091,hierro,M.metal,5,false)
      if(j>0 && j<15)m.tube(j%2?qa:qb,[x,alero,j%2?b:a],.074,.074,hierro,M.metal,5,false)
    }
    for(const s of [-1,1]){
      const z=ancho*s
      if(i)mensula(m,x,z,-1)
      if(i<pilares-1)mensula(m,x,z,1)
      m.box(x,alero-.323,z+s*.116,.558,.69,.077,hierro,M.metal)
      for(let j=-1;j<=1;j++)m.box(x+.172*j,alero-.329,z+s*.161,.053,.054,.044,sombra,M.metal)
      m.box(x,alero-.169,5.118*s,.153,.136,1.574,i%2?0xffead2:0xb8deef,M.lamp)
      if(i%2===0)city.fixture(p(x,5.118*s),base+alero-.269,.689)
    }
  }
}

function extremos({m,p,tree,city,rect},base){
  for(const s of [-1,1]){
    m.box(72.197*s,6.638,0,.196,1.196,11.148,sombra,M.metal)
    letters(m,'TINGLADO · RIBERA I',[72.332*s,6.63,0],[0,-s],10.613,1.064,cal)
    for(const t of [-1,1]){
      for(const du of [4,20,36]){
        const x=s*(72-du),z=t*7.216
        const asiento=tree(x,z,'bench',.974,t<0?0:Math.PI)
        if(!asiento)continue
        asiento.y=base
        rect(x,z,1.896,.553,.941)
      }
      const x=s*60,z=t*11.639
      const palma=tree(x,z,'palm',6.986)
      if(!palma)continue
      const h=walkLevel(city,...p(x,z))-base
      palma.y=base+h+.472
      m.box(x,h+.199,z,1.875,1.032,1.872,cal,M.marble)
      m.floor(x,h+.735,z,1.668,1.671,0x76513d,M.dirt)
      rect(x,z,1.875,1.872,.747)
    }
  }
}

export function* tinglado(world){
  const {city}=world,base=city.survey?3.063:1.482
  const modulo=(draw,range)=>forecourt(world,centro,site=>
    site.m.at(pose(0,base-site.y,0),()=>draw(site,base)),81,range)
  const {p}=modulo(suelo,452)
  modulo(cubierta,917)
  yield
  modulo(cerchas,504)
  modulo(extremos,363)
  vistaBarrio(city,'Puerto de Almería',{key:'Tinglado',description:'Tinglado histórico · Muelle de Ribera I',
    access:p(80.638,3.664),face:p(31.846,-7.741),pitch:-.209,hour:13.7})
  yield
}
