import { Grid, bounds, clamp, mix, smooth } from './math.js'
import { sidewalk } from './aceras.js'

const DESNIVEL=3
// Cut a narrow, level bed across the hillside for drivable streets. Shared
// junctions must have exactly the same elevation in every approach. Beyond
// the kerb, gradually return to the surrounding terrain.
export class StreetGrades {
  constructor(edges,land){
    if(edges)for(const _ of this.build(edges,land)){}
  }
  // Staged construction: the loader yields between batches of streets.
  *build(edges,land,nivelPista){
    const grid=this.grid=new Grid(19)
    const nodes=new Map(),lines=[]
    const level=nivelPista||((x,z)=>land.base(x,z))
    const get=n=>{
      if(!nodes.has(n))nodes.set(n,{h:level(...n.p)})
      return nodes.get(n)
    }
    for(const e of edges){
      if(e.id%1024===1023)yield
      if(!nivelPista && (e.road.foot || e.road.hw==='track' || e.vado))continue
      if(!nivelPista && !land.heights && (Math.min(e.a[0],e.b[0])>85 || Math.min(e.a[1],e.b[1])>1600))continue
      const n=Math.max(1,Math.ceil(e.len/(nivelPista?3.6:9.6)))
      const step=e.len/n,profile=[get(e.from)]
      for(let i=1;i<n;i++)profile.push({h:level(e.a[0]+step*i*e.dx,e.a[1]+step*i*e.dz)})
      profile.push(get(e.to))
      const paved=e.road.width*.5+1.87
      const extent=paved+10
      const line={e,profile,step,paved,extent,limit:step*(e.road.major?.093:.143),n}
      lines.push(line)
      grid.insert(line,bounds([e.a,e.b]),Math.max(extent,e.road.width*.5+sidewalk(e.road)+10.1))
    }
    this.lines=lines
    yield
    yield* this.relax()
    if(!nivelPista && land.heights?.mdt)yield* this.ensanchar(level)
  }
  // En un desmonte o un terraplén la explanación abarca la acera entera.
  // La calzada, el dibujo y los peatones leen después la misma cota.
  *ensanchar(level){
    let count=0
    for(const line of this.lines){
      if(++count%1024===0)yield
      const {e,profile,step}=line,borde=e.road.width*.5+sidewalk(e.road)
      if(borde+.1<=line.paved)continue
      if(!profile.some(({h},i)=>[-borde,borde].some(u=>
        Math.abs(level(e.a[0]+step*i*e.dx-e.dz*u,e.a[1]+step*i*e.dz+e.dx*u)-h)>DESNIVEL)))continue
      line.paved=borde+.1
      line.extent=line.paved+10
    }
  }
  *relax(){
    const lines=this.lines
    // Approach the grade limit from both directions without introducing
    // discontinuities at nodes. Do not change the natural slope of streets
    // that are already within the limits.
    for(let i=0;i<38;i++){
      if(i%8===7)yield
      for(const {profile,limit,n} of lines){
        for(let j=0;j<n;j++){
          const k=i%2?n-1-j:j,a=profile[k],b=profile[k+1]
          const d=b.h-a.h
          if(Math.abs(d)<limit)continue
          const rise=(d-Math.sign(d)*limit)*.78
          a.h+=rise;b.h-=rise
        }
      }
    }
  }
  // Landmarks level plots, some of which extend to the kerb. Sample the
  // new profile once at each shared axial point, enforce longitudinal grade
  // limits again and let that profile govern the full paved width. Otherwise
  // the two sides of the same lane could inherit two different land heights.
  finish(land){for(const _ of this.finishing(land)){}}
  // The same work in stages, so that the loader can yield between them.
  *finishing(land){
    if(this.ready || !land.heights?.mdt)return
    const affected=new Set()
    for(const {e,profile,step} of this.lines){
      for(let i=0;i<profile.length;i++){
        const point=profile[i]
        if(affected.has(point))continue
        const x=e.a[0]+step*i*e.dx,z=e.a[1]+step*i*e.dz
        if(!land.pads.cells.has(land.pads.key(x,z)))continue
        point.h=land.padAt(x,z,point.h)
        affected.add(point)
      }
    }
    yield
    yield* this.relax()
    yield
    yield* this.matchLevels()
    this.ready=true
  }
  // Consecutive samples of independent carriageways do not share graph
  // nodes, even on the same road. Keep them close on steep hills. Without
  // these ties a narrow median can become a cliff across a lane. Elevated
  // crossings get their own surface when a separate deck is present.
  *matchLevels(){
    const bins=new Map(),seen=new Set(),constraints=[]
    let count=0
    for(const {e,profile,step} of this.lines){
      if(++count%2048===0)yield
      for(let i=0;i<profile.length;i++){
        const point=profile[i]
        if(seen.has(point))continue
        seen.add(point)
        const x=e.a[0]+step*i*e.dx,z=e.a[1]+step*i*e.dz
        const k=Math.floor(x/11)+4096*Math.floor(z/11)
        for(let l=k-4096;l<=k+4096;l+=4096)for(let j=l-1;j<=l+1;j++){
          const list=bins.get(j)
          if(!list)continue
          for(const node of list){
            const dx=x-node.x,dz=z-node.z
            const d2=dx*dx+dz*dz
            if(d2>=121 || node.e===e)continue
            const d=Math.sqrt(d2)
            const limit=.11+.081*d
            if(Math.abs(node.point.h-point.h)>limit*.51 || x< -1650 || z< -2700)
              constraints.push({a:point,b:node.point,limit})
          }
        }
        let bin=bins.get(k)
        if(!bin)bins.set(k,bin=[])
        bin.push({x,z,e,point})
      }
    }
    // Alternate neighbour and long-axis constraints. Also project along the
    // short edges of tight curves. Each pass conserves the local mean height.
    yield
    for(let i=0;i<55;i++){
      if(i%8===7)yield
      for(const {a,b,limit} of constraints){
        const d=b.h-a.h
        if(Math.abs(d)<limit)continue
        const u=(d-Math.sign(d)*limit)*.528
        a.h+=u;b.h-=u
      }
      for(const {profile,n,limit} of this.lines){
        for(let j=0;j<n;j++){
          const a=profile[j],b=profile[j+1]
          const d=b.h-a.h
          if(Math.abs(d)<limit)continue
          const u=(d-Math.sign(d)*limit)*.672
          a.h+=u;b.h-=u
        }
      }
    }
  }
  height(x,z,h){
    const lines=this.grid.cell(x,z)
    let w=0,sum=0,blend=0
    for(const line of lines){
      const {e,profile,paved,extent,step,n}=line
      const u=x-e.a[0],v=z-e.a[1]
      const t=clamp(u*e.dx+v*e.dz,0,e.len)
      const dx=u-t*e.dx,dz=v-t*e.dz,d2=dx*dx+dz*dz
      if(d2>=extent*extent)continue
      const a=smooth(extent,paved,Math.sqrt(d2))
      const weight=a/((13+d2)*(13+d2))
      const k=Math.min(n-1,Math.floor(t/step))
      sum+=mix(profile[k].h,profile[k+1].h,t/step-k)*weight
      w+=weight
      blend=Math.max(blend,a)
    }
    return w?mix(h,sum/w,blend):h
  }
}
