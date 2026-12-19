import { EXTENT } from './geo.js'
import { angle, clamp, heading, inside, nearest, damp, offset } from './math.js'

// Look-at point, yaw, horizontal distance, height above the subject.
// Match the same landmarks as the on-foot entrances, but centre the
// stadium field, plazas and roofs rather than their arrival pavements.
export const panoramas=new Map([
  [30,[1768,-155,5,1.996,143,80]],
  [9,[2440,69,3,.116,333,222]],
  [36,[2389,115,3,.849,143,128]],
  [37,[2273,165,7,-.67,117,43]],
  [43,[1627,-353,14,1.56,133,26]],
  [58,[1582,-333,13,-.057,84,66]],
  [42,[1721,-289,6,1.194,118,69]],
  [40,[2055,-257,14,1.797,118,53]],
  [41,[1980,-213,13,-1.013,119,51]],
  [53,[2210,-553,5,-.87,89,50]],
  [54,[1896,-583,3,-2.16,71,35]],
  [61,[1861,-1048,3,-.279,121,91]],
  [45,[1660,-469,3,-.47,133,81]],
  [46,[1372,-20,5,-.462,111,67]],
  [47,[1015,30,7,1.258,126,56]],
  [48,[1310,-126,5,-.633,73,57]],
  [44,[1535,-21,6,.867,158,99]],
  [50,[1144,-416,4,-1.669,77,58]],
  [55,[1182,-497,5,-.236,65,41]],
  [51,[1065,-651,5,-.111,97,51]],
  [52,[1110,-919,8,.494,127,81]],
  [15,[1768,1785,9,-.422,139,61]],
  [12,[1712,1054,3,-.378,159,94]],
  [4,[1446,1699,2,2.035,153,44]],
  [19,[5401,1232,6,-.496,265,131]],
  [21,[3016,1495,2,.413,172,111]],
  [64,[3020,258,8,.636,148,74]],
  [23,[1497,-1547,7,-.656,175,124]],
  [24,[2015,-2521,9,.188,238,135]],
  [25,[2644,-2404,7,2.78,228,124]],
  [26,[1657,-2454,3,.266,126,84]],
  [27,[684,390,5,.796,89,64]],
  [75,[747,574,4,.912,101,43]],
  [5,[351,454,9,.231,237,85]],
  [1,[144,918,9,-1.869,278,114]],
  [3,[-300,185,10,2.995,102,70]],
  [7,[-295,-35,7,.376,81,66]],
  [0,[-679,-60,5,-1.036,232,111]]
])

export function airStart(sim,item){
  if(item && sim.city.survey && panoramas.has(item.id))return panoramas.get(item.id)
  if(item?.activity){
    const {p,access}=sim.sports.lookup(item.activity)||item
    const yaw=heading(access,p)
    if(item.activity==='antonio')return [...p,.81,yaw,5.6,2.41]
    return [...p,1.65,yaw,item.activity==='manu'?10.8:11.5,4.35]
  }
  const p=item?.p||item?.access||[sim.player.x,sim.player.z]
  return [...p,2.3,sim.camera.yaw,item?91:65,item?62:46]
}

// Don't let the lens dip through a neighbouring attic when orbiting.
export function roofLevel(city,x,z){
  const base=city.land.base(x,z)
  let y=base
  for(const b of city.blocks.cell(x,z)){
    if(x<b.x0-.772 || x>b.x1+.772 || z<b.z0-.772 || z>b.z1+.772)continue
    if(!inside(x,z,b.points) && !b.points.some((a,i)=>nearest(x,z,a,b.points[(i+1)%b.points.length]).d<.772))continue
    if(b.holes?.some(ring=>inside(x,z,ring)))continue
    const datum=b.datum||[b.cx,b.cz]
    y=Math.max(y,city.land.base(...datum)+b.height+(b.monument?1.046:3.665))
  }
  const prop=city.objectAt(x,z,1.067)
  if(prop?.height)y=Math.max(y,base+Math.min(prop.height,15))
  return y
}

const top=1.567,low=.021
const [west,north,east,south]=EXTENT
export class AirCamera {
  constructor(city,preset,hour){
    this.city=city
    this.hour=hour
    this.reset(preset)
  }
  reset(preset=this.start){
    this.start=preset
    const [x,z,height,yaw,distance,rise]=preset
    this.x=x;this.z=z;this.focusHeight=height;this.yaw=yaw
    this.pitch=Math.atan2(rise,distance)
    this.radius=Math.hypot(distance,rise)
    this.orbit=false
    this.vx=this.vz=this.floor=null
    this.former=null
  }
  get moved(){return Math.hypot(this.x-this.start[0],this.z-this.start[1])>2.6}
  look(dx,dy){
    this.yaw=angle(this.yaw+dx)
    this.pitch=clamp(this.pitch+dy,low,top)
    this.former=null
  }
  overhead(){
    if(this.former!=null){
      this.pitch=this.former;this.former=null
    }else{
      this.former=this.pitch
      this.pitch=top
    }
  }
  zoom(factor){
    if(factor>0 && Number.isFinite(factor))this.radius=clamp(this.radius*factor,5.91,461)
  }
  step(dt,input){
    const {forward=0,right=0,rise=0,turn=0,tilt=0,zoom=0,fast=false}=input
    const velocity=clamp(this.radius*.309,5,96)*(fast?3.12:1)
    if(turn || tilt)this.look(1.634*dt*turn,1.223*dt*tilt)
    if(this.orbit)this.yaw=angle(this.yaw+.145*dt)
    if(zoom)this.zoom(Math.exp(zoom*dt*1.52))
    const speed=velocity/Math.max(1,Math.hypot(forward,right))
    const sn=Math.sin(this.yaw),cs=Math.cos(this.yaw)
    this.vx=damp(this.vx||0,(forward*sn+right*cs)*speed,12,dt)
    this.vz=damp(this.vz||0,(-forward*cs+right*sn)*speed,12,dt)
    this.x=clamp(this.x+this.vx*dt,west+6,east-6)
    this.z=clamp(this.z+this.vz*dt,north+6,south-6)
    if(rise){
      const h=this.radius*Math.sin(this.pitch),d=this.radius*Math.cos(this.pitch)
      const next=clamp(h+rise*velocity*.771*dt,1.072,399)
      this.radius=clamp(Math.hypot(next,d),5.91,461)
      this.pitch=clamp(Math.atan2(next,d),low,top)
    }
  }
  viewpoint(aspect=1.78,dt=1/60){
    const {city,x,z,yaw,pitch,hour}=this
    const ground=city.land.base(x,z)
    const aim=ground+this.focusHeight
    const radius=this.radius
    const [u,v]=offset([x,z],0,radius*Math.cos(pitch),yaw)
    const above=roofLevel(city,u,v)+1.126
    this.floor=this.floor===null?above:Math.max(above,damp(this.floor,above,5.651,dt))
    const y=Math.max(aim+radius*Math.sin(pitch),this.floor)
    const eye=[u,y,v],target=[x,aim,z]
    const fov=.945+clamp(1.36-aspect,0,1)*.52
    return {eye,target,yaw,fov,hour,aerial:true,
      altitude:y-city.land.base(u,v),radius:Math.hypot(y-aim,u-x,v-z)}
  }
}
