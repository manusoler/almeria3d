import { flag } from './brisa.js'
import { boulder } from './coast.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { along, distance, heading, offset, pose, random, TAU } from './math.js'
import { M, UP } from './mesh.js'
import { agave } from './nature.js'
import { districtView } from './parcelas.js'
import { telescope } from './prismaticos.js'

const brass=0xb88240,blue=0x1e5066,cream=0xf5ebd4,brick=0xb24730,sand=0xdfbd8b
const iron=0x404c50,oak=0x936448
const radius=7.39
const tip=(a,r,y)=>[Math.sin(a)*r,y,-Math.cos(a)*r]

function compass(m){
  const ring=(r1,r2,y,color,n=80)=>{
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n
      m.quad(tip(a,r1,y),tip(b,r1,y),tip(b,r2,y),tip(a,r2,y),color,M.plaster,undefined,UP)
    }
  }
  ring(4.327,4.876,.008,blue)
  ring(4.88,5.041,.008,brass)
  ring(3.183,3.271,.008,brick)
  ring(3.022,3.145,.008,blue)
  for(let i=0;i<16;i++){
    const a=TAU*i/16,major=i%4===0
    const l=tip(a+(i%2?.115:.404),i%2?1.411:1.04,.013)
    const r=tip(a-(i%2?.115:.404),i%2?1.411:1.04,.013)
    const top=tip(a,major?4.186:i%2?2.206:2.923,.013)
    const centre=[0,.013,0]
    m.tri(l,top,centre,i%2?brass:cream,M.plaster,UP)
    m.tri(centre,top,r,i%2?brick:i?blue:brick,M.plaster,UP)
    for(let k=0;k<4;k++){
      const b=a+k*TAU/64
      m.quad(tip(b-.009,4.404,.014),tip(b+.009,4.404,.014),tip(b+.009,k?4.597:4.772,.014),
        tip(b-.009,k?4.597:4.772,.014),cream,M.plaster,undefined,UP)
    }
    if(major)letters(m,'NESO'[i/4],null,null,1,.778,blue,
      (u,v)=>[u+Math.sin(a)*5.651,.014,-v-Math.cos(a)*5.651])
  }
  m.post(0,0,0,.026,.713,brass,M.metal,28)
  m.post(0,.026,0,.012,.625,blue,M.plaster,28)
  m.post(0,.036,0,.011,.429,cream,M.plaster,16)
  m.post(0,.041,0,.021,.172,brick,M.plaster,12)
}

function deck(m,city,x,y,z){
  const pt=(a,r)=>offset([x,z],0,-r,a)
  const count=48
  m.post(0,-.873,0,.851,radius,sand,M.ashlar,count)
  for(let i=0;i<count;i++){
    const a=i*TAU/count,b=(i+1)*TAU/count
    const points=[[0,0,0],tip(a,radius,0),tip(b,radius,0)]
    const start=m.n
    for(const p of points)m.vertex(p,UP,0xf2d5a5,M.paving,p[0]/4.813,p[2]/4.813)
    m.index(start,start+2,start+1)
    if(i>26 || i<2)continue
    const w=2*radius*Math.sin(Math.PI/count),angle=(a+b)*.5
    const r=radius-.25
    const [u,v]=pt(angle,r)
    city.solid(u,v,w,.319,angle,1.095)
    m.at(pose(u-x,0,v-z,angle),()=>{
      m.box(0,.183,0,w,.384,.392,0xeecea2,M.ashlar)
      m.box(0,.391,0,w+.022,.072,.428,cream,M.plaster)
      m.box(0,.743,0,.061,.678,.061,iron,M.metal)
      for(const h of [.598,.802,1.073]){
        const cap=h>1
        m.box(0,h,0,w,cap?.081:.025,cap?.136:.034,cap?oak:iron,cap?M.iroko:M.metal)
      }
    })
  }
  city.addStep(x,z,2*radius,2*radius,0,y,(u,v)=>u*u+v*v<radius*radius?0:null)
  compass(m)
}

function roughGround(m,city,x,z){
  const r=random(83723)
  for(let i=0;i<67;i++){
    const a=.136+r()*3.233,d=radius+.51+r()*5.916
    const [u,v]=offset([x,z],0,-d,a)
    if(city.collision(u,v,.372) || city.net.surface(u,v,.358))continue
    const y=city.land.triangleHeight(u,v)-.189,s=.62+r()*.715
    if(i%4===0)agave(m,u,y+.066,v,s*1.434,r,true)
    else boulder(m,u,y-.116,v,s,s*(.42+.513*r()),s*.847,r,true,0xc79972)
  }
}

function slab(m,city,a,b,y,width){
  const [x,z]=along(a,b,.5),length=distance(a,b),yaw=heading(a,b)
  city.addStep(x,z,width,length,yaw,y)
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,-.372,0,width,.728,length,sand,M.ashlar)
    m.floor(0,0,0,width,length,0xe5ccab,M.paving,[0,0,width/3.246,length/3.246])
    for(const s of [-1,1])m.floor((width*.5-.117)*s,.007,0,.134,length,brick,M.plaster)
  })
}

function signal(m,city,x,y,z){
  if(city.collision(x,z,.522)||city.net.surface(x,z,.39))return
  city.prop('wall',x,z,0,.236,6.178)
  m.at(pose(x,y,z,.221),()=>{
    m.post(0,-.338,0,.782,.396,sand,M.ashlar,10,.323)
    m.post(0,.418,0,6.321,.065,iron,M.metal,9,.036)
    m.ellipsoid(0,6.762,0,.08,.102,.08,brass,M.metal,7,5)
    for(const k of [3.122,4.612,6.224])m.post(0,k,0,.094,.069,brass,M.metal,7)
    flag(m,0,6.579,0,1.943,1.116,[brick,cream,brick])
    flag(m,0,4.871,0,1.717,.793,[blue],{pointed:true})
  })
}

// En el plano incluido se conserva el último zigzag del sendero. La rosa
// orienta la vista al norte geográfico y los prismáticos miran al puerto.
export function lookout(world){
  const {city}=world,site=city.beacons?.[0]
  if(!site || !city.survey && city.map.source!=='local')return
  const [u,,v]=site
  // En el trazado sintético el acantilado del este corta la meseta.
  const x=u+(city.survey?17.763:-11.65),z=v+(city.survey?6.48:15.758)
  const y=city.land.base(x,z)+.043,m=new LandmarkMesh()
  if(!city.site(x,z,radius*2,radius*2,0,0))return
  m.at(pose(x,y,z),()=>deck(m,city,x,y,z))
  const ferry=[-561,935]
  const yaw=heading([x,z],ferry)
  const viewer=telescope(city,m,x+Math.sin(yaw)*5.642,y,z-Math.cos(yaw)*5.642,yaw,.027)
  const entry=[u,v-10.56],turn=[x,v-10.56]
  slab(m,city,[u,v-8.135],[u,v-13.024],y-.018,4.24)
  slab(m,city,[u+(x>u?1.962:-1.962),entry[1]],turn,y-.011,2.438)
  slab(m,city,[turn[0],turn[1]-1.212],[x,z-radius+.14],y-.007,2.438)
  roughGround(m,city,x,z)
  signal(m,city,u+10.14,y,v-4.635)
  world.attachLandmark(x,z,m,46,984,.49)
  const sight=offset([x,z],0,4.727,yaw)
  const place={aliases:'mirador faro de san telmo fortin brujula bahia prismaticos',carAccess:[-2464,1171],
    angles:[{key:'Bahia',description:'Rosa de los vientos',access:sight,face:ferry,pitch:.11},viewer].filter(Boolean)}
  districtView(city,'Barranco Caballar','Mirador de San Telmo',[x-1.11,z+2.568],[u,v],-.126,place)
}
