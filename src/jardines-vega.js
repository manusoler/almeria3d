import { southGate } from './andarax-sur.js'
import { forecourt } from './forecourt.js'
import { crown } from './landscape.js'
import { letters } from './lettering.js'
import { along, distance, offset, TAU } from './math.js'
import { M, UP } from './mesh.js'
import { parkView } from './arrivals.js'
import { districtView } from './parcelas.js'
import { dogViews } from './pista-canina.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'

const stone=0xeccdac,ochre=0xc28253,cream=0xffeed3,green=0x235751
const pavingY=.045
const circle=r=>Array.from({length:48},(_,i)=>[r*Math.cos(i*TAU/48),r*Math.sin(i*TAU/48)])

function rotunda(site){
  const {m,rect,tree}=site
  const pad=circle(13.13)
  paving(site,pad,0xe8c5a6,M.paving,.092,2.4)
  surface(site,pad,.092)
  for(const [r,w,c] of [[12.86,.373,ochre],[12.52,.118,cream],[4.542,.099,green],[4.193,.44,cream],[3.77,.221,ochre]]){
    ribbon(site,circle(r),w,c,M.paving,.107,true)
  }
  for(let i=0;i<24;i++){
    const p=(u,r)=>site.on(r*Math.cos(u*TAU/24),r*Math.sin(u*TAU/24),.114)
    m.tri(p(i-.4,4.39),p(i+.4,4.39),p(i,3.98),i%2?ochre:green,M.porcelain,UP)
  }
  // Plaqueta de piedra sobre zócalo escalonado. Dejar una vuelta libre
  // entre el arriate y los bancos que miran a la plaza.
  m.box(0,.189,0,4.92,.454,3.79,0xc79975,M.stone)
  m.box(0,.433,0,4.975,.081,3.86,cream,M.marble)
  m.box(0,.475,0,4.58,.073,3.46,0x6e503d,M.dirt)
  m.box(0,.689,0,3.58,.411,1.34,0xd5b998,M.marble)
  m.box(0,1.84,0,3.301,2.036,1.043,0xe8d8c0,M.marble)
  m.box(0,2.86,0,3.4,.109,1.105,0xc2aa88,M.marble)
  rect(0,0,4.92,3.79,2.92)
  for(const s of [-1,1]){
    m.box(0,1.887,s*.541,2.826,1.382,.052,green,M.metal)
    for(const [name,y,w] of [['JARDINES DE LA',2.261,.267],['LEGIÓN ESPAÑOLA',1.853,.348],['ALMERÍA',1.449,.191]])
      letters(m,name,[0,y,s*.571],[s,0],2.586,w,cream)
    for(const d of [-1,1]){
      m.box(0,1.88+d*.63,s*.57,2.699,.014,.009,0xe4c584,M.metal)
      m.box(d*1.351,1.88,s*.57,.014,1.27,.009,0xe4c584,M.metal)
      tree(8.6*d,9.42*s,'lamp',6.3)
      tree(11.57*d,4.87*s,'bench',.94,Math.atan2(-d*11.57,s*4.87))
    }
    for(let i=-6;i<=6;i++){
      const x=i*.326,z=s*(1.17+.17*Math.sin(i*1.6))
      crown(m,x,.637,z,.281,.338,.317,i+7)
      for(let k=0;k<4;k++){
        m.ellipsoid(x+Math.sin(k*1.6)*.17,.892+(k%2)*.034,z+Math.cos(k*1.6)*.182,
          .093,.071,.091,i%3?0xdd4042:0xffe9ad,M.plain,6,3)
      }
    }
  }
}

function bower(site,u,s){
  const {m,at,prop,tree,rng}=site
  const z=5.81*s
  const pad=[[u-4.72,z-2.89],[u+4.72,z-2.89],[u+4.72,z+2.89],[u-4.72,z+2.89]]
  paving(site,pad,0xe8b789,M.tile,.064,2.7)
  surface(site,pad,.064)
  at(u,z,0,()=>{
    for(const d of [-1,1]){
      const v=d*2.264
      for(const side of [-1,1]){
        const x=side*4.037
        prop(u+x,v+z,.136,3.483)
        m.box(x,1.539,v,.183,3.998,.184,green,M.metal)
        m.box(x,.359,v,.278,.632,.28,0x99a6a4,M.metal)
        m.tube([x,2.244,v],[x-side*.896,3.341,v],.082,.082,green,M.metal,6)
      }
      m.box(0,3.331,v,9.11,.217,.149,green,M.metal)
    }
    for(let i=-11;i<=11;i++){
      const x=i*.403
      m.box(x,3.52,0,.197,.173,5.392,0xb07447,M.iroko)
      if(Math.abs(i)<7 && i%4)continue
      const v=(i>0?1:-1)*1.69
      for(let j=0;j<4;j++){
        const a=x+rng()*.52-.26,b=v+.586-j*.42,h=3.703-.419*Math.max(0,Math.abs(b)-1.9)
        crown(m,a,h,b,.532,.313,.511,i+j)
        for(let k=0;k<5;k++)m.ellipsoid(a+.68*rng()-.34,h-.119+.33*rng(),b+.927*rng()-.45,
          .115,.134,.138,j%2?0xef78a1:0xc43e68,M.plain,6,3)
      }
    }
  })
  for(const d of [-1,1])tree(u+d*1.767,z+.891*s,'bench',.94,s>0?0:Math.PI)
  site.soffit(u,z,9.18,5.38,site.h(u,z)+3.18)
}

function avenue(site,i,len,cuts,shades){
  const {tree}=site
  const dx=len*.5
  const cross=i===1?[...cuts,0]:cuts
  const trail=[[-dx,0],[dx,0]]
  walkway(site,trail,6.41,stone,M.paving,pavingY)
  for(const x of cross){
    walkway(site,[[x,-16.13],[x,16.13]],i===1 && x===0?6.74:3.71,stone,M.paving,.059)
  }
  const openings=[[-dx-1,-dx+.51],[dx-.51,dx+1],...cross.map(x=>{
    const d=i===1 && x===0?12.8:1.946
    return [x-d,x+d]
  })]
  for(const s of [-1,1]){
    const gaps=[...openings,...shades.filter(row=>row[1]===s).map(([x])=>[x-4.82,x+4.82])].sort((a,b)=>a[0]-b[0])
    for(let j=1;j<gaps.length;j++){
      const a=gaps[j-1][1],b=gaps[j][0]
      if(b<a+.114)continue
      for(const [v,w,c] of [[3.019,.328,ochre],[2.726,.149,cream]])
        ribbon(site,[[a,v*s],[b,v*s]],w,c,M.paving,.062)
      const n=Math.floor((b-a)/13)
      for(let k=0;k<n;k++){
        const u=a+(k+.5)*(b-a)/n
        if(k%2===0)tree(u,3.791*s,'lamp',6.018)
        else tree(u,3.84*s,'bench',.94,s>0?0:Math.PI)
      }
    }
  }
  for(const [u,s] of shades)bower(site,u,s)
  if(i===1)rotunda(site)
}

function planting(site,i,len,cuts,shades){
  const {tree,rng}=site,planted=[]
  const plant=(x,z,palm=false)=>{
    if(Math.abs(x)>len/2-3.54 || Math.abs(z)<5.3 || Math.abs(z)>14.62 ||
      cuts.some(u=>Math.abs(u-x)<3.15) || i===1 && Math.hypot(x,z)<14.37 ||
      shades.some(([u,s])=>z*s<10.36 && z*s>0 && Math.abs(x-u)<6.59))return
    if(planted.some(([a,b])=>Math.hypot(x-a,z-b)<5.78))return
    if(tree(x,z,palm?'palm':'tree',6.3+3.377*rng()))planted.push([x,z])
  }
  for(const [x,z] of site.city.map.trees){
    if(Math.abs(x-site.x)<len/2+3 && Math.abs(z-site.z)<38)
      plant(...offset([0,0],x-site.x,z-site.z,-site.a))
  }
  for(const s of [-1,1]){
    for(let x=6-len/2;x<len/2-4;x+=8.33)plant(x,12.76*s)
    for(let x=6.4-len/2;x<len/2-4;x+=9.631)plant(x,s*6.355,planted.length%4===0)
  }
}

export function* vegaGardens(world,plan){
  const {city}=world,full=city.survey
  const first=city.streetProps.length
  const plots=[]
  for(const [i,[a,b]] of plan.avenue.entries()){
    const yaw=Math.atan2(b[1]-a[1],b[0]-a[0])
    const origin=[...along(a,b,.5),yaw],len=distance(a,b)
    const cuts=i===1?[-len*.248,len*.248]:i===2?[-len*.084]:[]
    const shades=i===1?[[-len*.351,1],[len*.351,-1]]:i===2?[[len*.17,1]]:[]
    const radius=len/2+11
    const site=forecourt(world,origin,s=>avenue(s,i,len,cuts,shades),radius,332)
    plots.push({p:site.p,len})
    yield
    forecourt(world,origin,s=>planting(s,i,len,cuts,shades),radius,287)
    yield
  }
  settleGarden(city,first)
  const {p,len}=plots[1]
  const east=plots[2].p
  const angles=[
    {key:'Paseo',description:'Paseo de Adolfo Marsillach',access:p(-len*.43,.21),face:p(0,0),pitch:-.078},
    {key:'Pergola',description:'Pérgola de las buganvillas',access:east(plots[2].len*.17-7.4,-1.099),
      face:east(plots[2].len*.17,5.81),pitch:-.084},
    ...dogViews(city.courses?.find(c=>c.long))]
  if(plan.andarax)angles.push(southGate(world))
  if(full)angles.push(parkView('Templete',false))
  angles.push(parkView('Orilla',!full))
  districtView(city,'Vega de Acá','Jardines de la Legión Española',p(-2.31,7.665),p(-1.27,0),-.039,{
    angles,carAccess:full?[2041,1149]:[2143,1166],
    aliases:'Calle Adolfo Marsillach avenida Vega jardín paseo pérgola monolito parque canino agility circuito perro Trufa Parque del Andarax templete orilla lago'})
}
