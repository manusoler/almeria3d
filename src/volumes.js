import { Grid, area, bounds, distance, inside, nearRing } from './math.js'

// Simple 3D Buildings maps an envelope plus volumes that occupy all or part
// of it. Never extrude an envelope to the top of its tallest tower.
function belongs(polygon,part) {
  const edges=polygon.points,n=edges.length
  if(n*part.points.length>120000)return false
  for (const p of part.points){
    if(!inside(p[0],p[1],edges) && !nearRing(edges,p[0],p[1],.33))return false
  }
  return !polygon.holes?.some(ring=>part.points.every(p=>inside(p[0],p[1],ring)))
}
function footprint(b){
  let a=Math.abs(area(b.points))
  for(const p of b.holes||[])a-=Math.abs(area(p))
  return Math.max(.01,a)
}

export function volumes(buildings){
  const steps=volumeSteps(buildings)
  for(;;){
    const {done,value}=steps.next()
    if(done)return value
  }
}
// The same result as a generator, for a loader that yields while matching.
export function* volumeSteps(buildings){
  if(!buildings.some(b=>b.part))return buildings
  const grid=new Grid(50),outlines=[],result=[]
  for(const b of buildings){
    if(b.part)continue
    const box=bounds(b.points),parent={b,box,size:footprint(b)}
    outlines.push(parent)
    if(box.x1-box.x0<481 && box.z1-box.z0<481)grid.insert(parent,box,.5)
    if(outlines.length%2048===0)yield
  }
  yield
  let count=0
  for(const part of buildings){
    if(!part.part)continue
    if(++count%512===0)yield
    const box=bounds(part.points)
    let match
    for(const parent of grid.cell(box.cx,box.cz)){
      if(match && match.size<=parent.size)continue
      const {x0,x1,z0,z1}=parent.box
      if(x0>box.x0+.35 || x1<box.x1-.35 || z0>box.z0+.35 || z1<box.z1-.35)continue
      if(belongs(parent.b,part))match=parent
    }
    if(!match)result.push(part)
    else (match.parts??=[]).push({...part,name:part.name||match.b.name,
      type:part.type==='yes'?match.b.type:part.type,height:part.height||match.b.height})
  }
  for(const {b,size,parts} of outlines){
    if(++count%2048===0)yield
    if(!parts){result.push(b);continue}
    const ground=parts.filter(p=>!p.minHeight)
    const covered=ground.reduce((sum,p)=>sum+footprint(p),0)
    if(covered>=size*.94 && covered<=size*1.065){
      for(const p of parts)result.push(p)
      continue
    }
    // A tower on only one corner of the parcel, or a storey over a base.
    // Keep the continuous street frontage and start extensions at roof level.
    let height=b.height||Infinity
    for(const p of parts)height=Math.min(height,p.minHeight||p.height||height)
    if(!Number.isFinite(height)){result.push(b);continue}
    if(!ground.length || !ground.some(p=>p.height) || b.height && ground.some(p=>p.height>b.height))result.push({...b,height})
    else result.push({...b,height:Math.min(height,3.2),roof:undefined})
    const base=result.at(-1).height
    for(const p of parts){
      const minHeight=Math.max(p.minHeight||0,base)
      if(!p.height || p.height-minHeight>=.5)result.push({...p,minHeight})
    }
  }
  return result
}

// The pitches apply only to convex, four-sided roofs. Other footprints keep
// their original flat roof and courtyards, rather than spanning an open patio.
export function roofRise(b,height){
  if(!b.roof || b.points.length!==4 || b.holes)return 0
  let width=Infinity
  const pts=b.points,sign=Math.sign(area(pts))
  for(let i=0;i<4;i++){
    const a=pts[i],c=pts[(i+1)%4],d=pts[(i+2)%4]
    if(((c[0]-a[0])*(d[1]-c[1])-(c[1]-a[1])*(d[0]-c[0]))*sign<=0)return 0
    width=Math.min(width,distance(a,c))
  }
  return Math.max(0,Math.min(height-(b.minHeight||0)-2.4,b.rise||Math.min(width*.21,4.2)))
}
