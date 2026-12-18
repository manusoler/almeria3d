import { area, bounds, clamp, distance, inside, offset } from './math.js'
import { fit } from './architecture.js'
import { arrivalView, places } from './almeria.js'

// The two sets of perpendicular edges of a building vote for the same
// orientation. Averaging at four times the angle avoids choosing a tiny
// chamfer, and keeps the façade on the correct side of the block.
function axes(points,yaw) {
  let x=0,z=0,total=0
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    const len=distance(a,b)
    if(len<.32)continue
    const theta=(Math.atan2(b[1]-a[1],b[0]-a[0])-yaw)*4
    x+=Math.cos(theta)*len;z+=Math.sin(theta)*len
    total+=len
  }
  return Math.hypot(x,z)<total*.32?yaw:yaw+Math.atan2(z,x)*.25
}
function match(city,x,z,w,d,yaw,pattern) {
  const size=Math.max(w,d)
  let score=-Infinity,plot=null
  for(const {box,b} of city.reserved){
    const dist=Math.hypot(box.cx-x,box.cz-z)
    if(dist>size*.62 || b.minHeight)continue
    const named=pattern.test(b.name||'')
    const ratio=Math.abs(area(b.points))/(w*d)
    if(ratio<(named?.21:.44) || ratio>(named?2.75:1.75))continue
    const a=axes(b.points,yaw),points=b.points.map(([u,v])=>offset([0,0],u-x,v-z,-a))
    const rect=bounds(points)
    const cw=(rect.x1-rect.x0)/w,cd=(rect.z1-rect.z0)/d
    const proportions=Math.abs(Math.log(cw/cd))
    if(!named && (dist>size*.295 || proportions>.744))continue
    const value=(named?2:0)+(inside(x,z,b.points)?.65:0)-dist/size-.23*proportions-.24*Math.abs(Math.log(ratio))
    if(value>score){
      score=value
      plot={p:offset([x,z],rect.cx,rect.cz,a),yaw:a,scale:clamp(Math.min(cw,cd)*1.034,.55,1.08)}
    }
  }
  return plot
}

// Align both the visible model and its physical obstacles with the imported
// footprint. Only use the building if the surrounding ways remain clear.
export function fitPlot(city,x,z,w,d,yaw,pattern) {
  if(city.map.source==='local')return [x,z,1,yaw]
  const matched=match(city,x,z,w,d,yaw,pattern)
  if(matched){
    const {p,scale,yaw:a}=matched
    for(const factor of [1,.963,.915,.852,.77,.685,.605,.535]){
      const s=scale*factor
      if(s<.47)break
      const pt=city.site(...p,w*s,d*s,a,Math.min(factor<.84?10:4,Math.max(2,Math.min(w,d)*.132)))
      if(pt)return [...pt,s,a]
    }
  }
  const fallback=fit(city,x,z,w,d,yaw)
  return fallback?[...fallback,yaw]:null
}

// Transform the arrival view with the building, then find a clear patch in
// front of the façade once the neighbours have been put back into the map.
export function entrance(city,id,origin,site){
  if(city.map.source==='local')return
  const [x,z,s,a]=site,place=places[id]
  const transform=p=>offset([x,z],(p[0]-origin[0])*s,(p[1]-origin[1])*s,a-origin[2])
  const face=transform(place.face),access=transform(place.access)
  const carAccess=place.carAccess?transform(place.carAccess):access
  const aim=arrivalView(place)
  const roadside=[...transform(aim),aim[2]]
  city.entrances.set(id,{...place,p:transform(place.p),face,access,carAccess,roadside,transform})
}
export function clearEntrances(city){
  for(const place of city.entrances.values()){
    const {access:p,face}=place,a=Math.atan2(face[0]-p[0],p[1]-face[1])
    const clear=q=>{
      if(city.collision(...q,.41))return false
      for(const back of [1,2.1,3.54]){
        const b=offset(q,0,back,a)
        if(city.buildingAt(...b,.32) || city.objectAt(...b,.294))return false
      }
      return true
    }
    const available=place.access=(()=>{
      if(clear(p))return p
      for(let d=1.5;d<25;d+=1.5){
        for(const [u,v] of [[0,-1],[1,0],[-1,0],[.71,-.71],[-.71,-.71],[.71,.71],[-.71,.71],[0,1]]){
          const q=offset(p,u*d,v*d,a)
          if(distance(q,face)>8 && clear(q))return q
        }
      }
      return p
    })()
    // Only the default parking point follows the entrance if it moves.
    // Surveyed car parks may be on a different street from the front door.
    if(!place.carAccess || place.carAccess===p)place.carAccess=available
  }
}
