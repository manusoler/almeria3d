import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { forecourt } from './forecourt.js'
import { cuarterones, libre, maceta, parcela, reja, volumen } from './levante-arquitectura.js'
import { panel } from './viviendas.js'
import { ventana } from './ventanas.js'
import { settleGarden } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const rosa=0xbf7a61,cal=0xfcf1d8,arena=0xceb398,ocre=0xc58b60,hierro=0x413b36
const madera=0x77412c,azul=0x4c6169,alero=6.2

function pilastra(m,x,alto,detalle){
  m.box(x,alto/2-.117,.063,.286,alto+.264,.175,cal,M.plaster)
  if(!detalle)return
  for(const [h,w,d] of [[.512,.397,.206],[.678,.365,.202],[alto-.598,.481,.262],[alto-.347,.558,.291]]){
    m.box(x,h,.098,w,.139,d,cal,M.marble)
  }
}

function hueco(m,x,detalle){
  const y=2.697
  // El alféizar se apoya en dos pequeñas ménsulas. El guardapolvo de
  // piedra y la clave sobresalen de la reja del hueco principal.
  panel(m,x,1.08,.056,1.647,3.349,cal,M.plaster)
  ventana(m,x,y,.089,1.319,2.987,madera,azul,detalle,2,true)
  m.box(x,1.079,.131,1.799,.121,.351,cal,M.marble)
  m.box(x,4.396,.101,1.978,.113,.292,cal,M.marble)
  m.box(x,4.508,.127,2.029,.093,.316,arena,M.marble)
  if(!detalle)return
  for(const s of [-1,1]){
    const u=x+.641*s
    m.box(u,.956,.081,.171,.218,.221,cal,M.marble)
    m.ellipsoid(u,.921,.194,.083,.086,.093,cal,M.marble,7,4)
    m.box(u,4.265,.121,.241,.124,.236,cal,M.marble)
  }
  m.quad([x-.236,4.238,.268],[x+.236,4.238,.268],[x+.357,4.667,.268],[x-.357,4.667,.268],cal,M.marble)
  m.ellipsoid(x,4.704,.197,.282,.206,.122,cal,M.marble,10,5)
  m.ellipsoid(x,4.704,.281,.131,.126,.069,arena,M.marble,8,4)
  reja(m,x,y,.241,1.181,2.938,hierro)
  for(let i=0;i<4;i++)m.box(x,1.857+i*.608,.277,1.217,.041,.052,hierro,M.metal)
}

function principal(m,w,detalle,entrada=false,alto=alero){
  const n=Math.max(1,Math.round(w/3.407))
  panel(m,0,-.726,.029,w,1.261,arena,M.ashlar)
  m.box(0,.557,.068,w,.133,.168,cal,M.marble)
  for(const [h,esp,d] of [[alto-.549,.143,.186],[alto-.152,.188,.345],[alto,.086,.454]]){
    m.box(0,h,.067,w+.114,esp,d,cal,M.marble)
  }
  if(detalle){
    const modulos=Math.floor(w/.29)
    for(let i=0;i<modulos;i++)m.box(w*((i+.5)/modulos-.5),alto-.319,.132,.135,.171,.178,cal,M.marble)
  }
  for(const s of [-1,1])pilastra(m,s*(w/2-.136),alto-.134,detalle)
  if(entrada){
    cuarterones(m,0,-.147,.075,2.286,2.739,madera,detalle)
    for(const s of [-1,1])pilastra(m,s*1.356,2.784,detalle)
    m.box(0,2.69,.127,3.319,.177,.383,cal,M.marble)
    return
  }
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    hueco(m,x,detalle)
    if(i>0)pilastra(m,x-w/(2*n),alto-.098,detalle)
  }
}

function mirador(m,w,detalle){
  panel(m,0,alero,.027,w,3.128,rosa,M.plaster)
  for(const s of [-1,1])pilastraAlta(m,s*(w/2-.153))
  const n=Math.max(1,Math.floor(w/3.951))
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5),ancho=Math.min(2.638,w/n-.92)
    ventana(m,x,7.484,.072,ancho,1.617,cal,azul,detalle,3)
  }
  m.box(0,9.253,.076,w+.174,.137,.29,cal,M.marble)
  if(detalle)reja(m,0,9.691,0,w,.743,hierro)
  function pilastraAlta(m,x){
    m.box(x,7.781,.048,.292,3.073,.161,cal,M.plaster)
    m.box(x,9.651,0,.319,.887,.319,cal,M.marble)
    m.box(x,10.116,0,.408,.097,.402,arena,M.marble)
  }
}

function casa(m,b,city,detalle){
  // Las tres parcelas superpuestas conservan sus propios contornos. Los
  // ventanales largos cruzan la división intermedia del fichero catastral.
  return volumen(m,b,city,rosa,({i,w,wall})=>{
    wall()
    if(!b.minHeight){
      if(i===2)principal(m,w,detalle,true,b.height)
      else if(i!==1 && i!==3)principal(m,w,detalle)
      else ventana(m,0,1.626,.046,1.168,1.478,cal,azul,detalle)
    }else if(b.height>8 && w>2.91)mirador(m,w,detalle)
  },b.height,tint(ocre,.966))
}

function casaLocal({m,rect}){
  const w=13.588,d=10.187
  m.box(0,2.719,0,w,6.961,d,rosa,M.plaster)
  m.box(0,7.746,-1.934,8.154,3.104,5.836,rosa,M.plaster)
  m.box(0,1.288,5.418,4.738,3.651,.814,rosa,M.plaster)
  rect(0,0,w,d,alero)
  rect(0,5.453,4.738,.814,3.099)
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2,s=-Math.sin(a),c=Math.cos(a)
    m.at(pose(s*w/2,0,c*d/2,a),()=>principal(m,j%2?d:w,true))
    m.at(pose(s*4.077,0,c*2.918-1.934,a),()=>mirador(m,j%2?5.836:8.154,true))
  }
  m.at(pose(0,0,5.864),()=>principal(m,4.738,true,true,3.101))
}

function jardin(site){
  const {city,m,h,p,tree,rect,patch,a}=site
  if(!city.survey)casaLocal(site)
  patch(-9.633,0,5.217,3.857,0xd3ac79,M.dirt)
  for(const s of [-1,1]){
    if(libre(city,...p(-12.055,5.942*s),.644,7.377,a)){
      const z=5.942*s,y=h(-12.055,z)
      m.box(-12.055,y+.251,z,.368,.907,7.112,0xeddfc7,M.plaster)
      m.box(-12.055,y+.716,z,.431,.11,7.233,arena,M.marble)
      m.at(pose(-12.055,y,z,Math.PI/2),()=>reja(m,0,1.178,0,6.971,.813,hierro))
      rect(-12.055,z,.421,7.11,1.594)
      for(const v of [2.431,9.427]){
        m.box(-12.055,y+.791,v*s,.571,1.984,.509,cal,M.plaster)
        m.box(-12.055,y+1.784,v*s,.671,.142,.641,arena,M.marble)
        m.post(-12.055,y+1.84,v*s,.262,.207,cal,M.marble,10,.091)
      }
    }
    tree(-9.51,7.448*s,'palm',s>0?10.29:8.441)
    tree(8.884,5.763*s,'palm',11.389)
    const o=tree(-8.963,4.167*s,'tree',3.756)
    if(o)o.copa='estrecha'
    const v=s*2.423
    maceta(m,-8.713,h(-8.713,v)-.092,v,.346,s>0?0xd33c53:0xe9796a)
    rect(-8.713,v,.564,.557,.717)
  }
}

export function villaMunoz(world){
  const {city}=world,real=city.survey
  const x=2161.67,z=-1133.47,a=.456
  if(real){
    const base=parcela(city,x,z,'')
    if(!base)return
    const pisos=city.blocks.cell(x,z).filter(b=>b.minHeight===3.1 && !b.modelled && !b.modelo &&
      !b.passages && !b.facades && (Math.hypot(b.cx-2160.52,b.cz+1133.99)<.058 ||
        Math.hypot(b.cx-2164.01,b.cz+1135.45)<.058))
    if(pisos.length!==2)return
    for(const b of [base,...pisos])b.modelo=casa
  }else if(!libre(city,x,z,15,12,a))return
  const first=city.streetProps.length
  const {p}=forecourt(world,[x,z,a],jardin,22,real?218:398)
  settleGarden(city,first)
  vistaBarrio(city,'Los Molinos',{key:'MunozSerrano',description:'Casa solariega Muñoz Serrano',
    access:real?p(-24.251,-3.873):p(-18.078,-.581),face:p(-4.286,-.648),pitch:real?-.106:-.162,hour:16.361})
}
