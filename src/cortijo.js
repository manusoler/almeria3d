import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { pose, random, TAU } from './math.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh } from './architecture.js'
import { letters } from './lettering.js'

const lime=0xfff8ea,shadow=0xe6d6bf,clay=0xbb6d48,green=0x406d60,iron=0x36403d

// Limewashed walls, pan tiles, a mirador and an upper dovecote.
function roof(m,w,d,y){
  const u=w/2+.38,v=d/2+.38,h=1.48*v/7+.24
  const ridge=Math.max(0,u-v)
  m.box(0,y-.18,0,w+.28,.166,d+.28,shadow,M.plaster)
  m.box(0,y-.026,0,w+.66,.168,d+.66,lime,M.plaster)
  m.box(0,y+.092,0,w+.74,.092,d+.74,clay,M.plaster)
  const crest=a=>[a*ridge,y+h,0]
  for(const a of [-1,1]){
    const p=[-u,y+.13,v*a],q=[u,y+.13,v*a]
    if(ridge)m.quad(p,q,crest(1),crest(-1),clay,M.plaster)
    else m.tri(p,q,crest(0),clay,M.plaster)
    m.tri([u*a,y+.13,-v],[u*a,y+.13,v],crest(a),0xad6544,M.plaster)
    for(const s of [-1,1])m.tube(crest(a),[u*a,y+.178,v*s],.132,.122,0xce8359,M.plaster,7)
    for(let i=-Math.floor(u/.22);i<=Math.floor(u/.22);i++){
      const x=i*.22,t=Math.min(1,(u-Math.abs(x))/v)
      if(t<.045)continue
      m.tube([x,y+.136,a*v],[x,y+.13+t*(h-.13),a*v*(1-t)],.065,.047,0xce8257,M.plaster,4,false)
    }
  }
  if(ridge)m.tube(crest(-1),crest(1),.124,.124,0xcc8050,M.plaster,8)
}
function windowBay(m,x,y,z,balcony,slats){
  const w=balcony?1.84:1.36
  m.box(x,y,z,w+.246,2.704,.146,shadow,M.plaster)
  m.box(x,y,z+.082,w,2.43,.1,0x3e4947,M.window)
  m.box(x,y+1.33,z+.083,w+.439,.136,.325,lime,M.plaster)
  m.box(x,y-1.355,z+.105,w+.339,.131,.362,0xe2cbae,M.plaster)
  for(const h of [-.32,.42])m.box(x,y+h,z+.141,w,.044,.035,0xe1d7bf,M.plaster)
  m.box(x,y,z+.141,.065,2.412,.041,0xe1d7bf,M.plaster)
  for(const s of [-1,1]){
    const a=x+s*(w/2+.243)
    m.box(a,y,z+.145,.55,2.464,.109,green,M.plaster)
    if(slats)for(let k=0;k<15;k++)m.quad([a-.214,y-1.08+k*.153,z+.201],[a+.214,y-1.08+k*.153,z+.201],
      [a+.214,y-1.017+k*.153,z+.223],[a-.214,y-1.017+k*.153,z+.223],0x638976,M.plaster)
  }
  const span=w+.418,depth=balcony?.96:.357
  m.box(x,y-1.34,z+depth*.5,span,.128,depth,shadow,M.plaster)
  for(const height of [-1.23,-.431])m.box(x,y+height,z+depth,span,.055,.051,iron,M.metal)
  const n=Math.floor(span/.144)
  for(let i=0;i<=n;i++){
    const u=x+span*(i/n-.5)
    m.box(u,y-.844,z+depth,.026,.851,.026,iron,M.metal)
    if(i%2===0)m.box(u,y-.798,z+depth,.063,.112,.063,iron,M.metal)
  }
  for(const s of [-1,1])m.box(x+s*span*.5,y-.43,z+depth*.5,.051,.056,depth,iron,M.metal)
}
function manor(m){
  m.box(0,3.54,0,18,8.94,14,lime,M.plaster)
  m.box(0,-.074,0,18.19,1.128,14.18,0xbcaa95,M.plaster)
  m.box(0,4.147,0,18.24,.146,14.27,shadow,M.plaster)
  m.box(0,7.743,0,18.22,.19,14.19,lime,M.plaster)
  for(let j=0;j<4;j++)m.at(pose(0,0,0,j*Math.PI/2),()=>{
    const n=j%2?1:2,d=j%2?9:7
    for(let k=-n;k<=n;k++){
      const x=k*(j%2?4.22:3.58)
      for(let f=0;f<2;f++)if(j||k||f)windowBay(m,x,2.119+f*3.864,d,!k && f && !j,j!==2)
    }
  })
  for(const s of [-1,1]){
    m.box(s*1.268,1.631,7.154,.248,3.51,.321,shadow,M.plaster)
    m.box(s*.566,1.44,7.073,1.115,3.25,.126,0x523c2f,M.plaster)
    m.box(s*.57,2.198,7.147,.827,1.19,.058,0x252f35,M.window)
    for(const y of [.464,1.151])m.box(s*.57,y,7.141,.839,.555,.057,0x725441,M.plaster)
    m.ellipsoid(s*.137,1.263,7.208,.05,.077,.057,0xb48852,M.metal,6,3)
    const x=1.736*s
    m.box(x,2.812,7.257,.082,.08,.512,iron,M.metal)
    m.post(x,2.354,7.518,.404,.179,0xffd19a,M.lamp,4,.238)
    m.post(x,2.741,7.518,.15,.289,iron,M.metal,4,.051)
  }
  m.box(0,3.671,7.184,3.86,.715,.223,0x243b3d,M.plaster)
  letters(m,'CASA DEL CINE',[0,3.679,7.307],[1,0],3.576,.659)
  roof(m,18,14,8.016)
  m.at(pose(-4.787,0,-1.23),()=>{
    m.box(0,10.629,0,6.18,5.668,6.18,lime,M.plaster)
    m.box(0,12.147,0,6.51,.164,6.51,0xd3c2a8,M.plaster)
    for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
      for(let k=-1;k<=1;k++){
        m.box(1.812*k,10.744,3.107,1.311,2.174,.102,green,M.plaster)
        m.box(1.812*k,10.744,3.167,.932,1.969,.039,0x344c51,M.window)
        m.box(1.812*k,10.744,3.213,.063,2,.037,lime,M.plaster)
      }
      for(let k=-3;k<=3;k++){
        const x=k*.79
        m.tube([x,12.795,3.066],[x,12.795,3.13],.197,.194,0x614d3c,M.plaster,10)
        m.box(x,12.541,3.192,.474,.062,.293,shadow,M.plaster)
      }
    })
    roof(m,6.18,6.18,13.418)
    m.post(0,14.35,0,.91,.029,iron,M.metal,6)
    m.tri([0,15.238,0],[.59,14.99,0],[0,14.903,0],iron,M.metal)
  })
}
function gate(m,city,x,z){
  const y=city.land.base(x,z)
  for(const s of [-1,1]){
    const a=3.35*s
    m.at(pose(x,y,z),()=>{
      m.box(a,1.343,0,.864,3.257,.788,lime,M.plaster)
      m.box(a,.303,0,.966,.817,.91,shadow,M.plaster)
      m.box(a,2.833,0,1.016,.183,.967,shadow,M.plaster)
      m.post(a,2.966,0,.204,.637,shadow,M.plaster,4,.183)
      m.ellipsoid(a,3.371,0,.232,.235,.232,lime,M.plaster,9,5)
      const width=10.63
      m.box(a+s*width*.5,.373,0,width,1.343,.384,lime,M.plaster)
      m.box(a+s*width*.5,1.061,0,width,.114,.463,shadow,M.plaster)
      for(let j=2;j<49;j++)m.box(a+s*width*j/49,1.583,0,.036,1.12,.036,iron,M.metal)
      m.box(a+s*width*.5,1.948,0,width,.048,.045,iron,M.metal)
      // Double gates are open inwards and the central path remains walkable.
      m.at(pose(s*2.961,0,-.015,s*.21),()=>{
        for(let i=0;i<17;i++){
          const v=-.174*i
          const h=2.18+.592*(i/16)**2
          m.box(0,h*.5,v,.054,h,.048,iron,M.metal)
          m.post(0,h,v,.121,.072,iron,M.metal,4,.002)
        }
        for(const h of [.484,1.869])m.box(0,h,-1.395,.075,.09,2.855,iron,M.metal)
      })
    })
    city.solid(x+a+s*5.176,z,11.331,.54,0,1.851)
    city.solid(x+s*2.673,z-1.383,.15,2.826,s*.21,2.42)
  }
  m.box(x+6.988,y+1.55,z+.11,5.873,1.194,.138,0x24584f,M.plaster)
  letters(m,'CORTIJO ROMERO',[x+6.988,y+1.55,z+.191],[1,0],5.51,.921)
}
function araucaria(m,h,r){
  m.post(0,-.34,0,h,.266,0x6a4830,M.bark,8,.058)
  for(let i=0;i<15;i++){
    const t=i/15,y=h*(.25+.75*t)
    for(let k=0;k<6;k++){
      const a=i*3.771+k*TAU/6,l=h*.235*(1-.934*t)*(.882+.258*r()),gx=l*Math.cos(a),gz=l*Math.sin(a)
      const ex=gx*.84,ez=gz*.84,color=tint(0x44633c,.79+.31*r()+t*.21)
      m.tube([0,y,0],[ex,y-.221,ez],.27,.138,color,M.cloth,5,false)
      m.tube([ex,y-.221,ez],[gx,y+.233,gz],.139,.048,color,M.cloth,5,false)
      for(const s of [-1,1]){
        m.tri([ex,y-.221,ez],[gx*.21,y-.077,gz*.21],[gx*.68-gz*s*.328,y+.19,gz*.68+gx*s*.328],color,M.cloth)
      }
    }
  }
}
function roseArch(m,r){
  const p=t=>[1.661*Math.cos(t),2.262+1.384*Math.sin(t),0]
  for(const s of [-1,1]){
    m.post(s*1.661,0,0,2.262,.048,iron,M.metal)
    for(let i=0;i<10;i++){
      const x=s*1.665+.109*Math.cos(i*1.43),y=.215+i*.226
      m.ellipsoid(x,y,0,.179,.213,.197,tint(0x47632e,.7+r()*.61),M.cloth,5,3)
      if(r()>.44)m.ellipsoid(x-.053,y,.169,.103,.08,.063,0xd9475b,M.plaster,5,3)
    }
  }
  for(let k=0;k<17;k++){
    const a=p(k*Math.PI/17)
    m.tube(a,p((k+1)*Math.PI/17),.053,.052,iron,M.metal,5,false)
    const b=p((k+.5)*Math.PI/17)
    m.ellipsoid(b[0],b[1],0,.239,.181,.199,tint(0x486736,.81+.54*r()),M.cloth,5,3)
    for(let i=0;i<2;i++)m.ellipsoid(b[0]-.198*r(),b[1]+.151*r(),.166,.084,.093,.076,i?0xc73851:0xf28082,M.plaster,5,3)
  }
}
function garden(m,city,x){
  const r=random(1866),h=(a,b)=>city.land.base(a,b)
  gate(m,city,x,-1269)
  const u=x+9.573,v=-1286,y=h(u,v)
  m.box(u,y-.146,v,6.48,.665,12.69,0xb28058,M.plaster)
  m.floor(u,y+.216,v,6.136,12.263,0x3eaaa1,M.water)
  for(const s of [-1,1]){
    m.box(u+3.173*s,y+.269,v,.449,.189,12.755,0xf5cda9,M.plaster)
    m.box(u,y+.269,v+6.19*s,6.2,.191,.392,0xf5cda9,M.plaster)
    for(const b of [-1296,-1274,-1264]){
      const a=x+s*(b===-1274?11.2:b===-1264?15.96:6.443)
      if(!city.collision(a,b,.36)&&!city.net.surface(a,b,.44))city.prop('palm',a,b,0,.212,10+r()*3)
    }
    const a=x+14.2*s,b=-1292.3
    if(!city.collision(a,b,.443)){
      m.at(pose(a,h(a,b),b),()=>araucaria(m,15.416+r()*3,r))
      city.solid(a,b,.452,.452,0,10)
    }
    for(let i=0;i<8;i++){
      const b=-1273.7-i*2.634,a=x+s*3.116
      const t=h(a,b)
      m.box(a,t-.055,b,1.219,.226,2.66,shadow,M.plaster)
      m.ellipsoid(a,t+.38,b,.603,.519,1.513,tint(0x43672f,.81+.44*r()),M.cloth,6,4)
      for(let i=0;i<37;i++){
        const d=(r()-.5)*.991,f=(r()-.5)*2.458
        const base=t+.856-.453*(d*d+f*f*.17),w=r()*.035+.034
        const col=tint(i%4?0xdb3152:0xff9485,.813+r()*.286)
        m.ellipsoid(a+d,base,b+f,w,w*.91,w,col,M.plaster,5,3)
        m.tri([a+d-.093,base-.096,b+f],[a+d-.019,base-.129,b+f+.024],[a+d+.172,base+.029,b+f+.061],0x758e43,M.cloth)
      }
    }
  }
  city.solid(u,v,6.48,12.69,0,.54)
  for(const b of [-1277,-1282,-1287,-1292]){
    const a=x-8.546
    m.at(pose(a,h(a,b),b),()=>roseArch(m,r))
    for(const s of [-1,1])city.solid(a+1.661*s,b,.226,.226,0,2.45)
  }
}
export function villa(world){
  const {city}=world,site=city.map.source==='local'?[2067,-1310,1,0]:fitPlot(city,2063,-1310,18,14,0,/romero|cine/i)
  if(!site)return
  const [x,z,s,yaw]=site,y=city.land.base(x,z),m=new LandmarkMesh()
  entrance(city,18,[2067,-1310,0],site)
  city.solid(x,z,18*s,14*s,yaw,14*s)
  m.at(pose(x,y,z,yaw),()=>manor(m))
  fitMesh(m,x,y,z,s)
  // Imported paths in the garden must stay free of speculative landscaping.
  if(city.map.source==='local')garden(m,city,x)
  world.attachLandmark(x,z,m,64,712)
}
