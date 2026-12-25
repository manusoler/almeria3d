import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { M, UP } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { flight, hoop, hurdle, laneTop, poleHeight, ramp, trackPoint, tunnel } from './circuito-canino.js'
import { settleGarden } from './suelo.js'

const teal=0x147f86,marine=0x144765,cream=0xfff3d9,coral=0xe35335
const lemon=0xffc635,iron=0x314948,wood=0xb77947

export function paw(m,x,y,z,size,c){
  m.ellipsoid(x,y,z+.118*size,size*.37,.003,size*.277,c,M.paint,10,4)
  for(const s of [-1,1])for(const i of [0,1]){
    m.ellipsoid(x+s*size*(.129+.219*i),y,z+size*(-.349+i*.169),
      size*.097,.003,size*.124,c,M.paint,7,4)
  }
}

function sign(m,c){
  const u=c.start[0]+3.14
  m.box(u,1.44,c.d,3.69,1.334,.159,marine,M.metal)
  m.box(u,.779,c.d+.078,3.7,.107,.081,lemon,M.metal)
  for(const side of [-1,1]){
    m.post(u+side*1.677,-.264,c.d,2.447,.068,iron,M.metal)
    for(const [text,h,size] of [['CIRCUITO CANINO',1.731,.386],[c.name.toUpperCase(),1.196,.454]])
      letters(m,text,[u,h,c.d+.083*side],[side,0],3.24,size,cream)
  }
  for(const s of [-1,1]){
    const x=c.start[0]+1.187*s
    m.post(x,0,c.d,1.457,.093,teal,M.metal)
    m.ellipsoid(x,1.469,c.d,.11,.12,.11,0xffcb76,M.lamp)
  }
  m.box(c.start[0],.186,c.d,2.34,.372,.111,wood,M.iroko)
  for(const h of [.111,.313])m.box(c.start[0],h,c.d+.066,2.32,.04,.031,cream,M.metal)
  if(!c.desnivel)m.floor(c.start[0],0,c.d+1.59,3.5,3.22,0xe9c48f,M.paving)
  for(const s of [-1,1])paw(m,c.start[0]+.28*s,.009,c.d+1.4+.22*s,.42,teal)
}

function entrada({m,city,a},c){
  const u=c.start[0],v=c.d+1.59
  const centro=offset(c.origin,u,v,a)
  // Meseta horizontal para los pies y una rampa por cada lado libre.
  // La pendiente de cada paño se comparte con el suelo de la simulación.
  const perfil=(x,z)=>{
    const borde=Math.max(0,Math.abs(x)-.75,(z-.11)/1.5)
    if(borde<=0)return 0
    return borde*(city.land.base(...offset(centro,x,z,a))+.081-c.y)
  }
  const xx=[-1.75,-1.25,-.75,.75,1.25,1.75],zz=[-1.61,-.58,.11,.86,1.61]
  const punto=(x,z)=>[x+u,perfil(x,z),v+z]
  for(let i=1;i<xx.length;i++)for(let j=1;j<zz.length;j++){
    const x=xx[i-1],z=zz[j-1],r=xx[i],t=zz[j]
    m.quad(punto(x,t),punto(r,t),punto(r,z),punto(x,z),0xe9c48f,M.paving,[x,z,r,t],UP)
  }
  city.addStep(...centro,3.5,3.22,a,c.y,perfil)
}

function fence(m,x,z,width,yaw){
  m.at(pose(x,0,z,yaw),()=>{
    for(const h of [.16,.9])m.box(0,h,0,width,.067,.067,teal,M.metal)
    const n=Math.ceil(width/2.57)
    for(let i=0;i<=n;i++){
      const u=(i/n-.5)*width
      m.post(u,-.28,0,1.326,.054,iron,M.metal,6)
      m.post(u,.979,0,.094,.069,cream,M.metal,7)
      if(i<n)for(let k=0;k<2;k++)
        m.box(u+(k+.5)*width/(2*n),.522,0,.08,.712,.042,iron,M.metal)
    }
    for(const h of [.358,.55,.748])m.box(0,h,0,width,.017,.024,iron,M.metal)
  })
}

function enclosure(site,c){
  const {m,tree}=site,{w,d,start:[x]}=c
  const offsetY=c.y-site.y
  m.at(pose(0,offsetY,0),()=>{
    m.box(0,-.309,0,w*2,.608,d*2,0xb38a5b,M.sand)
    m.floor(0,0,0,w*2,d*2,c.long?0xe2bc81:0x9abc68,c.long?M.sand:M.grass,[0,0,w/2,d/2])
    for(const s of [-1,1]){
      fence(m,w*s,0,d*2,Math.PI/2)
      const u=x+1.187*s
      fence(m,(u+w*s)/2,d,w-u*s,0)
    }
    fence(m,0,-d,w*2,0)
    sign(m,c)
    if(c.desnivel)entrada(site,c)
  })
  for(const s of [-1,1]){
    for(const t of [-1,1])tree(s*(w+.87),t*(d-2.27),'lamp',5.81)
    if(c.long)tree(s*(w+.87),0,'lamp',6.05)
    const lado=Math.abs(3*s-x)<2.78?w-1.64:3
    tree(s*lado,d+1.47,'bench',.94,s*.115)
  }
}

function board(m,i,x){
  m.at(pose(x,0,.162),()=>{
    m.box(0,.35,0,.474,.687,.24,marine,M.metal)
    m.box(0,.694,0,.49,.073,.267,lemon,M.metal)
    for(const s of [-1,1])letters(m,String(i+1),[0,.357,.123*s],[s,0],.389,.492,cream)
  })
}

// Dos tonos marcan la subida y la bajada de la pasarela. El centro es
// horizontal y las patas apoyan en la prolongación exacta de cada plano.
function dogWalk(m){
  const {top,half,height}=ramp
  for(const s of [-1,1]){
    const l=half-top,n=11
    const a=s*Math.atan2(height,l)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      m.at(pose(0,height*(1-t),s*(top+l*t),0,a),()=>{
        m.box(0,-.052,0,1.175,.105,Math.hypot(l,height)/n+.003,i>6?lemon:teal,M.rubber)
        m.box(0,.009,0,1.07,.024,.044,cream,M.rubber)
      })
    }
    for(const side of [-1,1]){
      m.post(side*.464,0,top*s,height-.046,.058,marine,M.metal)
      m.tube([side*.464,.076,top*s],[side*.464,height-.061,-top*s],.037,.037,marine,M.metal,6)
    }
  }
  m.box(0,height-.051,0,1.175,.102,2*top+.025,teal,M.rubber)
  for(const s of [-1,1])m.box(s*.544,height+.005,0,.067,.02,2*top,cream,M.rubber)
}

function tunnelFrame(m){
  const {half,radius:r}=tunnel
  const p=(a,z)=>[Math.cos(a)*r,tunnel.base+Math.sin(a)*r,z]
  for(const s of [-1,1]){
    m.box(s*r,.103,0,.153,.283,2*half,marine,M.rubber)
    for(const d of [-1,1])m.box(s*(r+.18),.143,1.72*d,.428,.284,.686,lemon,M.cloth)
  }
  for(let i=0;i<=10;i++){
    const z=(i/5-1)*half
    for(let j=0;j<14;j++){
      const a=j*Math.PI/14,b=(j+1)*Math.PI/14
      const rib=j>=4 && j<10
      const w=rib && i%5?.021:tunnel.rib
      if(!rib || i%2===0 || i===5)m.tube(p(a,z),p(b,z),w,w,i%5?marine:coral,M.cloth,6,false)
      if(i===10 || rib)continue
      const t=z+half/5
      const c=i%2?teal:0x22a2a3
      m.quad(p(a,z),p(b,z),p(b,t),p(a,t),c,M.cloth)
      m.quad(p(a,t),p(b,t),p(b,z),p(a,z),c,M.cloth)
    }
  }
}

function jump(m,ring){
  for(const s of [-1,1]){
    const x=s*1.056
    m.box(x,.044,0,.143,.088,1.24,marine,M.metal)
    const top=ring?1.95:.857
    m.post(x,0,0,top,.061,teal,M.metal)
    m.post(x,top-.169,0,.096,.067,lemon,M.metal)
    if(ring)m.tube([x,hoop.y,0],[s*hoop.radius,hoop.y,0],.037,.036,marine,M.metal)
    else{
      m.box(x,.462,0,.085,.078,.532,teal,M.metal)
      m.box(s*.92,.29,0,.204,.51,.08,coral,M.rubber)
    }
  }
  if(ring){
    const p=a=>[hoop.radius*Math.cos(a),hoop.y+hoop.radius*Math.sin(a),0]
    for(let i=0;i<32;i++)
      m.tube(p(TAU*i/32),p(TAU*(i+1)/32),.077,.077,i%8<3?cream:coral,M.rubber,10,false)
  }else{
    for(let j=-4;j<=4;j++)m.tube([(j-.5)*.24,hurdle-.044,0],[(j+.5)*.24,hurdle-.044,0],.044,.044,j%2?cream:coral,M.rubber,10)
  }
  for(let i=0;i<3;i++)m.floor(0,.021,flight+i*.269,1.39,.103,lemon,M.paint)
}

function weave(m,side){
  m.post(0,0,0,.056,.247,marine,M.rubber,14)
  const band=poleHeight/5
  for(let k=0;k<5;k++)m.post(0,k*band,0,band,.047,k%2?cream:coral,M.rubber,9)
  const c=side<0?marine:coral,x=.776*side
  m.floor(x,.024,1.3,.751,.173,c,M.paint)
  m.tri([x+.69*side,.024,1.3],[x+.34*side,.024,.974],[x+.34*side,.024,1.626],c,M.paint,UP)
}

function route(m,c){
  const n=Math.ceil(c.total/.51)
  for(let i=0;i<n;i++){
    const p=(j,u)=>{
      const [x,z,a]=trackPoint(c,j*c.total/n)
      const [s,t]=offset([x,z],u,0,a)
      return [s,laneTop,t]
    }
    const w=1.331
    m.quad(p(i,-w),p(i,w),p(i+1,w),p(i+1,-w),c.long?0x7bb682:0xd9ba7c,c.long?M.grass:M.sand,[0,i/8,.735,(i+1)/8],UP)
    for(const s of [-w,w])m.quad(p(i,s),p(i,s+.081),p(i+1,s+.081),p(i+1,s),cream,M.paint,undefined,UP)
  }
  for(let s=1.76;s<c.total-1.6;s+=1.46){
    if(c.marks.some(m=>Math.abs(s-m.at)<m.extent+.55))continue
    const [x,z,a]=trackPoint(c,s)
    m.at(pose(x,0,z,a),()=>paw(m,Math.sin(s)*.188,.02,0,.359,cream))
  }
  for(const [i,mark] of c.marks.entries()){
    const [x,z,yaw]=trackPoint(c,mark.at)
    m.at(pose(x,laneTop,z,yaw),()=>{
      board(m,i,mark.side>0?-1.643:1.643)
      if(mark.side)weave(m,mark.side)
      else if(mark.kind==='rampa')dogWalk(m)
      else if(mark.kind==='tunel')tunnelFrame(m)
      else jump(m,mark.kind==='aro')
    })
  }
  for(const finish of [false,true]){
    const [u,v,a]=trackPoint(c,finish?c.total:0)
    m.at(pose(u,.017,v,a),()=>{
      m.floor(0,.004,0,2.65,.78,marine,M.paint)
      if(finish){
        for(let i=-6;i<=6;i++)for(let j of [-1,1])m.floor(i*.201,.008,j*.283,.202,.191,i%2?cream:marine,M.paint)
      }
      letters(m,finish?'META':'SALIDA',null,null,1.88,.519,cream,(x,y)=>[x,.012,-y])
    })
  }
}

export function* dogPark(world,c){
  const {city}=world,{origin,w,d}=c,[x,z,a]=origin
  const first=city.streetProps.length
  c.y=city.land.base(x,z)+.059
  // En Gloria Fuertes la parcela está en pendiente. La pista se asienta
  // por encima de la esquina alta, con un zócalo hasta la cota del paseo.
  if(c.desnivel)for(const u of [-w,0,w])for(const v of [-d,0,d])
    c.y=Math.max(c.y,city.land.base(...offset(origin,u,v,a))+.089)
  if(city.collision(...c.access,.43))return
  // La persona queda en la entrada del recinto. El perro tiene su
  // propio suelo interior y nunca se incorpora al tráfico de la calle.
  city.solid(x,z,2*w,2*d,a,1.134)
  if(!c.desnivel)city.addStep(...offset(origin,c.start[0],d+1.59,a),3.49,3.21,a,c.y)
  forecourt(world,origin,site=>enclosure(site,c),d+11,268)
  yield
  forecourt(world,origin,({m,y})=>m.at(pose(0,c.y-y,0),()=>route(m,c)),d+9,212)
  settleGarden(city,first)
  ;(city.courses??=[]).push(c)
  yield
}

export function dogViews(c){
  if(!c)return []
  const {access,origin,start:[x],d}=c
  const face=offset(origin,x,d-5,origin[2])
  return [{key:'Canino',description:'Parque canino '+(c.long?'del Andarax':'de Bizet'),access,face,pitch:.119},
    {key:'Agility',description:'Circuito con '+c.dog,access,face,pitch:.119,course:c}]
}
