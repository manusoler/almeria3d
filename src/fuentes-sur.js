import { M, UP } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { TAU, pose, distance, along } from './math.js'
import { forecourt } from './forecourt.js'
import { nozzle } from './familias.js'
import { bronzeFigure } from './sirena.js'

const stone=0xefe9dc,top=0xfffdf4,blue=0x598f94,jet=0xc0e7f6
const oval=(u,v,w,d,n=56)=>Array.from({length:n},(_,i)=>[u+w*Math.cos(i*TAU/n),v+d*Math.sin(i*TAU/n)])
const rim=(m,points,y,width=.283)=>{
  for(let i=0;i<points.length;++i){
    const p=points[i],q=points[(i+1)%points.length]
    const len=distance(p,q)
    m.at(pose((p[0]+q[0])*.5,y,(p[1]+q[1])*.5,Math.atan2(q[1]-p[1],q[0]-p[0])),()=>{
      m.box(0,.026,0,len+.084,.144,width,top,M.marble)
      m.box(0,-.093,0,len+.025,.053,width-.027,0xb0a99b,M.metal)
    })
  }
}

// Follow a grass island on both sides of the through lanes. Short strips
// adapt to the slope at the edge, while water surfaces remain horizontal.
function garden(site,shape,cx,cz,k=.975){
  const {m,on,rng}=site
  const p=(pt,s,h)=>on(cx+(pt[0]-cx)*s,cz+(pt[1]-cz)*s,h)
  const grass=[0x547528,0x829c47,0x728a32,0x6a8135]
  for(let i=0;i<shape.length;i++){
    const a=shape[i],b=shape[(i+1)%shape.length],n=Math.ceil(distance(a,b)/1.44)
    for(let j=0;j<n;++j){
      const u=along(a,b,j/n),v=along(a,b,(j+1)/n)
      m.quad(p(u,1,-.22),p(v,1,-.22),p(v,1,.134),p(u,1,.134),stone,M.plaster)
      m.quad(p(u,1,.134),p(v,1,.134),p(v,k,.151),p(u,k,.151),top,M.marble,undefined,UP)
      const steps=Math.ceil(Math.max(distance(u,[cx,cz]),distance(v,[cx,cz]))/2.5)
      const bed=(s,t)=>p(s,k*t,.117)
      for(let f=0;f<steps;++f){
        const l=f/steps,r=(f+1)/steps
        const coords=[bed(u,l),bed(v,l),bed(v,r),bed(u,r)]
        const start=m.n
        for(const q of coords)m.vertex(q,UP,0x93a95e,M.grass,q[0]*.39,q[2]*.39)
        m.index(start,start+1,start+2)
        m.index(start,start+2,start+3)
      }
      const q=p(u,k-.076,.28)
      m.ellipsoid(...q,.726,.346+rng()*.156,.752,grass[i%4],M.grass,7,4)
      if(i%4!==1)m.ellipsoid(q[0]+.117,q[1]+.333,q[2]+.051,.095,.102,.119,i%3?0xffe399:0xc55354,M.plain,5,3)
    }
  }
}

function spout(site,x,z,h,index,y,bright=false){
  const {m}=site
  m.post(x,y,z,.086,.173,bright?0xffedb5:0xbcedff,M.lamp,8)
  nozzle(m,x,y+.066,z,h,index,site.y)
}

function arcJet(m,x,z,u,v,h,y,thick=.032){
  const at=t=>[x+t*(u-x),y+.113*(1-t)+h*t*(1-t)*4,z+t*(v-z)]
  m.post(x,y,z,.123,.062,0x84633a,M.metal,6,.053)
  for(let i=0;i<12;i++)m.tube(at(i/12),at((i+1)/12),thick,thick+.003,jet,M.jet,5,false)
}

function bentPool(site,east){
  const {m,volume,h}=site
  const u=east?-6.129:-8.952,v=east?.907:1.034
  const r=east?11.33:8.832,half=east?16.069:15.556
  const arc=t=>[u-r*(Math.cos(t)-.472)/.528,v+half*Math.sin(t)/.8818]
  const pool=Array.from({length:45},(_,i)=>arc(1.079*(i/22-1)))
  const y=h(u-r*.5,v)+(east?.719:.915)
  volume(pool,-1.06,y,stone,M.marble,0)
  m.polygon(pool,y,blue,M.water)
  rim(m,pool,y,.374)
  for(let i=-6;i<=6;++i){
    const [x,z]=arc(i*.131)
    const ht=1.797+.257*(6-Math.abs(i))
    spout(site,u-.469*(u-x),z,ht,6+i,y,true)
    arcJet(m,x+.639,z,u-.639,z,1.187+.117*(6-Math.abs(i)),y)
  }
  for(const s of [-1,1])for(let i=s>0?0:1;i<5;i++){
    const [x,z]=arc(s*i*.159)
    arcJet(m,u-.419,z,x+.961,z,2.1-.194*i,y,.025)
  }
}

function roundPool(site,u,v,r){
  const {m,h}=site
  const y=h(u,v)+.756
  site.volume(oval(u,v,r,r),-1.11,y,stone,M.marble,0)
  m.post(u,y-.016,v,.034,r-.08,blue,M.water,42)
  rim(m,oval(u,v,r,r,30),y)
  spout(site,u,v,3.98,0,y,true)
  for(let j=0;j<13;j++){
    const t=j*TAU/13,c=Math.cos(t),s=Math.sin(t)
    arcJet(m,u+(r-.265)*c,v+(r-.265)*s,u+.315*c,v+.315*s,1.36,y)
    spout(site,u+.774*c,v+.774*s,1.967,j*.116,y)
  }
}

function median(site,east){
  const {tree}=site
  // Local right-hand street edges differ by over four metres between the two islands.
  const west=east?-.81:-5.103,right=east?15.806:11.989
  const radius=east?22.505:22.797
  for(const d of [-1,1]){
    const cut=d<0?-west:right
    const a=Math.acos(cut/radius)
    const ring=Array.from({length:49},(_,i)=>{
      const t=a*(i/24-1)
      return [d*Math.cos(t)*radius,Math.sin(t)*radius+.441]
    })
    garden(site,ring,(d*radius+(d<0?west:right))*.5,.414,.967)
  }
  bentPool(site,east)
  if(east)roundPool(site,18.915,1.294,2.401)
  else roundPool(site,17.814,.729,3.366)
  for(const s of [-1,1]){
    tree(west-1.904,11.31*s,'palm',s<0?8.59:7.103)
    tree(west-1.079,6.448*s,'lamp',6.26)
    tree(right+1.147,7.623*s,'palm',8.13)
  }
}

function sirenPool(site){
  const {m,volume}=site
  const verge=oval(-.52,-1.287,28.583,11.061,78)
  garden(site,verge,-.52,-1.286,.971)
  // Two shallow curves terminate in semicircular caps.
  const pool=[]
  for(const d of [1,-1]){
    for(let i=-20;i<=20;i++)pool.push([d*i,-d*(6.087-2.46*(i/20)**2)])
    for(let j=1;j<12;j++){
      const t=(j/12-.5)*Math.PI
      pool.push([d*(20+3.696*Math.cos(t)),d*3.627*Math.sin(t)])
    }
  }
  const y=.753
  volume(pool,-1.36,y,stone,M.marble,0)
  m.polygon(pool,y,0x598d97,M.water)
  rim(m,pool,y,.39)
  for(let j=-9;j<=9;j++){
    if(Math.abs(j)<=1)continue
    spout(site,1.871*j,0,1.87+(9-Math.abs(j))*.323,Math.abs(j),y,j%2===0)
  }
  for(const d of [-1,1]){
    for(let i=-6;i<=6;++i){
      const u=i*3.038,z=d*(5.496-2.597*(i/6)**2)
      arcJet(m,u,z,u+.485*i/6,z*.515,1.169,y)
      m.post(u,y+.028,z-.164*d,.091,.139,0xe1eaff,M.lamp,8)
    }
  }
  for(let j=0;j<16;++j){
    const c=Math.cos(TAU*j/16),s=Math.sin(TAU*j/16)
    arcJet(m,c*1.704,s*1.704,c*2.822,s*2.822,.69,y,.039)
  }
  const figure=new LandmarkMesh()
  figure.at(pose(site.x,site.y,site.z,site.a),()=>bronzeFigure(figure,0,y,0,.127))
  site.world.attachLandmark(site.x,site.z,figure,7,586,1)
  for(const d of [-1,1]){
    m.post(.12,y+.059,d*1.347,.126,.31,0xb3a47d,M.metal,12,.213)
    m.post(.12,y+.181,d*1.347,.042,.193,0xffefd5,M.lamp,12)
  }
}

export function southernFountains(world){
  forecourt(world,[1584.7,917.1,-.245],site=>median(site,false),31,492)
  forecourt(world,[1651.8,1434.7,-.126],site=>median(site,true),31,495)
  forecourt(world,[1699.55,1850.47,.687],sirenPool,36,684)
}
