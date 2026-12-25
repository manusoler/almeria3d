import { M, tint } from './mesh.js'
import { pose, random, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { panel } from './viviendas.js'
import { letters } from './lettering.js'
import { libre } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'

const caliza=0xebd2a4,ladrillo=0xac6243
const radio=y=>2.664-.034*y

// La puerta no baja hasta la roca. El arco y las aspilleras quedan
// tangentes al talud de la atalaya y llevan un pequeño derrame interior.
function saetera(m,y,z,puerta,detail){
  const r=puerta?.367:.066,h=puerta?1.063:.49
  panel(m,0,y,z,r*2,h,0x211810)
  const w=puerta?.128:.069
  for(const s of [-1,1]){
    const x=(r+w*.5)*s
    m.box(x,y+h/2,z-.047,w,h,.143,ladrillo,M.brick)
    if(detail)for(let i=1;i<Math.round(h/.113);i++)panel(m,x,y+i*.113,z+.03,w,.012,0xddb18a)
  }
  m.box(0,y-.037,z-.036,r*2+w*2.35,.094,.193,0xbd8459,M.brick)
  if(!puerta){
    m.box(0,y+h+.031,z-.05,2*r+2.25*w,.067,.145,ladrillo,M.brick)
    return
  }
  const p=(i,d,v)=>[d*Math.cos(i*Math.PI/13),y+h+d*Math.sin(i*Math.PI/13),v]
  for(let i=0;i<13;i++){
    m.tri([0,y+h,z],p(i,r,z),p(i+1,r,z),0x241914)
    m.quad(p(i+1,r,z+.025),p(i,r,z+.025),p(i,r+w,z+.025),p(i+1,r+w,z+.025),
      i%3?ladrillo:0xc5875f,M.plaster)
    m.quad(p(i,r,z+.025),p(i+1,r,z+.025),p(i+1,r,z-.113),p(i,r,z-.113),0x653a27)
  }
}

function atalaya(m,detail){
  const piedra=0xd4e7ed
  // Repetir la textura alrededor del cilindro para que los mampuestos
  // conserven su escala. El zócalo llega hasta la ladera del lado oriental.
  const n=detail?48:24
  const p=(i,h)=>[Math.cos(i*TAU/n)*radio(h),h,Math.sin(i*TAU/n)*radio(h)]
  for(let i=0;i<n;i++){
    m.quad(p(i+1,-1.62),p(i,-1.62),p(i,7.91),p(i+1,7.91),piedra,M.stone,
      [(i+1)*4/n,0,i*4/n,2.4],undefined,[.68,.68,1,1])
  }
  if(detail){
    // Ripios claros sobre el mortero, repartidos por hiladas irregulares.
    const rng=random(129)
    for(let i=0;i<743;i++){
      const a=i*2.39996,y=-.673+rng()*8.089
      const w=.026+rng()*.096,h=.026+rng()*.045
      const p=(u,v)=>[Math.cos(a+u)*(radio(y+v)+.007),y+v,Math.sin(a+u)*(radio(y+v)+.007)]
      const c=tint(i%4?0xdbbd94:0x9b785c,.87+rng()*.33),step=w/radio(y)
      m.quad(p(step,-h*.367),p(-step*.873,-h),p(-step,h*.75),p(step*.533,h),c,M.plaster)
    }
  }
  m.post(0,7.82,0,.135,2.446,caliza,M.stone,n)
  m.post(0,7.966,0,.058,2.137,0x95836d,M.dirt,n)
  for(let i=0;i<24;i++)m.at(pose(0,0,0,i*TAU/24),()=>{
    m.box(0,7.743,2.525,.31,.335,.691,i%3?0xb59672:0xc0a480,M.stone)
    if(detail){
      m.box(0,7.449,2.427,.294,.311,.543,0x97795d,M.stone)
      m.box(0,7.224,2.403,.269,.18,.312,0xbca485,M.stone)
      m.box(0,7.957,2.594,.342,.102,.573,caliza,M.plaster)
    }
  })
  for(const s of [-1,1]){
    m.at(pose(0,0,0,Math.PI+s*.287),()=>{
      m.box(0,.874,2.696,.573,4.466,.75,0xccb495,M.stone)
      m.box(0,3.546,2.498,.573,1.005,.583,caliza,M.stone)
    })
  }
  for(const [a,y] of [[.498,3.507],[1.69,3.795],[-.847,3.738],[-2.116,3.84],[2.25,6.082],[.955,6.142],[-.408,6.01],[-1.88,6.068]]){
    m.at(pose(0,0,0,a),()=>saetera(m,y,radio(y)+.021,a===.498,detail))
  }
}

export function pita(m,r,seed){
  const rng=random(seed)
  for(let i=0;i<17;i++){
    const a=2.39996*i,h=r*(.253+i/19),w=.117*r,d=r*(1.15-i*.046)
    const p=(u,v,b)=>[u*Math.cos(a)-b*Math.sin(a),v,u*Math.sin(a)+b*Math.cos(a)]
    const root=p(0,-.196,0),tip=p(0,h,d),mid=p(0,h*.36,d*.503)
    for(const s of [-1,1]){
      const edge=p(w*s,h*.46,d*.515),c=tint(s>0?0x728448:0x507452,.815+rng()*.52)
      m.tri(root,edge,mid,c,M.plaster)
      m.tri(mid,edge,tip,c,M.plaster)
    }
  }
}

export function torreCardenas(world){
  const {city}=world,x=1602.9,z=-2880
  if(city.survey){
    // La huella octogonal del Catastro no contiene el topónimo de OSM.
    const b=city.blocks.cell(x,z).find(b=>!b.modelled && !b.modelo && !b.monument && !b.name &&
      Math.hypot(b.cx-x,b.cz-z)<.15 && b.points.length===8 && !b.passages && !b.minHeight)
    if(!b)return
    b.height=8.011
    b.modelo=(m,b,city,detail)=>{
      m.at(pose(b.cx,city.land.base(b.cx,b.cz),b.cz,0),()=>atalaya(m,detail))
      return true
    }
  }else if(!libre(city,x,z,8,8,0))return
  forecourt(world,[x,z,0],({m,at,p,prop,rng})=>{
    if(!city.survey){
      atalaya(m,true)
      city.solidShape(Array.from({length:12},(_,i)=>p(2.62*Math.cos(i*TAU/12),2.62*Math.sin(i*TAU/12))),8.011)
    }
    for(const [u,v] of [[-5,-2.36],[-5.46,.92],[-4.334,3.789],[-.29,5.382],[3.3,4.67],[5.074,1.377],[5.113,-2.464]]){
      if(city.collision(...p(u,v),.5))continue
      at(u,v,0,()=>{
        m.post(0,-.35,0,1.012,.194,0xe9e9d9,M.plaster,12,.17)
        m.post(0,.65,0,.067,.198,0x886550,M.metal,12)
      })
      prop(u,v,.192,.72)
    }
    for(let i=0;i<29;i++){
      const a=i*2.39996,r=3.63+rng()*9.1,u=Math.cos(a)*r,v=Math.sin(a)*r
      if((u<.1&&u>-6.7&&v>0) || city.net.surface(...p(u,v),1.52) || city.collision(...p(u,v),1))continue
      at(u,v,a,()=>{
        for(let j=0;j<4;j++)m.ellipsoid(.535*j-.665,-.212,rng()-.5,.498-j*.056,.278+rng()*.15,.38,
          j%2?0xa68764:0xdfbe92,M.rock,6,3)
        if(i%3===0)pita(m,.86+rng()*.35,i+164)
        else m.ellipsoid(0,.015,0,.558,.257,.397,i%2?0x898744:0x7d7939,M.grass,7,3)
      })
    }
    at(-7.914,3.54,.338,()=>{
      m.post(0,-.144,0,1.103,.064,0x53463c,M.metal)
      m.box(0,1.124,0,1.451,.638,.086,0x703628,M.metal)
      panel(m,0,.883,.05,1.34,.476,0x783c2d)
      letters(m,'TORRE DE',[0,1.218,.064],[1,0],1.111,.176)
      letters(m,'CÁRDENAS',[0,1.031,.064],[1,0],1.153,.214)
    })
    prop(-7.914,3.54,.103,1.42)
  },17,city.survey?250:780)
  vistaBarrio(city,'Torrecárdenas',{key:'Atalaya',description:'Torre de Cárdenas',access:[1594.7,-2867.2],
    carAccess:city.survey?[1598.616,-2851.728]:undefined,
    face:[1602.9,-2880],pitch:city.survey?-.24:-.145,hour:16})
}
