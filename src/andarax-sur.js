import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'
import { along, distance, heading, nearest, offset, pose, TAU } from './math.js'
import { settleGarden, walkway } from './suelo.js'

const green=0x155346,iron=0x223f39,gold=0xd7a13c,ivory=0xfff0cc,stone=0xe0b785
const pillar=2.86

// El arco deja paso por debajo y por los dos laterales. El camino del
// Sauce y el carril bici se separan a pocos metros de los pilares.
function gate({m,rect,soffit,tree}){
  for(const s of [-1,1]){
    const x=s*pillar
    rect(x,0,.926,.926,3.98)
    m.box(x,1.596,0,.727,3.653,.727,stone,M.stone)
    for(const y of [.14,.59,3.11,3.413]){
      m.box(x,y,0,.876,.155,.876,ivory,M.marble)
      m.box(x,y-.081,0,.917,.056,.917,green,M.porcelain)
    }
    for(const i of [-1,1]){
      m.box(x,1.869,i*.374,.445,2.184,.031,green,M.porcelain)
      for(let j=0;j<5;j++){
        m.at(pose(x,1.051+.41*j,i*.404,0,0,Math.PI/4),()=>m.box(0,0,0,.241,.241,.032,gold,M.porcelain))
      }
    }
    m.post(x,3.489,0,.22,.186,iron,M.metal,10,.126)
    m.ellipsoid(x,3.812,0,.204,.229,.204,0xffdb94,M.lamp,12,7)
    m.post(x,4.008,0,.088,.166,green,M.metal,10,.027)
    tree(4.21*s,-3.96,'palm',8.9)
  }
  m.box(0,3.12,0,4.98,.552,.175,green,M.metal)
  soffit(0,0,5.08,.264,2.84)
  for(const y of [2.858,3.383])m.box(0,y,0,5.069,.037,.196,gold,M.metal)
  letters(m,'PARQUE DEL ANDARAX',[0,3.127,.091],[1,0],4.59,.441,ivory)
  letters(m,'SALIDA SUR',[0,3.127,-.091],[-1,0],4.59,.441,ivory)
  const crest=x=>4.64-1.153*(x/2.677)**2
  for(let i=-16;i<16;i++){
    const x=i*.164,u=x+.164
    for(const h of [0,-.139])m.tube([x,crest(x)+h,0],[u,crest(u)+h,0],.042,.042,green,M.metal,7)
    if(Math.abs(x)>.697 && Math.abs(x)<2.34)
      m.post(x,3.389,0,crest(x)-3.415,.019,green,M.metal,6)
  }
  const sun=(t,r)=>[r*Math.cos(t),3.953+r*Math.sin(t),0]
  m.ellipsoid(...sun(0,0),.233,.233,.051,gold,M.metal,15,7)
  for(let i=0;i<16;i++){
    const t=i*TAU/16
    m.tube(sun(t,.247),sun(t,i%2?.477:.533),.026,.018,gold,M.metal,6)
  }
}

export function southGate(world){
  const {city}=world,local=city.map.source==='local',first=city.streetProps.length
  const origin=local?[3013.38,1991,.049]:[2951.4,2592.19,.21]
  const {p}=forecourt(world,origin,gate,12,225)
  settleGarden(city,first)
  const view={key:'Sur',description:'Entrada sur del Andarax',access:p(local?0:-1.08,6.12),face:p(0,-7),pitch:-.091}
  city.vega.gate=view
  return view
}

function path(site,trail,local){
  const {tree,rng}=site
  const points=trail.map(([x,z])=>[x-site.x,z-site.z])
  // Terminar antes de la pintura del carril bici y de la pista de grava.
  if(!local){
    points[0]=along(points[0],points[1],2.08/distance(points[0],points[1]))
    points.pop()
  }
  walkway(site,points,local?2.89:2.44,0xe4c28e,M.sand,local?.018:-.038)
  if(!local)return
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],yaw=heading(a,b)
    const n=Math.floor(distance(a,b)/7.81)
    for(let k=0;k<n;k++){
      const centre=along(a,b,(k+.5)/n)
      for(const s of [-1,1]){
        const [u,v]=offset(centre,3.47*s,0,yaw)
        if(points.some((q,j)=>j && nearest(u,v,points[j-1],q).d<2.88))continue
        tree(u,v,(i+k)%3?'tree':'palm',6.82+2.53*rng())
      }
      const s=i%2?-1:1
      tree(...offset(centre,2.19*s,0,yaw),k%3?'bench':'lamp',k%3?.94:4.7,yaw+s*Math.PI/2)
    }
  }
}

export function* parkTrails(world){
  const {city}=world,first=city.streetProps.length
  for(const c of city.courses||[])for(const trail of c.walk?.trails||[]){
    const [x,z]=along(trail[0],trail.at(-1),.5)
    const r=Math.max(...trail.map(q=>distance(q,[x,z])))+8
    forecourt(world,[x,z,0],site=>path(site,trail,city.map.source==='local'),r,250)
    yield
  }
  settleGarden(city,first)
}
