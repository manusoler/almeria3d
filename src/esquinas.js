import { forecourt } from './forecourt.js'
import { paving,ribbon } from './suelo.js'
import { pose,inside } from './math.js'
import { M, UP } from './mesh.js'
import { letters } from './lettering.js'
import { crown } from './landscape.js'

function walkway(site,points,box,color){
  const {p,city,a}=site
  const [u,v,w,d]=box
  paving(site,points,color,M.tile,.115,3.8,[],1.16)
  city.addStep(...p(u,v),w,d,a,0,(x,z)=>{
    const l=x+u,r=z+v
    return inside(l,r,points)?city.land.base(...p(l,r))+.12:null
  })
}

function plaque(m,x,y,z,yaw,street,w=2.597){
  const blue=0x143e68
  m.at(pose(x,y,z,yaw),()=>{
    m.box(0,0,0,w,.336,.065,0xe9ebde,M.metal)
    for(const s of [-1,1])m.at(pose(0,0,.033*s,s<0?Math.PI:0),()=>{
      m.box(0,0,0,w-.047,.287,.009,blue,M.metal)
      letters(m,street,[0,0,.009],[1,0],w-.157,.21,0xfffcf4)
    })
  })
}

function santaIsabel(site){
  const {m,on,at,prop,patch}=site
  const walk=[[-13.124,3.438],[-4.214,3.438],[-3.72,4.122],[-3.79,9.313],[-6.283,10.286],
    [-6.91,17.713],[-7.628,22.654],[-14.234,22.596]]
  walkway(site,walk,[-8.964,13.07,10.68,19.386],0xdedacc)
  const curb=walk.slice(0,6)
  ribbon(site,curb,.228,0xccc8c2,M.tile,.105,false,.026)
  // Two blue plates on the mast at the south-west corner, one per street.
  at(-6.051,4.523,0,()=>{
    m.post(0,2.088,0,.986,.063,0x364045,M.metal,9)
    plaque(m,-1.152,2.684,0,0,'C. SAN MIGUEL ARCÁNGEL',2.309)
    plaque(m,0,2.322,1.206,Math.PI*.5,'AV. DE SANTA ISABEL',2.422)
  })
  for(const u of [-12.03,-9.928,-8.213]){
    at(u,3.733,0,()=>{
      m.post(0,.097,0,.117,.11,0x4c4941,M.metal,8)
      m.post(0,.188,0,.569,.086,0x343936,M.metal,10,.064)
      m.post(0,.643,0,.073,.079,0xe7d59c,M.metal,10)
      m.ellipsoid(0,.756,0,.079,.041,.079,0x444b48,M.metal,10,5)
    })
    prop(u,3.733,.108,.82)
  }
  const planter=[[-5.66,4.068],[-4.421,4.068],[-4.421,5.221],[-5.66,5.221]]
  patch(-5.041,4.64,1.241,1.181,0x5a4833,M.dirt,.139)
  ribbon(site,planter,.126,0x908679,M.tile,.141,true,.049)
  const corners=[[-6.155,3.45],[-6.361,10.247],[-6.822,19.041]]
  for(let i=0;i<2;i++)ribbon(site,corners.slice(i,i+2),.168,0xa9a498,M.marble,.144)
  const sewer=on(-7.661,7.284,.124)
  m.post(...sewer,.038,.354,0x60615b,M.cover,16)
}

function parking(site){
  const {m,p,city,a,on}=site
  const e=city.net.nearest(...p(6,-17.48),{drive:true,radius:7})?.e
  if(!e || e.road.name!=='Calle Pérez Galdós')return
  const start=p(1.761,-17.48)
  const d=(start[0]-e.a[0])*e.dx+(start[1]-e.a[1])*e.dz
  const width=2.693,n=8
  const bays=city.parking.get(e.id)||[]
  bays.push({s:1,start:d,end:d+n*width,depth:5.073})
  city.parking.set(e.id,bays)
  bays.sort((l,r)=>l.start-r.start)
  e.pavement??=[0,0]
  e.pavement[1]=Math.max(e.pavement[1]||0,6.17)
  const lane=(x,v)=>on(x,v,.035)
  for(let i=0;i<=n;i++){
    const edge=1.761+i*width
    m.quad(lane(edge-.052,-9.258),lane(edge+.052,-9.258),lane(edge+.052,-14.016),
      lane(edge-.052,-14.016),0xf3efdf,M.stripe,undefined,UP)
    if(i===n || i===3 || i===6)continue
    const u=edge+width*.5
    if(![-13.155,-11.524,-10.071].every(v=>!city.collision(...p(u,v),1.006)))continue
    const yaw=a+(i%3===0?0:Math.PI)+Math.sin(i)*.047
    city.prop('parked',...p(u,-11.633),yaw,1.26,1.52,[2,6,3,7,0,4,8,1][i]).padHeight=.031
  }
}

function perezGaldos(site){
  const {m,on,at,tree,patch}=site
  const walk=[[-10.39,-12.964],[1.829,-12.919],[1.852,-9.087],[27.818,-9.084],[27.751,.07],
    [-.09,.076],[-.194,11.882],[-9.174,11.871],[-9.233,-7.966],[-11.028,-9.874]]
  walkway(site,walk,[8.37,-.526,39.4,25.031],0xe9ddc9)
  const bed=[[-2.099,-5.173],[-.747,-6.979],[1.56,-8.411],[27.274,-8.526],[27.136,-3.284],
    [15.272,-3.022],[5.331,-2.613],[.231,-2.592],[-1.475,-3.567]]
  paving(site,bed,0x789354,M.grass,.155,3)
  ribbon(site,bed,.18,0xc0ad99,M.ashlar,.171,true,.082)
  for(const [x,v,k] of [[.674,-5.609,1],[9.071,-5.881,2],[19.344,-5.723,3],[24.016,-6.022,4]]){
    tree(x,v,k===2?'palm':'tree',6.631+.864*k)
  }
  for(let i=0;i<31;i++){
    const x=-.201+i*.872,v=-6.082+.976*Math.sin(x*4.541)
    const [u,y,z]=on(x,v,.203)
    m.post(u,y,z,.352,.034,0x634936,M.bark,5)
    crown(m,u,y+.394,z,.51,.363+.196*Math.sin(i),.598,i+91,0x739649)
  }
  const pad=[[-9.396,-1.121],[-6.163,-1.456],[-4.073,.72],[-4.156,10.939],[-9.085,11.018]]
  paving(site,pad,0x759444,M.grass,.157)
  ribbon(site,pad,.192,0xbfb5a5,M.tile,.172,true,.115)
  for(let i=0;i<3;i++)tree(-5.276,1.5+3.412*i,i===1?'palm':'tree',6.566)
  at(-4.3,-1.187,.061,()=>{
    m.post(0,0,0,2.661,.058,0x444743,M.metal,9)
    plaque(m,0,2.496,0,Math.PI,'C. PÉREZ GALDÓS',1.939)
  })
  site.prop(-4.3,-1.187,.097,2.58)
  patch(14.03,-9.234,24.38,.268,0xc8bcac,M.marble,.133)
  parking(site)
}

export function meetingCorners(world){
  forecourt(world,[836.71,-844.48,.446],santaIsabel,33,265)
  forecourt(world,[1380.194,-244.78,.02038],perezGaldos,44,352)
}
