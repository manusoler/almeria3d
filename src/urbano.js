import { M, UP } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, TAU, random, offset } from './math.js'
import { masonry, arcadeTop, fitMesh } from './architecture.js'
import { letters } from './lettering.js'
import { places } from './almeria.js'

const lime=0xfff9ed,warm=0xe6cfab,stone=0xaf9680,iron=0x323132,red=0xa84434
const bellX=9.14,bellZ=8.231,dial=12.49,radius=1.254
function church(m){
  masonry(m,-.25,-1.7,-1.35,18.3,12.4,22.72,lime,M.plaster)
  const middle=-.25,h=14.55
  for(const z of [-12.71,10.02]){
    m.tri([-9.4,10.62,z],[8.9,10.62,z],[middle,h,z],lime,M.plaster)
  }
  for(const side of [-1,1]){
    const x=middle+side*9.67
    m.quad([middle,h,10.49],[x,10.548,10.49],[x,10.548,-13.1],[middle,h,-13.1],0xb77b5e,M.tile,[0,0,4.7,11])
    m.tube([middle,h,10.508],[x,10.55,10.508],.159,.158,red,M.plaster,6)
    for(let i=0;i<5;i++){
      const d=-10+i*4.2
      m.box(middle+side*9.2,4.62,d,.61,11.46,.54,warm,M.plaster)
      m.box(middle+side*9.185,6.27,d+1.9,.13,5.49,1.27,0x59748b,M.window)
    }
  }
  m.box(middle,2.2,10.12,17.1,5.6,.19,0xe8c5a1,M.plaster)
  m.box(middle,1.968,10.35,4.52,4.299,.29,0x513833,M.bark)
  for(let i=-5;i<=5;i++)m.box(middle+i*.382,2,10.51,.343,4.014,.06,0x865642,M.bark)
  for(const s of [-1,1]){
    m.box(middle+s*5.82,1.87,10.31,2.46,3.98,.31,0x593726,M.bark)
    m.post(middle+s*.18,1.15,10.615,.71,.043,0xc79958,M.metal,6)
  }
  const front=13.17
  for(let i=0;i<=4;i++){
    const u=middle+(i-2)*4.27
    m.box(u,1.323,front-.273,.572,4.32,.594,warm,M.plaster)
    m.box(u,.208,front-.273,.719,1.01,.724,stone,M.ashlar)
    m.box(u,3.25,front-.273,.75,.32,.858,lime,M.plaster)
    if(i<4)arcadeTop(m,u+2.135,3.32,front,1.88,5.5,.51,.197,lime,red)
  }
  m.box(middle,5.582,11.584,18.36,.259,3.831,lime,M.plaster)
  m.box(middle,5.777,13.246,18.701,.196,.734,red,M.plaster)
  const glass=[0x944135,0x2488ac,0xe49839,0x385f8a,0x465990,0xb35434]
  const rng=random(827)
  for(let i=-4;i<=4;i++){
    const x=middle+i*1.52,h=5.2-Math.abs(i)*.461
    m.box(x,6.74+h*.5,10.128,1.193,h+.25,.241,0xdec5a1,M.ashlar)
    for(let a=0;a<3;a++)for(let j=0;j<10;j++)
      m.box(x+(a-1)*.321,6.74+h*(j+.5)/10,10.272,.291,h*.091,.052,glass[Math.floor(rng()*6)],M.window)
  }
  m.box(middle,9.43,10.52,.194,5.35,.245,0xf5eddc,M.marble)
  m.box(middle,10.43,10.523,2.831,.188,.243,0xf5eddc,M.marble)
  letters(m,'SAN URBANO',[middle,6.208,10.238],[1,0],7,.825,iron)
  // Open belfry above a narrow staircase, with the bell hung on the yoke.
  m.at(pose(bellX,0,bellZ),()=>{
    masonry(m,0,-1.6,0,4.41,15.92,4.598,lime,M.plaster)
    for(let i=0;i<4;i++)m.box(0,2.57+i*2.39,2.33,.293,1.227,.113,0x564f4b,M.window)
    for(const x of [-1.907,1.907])for(const z of [-1.957,1.957])m.box(x,16.53,z,.625,4.789,.65,red,M.plaster)
    for(const y of [14.256,18.932,19.351])m.box(0,y,0,4.948,.268,5.118,red,M.plaster)
    for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
      arcadeTop(m,0,16.83,2.265,1.641,18.863,.43,.134,red,stone)
      m.tri([-2.579,19.46,2.58],[2.579,19.46,2.58],[0,20.44,0],red,M.tile)
    })
    m.tube([0,dial,2.26],[0,dial,2.404],radius+.129,radius+.129,iron,M.metal,40)
    m.tube([0,dial,2.402],[0,dial,2.427],radius,radius,0xfffae7,M.lamp,40)
    for(let i=0;i<12;i++){
      const p=r=>[r*Math.sin(i*TAU/12),dial+r*Math.cos(i*TAU/12),2.441]
      m.tube(p(i%3?.984:.861),p(1.156),.04,.04,iron,M.metal,5)
    }
    m.box(0,17.383,0,3.9,.312,.437,iron,M.metal)
    m.post(0,15.831,0,1.43,.689,0x675336,M.metal,14,.432)
    m.post(0,15.623,0,.328,.913,0x9a7848,M.metal,18,.663)
    m.ellipsoid(0,15.592,0,.156,.238,.149,iron,M.metal,8,6)
    m.post(0,20.36,0,2.312,.097,iron,M.metal,6)
    m.box(0,21.69,0,1.977,.163,.161,iron,M.metal)
  })
}

// Homenaje al guitarrero. La tapa es plana, con los aros y el mástil
// en relieve para que también se lea su silueta desde las calles laterales.
function guitar(m){
  m.post(0,-.251,0,.457,1.19,stone,M.ashlar,12,1.024)
  for(let i=0;i<4;i++)m.at(pose(0,.176+i*.258,0,i*.364),()=>{
    m.post(0,0,0,.283,.991-i*.057,0xa78365,M.stone,7,.952-i*.064)
  })
  m.box(0,.651,.923,1.344,.369,.115,iron,M.metal)
  letters(m,'ANTONIO DE TORRES',[0,.657,.99],[1,0],1.27,.172,0xffe6a8)
  m.at(pose(.113,1.183,0,0,0,.168),()=>{
    const profile=[[0,.106],[.06,.361],[.18,.54],[.37,.64],[.55,.658],[.77,.6],
      [1.01,.453],[1.17,.394],[1.32,.427],[1.52,.514],[1.71,.507],[1.88,.381],[1.974,.137]]
    for(let i=1;i<profile.length;i++){
      const [a,u]=profile[i-1],[b,v]=profile[i]
      for(const s of [-1,1]){
        m.quad([-u,a,.156*s],[u,a,.156*s],[v,b,.156*s],[-v,b,.156*s],lime,M.marble)
        m.quad([s*u,a,-.156],[s*u,a,.156],[s*v,b,.156],[s*v,b,-.156],warm,M.marble)
      }
    }
    m.box(0,2.469,0,.246,1.657,.359,warm,M.marble)
    m.box(0,3.449,0,.322,.52,.248,lime,M.marble)
    m.box(0,.551,.18,.572,.119,.124,stone,M.marble)
    for(const [r,v,c] of [[.263,.167,stone],[.238,.177,warm],[.189,.181,iron]])
      m.tube([0,1.282,.148],[0,1.282,v],r,r,c,M.marble,24)
    for(let i=-1;i<=1;i++)m.tube([-.221,3.44+.143*i,0],[.221,3.44+.143*i,0],.035,.035,stone,M.metal,8)
    for(let i=0;i<6;i++)m.box((i-2.5)*.032,1.906,.212,.009,2.662,.014,0x927752,M.metal)
    for(let i=0;i<11;i++)m.box(0,3.15-.126*i,.186,.234,.018,.023,stone,M.marble)
  })
}

function plaza(world){
  const {city}=world,land=city.land,m=new LandmarkMesh()
  const x=4978.86,z=-73.9
  if(city.site(x,z,2.62,2.62,0,0) && !city.objectAt(x,z,1.375)){
    m.at(pose(x,land.base(x,z)-.103,z,-.276),()=>guitar(m))
    city.prop('wall',x,z,0,1.092,4.88)
  }
  // Una cenefa de rombos, adaptada a la pendiente de las losas.
  const tile=(u,v)=>[u,land.base(u,v)-.069,v]
  for(let i=0;i<32;i++){
    const a=TAU*i/32,b=TAU*(i+1)/32
    const p=(r,t)=>tile(x+r*Math.cos(t),z+r*Math.sin(t))
    for(const r of [1.73,2.38])m.quad(p(r,a),p(r+.085,a),p(r+.085,b),p(r,b),red,M.marble,undefined,UP)
    m.quad(p(2.07,a),p(2.31,(a+b)*.5),p(2.07,b),p(1.883,(a+b)*.5),i%2?stone:red,M.marble,undefined,UP)
  }
  for(const [u,v] of [[4971.6,-63.9],[4975.81,-77.56],[4994.85,-75.92],[4993.43,-65.91]]){
    if(city.collision(u,v,.78)||city.net.surface(u,v,.965))continue
    const y=land.base(u,v)
    m.post(u,y-.189,v,.136,.912,stone,M.marble,14)
    m.post(u,y-.083,v,.039,.793,0x976f48,M.dirt,14)
    city.prop('palm',u,v,0,.223,11.68+Math.sin(v)*1.54)
  }
  for(const [u,v,a] of [[4972.65,-67.31,1.973],[4974.1,-70.44,1.973],[4993.71,-69.84,-1.53],
    [4993.79,-73.14,-1.53],[4981.65,-77.28,3.2]]){
    if(!city.collision(u,v,1.26) && city.site(u,v,2.09,.689,a,0))city.prop('bench',u,v,a,.542,.951)
  }
  for(const [u,v] of [[4972.7,-61.1],[4976.2,-74.7],[4993.74,-71.49],[4992.9,-63.41]])
    if(!city.collision(u,v,.514) && !city.net.surface(u,v,.652))city.prop('lamp',u,v,0,.099,4.613)
  city.entrances.set(22,{...places[22],p:[4985.4,-74.1],access:[4983.49,-62.14],
    face:[4989.1,-86.41],pitch:-.211,carAccess:[4986,-52],roadside:[4989,-88,-.108]})
  world.attachLandmark(x,z,m,34,441,.29)
}
function basin(m){
  m.post(0,-.331,0,.646,3.29,warm,M.ashlar,32)
  m.post(0,.302,0,.14,3.431,lime,M.marble,32)
  m.post(0,.436,0,.062,3.106,0x47a7b3,M.water,32)
  m.post(0,.48,0,1.1,.318,stone,M.marble,12,.162)
  m.post(0,1.389,0,.313,.295,lime,M.marble,18,1.271)
  m.post(0,1.698,0,.063,1.276,lime,M.marble,18)
  m.post(0,1.77,0,.93,.091,0xd4f3f1,M.jet,8,.021)
  for(let i=0;i<8;i++){
    const p=t=>[Math.cos(i*TAU/8)*(1.18+1.42*t),1.741+.68*t-1.91*t*t,Math.sin(i*TAU/8)*(1.18+1.42*t)]
    for(let k=0;k<8;k++)m.tube(p(k/8),p((k+1)/8),.035,.035,0xcceef4,M.jet,5,false)
  }
}
export function urbano(world){
  const {city}=world,real=city.survey
  if(!real && city.map.source!=='local')return
  // En la cartografía incluida la fachada da al tramo peatonal de la
  // plaza Antonio Torres. Se conserva el paso bajo los cuatro arcos.
  const [x,z,a,s]=real?[4988.77,-96.27,.027,.864]:[4982,-99,0,1]
  const p=(u,v)=>offset([x,z],u*s,v*s,a),y=city.land.base(x,z)
  const nave=p(-.25,-1.35),tower=p(bellX,bellZ)
  if(real && (!city.site(...nave,18.3*s,22.72*s,a,0) || !city.site(...tower,4.41*s,4.598*s,a,0)))return
  const m=new LandmarkMesh()
  m.at(pose(x,y,z,a),()=>church(m))
  fitMesh(m,x,y,z,s)
  city.solid(...nave,18.3*s,22.72*s,a,14.55*s)
  city.solid(...tower,4.41*s,4.598*s,a,20.44*s)
  world.clock(tower[0],y+dial*s,tower[1],2.518*s,a,radius*s)
  for(let i=-2;i<=2;i++)city.prop('wall',...p(-.25+i*4.27,12.91),0,.312*s,3.361*s)
  if(real){
    world.attachLandmark(x,z,m,24,1120,.62)
    return plaza(world)
  }
  const f=z+30
  m.at(pose(x,city.land.base(x,f),f),()=>basin(m))
  city.prop('wall',x,f,0,3.321,.5)
  for(const s of [-1,1]){
    for(const d of [-8,7]){
      city.prop('palm',x+s*7.26,f+d,0,.279,d>0?12.931:14.762)
      city.prop('bench',x+s*13.19,f+d,s*Math.PI/2,.529,.87)
      city.prop('lamp',x+s*15.3,f+d,0,.1,5.69)
    }
  }
  world.attachLandmark(x,z+7,m,47,976,.76)
}
