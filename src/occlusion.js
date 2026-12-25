import { len2 } from './math.js'

// Axis-aligned bounds in world coordinates. Mesh construction and buffer upload
// happen together: keep the six numbers, not another copy of the vertices.
export function extents(m){
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  const a=m.floats
  for(let i=0;i<m.n*7;i+=7){
    x0=Math.min(x0,a[i]);y0=Math.min(y0,a[i+1]);z0=Math.min(z0,a[i+2])
    x1=Math.max(x1,a[i]);y1=Math.max(y1,a[i+1]);z1=Math.max(z1,a[i+2])
  }
  return [(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,(x1-x0)/2,(y1-y0)/2,(z1-z0)/2]
}

const count=1024,mask=count-1,radToCell=count/(2*Math.PI)

// At eye level each closed building spans a continuous horizontal angle.
// Record only FULL cells, with the farthest possible depth, the lowest
// roofline and the highest floor. Narrow gaps must continue to show through.
export class Occlusion {
  constructor(land) {
    this.land=land
    this.depth=new Float64Array(count)
    this.above=new Float64Array(count)
    this.below=new Float64Array(count)
    this.spans=new WeakMap()
  }
  start(eye){
    this.eye=eye
    this.depth.fill(Infinity)
    this.active=false
  }
  blockers(buildings){
    const [x,y,z]=this.eye
    for(const b of buildings){
      if(b.passages || b.clearance || b.minHeight || b.holes || b.type==='greenhouse')continue
      const u=b.cx-x,v=b.cz-z,d2=u*u+v*v
      if(d2>90**2 || d2<1)continue
      let span=this.spans.get(b)
      if(!span){
        let base=-Infinity,prev=b.points.at(-1)
        for(const pt of b.points){
          base=Math.max(base,this.land.base(pt[0],pt[1]))
          // drawBuilding deliberately skips degenerate edges.
          if(len2(pt[0]-prev[0],pt[1]-prev[1])<.12)base=Infinity
          prev=pt
        }
        span=[base,this.land.base(b.cx,b.cz)+(b.alero??b.height-(b.rise||0))-.4]
        this.spans.set(b,span)
      }
      const low=y-span[0],high=span[1]-y
      if(low<.12 || high<.12)continue
      let first=Infinity,last=-Infinity,far=0
      for(const pt of b.points){
        const dx=pt[0]-x,dz=pt[1]-z
        const angle=Math.atan2(dz*u-dx*v,dx*u+dz*v)
        first=Math.min(first,angle)
        last=Math.max(last,angle)
        far=Math.max(far,dx*dx+dz*dz)
      }
      if(last-first>=Math.PI-.03 || far>125**2)continue
      const anchor=Math.atan2(v,u)
      const begin=Math.ceil((first+anchor)*radToCell+.002)
      const end=Math.floor((last+anchor)*radToCell-.002)
      const depth=Math.sqrt(far)+.25
      for(let i=begin;i<end;i++){
        const j=i&mask
        if(depth>=this.depth[j])continue
        this.depth[j]=depth
        this.above[j]=high/depth
        this.below[j]=low/depth
        this.active=true
      }
    }
  }
  hidden(box){
    const dx=box[0]-this.eye[0],dz=box[2]-this.eye[2]
    const d=len2(dx,dz),r=len2(box[3],box[5]),near=d-r
    if(near<28)return false
    const dy=box[1]-this.eye[1]
    const up=(dy+box[4]+.08)/near,down=(box[4]-dy+.08)/near
    const angle=Math.atan2(dz,dx),radius=Math.asin(r/d)
    const begin=Math.floor((angle-radius)*radToCell)
    const end=Math.floor((angle+radius)*radToCell)
    for(let i=begin;i<=end;i++){
      const j=i&mask
      if(this.depth[j]>=near || this.above[j]<up || this.below[j]<down)return false
    }
    return true
  }
  filter(list){
    if(!this.active)return
    let write=0
    for(const obj of list){
      if(!obj.hidden && obj.box && this.hidden(obj.box)){
        // A wall that cannot be seen can still cast a shadow in the street.
        if(!obj.cast)continue
        obj.hidden=true
      }
      list[write++]=obj
    }
    list.length=write
  }
}
