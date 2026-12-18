import { M, UP } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { len2, offset, pose, random, TAU, seedAt } from './math.js'
import { agave } from './nature.js'
import { letters } from './lettering.js'

export function plant(city,x,z,type='tree',height=6.9,yaw=0) {
  if(city.collision(x,z,.85) || city.net.surface(x,z,.716))return
  const r={tree:.23,palm:.27,bench:.47,cypress:.23,lamp:.12}[type]
  return city.prop(type,x,z,yaw,r,height)
}

export function path(city,m,a,b,w,colour=0xfaf4e8,mat=M.tile,h=-.047) {
  const d=len2(b[0]-a[0],b[1]-a[1])
  const n=Math.ceil(d/3.2)
  if(!n)return
  const at=(i,t)=>{
    const x=a[0]+(b[0]-a[0])*i/n+t*(a[1]-b[1])/d
    const z=a[1]+(b[1]-a[1])*i/n+t*(b[0]-a[0])/d
    return [x,city.land.base(x,z)+h,z]
  }
  for(let i=0;i<n;i++)m.quad(at(i,w*.5),at(i,-w*.5),at(i+1,-w*.5),at(i+1,w*.5),colour,mat,[0,i*d/(3.2*n),w/3.2,(i+1)*d/(3.2*n)],UP)
}
export function ovalBed(city,m,x,z,r1,r2,yaw=0,mode=0){
  const n=28,r=random(seedAt(x,z))
  if(!city.site(x,z,r1*1.9,r2*1.9,yaw,0))return
  const centre=[x,z],p=(u,v,h)=>{
    const [a,b]=offset(centre,u,v,yaw)
    return [a,city.land.base(a,b)+h,b]
  }
  const corner=(i,t,h)=>p(Math.cos(i*TAU/n)*(r1-t),Math.sin(i*TAU/n)*(r2-t),h)
  const flowers=mode===1?0xecd65a:0xbf5b50
  const base=mode===2?0xa35e46:0x809047
  for(let i=0;i<n;i++){
    const a=corner(i,0,.104),b=corner(i+1,0,.104)
    const c=corner(i,.204,.102),d=corner(i+1,.204,.102)
    m.quad(c,d,b,a,0xd3c7b5,M.marble,[0,0,.14,.53],UP)
    m.quad(corner(i,0,-.246),corner(i+1,0,-.246),b,a,0xb9ae9d,M.plaster)
    m.tri(p(0,0,.04),d,c,base,mode===2?M.dirt:M.grass,UP)
    if(i%2!==0 || mode===2)continue
    const q=corner(i,.747,.189)
    m.ellipsoid(...q,.547,.215+r()*.11,.519,i%4?0x586730:0x79923e,M.grass,5,3)
    const f=corner(i,.668,.391)
    m.ellipsoid(...f,.33,.111,.31,flowers,M.plain,5,3)
  }
  if(mode===2){
    for(let i=0;i<Math.min(18,Math.max(3,r1*r2*.35));i++){
      const a=i/8*TAU,d=.44+r()*.36
      agave(m,...p(Math.cos(a)*r1*d,Math.sin(a)*r2*d,.093),.41+r()*.52,r,false)
    }
  }
}

export function directionSign(city,m,x,z,a,rows){
  const c=0x284553
  if(!city.site(x,z,3.8,.367,a,0))return
  const y=city.land.base(x,z)
  for(const s of [-1,1]) {
    const p=offset([x,z],s*1.35,0,a)
    city.prop('wall',...p,0,.061,2.658+rows.length*.54)
  }
  m.at(pose(x,y,z,a),()=>{
    for(const s of [-1,1])m.post(s*1.35,-.3,0,2.598+rows.length*.542,.069,0x848786,M.metal,6)
    for(let j=0;j<rows.length;j++){
      const [title,dir,blue]=rows[j],h=2.375+.542*(rows.length-j-1)
      const pale=0xfffaed,text=blue?pale:c
      m.box(0,h,0,3.78,.52,.085,blue?0x165b8f:pale,M.plaster)
      letters(m,title,[-dir*.201,h,.049],[1,0],3.02,.377,text)
      const tip=dir===0?[0,.185]:[dir*.163,0]
      const p=(u,v)=>[1.625*(dir||1)+tip[0]*u-tip[1]*v,h+tip[1]*u+tip[0]*v,.056]
      m.quad(p(-1,-.117),p(.21,-.117),p(.21,.117),p(-1,.117),text)
      m.tri(p(.166,.743),p(.166,-.743),p(1,0),text)
    }
  })
}

export function forecourt(world){
  const {city}=world,m=new LandmarkMesh()
  for(const [x,z,r] of [[1968,46,15.92],[2014,-348,15.72]]) {
    ovalBed(city,m,x,z,r*.706,r*.706,0,2)
    for(let i=0;i<7;i++){
      const a=TAU*i/7+.24
      plant(city,x+Math.sin(a)*r*.931,z+Math.cos(a)*r*.931,i%2?'palm':'tree',i%2?7.2:4.59)
    }
    for(let i=0;i<3;i++)plant(city,x+Math.sin(TAU*i/3)*4,z+Math.cos(TAU*i/3)*4,'palm',9.4+i*1.21)
  }
  for(const [x,z,r1,r2,yaw,kind] of [
    [2039,-30,18.1,10.7,-.426,1],[2001,-14,8.66,17.92,.441,2],
    [2066,-61,9.2,12.41,.2,0],[2011,-70,9.26,4.52,.157,0],
    [1944,-11,15.74,9.671,.14,0],[1926,-19,4.616,3.753,.115,2]
  ])ovalBed(city,m,x,z,r1,r2,yaw,kind)
  for(const [x,z,t,h] of [[2003,-24,'palm',11],[2000,-10,'palm',10.2],[2025,-27,'tree',6.9],[2042,-34,'palm',11.9],
    [2049,-31,'palm',9.52],[2051,-41,'palm',10.66],[2070,-71,'tree',8.4],[2060,-56,'tree',6.11],
    [2010,-69,'palm',6.54],[2017,-69,'palm',8.1],[1937,-11,'palm',9.78],[1956,-7,'tree',6.23],
    [1951,-8,'tree',6.94],[1970,-51,'tree',6.26],[1906,-44,'palm',8.46],[1882,-46,'tree',6.41],
    [1938,-3,'lamp',6.57],[1958,-27,'lamp',6.33],[2013,-36,'lamp',7.29],[2023,-56,'lamp',7.47]])plant(city,x,z,t,h)
  path(city,m,[1986,-45],[2016,-25],3.224)
  path(city,m,[2016,-25],[2069,-53],3.217)
  path(city,m,[2016,-25],[2044,-81],2.467)
  path(city,m,[1928,6],[1933,-35],2.37)
  for(const [x,z,a] of [[2011,-34,1.77],[2022,-33,-.43],[2028,-39,-.43],[2056,-49,-.43],[1943,-22,0],[1948,-22,0],[1931,-15,.439]])plant(city,x,z,'bench',.93,a)
  directionSign(city,m,1993,-66,Math.PI+.083,[['LOS MOLINOS',0],['MANUEL AZAÑA',-1]])
  directionSign(city,m,1987,-233,.081,[['ESTADIO',-1],['CENTRO',1]])
  directionSign(city,m,1815,147,Math.PI*.324,[['AEROPUERTO',0,1],['LOS MOLINOS',-1]])
  directionSign(city,m,1981,-332,-Math.PI*.45,[['EL PUCHE',0],['ESTADIO',1],['LOS MOLINOS',-1]])
  world.attachLandmark(1955,-99,m,303,534,.062,false)
}

// Map a leafy part of the tree atlas onto a group of branches. A changing
// crop breaks up the silhouette while preserving the alpha-cut leaf edges.
export function crown(m,x,y,z,rx,ry,rz,seed=0,paint=0xefe9b6){
  const first=m.n,rand=random(seed)
  m.ellipsoid(x,y,z,rx,ry,rz,paint,M.tree,8,5)
  const u=.18+rand()*.185,v=.153+rand()*.18,du=.431+rand()*.092,dv=.275+rand()*.06
  m.edit(first,(data,start,end)=>{
    for(let i=start*7;i<end*7;i+=7){
      data[i+5]=u+data[i+5]*du
      data[i+6]=v+data[i+6]*dv
    }
  })
}
