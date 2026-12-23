import { forecourt } from './forecourt.js'
import { nozzle } from './familias.js'
import { M } from './mesh.js'
import { TAU } from './math.js'
import { paving, ribbon, surface } from './suelo.js'

const cal=0xfff6df,stone=0xe6cfaa,tile=0x197c93,blue=0x175679,water=0x279cb1
const jet=0xc6f3ff,brass=0xb78342,steel=0x9aafb3
const point=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r]
const pool=.536

function stream(m,from,to,peak,r=.026){
  const at=t=>from.map((q,i)=>q+(to[i]-q)*t+(i===1?4*peak*t*(1-t):0))
  for(let i=0;i<8;i++)m.tube(at(i/8),at((i+1)/8),r,r,jet,M.jet,5,false)
  m.ellipsoid(...to,r*4,r*2,r*4,jet,M.jet,7,3)
}

// Una sola cota para el agua. Las cenefas del suelo sí siguen la pendiente.
function roundPool(site,r,outer,n){
  const {m,prop}=site
  const path=d=>Array.from({length:n},(_,i)=>[Math.cos(i*TAU/n)*d,Math.sin(i*TAU/n)*d])
  paving(site,path(outer),0xeee2ca,M.tile,.046,3.98,[],1.17)
  surface(site,path(outer),.046)
  for(const [d,w,c] of [[r+.477,.244,stone],[outer-.906,.1,tile],[outer-.497,.277,0xb56145]])
    ribbon(site,path(d),w,c,M.porcelain,.066,true)
  prop(0,0,r,.718)
  m.post(0,-.331,0,pool+.278,r-.087,blue,M.porcelain,n)
  m.post(0,pool-.064,0,.065,r-.179,water,M.water,n)
  for(let i=0;i<n;i++){
    const p=(j,d,y)=>point((i+j)*TAU/n,d,y)
    const rim=(d,y,d1,y1,c,mat)=>m.quad(p(0,d,y),p(1,d,y),p(1,d1,y1),p(0,d1,y1),c,mat)
    rim(r-.07,.021,r-.07,.543,i%2?tile:blue,M.porcelain)
    rim(r,.514,r,.669,stone,M.marble)
    rim(r,.669,r-.32,.669,cal,M.marble)
    rim(r-.32,.669,r-.32,pool-.015,tile,M.porcelain)
    m.quad(p(0,r-.049,.281),p(.5,r-.049,.446),p(1,r-.049,.281),p(.5,r-.049,.116),cal,M.porcelain)
  }
}

// Varillas radiales con pequeños pulverizadores dispuestos por paralelos.
// Las gotas de los difusores no se escalan con los surtidores del anillo.
function sphere(site,index){
  const {m,y,tree}=site
  roundPool(site,4.014,10.48,64)
  m.post(0,pool,0,.284,.667,blue,M.porcelain,24,.391)
  m.post(0,pool+.274,0,1.937,.194,steel,M.chrome,18,.112)
  m.ellipsoid(0,2.77,0,.293,.293,.293,steel,M.chrome,16,10)
  for(let i=-4;i<=4;i++){
    const angle=i*TAU/18,n=Math.round(16*Math.cos(angle))
    for(let j=0;j<n;j++){
      const a=TAU*(j+i*.5)/n
      const p=r=>point(a,r*Math.cos(angle),2.77+r*Math.sin(angle))
      m.tube(p(.221),p(1.197),.023,.018,steel,M.chrome,6,false)
      m.tube(p(1.169),p(1.264),.029,.065,brass,M.metal,6)
      m.tube(p(1.263),p(1.347),.062,.193,0xacdfef,M.jet,8,false)
      for(const sign of [-1,1]){
        const end=p(1.421+sign*.027)
        end[0]+=sign*.152*Math.sin(a)
        end[2]-=sign*.152*Math.cos(a)
        m.tube(p(1.28),end,.024,.016,jet,M.jet,4,false)
      }
    }
  }
  for(let i=0;i<16;i++){
    const a=TAU*i/16,[x,,z]=point(a,3.367,0)
    if(i%2===0)stream(m,point(a,2.987,pool+.06),point(a,1.216,pool+.02),1.175)
    nozzle(m,x,pool,z,.902,index+i,y)
    m.post(x*.922,pool,z,.034,.124,i%2?0x95e3ff:0xffe6ae,M.lamp,8)
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    tree(4.458*s,10.633*t,'bench',1.71,t<0?Math.PI:0)
    tree(8.167*s,8.107*t,'palm',8.55+s+t*.394)
    tree(10.73*s,4.514*t,'lamp',4.72)
  }
}

function basin(site,index){
  const {m,y,patch,rect,tree}=site
  patch(0,0,24.129,12.761,0xeddfc9,M.tile,.058)
  surface(site,[[-12,-6.38],[12,-6.38],[12,6.38],[-12,6.38]],.058)
  const w=16.714,d=4.775
  rect(0,0,w,d,.638)
  m.box(0,.041,0,w-.126,.945,d-.126,0x307892,M.porcelain)
  m.floor(0,pool,0,w-.467,d-.371,water,M.water)
  for(const s of [-1,1]){
    m.box(0,.568,s*(d/2-.157),w,.142,.333,cal,M.marble)
    m.box(s*(w/2-.157),.568,0,.333,.142,d-.671,stone,M.marble)
    m.box(0,.24,s*(d/2-.043),w-.106,.113,.054,blue,M.porcelain)
    m.box(0,.406,s*(d/2-.043),w-.106,.028,.054,cal,M.porcelain)
    for(let i=-9;i<=9;i++)m.box(i*.876,.24,s*(d/2-.011),.322,.158,.019,cal,M.porcelain)
    patch(0,3.036*s,18.362,.196,0xb66246,M.porcelain,.077)
    patch(9.092*s,0,.178,5.92,0xb66246,M.porcelain,.077)
    for(const t of [-1,1]){
      tree(s*9.462,t*7.393,'palm',8.6+.6*s+t*.82)
      tree(s*4.831,t*7.182,'bench',1.73,t<0?Math.PI:0)
      tree(s*7.235,t*7.231,'lamp',4.89)
    }
  }
  for(let i=-5;i<=5;i++){
    const x=i*1.443
    nozzle(m,x,pool,0,1.656+1.554*Math.cos(i*TAU/12),index+i,y)
    for(const s of [-1,1]){
      m.post(x,pool-.063,1.739*s,.152,.09,brass,M.metal,8)
      stream(m,[x,pool+.087,1.739*s],[x+.362,pool+.013,.361*s],.69,.019)
      m.post(x,pool,1.363*s,.017,.127,0xffd989,M.lamp,10)
    }
  }
}

// El estanque de la isleta de Santiago es casi una pista de extremos
// semicirculares. La acera queda libre en ambos costados de la calzada.
function santiago({m,y,city,p},index){
  const pt=(i,d,h)=>{
    const a=TAU*(i<18?i:i-1)/34
    return [d*Math.cos(a),h,d*Math.sin(a)+(i<18?9.073:-9.073)]
  }
  const shape=Array.from({length:36},(_,i)=>{
    const [x,,z]=pt(i,3.412,0)
    return [x,z]
  })
  city.solidShape(shape.map(q=>p(...q)),.689)
  m.polygon(shape,pool,water,M.water,3)
  for(let i=0;i<36;i++){
    const j=(i+1)%36
    const rim=(r,h,d,k,c,mat)=>m.quad(pt(i,r,h),pt(j,r,h),pt(j,d,k),pt(i,d,k),c,mat)
    rim(3.417,-.47,3.417,.565,0xc98567,M.brick)
    rim(3.497,.543,3.497,.713,stone,M.marble)
    rim(3.497,.713,3.035,.713,cal,M.marble)
    rim(3.035,.713,3.035,.51,blue,M.porcelain)
  }
  for(let i=-6;i<=6;i++){
    const z=1.745*i
    nozzle(m,0,pool,z,1.637+1.674*Math.cos(i*TAU/6)**2,index+i,y)
    for(const s of [-1,1]){
      stream(m,[s*2.559,pool+.024,z],[.548*s,pool+.024,z],1.107)
      m.post(1.647*s,pool,z,.032,.157,0x84e3fd,M.lamp,8)
    }
  }
}

function padre(site,index){
  const {m,y,tree}=site
  roundPool(site,2.294,7.948,40)
  m.loft([[pool,.657,.657],[.67,.664,.664],[.74,.374,.374],[1.121,.264,.264],
    [1.341,1.051,1.051],[1.437,1.079,1.079]],stone,M.marble,32)
  m.post(0,1.423,0,.09,1.116,cal,M.marble,32)
  m.post(0,1.51,0,.018,.988,water,M.water,32)
  m.post(0,1.519,0,.298,.243,brass,M.metal,12,.152)
  nozzle(m,0,1.812,0,1.419,index,y)
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    stream(m,point(a,1.003,1.523),point(a,1.631,pool+.041),.212)
    const [u,,v]=point(a,1.811,0)
    m.post(u,pool,v,.04,.096,0xffd391,M.lamp,8)
  }
  for(const s of [-1,1]){
    tree(s*5.13,-6.768,'bench',1.71,Math.PI)
    tree(s*6.129,6.344,'lamp',5)
    tree(s*8.224,-3.767,'palm',10.48+s*.689)
  }
}

export function* nuevaFountains(world,plan){
  for(const [spot,draw,index,key,description,view] of [
    [plan.west,sphere,24,'Esfera','La esfera · Parque de San Isidro',[7.35,-3.14,-.024]],
    [plan.basin,basin,44,'Estanque','Estanque de San Isidro',[9.871,4.831,.057]],
    [plan.padre,padre,62,'Padre','Jardines de Padre Méndez',[-3.908,5.554,.027]],
    [plan.round,santiago,78]
  ]){
    if(!spot)continue
    const [x,z]=spot
    plan.fountains.push({x,z,index})
    const {p}=forecourt(world,spot,site=>draw(site,index),23,481)
    if(key)plan.angles.push({key,description,access:p(view[0],view[1]),face:p(-view[1]*.157,view[0]*.157),pitch:view[2]})
    yield
  }
}
