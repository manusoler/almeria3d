import { M, Mesh, UP, tint } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { sheet, precinct, fence } from './precinct.js'
import { athletics } from './annex.js'
import { pitch } from './stadium.js'
import { ovalOnMap } from './sports-plan.js'
import { campra } from './juventud-plan.js'

const stone=0xe6d6b8,ivory=0xfffaeb,grey=0x9c988e,white=0xf5f2e7
const metal=0x9eacae,dark=0x3d4748,green=0x166a52,red=0xb43535

function column(m,x){
  m.box(x,.349,0,1.475,1.063,1.58,stone,M.ashlar)
  for(const [y,h,r,d] of [[.879,.14,.771,.77],[1.016,.134,.739,.673],[1.149,.173,.623,.555],[6.727,.171,.482,.539],[6.908,.221,.58,.67]]){
    m.post(x,y,0,h,r,stone,M.marble,20,d)
  }
  for(let i=0;i<36;i++){
    const p=(j,y)=>[x+(.571-y*.083)*(j%2?.932:1)*Math.cos(TAU*j/36),1.324+5.416*y,(.571-y*.083)*(j%2?.932:1)*Math.sin(TAU*j/36)]
    m.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),i%2?stone:0xddccaa,M.marble)
  }
  m.box(x,7.23,0,1.395,.259,1.43,stone,M.marble)
}

function pennant(m,x,k){
  m.post(x,9.444,0,4.954,.037,0x646e6a,M.metal,6,.026)
  m.ellipsoid(x,14.427,0,.089,.092,.089,0xd7b376,M.metal)
  const flag=(u,v)=>[x+2.119*u,14.296-v*1.221-.327*u+.088*Math.sin(8*u),u*(.21+.261*Math.sin(u*11+v*.49))]
  for(let i=0;i<9;i++)for(let row=0;row<3;row++){
    const a=i/9,b=(i+1)/9,t=k===1?.25:1/3,u=[0,t,1-t][row],v=[t,1-t,1][row]
    const c=[[green,white,green],[red,0xffcf45,red],[0xb52536,0xedeeee,0xb52536]][k][row]
    m.quad(flag(a,u),flag(b,u),flag(b,v),flag(a,v),c,M.cloth)
  }
}

function portico(site){
  const {m,block,free,local}=site
  const real=site.city.survey
  const base=real?-53.847:-58.253
  const center=real?-1.008:0,sx=real?.79:1
  if(!local && !real && !free(base,0,1.62,21.21))return
  if(real){
    const entry=site.city.entrances.get(70)
    entry.access=site.point(-80.6,center)
    entry.face=site.point(-44,center)
    entry.carAccess=site.point(-65.965,5.67)
    site.step(-53.747,center,9.97,18.783,.025)
    m.floor(-53.747,.025,center,9.97,18.783,stone,M.marble,[0,0,6,12])
  }
  // Six fluted shafts, a projecting lintel and three poles on the cornice.
  const frame=pose(base,0,center,Math.PI*.5)
  frame[0]*=sx;frame[2]*=sx
  m.at(frame,()=>{
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const u=s*(2.614+i*3.921)
      column(m,u)
      block(base,center+u*sx,1.484,1.343*sx,7.312)
    }
    for(const [y,w,h,d,c] of [[7.475,23.383,.288,1.818,stone],[7.685,23.22,.192,1.755,grey],
        [8.452,23.663,1.486,1.982,stone],[9.248,23.783,.138,2.127,ivory],
        [9.421,24.09,.205,2.219,stone],[9.603,24.338,.186,2.37,ivory]]){
      m.box(0,y,0,w,h,d,c,M.marble)
    }
    for(let i=-6;i<=6;i++)sheet(m,i*1.784,7.731,.998,.018,1.43,0xc0ad8e)
    letters(m,'ESTADIO DE LA JUVENTUD',[0,8.744,1.018],[1,0],21.174,.879,0x3e403d)
    letters(m,'EMILIO CAMPRA',[0,8.022,1.018],[1,0],13,.68,0x4f514b)
    for(let i=0;i<3;i++)pennant(m,(i-1)*3.715,i)
    for(const s of [-1,1]){
      const x=s*6.459
      block(base,center+x*sx,.146,7.184*sx,2.702)
      for(let j=-15;j<=15;j++)m.box(x+j*.219,1.713,-.373,.042,2.381,.046,green,M.metal)
      m.box(x,.192,-.372,7.183,.671,.219,green,M.metal)
      for(const y of [.85,2.275,2.871])m.box(x,y,-.365,7.236,.116,.085,green,M.metal)
      m.box(s*2.176,1.31,-1.676,.144,2.61,2.59,green,M.metal)
      block(base+1.676,center+s*2.176*sx,2.59,.144,2.62)
    }
  })
}

function terraces(site,side,sign){
  const {m,block,free,step}=site
  const rows=6, x0=side>0?47.94:50.95, depth=4.748
  // Six banks on each long side. A clear central passage connects the
  // historic gate, track, playing area and the east service entrance.
  const x=side*(x0+depth*.5)
  for(let bank=0;bank<3;bank++){
    const z=sign*(12.642+bank*15.25)
    if(!free(x,z,depth,14.934))continue
    block(x,z,depth,13.43,3.376)
    for(let j=0;j<rows;j++){
      const u=side*(x0+.38+j*.777),h=.318+.453*j
      m.box(u,h*.5-.172,z,.805,h+.343,13.634,0xb7af9f,M.plaster)
      m.box(u-side*.374,h-.13,z,.096,.251,13.614,0xd4c9af,M.plaster)
      const c=(Math.floor(j/3)+bank+(sign>0?1:0))%2?white:red
      const color=side>0?c:j%2===0?red:white
      // Perforated seat strips resolve into separate seats in the shader.
      const near=u+side*.213,far=u+side*.311,t=6.565
      m.quad([near,h+.167,z-t],[near,h+.167,z+t],[far,h+.581,z+t],[far,h+.581,z-t],
        color,M.seat,[0,0,27,1])
      m.quad([near,h+.167,z-t],[near,h+.167,z+t],[u-side*.248,h+.19,z+t],[u-side*.248,h+.19,z-t],
        tint(color,.92),M.seat,[0,0,27,1],UP)
      const a=z+sign*7.408
      for(const s of [-1,1]){
        const v=u+side*s*.197,level=h+(s>0?0:-.216)
        m.box(v,level-.236,a,.394,.466,1.228,0xd2cbbb,M.plaster)
        m.box(v-side*.156,level-.004,a,.048,.024,1.205,0xfcdb41)
        step(v,a,.412,1.129,level)
      }
    }
    const rear=side*(x0+depth)
    m.box(rear,1.453,z,.261,3.602,15.2,0xe5dfcf,M.plaster)
    m.box(rear,3.251,z,.329,.177,15.2,green,M.metal)
    for(let j=-4;j<=4;j++)m.post(rear,3.15,z+j*1.713,.841,.033,metal,M.metal,6)
    for(const k of [3.582,3.936])m.box(rear,k,z,.055,.059,15.24,metal,M.metal)
    for(let j=-1;j<=1;j++){
      m.box(rear+.148*side,1.971,z+4.761*j,.058,.831,3.524,0x354c56,M.glass)
      m.box(rear+.298*side,2.451,z+4.761*j,.365,.122,3.827,ivory,M.plaster)
    }
  }
}

function trackLights(site,u,v){
  const {m,block,free}=site
  if(!free(u,v,1.749,1.749))return
  block(u,v,1.12,1.12,23.31)
  m.at(pose(u,0,v,Math.atan2(u,-v)),()=>{
    m.post(0,-.303,0,1.42,.619,grey,M.plaster)
    m.post(0,.281,0,21.679,.246,metal,M.metal,9,.151)
    for(const s of [-1,1])m.post(s*.225,.201,0,20.221,.048,dark,M.metal,5)
    for(let i=0;i<43;i++)m.box(0,1.723+i*.426,0,.554,.044,.116,metal,M.metal)
    for(const y of [20.684,21.416,22.148]){
      m.box(0,y,-.041,4.797,.171,.194,metal,M.metal)
      for(let j=-3;j<=3;j++){
        m.box(j*.67,y,.032,.577,.647,.404,dark,M.metal)
        m.box(j*.67,y,.243,.486,.512,.061,0xfff1cc,M.lamp)
      }
    }
    m.box(0,20.216,0,5.386,.09,1.026,metal,M.metal)
  })
}

function athleticsSite(site,gl){
  const {m,city,point,y,a,tree,local}=site
  const [x,z]=point(0,0)
  const track={x,z,y,yaw:a,c:Math.cos(a),s:Math.sin(a),id:70}
  city.campra=track
  if(local)m.floor(0,-.047,0,108.1,185.855,0xe6d9cd,M.tile,[0,0,31,53])
  if(city.survey)site.step(0,0,97.91,179.91,.013)
  athletics(m,gl)
  pitch(m,city,1,gl,track,'campra')
  // Thin yellow transverse lines for seven-a-side matches.
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      m.floor(30.16*d,.062,24.3*s,.074,39.819,0xe5c855,M.stripe)
      m.floor(0,.062,24.3*s+19.89*d,60.381,.074,0xe5c855,M.stripe)
      m.floor(25.71*d,.062,24.3*s,.063,21.827,0xe5c855,M.stripe)
      for(const j of [-1,1])m.floor(27.93*d,.062,24.3*s+10.91*j,4.5,.063,0xe5c855,M.stripe)
      terraces(site,s,d)
      trackLights(site,s*41.131,d*76.058)
    }
    const end=s*94.275
    if(!local)continue
    fence(site,[-55,end],[50,end],green,stone,false,.861,2.31)
    for(const u of [-55,52.92]){
      fence(site,[u,s*53],[u,end],green,stone,false,1.76,2.664)
      fence(site,[u,s*12.01],[u,s*49.7],green,stone,false,1.24,2.341)
    }
    for(let j=-3;j<=3;j++)tree(j*11.136,90.667*s,j%2?'palm':'cypress',7.313+(j%3)*.661)
    for(let j=0;j<6;j++)tree(-62.199,s*(16.393+13.624*j),j%3?'palm':'tree',8.278+(j%3)*.822)
  }
  portico(site)
  m.box(0,2.733,-90.344,13.6,4.33,.81,0x344354,M.metal)
  letters(m,'EMILIO CAMPRA',[0,3.967,-89.913],[1,0],11.937,1.033)
  letters(m,'00    00.00    00',[0,2.31,-89.913],[1,0],11.25,1.881,0xffcc48)
  for(const s of [-1,1])m.post(5.177*s,-.2,-90.344,3.966,.148,dark,M.metal)
}

export function youthStadium(world){
  const {city}=world,track=ovalOnMap(city.map,campra,[63,100])
  const {x,z,yaw}=track
  // A mapped through street takes precedence over a schematic football field.
  if(city.map.source!=='local' && !city.site(x,z,82.4,119,yaw,0))return
  precinct(world,campra,[118,190],[0,0,93,177],/emilio campra|estadio.*juventud/i,70,
    site=>athleticsSite(site,!!world.renderer.gl),{anchor:[x,z,1,yaw],distance:521,margin:9.75})
}
