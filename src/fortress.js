import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { masonry } from './architecture.js'
import { along, distance, heading, offset, pose, random } from './math.js'
import { accesoLocal, campana, climb } from './fortress-plan.js'
import { places } from './almeria.js'
import { muroVela } from './muro-vela.js'
import { puertasAlcazaba } from './puertas-alcazaba.js'
import { escaleraLocal, subidaAlcazaba } from './subida-alcazaba.js'
import { adarveAlcazaba } from './adarve-alcazaba.js'
import { escaleraPrieto } from './escalera-prieto.js'
import { aljibeAlcazaba } from './aljibe-alcazaba.js'
import { bancalesAlcazaba } from './bancales-alcazaba.js'
import { huertaAlcazaba } from './huerta-alcazaba.js'
import { jardinesSaliente } from './jardines-saliente.js'

const block=0xf5ebd6,stone=0xe6ca96
export function* fortress(world) {
  const {city}=world, m=new LandmarkMesh()
  puertasAlcazaba(city,m)
  yield
  if(city.land.ascent){
    yield* adarveAlcazaba(world)
    yield* subidaAlcazaba(world)
  }
  if(city.survey)hillGates(city,m)
  muroVela(m,city)
  yield
  if(city.land.ascent || city.map.source==='local'){
    yield* escaleraPrieto(world)
    if(city.land.ascent)yield* jardinesSaliente(world)
    yield
    aljibeAlcazaba(world)
    yield
    yield* bancalesAlcazaba(world)
    if(city.land.ascent)yield* huertaAlcazaba(world)
  }else lowerGarden(city,m)
  if(city.map.source==='local'){
    yield* escaleraLocal(world)
    localRamp(city,m)
  }
  world.attachLandmark(-622,-70,m,158,965,.72)
}

function parapet(m,city,a,b,skip=[]){
  const len=distance(a,b),yaw=heading(a,b)
  for(const s of [-1,1]){
    for(let d=3;d<len-5;d+=2.52) {
      if(skip.some(([from,to])=>d>from && d<to))continue
      const w=2.52
      const pos=offset(a,s*2.39,-d,yaw)
      if(!city.site(...pos,.48,w-.05,yaw,0))continue
      const at=(u,v,h=0)=>{
        const [x,z]=offset(pos,u,v,yaw)
        return [x,city.land.base(x,z)+h,z]
      }
      city.solid(...pos,.41,w,yaw,.854)
      const left=-w*.5-.014,right=-left
      for(const u of [-.224,.224]){
        m.quad(at(u,left,-.9),at(u,right,-.9),at(u,right,.71),at(u,left,.71),0xe2dabf,M.stone,[0,0,.49,.33])
        m.quad(at(u,left,.64),at(u,right,.64),at(u,right,.773),at(u,left,.773),0xb8865a,M.plaster)
      }
      m.quad(at(-.251,left,.773),at(.251,left,.773),at(.251,right,.773),at(-.251,right,.773),0xf1d3ac,M.plaster)
      for(const v of [left,right])m.quad(at(-.225,v,-.72),at(.225,v,-.72),at(.225,v,.761),at(-.225,v,.761),0xd6ac6f,M.plaster)
    }
  }
}

function planter(city,m,rng,x,z,yaw,w,d,flowers){
  if(!city.site(x,z,w,d,yaw,0))return
  const y=city.land.base(x,z)
  city.solid(x,z,w,d,yaw,.89)
  m.at(pose(x,y,z,yaw),()=>{
    masonry(m,0,-1.84,0,w,2.18,d,block,M.stone,6)
    m.box(0,.395,0,w+.079,.112,d+.077,0xcf9d67,M.plaster)
    m.box(0,.633,0,w-.101,.48,d-.121,0x446235,M.cloth)
    for(const dir of [-1,1])for(let i=0;i<5;i++){
      const mid=d*(i/5-.4),u=dir*(w*.5-.071),l=mid-d*.16,r=mid+d*.16
      m.quad([u,.41,l],[u,.41,r],[u,1.08,r],[u,1.08,l],0xcfe8a6,M.tree,[0,0,1,.7],[0,1,0],[.5,.5,.88,.88])
    }
    const n=Math.ceil(d*w*.82)
    for(let i=0;i<n;i++){
      const u=(rng()-.5)*(w-.47),v=(rng()-.5)*(d-.4)
      m.ellipsoid(u,.814,v,.54,.27,.54,tint(0x56722f,.62+rng()*.49),M.cloth,5,3)
      if(!flowers || rng()>.52)continue
      const col=[0xf1c6cc,0xdb365e,0xb83567,0xbd3379][Math.floor(rng()*4)]
      m.ellipsoid(u,.982,v,.23,.197,.228,col,M.cloth,5,3)
    }
  })
}
function basin(city,m,x,z,yaw,w,d,spout){
  if(!city.site(x,z,w,d,yaw,0))return
  const y=city.land.base(x,z)
  city.solid(x,z,w,d,yaw,.644)
  m.at(pose(x,y,z,yaw),()=>{
    masonry(m,0,-2.16,0,w,2.7,d,block,M.stone,5)
    m.floor(0,.566,0,w-.318,d-.311,0x348e85,M.water)
    for(const s of [-1,1]){
      m.box(s*(w-.214)*.5,.57,0,.221,.162,d+.035,stone,M.marble)
      m.box(0,.57,s*(d-.201)*.5,w,.161,.221,stone,M.marble)
    }
    const n=Math.max(1,Math.floor(d/2.5))
    for(let i=0;i<n;i++){
      const v=d*((i+.5)/n-.5)
      m.post(0,.577,v,spout,.053,0x95d3d8,M.jet,7,.014)
      m.post(0,.56,v,.02,.22,0xc0e1df,M.jet,12)
    }
  })
}
function lowerGarden(city,m){
  const rng=random(1158)
  const a=city.survey?[-571,-47]:[-575,-46],b=city.survey?[-669,-104]:[-647,-79],yaw=heading(a,b)
  // Narrow irrigation channels dropping down through the outer terraces.
  for(let i=0;i<11;i++){
    const t=i*4.48+12.1
    const [u,v]=offset(a,2.84,-t,yaw)
    basin(city,m,u,v,yaw,1.32,4.4,i%2===0?.81:.47)
    for(const s of [-1,1]){
      const [x,z]=offset(a,s*6.589,-t,yaw)
      if(i!==5)planter(city,m,rng,x,z,yaw,3.98,4.21,true)
      const [p,q]=offset(a,s*10.66,-t,yaw)
      if(!city.net.surface(p,q,1.7) && !city.objectAt(p,q,1.9) && !city.buildingAt(p,q,.82)){
        if(i%4===0)city.prop('palm',p,q,0,.28,9.33+rng()*2.6)
        else if(i%3===0)city.prop('tree',p,q,0,.205,5.25+rng()*1.14)
        else city.prop('cypress',p,q,0,.266,7.44+rng()*3.22)
      }
    }
  }
  for(let i=0;i<4;i++){
    const [u,v]=offset(a,18.3,-17-i*10.01,yaw)
    const [r,t]=offset(a,26.95,-18-i*10.01,yaw)
    basin(city,m,u,v,yaw,5.21,7.7,.49)
    planter(city,m,rng,r,t,yaw,4.9,8.75,false)
  }
}

function localRamp(city,m){
  const rng=random(1158),[pie,giro,cima]=accesoLocal
  for(let i=0;i<5;i++){
    const d=9.1+i*6.01
    const [x,z]=offset(pie,7.66,-d,heading(pie,giro))
    if(!city.net.surface(x,z,.55) && !city.objectAt(x,z,1.8))city.prop('cypress',x,z,0,.25,6.53+rng()*2.74)
  }
  parapet(m,city,pie,giro,[[10,66]])
  parapet(m,city,giro,cima,[[0,5],[9,19]])
}

function hillGates(city,m){
  const first=along(climb[4],climb[5],.5)
  city.entrances.set(0,{...places[0],p:first,access:[-572.43,-6.42],face:first,pitch:-.31,
    carAccess:[-581.82,6.53],roadside:[...first,-.368]})
  const bell=campana
  const yaw=.358
  const p2=(u,v)=>offset(bell,u,v,yaw)
  city.entrances.set(31,{...places[31],p:bell,access:p2(12.38,4.87),face:p2(71.37,16.9),pitch:.207,
    carAccess:[-654.5,-4.31],roadside:[...bell,-.263]})
  if(city.land.ascent)return
  const a=[-583.51,-54.39],b=[-665.6,-101.47]
  walkPath(city,m,a,b,3.811)
  walkPath(city,m,[-594.71,-49.16],a,3.912)
}

function walkPath(city,m,a,b,w){
  const n=Math.ceil(distance(a,b)/1.52),yaw=heading(a,b)
  const sample=(i,u,h)=>{
    const [x,z]=offset(along(a,b,i/n),u,0,yaw)
    return [x,city.land.base(x,z)+h,z]
  }
  for(let i=0;i<n;i++){
    const strip=(u,v,c,h)=>m.quad(sample(i,u,h),sample(i,v,h),sample(i+1,v,h),sample(i+1,u,h),c,M.tile,[0,0,(v-u)/2,.716],[0,1,0])
    strip(-w*.5,w*.5,0xe4cda9,.001)
    for(const s of [-1,1])strip(s*w*.5,s*(w*.5+.171),0xb36a43,.013)
  }
}
