import { angle,clamp,mix,smooth } from './math.js'
import { parkedAtSection } from './contactos.js'
import { towRear } from './surbus.js'

import { articulated, trailer } from './bus-types.js'

// Allow for front and rear overhang. Pick the smallest lateral shift and
// change in heading which clear an entire body, then spread the correction
// along the approach. This keeps the original lane on straight, clear roads.
const choices=[]
for(let j=-13;j<=13;j++)for(let k=-13;k<=13;k++){
  const side=j*.161,turn=k*.033
  if(j || k)choices.push({side,turn,cost:side*side+turn*turn*22})
}
choices.sort((a,b)=>a.cost-b.cost)
function conflict(city,p,body,r){
  const u=Math.sin(p.yaw),v=Math.cos(p.yaw)
  for(const z of body.probes){
    const hit=city.collision(p.x-z*u,p.z+z*v,r)
    if(hit && hit!=='edge')return true
  }
  return parkedAtSection(city,p,body,r-body.radius)
}
function freePose(city,p,body,r){
  const u=Math.cos(p.yaw),v=Math.sin(p.yaw)
  const q={}
  for(const {side,turn} of choices){
    q.x=p.x+u*side
    q.z=p.z+v*side
    q.yaw=p.yaw+turn
    if(!conflict(city,q,body,r))return {x:u*side,z:v*side,turn}
  }
}
function apply(frames,original,index,correction,range){
  const {x,z,turn}=correction
  const factor=Math.min(1,2.54/(Math.hypot(x,z)||1))
  for(let j=Math.max(0,index-range);j<=Math.min(frames.length-1,index+range);j++){
    const weight=smooth(1,.018,Math.abs(j-index)/range)
    const p=frames[j],q=original[j]
    // Blend offsets measured from the unmodified lane. Accumulating one
    // correction per probe around a hairpin can otherwise drive a coach
    // ever farther from the street with each successive pass.
    p.x=mix(p.x,q.x+x*factor,weight)
    p.z=mix(p.z,q.z+z*factor,weight)
    p.yaw=mix(p.yaw,q.yaw+turn,weight)
  }
}
export function clearance(city,path,b,curve){
  const n=Math.ceil(path.total/.623),dx=path.total/n
  const base=Array.from({length:n+1},(_,i)=>path.frame(i*dx))
  const frames=base.map(p=>({...p}))
  const problems=new Set()
  let changed=false
  for(let pass=0;pass<7;pass++){
    let adjusted=false,axle=null
    const radius=b.radius+(pass<2?.21:pass<4?.153:pass<6?.101:.068)
    const radiusSteps=[14,11,8,6,4,3,2][pass]
    for(let i=0;i<frames.length;i++){
      const p=frames[i],q=base[i]
      const check=!pass || problems.has(i)
      let moved=false
      if(check && conflict(city,p,b,radius)){
        const adjust=freePose(city,q,b,radius)
        if(adjust){
          apply(frames,base,i,adjust,radiusSteps)
          moved=true
        }
      }
      if(b===articulated){
        const hitch={...p,rearAxle:axle}
        const rear=towRear(hitch)
        axle=hitch.rearAxle
        if(check && conflict(city,rear,trailer,radius)){
          const adjust=freePose(city,rear,trailer,radius)
          if(adjust){
            // A lateral movement of the hitch leads the rear axle.
            const shift=-adjust.turn*2.761
            const k=Math.max(0,i-5)
            const x=frames[k].x-base[k].x+adjust.x+Math.cos(rear.yaw)*shift
            const z=frames[k].z-base[k].z+adjust.z+Math.sin(rear.yaw)*shift
            apply(frames,base,k,{x,z,turn:frames[k].yaw-base[k].yaw},radiusSteps+3)
            moved=true
          }
        }
      }
      if(moved){
        for(let j=i-25;j<=i+33;j++)problems.add(j)
        adjusted=changed=true
      }
    }
    if(!adjusted)break
  }
  if(!changed)return path
  // Re-measure the length and project manual steering onto the adjusted
  // lane. Interpolate the corrected heading separately from position.
  const track=curve(frames.map(p=>[p.x,p.z]))
  const frame=s=>{
    const i=track.segment(s)
    const a=frames[i],b=frames[i+1]
    const len=track.arcs[i+1]-track.arcs[i]
    const t=clamp((s-track.arcs[i])/(len||1),0,1)
    return {x:mix(a.x,b.x,t),z:mix(a.z,b.z,t),yaw:a.yaw+angle(b.yaw-a.yaw)*t}
  }
  return {...track,frame}
}
