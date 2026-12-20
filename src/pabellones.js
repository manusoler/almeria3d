import { gardensOfDiezmo } from './diezmo.js'
import { floridoSite, floridoAccess, floridoWing, floridoCourts, floridoPool, frontonShell } from './florido.js'
import { hallSite, moisesShell, outsideMoises } from './moises.js'
import { M, UP } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { pose, offset } from './math.js'
import { fitMesh } from './architecture.js'
import { fitPlot, entrance } from './plots.js'
import { roofStructure, sportsFloor } from './courts.js'
import { florido } from './east-plan.js'
import { plant, ovalBed, path } from './landscape.js'
import { fountain } from './rambla.js'
import { playTower, swingSet } from './nueva.js'
import { sheet, precinct } from './precinct.js'

const white=0xf5f2e9,ivory=0xfffbef,glass=0x284958,marine=0x144269,iron=0x515e64,silver=0xccd0d2
const concrete=0xc2bdb2,red=0xae2c34,green=0x347457,bronze=0xb47448,blue=0x297ea3
const W=29.95,D=24.95

function doors(m,moises){
  m.box(0,4.118,D-.112,7.77,.564,.67,iron,M.metal)
  for(const s of [-1,1]){
    m.box(s*3.48,1.936,D-.058,.179,4.1,.42,silver,M.metal)
    for(let i=0;i<3;i++){
      const x=s*(4.741+i*2.365)
      m.box(x,1.811,D+.109,2.184,3.892,.148,glass,M.glass)
      m.box(x,1.016,D+.192,2.184,.054,.06,ivory,M.metal)
      m.box(x+.922*s,1.329,D+.23,.034,1.004,.068,white,M.chrome)
      m.box(x,3.163,D+.202,2.191,.137,.056,moises?marine:red)
    }
    m.box(s*3.218,1.86,D-.934,.113,3.678,1.796,glass,M.glass)
    m.box(s*3.218,1.47,D-1.833,.104,1.061,.122,silver,M.metal)
  }
  m.box(0,4.49,D-1.137,6.703,.277,3.349,concrete,M.metal)
  m.box(0,4.292,D-1.277,2.193,.114,.331,ivory,M.light)
}

function floridoFront(m,principal){
  const u=D+.249
  m.box(0,10.38,D-.041,60.09,3.36,.63,0x566774,M.metal)
  for(let i=-13;i<=13;i++) {
    const x=i*2.204
    m.box(x,9.033,u,2.189,6.56,.36,i%2?silver:0xc2cacc,M.metal)
    m.box(x+1.069,8.514,u+.171,.071,7.94,.127,iron,M.metal)
    for(let j=0;j<3;j++)sheet(m,x,7.212+j*1.771,u+.192,2.151,.044,iron)
  }
  for(const s of [-1,1]){
    const x=s*19.578
    m.box(x,2.09,D-.171,19.821,5.882,.635,iron,M.metal)
    m.box(x,4.551,D+.416,20.05,2.194,.461,red,M.metal)
    m.box(s*28.814,2.56,D+.316,2.066,6.18,.66,red,M.metal)
    for(let j=0;j<6;j++){
      const u=s*(11.933+j*2.589)
      m.box(u,1.831,D+.375,2.481,3.259,.32,glass,M.glass)
      m.box(u,1.537,D+.591,2.526,.116,.166,silver,M.metal)
    }
    for(let j=0;j<3;j++)m.box(s*(10.175+j*.215),2.612,D+.694,.173,6.718,1.237,bronze,M.plaster)
  }
  m.box(0,5.197,D+.909,19.873,2.944,1.911,0x885735,M.plaster)
  for(let i=-42;i<=42;i++)m.box(i*.232,5.199,D+1.939,.184,2.881,.122,0xb2774b,M.plaster)
  m.box(0,3.838,D+1.664,20.197,.142,3.874,white,M.plaster)
  if(principal){
    letters(m,'COMPLEJO DEPORTIVO MUNICIPAL',[0,5.906,D+2.023],[1,0],18.444,1.017)
    letters(m,'RAFAEL FLORIDO',[0,4.653,D+2.023],[1,0],14.299,1.474)
    letters(m,'PABELLÓN MUNICIPAL',[0,9.692,D+.578],[1,0],31.41,2.16,marine)
  }else letters(m,'RAFAEL FLORIDO',[0,5.188,D+2.023],[1,0],18.744,1.869)
  for(const s of [-1,1]){
    const x=s*24.189
    for(let i=0;i<5;i++)m.box(x,4.681-i*.112,D+.73,8.083,.062,.1,silver,M.metal)
  }
}

function moisesFront(m,principal){
  const face=D+.312
  m.box(0,11.103,D-.065,59.94,9.54,.58,white,M.plaster)
  const bow=x=>face+.264+Math.max(0,1.58*(1-(x/30)**2))
  const n=36
  for(let i=0;i<n;i++){
    const u=W*(2*i/n-1),v=u+2*W/n,a=bow(u),b=bow(v)
    // The white podium bows towards the avenue below the set-back hall.
    m.quad([u,4.173,a],[v,4.173,b],[v,7.27,b],[u,7.27,a],white,M.plaster)
    m.quad([u,7.27,a],[v,7.27,b],[v,7.27,D-.18],[u,7.27,D-.18],ivory,M.plaster,undefined,UP)
    m.quad([u,4.173,a],[u,4.173,D-.456],[v,4.173,D-.456],[v,4.173,b],concrete,M.plaster)
    for(const h of [4.215,7.24])m.tube([u,h,a],[v,h,b],.043,.043,silver,M.metal,4,false)
    if(i>0)sheet(m,u,4.21,a+.012,.018,2.974,0xcacbc6)
  }
  for(let j=-5;j<=5;j++){
    const x=j*5.277
    if(Math.abs(j)>1)m.box(x,9.587,D+.227,5.071,2.267,.216,glass,M.glass)
    m.box(x+2.583,11.446,D+.249,.033,8.61,.086,0xd3d3cc,M.metal)
  }
  for(const s of [-1,1]){
    m.box(s*20.146,1.648,D-.254,19.775,5.084,.734,white,M.plaster)
    m.box(s*21.162,2.311,D+.194,13.651,1.664,.202,glass,M.glass)
    for(let i=0;i<8;i++)m.box(s*(14.392+i*1.939),2.291,D+.32,.114,1.701,.13,white,M.metal)
    for(let i=0;i<5;i++)m.box(s*21.113,3.144-i*.205,D+.391,13.75,.066,.563,white,M.metal)
  }
  // Place letters individually on the curve rather than floating a flat sign.
  const text=principal?'DIPUTACIÓN DE ALMERÍA  ·  PABELLÓN MOISÉS RUIZ':'PABELLÓN MOISÉS RUIZ'
  const step=.827
  for(let i=0;i<text.length;i++) {
    const x=(i-(text.length-1)*.5)*step
    letters(m,text[i],[x,5.763,bow(x)+.053],[1,-.003511*x],.936,1.324,marine)
  }
  m.box(0,4.126,D+1.626,19.421,.152,4.843,white,M.plaster)
  for(const s of [-1,1])m.box(s*8.367,4.001,D+3.335,1.876,.107,.319,ivory,M.lamp)
}

function shell(m,moises,eave,rise) {
  for(const s of [-1,1]){
    m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
      m.box(0,(eave+4.18)*.5,D-.437,W*2,eave-4.18,.542,white,M.plaster)
      for(const d of [-1,1])m.box(d*16.713,1.491,D-.368,26.336,5.48,.575,0xded8ce,M.plaster)
      doors(m,moises)
      if(moises)moisesFront(m,s===1)
      else floridoFront(m,s===1)
    })
    m.box(s*(W-.19),.5*(eave-.924),0,.579,eave+.934,2*D,white,M.plaster)
    m.box(s*(W+.086),1.221,0,.62,4.718,2*D,moises?white:concrete,M.plaster)
    for(let i=0;i<12;i++){
      const v=(i-5.5)*4.128
      const x=s*(W+.282)
      m.box(x,eave-3.972,v,.229,3.126,3.998,glass,M.glass)
      m.box(x,2.053,v,.274,1.307,3.812,glass,M.glass)
      m.box(x+s*.128,(eave+2.55)*.5,v-2.026,.212,eave-2.54,.097,moises?white:iron,M.metal)
    }
    for(let k=0;k<8;k++)m.box(s*(W+.461),eave-2.507-k*.29,0,.517,.085,2*D+.415,silver,M.metal)
    m.box(s*(W+.417),eave-.68,0,.372,1.501,2*D+.859,moises?white:red,M.plaster)
  }
  const corner=(s,i,h=0)=>[s*(W+.47),eave+rise*(1-(i/16)**2)+h,(D+.497)*i/16]
  for(let i=-16;i<16;i++){
    const a=corner(-1,i),b=corner(1,i),c=corner(1,i+1),d=corner(-1,i+1)
    m.quad(a,b,c,d,i%5===0?0xd4e4ea:0xd9d8d1,i%5===0?M.light:M.plaster)
    m.quad(corner(-1,i,.15),corner(-1,i+1,.15),corner(1,i+1,.15),corner(1,i,.15),white,M.metal)
    for(const s of [-1,1]){
      const p=corner(s,i,.115),q=corner(s,i+1,.115)
      m.quad(p,q,[q[0],eave-.22,q[2]],[p[0],eave-.22,p[2]],moises?white:silver,M.metal)
    }
  }
}

export function sportsHall(world,origin,id,moises=false){
  const city=world.city,title=moises?'Pabellón Moisés Ruiz':'Complejo Deportivo Rafael Florido'
  const accurate=!!(moises && city.survey)
  const complete=city.survey && !moises
  const site=complete?floridoSite:accurate?hallSite:fitPlot(city,origin[0],origin[1],W*2,D*2,origin[2],moises?/mois.s|ruiz/i:/rafael|florido/i)
  if(!site)return
  entrance(city,id,origin,site)
  if(complete)floridoAccess(city)
  const [x,z,s,a]=site, y=complete?city.land.platform(1539.15,-36.31,41.41,66,.0383,7):city.land.platform(x,z,(W+1)*s,(D+2.76)*s,a,10)
  const wall=(u,v,w,d,h)=>city.solid(...offset([x,z],u*s,v*s,a),w*s,d*s,a,h*s)
  const eave=moises?15.62:12.412,rise=moises?.224:2.836
  const body=new LandmarkMesh(), court=new LandmarkMesh()
  city.courts.push({id:moises?51:44,kind:moises?'volley':'basket',x,z,yaw:a,s,w:25.5,d:16})
  city.halls.push({name:title,x,y,z,w:W*s,d:D*s,h:(rise+eave)*s,cos:Math.cos(a),sin:Math.sin(a),floor:.025,arena:true})
  const matrix=pose(x,y,z,a)
  body.at(matrix,()=>{
    if(accurate)moisesShell(body,doors)
    else shell(body,moises,eave,rise)
    if(complete)floridoWing(body,wall)
  })
  if(complete)floridoPool(world,y,wall)
  court.at(matrix,()=>{
    roofStructure(court,W,D,eave,rise)
    sportsFloor(court,wall,false,moises)
    for(const d of [-1,1]){
      wall(d*(W-.251),0,1.14,D*2,eave)
      for(const j of [-1,1])wall(d*16.523,j*(D-.44),26.837,1.264,eave)
      court.at(pose(0,0,d*(D-.874),d>0?Math.PI:0),()=>{
        court.box(0,6.638,0,W*2-.966,2.309,.119,moises?marine:red,M.plaster)
        letters(court,moises?'DIPUTACIÓN DE ALMERÍA':'RAFAEL FLORIDO',[0,6.63,.085],[1,0],33,1.755)
        for(let i=-5;i<=5;i++){
          court.box(i*4.82,9.413,.103,4.47,2.462,.308,0x467082,M.glass)
          court.box(i*4.82,8.209,.308,4.63,.087,.319,ivory,M.light)
        }
      })
    }
  })
  fitMesh(body,x,y,z,s)
  fitMesh(court,x,y,z,s)
  if(accurate)outsideMoises(world,y)
  if(moises && city.map.source==='local'){
    for(const side of [-1,1]) {
      for(const u of [12.13,18.33,26.137])plant(city,...offset([x,z],u*side,28.316,a),'palm',10.162+Math.abs(u-.67)%4)
      for(const u of [19.42,28.3])plant(city,...offset([x,z],u*side,45.199,a),'tree',6.847)
      plant(city,...offset([x,z],side*10.936,41.422,a),'bench',1.8,a)
    }
  }
  world.attachLandmark(x,z,body,complete?57:46,874,.37)
  world.attachLandmark(x,z,court,44,55,0,false)
}

function fronton(site) {
  const {m,block}=site
  m.floor(0,-.013,0,38.85,13.933,0x337b72)
  m.floor(0,.01,0,36,10.36,0x418c6b)
  block(0,-5.411,36.73,.396,10.2)
  block(-18.343,0,.427,11.02,10.94)
  m.box(-18.343,5,0,.43,11.589,11.173,green,M.plaster)
  m.box(0,4.87,-5.433,36.697,10.885,.436,0x24604d,M.plaster)
  for(const z of [-5.167,5.167])m.floor(0,.02,z,36,.094,ivory,M.stripe)
  for(const u of [-18,-14,2,10,18])m.floor(u,.018,0,.085,10.33,ivory,M.stripe)
  for(let i=0;i<10;i++){
    const u=i*4-18
    m.box(u,5.143,-5.192,.076,10.272,.06,white,M.plaster)
    letters(m,String(i),[u+.711,1.379,-5.169],[1,0],1.081,1.062)
    m.box(u,4.881,-5.847,.31,11.087,.673,0xb6bfb8,M.plaster)
  }
  for(const y of [1.046,9.754])m.box(-18.115,y,0,.063,.151,10.84,0xebd765,M.plaster)
  m.box(0,10.165,-5.032,36.657,.849,.502,0xecdfbd,M.plaster)
  letters(m,'FRONTÓN ANDARAX',[0,10.209,-4.756],[1,0],15.43,.878,marine)
  for(let i=0;i<4;i++){
    m.box(.294,.12+i*.376,7.88+i*.811,30.791,.439,.885,concrete,M.plaster)
    m.box(.29,.352+i*.376,7.942+i*.811,30.471,.079,.493,silver,M.metal)
  }
  block(.294,9.374,30.71,3.407,1.7)
}

function pool(site) {
  const {m,block,tree}=site
  block(0,0,52.669,35.63,10.34)
  m.box(0,.666,0,52.669,2.139,35.63,iron,M.metal)
  m.box(0,7.328,0,52.669,5.946,35.63,silver,M.metal)
  // 25 m training pool glimpsed through the glazing from the access lane.
  m.floor(0,1.754,0,25,14.206,0x61b8cc,M.water)
  for(let i=-3;i<=3;i++)m.tube([-12.55,1.803,i*2.056],[12.55,1.803,i*2.056],.064,.064,ivory,M.plaster,4)
  for(const s of [-1,1]){
    m.at(pose(0,0,s*17.82,s>0?0:Math.PI),()=>{
      for(let j=0;j<20;j++){
        const u=(j-9.5)*2.627
        m.box(u,7.346,.133,2.584,5.801,.186,j%3?0xb7bdbe:0xc2c7c9,M.metal)
        m.box(u+1.289,3.134,0,.147,3.021,.319,iron,M.metal)
        m.box(u,3.536,.039,2.63,.085,.081,silver,M.metal)
      }
      m.box(2.948,7.594,.43,32.24,2.047,.475,red,M.plaster)
      letters(m,'PISCINA CUBIERTA',[2.948,7.594,.701],[1,0],26.15,1.726)
      m.box(0,4.47,.769,52.796,.259,1.899,ivory,M.plaster)
    })
    m.box(s*26.36,2.971,0,.344,3.241,35.849,glass,M.glass)
  }
  for(let i=-3;i<=3;i++)tree(i*7.274,-21.263,i%2?'palm':'tree',8.63)
}

function gardens(world,m){
  const {city}=world
  // Fountains in the two gardens flanking Gustavo Villapalos.
  for(const [x,z,r,n] of [[1513,-310,3.8,12],[1512,-291,3.4,10],[1552,-142,4.369,14]])fountain(city,m,x,z,r,n)
  for(const z of [-121,-208,-255,-346]){
    path(city,m,[1501,z],[1594,z+2],3.09)
    for(let i=0;i<11;i++){
      const x=1504+i*8.46
      plant(city,x,z+5.25,i%4?'tree':'palm',6.26+i%5)
      if(i%2!==0)plant(city,x,z-3.49,'bench',1.8,Math.PI)
    }
  }
  for(const x of [1504,1523,1558,1593]){
    path(city,m,[x,-348],[x,-251],3.128)
    path(city,m,[x,-226],[x,-116],2.96)
    for(let i=0;i<9;i++){
      const z=-338+i*9.39
      plant(city,x+3.26,z,i%3?'tree':'lamp',6.85+i%3)
      plant(city,x-4.9,z+126.894,i%3?'tree':'palm',7.4+i*.369)
    }
  }
  for(let i=0;i<4;i++){
    const z=-271-i*18.844
    path(city,m,[1521,z],[1595,z],3.64)
    ovalBed(city,m,1541,z+9.053,9.873,4.701,-.031,i%2)
    ovalBed(city,m,1576,z+9.053,11.331,4.468,.007,i%2)
    for(const x of [1532,1551,1572,1585])plant(city,x,z-3.11,i%2?'bench':'palm',i%2?1.8:10.333)
  }
  for(const [x,z] of [[1521,-135],[1576,-122],[1545,-145],[1549,-202],[1599,-188],[1530,-207],[1499,-140]])plant(city,x,z,'bench',1.8,.089)
  swingSet(world,m,1532,-183,.113)
  playTower(city,m,1576,-184,.315)
  for(const [x,z,w,d] of [[1517,-173,7.222,4.12],[1576,-146,6.52,4.11],[1532,-143,6.441,3.498],[1561,-190,3.601,8.392],[1540,-215,9.935,4.311],[1577,-214,6.32,5.81]])ovalBed(city,m,x,z,w,d,-.044,1)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const x=1505+i*7.67
      plant(city,x,-42+s*16.88,'palm',10.388+1.16*(i%3))
      plant(city,x,-42+s*10.713,i%2?'lamp':'bench',i%2?6.31:1.75,Math.PI*(s>0))
    }
    ovalBed(city,m,1524,-41+s*22.38,11.133,3.816,.033)
  }
  for(let i=0;i<12;i++){
    const x=1515+i*10.615
    plant(city,x,23+i*.51,i%4?'palm':'tree',9.4)
    if(i%3===0)plant(city,x,20+i*.51,'lamp',6.5)
  }
}

export function rafael(world){
  sportsHall(world,florido,44)
  const {city}=world
  if(city.survey){
    floridoCourts(world)
    frontonShell(world,fronton)
    gardensOfDiezmo(world)
  }
  if(city.map.source!=='local')return
  precinct(world,[1625,-7,.088],[40,24],[0,0,36,12],/andarax/i,57,fronton)
  precinct(world,[1621,-52,Math.PI*.493],[54,37],[0,0,52.67,35.63],/piscina/i,null,pool)
  const m=new LandmarkMesh()
  gardens(world,m)
  world.attachLandmark(1551,-151,m,254,623,.451)
}
