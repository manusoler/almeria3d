import { forecourt } from './forecourt.js'
import { crown } from './landscape.js'
import { nozzle } from './familias.js'
import { districtView } from './parcelas.js'
import { slide, swings } from './columpios.js'
import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { M, UP } from './mesh.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'

const sky=0x77bad1,blue=0x1d6d94,teal=0x13646c,sand=0xefd4a2,ivory=0xfff8dd
const floor=.084,grass=floor+.082
const ring=(u,v,r,n=48)=>Array.from({length:n},(_,i)=>[u+r*Math.cos(i*TAU/n),v+r*Math.sin(i*TAU/n)])

// Un surtidor de mármol con conchas. La corona de chorros describe
// arcos hacia el vaso y los caños verticales comparten fase con el audio.
export function shellFountain(site,x,z,base,index){
  const {m,h,prop,y}=site
  const top=h(x,z)+base+.57
  const n=36,pt=(i,r,l)=>[x+r*Math.cos(i*TAU/n),top+l,z+r*Math.sin(i*TAU/n)]
  const marble=0xe7f4ef
  const body=prop(x,z,2.073,.72)
  site.city.litoral.fountains.push({x:body.x,z:body.z,index})
  m.post(x,top-.842,z,.821,2.05,blue,M.porcelain,n)
  m.post(x,top-.024,z,.031,1.947,0x2698b2,M.water,n)
  for(let i=0;i<n;i++){
    const wall=(r,l,d,a,c,mat)=>m.quad(pt(i,r,l),pt(i+1,r,l),pt(i+1,d,a),pt(i,d,a),c,mat)
    wall(2.057,-.514,2.057,-.018,i%3?sky:0x358db3,M.porcelain)
    wall(2.116,-.014,2.116,.091,marble,M.marble)
    wall(2.116,.091,1.83,.091,ivory,M.marble)
    wall(1.83,.091,1.83,-.027,marble,M.marble)
    m.quad(pt(i,2.064,-.22),pt(i+.5,2.067,-.084),pt(i+1,2.064,-.22),pt(i+.5,2.067,-.36),ivory,M.porcelain)
    if(i%3)continue
    const arc=t=>pt(i,.563+1.069*t,.985*(1-t)+1.4*t*(1-t))
    for(let k=0;k<8;k++)m.tube(arc(k/8),arc((k+1)/8),.022,.025,0xd4f8ff,M.jet,5,false)
    const [u,,v]=pt(i,1.483,0)
    nozzle(m,u,top+.018,v,.64,index+i/4,y)
    m.post(u,top,v,.034,.122,0xffdb8a,M.lamp,9)
  }
  m.post(x,top,z,.187,.726,marble,M.marble,20,.62)
  m.post(x,top+.18,z,.764,.46,marble,M.marble,20,.359)
  m.post(x,top+.875,z,.179,.331,ivory,M.marble,24,.792)
  m.post(x,top+1.052,z,.052,.792,marble,M.marble,24,.733)
  for(let i=0;i<12;i++){
    m.ellipsoid(...pt(3*i,.448,.509),.127,.342,.127,ivory,M.marble,7,5)
    m.ellipsoid(...pt(3*i,.627,.957),.072,.075,.075,0x9d8042,M.metal,6,4)
  }
  m.post(x,top+1.102,z,.022,.687,0x86c8d4,M.water,24)
  m.post(x,top+1.114,z,.265,.321,marble,M.marble,16,.144)
  nozzle(m,x,top+1.361,z,1.243,index,y)
}

function tileName({at,m,rect},u,v,a,title,w){
  at(u,v,a,()=>{
    m.box(0,.623,0,w,1.58,.359,ivory,M.marble)
    m.box(0,1.45,0,w+.124,.099,.457,0x3e7791,M.porcelain)
    for(const s of [-1,1]){
      m.box(0,.953,s*.181,w-.152,.74,.018,teal,M.porcelain)
      letters(m,title,[0,1.072,.196*s],[s,0],w-.49,.279,ivory)
      letters(m,'EL ZAPILLO',[0,.773,.196*s],[s,0],1.66,.183,sand)
    }
  })
  rect(u,v,w,.38,1.5,a)
}

// Cuatro parterres ochavados. Las líneas luminosas quedan en el suelo,
// también al cambiar la pendiente en los accesos a la plaza.
function square(site){
  const {m,tree,city,on,at,prop}=site
  const w=city.survey?26.83:25.13
  const bounds=[[-w,-20.98],[w,-20.98],[w,20.98],[-w,20.98]]
  paving(site,bounds,0xa0ced7,M.tile,floor,5.67,[],1.38)
  surface(site,bounds,floor)
  const band=(s,t,u)=>{
    const line=(i,z)=>[s*(i+4)+t*z,t*(i+4)+s*z]
    const path=(n,f)=>Array.from({length:n},(_,i)=>line(i*.5,f(i)))
    const count=Math.floor(2*(u-4))
    const y=floor+.029
    ribbon(site,path(count,()=>0),6.72,0x71aeca,M.tile,y)
    for(const r of [-1,1]){
      const wave=path(count,i=>r*(1.9+.43*Math.cos(.38*i)))
      ribbon(site,wave,.46,ivory,M.porcelain,y+.012)
      ribbon(site,path(count,i=>r*(2.47+.43*Math.cos(.38*i))),.326,blue,M.porcelain,y+.016)
      for(let i=1;i<count;i+=2){
        const [x,z]=line(i*.5,r*(1.277+.426*Math.cos(.38*i)))
        m.at(pose(...on(x,z,y+.025),.785),()=>m.floor(0,0,0,.197,.197,0xc0fff8,M.lamp))
      }
      at(...line(u-5,3.54*r),0,()=>{
        m.post(0,0,0,.936,.094,teal,M.metal,9,.071)
        m.post(0,.72,0,.121,.092,ivory,M.lamp,9)
      })
      prop(...line(u-5,3.54*r),.12,.956)
    }
  }
  for(const s of [-1,1]){
    band(s,0,w)
    band(0,s,20.98)
    for(const t of [-1,1]){
      const bed=[[5,9.46],[9.46,5],[w-4,5],[w,9],[w,16.25],[w-4.1,20.35],[9.2,20.35],[5,16.15]]
        .map(([x,z])=>[x*s,z*t])
      paving(site,bed,0xa0bd6a,M.grass,grass,5)
      ribbon(site,bed,.188,ivory,M.marble,floor,true,.124)
      surface(site,bed,grass)
      for(const [x,z] of [[11,10],[16.4,16],[22,10.8]]){
        tree(x*s,z*t,x===16.4?'palm':'tree',x===16.4?11.607:8.702)
        for(let i=0;i<5;i++){
          const a=i*TAU/5
          crown(m,...on(x*s+.85*Math.cos(a),z*t+.85*Math.sin(a),grass+.181),.69,.431,.712,x*90+i)
        }
      }
      for(const x of [11.77,20.42])tree(s*x,t*4.391,'bench',1,t>0?0:Math.PI)
      tree(4.27*s,13.61*t,'bench',1,-s*Math.PI/2)
      tree(s*4.97,t*4.97,'lamp',4.465)
    }
  }
  for(const [r,c,w] of [[5.47,sand,1.55],[4.62,blue,.29],[4.29,ivory,.172],[3.77,teal,.57],[2.375,ivory,.44]])
    ribbon(site,ring(0,0,r),w,c,M.porcelain,floor+.054,true)
  for(let i=0;i<32;i++){
    const a=TAU*i/32
    m.at(pose(...on(5.48*Math.sin(a),5.48*Math.cos(a),floor+.068),.785-a),()=>{
      m.floor(0,0,0,.622,.622,0x2d819b,M.porcelain)
      m.floor(0,.008,0,.344,.344,i%2?0xa9ffff:0xfff0ab,M.lamp)
    })
  }
  shellFountain(site,0,0,floor,4)
  tileName(site,-5.27,9.016,-Math.PI/2,'PLAZA NTRA. SRA. DE LA LUZ',5.31)
}

// El parque frente al Palmeral tiene tres corros comunicados por
// paseos en cruz. El de arriba queda reservado al juego infantil.
function islands(site){
  const {m,on,tree}=site
  const paths=[
    [[-27,0],[0,0],[16,0]],
    [[0,-24.5],[0,0],[0,29]],
    [[-26.8,-14],[-13.25,-14],[0,-14]],
    [[-26.8,13],[-13.25,13],[13.2,13],[24,13]],
    [[-13.25,-14],[-13.25,13]]
  ]
  for(const path of paths)walkway(site,path,3.376,sand,M.tile,floor)
  for(const s of [-1,1]){
    const x=13.25*s
    const path=ring(x,13,10.22)
    paving(site,path,0xeabda0,M.paving,floor+.015,3.8)
    surface(site,path,floor+.015)
    ribbon(site,path,.461,ivory,M.marble,floor,true,.192)
    ribbon(site,ring(x,13,7.89),.393,0xbd8662,M.paving,floor+.043,true)
    const bed=ring(x,13,3.24)
    paving(site,bed,0x829958,M.grass,grass+.232)
    surface(site,bed,grass+.232)
    ribbon(site,bed,.33,ivory,M.marble,floor,true,.369)
    tree(x,13,'palm',12.23)
    for(let i=0;i<18;i++){
      const a=i*TAU/18,u=x+2.015*Math.cos(a),v=13+2.015*Math.sin(a)
      crown(m,...on(u,v,.63),.894,.66,.726,78+i)
      for(let j=0;j<4;j++){
        const [l,h,b]=on(u+.184*Math.cos(j*1.57),v+.17*Math.sin(j*1.57),1.127+.114*Math.cos(4*j+i))
        m.ellipsoid(l,h,b,.093,.081,.083,i%4?0xdb4784:ivory,M.plain,5,3)
      }
    }
    for(const t of [-1,1])for(const q of [-1,1]){
      const a=Math.atan2(q,t)
      tree(x+6.645*t,13+6.645*q,'bench',1,a-Math.PI/2)
      tree(x+10.38*t,13+8.85*q,'tree',7.739)
    }
    tree(x+9.54*s,8.2,'lamp',5.38)
    tree(x+2.44*s,2.667,'palm',9.36)
    tree(4.21*s,24.7,'palm',10.63)
  }
  tree(9.64,-15.1,'palm',9.36)
  tree(13.7,-8.6,'tree',8.73)
  tree(19.31,-5.7,'palm',9.86)
  tileName(site,3.83,-5.78,.74,'MADRES DE LA PLAZA DE MAYO',5.17)
}

function deck(site){
  const {m,at,prop}=site,x=-13.25,z=-14
  const area=ring(x,z,10.12)
  paving(site,area,0x5ca78a,M.rubber,floor+.015,2.741)
  surface(site,area,floor+.015)
  ribbon(site,area,.27,ivory,M.marble,floor+.015,true,.138)
  const edge=ring(x,z,9.87)
  for(let i=0;i<48;i++){
    const [a,b]=edge[i],angle=i*TAU/48
    if(i%12<1 || i%12>=11)continue
    for(let k=0;k<6;k++){
      const v=angle+k*TAU/288,u=x+Math.cos(v)*9.87,w=z+Math.sin(v)*9.87
      at(u,w,v,()=>{
        const c=[blue,0xeb7749,0xffc745,0x1d8f74][(k+i*6)%4]
        m.box(0,.564,0,.073,.912,.167,c,M.metal)
        m.at(pose(0,1.02,0,Math.PI/2,Math.PI/2),()=>m.post(0,-.037,0,.074,.083,c,M.metal,8))
      })
    }
    prop(a,b,.148,1.13)
    const q=edge[i+1]
    site.rect((q[0]+a)/2,(q[1]+b)/2,.094,1.297,1.098,angle+Math.PI/48)
    for(const level of [.314,.878])
      m.tube(site.on(a,b,level),site.on(...q,level),.046,.046,teal,M.metal,7,false)
  }
  // Peces e islas de caucho de colores entre los dos aparatos.
  for(const s of [-1,1]){
    const pad=ring(x+4*s,z,3.48)
    paving(site,pad,s>0?0x75bcdc:0xf5c15d,M.rubber,floor+.029)
    ribbon(site,pad,.174,ivory,M.rubber,floor+.042,true)
  }
  for(const k of [-1,1])for(let i=-1;i<=1;i++){
    const c=i?0x136e89:0xf07548
    at(x+1.79*i,z+k*(6+.434*i),k>0?0:Math.PI,()=>{
      m.ellipsoid(0,floor+.014,0,.557,.026,.338,c,M.rubber,14,5)
      m.tri([-.817,.125,-.31],[-.81,.125,.31],[-.358,.125,0],c,M.rubber,UP)
      m.post(.29,.12,0,.011,.081,ivory,M.rubber,8)
      m.post(.29,.131,0,.009,.039,teal,M.rubber,8)
    })
  }
  swings(site,x-4,z)
  slide(site,x+4,z-.846,{floor:floor+.024,slats:true})
}

export function* zapilloSquares(world){
  const {city}=world,plan=city.litoral,first=city.streetProps.length
  if(!plan?.light)return
  const {p}=forecourt(world,plan.light,square,39,348)
  yield
  const angles=[
    {key:'Fuente',description:'Fuente de la plaza de la Luz',access:p(-3.86,-2.548),face:p(0,0),pitch:.057},
    {key:'Luz',description:'Adoquines al anochecer',access:p(-1.41,12.7),face:p(.31,-2),pitch:.184,hour:21.42}
  ]
  if(plan.play){
    const {p:q}=forecourt(world,plan.play,islands,45,331)
    yield
    forecourt(world,plan.play,deck,36,206)
    yield
    angles.push({key:'Madres',description:'Plaza de las Madres de la Plaza de Mayo',access:q(-.343,26.8),face:q(-2.2,-4),pitch:.019},
      {key:'Juegos',description:'Parque infantil del Palmeral',access:q(-13.25,-4.764),face:q(-14.76,-13.1),pitch:.108})
  }
  settleGarden(city,first)
  districtView(city,'El Zapillo','Plaza Nuestra Señora de la Luz',p(-10.584,.82),p(.93,-.62),.041,{
    carAccess:city.survey?[1542.43,1598.94]:[1538,1551],angles,
    aliases:'Plaza de la Luz fuente plaza Madres de Mayo El Palmeral playa columpios paseo marítimo Carmen de Burgos'})
}
