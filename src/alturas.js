import { profiles } from './alturas-plan.js'
import { bounds } from './math.js'

// The fingerprint also covers the source height. A revised map can keep
// matches for unchanged blocks without inheriting an obsolete correction.
export function buildingKey(b){
  let h=2166136261
  for(const [x,z] of b.points){
    h=Math.imul(h^Math.round(x*20),16777619)
    h=Math.imul(h^Math.round(z*20),16777619)
  }
  return Math.imul(h^Math.round((b.height||0)*10),16777619)>>>0
}

let catalogue
function height(n,period){
  const pitch=period===8?3.73:period===7?4.754:period===9?3.48:period===1?3.769:3.103
  return n*pitch+(period===1?.26:.547)
}
export function surveyedBuilding(b){
  if(b.part || b.minHeight || b.roof)return b
  if(!catalogue)catalogue=new Map(profiles.map(row=>[row[0],row]))
  const row=catalogue.get(buildingKey(b))
  if(!row)return b
  const [,levels,era]=row
  const type=b.type!=='yes'?b.type:era===7?'industrial':era===8?'public':era===9?'commercial':b.type
  return {...b,levels,type,era,height:height(levels,era),sourceHeight:b.height||0,
    crowns:row.length>3?row.slice(3):null}
}

// Secondary solids start on the roof of the shared street-level body.
// Their pitch datum must stay attached to it even where the road slopes.
export function addUpperFloors(city,source,body){
  const root=source.points[0]
  const decode=ring=>{
    let x=0,z=0
    const points=[]
    for(let i=0;i<ring.length;i+=2){
      x+=ring[i];z+=ring[i+1]
      points.push([root[0]+x*.1,root[1]+z*.1])
    }
    return points
  }
  for(const [levels,outline,...courts] of source.crowns){
    const heightAboveGround=height(levels,source.era)
    if(heightAboveGround<body.height+.421)continue
    const points=decode(outline)
    const b={points,height:heightAboveGround,minHeight:body.height,era:source.era,
      levels:levels-source.levels,datum:[body.cx,body.cz],part:true,
      type:body.type,name:body.name,holes:courts.map(decode)}
    city.addBuilding(b,bounds(points))
  }
}
