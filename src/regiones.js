import { parroquia, luz } from './iglesias-regiones.js'
import { regionalMarket } from './mercado-regiones.js'
import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { arcadeTop, masonry } from './architecture.js'
import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { bars, precinct, sheet } from './precinct.js'
import { iglesiaIsidro, mercadoRegiones } from './regiones-plan.js'
import { civicBlock } from './nueva.js'
import { plant, ovalBed } from './landscape.js'

const lime=0xfffaeb,white=0xfaf6eb,butter=0xe7d0ac,sand=0xd4b68f,wood=0x6a4431
const plinth=0xba916e,green=0x345949,blue=0x256497,iron=0x3a4143,brass=0xb39751

function cap(m,x,y,z,r,h,c=white){
  const n=28,div=10
  const p=(j,i)=>{
    const a=TAU*j/n,b=i/div*Math.PI/2
    return [x+r*Math.cos(a)*Math.cos(b),y+h*Math.sin(b),z+r*Math.sin(a)*Math.cos(b)]
  }
  m.post(x,y-.093,z,.24,r+.099,butter,M.plaster,n)
  for(let i=0;i<div;i++)for(let j=0;j<n;j++){
    if(i===div-1)m.tri(p(j,i),p(j,i+1),p(j+1,i),c,M.plaster)
    else m.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),c,M.plaster)
  }
}
function windowGrille(m,x,y,z,w=1.42,h=1.87){
  sheet(m,x,y-.133,z,w+.241,h+.218,butter,M.plaster)
  sheet(m,x,y,z+.016,w,h,0x39464b,M.glass)
  sheet(m,x,y,z+.044,.049,h,green)
  m.box(x,y-.097,z+.14,w+.394,.116,.374,sand,M.marble)
  m.at(pose(x,y,z+.169,0),()=>bars(m,w,0,0,h,iron,.172))
}
function arcade(m,w,n,r,y,h,depth,c,foot,trim=c){
  const step=w/n,pillar=step-2*r
  for(let i=0;i<n;i++){
    const x=(i+.5-.5*n)*step
    arcadeTop(m,x,y,depth*.5,r,h,depth,.117,c,trim,18)
    m.at(pose(x,0,0,Math.PI),()=>arcadeTop(m,0,y,depth*.5,r,h,0,.108,c,trim,18))
  }
  for(let i=0;i<=n;i++){
    const u=(i-.5*n)*step
    m.box(u,h*.5-.098,0,pillar,h+.196,depth,c,M.plaster)
    m.box(u,.396,0,pillar+.025,.947,depth+.079,plinth,M.plaster)
    m.box(u,y-.047,0,pillar+.156,.148,depth+.138,trim,M.plaster)
    foot(u,pillar,depth,h)
  }
  m.box(0,h,0,w+pillar+.057,.138,depth+.189,white,M.plaster)
}
function market(site){
  if(site.survey)return regionalMarket(site,cap,arcade)
  const {m,block,tree,local}=site
  const w=19.84,d=18.896
  block(0,-d+2.49,w*2,4.984,4.42)
  m.box(0,1.98,-d+2.49,w*2,4.95,4.982,lime,M.plaster)
  m.floor(0,-.013,0,w*2,d*2,0xe3d3be,M.tile,[0,0,13,13])
  m.box(0,4.561,-16.518,40.324,.257,5.092,sand,M.plaster)
  for(let j=-4;j<=4;j++)windowGrille(m,j*4,1.243,-13.864)
  for(const s of [-1,1]){
    block(s*17.532,0,4.576,37.868,4.82)
    m.box(s*17.532,1.866,0,4.576,5.578,37.866,lime,M.plaster)
    m.box(s*14.564,4.393,0,10.821,.364,37.432,butter,M.plaster)
    m.box(s*14.563,4.635,0,10.908,.113,37.376,0xbf7652,M.plaster)
    m.at(pose(s*10.476,0,0,s*Math.PI/2),()=>{
      arcade(m,28.105,7,1.651,2.218,4.156,.681,lime,
        (x,b,d,h)=>block(s*10.476,s*x,d,b,h),butter)
      for(let j=-3;j<=3;j++){
        m.box(j*4.012,1.367,-4.731,2.305,2.75,.31,green,M.metal)
        for(let i=0;i<8;i++)sheet(m,j*4.012,1.081+i*.184,-4.545,2.207,.027,iron)
        m.box(j*4.012,2.933,-4.432,2.673,.241,.888,0xb56844,M.plaster)
        letters(m,String(j+4+(s>0?7:0)),[j*4.012,3.376,-4.532],[1,0],.671,.557,blue)
      }
    })
    block(s*13.527,16.573,12.51,4.83,6.34)
    m.box(s*13.523,2.517,16.639,12.546,5.953,4.874,lime,M.plaster)
    m.box(s*13.533,.31,19.112,12.556,1.092,.157,plinth,M.plaster)
    m.box(s*13.543,5.517,16.673,12.775,.222,5.181,butter,M.plaster)
    for(let i=0;i<3;i++)windowGrille(m,s*(9.535+3.683*i),1.458,19.138,1.744,2.091)
    m.box(s*15.476,5.902,14.864,8.107,1.437,8.158,lime,M.plaster)
    m.box(s*15.476,6.594,14.864,8.466,.224,8.493,sand,M.plaster)
    cap(m,s*15.476,6.725,14.864,3.624,2.561)
  }
  m.at(pose(0,0,d-.659,0),()=>{
    arcade(m,14.322,3,1.879,2.417,5.133,1.934,lime,(x,b,d,h)=>block(x,18.238,b,d,h),white)
    for(const s of [-1,1]){
      m.at(pose(s*4.771,0,.584,0),()=>bars(m,3.741,0,0,2.884,iron,.144))
      block(s*4.77,18.831,3.739,.066,2.74)
      for(let j=0;j<2;j++) {
        const u=(j?2.54:6.84)*s
        m.box(u,2.711,1.237,.239,.458,.239,0xf3b24a,M.lamp)
        m.post(u,2.965,1.237,.176,.26,iron,M.metal,6,.116)
      }
    }
    m.box(0,5.981,0,16.37,1.721,2.011,lime,M.plaster)
    m.box(0,6.924,0,16.72,.221,2.431,butter,M.plaster)
    letters(m,'CENTRO VECINAL DE REGIONES',[0,5.858,1.026],[1,0],15.54,.897,0x355460)
  })
  if(local){
    tree(-7.215,-9.484,'palm',10.22)
    tree(7.115,-9.73,'palm',10.82)
    for(let i=-1;i<=1;i++)for(const s of [-1,1])tree(8.421*s,i*5.882,'bench',1.8,s*Math.PI/2)
  }
}

function plaza(city,m,x,z,r=3.463){
  const y=city.land.base(x,z)
  city.prop('wall',x,z,0,r,.876)
  m.at(pose(x,y,z),()=>{
    for(const [h,dy,dr,c] of [[-.27,.598,.203,sand],[.294,.441,.08,lime],[.694,.154,.206,butter],[.849,.038,-.18,0x45949a]])
      m.post(0,h,0,dy,r+dr,c,h>.84?M.water:M.marble,54)
    const p=(a,h,d=r+.108)=>[Math.cos(a)*d,h,Math.sin(a)*d]
    for(let i=0;i<72;i++){
      const a=i/72*TAU,b=a+TAU/72
      const u=p(a,.493),v=p(b,.493)
      m.quad(u,p((a+b)/2,.713,r+.114),v,p((a+b)/2,.314,r+.114),i%2?blue:0xd19a44,M.plaster)
      if(i%6)continue
      const pt=t=>p(a,.908+3.516*t*(1-t),r-.166-t*r*.611)
      for(let j=0;j<8;j++)m.tube(pt(j/8),pt((j+1)/8),.025,.023,0xc0e6f4,M.jet,5,false)
    }
    m.post(0,.881,0,.554,.718,butter,M.marble,24,.378)
    m.post(0,1.389,0,.254,.413,white,M.marble,26,1.088)
    m.post(0,1.63,0,.148,1.137,sand,M.marble,30)
    m.post(0,1.775,0,.021,1.046,0x63b5c3,M.water,30)
    m.post(0,1.81,0,.827,.076,0xa7ddf1,M.jet,9,.163)
  })
}

function cross(m,x,y,z,size,c=iron) {
  m.box(x,y+size*.5,z,size*.063,size,size*.078,c,M.metal)
  m.box(x,y+size*.716,z,size*.584,size*.066,size*.075,c,M.metal)
}
function gate(m,w,base,top){
  const spring=top-w*.5-.614
  m.box(0,(spring+base)*.5,.146,w,spring-base,.246,wood,M.plaster)
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const y=base+(spring-base)*(.125+.25*i)
      for(const j of [1,3])m.box(s*j*w*.124,y,.289,w*.172,(spring-base)*.181,.119,0x84553a,M.plaster)
    }
    m.box(s*w*.548,spring*.5,.204,w*.125,spring,.588,sand,M.plaster)
    m.box(s*w*.553,spring,.278,w*.165,.224,.651,white,M.marble)
    m.ellipsoid(.19*s,base+1.231,.395,.077,.096,.07,brass,M.metal)
  }
  for(let i=0;i<18;i++){
    const p=j=>[Math.cos(j*Math.PI/18)*w*.5,spring+Math.sin(j*Math.PI/18)*w*.5,.192]
    m.tri([0,spring,.192],p(i),p(i+1),wood)
    if(i%3===0)m.tube([0,spring,.214],p(i),.053,.052,0xb07644,M.plaster,5)
  }
  arcadeTop(m,0,spring,.413,w*.5,top,.298,.369,lime,butter,22)
}

function bellTower(m,x,z){
  m.at(pose(x,0,z),()=>{
    const r=2.312
    m.box(0,7.856,0,4.646,17.334,4.619,lime,M.plaster)
    for(const h of [.46,9.744,13.977,16.528])m.box(0,h,0,4.848,.222,4.818,h<1?plinth:butter,M.plaster)
    for(const s of [-1,1])for(const t of [-1,1])m.box(2.034*s,18.127,t*2.035,.584,3.346,.587,lime,M.plaster)
    for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
      arcadeTop(m,0,18.048,r,1.741,20.176,.566,.11,lime,white,16)
      for(let j=0;j<2;j++) {
        const u=(j-.5)*1.31
        sheet(m,u,12.026,r+.021,.452,1.629,0x605447)
        sheet(m,u,14.495,r+.028,.549,1.637,butter,M.plaster)
      }
      m.box(0,20.189,r-.114,5.19,.224,.729,butter,M.plaster)
    })
    m.box(0,18.569,0,3.821,.173,.242,wood,M.plaster)
    m.post(0,17.154,0,1.476,.879,0x7d6142,M.metal,13,.29)
    m.post(0,17.098,0,.122,.946,brass,M.metal,14)
    m.post(0,16.828,0,.425,.107,iron,M.metal,6)
    m.box(0,20.449,0,4.592,.559,4.61,lime,M.plaster)
    cap(m,0,20.726,0,2.053,1.799)
    cross(m,0,22.335,0,2.446)
  })
}

function isidro(site){
  if(site.survey)return parroquia(site,cap,cross)
  const {m,block,part,tree}=site
  block(0,0,15.891,26.714,12.267)
  m.box(0,4.137,0,15.891,10.544,26.714,lime,M.plaster)
  m.box(0,9.826,0,9.774,3.241,26.52,lime,M.plaster)
  m.box(0,11.519,0,10.119,.303,26.953,butter,M.plaster)
  m.post(0,11.47,-5.319,1.792,5.293,lime,M.plaster,16)
  cap(m,0,13.184,-5.319,5.316,4.67)
  m.post(0,17.647,-5.319,.966,.628,butter,M.plaster,8)
  cross(m,0,18.588,-5.319,1.872)
  for(const s of [-1,1]){
    m.box(s*5.916,4.704,13.447,.571,9.564,.891,butter,M.plaster)
    m.box(s*5.917,9.337,13.477,.879,.191,1.243,white,M.plaster)
    m.box(s*7.755,.176,0,.531,1.628,26.988,plinth,M.plaster)
    m.at(pose(s*7.95,0,0,-s*Math.PI/2),()=>{
      for(let i=-2;i<=2;i++)windowGrille(m,i*4.851,5.016,.031,1.449,2.218)
    })
    m.tri([0,13.872,13.592],[s*7.65,9.392,13.592],[0,9.392,13.592],lime,M.plaster)
    m.tube([0,13.867,13.722],[s*7.829,9.401,13.722],.221,.221,butter,M.plaster,6)
    part(s*15.246,-5.916,14.412,14.327,5.285,g=>{
      g.box(0,2.493,0,14.411,5.481,14.31,lime,M.plaster)
      g.box(0,5.27,0,14.712,.179,14.674,butter,M.plaster)
      for(let i=-1;i<=1;i++)windowGrille(g,4.021*i,1.482,7.197)
    })
    tree(s*9.161,12.833,'palm',10.98)
    tree(s*16.488,9.826,'tree',7.23)
  }
  m.at(pose(0,0,13.466),()=>{
    gate(m,4.273,.213,6.945)
    m.ellipsoid(0,9.065,.149,1.318,1.318,.186,butter,M.marble,18,8)
    m.ellipsoid(0,9.065,.338,.965,.965,.069,iron,M.glass,18,7)
    for(let j=0;j<6;j++){
      const a=TAU*j/6
      m.tube([0,9.066,.432],[.971*Math.cos(a),9.065+.971*Math.sin(a),.432],.047,.047,white,M.plaster,5)
    }
    cross(m,0,13.777,.238,2.15)
    for(let i=0;i<2;i++){
      m.box(0,.044+.064*i,.862-.424*i,5.237,.162+.128*i,.472,white,M.marble)
      site.step(0,14.328-.424*i,5.237,.477,.134+.129*i)
    }
    letters(m,'SAN ISIDRO LABRADOR',[0,7.216,.127],[1,0],9.678,.659,0x825c40)
  })
  part(14.03,5.524,4.695,4.69,23,m=>bellTower(m,0,0))
}

function ermita(site){
  if(site.survey)return luz(site,cap,cross)
  site.block(0,0,6.51,7.14,6.09)
  const {m}=site
  m.box(0,2.382,0,6.503,5.62,7.12,white,M.plaster)
  m.box(0,.224,0,6.542,1.126,7.27,blue,M.plaster)
  m.box(0,5.23,0,6.842,.236,7.425,blue,M.plaster)
  cap(m,0,5.318,0,2.714,1.911,white)
  m.post(0,7.209,0,.313,.288,blue,M.plaster,8)
  cross(m,0,7.442,0,1.25)
  m.at(pose(0,0,3.575),()=>{
    gate(m,1.902,0,3.886)
    bars(m,2.002,.506,.063,2.37,iron,.161)
    m.at(pose(0,3.412,1.122,.013,.326),()=>{
      for(let j=-10;j<=10;j++)m.box(j*.178,0,0,.159,.137,2.045,j%2?0xa64e38:0xbd593b,M.plaster)
    })
    m.box(0,4.646,.107,5.147,.604,.293,blue,M.plaster)
    letters(m,'VIRGEN DE LA LUZ',[0,4.644,.269],[1,0],4.979,.446)
  })
}

function cruzRoja(site){
  const {m,tree}=site
  civicBlock(site,0,0,34,24,4,0xe3c7a6,{main:true,trim:0x9a704a,span:3.154})
  m.box(0,1.57,12.328,8.231,3.44,.764,0x354a53,M.glass)
  for(const s of [-1,1])m.box(s*2.013,1.685,12.71,.075,3.126,.141,white,M.metal)
  m.box(0,3.712,12.766,12.654,.361,2.126,white,M.plaster)
  m.box(0,4.793,13.18,19.624,1.991,.416,white,M.plaster)
  const red=0xc8272b
  m.box(-8.072,4.818,13.415,1.471,.448,.118,red)
  m.box(-8.072,4.818,13.415,.448,1.471,.117,red)
  letters(m,'HOSPITAL CRUZ ROJA',[1,4.806,13.417],[1,0],16.523,1.395,red)
  for(const u of [-12.787,13.295])tree(u,14.861,'tree',7.967)
}

export function sanIsidro(world){
  const {city}=world
  precinct(world,mercadoRegiones,[40,39],[0,0,39.68,37.792],/regiones|mercado|abastos/i,50,market,{survey:[1132.608,-410.567,1,-1.7058],dimensions:[27,64],margin:6.11})
  precinct(world,iglesiaIsidro,[50,29],[0,0,15.891,26.714],/isidro|parroquia/i,55,isidro,{distance:890,survey:[1181.82,-496.655,1,-.1371]})
  precinct(world,[1061,-432,1.75],[38,31],[0,0,34,24],/cruz roja/i,null,cruzRoja)
  precinct(world,[1033,-339,1.884],[7,8],[0,0,6.51,7.14],/ermita|luz/i,56,ermita,{survey:[1033.27,-338.797,1,2.9784]})
  if(city.map.source!=='local')return
  const m=new LandmarkMesh()
  plaza(city,m,1158,-414)
  for(let i=0;i<10;i++){
    if(i===4)continue
    const a=TAU*i/10+.22
    const px=1158+Math.cos(a)*12.38,pz=-414+Math.sin(a)*16.42
    plant(city,px,pz,i%2?'palm':'tree',i%2?9.83:7.17)
    plant(city,1158+Math.cos(a)*9.67,-414+Math.sin(a)*11.827,'bench',1.8,a+Math.PI/2)
  }
  for(const [x,z] of [[1151,-430],[1161,-396],[1168,-433],[1148,-396],[1170,-412]])plant(city,x,z,'lamp',6.27)
  for(const [x,z] of [[1177,-437],[1174,-456],[1152,-465],[1204,-471],[1163,-403]])ovalBed(city,m,x,z,3.42,1.81,-.206,1)
  world.attachLandmark(1156,-431,m,84,431,.337)
}
