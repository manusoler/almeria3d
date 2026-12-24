import { M, tint } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { broadleaf, forecourt } from './forecourt.js'
import { frontage, prism } from './facade.js'
import { letters } from './lettering.js'
import { places } from './almeria.js'
import { dispenser } from './petrol.js'

import { mallOrigin as origin } from './mall-plan.js'
import { shoppingGallery } from './galerias.js'
import { parkingHall } from './parking-hall.js'
const stone=0x9ca49a,dove=0xddd8c9,verdigris=0x79968c,jasper=0x627d73
const silver=0xc6cbca,ash=0x4d4d47,ivory=0xfff8ea,red=0xc72239,blue=0x1d4375
const entranceAngle=-.75466,entrance=[71.125,107.86]
const porch=(u,v)=>offset(entrance,u,v,entranceAngle)

function nameplate(m,h,w=21.14){
  const k=w/21.14
  m.box(0,h,-.072,w,.083,.177,ash,M.metal)
  for(let i=-6;i<=6;i++){
    m.box(w*i/13,h+.54*k,-.127,.074,2.053*k,.117,dove,M.metal)
  }
  m.box(0,h+.317,-.084,w,.117,.13,blue,M.metal)
  letters(m,'MEDITERRÁNEO',[0,h+1.316*k,.033],[1,0],w,2.482*k,blue,null,M.backlit)
  letters(m,'C E N T R O   C O M E R C I A L',[0,h-.619*k,.037],[1,0],w,1.083*k,ivory,null,M.backlit)
}

function department(m,span,top,depth=17.04){
  // Green marble panels, thin stainless joints and the separated upper sign.
  const n=Math.ceil(span/2.624)
  for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*span
    m.box(u,top-depth*.5,.059,span/n-.021,depth,.138,tint(verdigris,.91+(i%7)*.016),M.marble)
    m.box(u-span/n*.5,top-depth*.5,.09,.019,depth,.117,jasper,M.metal)
  }
  for(const height of [.09,3.83,7.636,11.44,15.238]){
    if(height>depth)continue
    m.box(0,top-height,.152,span+.036,.123,.16,dove,M.metal)
  }
  if(span>16.6){
    m.at(pose(0,0,.36),()=>nameplate(m,top-.125,Math.min(span-1.446,21.14)))
  }
}

function lobby(m,header='MEDITERRÁNEO'){
  const bronze=0x887966
  for(const s of [-1,1]){
    m.box(s*6.867,4.459,.137,4.813,12.284,.455,jasper,M.marble)
    m.box(4.175*s,5.267,.236,.51,12.873,.746,ash,M.metal)
    for(let i=0;i<4;i++){
      const u=(i+.5)*.995*s
      m.box(u,1.411,.392,.986,3.074,.167,0x35454d,M.window)
      m.box((i+.031)*.995*s,1.41,.481,.062,3.08,.055,silver,M.metal)
      m.box(u,1.045,.506,.985,.096,.03,ivory,M.metal)
      m.box(u,.208,.519,.992,.067,.041,silver,M.metal)
      m.tri([u-.125,1.49,.532],[u+.125,1.49,.532],[u,1.716,.532],0x269683,M.metal)
    }
    for(const k of [.046,4.46]){
      m.box((4.552+k)*s,4.395,.432,.042,10.484,.053,silver,M.metal)
    }
  }
  m.box(0,6.42,.121,8.48,7.62,.692,0x4e6766,M.window)
  m.box(0,4.944,.519,8.59,3.888,.237,0x7d867b,M.marble)
  m.box(0,3.00,.558,8.716,.169,.638,bronze,M.metal)
  m.box(0,3.081,.872,8.589,.046,.039,0xfad091,M.lamp)
  letters(m,header,[0,5.434,.68],[1,0],8.072,1.046,0xfffcdd,null,M.backlit)
  letters(m,'CENTRO COMERCIAL',[0,4.268,.68],[1,0],8.139,.931,0xfffcdd,null,M.backlit)
  for(let i=-3;i<=3;i++)m.box(i*1.243,8.925,.51,.051,3.96,.127,bronze,M.metal)
  for(const s of [-1,1]){
    m.box(3.83*s,1.612,.522,.492,.686,.041,ivory,M.plaster)
    letters(m,s===1?'ABIERTO':'HORARIO',[3.83*s,1.789,.548],[1,0],.434,.097,0x222525)
    for(let i=0;i<4;i++)m.box(3.83*s,1.635-.077*i,.556,.341,.026,.015,ash,M.metal)
  }
}
function canopy(m){
  // The roof is wider at the doors and has two chamfered corners over
  // the avenue. It rests on two cylindrical columns in front of the glazing.
  const shape=[[-9.217,-.569],[9.217,-.569],[9.217,8.486],[5.98,12.96],[-5.98,12.96],[-9.217,8.486]]
  prism(m,shape,9.926,10.556,stone,M.metal,0xd1d2c7,true)
  prism(m,shape,10.541,10.761,silver,M.metal,0xacb1ab)
  const wood=0x98351f
  m.box(0,9.677,5.422,12.837,.493,11.824,wood,M.iroko)
  for(let i=-5;i<=5;i++)m.box(i*1.185,9.417,5.421,.028,.125,11.809,0x6a2c20,M.metal)
  for(let j=0;j<=8;j++){
    m.box(0,9.427,j*1.34+.296,12.839,.115,.037,0x642e24,M.metal)
    for(let i=-4;i<=4;i+=2){
      m.post(i*1.184+.411,9.372,j*1.34+.913,.081,.094,ivory,M.lamp,7)
    }
  }
  for(const s of [-1,1]){
    m.post(s*6.095,-.808,8.211,10.766,.523,silver,M.metal,20)
    for(const [h,r,t,c] of [[-.236,.62,.472,ash],[.27,.558,.76,stone],[1.046,.538,.065,ash],[6.253,.532,1.73,ivory],[8.014,.626,.194,ash],[8.283,.602,.56,silver]]){
      m.post(s*6.095,h,8.211,t,r,c,c===ivory?M.lamp:M.metal,18)
    }
  }
}
function corner(site,north){
  const {m,p,h,prop}=site
  const [u,v]=north?[80.37,-49.02]:entrance
  const a=north?0:entranceAngle
  const local=(x,z)=>offset([u,v],x,z,a)
  const y=h(...local(0,4))
  m.at(pose(u,y,v,a),()=>{
    canopy(m)
    lobby(m)
    for(const s of [-1,1]){
      const coords=local(s*6.095,8.211)
      prop(...coords,.55,10.726)
      for(const [i,[x,z]] of [[7.088,1.931],[8.331,2.224],[7.993,3.776],[7.385,10.731]].entries()){
        const pt=local(x*s,z)
        const height=h(...pt)-y
        m.at(pose(x*s,height,z),()=>broadleaf(m,443+31*i+s,1.516+.273*i,0x433e38))
        prop(...pt,.377,1.261)
      }
    }
    for(const [i,dx] of [-7.64,7.64].entries()){
      const pt=local(dx,12.585)
      const dh=h(...pt)-y
      m.post(dx,dh-.197,12.585,12.21,.071,silver,M.metal)
      m.post(dx,dh-.155,12.585,1.328,.172,stone,M.metal)
      prop(...pt,.087,12.219)
      for(let j=0;j<7;j++){
        const d=(j+.5)/7
        m.box(dx-.332*Math.sin(d*Math.PI),dh+11.678-d*4.978,12.633,.995,.749,.077,i?blue:ivory,M.cloth)
      }
    }
  })
  return p(...local(0,2.569))
}

function basementShell(site,points,faces,top,c,mat,roof){
  const {m,rect,city,y}=site
  const bottom=city.land.carPark.y-y+3.921
  prism(m,points,bottom,top,c,mat,roof,true)
  const wall=(p,q)=>{
    const u=(p[0]+q[0])*.5,v=(p[1]+q[1])*.5
    frontage(m,p,q,(w,a)=>{
      m.box(0,bottom-5.363,0,w,10.761,.178,c,mat)
      rect(u,v,w,.184,top+2.641,a)
    })
  }
  for(const s of faces)wall(points[s],points[(s+1)%points.length])
  return wall
}

function structure(site){
  const {m,volume,h}=site
  const plate=h(74,108)+13.322
  const south=[[-17.34,87.05],[55.13,85.72],[55.27,101.29],[63.23,101.29],[69.89,95.99],
    [75.42,101.64],[78.18,99.29],[79.24,100.23],[63.01,115.49],[55.41,115.46],[55.05,131.26],[-17.08,131.93]]
  const north=[[89.27,-49.14],[21.37,-48.3],[21.39,-78.82],[-1.23,-78.84],[-1.66,-123.42],[88.6,-124.58]]
  const main=[[-88.56,-32.44],[-56.76,-85.52],[-44.23,-86.03],[-43.86,-78.68],[21.39,-78.82],[21.37,-48.3],
    [69.37,-48.57],[71.12,85.34],[55.13,85.72],[-17.34,87.05],[-42.29,87.19],[-42.23,79.94],[-64.79,80],
    [-87.77,57.49],[-87.75,20.13],[-72.86,19.89],[-73.37,-25.07],[-88.31,-24.9]]
  const yard=[[-36.62,-78.88],[-37.29,-92.56],[-50.8,-92.27],[-50.84,-95.69],[-42.81,-109.27],[-37.45,-109.46],
    [-37.63,-117.65],[-34.72,-117.67],[-34.68,-123],[-1.66,-123.42],[-1.23,-78.84]]
  const edge=basementShell(site,main,[0,1,2,6,11,12,13,14,15,16,17],plate-.254,stone,M.plaster,0xcacdd0)
  edge(main[9],[-25.464,87.084])
  edge([-30.072,87.141],main[10])
  volume(yard,-2,plate-.36,silver,M.metal)
  const front=basementShell(site,south,[1,2,3,4,5,6,7,8,9,11],plate,jasper,M.marble,0xcbc7c1)
  front(south[10],[30.823,131.492])
  front([22.683,131.56],south[11])
  const high=h(77,-45)+13.031
  const northWall=basementShell(site,north,[2,3,4,5],high,stone,M.marble,0xafafab)
  northWall(north[0],main[6])
  m.box(42.85,high+.527,-81.739,38.621,3.321,39.111,dove,M.metal)
  for(const [i,j] of [[10,9],[11,10],[0,11],[2,1],[9,8]]){
    frontage(m,south[i],south[j],w=>department(m,w,plate,i===11?plate-3.904:17.04))
  }
  for(const [i,j] of [[0,5],[5,4]])frontage(m,north[i],north[j],w=>department(m,w,high))
  frontage(m,main[7],main[6],w=>{
    const n=28
    for(let i=0;i<n;i++){
      const u=(.5-(i+.5)/n)*w
      m.box(u,plate-7.63,.045,w/n-.053,14.379,.16,i%3===0?0xc7c9c6:0xd9d3c7,M.plaster)
      m.box(u+w/n*.5,plate-6.827,.134,.072,13.659,.219,ash,M.metal)
      m.box(u,plate-9.883,.179,w/n-.345,6.114,.114,0x385460,M.window)
      for(let j=-1;j<=1;j++){
        m.box(u+j*1.102,plate-9.883,.292,.081,6.112,.093,silver,M.metal)
        m.box(u,plate-9.883+j*1.891,.312,w/n-.253,.073,.088,silver,M.metal)
      }
    }
    for(let i=0;i<=6;i++)m.box(0,plate-i*.913-.318,.221,w,.111,.264,jasper,M.metal)
    for(const s of [-1,1]){
      m.at(pose(s*(w/2-14.79),0,.426),()=>nameplate(m,plate-.071,25.39))
      letters(m,'ALCAMPO',[s*21.104,plate+1.051,.541],[1,0],19.78,4.05,red,null,M.backlit)
    }
    m.box(0,plate+1.268,.309,121,.161,.129,ash,M.metal)
  })
  // Loading bays on the Austria side.
  frontage(m,main[16],main[15],w=>{
    for(let i=0;i<5;i++){
      const u=w*((i+.5)/5-.5)
      m.box(u,-.556,.138,6.05,10.725,.421,ash,M.metal)
      for(let j=-6;j<=6;j++)m.box(u,j*.604-.317,.36,5.545,.549,.117,silver,M.metal)
      m.box(u,4.472,.387,1.263,.568,.161,red,M.metal)
      letters(m,String(i+1),[u,4.473,.489],[1,0],1.23,.56,ivory)
    }
  })
  for(let i=0;i<56;i++){
    const u=(i%7)*9.416-33,v=Math.floor(i/7)*18.34-65
    m.box(u,plate-.051,v,2.17,.617,3.541,i%9?silver:stone,M.metal)
  }
  for(let j=0;j<12;j++){
    const v=j*12.229-38
    m.box(40.37,plate+.731,v,5.393,.554,11.541,0x608390,M.window)
    for(let i=-2;i<=2;i++)m.box(40.37+i*1.236,plate+1.058,v,.053,.147,11.619,dove,M.metal)
  }
  corner(site,true)
  return corner(site,false)
}

function tower({m,at,rect}){
  const u=85.147,v=155.926,a=-.309
  at(u,v,a,()=>{
    m.box(0,14.436,0,6.401,31.522,1.66,stone,M.metal)
    for(let i=0;i<32;i++)m.box(0,.808+i*.924,0,6.424,.063,1.787,silver,M.metal)
    for(const s of [-1,1]){
      m.post(3.127*s,-.424,0,32.344,.162,ivory,M.metal,10)
      m.post(3.127*s,30.284,0,4,.034,silver,M.metal)
      m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
        letters(m,'ALCAMPO',[0,24.035,.989],[1,0],6.402,1.821,red,null,M.backlit)
        m.box(0,22.415,.904,5.219,.867,.144,ivory,M.metal)
        letters(m,'GASOLINERA',[0,22.416,.988],[1,0],4.926,.813,ash)
        // Raised red and green bird on the two aluminium panels.
        m.tri([-2.81,25.223,.92],[.86,25.223,.92],[1.874,28.234,.92],red,M.plaster)
        m.ellipsoid(1.35,27.517,1.027,.898,.833,.13,red,M.metal,12,8)
        m.tri([1.66,27.09,1.166],[1.871,27.761,1.166],[2.761,27.167,1.166],0x64ab3d,M.plaster)
        m.ellipsoid(1.662,27.741,1.163,.126,.159,.05,ivory,M.metal)
        m.box(0,29.594,1.238,8.096,.284,1.117,dove,M.metal)
        nameplateAt(m)
      })
    }
    function nameplateAt(m){
      m.box(0,30.405,1.656,8.018,1.266,.256,blue,M.metal)
      letters(m,'MEDITERRÁNEO',[0,30.432,1.806],[1,0],7.71,1.109,ivory,null,M.backlit)
    }
  })
  rect(u,v,6.687,1.847,31.04,a)
}

function serviceStation({m,at,rect,tree,city,p}){
  const roof=(u,v,w,d)=>{
    at(u,v,0,()=>{
      m.box(0,4.573,0,w,.581,d,ivory,M.metal)
      m.box(0,4.447,0,w+.123,.268,d+.123,0xf6c346,M.metal)
      m.box(0,4.918,0,w+.154,.644,d+.146,red,M.metal)
      for(const s of [-1,1]){
        letters(m,'ALCAMPO',[0,4.924,(d*.5+.092)*s],[s,0],5.192,.735,ivory,null,M.backlit)
        for(let i=-1;i<=1;i++)m.box(s*2.445,4.226,i*d*.316,1.229,.101,.48,ivory,M.lamp)
      }
    })
  }
  roof(57.417,178.693,8.251,27.461)
  roof(72.103,176.819,5.883,18)
  at(65.311,176.438,0,()=>m.box(0,4.796,0,9.277,.741,5.097,stone,M.metal))
  // Fuel islands are centred between the four through lanes, not over
  // the single way at the edge where vehicles return to the car park.
  for(const [i,v] of [168.569,175.812,182.473,188.906].entries()){
    const u=57.44
    if(city.net.surface(...p(u,v),.648))continue
    at(u,v,Math.PI*.5,()=>dispenser(m,i,red))
    rect(u,v,5.418,1.173,2.733)
  }
  at(72.077,176.007,0,()=>{
    m.box(0,.556,0,3.98,2.341,3.183,silver,M.metal)
    m.box(0,1.872,0,3.915,1.542,3.118,0x405d68,M.window)
    for(const s of [-1,1])for(const t of [-1,1]){
      m.box(1.909*s,1.83,1.548*t,.182,2.264,.19,ivory,M.metal)
      m.box(2.122*s,1.014,.465*t,.43,.115,1.234,silver,M.metal)
    }
    m.box(0,3.07,0,4.091,.936,3.312,red,M.metal)
    for(const s of [-1,1])letters(m,'CAJA',[0,3.072,1.677*s],[s,0],2.672,.704,ivory)
    for(const t of [-1,1])m.post(0,3.412,t*.926,.967,.152,silver,M.metal)
  })
  rect(72.077,176.007,4.241,3.507,3.609)
  tree(80.21,151.663,'palm',8.4)
  tree(80.21,157.468,'palm',9.3)
}

function esplanade(site){
  const {m,p,at,prop,patch,bays,tree,rng}=site
  patch(81.227,30.991,25.774,140.942,0xcdc6b6,M.marble)
  patch(78.784,108.667,30.556,17.747,0xd1c9b9,M.marble)
  patch(75.011,120.4,23.12,6.145,0xd1c9b9,M.marble)
  patch(38.453,133.7,46.243,5.094,dove)
  for(const i of [73.666,83.477])patch(i,23.451,.833,126.533,0x546a66,M.marble,-.041)
  for(let i=0;i<15;i++){
    const v=-32.367+i*8.371
    tree(90.676,v,'palm',7.361+rng()*2.9)
    tree(92.772,v+2.036,'tree',5.938+rng()*.717)
    if(i%2===0)tree(90.56,v+3.89,'lamp',6.82)
    if(i<14){
      if(i%3===0)tree(82.598,v+4,'bench',.84,Math.PI/2)
      const u=i%2===0?82.239:74.84
      at(u,v,0,()=>{
        broadleaf(m,i+133,1.071,i%3?0xb42821:0x474e46)
        m.ellipsoid(0,1.636,0,.588,.626,.587,0x406c26,M.grass,8,5)
      })
      prop(u,v,.38,1.962)
    }
  }
  for(const [u,v] of [[85.97,81.29],[85.94,101.69],[91.341,111.093],[71.286,124.283],[66.859,122.97],
    [63.568,128.035],[58.337,134.375],[42.176,134.617],[35.724,134.406]]){
    if(!tree(u,v,'palm',8.103+rng()*3.04))continue
    for(let j=0;j<4;j++){
      const a=TAU*(j+.16)/4
      at(u+Math.cos(a),v+Math.sin(a),0,()=>broadleaf(m,j+1771,1.252+.543*rng(),null))
    }
  }
  for(const [u,v] of [[-13.174,161.228],[-1.761,170.993],[13.162,182.261],[28.277,160.814],[43.539,187.088]]){
    tree(u,v,'lamp',7.292)
  }
  patch(13.584,170.919,59.265,47.644,0x9a9c9b,M.road,-.059,7.73)
  for(const [u,v,n] of [[-9.948,165.568,12],[-4.993,165.568,12],[4.842,171.313,18],[9.827,171.313,18],
    [19.995,170.047,17],[24.932,170.047,17],[34.91,171.313,18],[39.914,171.313,18]]){
    bays(u,v,Math.PI*.5,n,2.561,.707)
  }
  for(const [u,n] of [[-8.98,5],[6.867,5],[18.531,4]])bays(u,138.965,Math.PI,n)
  bays(61.649,150.655,0,11)
  for(const k of [-1,0,1])for(let i=0;i<8;i++){
    patch(10.464+15.613*k,143.592+i*.796,3.768,.36,ivory,M.stripe,.044)
  }
  tower(site)
  serviceStation(site)
}

export function shoppingPark(world){
  forecourt(world,origin,site=>{
    const {city,p}=site,face=structure(site)
    parkingHall(site)
    shoppingGallery(site,porch)
    esplanade(site)
    const access=p(...porch(0,20.72))
    // El vial del porche permite continuar hacia la avenida. La visita al
    // aparcamiento empieza alineada con el carril azul de entrada al sótano.
    city.entrances.set(23,{...places[23],p:face,access,face,pitch:-.177,
      carAccess:p(...porch(0,30.61)),parkingEntry:p(28.614,136.708),roadside:[...face,-.119]})
  },192,946)
}
