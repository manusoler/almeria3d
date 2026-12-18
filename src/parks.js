import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, random, TAU, offset, mix } from './math.js'
import { letters } from './lettering.js'
import { playPark } from './familias.js'
import { andarax } from './andarax.js'
import { masonry } from './architecture.js'

const ivory=0xf5ebca,red=0xc93836,cyan=0x187cac,wood=0x925c39,teak=0xc58951
const steel=0x93a2a3,orange=0xe6a232,dark=0x343936,purple=0xb5436c

export function slide(m,x,y,z,len,direction,paint){
  const n=20
  m.at(pose(x,0,z,direction),()=>{
    const p=(u,t,v=0)=>[u,.398+(y-.398)*(.5+.5*Math.cos(t*Math.PI))+v,t*len]
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n
      m.quad(p(-.61,a),p(.61,a),p(.61,b),p(-.61,b),0xc4cccc,M.chrome)
      for(const s of [-1,1]){
        m.quad(p(s*.62,a),p(s*.62,b),p(s*.676,b,.39),p(s*.676,a,.39),paint,M.metal)
        m.tube(p(s*.672,a,.388),p(s*.676,b,.388),.064,.064,ivory,M.metal,5,false)
      }
    }
    for(const t of [.2,.45,.73,.96]){
      const [u,h,v]=p(0,t)
      m.post(u,-.19,v,h+.19,.093,steel,M.metal,6)
    }
  })
}
function castle(city,m){
  const x=1686,z=1044,y=city.land.base(x,z)
  city.prop('wall',x,z,0,17.4,4.7)
  const grass=[0x629e49,0x679c45,0x6a9c46]
  m.at(pose(x,y,z),()=>{
    m.post(0,-.52,0,.485,22.94,0x9ca050,M.plaster,56)
    const p=(i,t)=>{
      const r=20-t*10.4,a=TAU*i/52
      return [Math.sin(a)*r,-.219+4.83*(.5-.5*Math.cos(t*Math.PI)),Math.cos(a)*r]
    }
    for(let i=0;i<52;i++)for(let j=0;j<10;j++){
      const a=j/10,b=(j+1)/10
      m.quad(p(i,a),p(i+1,a),p(i+1,b),p(i,b),grass[(i+j)%3],M.grass)
    }
    m.post(0,4.31,0,.281,9.74,0x77a951,M.grass,42)
    for(let i=0;i<4;i++){
      const t=(i-1.5)*.49
      slide(m,Math.sin(t)*8.71,4.86,Math.cos(t)*8.71,12.12,-t,[cyan,red,orange,cyan][i])
    }
    for(let i=0;i<5;i++){
      const a=(i-2)*.49
      m.at(pose(Math.sin(a)*8.65,4.48,Math.cos(a)*8.65,-a),()=>{
        masonry(m,0,-.35,0,2.19,3.54,2.15,0xf0cd91,M.plaster)
        m.box(0,2.978,0,2.4,.51,2.374,steel,M.metal)
        for(let j=-1;j<=1;j++){
          m.box(j*.872,3.432,1,.48,.452,.51,0xb6b8ad,M.plaster)
          m.box(j*.872,3.432,-1,.48,.452,.51,0xb6b8ad,M.plaster)
        }
        m.box(0,1.33,1.121,.651,1.41,.148,0x473b32,M.rubber)
        m.post(0,3.241,0,2.101,.043,steel,M.metal,5)
        m.tri([0,5.34,0],[0,4.577,0],[1.29,4.973,-.34],i%2?red:cyan,M.cloth)
      })
    }
    for(const t of [-1,1]) {
      m.box(3.49*t,5.34,1.576,6.052,2.32,1.747,0xc0a171,M.plaster)
      for(let j=-2;j<=2;j++)m.box(3.49*t+j*1.234,6.822,1.583,.588,.734,1.67,steel,M.plaster)
    }
    // Sun shades above the play area.
    for(const s of [-1,1]){
      const poles=[[s*15.3,1,7.44],[s*18.6,14,7.89],[s*8.46,18,6.01],[s*7.26,9,7.291]]
      for(const [u,v,h] of poles)m.post(u,-.263,v,h+.3,.085,steel,M.metal,6)
      const p=([u,v,h])=>[u,h,v]
      for(let i=0;i<4;i++)m.tri(p(poles[i]),p(poles[(i+1)%4]),[s*12.32,6.44,11.31],s===1?0xeca44b:ivory,M.cloth)
    }
  })
}

function seaPlay(city,m){
  const x=1760,z=1035,y=city.land.base(x,z)
  city.prop('wall',x,z,0,3.71,13)
  m.at(pose(x,y,z),()=>{
    m.post(0,-.544,3,.49,20.78,0x3c9fbc,M.plaster,42)
    for(let j=0;j<6;j++){
      m.post(0,j*1.54-.25,0,1.564,3.48-.184*j,j%2?red:ivory,M.metal,16,3.296-.184*j)
    }
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      m.at(pose(0,0,0,a),()=>{
        m.box(0,4.54,3.036,1.288,2.231,.228,0x1e363e,M.plaster)
        m.box(0,10.36,2.039,1.589,2,.271,0x405e60,M.glass)
        m.post(.864,9.27,2.12,2.14,.097,ivory,M.metal,6)
      })
    }
    m.post(0,8.921,0,.443,3.392,steel,M.metal,20)
    m.post(0,11.278,0,1.472,2.69,red,M.metal,12,.432)
    m.post(0,12.6,0,.564,.153,plateColor,M.metal)
    for(let i=0;i<24;i++){
      const a=i*TAU/24
      const p=t=>[Math.cos(t)*3.236,10.324,Math.sin(t)*3.236]
      m.post(p(a)[0],9.31,p(a)[2],1.037,.044,ivory,M.metal,5)
      m.tube(p(a),p(a+TAU/24),.057,.057,ivory,M.metal,5,false)
    }
    for(const s of [-1,1]){
      slide(m,0,4.37,0,13.2,s*.79,s===1?red:orange)
      const [a,b]=offset([x,z],0,7.9,s*.79)
      city.solid(a,b,1.197,9.56,s*.79,3.8)
    }
  })
  const a=1782,b=1060
  city.solid(a,b,13.76,4.53,.163,2.9)
  m.at(pose(a,y,b,.163),()=>{
    m.box(-1,.739,0,12.24,1.956,4.39,wood,M.plaster)
    m.box(-1,1.702,0,12.74,.243,4.64,ivory,M.plaster)
    for(const s of [-1,1]){
      m.tri([5.1,.059,s*2.15],[5.1,1.769,s*2.15],[8.95,1.94,0],teak,M.plaster)
      for(let j=-4;j<=4;j++)m.post(-.93+j*1.32,1.74,s*2.047,1.058,.064,ivory,M.metal,6)
      m.box(-.93,2.798,s*2.06,11.72,.092,.146,teak,M.plaster)
      for(let j=0;j<5;j++)m.ellipsoid(-5+j*2,.871,s*2.207,.423,.423,.086,dark,M.rubber,9,5)
      m.tri([-.3,7.81,0],[-.3,3.43,0],[4.42*s,3.49,.19],s>0?red:ivory,M.cloth)
    }
    m.post(-.31,1.74,0,6.84,.158,wood,M.metal,8,.087)
  })
}
const plateColor=0xd6d2cc

function cinema(city,m) {
  const [x,z]=city.survey?[1731.861,979.242]:[1691,1133],y=city.land.base(x,z),r=random(56)
  city.solid(x,z,23,6,city.survey?-.14:.22,6.41)
  const colors=[cyan,purple,red,orange,0x55ac7e]
  m.at(pose(x,y,z,city.survey?-.14:Math.PI+.22),()=>{
    for(const s of [-1,1]){
      m.tube([-10,3.54,2.38*s],[-10,3.54,2.73*s],3.72,3.72,steel,M.metal,28)
      for(let j=0;j<6;j++){
        const a=j*TAU/6
        m.ellipsoid(-10+Math.cos(a)*2.272,3.54+Math.sin(a)*2.272,2.74*s,.813,.813,.051,dark,M.rubber,10,5)
      }
    }
    for(let i=0;i<10;i++){
      const u=i*2.355
      const p=(u,v)=>[u-8,3.36+v+.86*Math.sin(u*.32),1.44*Math.sin(u*.22)]
      const a=p(u,0),b=p(u+2.355,0),mid=p(u+1.175,0)
      m.quad(p(u,-1.89),p(u+2.355,-1.89),p(u+2.355,1.89),p(u,1.89),colors[i%5],M.metal)
      m.post(a[0],-.44,a[2],a[1]+.44,.113,steel,M.metal,6)
      for(const s of [-1,1]){
        m.tube(p(u,1.92*s),p(u+2.355,1.92*s),.126,.126,dark,M.metal,5)
        for(let j=0;j<5;j++){
          const [a,b,c]=p(u+.26+j*.47,s*1.627)
          m.box(a,b,c,.256,.281,.33,ivory,M.plaster)
        }
      }
      if(i<7)m.box(mid[0],mid[1],mid[2]+.1,2.22,2.61,.86,dark,M.metal)
      if(i>6)for(let k=0;k<8;k++){
        const a=p(u+r()*1.97,-1.28+2.51*r())
        m.ellipsoid(a[0],a[1],a[2]+.136,.129,.124,.168,colors[k%5],M.plaster,5,3)
      }
    }
    letters(m,'ALMERÍA DE CINE',[.28,3.462,1.99],[1,0],14.26,1.87)
  })
  for(let n=0;n<3;n++){
    const u=city.survey?1730.672+(n-1)*10.268:1753+(n-1)*11,v=city.survey?962.361:1137
    city.prop('wall',u,v,0,3.51,4.1)
    m.at(pose(u,city.land.base(u,v),v,.39*n),()=>{
      m.post(0,-.214,0,1.372,2.47,colors[n],M.metal,12,2.68)
      m.post(0,1.146,0,.228,2.81,ivory,M.metal,12)
      for(let j=0;j<8;j++){
        const a=j*TAU/8
        m.post(Math.cos(a)*2.329,1.277,Math.sin(a)*2.329,2.114,.088,steel,M.metal,6)
      }
      m.post(0,3.351,0,1.113,3.231,colors[n],M.metal,12,.452)
      slide(m,0,1.27,0,5.63,Math.PI,orange)
    })
  }
}
function sign(city,m,x,z,yaw,text){
  const y=city.land.base(x,z)
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,1.917,0,8.13,1.86,.241,0x2a7664,M.metal)
    for(const s of [-1,1]) {
      m.post(3.82*s,-.292,0,3.35,.127,teak,M.plaster)
      letters(m,text,[0,1.924,.144*s],[s,0],7.28,1.069,ivory)
    }
  })
  city.solid(x,z,8.16,.41,yaw,2.88)
}
function families(world){
  const {city}=world,m=new LandmarkMesh()
  castle(city,m)
  seaPlay(city,m)
  cinema(city,m)
  sign(city,m,1641,1082,Math.PI*.5,'PARQUE DE LAS FAMILIAS')
  const r=random(641)
  for(let i=0;i<27;i++){
    const u=1657+r()*143,v=1008+r()*164
    if(city.net.surface(u,v,2.4) || city.collision(u,v,4))continue
    city.prop(i%3?'tree':'palm',u,v,0,.241,5.1+r()*3.79)
  }
  world.attachLandmark(1727,1083,m,128,834,.16)
}

function waterBird(m,x,z,yaw,white) {
  m.at(pose(x,0,z,yaw),()=>{
    const body=white?0xe5e6db:0x806048,head=white?ivory:0x24594b
    m.ellipsoid(0,.134,0,.24,.187,.412,body,M.cloth,9,5)
    for(const dir of [-1,1])m.ellipsoid(dir*.17,.209,-.054,.103,.08,.28,tint(body,.81),M.cloth,7,5)
    m.tube([0,.197,.26],[0,white?.542:.341,.398],.132,.081,head,M.cloth,7)
    m.ellipsoid(0,white?.569:.376,.4,.121,.126,.157,head,M.cloth)
    m.ellipsoid(0,white?.561:.356,.563,.084,.032,.136,0xe3932f,M.plaster,6,4)
  })
}

function lake(world) {
  const {city}=world, m=new LandmarkMesh(),rng=random(542)
  const x=3058,z=1640,y=city.land.base(x,z),water=y-.099
  const p=(a,k,h)=>[x+Math.cos(a)*52.01*k,water+h,z+Math.sin(a)*46.48*k]
  for(let i=0;i<92;i++){
    const a=TAU*i/92,b=TAU*(i+1)/92
    m.tri([x,water,z],p(a,1,0),p(b,1,0),0x4ea2a1,M.water)
    if(i%46===0 || i%46===45)continue
    for(let j=0;j<2;j++){
      const [u,h,v]=p(mix(a,b,(j+.26)*.5),1.01,0)
      const r=.69+rng()*.66
      m.ellipsoid(u,h-.136,v,r,.29+rng()*.53,r*1.05,0xb7ae94,M.rock,6,3)
    }
  }
  for(let i=0;i<114;i++){
    m.box(x+(i-56.5),y-.058,z,.977,.109,4.52,i%3?teak:0xad6e44,M.cloth)
  }
  for(const s of [-1,1]){
    city.solid(x,z+s*2.174,114.2,.149,0,1.254)
    for(let i=-19;i<=19;i++){
      const u=x+i*3,v=z+s*2.174
      m.post(u,y-.466,v,1.722,.102,wood,M.plaster,6)
      if(i===19)continue
      for(const h of [.428,.77,1.172])m.box(u+1.5,y+h,v,3.019,.13,.124,h>1?teak:wood,M.plaster)
      for(let j=0;j<4;j++)m.post(u+.3+j*.8,y-.12,v,1.284,.034,wood,M.plaster,4)
    }
  }
  for(let i=0;i<56;i++){
    const a=i/56*TAU
    const base=1.228*rng()
    const q=t=>[x+Math.cos(a)*(.53+t*(.37+base)),water+(.66+t*.38)*t*(1-t)*46*(.63+.37*Math.sin(i*3)),
      z-19+Math.sin(a)*(.53+t*(.37+base))]
    for(let j=0;j<13;j++){
      const r=.071+rng()*.028
      m.tube(q(j/13),q((j+1)/13),r,r+.037,0x93dbe5,M.jet,5,false)
    }
  }
  m.at(pose(x,water,z),()=>{
    for(let i=0;i<18;i++)waterBird(m,(rng()-.5)*68,(i%2?1:-1)*(3.1+rng()*19.88),rng()*TAU,i%4===0)
  })
  for(let i=0;i<56;i++){
    const [u,h,v]=p(i*TAU/56,1.18,.12)
    if(!city.net.surface(u,v,1.83)&&!city.collision(u,v,3.16))
      city.prop(i%5?'tree':'palm',u,v,0,.25,6.17+rng()*3.14)
  }
  sign(city,m,3026,1996,.1,'PARQUE DEL ANDARAX')
  world.attachLandmark(x,z,m,407,962,.114)
}
export function parks(world){
  if(world.city.survey){
    playPark(world,{cinema,sign,slide})
    andarax(world,waterBird)
    return
  }
  if(world.city.map.source!=='local')return
  families(world)
  lake(world)
}
