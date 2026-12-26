import { villa } from './cortijo.js'
import { casaMariposas } from './casa-mariposas.js'
import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { fitPlot,entrance } from './plots.js'
import { fitMesh } from './architecture.js'
import { pose, TAU, random, offset, inside } from './math.js'
import { pathLevel } from './cycleways.js'
import { letters } from './lettering.js'
import { flag } from './brisa.js'

const ivory=0xffeed3,stone=0xe6c39c,warm=0xefd5b2,slate=0x3c545a,black=0x273337
const facades=(m,span,depth,h,bays)=>{
  for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
    const w=i%2?depth:span,z=(i%2?span:depth)*.5
    const n=Math.max(2,Math.round(w/(span/bays)))
    m.quad([-w/2,-.44,z],[w/2,-.44,z],[w/2,h,z],[-w/2,h,z],0xfdf6ee,M.purchena,[0,.002,n/4,.998],[0,0,1],[.78,.78,1,1])
    for(const f of [.249,.493,.736,.986]){
      m.box(0,h*f,z,w+.34,.202,.444,f>.9?ivory:warm,M.plaster,false)
      m.box(0,h*f-.13,z,w+.21,.093,.26,stone,M.plaster,false)
    }
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      const width=w*.76/n
      for(const f of [.254,.493,.735]){
        m.box(u,h*f,z+.288,width,.123,.61,ivory,M.plaster)
        m.box(u,h*f+.796,z+.554,width,.052,.054,black,M.metal)
        m.box(u,h*f+.176,z+.554,width,.039,.037,black,M.metal)
        for(let l=0;l<=10;l++){
          const x=u+width*(l/10-.5)
          m.quad([x-.015,h*f+.04,z+.548],[x+.015,h*f+.04,z+.548],[x+.015,h*f+.8,z+.548],[x-.015,h*f+.8,z+.548],black,M.metal)
        }
      }
    }
  })
}
function ribbedDome(m,x,y,z,r,h,c){
  const pt=(i,j)=>{
    const a=TAU*i/18,t=j*Math.PI/18
    return [x+r*Math.cos(t)*Math.cos(a),y+h*Math.sin(t),z+r*Math.cos(t)*Math.sin(a)]
  }
  for(let i=0;i<18;i++)for(let j=0;j<9;j++){
    m.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),i%2?c:tint(c,.86),M.metal)
    if(i%2===0)m.tube(pt(i,j),pt(i,j+1),.065,.058,0x82948b,M.metal,4,false)
  }
  m.post(x,y+h-.17,z,.27,r*.12,slate,M.metal,12,.17)
  m.post(x,y+h,z,1.66,.067,0x8c784e,M.metal,6,.043)
  m.ellipsoid(x,y+h+.43,z,.242,.28,.242,0xb78a41,M.metal,10,6)
}
function castillete(m,h){
  for(let i=0;i<2;i++){
    const r=i===0?3.5:2.86,t=h+.18+i*3.13
    m.post(0,t,0,3.2,r*.849,0x39464c,M.glass,14)
    m.post(0,t,0,.37,r+.13,stone,M.plaster,24)
    m.post(0,t+2.96,0,.41,r+.245,ivory,M.plaster,24)
    m.post(0,t+3.32,0,.13,r+.46,stone,M.plaster,24)
    for(let j=0;j<12;j++)m.at(pose(0,t,0,j*TAU/12),()=>{
      m.post(0,.29,r-.235,2.77,.146,ivory,M.plaster,9,.121)
      m.box(0,.43,r-.235,.48,.41,.49,0xefe1c4,M.plaster)
      m.box(0,2.847,r-.235,.46,.32,.5,ivory,M.plaster)
      if(!i){
        for(const s of [-1,1]){
          const q=(u,v)=>[u*s,1.93+v,r-.016]
          m.tri(q(0,0),q(.303,.488),q(.552,.353),0xd79347,M.metal)
          m.tri(q(0,0),q(.552,.353),q(.416,.052),0xf3bd59,M.metal)
          m.tri(q(0,0),q(.275,-.309),q(.4,.055),0x6ab2c0,M.metal)
          m.tube(q(0,.154),q(.157,.426),.021,.009,black,M.metal,4,false)
        }
        m.post(0,1.714,r,.546,.064,black,M.metal,6)
      }
    })
  }
  ribbedDome(m,0,h+6.84,0,3.077,3.695,0x566868)
}
function butterflies(world) {
  const {city}=world,local=city.map.source==='local'
  if(city.survey && casaMariposas(city,castillete))return
  const site=local?city.site(8,-223,24,26,0,23):fitPlot(city,8,-223,24,26,0,/mariposas|rapallo/i)
  if(!site)return
  const [x,z,s=1,yaw=0]=site,m=new LandmarkMesh(),y=city.land.base(x,z)-.23
  if(!local)entrance(city,2,[8,-223,0],site)
  if(city.survey)Object.assign(city.entrances.get(2),{access:[6.72,-190.16],
    face:offset([x,z],-6.99*s,8.05*s,yaw),pitch:-.191})
  const [a,b]=offset([x,z],0,-2.5,yaw)
  city.solid(...offset([x,z],0,-2.5*s,yaw),23.64*s,20.87*s,yaw,18*s)
  city.prop('wall',...offset([x,z],-6.99*s,8.05*s,yaw),0,4.35*s,25*s)
  m.at(pose(a,y,b,yaw),()=>{
    const h=17.63
    facades(m,23.64,20.87,h,6)
    for(const [w,d,y0,thick,c] of [[24.33,21.64,h,.43,ivory],[24.91,22.17,h+.21,.168,stone],
      [22.9,19.65,h+.54,.801,warm]])m.box(0,y0,0,w,thick,d,c,M.plaster)
    m.at(pose(-6.99,0,10.55),()=>{
      // A circular corner bay with two open lantern tiers above the eaves.
      // Doce paños planos. La apotema del núcleo debe quedar detrás de
      // los huecos incluso en el centro de cada balcón.
      m.at(pose(0,0,0,Math.PI/12),()=>m.post(0,-.8,0,h+.89,4.278,0xf2d6ad,M.plaster,12))
      for(let j=0;j<12;j++){
        m.at(pose(0,0,0,j*TAU/12),()=>{
          m.quad([-1.12,-.32,4.18],[1.12,-.32,4.18],[1.12,h,4.18],[-1.12,h,4.18],ivory,M.purchena,[0,.004,.25,.996])
          m.post(-1.098,-.22,4.21,h+.37,.11,ivory,M.plaster,5,.086)
          for(let k=0;k<4;k++){
            const y=k*h/4
            m.box(0,y+3.871,4.217,1.88,.117,.235,ivory,M.plaster)
            for(const s of [-1,1])m.box(.865*s,y+1.93,4.214,.073,3.719,.113,stone,M.plaster)
            if(k){
              m.box(0,y+.142,4.241,1.94,.127,.218,warm,M.plaster)
              m.box(0,y+3.985,4.244,.263,.375,.327,ivory,M.plaster)
            }
          }
        })
      }
      for(let f=1;f<=4;f++){
        const py=f*h/4
        m.post(0,py-.22,0,.29,4.65,ivory,M.plaster,32)
        m.post(0,py-.32,0,.115,4.48,stone,M.plaster,32)
        if(f===4)continue
        const v=(a,h)=>[4.59*Math.cos(a),py+h,4.59*Math.sin(a)]
        for(let i=0;i<48;i++){
          const a=i*TAU/48,b=(i+1)*TAU/48
          m.tube(v(a,.858),v(b,.858),.037,.037,black,M.metal,4,false)
          m.tube(v(a,0),v(a,.858),.024,.024,black,M.metal,4,false)
        }
      }
      castillete(m,h)
    })
  })
  fitMesh(m,x,y,z,s)
  if(!city.survey)canillo(city,m)
  world.attachLandmark(x,z,m,56,1310)
}
function canillo(city,m){
  const spout=city.site(-13,-195,1.2,1.4,0,7)
  if(spout){
    const [u,v]=spout
    m.at(pose(u,city.land.base(u,v),v),()=>{
      m.post(0,-.14,0,.52,.618,stone,M.stone,12,.48)
      m.post(0,.281,0,1.01,.231,slate,M.metal,14,.18)
      m.post(0,.92,0,.179,.479,black,M.metal,16,.514)
      m.tube([0,1.28,0],[0,1.31,.353],.049,.048,0x986346,M.metal,7)
    })
    city.prop('wall',u,v,0,.44,1.42)
  }
}
function townHall(world){
  const m=new LandmarkMesh(),{city}=world
  function arcade(cx,cz,count,yaw,main=false,links=[]){
    const registered=city.survey
    let site
    const minimum=main?6:Math.min(count,3)
    const stride=main?2:1
    for(;count>=minimum;count-=stride){
      site=registered?[cx,cz]:city.site(cx,cz,count*5.2,9.5,yaw,main?10:4)
      if(site || city.map.source==='local')break
    }
    if(!site)return
    const len=count*5.2
    const [x,z]=site,y=(registered?city.land.base(-303,-33):city.land.base(x,z))-.41
    if(main)entrance(city,7,[cx,cz,yaw],[x,z,1,yaw])
    const depth=9.5
    m.at(pose(x,y,z,yaw),()=>{
      // Leave the covered walkways from the adjoining streets open.
      for(let j=0;j<count;j++){
        if(links.includes(j))continue
        const u=(j+.5-count*.5)*5.2
        city.solid(x+Math.cos(yaw)*u+Math.sin(yaw)*1.51,z+Math.sin(yaw)*u-Math.cos(yaw)*1.51,5.2,6.36,yaw,15)
        m.box(u,6.29,-1.69,5.2,14.31,5.94,0xf5dfbd,M.plaster)
      }
      m.box(0,9.17,0,len,8.52,depth,warm,M.plaster)
      m.quad([-len/2,5.26,4.78],[len/2,5.26,4.78],[len/2,13.43,4.78],[-len/2,13.43,4.78],
        main?0xfff9ef:0xfff3e8,main?M.hall:M.centro,main?[.024,.004,.024+count*.951/6,.991]:[0,.005,count/4,.665])
      for(const h of [5.06,5.27,main?10.64:9.16,13.33,13.7])m.box(0,h,0,len+.28,.24,10.05,ivory,M.plaster)
      m.box(0,4.99,2.7,len,.22,3.8,0xb1a195,M.plaster)
      for(let j=0;j<count;j++){
        const a=(j-count*.5)*5.2+.471,mid=a+2.128
        const base=3.12,r=2.15
        if(!links.includes(j)){
          m.box(mid,2.4,1.34,4.7,4.81,.16,0x443938,M.plaster)
          m.box(mid,2.04,1.47,2.5,4.3,.16,0x503322,M.plaster)
          m.box(mid,2.615,1.559,1.93,2.8,.046,0x272829,M.window)
          for(let l=-1;l<=1;l++)m.box(mid+l*.93,2.3,1.599,.085,3.54,.114,0x6a462d,M.plaster)
        }
        m.box(mid,4.67,2.99,.48,.59,.48,0xc79962,M.lamp)
        m.box(mid,4.91,2.99,.72,.14,.72,black,M.metal)
        for(let i=0;i<14;i++){
          const a=i*Math.PI/14,b=(i+1)*Math.PI/14
          const v=(ang,q)=>[mid+Math.cos(ang)*r,base+Math.sin(ang)*r,q]
          const v0=v(a,4.74),v1=v(b,4.74)
          m.quad(v0,v1,[v1[0],5.45,4.74],[v0[0],5.45,4.74],ivory,M.plaster)
          m.quad(v0,v1,v(b,4.15),v(a,4.15),stone,M.plaster)
          m.tube(v0,v1,.083,.086,0xd7b687,M.plaster,4,false)
        }
        m.box(mid,5.44,4.95,3.26,.136,.823,ivory,M.plaster)
        if(main){
          m.box(mid,6.51,5.35,3.27,.064,.071,black,M.metal)
          for(const s of [-1,1])m.box(mid+s*1.59,6.51,5.08,.061,.064,.56,black,M.metal)
        }
        m.box(mid,6.24,5.35,3.23,.075,.061,black,M.metal)
        for(let k=-8;k<=8;k++)m.quad([mid+k*.198,5.47,5.35],[mid+k*.198+.034,5.47,5.35],
          [mid+k*.198+.034,6.27,5.35],[mid+k*.198,6.27,5.35],black,M.metal)
      }
      for(let i=0;i<=count;i++){
        const u=(i-count*.5)*5.2
        m.box(u,2.51,4.45,.932,5.62,.834,ivory,M.plaster)
        if(main){
          m.box(u,9.47,4.83,.5,7.88,.37,0xf5dfcb,M.plaster)
          for(const v of [5.79,10.44,12.95])m.box(u,v,4.94,.76,.318,.57,warm,M.plaster)
          m.ellipsoid(u,14.61,4.53,.258,.33,.258,ivory,M.plaster,8,4)
        }
        m.box(u,.48,4.46,1.09,1.51,.99,stone,M.plaster)
        m.box(u,3.13,4.46,1.21,.362,1.074,warm,M.plaster)
        m.box(u,13.98,4.53,.511,.76,.638,stone,M.plaster)
        const X=x+Math.cos(yaw)*u-Math.sin(yaw)*4.45,Z=z+Math.sin(yaw)*u+Math.cos(yaw)*4.45
        if(!city.net.surface(X,Z,.61))city.prop('wall',X,Z,0,.49,5)
      }
      if(!main)return
      m.box(0,9.57,5.03,12.57,8.86,.634,ivory,M.plaster)
      for(let i=-1;i<=1;i++){
        m.box(i*3.4,8.24,5.38,1.99,4.92,.17,0x444543,M.glass)
        m.tube([i*3.4,6.84,5.41],[i*3.4,10.63,5.41],.07,.06,stone,M.metal,6)
        const u=i*3.68
        m.tube([u,6.3,5.76],[u,10,7.77],.044,.03,black,M.metal,6)
        const colors=[[0x176545,0xf4efe7,0x176545],[0xb32e28,0xffc635,0xb32e28],[0x233885]]
        flag(m,u,9.9,7.716,2.46,1.416,colors[i+1],{stripe:i===0?.25:1/3,slope:2.01/3.7})
      }
      m.box(0,11.86,5.444,11.18,1.126,.04,0xeed4b5,M.plaster)
      letters(m,'AYUNTAMIENTO',[0,11.84,5.493],[1,0],9.15,.88,0x453222)
      m.box(0,5.65,5.91,12.41,.4,1.6,stone,M.plaster)
      m.box(0,6.81,6.7,12.39,.082,.086,black,M.metal)
      for(let j=-33;j<=33;j++)m.box(j*.184,6.296,6.7,.039,.974,.047,black,M.metal)
      for(const s of [-1,1]){
        for(const u of [1.71,5.25,5.92]){
          const x=s*u
          m.post(x,5.72,5.58,5.4,.285,ivory,M.plaster,12,.206)
          m.box(x,6.21,5.58,.69,.78,.62,warm,M.plaster)
          m.box(x,10.82,5.55,.72,.44,.74,stone,M.plaster)
        }
        m.tube([s*6.28,13.07,5.78],[s*2.35,15.46,5.78],.155,.145,stone,M.plaster,8)
      }
      m.box(0,14.01,2.63,12.51,.48,7.21,ivory,M.plaster)
      m.box(0,13.299,6.15,1.11,1.03,.22,0xf6f5ea,M.plaster)
      m.ellipsoid(0,12.84,6.15,.555,.437,.116,0xf6f5ea,M.plaster)
      m.box(0,13.12,6.28,.222,1.4,.03,0x99292b)
      m.box(0,13.28,6.28,1.11,.217,.03,0x99292b)
      m.post(0,13.84,6.15,.27,.54,0xc59438,M.metal,6,.76)
      m.box(0,16.47,2.52,6.05,5.18,5.81,0xf5e2c6,M.plaster)
      for(const h of [14.55,18.79,19.12])m.box(0,h,2.52,6.52,.23,6.38,stone,M.plaster)
      for(const u of [-2.6,2.6]){
        m.post(u,14.17,5.55,4.95,.332,ivory,M.plaster,12,.235)
        m.post(u,18.65,5.55,.36,.33,stone,M.plaster,8,.44)
      }
      m.tube([0,16.66,5.42],[0,16.66,5.72],1.96,1.96,black,M.metal,32)
      m.tube([0,16.66,5.73],[0,16.66,5.81],1.748,1.748,0xfbf5e8,M.plaster,32)
      for(let i=0;i<12;i++){
        const x=Math.sin(TAU*i/12),y=Math.cos(TAU*i/12)
        m.tube([1.37*x,16.66+1.37*y,5.83],[1.61*x,16.66+1.61*y,5.83],.062,.07,black,M.metal,5)
      }
      world.clock(x,y+16.66,z,5.943,yaw,1.748)
      m.tube([0,16.66,5.81],[0,16.66,6.037],.136,.122,black,M.metal,12)
      ribbedDome(m,0,19.27,2.52,2.983,3.05,0x6f7970)
    })
  }
  if(city.survey){
    arcade(-330.72,-20.47,12,-1.774,true)
    arcade(-307.96,-67.31,10,-.355,false,[7,8])
    arcade(-260.711,-55.591,6,.909)
    arcade(-270.67,-18.535,7,2.486,false,[0])
    arcade(-303.11,6.42,6,2.486,false,[2])
    const entry=city.entrances.get(7)
    Object.assign(entry,{p:[-301,-32],access:[-281.771,-33.276],face:[-327,-22],pitch:-.163,
      carAccess:[-306.15,11.347],roadside:[-317,-22,-.087]})
    laConstitucion(city,m)
  }else{
  arcade(-326,-28,10,-Math.PI/2,true)
  arcade(-294,-61,12,0)
  arcade(-262,-44,4,Math.PI/2)
  arcade(-262,-13,4,Math.PI/2)
  arcade(-279,5,7,Math.PI)
  arcade(-318,5,3,Math.PI)
  }
  const monument=city.survey?[-293.22,-39.96]:city.site(-293,-40,6.7,6.7,0,8)
  if(monument){
    const [x,z]=monument
    city.solid(x,z,5.1,5.1)
    m.at(pose(x,city.land.base(x,z),z),()=>{
      const c=0xeed8b2
      for(let i=0;i<4;i++)m.box(0,.1+.205*i,0,5.6-.42*i,.222,5.6-.42*i,ivory,M.plaster)
      m.box(0,2.32,0,3.519,3.06,3.519,c,M.plaster)
      for(let i=0;i<4;i++)m.at(pose(0,0,0,i*Math.PI/2),()=>{
        m.box(0,2.385,1.775,1.914,1.52,.055,0x41494b,M.metal)
        for(let j=0;j<5;j++)m.box(0,2.84-.18*j,1.808,1.38-j*.053,.042,.01,0xaca78d,M.metal)
      })
      m.box(0,3.98,0,3.905,.28,3.905,stone,M.plaster)
      m.box(0,4.257,0,3.25,.297,3.25,ivory,M.plaster)
      m.post(0,4.392,0,.39,1.54,ivory,M.plaster,24,1.45)
      m.post(0,4.72,0,.34,1.245,c,M.plaster,24,1.08)
      m.post(0,5.01,0,10.78,.975,ivory,M.plaster,32,.823)
      for(let j=0;j<20;j++){
        const a=j*TAU/20,r=Math.cos(a),q=Math.sin(a)
        m.tube([r*.932,5.28,q*.932],[r*.793,15.67,q*.793],.072,.061,c,M.plaster,6,false)
        m.tube([r*.84,15.84,q*.84],[r*1.17,16.58,q*1.17],.192,.226,c,M.plaster,7)
      }
      for(const v of [4.98,5.18,15.73,15.92,16.78])m.post(0,v,0,.173,v<16?1.09:1.41,ivory,M.plaster,24)
      m.box(0,17.093,0,2.65,.32,2.65,c,M.plaster)
      m.post(0,17.23,0,.58,.67,ivory,M.plaster,16,.33)
      m.ellipsoid(0,18.4,0,.81,.81,.81,0x53604f,M.metal,20,12)
      for(let j=0;j<46;j++){
        const v=1-(2*j+1)/46,r=Math.sqrt(1-v*v),a=j*2.4
        const p=t=>[Math.cos(a)*r*t,18.4+v*t,Math.sin(a)*r*t]
        m.tube(p(.74),p(1.38),.052,.009,0x524e36,M.metal,5,false)
      }
    })
  }
  if(!city.survey)for(const u of [-315,-271])for(const v of [-49,-7]){
    if(city.site(u,v,1.4,1.4,0,0) && !city.objectAt(u,v,1))
      city.prop('tree',u,v,0,.366,7.15+(v+27)*.053)
  }
  if(!city.survey)for(const z of [-50,-7]){
    for(const x of [-310,-301,-286,-277]){
      if(city.site(x,z,2.4,1.3,0,0) && !city.objectAt(x,z,1.1))
        city.prop('bench',x,z,z===-7?Math.PI:0,.51,1.08)
    }
  }
  if(city.map.source==='local'){
    const point=(x,z)=>[x,city.land.base(x,z)-.098,z]
    for(const u of [-313,-309,-282,-274])for(const d of [0,.45]){
      const x=u+d
      m.quad(point(x,-51),point(x+.16,-51),point(x+.16,-6),point(x,-6),0x926f5c,M.tile)
    }
    for(const v of [-51,-45,-20,-6])for(const d of [0,.45]){
      const z=v+d
      m.quad(point(-313,z),point(-273.39,z),point(-273.39,z+.16),point(-313,z+.16),0x93715c,M.tile)
    }
  }
  if(!city.survey)for(const v of [-50,-7])for(const u of [-312,-278]){
    if(city.site(u,v,.92,.92,0,0) && !city.objectAt(u,v,.86))
      city.prop('lamp',u,v,0,.118,5.23)
  }
  world.attachLandmark(-294,-28,m,92,1200)
}

export function heritage(world) {
  butterflies(world)
  townHall(world)
  villa(world)
}

// The Plaza de la Constitución is a trapezoid. Pair the four porticoes
// with narrow stone borders, and retain a way through from each corner.
function laConstitucion(city,m){
  const ring=[[-330.18,-50.32],[-281.94,-68.86],[-257.37,-37.49],[-318.92,10.06]]
  const centre=[-299,-35],r=random(3118)
  const marble=-.073
  city.addStep(-294,-29,74,81,0,0,(u,v)=>{
    const x=u-294,z=v-29
    if(!inside(x,z,ring))return null
    return city.land.base(x,z)+Math.max(marble,pathLevel(city.net,x,z)??marble)
  })
  const inset=(i,t)=>[ring[i][0]+(centre[0]-ring[i][0])*t,ring[i][1]+(centre[1]-ring[i][1])*t]
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
    const c=(s,t)=>lerp(inset(i,t),inset(j,t),s)
    const p=(s,t,h)=>{
      const [x,z]=c(s,t)
      return [x,city.land.base(x,z)+h,z]
    }
    const a=ring[i],b=ring[j],angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/2.83)
    for(let k=0;k<n;k++){
      const rect=(l,r,h,col,mat)=>{
        m.quad(p(k/n,r,h),p((k+1)/n,r,h),p((k+1)/n,l,h),p(k/n,l,h),col,mat,[0,0,1.3,1],[0,1,0])
      }
      for(let j=0;j<12;j++)rect(j/12,(j+1)/12,marble,tint(0xf0e4d3,.962+.038*r()),M.marble)
      for(const q of [.058,.078,.28,.291,.84])rect(q,q+.005,-.054,0xb17e65,M.tile)
    }
    const count=[5,4,7,5][i]
    for(let k=0;k<count;k++){
      const t=(k+.5)/count,[x,z]=c(t,.212)
      if((i===1 && k>=2) || (i===3 && (k===1||k===2)) || (i===2 && k===2))continue
      if(city.collision(x,z,.964)||city.net.surface(x,z,.733))continue
      const y=city.land.base(x,z)
      city.prop('tree',x,z,0,.203,4.76+r()*1.23)
      m.post(x,y-.138,z,.134,.864,0x806144,M.dirt,12)
      const [u,v]=c((k+.894)/count,.225)
      if(city.site(u,v,1.94,.691,angle,0))city.prop('bench',u,v,angle,.48,1.771)
    }
    for(const t of [.079,.857]){
      const [u,v]=c(t,.139)
      if(!city.collision(u,v,.24))city.prop('lamp',u,v,angle,.119,5.19)
    }
  }
}
