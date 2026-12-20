import { hangSwings, parkSwing } from './balanceo.js'
import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { letters } from './lettering.js'
import { masonry } from './architecture.js'
import { fence, precinct, sheet } from './precinct.js'
import { conservatorio } from './nueva-plan.js'
import { directionSign, ovalBed, path, plant } from './landscape.js'
import { pose, random, TAU, offset } from './math.js'
import { fountain } from './rambla.js'
import { slide } from './parks.js'

const ivory=0xf6efdc,white=0xfbf9ef,sand=0xdfba8a,blue=0x275f79,night=0x26373e,coral=0xad322f
const red=0xc3232f,azure=0x17789f,copper=0xab6746,stone=0xb6aea1,steel=0xa9aeb1

// Windows set back into a plaster or clinker brick façade. A continuous
// wall runs below each sill. Louvres cover different portions of the glass.
export function civicBlock(site,x,z,w,d,n,color,options={}){
  const {brick=false,trim=blue,step=3.63,span=3.22,strip=false,main=false,roof=stone,angle=0}=options
  const h=step*n+.52
  return site.part(x,z,w,d,h,m=>{
    if(brick)masonry(m,0,-.7,0,w,h+.7,d,color,M.brick,5.327)
    else m.box(0,(h-.8)*.5,0,w,h+.8,d,color,M.plaster)
    m.box(0,.222,0,w+.14,1.158,d+.14,stone,M.marble)
    const rng=random(24724+(w+d)*37)
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,sz=i%2?d:w
      const count=Math.floor((sz-.76)/span),gap=(sz-.949)/count
      const point=offset([0,0],0,(i%2?w:d)*.5,a)
      m.at(pose(point[0],0,point[1],a),()=>{
        for(let l=0;l<n;l++){
          const y=l*step+1.036
          const height=step*.48
          for(let j=0;j<count;j++){
            const u=gap*(j+.5-.5*count),w=gap*(strip?.976:.608)
            sheet(m,u,y,.036,w,height,trim)
            sheet(m,u,y+.092,.048,w-.186,height-.174,rng()>.58?0x465964:0x325162,M.glass)
            sheet(m,u,y+.045,.069,.073,height-.12,trim)
            if(rng()<.41){
              const h=.216+(height-.431)*rng()
              sheet(m,u,y+height-.061-h,.089,w-.184,h,0xcac9be)
              sheet(m,u,y+height-.069-h,.101,w-.178,.063,night)
            }
            if(!strip)m.box(u,y,.105,w+.138,.091,.33,ivory,M.plaster)
          }
          if(strip)m.box(0,y-.069,.117,sz-.41,.166,.44,ivory,M.plaster)
        }
      })
    }
    m.box(0,h,0,w+.33,.239,d+.33,ivory,M.plaster)
    m.floor(0,h+.128,0,w-.21,d-.173,roof,M.plaster)
  },angle,main)
}

function banner(m,x,z,color,name,h){
  m.box(x,h*.602,z,3.362,h*.773,.19,color,M.cloth)
  for(const s of [-1,1])m.box(x,h*(.602+s*.384),z+.025,3.648,.098,.184,steel,M.metal)
  m.at(pose(x,h*.545,z+.119,0,0,Math.PI*.5),()=>{
    letters(m,name,[0,0,0],[1,0],h*.569,1.421)
  })
  // Dotted musical quavers at the top of the red textile banner.
  for(const s of [-1,1]){
    m.ellipsoid(x+s*.491,h*.874+s*.194,z+.157,.412,.311,.043,white,M.plain,11,5)
    sheet(m,x+s*.491+.352,h*.884+s*.194,z+.152,.119,1.26,white)
  }
  m.tube([x-.15,h*.884+1.038,z+.17],[x+.843,h*.884+1.417,z+.17],.124,.116,white,M.plain,5)
}

function music(site){
  if(site.survey)return padreMusic(site)
  const {m,tree,local,part,block}=site
  if(local)m.floor(0,-.05,0,60.65,93.61,0xe5ddd4,M.tile,[0,0,17,28])
  civicBlock(site,13.07,-30,25.9,24.34,6,sand,{span:3.794,main:true})
  const wing=civicBlock(site,-20,-22,15.2,38,3,sand,{strip:true,span:3.31})
  civicBlock(site,-12.1,29,27.7,27.18,6,sand,{span:3.795})
  civicBlock(site,18.43,12.41,16.104,55.25,3,ivory,{brick:true,strip:true})
  civicBlock(site,-24,5.3,9.52,12.718,2,white,{brick:true})
  m.at(pose(9.447,0,-42.33,Math.PI),()=>{
    banner(m,0,.142,red,'CONSERVATORIO',22.37)
    m.box(-10.6,2.38,.147,8.448,3.056,.274,night,M.glass)
    for(let j=0;j<5;j++)m.box(-14.581+2*j,2.349,.318,.068,3.145,.114,blue,M.metal)
  })
  if(wing)part(-6.421,-36.933,11.771,7.92,0,m=>{
    m.box(0,4.264,0,13.781,.491,8.729,ivory,M.plaster)
    m.box(0,5.178,-3.579,14.686,1.589,1.616,copper,M.plaster)
    m.at(pose(0,5.18,-4.413,Math.PI),()=>{
      letters(m,'REAL CONSERVATORIO PROFESIONAL',[0,.335,0],[1,0],13.97,.614)
      letters(m,'DE MÚSICA JULIÁN ARCAS',[0,-.348,0],[1,0],13.846,.724)
    })
    for(const s of [-1,1])for(const t of [-1,1]){
      const u=s*5.237,v=t*3.149
      m.post(u,-.19,v,4.286,.243,ivory,M.plaster,12)
      block(-6.421+u,-36.933+v,.49,.49,4.1)
    }
  },0,local)
  for(const [a,b] of [[[-5.1,-46],[-30,-46]],[[1.65,-46],[30,-46]]])
    fence(site,a,b,night,stone,false,.362,2.417)
  for(let i=0;i<6;i++)tree(6.75,-11.2+i*6.37,i%2?'bench':'lamp',i%2?1.73:5.46,Math.PI/2)
  tree(-7.23,3.144,'palm',13.177)
  tree(-15.582,9.673,'tree',7.717)
}

export function nueva(world){
  precinct(world,conservatorio,[60,92],[13.07,-30,25.9,24.34],/conservatorio|juli.n arcas/i,49,music,{survey:[1013.27,104.82,1,-.0917],dimensions:[27,94],margin:6})
  services(world)
  const {city}=world
  if(city.map.source!=='local'&&!city.survey)return
  const m=new LandmarkMesh()
  if(city.survey)avenueGardens(world,m)
  else neighborhoodPark(world,m)
  fountain(city,m,1006,325,6.109,16)
  directionSign(city,m,1047,302,-1.62,[['ESTACIÓN',0],['CENTRO',0],['AV. PADRE MÉNDEZ',1]])
  directionSign(city,m,1352,49,-.025,[['A. DEL MEDITERRÁNEO',1],['CENTRO',-1]])
  world.attachLandmark(1173,46,m,381,744,.34)
}

export function swingSet(world,m,x,z,yaw=0,compact=false) {
  const {city}=world
  const w=compact?5.38:7.72,d=compact?4.27:5.48,post=compact?2.379:2.961
  if(!city.site(x,z,w,d,yaw,0))return
  const p=(u,v)=>offset([x,z],u,v,yaw)
  const y=city.land.base(x,z),h=(u,v)=>city.land.base(...p(u,v))-y-.026
  city.addStep(x,z,w,d,yaw,y,h)
  m.at(pose(x,y,z,yaw),()=>{
    const pt=(i,j)=>{
      const u=i*w/4,v=j*d/4
      return [u,h(u,v),v]
    }
    for(let i=-2;i<2;i++)for(let j=-2;j<2;j++)
      m.quad(pt(i,j+1),pt(i+1,j+1),pt(i+1,j),pt(i,j),0xb85749,M.rubber)
    m.tube([-post-.28,2.77,0],[post+.28,2.77,0],.109,.109,0xec992f,M.metal,9)
    for(const s of [-1,1]){
      const u=s*post
      for(const t of [-1,1]){
        const v=1.38*t
        m.tube([u,h(u,v)-.083,v],[u,2.79,0],.108,.108,0x217690,M.metal,8)
        city.prop('wall',...p(u,v),0,.111,2)
      }
    }
  })
  const span=compact?1.041:1.38
  hangSwings(world,parkSwing,x,y+2.77,z,yaw,[-span,span])
}
export function playTower(city,m,x,z,yaw=0) {
  if(!city.site(x,z,6.32,10.328,yaw,0))return
  const p=(u,v)=>offset([x,z],u,v,yaw)
  const y=city.land.base(x,z)
  m.at(pose(x,y,z,yaw),()=>{
    m.floor(0,-.01,0,7.423,10.73,0x4ca193)
    m.post(0,.002,2.9,.012,1.975,0xd78d40,M.plain,21)
    m.post(0,.003,-2.116,.01,2.8,azure,M.plain,20)
    m.box(0,1.847,-1,2.34,.138,2.24,0xc39357,M.plaster)
    m.post(0,3.825,-1,.91,1.95,coral,M.metal,8,.112)
    for(const s of [-1,1]){
      for(const d of [-1,1]) {
        m.post(s,-.15,-1+d,4.23,.094,0xd99538,M.metal,7)
        m.tube([s*.674,1.86,-2],[s*.671,.102,-4.334],.056,.056,ivory,M.metal,6)
      }
      m.box(1.055*s,2.525,-1,.119,1.137,2.08,0xecd553,M.plaster)
      m.ellipsoid(s*1.129,2.55,-.953,.045,.367,.367,0xe7643e,M.plain,9)
    }
    for(let i=0;i<7;i++)m.box(0,.17+i*.26,-4.127+i*.311,1.27,.064,.337,0xe1b365)
    slide(m,0,1.901,.089,4.169,0,coral)
    city.solid(x,z,2.08,4.03,yaw,3.74)
    city.solid(...p(0,3.05),1.31,2.06,yaw,1.44)
  })
}
export function neighborhoodPark(world,m){
  const {city}=world
  fountain(city,m,1218,-109,4.03,12)
  fountain(city,m,1177,75,2.7,8)
  const a=[1289,-146],b=[1220,-109]
  for(let i=0;i<14;i++){
    const q=i*TAU/14
    const x=b[0]+Math.cos(q)*14.4,z=b[1]+Math.sin(q)*13.03
    plant(city,x,z,'bench',1.8,q+Math.PI*.5)
    plant(city,x+Math.cos(q)*4.641,z+Math.sin(q)*4.641,i%2?'palm':'tree',8.331+i%4)
  }
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const z=62+i*10.4,x=1177+s*11.37
    plant(city,x,z,i%2?'tree':'palm',6.82+i*.98)
    if(i%2!==0)plant(city,x-2.389*s,z+1,'bench',1.8,Math.PI*.5*s)
  }
  playTower(city,m,1184,95,.044)
  playTower(city,m,1281,-156,-.423)
  swingSet(world,m,1297,-133,-.169)
  playTower(city,m,1271,-133,-.513)
  swingSet(world,m,1298,-167,.2)
  swingSet(world,m,1217,-145,.022)
  path(city,m,[1196,-83],[1206,-100],3.7)
  path(city,m,[1220,-126],[1219,-166],4.24)
  path(city,m,[1232,-102],[1260,-102],3.7)
  path(city,m,[1192,-86],[1201,-165],2.78)
  path(city,m,[1197,-165],[1246,-146],3.8)
  path(city,m,[1260,-102],[1307,-114],3.01)
  path(city,m,[1307,-114],[1310,-166],3.27)
  for(const [x,z,r,d] of [[1212,-159,5.25,4.27],[1194,-141,4.65,7.35],[1243,-87,6.29,5.115],
    [1234,-138,7.16,4.192],[1230,-161,5.87,8.781],[1271,-115,5.018,3.211],[1300,-119,5.061,4.485],
    [1275,-170,6.112,3.73],[1183,106,4.863,2.58],[1190,-99,3.31,6.84]])ovalBed(city,m,x,z,r,d,.24,1)
  for(let i=0;i<8;i++){
    plant(city,1267+i*6.28,-114-i,'palm',7.016+1.48*(i%3))
    plant(city,1270+i*5.61,-177-i,'tree',7.85+i*.16)
    plant(city,1199+i*5.472,-151-4.1*(i%3),'tree',6.76+i*.277)
    plant(city,1197+i*6.388,-79.77,i%2?'lamp':'tree',7)
    if(i%2===0)plant(city,1315-i*.92,-120-i*7.58,'tree',7.16)
    plant(city,1273+i*5.24,-134.31-i,'bench',1.78,-.19)
  }
  for(const [x,z] of [[1269,-125],[1291,-124],[1309,-152],[1272,-160],[1214,-116],[1198,-130],[1237,-114]])plant(city,x,z,'lamp',6.47)
  const x=a[0]+2,z=a[1]+33.05
  if(city.site(x,z,5.26,.431,-.2,0)){
    m.at(pose(x,city.land.base(x,z),z,-.2),()=>{
      for(const s of [-1,1])m.post(s*2.238,-.224,0,2.286,.077,night,M.metal,6)
      m.box(0,1.417,0,4.831,1.208,.152,0x276252,M.plaster)
      letters(m,'NUEVA ANDALUCÍA',[0,1.606,.085],[1,0],4.572,.486)
      letters(m,'PARQUE DE SAN ISIDRO',[0,1.151,.085],[1,0],4.425,.316)
    })
  }
}

export function entrySign(m,x,z,title,subtitle,color,w=8.036,y=3.62){
  const n=Math.max(2,Math.floor(w/1.94))
  m.at(pose(x,0,z,0),()=>{
    m.box(0,1.576,.098,w*.841,3.349,.221,night,M.glass)
    for(let i=0;i<=n;i++)m.box((i/n-.5)*w*.823,1.52,.244,.092,3.192,.076,steel,M.metal)
    for(const s of [-1,1]) {
      m.box(s*w*.44,1.638,.125,.344,3.399,.347,ivory,M.plaster)
      m.box(s*.129,1.116,.312,.063,.527,.12,white,M.metal)
    }
    m.box(0,y,-.021,w+1.23,.161,3.982,ivory,M.plaster)
    m.box(0,y+.406,1.797,w,.112+(subtitle?1.235:.921),.381,color,M.plaster)
    letters(m,title,[0,y+(subtitle?.559:.431),2.011],[1,0],w-.231,.721)
    if(subtitle)letters(m,subtitle,[0,y+.052,2.01],[1,0],w-.545,.378,ivory)
    for(const s of [-1,1])m.box(s*w*.306,y-.106,1.246,1.284,.087,.338,0xffe6cc,M.lamp)
  })
}

function services(world) {
  const east=-Math.PI*.5
  precinct(world,[1445.51,-62,east],[54,33],[0,0,49.05,29.3],/polic.a|comisar.a/i,null,site=>{
    civicBlock(site,0,0,49.05,29.3,6,white,{brick:true,trim:night,span:3.631,main:true})
    entrySign(site.m,-2.729,14.61,'POLICÍA NACIONAL','COMISARÍA PROVINCIAL DE ALMERÍA',0x1b3c70,12.79)
    for(const s of [-1,1]){
      const x=-2.729+s*5.569
      site.m.post(x,.1,16.33,9.189,.068,ivory,M.chrome,6)
      const palette=s===1?[0x177048,white,0x177048]:[red,0xf6c02f,red]
      for(let j=0;j<3;j++)sheet(site.m,x+1.031,8.925-j*.457,16.337,2.023,.46,palette[j],M.cloth)
      for(let j=0;j<3;j++)site.tree(s*(12.42+4.684*j),17.81,j===1?'palm':'tree',8.221)
    }
  })
  precinct(world,[1450,2,east],[43,24],[0,0,39.738,21.21],/almer.a este|centro.*salud/i,null,site=>{
    civicBlock(site,0,0,39.738,21.21,2,0xf6e8d0,{strip:true,trim:0x326546,main:true})
    entrySign(site.m,1.55,10.629,'CENTRO DE SALUD ALMERÍA ESTE','SERVICIO ANDALUZ DE SALUD',0x12624a,11.76)
    const m=site.m
    m.box(-6.799,5.668,10.751,1.991,.653,.181,0x1b9b66,M.plaster)
    m.box(-6.798,5.668,10.743,.673,2.006,.189,0x1b9b66,M.plaster)
    for(const u of [-12.663,15.137])site.tree(u,12.134,'tree',6.912)
  })
  precinct(world,[1449.1,-130,east],[38,27],[0,0,32.61,21.72],/vecinal|municipal|andaluc.a/i,null,site=>{
    civicBlock(site,0,0,32.61,21.72,2,0xefd263,{trim:night,main:true})
    entrySign(site.m,0,10.862,'CENTRO VECINAL NUEVA ANDALUCÍA','AYUNTAMIENTO DE ALMERÍA',0xde812b,13.21)
    for(const u of [-13,-9,10,14])site.tree(u,13.12,'palm',8.771)
  })
  if(world.city.map.source!=='local')return
  precinct(world,[1119,92,-.041],[59,77],[0,21,48.282,17.724],/ciudad de almer.a/i,null,site=>{
    civicBlock(site,0,21,48.282,17.724,3,ivory,{brick:true,main:true})
    civicBlock(site,-18.46,-5.27,12.877,32.441,3,ivory,{brick:true})
    civicBlock(site,17.876,-11.721,14.132,23.72,1,sand)
    fence(site,[-29,-38.5],[-3.19,-38.5],0x27586a)
    fence(site,[3.19,-38.5],[29,-38.5],0x27586a)
    site.m.at(pose(0,0,-38.5,Math.PI),()=>{
      for(const s of [-1,1])masonry(site.m,s*3.272,-.128,0,.423,3.397,.634,white,M.brick,3.667)
      site.m.box(0,3.2,0,9.644,1.217,.659,blue,M.metal)
      letters(site.m,'CIUDAD DE ALMERÍA',[0,3.231,.352],[1,0],9.268,.816)
    })
    for(let i=0;i<5;i++)site.tree(-19.33+10.36*i,-29.263,'tree',8.28+i*.211)
  })
}

function padreMusic(site){
  const {m,point:p,block,tree,city}=site
  const visit=city.entrances.get(49)
  Object.assign(visit,{p:p(0,0),access:[1001.1,38.39],face:p(-5.4,-42),pitch:-.212,
    carAccess:p(-10,-65.91),roadside:[...p(-5.4,-45.78),-.256]})
  // Narrow forecourt between the church and the passage to the north.
  m.floor(-1,-.05,0,24.7,93.63,0xe6d9c2,M.tile,[0,0,8,27])
  civicBlock(site,4.846,-38.111,12.58,16.486,6,sand,{span:2.762,main:true})
  civicBlock(site,5.046,-17.69,12.077,24.21,3,sand,{strip:true,span:3.34})
  civicBlock(site,2.211,10.452,18.723,31.25,4,ivory,{brick:true,strip:true})
  civicBlock(site,.19,36.443,22.94,19.451,6,sand,{span:3.632})
  civicBlock(site,-13.6,-16.46,5.443,27.965,2,sand,{strip:true})
  m.at(pose(3.627,0,-46.589,Math.PI),()=>{
    banner(m,0,.199,red,'CONSERVATORIO',22.153)
    m.box(-4.063,1.754,.119,5.513,3.349,.214,0x293f4b,M.glass)
    for(let i=0;i<5;i++)m.box(-6.48+i*1.229,1.722,.269,.079,3.28,.116,blue,M.metal)
  })
  // Full-width, legible canopy. Its inner pair of posts flank the path.
  m.at(pose(-6.234,0,-43.996,Math.PI),()=>{
    m.box(0,4.524,0,10.388,.518,7.144,ivory,M.plaster)
    m.box(0,5.316,3.07,10.939,1.72,1.04,copper,M.plaster)
    letters(m,'REAL CONSERVATORIO',[0,5.706,3.61],[1,0],10.633,.772)
    letters(m,'DE MÚSICA JULIÁN ARCAS',[0,4.988,3.61],[1,0],10.583,.635)
    for(const s of [-1,1])for(const t of [-1,1]){
      const u=s*4.452-(s>0&&t<0?2.16:0),v=t*2.628
      m.post(u,-.19,v,4.615,.263,ivory,M.plaster,12)
      block(-6.234-u,-43.996-v,.556,.556,4.612)
      m.box(u*.523,4.225,v*.801,1.913,.093,.373,0xfff0d7,M.lamp)
    }
  })
  for(let i=0;i<5;i++)tree(-8.426,-33.95+5.73*i,i%2?'bench':'lamp',i%2?1.66:5.7,Math.PI/2)
  tree(-10.14,-35.371,'palm',10.672)
  tree(-12.72,-43.49,'palm',12.46)
  for(const a of [-12.22,8.231])tree(a,-49.274,'lamp',6.279)
  for(const s of [-1,1])fence(site,[s*3.743-5.627,-49],[s>0?10.94:-14.36,-49],night,stone,false,.362,2.417)
}

function avenueGardens(world,m){
  const {city}=world
  const x=1311,z=-134.219
  const sign=(u,v,title,two,w=5.32)=>{
    m.at(pose(u,city.land.base(u,v),v,.021),()=>{
      for(const s of [-1,1])m.post(s*(w*.44),-.305,0,2.591,.077,night,M.metal,6)
      m.box(0,1.619,0,w,1.291,.175,0x25604d,M.plaster)
      letters(m,title,[0,1.851,.094],[1,0],w-.231,.622)
      letters(m,two,[0,1.34,.094],[1,0],w-.333,.374)
    })
  }
  sign(x,-122.782,'NUEVA ANDALUCÍA','PARQUE DE SAN ISIDRO',6.54)
  for(let i=0;i<12;i++){
    const u=1287.52+10.641*i
    if(i>4)plant(city,u,-126.44,i%2?'tree':'palm',7.4+i%4)
    if(i%3===0)plant(city,u,-142.87,'lamp',5.64)
    if(i%2!==0)plant(city,u,-124.887,'bench',1.8,.021)
    if(i%2===0)plant(city,u,-140.71,'bench',1.8,Math.PI+.021)
  }
  swingSet(world,m,1328,-133.5,.146)
  plant(city,1333.08,-129.789,'tree',8.55)
  playTower(city,m,1316,-135.761,-.193)
  playTower(city,m,1390.61,-134.883,-.141)
  path(city,m,[1288,-132],[1411,-131],3.71)
  ovalBed(city,m,1382.12,-140.78,7.11,2.771,-.05,1)
  for(const [u,v] of [[1218,-109],[1177,75]]){
    fountain(city,m,u,v,u>1200?3.18:2.284,10)
    for(let j=0;j<6;j++){
      const a=j*TAU/6
      plant(city,u+Math.cos(a)*7.63,v+Math.sin(a)*7.14,'bench',1.8,a+Math.PI*.5)
    }
  }
  for(let j=0;j<11;j++)plant(city,1152+j*13.187,69.21,j%2?'tree':'palm',6.82+j*.375)
}
