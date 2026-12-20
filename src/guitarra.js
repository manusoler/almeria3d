import { mix, pose, TAU } from './math.js'
import { M, tint } from './mesh.js'

const ivory=0xffebbd,rose=0x5c2c1f,ebony=0x2d1f1b,brass=0xc28b46,steel=0xc8b390
export const bridge=.161,length=.65,nut=bridge+length,face=.05,stringsZ=.0635
export const fretY=n=>bridge+length*2**(-n/12)
export const stringX=(i,y)=>(2.5-i)*mix(.0116,.00866,(y-bridge)/length)
const hole=.331,radius=.0425

// Tambor curvo de la caja. Cada tramo es una curva de Bézier entre
// la culata, el lóbulo inferior, la cintura, el hombro y el tacón.
const bouts=[
  [[0,0],[.112,0],[.186,.042],[.186,.139]],
  [[.186,.139],[.186,.196],[.112,.244],[.112,.278]],
  [[.112,.278],[.112,.313],[.14,.332],[.14,.38]],
  [[.14,.38],[.14,.448],[.078,.486],[.025,.486]]
]
function profile(n){
  const path=[[0,0]]
  for(const controls of bouts)for(let i=1;i<=n;i++){
    const t=i/n,s=1-t,k=[s**3,3*t*s*s,3*t*t*s,t**3]
    path.push([0,1].map(j=>controls.reduce((v,p,q)=>v+k[q]*p[j],0)))
  }
  return path
}

export function rosette(m,r,detail=true){
  const count=detail?72:32
  const p=(a,k,z)=>[Math.cos(a)*r*k,Math.sin(a)*r*k,z]
  const rings=[1.019,1.065,1.132,1.309,1.364,1.421]
  for(let i=0;i<count;i++){
    const a=TAU*i/count,b=TAU*(i+1)/count
    for(let j=0;j<rings.length;j++){
      const lo=j?rings[j-1]:1,hi=rings[j]
      const c=j%2?ebony:ivory
      m.quad(p(a,lo,0),p(a,hi,0),p(b,hi,0),p(b,lo,0),c,M.plaster)
      if(j===3){
        const mid=(lo+hi)*.5,z=r*.008
        m.quad(p(a,mid,z),p((a+b)*.5,hi,z),p(b,mid,z),p((a+b)*.5,lo,z),
          [0xe3b25d,0x458481,0xe5b957,0xaa4727][i%4],M.plaster)
      }
    }
  }
}

// Las dos mitades llevan la misma veta. Las coordenadas de cada vértice
// siguen la madera, incluso cuando la tira se estrecha al borde de la boca.
function plate(m,z,color,a,b,c,d,direction=Math.sign(z)){
  const normal=[0,0,direction],i=m.n
  for(const [x,y] of [a,b,c,d])
    m.vertex([x,y,z],normal,color,M.soundboard,x,y,1-.054*Math.abs(x)/.186)
  m.index(i,i+1,i+2)
  m.index(i,i+2,i+3)
}

function body(m,top,back,detail,bare){
  const path=profile(detail?14:7)
  const half=y=>{
    const i=path.findIndex(q=>q[1]>=y)
    if(i<=0)return i===0?0:.025
    const [u,a]=path[i-1],[v,b]=path[i]
    return mix(u,v,(y-a)/(b-a))
  }
  const slices=path.map(p=>p[1])
  for(let i=0;i<17;i++)slices.push(hole-radius*Math.cos(i*Math.PI/16))
  slices.sort((a,b)=>a-b)
  const open=y=>Math.sqrt(Math.max(0,radius**2-(y-hole)**2))
  for(let j=1;j<slices.length;j++){
    const a=slices[j-1],b=slices[j]
    if(b-a<.000001)continue
    const l=half(a),h=half(b)
    plate(m,-face,back,[-l,a],[-h,b],[h,b],[l,a])
    if(bare)plate(m,-.047,0xc48749,[-l,a],[l,a],[h,b],[-h,b],1)
    for(const s of [-1,1]){
      const x=l*s,v=h*s
      m.quad([x,a,-face],[x,a,face],[v,b,face],[v,b,-face],back,M.iroko,[0,0,.54,.27])
      if(bare)continue
      const u=open(a)*s,q=open(b)*s
      plate(m,face,top,[u,a],[x,a],[v,b],[q,b])
      if(q || u)m.quad([u,a,face],[u,a,.038],[q,b,.038],[q,b,face],rose,M.iroko)
      if(detail){
        m.quad([x*.974,a,.0503],[x,a,.0503],[v,b,.0503],[v*.974,b,.0503],rose,M.plaster,undefined,[0,0,1])
        m.quad([x*.964,a,.0503],[x*.974,a,.0503],[v*.974,b,.0503],[v*.964,b,.0503],ivory,M.plaster,undefined,[0,0,1])
      }
    }
  }
  m.box(0,.4855,0,.049,.001,.1,back,M.iroko)
  if(bare){
    for(const y of [.107,.241,.392])m.box(0,y,-.041,2*half(y),.008,.014,ivory,M.iroko)
    m.box(0,.243,-.045,.009,.477,.004,0xbb6d30,M.iroko)
    return
  }
  m.tube([0,hole,-.048],[0,hole,.008],.046,.046,0x1d1413,M.plaster,32)
  m.at(pose(0,hole,.0506),()=>rosette(m,radius,detail))
  m.box(0,bridge-.003,.053,.182,.029,.006,rose,M.iroko)
  m.box(0,bridge-.006,.058,.081,.017,.007,ebony,M.plaster)
  m.box(0,bridge,.061,.084,.003,.005,ivory,M.plaster)
}

export function guitar(m,{top=0xffc26e,back=rose,detail=false,bare=false,strings=true}={}){
  body(m,top,back,detail,bare)
  if(bare)return
  m.box(0,.491,.014,.049,.035,.071,back,M.iroko)
  m.box(0,.646,.04,.05,.334,.021,back,M.iroko)
  m.box(0,.593,.054,.054,.435,.008,ebony,M.plaster)
  m.box(0,nut,.059,.055,.005,.009,ivory,M.plaster)
  for(let j=1;j<=19;j++)m.box(0,fretY(j),.059,.054,.00164,.002,steel,M.metal)
  // El clavijero se inclina hacia atrás desde la cejuela.
  m.at(pose(0,nut,.046,0,-.214),()=>{
    for(const x of [-.028,0,.028])m.box(x,.082,0,.011,.164,.021,back,M.iroko)
    for(const y of [.009,.145,.159])m.box(0,y,0,.064,.021,.022,back,M.iroko)
    for(const s of [-1,1]){
      m.box(s*.034,.078,0,.0036,.11,.015,brass,M.metal)
      for(let j=0;j<3;j++){
        const y=.041+j*.035
        m.tube([s*.006,y,0],[s*.043,y,0],.0048,.0048,ivory,M.plaster,7)
        m.box(s*.046,y,0,.009,.013,.012,ivory,M.plaster)
        if(detail){
          m.tube([s*.036,y,0],[s*.043,y,0],.0091,.0091,brass,M.metal,10)
          m.tube([s*(.022-j*.0087),0,.017],[s*.017,y,.004],.0006,.0006,steel,M.metal,5)
        }
      }
    }
  })
  for(let i=0;i<6;i++){
    const a=stringX(i,bridge),b=stringX(i,nut)
    m.tube([a,bridge-.012,stringsZ],strings?[b,nut,stringsZ]:[a,bridge,stringsZ],.00093,.00093,i<3?brass:ivory,M.metal,4,false)
  }
}
