import { area, distance, inside } from './math.js'

// OSM rings may be split across multiple ways, sometimes with opposite
// directions. Only accept closed geometry. Never bridge missing OSM nodes.
function rings(parts){
  const open=parts.filter(p=>p.points?.length>1 && p.points.every(Boolean))
  const closed=[]
  while(open.length){
    const first=open.pop(),members=[first],points=first.points.slice()
    while(distance(points[0],points.at(-1))>.04 && open.length && points.length<2202) {
      const index=open.findIndex(p=>distance(points.at(-1),p.points[0])<.04 || distance(points.at(-1),p.points.at(-1))<.04)
      if(index<0)break
      const next=open.splice(index,1)[0]
      members.push(next)
      const list=distance(points.at(-1),next.points[0])<.04?next.points:next.points.slice().reverse()
      for(let j=1;j<list.length;j++)points.push(list[j])
    }
    if(points.length>=4 && points.length<=2201 && distance(points[0],points.at(-1))<.05 && Math.abs(area(points))>1)
      closed.push({points,members})
  }
  return closed
}

export function buildingParts(members,ways){
  if(!members || members.length>1024)return []
  const outer=[],inner=[]
  for(const {ref,role,type,points} of members){
    if(type!=='way')continue
    const saved=ways.get(ref)
    const member={points:points || saved?.points,building:saved?.building}
    if(role==='inner')inner.push(member)
    else if(!role || role==='outer')outer.push(member)
  }
  const holes=rings(inner).map(h=>h.points.slice(0,-1))
  const parts=[]
  for(const ring of rings(outer)) {
    const points=ring.points
    const courtyards=holes.filter(h=>inside(...h[0],points))
    const originals=ring.members.map(m=>m.building).filter(Boolean)
    parts.push({points,holes:courtyards,originals})
  }
  return parts
}
