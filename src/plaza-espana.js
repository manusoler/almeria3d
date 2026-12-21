import { circuit } from './biosaludable.js'
import { slide } from './columpios.js'
import { nozzle } from './familias.js'
import { forecourt } from './forecourt.js'
import { crown } from './landscape.js'
import { along, bounds, distance, inside, offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { M, UP, tint } from './mesh.js'
import { kiosk } from './quiosco.js'
import { paving, ribbon, walkLevel } from './suelo.js'

const floor=.122,grass=floor+.134,turf=floor+.029
const cream=0xfff3d9,sand=0xc6a281,blue=0x143772,iron=0x254942,red=0xb36742
const tiles={family:'azulejo',paint:blue}
const pools=[[-89.56,25.24,1.167],[-63.58,25.45,1.719],[-43.98,25.44,1.167]]

// Los límites, los parterres y las suelas siguen la misma rasante, incluso
// donde el paseo baja casi un metro junto a la calle América.
function surface({city,p,a,h,y},path,level){
  const {cx,cz,x0,x1,z0,z1}=bounds(path)
  city.addStep(...p(cx,cz),x1-x0,z1-z0,a,y,(u,v)=>{
    const x=cx+u,z=cz+v
    return inside(x,z,path)?h(x,z)+level:null
  })
}

function bed(site,left,right,z,depth){
  const r=depth/2,shape=[]
  for(const s of [-1,1]){
    const x=s<0?left+r:right-r
    for(let i=-4;i<=4;i++){
      const a=i*TAU/16
      shape.push([x+s*r*Math.cos(a),z+s*r*Math.sin(a)])
    }
  }
  paving(site,shape,0x88aa55,M.grass,grass,5)
  ribbon(site,shape,.19,sand,M.stone,floor,true,.171)
  surface(site,shape,grass)
  const {m,on,rng}=site
  for(const x of [left+r,right-r])for(let i=0;i<6;i++){
    const a=TAU*i/6,u=x+.63*Math.cos(a),v=z+.63*Math.sin(a)
    const b=rng()*.164
    crown(m,...on(u,v,grass+.107),.564,.327+b,.491,Math.floor(rng()*65536))
    for(let j=0;j<7;j++){
      const a=TAU*j/7,l=.229*rng(),k=.101-.395*l
      const [x,y,z]=on(u+l*Math.cos(a),v+l*Math.sin(a),grass+.346+b+k)
      const c=tint(i%3?0xffbd3d:0xf97046,.88+rng()*.345)
      m.tri([x-.087,y,z+.065],[x+.084,y+.045,z],[x-.027,y-.05,z-.072],c,M.plain,UP)
      m.tri([x+.065,y+.078,z+.036],[x-.066,y-.061,z+.046],[x+.02,y,z-.063],c)
    }
  }
}

function pavement(site,park,play){
  // La acera la hace la calle. El solape queda por dentro del bordillo,
  // también en el extremo de poniente, que no es perpendicular al paseo.
  const path=park.map(([x,z])=>[x+(x<0?1.49:-.96),z+(z<25?1.82:-1.6)])
  // Cortar transversalmente. Si se barre en Z, los dos lados casi
  // horizontales obligan a subdividir un triángulo de 140 m de largo.
  const across={m:site.m,on:(u,v,t)=>site.on(-v,u,t)}
  paving(across,path.map(([x,z])=>[z,-x]),0xe7bd97,M.paving,floor,2.65,[],1.86)
  surface(site,path,floor)
  ribbon(site,path,.18,red,M.tile,floor+.008,true)
  for(const z of [23.68,27.23]){
    ribbon(site,[[-108,z],[-33,z]],.156,red,M.paving,floor+.017)
  }
  for(const [x,z] of [...pools,[1.12,25.45]]){
    const r=x>0?3.89:2.46
    const ring=Array.from({length:32},(_,i)=>[x+r*Math.cos(i*TAU/32),z+r*Math.sin(i*TAU/32)])
    ribbon(site,ring,.247,cream,M.marble,floor+.023,true)
    ribbon(site,ring,.089,red,M.tile,floor+.032,true)
  }
  const star=(i,r)=>site.on(1.12+r*Math.cos(i*TAU/16),25.45+r*Math.sin(i*TAU/16),floor+.016)
  for(let i=0;i<16;i+=2){
    const tip=star(i,i%4?2.36:3.37),c=star(0,0)
    site.m.tri(c,star(i+1,1.31),tip,blue,M.porcelain,UP)
    site.m.tri(c,tip,star(i-1,1.31),i%4?cream:0x3e9484,M.porcelain,UP)
  }
  for(const [x0,x1,z,d] of [
    [-110,-94,18.16,3.54],[-122,-94,32.15,4.14],
    [-86,-67,17.89,3.12],[-86,-67,33.36,3.58],
    [-60,-47,17.91,2.896],[-60,-47,33.31,3.31],
    [-40,-23,18.86,3.715],[-40,-23,33.46,3.69],
    [-13.5,-6.7,18.91,3.51],[-13.5,-6.7,33.75,3.54],
    [5.66,15.1,19.93,4.87],[5.66,15.1,33.19,4.94]
  ])bed(site,x0,x1,z,d)
  paving(site,play,0x6ba359,M.grass,turf,3.21)
  surface(site,play,turf)
}

function avenue({tree}){
  // Se conservan los seis árboles de la cartografía. A ambos lados de la
  // iglesia la copa enmarca la torre, sin caer delante del rosetón.
  for(const [x,z,height] of [
    [-120,20,9.7],[-119,31.7,9.4],[-99.2,17.8,8.5],[-86.7,18.2,8.8],
    [-82.6,32.9,8.4],[-73.4,17.9,7.9],[-70.1,32.8,7.8],
    [-57.1,18.3,8.61],[-52.4,33.1,8.17],[-47.7,18.8,7.84],
    [-38.4,32.8,8.61],[-25.7,18.8,8.43],[-28.9,33.2,9.31],
    [-10.65,19,9.18],[7.51,20.2,9.33],[10.61,33.13,8.76]
  ])tree(x,z,'tree',height)
  for(const [x,z,height] of [[-90.6,32.6,9.3],[-66.2,18.1,10.6],[-60.9,33.2,10.1],
    [-11.8,33.3,9.2],[13.46,19.7,10.2]])tree(x,z,'palm',height)
  for(const [x,z] of [[-121.7,27.45],[-93,20.7],[-84.88,30.23],[-65.61,19.68],
    [-61.5,31.78],[-41.78,20.92],[-35.43,30.63],[-8.37,30.92],[9.78,23.12],[9.78,29.24]])
    tree(x,z,'lamp',4.39)
  for(const [x,z] of [[-106.9,29.91],[-96.6,21.03],[-82.51,20.48],[-74.49,30.55],[-56.22,20.71],
    [-48.17,30.61],[-35.34,21.45],[-30.57,30.59],[-11.35,30.763],[7.49,29.69],[7.49,23.08]])
    tree(x,z,'bench',.94,z<25?Math.PI:0)
  return tree(-4.48,32.85,'bench',.94,.178)
}

// Los surtidores usan las cotas mundiales del agua. El vaso permanece
// horizontal y las boquillas se animan también en el motor por software.
function pool({m,h,y,prop},x,z,r,index){
  const top=h(x,z)+floor+.523,n=16
  const pt=(i,d,k)=>[x+d*Math.cos(i*TAU/n),top+k,z+d*Math.sin(i*TAU/n)]
  m.post(x,top-.86,z,.853,r-.06,sand,M.stone,n)
  m.post(x,top-.05,z,.055,r-.12,0x31949f,M.water,n)
  for(let i=0;i<n;i++){
    const face=(d,lo,hi,color,mat)=>m.quad(pt(i,d,lo),pt(i,d,hi),pt(i+1,d,hi),pt(i+1,d,lo),color,mat)
    face(r,-.498,.061,i%2?blue:0x24639a,M.porcelain)
    face(r+.049,.016,.121,cream,M.marble)
    face(r-.216,-.028,.116,cream,M.marble)
    m.quad(pt(i,r-.216,.12),pt(i+1,r-.216,.12),pt(i+1,r+.05,.12),pt(i,r+.05,.12),cream,M.marble,undefined,UP)
    const mid=i+.5
    m.quad(pt(mid-.32,r+.012,-.225),pt(mid,r+.012,-.045),pt(mid+.32,r+.012,-.225),
      pt(mid,r+.012,-.409),cream,M.porcelain)
  }
  nozzle(m,x,top+.011,z,r*1.37,index,y)
  for(let i=0;i<n;i+=2){
    const [u,,v]=pt(i,r*.61,0)
    m.post(u,top,v,.034,.149,0xffe6a3,M.lamp,10)
    nozzle(m,u,top+.035,v,.625,index+i*.42,y)
  }
  const centre=prop(x,z,r+.039,.67)
  return {x:centre.x,z:centre.z,index}
}

function nursery(site,play){
  const {m,rect,at}=site,colors=[0x2878ae,0xe6b425,0xc74836,0x419264]
  for(let i=0;i<play.length;i++){
    const p=play[i],q=play[(i+1)%play.length]
    const len=distance(p,q),a=Math.atan2(q[1]-p[1],q[0]-p[0])
    // Dos puertas abiertas en los lados rectos de la zona central.
    const gap=len>3 && len<5?2.425:0
    const span=gap?(len-gap)/2:len
    const parts=gap?[span/2,len-span/2]:[len/2]
    for(const mid of parts){
      const [x,z]=along(p,q,mid/len)
      at(x,z,a,()=>{
        for(const y of [.178,.714])m.box(0,turf+y,0,span,.058,.061,iron,M.metal)
        const n=Math.ceil(span/.244)
        for(let j=0;j<n;j++)
          m.box(span*((j+.5)/n-.5),turf+.44,0,.137,.539,.04,colors[(i+j)%4],M.plaster)
        for(const s of [-1,1])m.post(s*span*.5,turf-.036,0,.851,.051,iron,M.metal,7)
      })
      rect(x,z,span,.091,.942,a)
    }
  }
  slide(site,-18.96,25.32,{turn:-Math.PI/2,floor:turf,slats:true})
}

function pillar(m){
  m.box(0,.381,0,.648,.838,.648,0xe9d2ac,M.stone)
  m.box(0,.816,0,.693,.091,.693,cream,M.marble)
  m.box(0,1.936,0,.518,2.184,.518,cream,M.plaster)
  m.box(0,2.948,0,.664,.129,.664,0xe8cda8,M.stone)
  m.box(0,3.073,0,.739,.122,.739,cream,M.plaster)
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    m.quad([-.163,.944,.263],[.163,.944,.263],[.163,2.809,.263],[-.163,2.809,.263],
      blue,M.porcelain,[0,0,2,12])
    for(let j=0;j<11;j++){
      const y=1.073+.161*j
      for(const x of [-.079,.079]){
        const diamond=(r,d,c)=>m.quad([x-r,y,d],[x,y-r,d],[x+r,y,d],[x,y+r,d],c,M.porcelain)
        diamond(.08,.268,cream)
        diamond(.057,.272,blue)
      }
    }
  })
}

function vine({m,rng},x,z){
  let a=[x+.21,-.073,z+.238]
  for(let i=0;i<14;i++){
    const b=[x+.399*Math.cos(i*.416+.9),.29+i*.242,z+.386*Math.sin(i*.416+.9)]
    m.tube(a,b,.076,.064,0x806344,M.bark,6,false)
    a=b
  }
  // Racimos desiguales sobre las vigas, con algunos sarmientos colgantes.
  for(let i=0;i<16;i++){
    const t=i*2.4,r=.368+rng()*1.23
    const u=x+r*Math.cos(t),v=z+r*Math.sin(t)
    const y=3.667+.352*rng()-.221*r
    crown(m,u,y,v,.861,.311,.763,13+i)
    const n=i%4?5:9
    for(let j=0;j<n;j++){
      const h=y+.244-j*.133+.055*rng()
      const l=.48+.206*rng(),k=t+(.5-rng())*.56
      const b=u+l*Math.cos(k),c=v+l*Math.sin(k)
      const paint=tint(j%3?0xd31d77:0xf02a92,.736+.315*rng())
      const d=.193+.056*rng()-.087*j/n
      m.ellipsoid(b,h,c,d,.161,d,paint,M.plain,5,3)
      for(let f=0;f<6;f++){
        const a=f*TAU/6+.57*j,dx=Math.cos(a)*d,dz=Math.sin(a)*d
        const x=b+dx,z=c+dz
        m.tri([x-.57*dz,h,z+.57*dx],[x+.56*dz,h+.053,z-.56*dx],[x,h+.094,z],
          tint(f%2?0xf0369a:0xbf1464,.772+.334*rng()))
      }
    }
  }
}

function pergola({m,rng,tree,prop,soffit},side){
  const w=2.856,d=1.718
  m.at(pose(0,floor,0),()=>{
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        m.at(pose(s*w,0,t*d),()=>pillar(m))
        prop(s*w,t*d,.396,3.31)
      }
      m.box(0,3.209,s*d,7.043,.201,.322,cream,M.plaster)
      m.box(s*w,3.222,0,.321,.18,4.676,cream,M.plaster)
      vine({m,rng},s*w,s*d*side)
      const bench=tree(s*1.481,side*1.393,'bench',.94,side<0?Math.PI:0)
      if(bench)bench.finish=tiles
    }
    for(let j=-5;j<=5;j++)m.box(j*.615,3.401,0,.158,.202,4.59,cream,M.plaster)
    m.box(0,3.056,side*1.891,3.246,.363,.087,blue,M.porcelain)
    letters(m,'PLAZA DE ESPAÑA',[0,3.059,side*1.942],[side,0],3.05,.269,cream)
  })
  soffit(0,0,6.65,4.37,floor+3.09)
}

export function* plazaEspana(world,{point:p,yaw}){
  const {city}=world,origin=p(0,0)
  const local=area=>area.points.map(([x,z])=>offset([0,0],x-origin[0],z-origin[1],-yaw))
  const {park,play}=city.plazaEspana
  const outline=local(park),games=local(play)
  const base=[...origin,yaw]
  const garden=forecourt(world,base,site=>pavement(site,outline,games),139,533)
  const bench=avenue(garden)
  yield
  forecourt(world,base,site=>{
    city.plazaEspana.fountains=pools.map((shape,i)=>pool(site,...shape,i*6))
    nursery(site,games)
  },103,359)
  yield
  for(const s of [-1,1]){
    forecourt(world,[...p(-18.21,25.42+s*6.582),yaw],site=>pergola(site,s),9,266)
    yield
  }
  // El radio del poste central sirve para la interacción. Los extremos
  // de los bancos también ocupan espacio junto a las dos puertas.
  for(const obj of city.features.near(...p(-55,26),80)){
    if(!inside(obj.x,obj.z,park.points))continue
    if(obj.type==='bench')city.solid(obj.x,obj.z,1.89,.553,obj.yaw,.94)
    if(['tree','palm','lamp'].includes(obj.type))obj.y=walkLevel(city,obj.x,obj.z)
  }
  const angles=[
    {key:'Pergola',description:'Pérgolas del parque infantil',access:p(-13.86,28.96),face:p(-20.4,23.72),pitch:-.09},
    {key:'Plaza',description:'Paseo de las fuentes',access:p(-48.69,24.27),face:p(-19.83,23.55),pitch:.065}
  ]
  const centre=city.plazaEspana.fountains[1]
  angles.push(circuit(world,[centre.x,centre.z,yaw],floor))
  yield
  const terrace=kiosk(world,p,yaw,floor)
  if(terrace)angles.push(...terrace)
  yield
  return {angles,bench}
}
