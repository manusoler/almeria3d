import { picketFence, slide, swings } from './columpios.js'
import { forecourt } from './forecourt.js'
import { crown } from './landscape.js'
import { along, inside, intersection, offset, TAU } from './math.js'
import { M, UP } from './mesh.js'
import { districtView } from './parcelas.js'
import { instrument } from './laminas.js'
import { paving, ribbon, settleGarden, surface } from './suelo.js'

const sand=0xeed6aa,clay=0xbb7045,cream=0xffedc1,teal=0x237a79
const mat=.126

// Recortar el ladrillo en las bocas de los senderos. Las dos orillas
// pueden cruzar otro camino en puntos distintos de una curva.
function border(site,a,b,level,gaps){
  const cuts=[0,1]
  for(const poly of gaps){
    let c=poly.at(-1)
    for(const d of poly){
      const hit=intersection(a,b,c,d)
      if(hit)cuts.push(hit[0])
      c=d
    }
  }
  cuts.sort((x,y)=>x-y)
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i]
    if(r-l<.0001)continue
    const p=along(a,b,(l+r)/2)
    if(!gaps.some(poly=>inside(...p,poly)))
      ribbon(site,[along(a,b,l),along(a,b,r)],.134,clay,M.brick,level+.009)
  }
}

function walks(site,full,pad){
  const paths=[]
  const trail=(path,width,level=.071)=>{
    const pts=ribbon(site,path,width,sand,M.sand,level-.211,false,.211)
    const strips=[0,1].map(s=>pts.map(pair=>pair[s]))
    paths.push({strips,level,outline:[...strips[0],...strips[1].slice().reverse()]})
    for(let i=1;i<pts.length;i++){
      const [a,b]=pts[i-1],[c,d]=pts[i]
      surface(site,[a,b,d,c],level)
    }
  }
  const north=full?-11.33:-9.91,south=full?11.53:10.38
  const west=full?-20.31:-27.47
  trail([[-11.47,-5.24],[-11.47,5.24]],2.72,.056)
  trail([[12.93,-4.78],[12.93,-1.23],[10.49,-1.23]],2.76,.055)
  trail([[west,0],[-7,0]],2.46,.083)
  trail([[7.36,0],[10.54,0]],2.46,.083)
  for(const v of [north,south])trail([[west,v],[10.49,v]],2.51,.091)
  if(full){
    trail([[-17.18,-34.9],[-16.4,11.44],[-15.46,35.9],[-16.7,72.3],[-16.7,122.4],[-14.62,150],[-16.44,177.43]],3.06,.107)
    trail([[4.47,-33.16],[3.32,-22.05],[-1.88,north]],2.6,.076)
    trail([[18.28,-26.44],[12.56,-13.75],[10.34,-10.31],[10.6,10.44],
      [10.04,18.75],[6.68,25.32],[-.7,31],[-4.36,47.78],[-7.8,68.51],[-16.61,93.62]],2.846)
    trail([[-20.67,37.88],[-12.36,37.88],[-.7,31],[15.29,30.47],[23.36,25.08]],2.53,.091)
    trail([[-20.47,66.18],[-7.41,66.18]],2.37,.092)
    trail([[-20.41,117.95],[-14.14,117.96],[-8.75,124.29],[-4.57,141.62],
      [-3.61,156.24],[4.57,176.14]],2.658,.08)
    trail([[-16.63,159.93],[-3.63,156.27]],2.45,.095)
  }else{
    trail([[-15,-10.37],[-15,10.93]],3.14,.109)
    trail([[10.32,-11.33],[10.33,10.73]],2.43,.101)
    trail([[10.41,0],[30.13,0]],3.24,.088)
  }
  for(const path of paths){
    const gaps=[pad,...paths.filter(p=>p!==path).map(p=>p.outline)]
    for(const edge of path.strips)for(let i=1;i<edge.length;i++)border(site,edge[i-1],edge[i],path.level,gaps)
  }
}

function playArea(site,garden){
  const {tree}=site
  const shape=garden.play?garden.play.points.map(([x,z])=>offset([0,0],x-site.x,z-site.z,-site.a)):
    [[-7.55,-8.5],[7.55,-8.5],[7.55,8.5],[-7.55,8.5]]
  paving(site,shape,0xdfa567,M.rubber,mat,3.54)
  surface(site,shape,mat)
  picketFence(site,shape,mat,i=>i%2?2.36:0)
  for(const [x,z,r,c] of [[-3.83,-2.62,3.37,0x489c96],[3.81,2.77,3.31,0xc55842]]){
    const circle=Array.from({length:28},(_,i)=>[x+Math.cos(i*TAU/28)*r,z+Math.sin(i*TAU/28)*r])
    paving(site,circle,c,M.rubber,mat+.012)
    ribbon(site,circle,.133,cream,M.rubber,mat+.021,true)
  }
  slide(site,-4.13,-2.68,{floor:mat,turn:Math.PI})
  swings(site,3.81,2.98)
  for(const [x,z] of [[-10.98,-6.7],[-10.8,6.41],[13.31,-5.58],[13.26,6.88]])tree(x,z,'lamp',4.38)
  const seat=tree(-12.15,3.71,'bench',.94,Math.PI/2)
  tree(-12.15,-3.63,'bench',.94,Math.PI/2)
  tree(13.69,-3.12,'bench',.94,-Math.PI/2)
  return seat
}

function circle([x,z],r){
  return Array.from({length:36},(_,i)=>[x+Math.cos(i*TAU/36)*r,z+Math.sin(i*TAU/36)*r])
}

function clearing(site,[x,z],pad){
  const {m,on,tree}=site
  tree(x+4.16,z+3.46,'lamp',4.38)
  if(site.city.survey)tree(x-3.68,z-3.91,'lamp',4.38)
  paving(site,pad,0xe5cc90,M.tile,mat,2.11)
  surface(site,pad,mat)
  ribbon(site,circle([x,z],4.493),.396,teal,M.paving,mat+.017,true)
  ribbon(site,circle([x,z],4.191),.088,clay,M.paving,mat+.019,true)
  for(let i=0;i<32;i++){
    const p=(j,r)=>on(x+r*Math.cos(j*TAU/32),z+r*Math.sin(j*TAU/32),mat+.027)
    m.tri(p(i-.4,4.49),p(i+.4,4.49),p(i,i%2?4.092:3.72),cream,M.porcelain,UP)
  }
}

function grove(site,full){
  const {tree,rng,m,on}=site
  const plant=(x,z,i)=>{
    tree(x,z,i%8?'tree':'palm',6.9+3.1*rng())
    if(i%3)return
    for(let k=0;k<4;k++){
      const u=x+Math.sin(k*1.633)*.872,v=z+Math.cos(k*1.633)*.872
      crown(m,...on(u,v,.242),.716,.592,.727,i+k)
      for(let j=0;j<7;j++){
        const [x,y,z]=on(u+rng()-.5,v+rng()-.5,.63+.201*rng())
        m.tri([x-.085,y,z-.063],[x+.065,y+.122,z],[x+.043,y,z+.092],k%2?0xfef1bc:0xf46d7b,M.plain,UP)
      }
    }
  }
  const small=[[-20.37,-6.3],[-21.08,6.39],[-11.26,-7.98],[-10.32,7.86],[17.31,-8.14],[23.33,-5.67],[22.56,6.97],[15.6,8.01],[28.51,-6.33],[28,6.16]]
  const north=[[-9,-24.19],[.31,-29.17],[12.29,-28.62],[21.21,-23.53],
    [-12.18,-15.99],[-4.19,-18.95],[6.71,-16.3],[15.54,-8.41],[20.16,1.76],
    [-11.08,8.27],[-10.12,-8.16],[17.63,9.43],[-10.27,16.29],[1.37,16.42],
    [17.14,20.15],[-7.73,23.08],[.57,22.17],[21.71,15.46],[-11,30.11],[20.17,33.65]]
  ;(full?north:small).forEach(([x,z],i)=>plant(x,z,i))
  if(!full)return
  for(const [i,[x,z]] of [[-9.16,42.84],[2.43,39.58],[12.11,38.52],[-11.74,53.35],
    [4.5,50.31],[-10.84,61.78],[1.61,60.12],[-.66,71],[-12.84,74.94],[-6.3,83.17],[-12.66,96.53],
    [-10.65,128.34],[-.88,129.88],[-11.17,139.82],[-9.84,148.72],[2.29,147.69],[5.01,157.41],
    [-7.13,163.31],[-2.92,172.64]].entries())plant(x,z,i)
  for(const [x,z,turn] of [[-9.827,34,.137],[9.452,32.96,-.143],[-12.81,48.48,1.78],
    [-12.727,70.63,1.342],[-13.65,103.98,-1.62],[-13.54,115.34,-1.39],[-10.21,154.6,2.81]]){
    tree(x,z,'bench',.94,turn)
  }
  for(const z of [-25.6,18.61,42.31,60.52,86.6,110.72,136.72,162.31])tree(-19.33,z,'lamp',4.79)
}

export function* greekPark(world,garden){
  const {origin,stage,play}=garden,{city}=world,full=!!play
  const first=city.streetProps.length
  const pad=circle(stage,4.767)
  const site=forecourt(world,origin,s=>walks(s,full,pad),full?181:34,435)
  const {p}=site
  yield
  let bench
  forecourt(world,origin,s=>{bench=playArea(s,garden)},21,269)
  yield
  forecourt(world,origin,s=>clearing(s,stage,pad),full?37:23,281)
  forecourt(world,origin,s=>grove(s,full),full?181:33,287)
  yield
  settleGarden(city,first)
  const angles=[{key:'Juegos',description:'Parque infantil de La Loma',access:p(-.356,6.65),face:p(.14,-2.82),pitch:.045}]
  if(full)angles.push({key:'Paseo',description:'Paseo de la calle Grecia',access:p(-16.65,72.8),face:p(-15.53,39.28),pitch:-.123})
  angles.push(instrument(world,[...p(...stage),site.a+.49],'wood'))
  districtView(city,'La Loma','Parque de la calle Grecia',p(-16.637,.01),p(1,0),-.062,{
    bench,angles,carAccess:full?[1765,-927]:[1692,-929],
    aliases:'Calle Perdiz Gaviota parque infantil columpios xilófono Centro Comercial Torrecárdenas'})
}
