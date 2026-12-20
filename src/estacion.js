import { fitMesh, masonry } from './architecture.js'
import { places } from './almeria.js'
import { platform } from './anden.js'
import { vestibule } from './vestibulo.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { entrance, fitPlot } from './plots.js'

const brick=0xe6a682,cream=0xffe6bc,sand=0xdfae77,tile=0x53919a,indigo=0x234d69
const red=0x833e39,edge=0xac5543,iron=0x533938,wood=0x5f3d31,brass=0xc49848
const half=27,bay=8.265,end=20.178,front=2.732,back=6.881,tower=6.924
const beam=11.286,dial=8.086,radius=.864

// Arcos de ladrillo bicolor, carpintería y abanico sobre el dintel.
function opening(m,x,y,w,h,door=false){
  const r=w/2,k=y+h-r
  m.box(x,k-r*.5,.033,w,r,.088,wood,M.plaster)
  m.box(x,(y+k)*.5,.079,w,k-y,.061,door?wood:0x445661,door?M.iroko:M.window)
  for(const s of [-1,1]){
    m.box(x+s*(r+.09),(k+y)/2,.115,.193,k-y,.252,sand,M.plaster)
    m.box(x+s*(r+.107),k-.084,.144,.364,.194,.278,cream,M.plaster)
    if(door){
      for(const u of [.16,.72])m.box(x+s*.5*r,y+u*(k-y),.12,r*.742,.31*(k-y),.064,iron,M.plaster)
      m.box(x+s*.111,y+.998,.171,.035,.272,.072,brass,M.metal)
    }
  }
  m.box(x,(y+k)*.5,.153,.097,k-y,.087,wood,M.plaster)
  m.box(x,k,.128,w,.129,.124,wood,M.plaster)
  if(!door)m.box(x,y+.73,.134,w,.073,.095,wood,M.plaster)
  const p=(a,d,z)=>[x+d*Math.cos(a),k+d*Math.sin(a),z]
  for(let i=0;i<12;i++){
    const a=i*Math.PI/12,b=a+Math.PI/12
    m.tri([x,k,.07],p(a,r,.07),p(b,r,.07),0x445661,M.window)
    m.quad(p(a,r,.176),p(a,r+.245,.176),p(b,r+.245,.176),p(b,r,.176),i%2?edge:cream,M.plaster)
    m.quad(p(a,r+.245,.012),p(a,r+.245,.176),p(b,r+.245,.176),p(b,r+.245,.012),red,M.plaster)
    if(i>0 && !(i%3))m.tube([x,k,.099],p(a,r,.099),.031,.031,wood,M.plaster,4,false)
  }
  m.box(x,y-.05,.14,w+.74,.149,.41,cream,M.plaster)
  m.box(x,k+r+.116,.161,.228,.319,.14,cream,M.plaster)
}

function panel(m,x,y){
  m.box(x,y,.141,.71,1.411,.079,indigo,M.plaster)
  m.box(x,y,.186,.612,1.318,.038,cream,M.plaster)
  m.box(x,y,.211,.532,1.218,.023,tile,M.plaster)
  letters(m,'A',[x,y,.23],[1,0],.375,.451,cream)
  for(const s of [-1,1])m.at(pose(x,y+s*.42,.23,0,0,Math.PI/4),()=>{
    m.box(0,0,0,.183,.183,.017,indigo,M.plaster)
    m.box(0,0,.011,.106,.106,.018,cream,M.plaster)
  })
}

function pavilion(m,w,h,n,tall=false){
  for(const [y,s,d,c] of [[.188,.574,.176,sand],[.582,.122,.221,cream],[4.214,.196,.231,cream],
    [4.484,.152,.338,sand],[h-.693,.101,.26,cream],[h-.262,.363,.284,edge],[h-.027,.154,.451,cream]]){
    m.box(0,y,.048,w+.088,s,d,c,M.plaster)
  }
  const span=(w-.743)/n
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*span
    opening(m,x,.592,1.564,3.151,tall)
    opening(m,x,4.981,1.297,2.669)
    if(i)panel(m,x-.5*span,6.102)
  }
  // Balaustrada calada y remates de las pilastras.
  m.box(0,h+.64,.04,w+.18,.135,.312,edge,M.plaster)
  for(let i=0,count=Math.ceil(w/.492);i<count;i++)
    m.box((i+.5)*w/count-w/2,h+.308,.063,.193,.619,.228,red,M.plaster)
  for(const s of [-1,1]){
    const x=(w/2-.229)*s
    m.box(x,h*.5,.163,.427,h,.22,edge,M.plaster)
    for(let i=0;i<7;i++)m.box(x,.941+1.157*i,.196,.446,.223,.201,sand,M.plaster)
    m.box(x,h+.323,.063,.561,.811,.504,red,M.plaster)
    m.box(x,h+.801,.054,.629,.168,.587,cream,M.plaster)
    if(tall){
      m.post(x,h+.88,.05,.391,.166,edge,M.plaster,6,.086)
      m.ellipsoid(x,h+1.291,.05,.156,.174,.156,sand,M.plaster,8,4)
    }
  }
  if(tall){
    m.box(0,h-1.397,.062,w-.899,.578,.086,indigo,M.plaster)
    for(let j=0;j<2*n+1;j++){
      const x=(j-n)*(w-1.168)/(2*n+1)
      m.at(pose(x,h-1.397,.116,0,0,Math.PI/4),()=>m.box(0,0,0,.31,.31,.037,cream,M.plaster))
    }
  }
}

function wing(m,side){
  const w=end-bay,x=side*(end+bay)*.5,depth=back+front
  masonry(m,x,-.78,(back-front)/2,w,9.613,depth,brick,M.brick,3.91)
  const width=half-end,u=side*(half+end)*.5,d=back+tower
  masonry(m,u,-.866,(back-tower)/2,width,11.284,d,brick,M.brick,3.91)
  for(const s of [-1,1]){
    const yaw=s<0?Math.PI:0
    m.at(pose(x,0,s<0?-front:back,yaw),()=>pavilion(m,w,8.833,4))
    m.at(pose(u,0,s<0?-tower:back,yaw),()=>pavilion(m,width,10.418,2,true))
  }
  m.at(pose(side*half,0,(back-tower)*.5,-side*Math.PI/2),()=>pavilion(m,d,10.418,4))
  m.at(pose(side*end,0,-(tower+front)*.5,side*Math.PI/2),()=>pavilion(m,tower-front,10.418,1))
  m.box(x,8.837,(back-front)*.5,w-.37,.179,depth-.39,0xa76d51,M.tile)
  m.box(u,10.411,(back-tower)*.5,width-.47,.193,d-.45,0xa78569,M.tile)
}

function faceClock(m){
  m.at(pose(0,dial,.152),()=>{
    for(const [d,r,c,mat] of [[.118,1.067,iron,M.metal],[.169,.981,edge,M.metal],
      [.196,.912,brass,M.metal],[.222,radius,0xfff0d7,M.lamp]]){
      m.tube([0,0,d-.091],[0,0,d],r,r,c,mat,40)
    }
    const numbers=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
    for(let j=0;j<60;j++){
      const a=j*TAU/60,p=r=>[r*Math.sin(a),r*Math.cos(a),.233]
      m.tube(p(.846),p(j%5?.81:.765),.013,.009,iron,M.plaster,4,false)
      if(!(j%5))letters(m,numbers[j/5],p(.636),[1,0],.326,.154,0x231e21)
    }
    m.tube([0,0,.24],[0,0,.381],.084,.071,brass,M.metal,10)
  })
}

function glassHall(m,exit){
  const w=2*bay
  m.quad([-bay,-.12,.018],[bay,-.12,.018],[bay,beam,.018],[-bay,beam,.018],0xffffff,M.station)
  for(const x of [-bay,-4.413,4.413,bay]){
    m.post(x,-.33,.047,beam+.63,.122,red,M.metal,8,.097)
    for(const y of [.29,3.344,4.594,9.875,beam-.087])m.box(x,y,.071,.395,.262,.312,edge,M.metal)
  }
  for(const [y,h] of [[3.204,.119],[4.626,.092],[beam,.289]])m.box(0,y,.071,w,h,.134,red,M.metal)
  for(const s of [-1,1]){
    for(const u of [.213,4.362,8.135]){
      m.box(s*u,1.424,.084,.144,3.063,.163,iron,M.metal)
      m.box(s*(u-.036),1.23,.193,.053,.684,.058,brass,M.metal)
    }
    m.tri([0,beam,.068],[bay*s,beam,.068],[0,beam+2.214,.068],0x52636c,M.glass)
    const p=(i,t)=>[s*bay*i/9,beam+t*(1-i/9)*2.214,.169]
    for(let i=0;i<9;i++){
      m.tube(p(i,0),p(i,1),.072,.061,red,M.metal,5,false)
      m.tube(p(i,1),p(i+1,0),.067,.056,edge,M.metal,5,false)
    }
    m.tube(p(0,1),p(9,0),.15,.15,red,M.metal,6)
  }
  faceClock(m)
  m.box(0,5.092,.131,5.634,.859,.232,red,M.metal)
  m.box(0,5.092,.264,5.448,.742,.065,0xfff6de,M.plaster)
  letters(m,exit||'ALMERÍA',[0,5.092,.303],[1,0],4.483,.576,indigo)
  if(exit)return
  m.post(0,beam+2.054,.102,1.12,.086,iron,M.metal,7,.035)
  m.ellipsoid(0,beam+3.173,.102,.127,.144,.127,brass,M.metal,8,4)
}

function entranceCover(m){
  const w=16.867,d=3.092,h=3.797
  m.box(0,h,d,w,.291,.125,red,M.metal)
  for(let j=0;j<16;j++){
    const x0=w*(j/16-.5),x1=x0+w/16
    m.quad([x0,h,d],[x1,h,d],[x1,h+.436,0],[x0,h+.436,0],0x627775,M.metal)
    m.tube([x0,h,d],[x0,h+.436,0],.043,.043,iron,M.metal,5)
    m.tube([x0,h-.172,d],[x1,h-.172,d],.037,.037,sand,M.metal,5,false)
  }
  for(let j=-4;j<=4;j++){
    const u=j*w/8
    m.box(u,h-.127,d/2,.132,.136,d,red,M.metal)
    m.tube([u,h-.922,.016],[u,h-.112,d-.361],.063,.058,red,M.metal,6)
    m.tube([u,h+.13,d-.05],[u,h+(Math.abs(j)<2?.771:1.517),.086],.026,.03,iron,M.metal,5)
    if(j%2)m.box(u,h-.235,d*.491,.172,.074,1.671,0xffe2b2,M.lamp)
  }
}

export function* station(world){
  const {city}=world,site=fitPlot(city,704,612,87,16,-.371,/estaci[oó]n|ferrocarril/i)
  if(!site)return
  const [x,z,scale,a]=site,y=city.land.base(x,z)-.132
  entrance(city,8,[704,612,-.371],site)
  // El recinto reservado incluye los vuelos. Las dos torres avanzan
  // hasta la plaza y dejan la parte central libre para la marquesina.
  let s=Math.min(1,scale*84/54)
  if(!city.site(x,z,54*s,13.89*s,a,0))s=scale
  const point=(u,v)=>offset([x,z],u*s,v*s,a)
  const m=new LandmarkMesh(),origin=pose(x,y,z,a)
  for(const side of [-1,1]){
    city.solid(...point(side*(half+end)/2,(back-tower)/2),(half-end)*s,(back+tower)*s,a,11.246*s)
    m.at(origin,()=>wing(m,side))
    yield
  }
  city.solid(...point(0,(back-front)/2),2*end*s,(back+front)*s,a,11.286*s)
  m.at(origin,()=>{
    m.box(0,(beam-.617)*.5,(back-front)/2,bay*2,beam+.617,back+front,iron,M.metal)
    for(const side of [-1,1]){
      const v=side<0?-front:back,turn=side<0?Math.PI:0
      m.at(pose(0,0,v,turn),()=>{
        glassHall(m)
        if(side<0)entranceCover(m)
      })
      m.quad([side*bay,beam,-front-.15],[side*bay,beam,back+.15],
        [0,beam+2.214,back+.15],[0,beam+2.214,-front-.15],0x8c7762,M.metal)
      const [u,w]=point(0,v)
      world.clock(u,y+dial*s,w,.464*s,a+turn,radius*s)
    }
  })
  city.addCeiling(...point(0,-front-1.546),16.876*s,3.092*s,a,y+3.576*s)
  city.station={x,y,z,point,yaw:a,scale:s,front,back}
  fitMesh(m,x,y,z,s)
  world.attachLandmark(x,z,m,46,1548,.47)
  if(!city.survey && city.map.source!=='local')return
  yield
  const entry=city.entrances.get(8)||{...places[8]}
  entry.views={Reloj:{description:'Reloj de la estación',access:point(-6.204,-11.682),face:point(.327,-front),pitch:-.379}}
  if(platform(world,city.station)){
    entry.views.Anden={description:'Pasear por el andén',access:point(-21.754,10.622),face:point(5.41,9.247),pitch:-.061}
    vestibule(city,city.station,{glassHall,bay,dial,radius,beam})
  }
  city.entrances.set(8,entry)
}
