import { M } from './mesh.js'
import { letters } from './lettering.js'
import { torreBurlo } from './torre-burlo.js'
import { bodaBurlo } from './boda-burlo.js'
import { pose, TAU } from './math.js'
import { bars, sheet } from './precinct.js'
import { arcadeTop } from './architecture.js'

const ivory=0xfdfbf1,gold=0xd4a468,sand=0xdfc68a,cream=0xeed6a3
const rust=0x9f4f3d,dark=0x222120,blue=0x244989,iron=0x313336
const glass=0x3c4651,wood=0x382a22,limestone=0xc9a578

function stoneArch(m,r,h,depth,t){
  for(let i=0;i<30;i++){
    const p=(j,rad,z)=>[rad*Math.cos(j*Math.PI/30),h+rad*Math.sin(j*Math.PI/30),z]
    m.tri([0,h,.08],p(i,r,.08),p(i+1,r,.08),dark,M.plaster)
    m.quad(p(i,r,depth),p(i,r+t,depth),p(i+1,r+t,depth),p(i+1,r,depth),
      i%3?limestone:0xc39c70,M.ashlar)
    m.quad(p(i,r,.067),p(i,r,depth),p(i+1,r,depth),p(i+1,r,.067),0x926947,M.marble)
    for(const rad of [r,r+t*.113,r+t])
      m.tube(p(i,rad,depth+.003),p(i+1,rad,depth+.003),.04,.04,0xb18a61,M.marble,5,false)
  }
  for(const s of [-1,1]){
    m.box(s*(r+t*.5),h*.5,depth*.5,t,h,depth,limestone,M.ashlar)
    m.box(s*(r+t),h*.5,depth,.07,h,.097,0xa5825e,M.ashlar)
    m.box(r*.501*s,h*.5,.051,r*.997,h,.146,dark,M.plaster)
    for(let i=0;i<2;i++)for(let j=0;j<5;j++){
      const u=(.281+i*.437)*r*s,y=.414+j*.43
      m.box(u,y,.129,.333*r,.326,.047,wood,M.plaster)
      m.box(u,y,.16,.245*r,.253,.039,0x211c1a,M.plaster)
    }
    m.ellipsoid(.153*s,1.176,.252,.071,.091,.057,0x9e7844,M.metal,9,4)
  }
}

function belfry(m,cross){
  m.box(0,7.181,8.615,2.406,.412,.517,cream,M.plaster)
  for(const s of [-1,1]){
    m.box(.815*s,7.831,8.611,.496,1.093,.439,cream,M.plaster)
    m.tri([.78*s,8.324,8.818],[1.441*s,7.024,8.818],[.76*s,7.024,8.818],cream,M.plaster)
  }
  for(let i=0;i<16;i++){
    const p=(j,r,z)=>[r*Math.cos(j*Math.PI/16),8.289+r*Math.sin(j*Math.PI/16),z]
    for(const z of [8.387,8.836])m.quad(p(i,.586,z),p(i,1.07,z),p(i+1,1.07,z),p(i+1,.586,z),cream,M.plaster)
    for(const r of [.581,1.071])
      m.quad(p(i,r,8.387),p(i,r,8.836),p(i+1,r,8.836),p(i+1,r,8.387),cream,M.plaster)
  }
  m.box(0,8.226,8.572,1.269,.083,.176,wood,M.plaster)
  m.post(0,7.653,8.533,.538,.328,0x956936,M.metal,16,.146)
  m.post(0,7.631,8.533,.055,.346,0xb78a5a,M.metal,16)
  m.post(0,7.491,8.533,.162,.086,iron,M.metal,9)
  cross(m,0,9.284,8.624,1.128)
}

function porch(site){
  const {m,block,step,tree}=site
  m.floor(0,.034,10.122,13.139,4.822,0xbbaa89,M.paving,[0,0,8,2])
  m.box(0,.098,10.326,12.37,.291,3.719,limestone,M.marble)
  m.floor(0,.253,10.323,12.274,3.721,0xbcb2a2,M.tile,[0,0,4.52,1.4])
  step(0,10.326,12.39,3.72,.268)
  m.box(0,.027,12.294,3.42,.211,.367,limestone,M.marble)
  step(0,12.304,3.42,.366,.139)
  for(const s of [-1,1]){
    tree(4.081*s,10.179,'palm',s<0?6.359:6.893)
    m.box(4.057*s,.236,12.14,5.17,.774,.398,cream,M.plaster)
    m.box(4.063*s,.642,12.112,5.184,.105,.48,limestone,M.marble)
    m.at(pose(4.067*s,0,12.107),()=>bars(m,4.995,0,.592,.603,iron,.115))
    block(s*4.06,12.114,5.118,.414,1.212)
    for(const u of [1.667,6.369]){
      m.box(u*s,.608,12.122,.567,1.634,.57,cream,M.plaster)
      m.box(u*s,1.43,12.115,.661,.121,.675,limestone,M.marble)
      m.post(u*s,1.49,12.115,.137,.46,limestone,M.marble,4,.013)
    }
    const u=s*2.33
    m.tube([u,3.532,8.649],[u,3.782,9.172],.046,.044,iron,M.metal,6)
    m.box(u,3.921,9.124,.244,.382,.258,0xffd98f,M.lamp)
    for(const d of [-1,1])for(const e of [-1,1])
      m.tube([u+.128*d,3.706,9.124+.13*e],[u+.157*d,4.111,9.124+.16*e],.021,.021,iron,M.metal,4,false)
    m.post(u,4.106,9.124,.146,.271,iron,M.metal,4,.031)
  }
}

export function parroquia(site,cap,cross){
  const {m,block,point,city}=site
  const w=12.964
  m.box(0,2.832,-1.621,w,7.302,20.36,ivory,M.plaster)
  block(0,-1.62,w,20.357,7.81)
  for(const s of [-1,1]){
    m.tri([0,7.442,8.563],[s*w*.5,6.389,8.563],[0,6.389,8.563],ivory,M.plaster)
    const p=(x,z)=>[x*s,7.426-.143*x,z]
    m.quad(p(0,-4),p(6.766,-4),p(6.766,8.762),p(0,8.762),0xad654a,M.tile,[0,0,4,8])
    m.tube(p(0,8.712),p(6.696,8.712),.146,.146,gold,M.plaster,5)
  }
  m.at(pose(0,.255,8.602),()=>{
    stoneArch(m,1.178,2.284,.316,.672)
    for(const [d,r,c] of [[.171,.858,limestone],[.232,.721,gold],[.283,.539,glass]])
      m.tube([0,4.983,d-.102],[0,4.983,d],r,r,c,M.marble,24)
    for(let j=0;j<12;j++){
      const t=TAU*j/12
      m.tube([0,4.983,.311],[.532*Math.cos(t),4.983+.532*Math.sin(t),.311],.023,.022,iron,M.metal,6)
    }
  })
  belfry(m,cross)
  // Windowed drum, tiled dome and small roof lantern set back from the gable.
  m.post(0,5.673,-6.629,3.832,5.187,ivory,M.plaster,20)
  for(let i=0;i<16;i++)m.at(pose(0,0,-6.629,i*TAU/16),()=>{
    const v=5.21
    m.box(0,7.956,v,.862,1.53,.129,glass,M.window)
    arcadeTop(m,0,8.378,v+.127,.431,9.082,.182,.036,ivory,limestone,12)
    m.box(0,7.956,v+.09,.051,1.57,.097,iron,M.metal)
  })
  m.post(0,9.434,-6.629,.249,5.342,gold,M.plaster,36)
  cap(m,0,9.706,-6.629,5.149,1.971,0xa26047)
  m.post(0,11.548,-6.629,1.064,.793,ivory,M.plaster,10)
  cap(m,0,12.597,-6.629,.87,.372,rust)
  cross(m,0,12.823,-6.629,1.26)
  // The adjoining ochre walls follow Calle Alta de la Iglesia.
  for(const [x,w,h] of [[-13.953,14.911,4.764],[8.892,4.874,5.11]]){
    const v=12.373
    m.box(x,h*.5-.383,.154,w,h+.766,24.436,cream,M.plaster)
    m.box(x,h,.165,w+.116,.112,24.58,0xf0cd91,M.plaster)
    block(x,.162,w,24.341,h)
    if(x>0)continue
    for(const u of [-18.16,-9.873]){
      m.box(u,1.967,v+.028,1.316,1.857,.086,glass,M.window)
      m.at(pose(u,0,v+.086),()=>bars(m,1.294,0,1.061,1.822,iron,.107))
    }
    m.at(pose(-13.978,.08,v+.018),()=>{
      sheet(m,0,0,.01,3.159,3.856,rust,M.plaster)
      stoneArch(m,1.074,2.049,.276,.296)
      sheet(m,0,3.746,.085,3.273,.161,0x9d4c37,M.plaster)
      m.post(0,4.657,0,.875,1.71,cream,M.plaster,10,.921)
      m.ellipsoid(0,5.296,.158,1.012,.906,.319,cream,M.plaster,15,7)
      m.ellipsoid(0,5.317,.441,.358,.614,.082,rust,M.plaster,10,6)
    })
  }
  porch(site)
  // La torre comparte el zócalo del ala de San Francisco Javier.
  // La espadaña y la linterna de la nave quedan en su propio eje.
  const u=-19.179,v=10.176
  m.at(pose(u,0,v),()=>torreBurlo(m,cross))
  block(u,v,4.576,4.576,19.83)
  bodaBurlo(site,point(u,v))
  const p=city.entrances.get(55)
  Object.assign(p,{access:point(1.616,26.399),face:point(.156,7.346),
    pitch:-.111,carAccess:point(-7.015,16.076),roadside:[...point(0,6.872),-.247]})
}

export function luz(site,cap,cross){
  const {m,block,city,point}=site
  block(0,0,3.276,3.135,9.621)
  m.box(0,3.659,0,3.276,8.419,3.134,ivory,M.plaster)
  m.box(0,.462,0,3.314,1.416,3.185,blue,M.porcelain)
  for(const h of [1.117,7.636,7.784])m.box(0,h,0,3.42,.121,3.316,blue,M.metal)
  for(const s of [-1,1]){
    m.box(s*1.231,8.039,0,.831,.547,3.179,ivory,M.plaster)
    m.box(s*1.237,8.338,0,.904,.088,3.232,0xddd2bb,M.tile)
    for(let i=-4;i<=4;i++)m.post(i*.176,7.846,1.468*s,.531,.017,iron,M.metal,5)
    m.box(0,8.376,1.461*s,1.681,.047,.048,iron,M.metal)
  }
  m.at(pose(0,0,0,TAU/16),()=>{
    m.post(0,7.875,0,1.493,1.155,ivory,M.plaster,8)
    m.post(0,9.314,0,.149,1.238,blue,M.plaster,8)
    cap(m,0,9.451,0,1.113,1.095,ivory)
    cross(m,0,10.49,0,.747)
  })
  sheet(m,0,0,1.603,1.324,2.692,dark)
  bars(m,1.31,1.647,0,2.683,iron,.069)
  m.at(pose(0,3.347,1.911,0,.223),()=>{
    for(let j=-4;j<=4;j++)m.tube([j*.171,0,-.418],[j*.171,0,.412],.102,.1,rust,M.plaster,8)
  })
  m.box(1.087,2.4,1.596,.657,.47,.093,iron,M.metal)
  for(const [i,t] of ['ERMITA','VIRGEN DE LA LUZ'].entries())letters(m,t,[1.09,2.472-i*.129,1.654],[1,0],.581,.089,ivory)
  for(const d of [-1,1]){
    m.box(d*1.072,1.256,1.729,.706,.144,.351,stoneTop,M.marble)
    for(let j=-1;j<=1;j++){
      const u=d*1.09+j*.178
      m.post(u,1.342,1.685,.208,.056,j?0xb1452c:ivory,M.plaster)
      m.ellipsoid(u,1.581,1.679,.029,.076,.031,0xf5c15d,M.lamp,7,5)
    }
  }
  Object.assign(city.entrances.get(56),{access:point(.946,15.562),face:point(-.124,.022),
    pitch:-.192,carAccess:point(-6.87,8.66),roadside:[...point(0,0),-.349]})
}
const stoneTop=0xc7b597
