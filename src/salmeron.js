import { M } from './mesh.js'
import { places } from './almeria.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { TAU, pose, offset, random, nearest, heading, distance } from './math.js'
import { fitMesh } from './architecture.js'

const white=0xf5eddc, gold=0xc6a270, edge=0xceb797, froth=0xd9f3f1
const marble=M.marble
function spout(m,y,z,length,thickness) {
  const pos=t=>[0,y+1.39*t-(y+.72)*t*t,z+t*length]
  for(let i=0;i<15;i++)m.tube(pos(i/15),pos((i+1)/15),thickness,thickness*.95,froth,M.jet,6,false)
  m.ellipsoid(0,.708,z+length,.26,.061,.4,froth,M.jet,8,4)
}
function carving(m,y,z,s,stream){
  const pt=(x,h,v)=>[s*x,y+s*h,z+s*v]
  const oval=(x,h,v,a,b,c,color=white)=>m.ellipsoid(...pt(x,h,v),a*s,b*s,c*s,color,marble,12,8)
  const tube=(p,q,r,t,c)=>m.tube(pt(...p),pt(...q),r*s,t*s,c,marble,10)
  // Two swept marble flukes, scalloped fins and prominent eyes on the water spout.
  oval(0,.35,-.495,.454,.538,.87)
  oval(0,.28,.05,.472,.391,.538)
  oval(0,-.303,-.164,.42,.202,.64)
  for(const a of [-1,1]){
    oval(.335*a,.06,-.082,.16,.21,.6)
    oval(.359*a,.409,.184,.128,.145,.164,edge)
    oval(.371*a,.412,.218,.122,.119,.149)
    oval(.397*a,.417,.337,.059,.059,.05,0x806950)
    tube([.28*a,.3,-.48],[.732*a,.075,-.95],.28,.071,white)
    for(let i=0;i<4;i++)tube([.452*a,.35-i*.036,-.372],[.644*a,.285-i*.062,-.816],.052,.01,edge)
    tube([0,1.37,-1.233],[a*.523,1.88,-1.08],.235,.048,white)
    tube([0,1.42,-1.231],[a*.325,1.87,-1.36],.172,.092,white)
  }
  tube([0,.398,-.733],[0,.91,-1.177],.434,.324,white)
  tube([0,.91,-1.177],[0,1.467,-1.23],.352,.166,white)
  oval(0,0,.427,.349,.25,.079,0x695a4d)
  const lip=i=>[.354*Math.cos(i*TAU/20),.249*Math.sin(i*TAU/20),.473]
  for(let i=0;i<20;i++)tube(lip(i),lip(i+1),.064,.065,white)
  spout(m,y,z+s*.47,stream,s*.055)
}
function sculpture(m){
  m.post(0,-.64,0,1.071,10.64,edge,M.ashlar,72)
  m.post(0,.426,0,.221,10.97,white,marble,72)
  m.post(0,.64,0,.079,10.53,0x48a1a5,M.water,72)
  m.post(0,.709,0,.168,4.05,edge,marble,48,3.98)
  m.post(0,.871,0,.115,3.576,white,marble,48,3.53)
  for(const [h,r,r2,d,c] of [[.98,3.45,3.1,.21,edge],[1.18,3.05,2.77,.25,white],[1.428,2.77,2.63,1.07,0xddcbb0],
    [2.478,2.71,2.94,.214,edge],[2.67,3.05,3.03,.187,white],[6.71,2.62,2.82,.38,edge],[7.08,2.81,3.03,.15,white],
    [7.21,3.054,3.09,.164,white],[7.359,2.84,2.71,.19,edge]]){
    m.at(pose(0,0,0,Math.PI*.5),()=>m.post(0,h,0,d,r,c,marble,3,r2))
  }
  for(let i=0;i<3;i++)m.at(pose(0,0,0,i*TAU/3),()=>{
    for(const [level,h,r,s,c] of [[2.74,.244,.626,.626,edge],[2.965,.21,.603,.406,white],[3.16,3.07,.403,.35,white],
      [6.22,.136,.383,.438,edge],[6.35,.217,.437,.461,white],[6.53,.174,.47,.588,white],[6.68,.112,.594,.6,edge]])
      m.post(0,level,1.618,h,r,c,marble,16,s)
    carving(m,1.762,3.127,1.055,5.492)
    carving(m,7.927,1.711,.787,5.893)
    m.post(0,7.53,1.573,.234,.604,white,marble,12,.64)
    for(let j=0;j<4;j++)m.at(pose(0,0,0,(j+.5)*TAU/12),()=>{
      m.post(0,.71,9.852,.221,.102,gold,M.metal,6)
      const point=t=>[0,.881+7.82*t*(1-t),9.852-5.111*t]
      for(let k=0;k<11;k++)m.tube(point(k/11),point((k+1)/11),.034,.028,froth,M.jet,5,false)
    })
  })
  m.post(0,7.4,0,1.114,.473,edge,marble,14,.32)
  m.ellipsoid(0,8.666,0,.474,.447,.474,white,marble,16,8)
}
function rotonda(m){
  // El borde ajardinado queda dentro de la isleta, por detrás del bordillo.
  m.post(0,-.469,0,.634,8.483,0xd4b68f,M.ashlar,56)
  m.post(0,.162,0,.061,8.532,white,marble,56)
  m.post(0,.221,0,.036,8.291,0x699554,M.grass,56)
  for(let i=0;i<48;i++){
    const a=TAU*i/48
    const x=Math.cos(a)*7.685,z=Math.sin(a)*7.685
    m.ellipsoid(x,.389,z,.625,.311,.613,i%3?0x4d7136:0x709646,M.grass,6,3)
    if(i%3!==0)m.ellipsoid(x,.655,z,.236,.122,.266,i%4?0xdb5067:0xffe6a5,M.plain,6,3)
  }
}

function fountain(world){
  const city=world.city,x=-270,z=476
  if(city.survey){
    // El vaso de los Peces está cartografiado como agua. Comprobar la
    // isleta circular en su centro, sin buscar una parcela seca cuadrada.
    const u=-270.77,v=473.65,y=city.land.base(u,v),r=8.532
    const road=city.net.nearest(u,v,{drive:true,radius:23})
    if(road && road.d-road.e.road.width/2>r+.46 && !city.buildingAt(u,v,r)){
      const m=new LandmarkMesh(),s=.516
      m.at(pose(u,y+.093,v,Math.PI-.316),()=>sculpture(m))
      fitMesh(m,u,y+.093,v,s)
      m.at(pose(u,y,v),()=>rotonda(m))
      city.prop('wall',u,v,0,10.96*s,.513)
      city.prop('wall',u,v,0,3.78*s,9.842*s)
      world.attachLandmark(u,v,m,12,465,.83)
      city.entrances.set(32,{...places[32],p:[u,v],access:[-250.77,476.5],face:[u,v+2.06],pitch:-.025})
      return
    }
  }
  for(const s of [1,.857,.69,.54]){
    const site=city.site(x,z,21.6*s,21.6*s,0,city.map.source==='local'?0:5)
    if(!site && city.map.source!=='local')continue
    const [u,v]=site||[x,z],y=city.land.base(u,v)
    const m=new LandmarkMesh()
    m.at(pose(u,y,v,Math.PI-.316),()=>sculpture(m))
    fitMesh(m,u,y,v,s)
    city.prop('wall',u,v,0,10.83*s,.595)
    city.prop('wall',u,v,0,3.78*s,8.92*s)
    world.attachLandmark(u,v,m,14,597,.95)
    break
  }
}
function pergola(m){
  const roof=0x65402a,brick=0xd79c7c
  for(const s of [-1,1]){
    for(let i=-1;i<=1;i++){
      const u=4.2*i,v=1.27*s
      m.box(u,1.24,v,.477,3.258,.477,brick,M.brick)
      for(const h of [.31,.45,2.662,2.841])m.box(u,h,v,.568,.11,.568,edge,marble)
      m.box(u,2.927,v,.753,.15,.753,white,marble)
    }
    m.box(0,3.111,s*1.27,10.12,.243,.218,roof,M.bark)
  }
  for(let i=-10;i<=10;i++)m.box(i*.471,3.274,0,.159,.219,3.82,roof,M.bark)
  m.box(0,.211,1.02,8.31,.397,.76,edge,marble)
  m.box(0,.458,1.02,8.39,.105,.8,white,marble)
  m.box(0,.753,1.237,8.31,.511,.197,edge,marble)
}
function gardens(world){
  const {city}=world, m=new LandmarkMesh(),rng=random(259)
  const line=city.map.roads.find(r=>r.name==='Paseo del Parque Viejo')
  if(!line)return
  for(let i=1;i<line.points.length;i++){
    const a=line.points[i-1],b=line.points[i],yaw=heading(a,b),length=distance(a,b)
    for(const s of [-1,1]) {
      for(let d=5;d<length-3;d+=10.2){
        const [u,v]=offset(a,s*3.48,-d,yaw)
        if(city.net.surface(u,v,.551)||city.objectAt(u,v,1.1)||city.buildingAt(u,v,1))continue
        const large=rng()<.45
        city.prop(large?'tree':'palm',u,v,0,large?.411:.26,(large?9.8:10.91)+rng()*2.68)
        const [x,z]=offset(a,s*3.49,-d-4.1,yaw)
        if(!city.net.surface(x,z,.85)&&!city.objectAt(x,z,1.28)){
          if(rng()<.38)city.prop('lamp',x,z,yaw,.108,4.79)
          else city.prop('bench',x,z,yaw-s*TAU*.25,.44,.86)
        }
      }
      for(let d=11;d<length-6;d+=23.3){
        const [u,v]=offset(a,s*6.79,-d,yaw)
        const theta=yaw+s*TAU*.25
        if(!city.site(u,v,9.21,3.41,theta,0))continue
        const left=offset([u,v],-4.6,0,theta),right=offset([u,v],4.6,0,theta)
        const nearby=city.features.near(u,v,4.6+1.6)
        if([...nearby].some(o=>o.type!=='wall' && nearest(o.x,o.z,left,right).d<1.6))continue
        m.at(pose(u,city.land.base(u,v),v,theta),()=>pergola(m))
        city.solid(...offset([u,v],0,1.03,theta),8.43,.8,theta,.96)
        for(const x of [-4.18,0,4.18])city.prop('wall',...offset([u,v],x,-1.28,theta),0,.286,3.18)
      }
    }
  }
  if(m.n)world.attachLandmark(-544,356,m,356,719,.5)
}
export function salmeron(world){
  fountain(world)
  if(world.city.map.source==='local')gardens(world)
}
