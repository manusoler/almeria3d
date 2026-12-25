import { M, tint } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { arboles, flores, isla, plaza, rueda, senda, solado } from './plazas.js'
import { libre, paño } from './levante-arquitectura.js'
import { chumbera, mata } from './levante-jardin.js'
import { agave } from './nature.js'
import { ribbon } from './suelo.js'
import { letters } from './lettering.js'
import { connectStreet } from './paseos.js'
import { linkFootpaths } from './enlaces-pie.js'
import { vistaBarrio } from './vistas-barrio.js'
import { ladera } from './poniente-local-villas.js'

const cal=0xfffcf4,arena=0xdeb887,barro=0xb87856,hierro=0x394147,turquesa=0x267d82
const parque=[-3173,1129,.49],carretera=Math.atan2(-1,2)
const mar=(u,v)=>offset([-3400,1380],u,v,carretera)
const jardin=(u,v)=>offset(parque,u,v,parque[2])
const curva=(u,v)=>mar(160+u,v-18.54)

// Azulejos pequeños a cada lado de la flecha. La bahía y la pita son
// dos composiciones propias para la versión reducida del muro.
function mosaico({m,rng},x,pita){
  const n=24,h=16,d=.118
  paño(m,x,1.59,.243,n*d+.166,h*d+.166,turquesa,M.porcelain)
  for(let i=0;i<n;i++)for(let j=0;j<h;j++){
    const u=i-(n-1)/2,v=j-(h-1)/2
    let color=v< -2?j%2?0x197c93:0x239db7:0x82c4d2
    if(Math.hypot(u-(pita?-6:6),v-4)<2.861)color=0xffd26a
    if(pita){
      if(v< -5+.118*u)color=0xd6ac6c
      for(const [a,b] of [[-11,1],[-8,4],[-5,6],[-1,8],[4,6],[9,5],[11,1]]){
        const t=(v+6)/(b+6)
        if(t>0 && t<1 && Math.abs(u-a*t**1.36)<1.645-t)color=t>.64?0x5c9460:0x28765c
      }
    }else{
      if(v<1-.436*(u+6)+1.08*Math.sin(u*.466) && u<2)color=j<5?0x996949:0xd19b5d
      if(v>1 && v<6 && Math.abs(u+6)<1.948)color=v>3 && u< -6 && u> -7?hierro:cal
      if(v>5 && v<7 && Math.abs(u+6)<2.161)color=barro
      if(u>0 && v< -2 && (i-j*2)%7===0)color=cal
    }
    paño(m,x+u*d,1.59+v*d,.258,d-.006,d-.006,tint(color,.936+.105*rng()),M.porcelain)
  }
}

function letrero(m){
  letters(m,'CASTELL DEL REY',[0,1.612,.243],[1,0],7.697,.824,hierro)
  m.box(0,.733,.258,3.271,.105,.054,hierro,M.metal)
  const linea=(x,y,u,v)=>m.tube([x,y,.256],[u,v,.256],.049,.049,hierro,M.metal,6,false)
  for(const s of [-1,1]){
    linea(1.158,.733+s*.283,1.651,.733)
    linea(.963*s,2.393,1.186*s,2.864)
    linea(1.186*s,2.864,.472*s,2.502)
    linea(.472*s,2.502,0,2.898)
    m.ellipsoid(1.191*s,2.872,.251,.087,.087,.069,hierro,M.metal,6,3)
  }
  m.ellipsoid(0,2.906,.251,.087,.087,.069,hierro,M.metal,6,3)
  m.box(0,2.353,.258,1.998,.137,.063,hierro,M.metal)
}

function entrada(site){
  const {m,p,rect,city,h,y,rng}=site
  for(let j=0;j<3;j++){
    const x=(j-1)*10.4,t=h(x,0)+3.324
    m.box(x,t-2.27,0,10.4,4.54,.427,cal,M.plaster)
    m.box(x,t-.031,0,10.4,.136,.47,0xffefd7,M.plaster)
    for(let i=0;i<8;i++){
      const u=x+(i-3.5)*1.3
      m.box(u,t+.214,0,.645,.459,.417,cal,M.plaster)
      m.box(u,t+.454,0,.709,.068,.459,0xf6e8d2,M.marble)
    }
    if(!x)letrero(m)
    else m.at(pose(0,t-3.324,0,0),()=>mosaico(site,x*.795,x>0))
    rect(x,0,10.4,.445,3.871)
  }
  for(const x of [-14.742,-4.652,4.652,14.742]){
    const v=h(x,0)+2.835
    m.box(x,v,.347,.31,.532,.211,hierro,M.metal)
    m.post(x,v-.144,.517,.342,.143,0xffebce,M.lamp,8,.192)
    m.post(x,v+.198,.517,.117,.225,hierro,M.metal,8,.051)
    city.fixture(p(x,.478),y+v,.561)
  }
  for(const s of [-1,1]){
    const l=12.941*s
    for(let j=-2;j<=2;j++){
      const u=l+j,z=1.374+rng()*.463
      if(j%2)agave(m,u,h(u,z)-.114,z,.835+.196*rng(),rng,true)
      else mata(m,u,h(u,z)-.085,z,.674,0xe76576,rng)
    }
    chumbera(m,l,h(l,-.991)-.09,-.991,1.21,rng)
  }
}

// La isla ovalada y su bordillo claro conservan el paso hacia la
// carretera y la calle transversal, sin ocupar el eje con alcorques.
function plazoleta(site){
  const {m,tree,rng,on}=site
  const contorno=r=>Array.from({length:36},(_,i)=>{
    const a=TAU*(i+.5)/36,c=Math.cos(a)
    return [5.934*Math.sign(c)+r*c,r*Math.sin(a)]
  })
  solado(site,contorno(12.746),0xb8a391,M.paving,-.026)
  ribbon(site,contorno(12.746),.214,0xeee3cf,M.ashlar,-.016,true)
  solado(site,contorno(8.745),0xf3e8cd,M.paving,.021)
  solado(site,contorno(7.107),arena,M.dirt,.055)
  ribbon(site,contorno(7.107),.172,turquesa,M.tile,.074,true)
  for(const s of [-1,1]){
    for(const z of [-3.483,4.511]){
      const x=5.614*s
      isla(site,rueda(x,z,3.891,22,1.537),0x6f8746,.093)
      flores(site,[x-2.683,z+.799],[x+2.665,z+.799],z>0?0xe8728c:0xedc063)
      for(const u of [-3.1,3.1])agave(m,...on(x+u,z,.09),.614+rng()*.391,rng,true)
      arboles(site,[[x-1.54,z,3.84,'naranjo'],[x+1.462,z,3.55,'naranjo']])
    }
    tree(s*10.463,2.477,'palm',8.553+rng()*1.7)
    tree(s*9.944,-2.841,'lamp',4.568)
    tree(s*11.412,-.355,'bench',.961,-s*Math.PI/2)
  }
  tree(-1.928,-3.747,'palm',7.72)
  tree(1.069,-2.411,'bench',.933,Math.PI)
}

const subida=[[5,154],[9,125],[5,106],[-8,88],[-11,75],[-13,60],[-4,39],[-4,21],[0,9]]
function sendero(site,tramo,pasos){
  const {x,z,a,tree}=site
  const q=([u,v])=>offset([0,0],u-x,v-z,-a)
  for(const paso of pasos)senda(site,paso.map(q),2.285,0xe6c7a6,M.paving,-.012,0xf0dfc2)
  senda(site,tramo.map(q),3.493,0xe7d2ab,M.paving,.021,barro)
  for(const [i,[u,v]] of subida.entries()){
    if(i===subida.length-1)break
    const l=i%2?1:-1
    tree(u+l*2.319,v-79,'lamp',4.089)
    tree(u-l*3.823,v-79,i%3?'cypress':'palm',6.163)
    if(i%3===0)tree(u-l*2.461,v-79,'bench',.948,l*Math.PI/2)
  }
}

// El cruce del paseo no existe en el plano aproximado. Se llega por
// la acera de la única carretera y la subida es exclusivamente peatonal.
export function* castellLocal(world){
  const {city}=world
  const pasos=yield* ladera(world,parque)
  let muro
  if(libre(city,...curva(0,0),31.291,.613,carretera)){
    const {p}=plaza(world,{local:[...curva(0,0),carretera]},entrada,19,291)
    muro={key:'Almenas',description:'Paseo de Castell del Rey · Muro de entrada',
      access:p(-10.699,9.714),face:p(-2.436,0),pitch:-.079,hour:11.92,carAccess:mar(149.301,0)}
    connectStreet(city,muro)
    vistaBarrio(city,'Barranco Caballar',muro)
  }
  yield
  const acera=curva(19.825,9.437)
  const tramo=[curva(19.825,7.665),curva(19.825,-2.256),...subida.map(q=>jardin(...q))]
  plaza(world,{local:[...jardin(0,79),parque[2]]},s=>sendero(s,tramo,pasos),106,399)
  yield
  const {p}=plaza(world,{local:parque},plazoleta,21,312)
  const vista={key:'Castell',description:'Castell del Rey · Jardín de la calle Carlos III',
    access:p(6.003,1.043),face:p(-7,-1.015),pitch:-.084,hour:15.61,carAccess:mar(179.825,0)}
  connectStreet(city,vista,acera,...tramo,p(0,1.306))
  vistaBarrio(city,'Barranco Caballar',vista)
  if(muro?.streetWalk && vista.streetWalk)
    yield* linkFootpaths(city,[],[['Paseo de Castell del Rey',muro.access,acera]],
      [muro.streetWalk,vista.streetWalk],()=>false)
  yield
}
