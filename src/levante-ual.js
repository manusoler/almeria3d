import { M, UP } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { forecourt } from './forecourt.js'
import { campusFrame } from './ual-plan.js'
import { ribbon, surface, walkway } from './suelo.js'
import { agave } from './nature.js'
import { libre } from './levante-arquitectura.js'
import { mata, naranjo } from './levante-jardin.js'
import { vistaBarrio } from './vistas-barrio.js'

const cobre=0xbf5f32,oro=0xe7a94c,oscuro=0x663428,patina=0x237476
const piedra=0xf3ddbf,phi=(1+Math.sqrt(5))/2

// Pletina doblada, con la sección completa y los cantos a la vista.
function cinta(m,at,n,color){
  let last
  for(let i=0;i<=n;i++){
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>at(i/n,u,v))
    if(i)for(let k=0;k<4;k++){
      const j=(k+1)%4
      m.quad(last[k],last[j],ring[j],ring[k],k%2?oro:color,M.metal)
    }
    if(!i || i===n)m.quad(...ring,color,M.metal)
    last=ring
  }
}

function espiral(m){
  m.box(0,.271,0,.159,.593,.171,patina,M.metal)
  cinta(m,(t,u,v)=>{
    const a=TAU*(t*2.35+.391),r=.164+t*1.133+.052*u
    return [Math.cos(a)*r,1.321+Math.sin(a)*r,v*.217]
  },72,cobre)
}

function helice(m){
  for(const s of [-1,1])cinta(m,(t,u,v)=>{
    const a=TAU*(1.346*t+.143),r=s*(.681+v*.063)
    return [Math.cos(a)*r,2.52*t+.113+u*.121,Math.sin(a)*r]
  },43,s<0?patina:cobre)
  for(let i=0;i<=10;i++){
    const a=TAU*(1.346*i/10+.143)
    const p=s=>[s*.681*Math.cos(a),.113+.252*i,s*.681*Math.sin(a)]
    m.tube(p(-1),p(1),.023,.023,oro,M.metal,6,false)
  }
}

function fractal(m){
  const anchors=[[-1.487,0,.73],[1.487,0,.73],[0,0,-1.057],[0,2.796,0]]
  function tetraedro(vertices,level){
    if(level){
      for(const p of vertices)tetraedro(vertices.map(q=>q.map((v,j)=>(v+p[j])/2)),level-1)
      return
    }
    const [a,b,c,d]=vertices
    for(const [x,y,z,tone] of [[a,b,d,cobre],[b,c,d,oscuro],[c,a,d,oro],[a,c,b,oscuro]]){
      m.tri(x,y,z,tone,M.metal)
    }
  }
  tetraedro(anchors,2)
}

function roseton(m){
  m.box(0,.668,0,.113,1.389,.149,patina,M.metal)
  for(let j=0;j<7;j++){
    const a=j*TAU/7
    cinta(m,(t,u,v)=>{
      const r=Math.sin(t*Math.PI)*(1.266+u*.049)
      const s=(t-.5)*1.088+a
      return [r*Math.sin(s),1.275+r*Math.cos(s),v*.131+t*.162]
    },16,cobre)
  }
  m.tube([0,1.275,-.241],[0,1.275,.329],.273,.213,oro,M.metal,12)
}

function simetria(m){
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const x=s*(.156+i*.241),h=2.32-i*.4
      m.box(x,h*.5,0,.167,h,.183,i%2?cobre:patina,M.metal)
      m.ellipsoid(x,h+.173,0,.105,.147,.105,oro,M.metal,6,4)
    }
  }
}

function fibonacci(m){
  let x=-1.218
  for(const [i,n] of [1,1,2,3,5,8,13].entries()){
    const w=.216+n*.031
    const h=.173*n
    m.box(x+w/2,h/2,0,w,h,w,i%2?cobre:patina,M.metal)
    m.box(x+w/2,h+.012,0,w,.026,w,oro,M.metal)
    letters(m,String(n),[x+w/2,h*.67,w/2+.011],[1,0],w*.716,Math.min(w*.61,h*.515),piedra)
    x+=w+.042
  }
}

function aureo(m){
  let x=-1.318,y=0,w=2.636,h=w/phi
  // Sustraer el cuadrado mayor deja otro rectángulo de la misma proporción.
  for(let i=0;i<6;i++){
    const l=Math.min(w,h),cx=x+l*.5,cy=y+l*.5
    for(const s of [-1,1]){
      m.box(cx+s*(l*.5-.029),cy,0,.059,l,.23,cobre,M.metal)
      m.box(cx,cy+s*(l*.5-.029),0,l,.059,.23,patina,M.metal)
    }
    if(w>h){x+=l;w-=l}
    else{y+=l;h-=l}
  }
}

function geometria(m){
  const pt=(i,r,h)=>[r*Math.sin(i*TAU/6),h,r*Math.cos(i*TAU/6)]
  const a=[0,.084,0],b=[0,2.693,0]
  for(let i=0;i<6;i++){
    const u=pt(i,1.122,1.369),v=pt(i+1,1.122,1.369)
    for(const q of [a,b,v])m.tube(u,q,.061,.061,q===v?oro:cobre,M.metal,6,false)
  }
  m.ellipsoid(0,1.369,0,.511,.511,.511,patina,M.metal,6,4)
  m.post(0,0,0,1.369,.078,patina,M.metal,6)
}

function angulo(m){
  m.box(0,.638,-.091,.163,1.308,.143,patina,M.metal)
  m.tube([0,1.312,-.173],[0,1.312,-.071],1.241,1.241,patina,M.metal,28)
  const turn=TAU/(phi*phi)
  for(let i=0;i<64;i++){
    const a=i*turn,r=Math.sqrt(i)*.143
    const x=r*Math.cos(a),y=1.312+r*Math.sin(a)
    m.tube([x,y,-.132],[x,y,.167-r*.081],.103,.116,i%3?oro:cobre,M.metal,6)
  }
}

const figuras=[
  ['ESPIRAL',espiral],['FRACTAL',fractal],['HÉLICE',helice],
  ['GEOMETRÍA',geometria],['ROSETÓN',roseton],['SIMETRÍA',simetria],
  ['ÁNGULO DE ORO',angulo],['FIBONACCI',fibonacci],['NÚMERO ÁUREO',aureo]
]

function arriate(site,x,id){
  const {m,at,on,p,a,city,rng,rect}=site
  if(!libre(city,...p(x,0),5.87,4.41,a))return false
  const [nombre,figura]=figuras[id]
  const pos=(i,r=1)=>[x+Math.cos(i*TAU/26)*2.814*r,Math.sin(i*TAU/26)*2.104*r]
  const contorno=Array.from({length:26},(_,i)=>pos(i))
  for(let i=0;i<26;i++){
    m.tri(on(x,0,.079),on(...pos(i+1),.079),on(...pos(i),.079),id%2?0xa4593e:0xd4975b,M.dirt,UP)
    if(i===6 || i===7 || i%2)continue
    const [u,v]=pos(i,.839),q=on(u,v,.092)
    if((i+id)%3===0)agave(m,...q,.541+rng()*.368,rng,true)
    else mata(m,...q,.437,[0xffd46b,0xd9477c,0x9660a3][id%3],rng)
  }
  ribbon(site,contorno,.211,piedra,M.marble,-.093,true,.294)
  surface(site,contorno,.114)
  at(x,0,0,()=>{
    m.box(0,.173,0,3.271,.614,2.224,0xd1b391,M.marble)
    m.box(0,.514,0,3.352,.083,2.319,piedra,M.marble)
    m.at(pose(0,.551,0),()=>figura(m))
    m.box(0,.344,1.131,2.038,.251,.075,0x23504b,M.metal)
    letters(m,nombre,[0,.341,1.178],[1,0],1.847,.176,piedra)
  })
  rect(x,0,3.28,2.247,.567)
  return true
}

function jardin(site,group){
  const {at,m,p,city,a,rect}=site
  for(let i=0;i<3;i++)arriate(site,(i-1)*8.116,i+3*group)
  if(group===0){
    for(const u of [-12.814,-4.397,4.259,12.622])naranjo(site,u,-2.274,1.119)
    if(city.survey){
      walkway(site,[[-21.646,3.848],[22.617,3.848]],2.719,0xeed6aa,M.paving,.021)
      for(const u of [-11.982,11.917])site.tree(u,2.292,'palm',6.341)
    }
    const x=-4.876,v=2.122
    if(libre(city,...p(x,v),2.953,.251,a)){
      at(x,v,0,()=>{
        for(const s of [-1,1])m.box(s*1.281,.691,0,.137,1.846,.19,oscuro,M.metal)
        m.box(0,1.218,0,2.936,.925,.143,patina,M.metal)
        m.box(0,.89,.074,2.896,.052,.03,oro,M.metal)
        letters(m,'JARDÍN DE LOS',[0,1.455,.081],[1,0],2.587,.214,0xfffcf4)
        letters(m,'MATEMÁTICOS',[0,1.146,.081],[1,0],2.781,.343,0xfffcf4)
      })
      rect(x,v,2.936,.257,1.668)
    }
  }
}

export function* matematicas(world){
  const {city}=world,real=city.survey
  const local=campusFrame(-98.15,-158.061,.294)
  const half=Math.PI*.5
  const groups=real?[
    campusFrame(-20.42,-152.178,-half),campusFrame(-133.55,-154.251,half),campusFrame(-109,-176.595,Math.PI)
  ]:[26,36,46].map(d=>[...offset(local,0,d,local[2]),local[2]])
  let front
  for(const [i,origin] of groups.entries()){
    const site=forecourt(world,origin,s=>{
      jardin(s,i)
      if(!real){
        walkway(s,[[-14,3.8],[14,3.8]],2.798,0xeee0c7,M.paving,.021)
        for(const u of [-12.561,12.561])s.tree(u,0,i===1?'palm':'tree',i===1?6.92:4.615)
      }
    },18,235)
    if(!i)front=site.p
    yield
  }
  vistaBarrio(city,'Universidad',{key:'Matematicas',description:'Jardín de los Matemáticos',
    access:front(real?-1.783:-2.836,real?9.751:5.991),face:front(-.727,.112),pitch:.031,hour:10.18})
}
