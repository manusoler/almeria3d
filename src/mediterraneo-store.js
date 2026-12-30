import { promenade } from './paseantes.js'
import { bikeRack } from './bicycle.js'
import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, offset, random } from './math.js'
import { letters } from './lettering.js'
import { places } from './almeria.js'
import { registerRoom } from './rooms.js'
import { hypermarket } from './hypermarket.js'
import { dock } from './aparcabicis.js'

// Almería capital. +U goes south-east along the shopfront. +V looks out
// towards the parking stands. The origin is set by the main pedestrian gate.
const site=[1797.93,-136.397,1,2.12523],a=site[3]
const point=(u,v)=>offset(site,u,v,a)
const atDoor=(u,v,y)=>{const [x,z]=point(u,v);return [x,y+.075,z]}
const silver=0x9ca5a6,steel=0x60696e,black=0x202527,blue=0x144389
const red=0xc51e32,white=0xf5f2e7,brown=0x453533

function raisedSign(m){
  const high=15.91,span=32.4
  for(const x of [-14.45,-8.6,-2.61,3.8,9.52,13.4]){
    m.box(x,14.04,47.78,.208,8.44,.27,0xd4d8d6,M.metal)
    m.tube([x,10.15,44.68],[x,16.22,47.83],.089,.079,silver,M.metal)
    m.box(x,10.47,46.6,.374,.28,4.27,steel,M.metal)
    for(const y of [14.27,17.14])m.box(x,y,48.15,.135,.148,.837,steel,M.metal)
  }
  for(const y of [14.38,17.32])m.box(0,y,48.263,30.23,.116,.132,steel,M.metal)
  // Freestanding lettering and the symbol on the right, with a dark return.
  for(let i=0;i<5;i++){
    const z=48.454+i*.121,y=high-i*.003
    const c=i<4?0x506075:0xffffff
    const strip=(x,w,h,l,r)=>m.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],
      c,i===4?M.backlit:M.decal,[l/1024,760/1024,r/1024,881/1024])
    strip(-3.71,span-6.64,6.12,434,1010)
    strip(12.86,7.464,6.263,284,433)
  }
  for(let i=0;i<6;i++){
    const x=-13.6+i*5.42
    m.box(x,10.71,50.43,.471,.152,.513,steel,M.metal)
    m.box(x,10.806,50.406,.386,.034,.392,0xffedc4,M.lamp)
  }
}

function door(m,u,w,height,label){
  const h=height-.42
  m.box(u,h/2,49.19,w+.56,h+.3,.206,black,M.rubber)
  m.quad([u-w/2,.01,49.32],[u+w/2,.01,49.32],[u+w/2,h,49.32],[u-w/2,h,49.32],white,M.hyper)
  const n=Math.max(2,Math.round(w/2.95)*2)
  for(let j=0;j<=n;j++){
    const x=u-w/2+w*j/n
    m.box(x,h/2,49.406,.074,h,.153,0xb7bbb8,M.metal)
    if(j<n){
      const d=x+w/n*.5
      m.box(d,.2,49.44,w/n,.26,.055,silver,M.metal)
      m.box(d,1.437,49.44,w/n,.079,.049,white,M.plaster)
      if(j===0 || j===n-1){
        m.box(d,1.716,49.46,.672,.944,.04,white,M.plaster)
        m.box(d,1.987,49.484,.574,.203,.016,red,M.plaster)
        letters(m,'3x2',[d,1.644,49.505],[1,0],.48,.33,blue)
      }
    }
  }
  m.box(u,h+.305,49.32,w+.74,.692,.637,white,M.metal)
  letters(m,label,[u+w*.117,h+.297,49.667],[1,0],w*.609,.426,0x353838)
  m.quad([u-w*.419,h+.114,49.661],[u-w*.21,h+.114,49.661],[u-w*.21,h+.481,49.661],[u-w*.419,h+.481,49.661],white,M.decal,[.276,.742,.997,.861])
  for(const s of [-1,1]){
    m.box(u+s*(w*.5+.32),1.68,49.59,.48,3.3,.493,silver,M.metal)
    m.box(u+s*(w*.5+.32),1.81,49.85,.29,.82,.055,blue,M.metal)
    m.box(u+s*(w*.5+.057),3.667,50.71,.13,.222,3.02,white,M.metal)
    m.tube([u+s*w*.5,4.584,49.53],[u+s*w*.5,3.691,51.83],.024,.024,steel,M.metal)
  }
  m.box(u,3.683,50.695,w+.048,.034,2.82,0x9baead,M.window)
  m.box(u,3.728,52.092,w+.15,.113,.055,white,M.metal)
}
function cladding(m,rng){
  // The footprint narrows at its south-eastern service corner.
  m.box(-21.7,3.64,1.39,165.79,12.41,94.08,0xb5b6b3,M.plaster)
  m.box(-13.29,3.64,-23.99,182.47,12.41,43.32,0xc3bfb9,M.plaster)
  m.box(-21.7,9.964,1.39,166.4,.22,94.53,0xe9e9df,M.plaster)
  m.box(-13.29,9.976,-23.99,182.94,.214,43.65,0xd0cec6,M.plaster)
  for(let i=0;i<9;i++)for(let j=0;j<4;j++){
    const u=-97.34+i*18.31,v=-36.1+j*20.17
    m.box(u,10.267,v,2.8,.38,2.9,silver,M.metal)
    m.box(u,10.48,v,2.6,.169,2.64,0xcfe8e7,M.window)
  }
  for(const [u,v] of [[-89,9],[-22,-29],[15,-24],[41,19],[58,-17]]){
    m.box(u,11.3,v,7.52,2.67,4.38,silver,M.metal)
    for(const s of [-1,1]){
      m.post(u+s*1.972,12.57,v,.232,1.59,0x353d40,M.metal,16)
      for(let j=-5;j<=5;j++)m.box(u+s*1.972,12.858,v+j*.236,2.91,.083,.05,silver,M.metal)
    }
  }
  for(const [u,v,sign] of [[-104.7,1.2,-1],[78.17,-23.9,1]]){
    m.at(pose(u,0,v,-sign*Math.PI/2),()=>{
      const count=sign===1?10:21
      for(let j=0;j<count;j++){
        const d=(j-(count-1)*.5)*4.36
        m.box(d,4.99,0,4.32,9.96,.14,0xbfc6bf,M.metal)
        m.box(d,1.098,.114,4.282,2.59,.093,brown,M.metal)
      }
      for(const x of [-12.01,12.01]){
        m.box(x,1.743,.216,3.096,3.72,.13,steel,M.metal)
        m.box(x,3.53,.737,3.32,.19,1.452,silver,M.metal)
        m.box(x,2.45,.31,.267,.452,.08,0x558258,M.metal)
      }
    })
  }
  m.box(-21.74,2.574,48.72,165.88,6.418,.52,brown,M.metal)
  // Los bordes de los paneles comparten coordenadas. Las estrías
  // verticales usan el material plegado para fundirse a distancia.
  const base=3.4845,paso=1.597,z=49.021
  m.box(-22.95,base+paso*2,48.937,162,paso*4,.126,0x939797,M.metal)
  for(let i=-38;i<=21;i++){
    const glass=Math.abs(i)<=6,l=(i-.5)*2.7,r=(i+.5)*2.7
    for(let j=0;j<4;j++){
      const c=glass?tint(0xb0cbd0,.903+.026*j+.045*rng()):tint(0xb3b2ac,.907+.082*rng())
      const b=base+j*paso,t=base+(j+1)*paso
      m.quad([r,b,z],[r,t,z],[l,t,z],[l,b,z],c,glass?M.body:M.siding,[0,0,paso,7])
    }
    const alto=base+4*paso
    m.quad([l-.053,base,49.039],[l+.053,base,49.039],[l+.053,alto,49.039],[l-.053,alto,49.039],
      glass?0x91abb3:0x9f9e98,glass?M.body:M.metal)
    m.quad([l,-.085,49.008],[r,-.085,49.008],[r,base,49.008],[l,base,49.008],
      brown,M.metal,undefined,null,[.84,1,1,.84])
  }
  for(let i=1;i<=3;i++){
    const y=base+i*paso
    m.quad([-17.55,y-.052,49.029],[17.55,y-.052,49.029],[17.55,y+.052,49.029],[-17.55,y+.052,49.029],0x97afb4,M.body)
  }
  for(const [x,w,d] of [[-61.96,85.19,3.11],[0,38.94,5.344],[40.16,41.28,3.11]]){
    const v=48.97+d*.5
    m.box(x,10.021,v,w,.447,d,0x7d8480,M.metal,false)
    m.box(x,10.073,48.986+d,w,.399,.27,0xdbdddc,M.metal)
    const l=x-w*.5,r=x+w*.5,b=10.021-.447*.5,k=v-d*.5,f=v+d*.5
    m.quad([l,b,f],[l,b,k],[r,b,k],[r,b,f],0x7f8582,M.siding,[0,0,d,Math.round(w/1.015)])
    for(let u=-w*.5+2.63;u<w*.5;u+=5.82){
      m.box(x+u,9.661,v,.321,.18,.466,0x4c565f,M.metal)
      m.box(x+u,9.568,v,.277,.072,.414,0xffe6bc,M.lamp)
    }
    for(let i=0;i<3;i++)m.box(x,9.61+i*.124,49.059,w,.106,.251,0x535756,M.metal)
  }
  raisedSign(m)
  door(m,0,11.9,3.31,'Bienvenidos')
  door(m,-54.4,8.52,3.28,'Entrada')
  door(m,36.73,7.91,3.28,'Salida')
  for(const s of [-1,1]){
    const x=12.52*s
    m.box(x,1.62,49.11,2.22,3.23,.174,s>0?blue:0xd08b2c,M.metal)
    letters(m,s>0?'DRIVE':'OFERTAS',[x,2.478,49.211],[1,0],1.957,.47,white)
    for(let i=0;i<4;i++)m.box(x,1.918-i*.195,49.218,1.322-i*.07,.04,.021,white)
    m.box(s*8.342,1.811,49.269,1.5,2.33,.16,0x232830,M.metal)
    m.box(s*8.342,1.811,49.371,1.4,2.214,.057,white,M.plaster)
    m.box(s*8.342,2.523,49.412,1.35,.592,.056,blue,M.plaster)
    letters(m,'CARREFOUR',[s*8.342,2.519,49.449],[1,0],1.19,.224,white)
    letters(m,'3x2',[s*8.342,1.773,49.439],[1,0],1.147,.715,red)
  }
}

function amenities(m,city){
  for(const u of [-6.91,3.54]){
    const v=50.062
    m.at(pose(u,.073,v,.14),()=>{
      m.post(0,0,0,.081,.235,black,M.rubber,14)
      m.post(0,.026,0,.749,.198,steel,M.metal,14,.245)
      m.post(0,.074,0,.051,.211,silver,M.metal,14)
      m.post(0,.73,0,.046,.255,silver,M.chrome,14)
      m.post(0,.767,0,.024,.227,black,M.rubber,14)
      for(const s of [-1,1])m.box(.219*s,.852,0,.045,.211,.234,steel,M.metal)
      m.post(0,.934,0,.055,.255,steel,M.metal,14,.199)
      for(let j=0;j<20;j++){
        const a=j*Math.PI*.1
        m.tube([.2*Math.sin(a),.133,.2*Math.cos(a)],[.245*Math.sin(a),.715,.245*Math.cos(a)],.015,.013,0x848582,M.metal,5,false)
      }
    })
    city.prop('wall',...point(u,v),a,.242,1.04)
  }
  // Slim portrait booth beside the glazed doors.
  m.at(pose(7.23,.073,49.839),()=>{
    m.box(0,1.171,0,1.504,2.319,1.03,0x717887,M.metal)
    m.box(0,1.025,.541,1.406,2.012,.063,red,M.plaster)
    m.box(0,2.138,.551,1.5,.328,.085,white,M.plaster)
    letters(m,'FOTOS',[0,2.141,.607],[1,0],1.164,.211,red)
    m.box(-.204,.918,.607,.771,1.846,.066,black,M.rubber)
    for(let i=0;i<10;i++)m.tube([-.58+i*.081,.241,.614],[-.58+i*.081,1.862,.626],.064,.043,i%2?0x7f1821:0x93262f,M.cloth,7)
    m.box(.439,1.302,.59,.319,.437,.052,0xf3eeeb,M.plaster)
    m.box(.439,1.301,.628,.239,.282,.043,0x44464a,M.glass)
    m.box(.439,.88,.599,.231,.067,.042,black,M.rubber)
  })
  city.solid(...point(7.23,49.839),1.5,1.147,a,2.378)
  const add=bikeRack(city,'Carrefour Almería')
  for(const [i,c] of [0x303338,0x44929e,null,0xae302a,0x334571].entries()){
    const u=42.2+i*.99
    for(const v of [49.697,50.534])m.post(u,.051,v,.849,.026,silver,M.metal,8)
    m.box(u,.904,50.11,.056,.055,.86,silver,M.chrome)
    if(c)m.at(pose(u+.133,.078,50.107,i%2?-1.488:1.524),()=>add(m.transform,c))
  }
  city.solid(...point(44.192,50.11),4.726,1.739,a,1.12)
}

function pavement(m,city,y,trolleys){
  // The receiving footway turns at the two ends of the facade. Keep a gap
  // both at the zebra and in front of the automatic doors.
  m.box(-21.09,-.157,51.445,162.37,.312,5.24,0xb5b3a5,M.tile,[0,0,45,2])
  m.floor(-21.09,.071,51.421,162.28,5.15,0xccc6be,M.paving,[0,0,129,4])
  m.floor(-21.09,.075,54.013,162.28,.116,0xf2bc48,M.stripe)
  for(const u of [-71,-57,-54,-49,-31,-28,-24,-20,-17,-14,-9,-6,-3.3,3.3,6,9,13,16,19,21.5,26,29,33,40,43,47]){
    const [x,z]=point(u,53.01)
    if(city.net.surface(x,z,.83) || city.collision(x,z,.21))continue
    city.prop('wall',x,z,0,.097,.94)
    m.post(u,.001,53.01,.875,.089,steel,M.metal,10)
    m.post(u,.738,53.01,.061,.092,0xd4e0df,M.metal,10)
    m.post(u,.879,53.01,.041,.091,black,M.rubber,10)
  }
  for(const s of [-1,1]){
    for(const i of [0,1])m.at(pose(s*15.544,.073,49.749+.739*i,-s*Math.PI/2),()=>trolleys(m,0,0,0))
    city.solid(...point(16.209*s,50.133),2.156,1.283,a,1.17)
    m.box(s*22.25,1.68,49.788,.871,3.18,1.229,steel,M.metal)
    for(let i=0;i<5;i++)m.box(s*22.25,1.31+i*.25,50.421,.711,.123,.068,black,M.rubber)
  }
  for(const d of [-11.4,-10.54,-9.68]){
    const p=point(d,50.173)
    if(city.net.surface(...p,.678,true) || city.collision(...p,.296))continue
    dock(city,p[0],y+.079,p[1],a+.27,d< -11?0:d<-10?1:2)
    m.box(d,.089,50.173,.073,.114,.902,steel,M.metal)
    city.prop('wall',...p,a,.242,1.221)
  }
  for(const u of [-86,-52,0,38]){
    for(let i=0;i<9;i++){
      const v=54.1+i*.908
      const height=i===0?.077:.027
      m.floor(u,height,v,4.27,.453,0xf6f2e6,M.stripe)
    }
    m.quad([u-2.125,.015,54.86],[u+2.125,.015,54.86],[u+2.125,.074,54],[u-2.125,.074,54],0xd4c9b9,M.paving)
    for(const side of [-1,1]){
      m.floor(u+side*2.664,.082,53.233,.49,.863,0xd59f6b,M.tactile)
      if(u)continue
      m.box(u+side*2.7,.046,53.953,.964,.128,.296,0xbcbebd,M.tile)
    }
  }
}

export function mediterraneoStore(world,storeSign,trolleys){
  const city=world.city,m=new LandmarkMesh()
  const y=city.land.platform(...point(-21.741,25.61),83.58,37.41,a,26.55)
  const rng=random(30235)
  const b=point(-21.64,1.4)
  city.solid(...b,165.79,94.08,a,10.06)
  city.solid(...point(-21.09,48.798),162.34,1.095,a,9.703)
  city.solid(...point(69.43,-23.6),16.7,43.32,a,10.06)
  m.at(pose(site[0],y,site[1],a),()=>{
    cladding(m,rng)
    amenities(m,city)
    pavement(m,city,y,trolleys)
  })
  city.addStep(...point(-21.09,51.43),162.26,5.25,a,y+.072)
  promenade(city,...atDoor(-8,51.834,y),a,88,.563,[
    [11,3,1.19],[23,1,1.22,true],[39,2,1.21,true],[54,6,1.16],[55.2,5,1.16],
    [78,4,1.2],[96,5,1.2,true],[119,7,1.21],[138,3,1.23],[154,2,1.19],[171,1,1.18]
  ])
  const interior=hypermarket(storeSign,trolleys)
  interior.doors=[[0,50.32,5.471],[-54.4,50.32,5.29],[36.73,50.32,5.32]]
  registerRoom(city,30,site,y,interior)
  city.entrances.set(30,{...places[30],p:point(0,49),access:[1734.75,-165.38],face:[1755.16,-163.08],
    carAccess:[1736.81,-162.63],parkingPose:[1736.81,-162.63,-1.521],pitch:-.234,
    roadside:[...point(-1.6,49.15),-.136]})
  world.attachLandmark(...b,m,165,1174,.35)
}
