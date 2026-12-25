import { forecourt } from './forecourt.js'
import { crown } from './landscape.js'
import { offset, pose, TAU } from './math.js'
import { M, UP, tint } from './mesh.js'
import { awnings } from './pajaros-plan.js'
import { districtView } from './parcelas.js'
import { bandstand } from './quiosco-musica.js'
import { instrument } from './laminas.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'

const floor=.119,cream=0xfff1cc,iron=0x235556,red=0xaf543e,stone=0xe0c2a7

// El arco se mantiene horizontal. Cada pie baja hasta el pavimento de
// su esquina, con la misma separación que los obstáculos de la plaza.
function awning({m,at,h,prop,tree,soffit},[x,z],i){
  const turn=z<0?Math.PI:0,canvas=i%2?0xe58167:0xfae8b6
  const post=1.994
  at(x,z,turn,()=>{
    const pt=(j,v)=>[2.293*Math.sin(j*.193),2.882+.972*Math.cos(j*.193),v]
    for(const s of [-1,1]){
      const v=s*1.717
      for(const u of [-post,post]){
        const [l,b]=offset([x,z],u,v,turn)
        const y=h(l,b)-h(x,z)+floor
        prop(l,b,.088,3.54)
        m.post(u,y-.164,v,3.545-y,.077,iron,M.metal)
        m.post(u,y-.13,v,.452,.134,stone,M.marble)
        m.tube([u,2.52,v],[u*.646,3.617,v],.047,.047,iron,M.metal,5)
      }
      m.box(0,3.096,v,post*2,.087,.085,iron,M.metal)
      m.box(post*s,3.336,0,.117,.099,4.677,iron,M.metal)
      for(let j=-7;j<7;j++){
        m.tube(pt(j,v),pt(j+1,v),.048,.048,iron,M.metal,5,false)
        m.tube(pt(j,s*2.293),pt(j+1,s*2.293),.049,.049,cream,M.metal,5,false)
      }
    }
    for(let j=-7;j<7;j++){
      const color=tint(canvas,j%2?.925:1)
      m.quad(pt(j,-2.293),pt(j,2.293),pt(j+1,2.293),pt(j+1,-2.293),color,M.cloth)
      m.quad(pt(j+1,-2.293),pt(j+1,2.293),pt(j,2.293),pt(j,-2.293),color,M.cloth)
    }
    m.box(0,3.342,0,.065,.771,.063,iron,M.metal)
    m.ellipsoid(0,2.952,0,.16,.123,.16,0xffe6a1,M.lamp,7,5)
  })
  soffit(x,z,4.57,4.57,h(x,z)+3.046)
  const seat=tree(x,z,'bench',.94,turn)
  if(seat)seat.finish={family:'forja',paint:iron}
  return seat
}

function planters(site){
  const {m,on,tree,rng}=site
  for(const [x,z,w] of [[-25,-8.89,6.7],[-12.24,-9.11,5.25],[4,-9.456,6.8],
    [-26.32,10.524,6.31],[-13.53,10.834,5.46],[1.84,10.61,7.58],[17,10.71,5.37]]){
    const l=w/2
    const path=[[x-l,z-.833],[x+l,z-.833],[x+l,z+.833],[x-l,z+.833]]
    paving(site,path,0x77633d,M.dirt,floor+.238,2)
    ribbon(site,path,.193,red,M.brick,floor,true,.312)
    surface(site,path,floor+.238)
    tree(x,z,'tree',6.9+1.6*rng())
    for(const s of [-1,1])for(let j=0;j<4;j++){
      const u=x+s*(.758+(l-1.144)*j/3),v=z+.36*Math.sin(5*j)
      crown(m,...on(u,v,.612),.593,.414,.426,j+3)
      for(let k=0;k<8;k++){
        const [a,b,c]=on(u+.651*(rng()-.5),v+.46*(rng()-.5),.838+rng()*.196)
        const color=s>0?0xda2652:0xffae33
        m.tri([a-.109,b,c],[a+.09,b+.041,c],[a,b,c-.163],color,M.plain,UP)
        m.tri([a-.022,b+.12,c],[a+.085,b-.058,c],[a-.092,b-.051,c],color)
      }
    }
  }
  for(const [u,v] of [[-40,-8.18],[-40,9.45],[24,-9.06],[21.21,8.98]])tree(u,v,'palm',9.36)
  for(const x of [-36.5,-12.67,4.42,22.72])for(const s of [-1,1])tree(x,s<0?-5.31:6.71,'lamp',4.69)
}

// Balancines de muelle en el suelo de caucho, al este del templete.
function playCorner(site){
  const {m,at,prop}=site
  const pad=[[8.54,-4.87],[19.17,-4.87],[19.17,6.64],[8.54,6.64]]
  paving(site,pad,0x694e50,M.rubber,floor+.027,3)
  surface(site,pad,floor+.027)
  ribbon(site,pad,.162,cream,M.rubber,floor+.042,true)
  for(const [x,z,turn,c] of [[11.3,-1.7,-.86,0xeeae24],[15.99,2.722,2.17,0x159799]]){
    at(x,z,turn,()=>{
      m.post(0,0,0,.192,.218,iron,M.metal,10)
      const helix=k=>[.102*Math.cos(k*TAU/7),.192+.013*k,.102*Math.sin(k*TAU/7)]
      for(let k=0;k<34;k++)m.tube(helix(k),helix(k+1),.027,.027,red,M.metal,4,false)
      m.box(0,.676,0,.363,.087,.781,c,M.metal)
      for(const s of [-1,1]){
        const u=.187*s
        m.ellipsoid(u,.714,0,.049,.186,.556,c,M.plaster,9,5)
        m.ellipsoid(u,.934,-.42,.054,.336,.232,c,M.plaster,8,6)
        m.ellipsoid(u*1.28,1.121,-.455,.023,.052,.052,iron,M.plaster,6,4)
        m.box(u,1.047,-.687,.071,.097,.192,red,M.plaster)
      }
      for(const h of [.476,.972])m.tube([-.351,h,-.332],[.351,h,-.332],.032,.032,iron,M.metal,7)
    })
    prop(x,z,.553,1.24)
    const ring=Array.from({length:24},(_,i)=>[x+Math.sin(i*TAU/24)*1.61,z+Math.cos(i*TAU/24)*1.61])
    ribbon(site,ring,.192,c,M.rubber,floor+.059,true)
  }
}

function tiles(site){
  const path=[[-43,-10.56],[27.58,-11.72],[24.21,12.78],[-43,12.19]]
  // El borde exterior de granito salva la diferencia entre el paseo de
  // tierra, la hilera de bancos y las baldosas del quiosco.
  walkway(site,[...path,path[0]],.834,0xbba68c,M.marble,.028)
  paving(site,path,0xd4a08b,M.paving,floor,2.764,[],1.52)
  surface(site,path,floor)
  ribbon(site,path,.227,cream,M.tile,floor+.013,true)
  for(const s of [-1,1]){
    const z=1.04+s*3.48
    ribbon(site,[[-42.86,z],[-8,z],[-4.7,s*4.78],[5.41,s*5.33],[8,s*5.55+1],[24.18,s*5.55+1]],.245,cream,M.porcelain,floor+.019)
  }
  for(const x of [-38,-25.34,-12.24]){
    const shape=[[x-1.48,1],[x,-.48],[x+1.48,1],[x,2.48]]
    ribbon(site,shape,.22,cream,M.porcelain,floor+.017,true)
    ribbon(site,shape,.077,iron,M.porcelain,floor+.026,true)
  }
}

export function* libertySquare(world,origin){
  const {city}=world,first=city.streetProps.length
  const site=forecourt(world,origin,tiles,51,512)
  const {p}=site
  yield
  forecourt(world,origin,bandstand,10,394)
  yield
  let bench
  for(const row of awnings){
    forecourt(world,origin,s=>{
      for(const [i,point] of row.entries()){
        const seat=awning(s,point,i)
        if(row===awnings[1] && i===2)bench=seat
      }
    },37,267)
    yield
  }
  forecourt(world,origin,s=>{planters(s);playCorner(s)},48,287)
  settleGarden(city,first)
  yield
  const angles=[
    {key:'Capotas',description:'Bancos de la calle Mirlo',access:p(-36.27,1.21),face:p(-16.41,-5.64),pitch:-.087},
    {key:'Quiosco',description:'Quiosco de música',access:p(1.77,.719),face:p(-8,.616),pitch:.162},
    instrument(world,[...p(0,0),site.a-Math.PI/2],'metal')
  ]
  districtView(city,'San Luis','Plaza de la Libertad',p(-14.76,.656),p(.03,0),-.131,{
    bench,angles,carAccess:city.survey?[1393,-950]:[1415,-995],
    aliases:'Bola Azul Mirlo Alondra capotas quiosco de música templete metalófono'})
}
