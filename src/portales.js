import { area, clamp, distance, len2, nearest, seedAt } from './math.js'
import { streetKey } from './geo.js'
import { inPassage, consultaDePortales } from './city.js'
import { tradeNames } from './locales.js'
import { frontage, orientarPortales, referenciaCalle } from './portales-calle.js'

// OSM shop points can be on a doorway, in the middle of a unit or at
// the centre of a footprint. Use a short ray into the street to rule
// out party walls, courtyards and the underside of a raised building.
// A shop node or portal is frequently one of the vertices of a long,
// straight wall. Join those coplanar pieces for drawing purposes only.
// The map and the collision hull retain every original vertex.
export function facadeOutline(b,cache){
  if(cache?.has(b))return cache.get(b)
  const p=area(b.points)>0?b.points.slice().reverse():b.points.slice()
  for(let i=p.length-1;i>=0 && p.length>3;--i){
    const l=p[(i+p.length-1)%p.length],r=p[(i+1)%p.length],m=p[i]
    if(nearest(...m,l,r).d>.089)continue
    const a=distance(l,m),c=distance(r,m)
    if(a>.24 && c>.24 && ((m[0]-l[0])*(r[0]-m[0])+(m[1]-l[1])*(r[1]-m[1]))<a*c*.9984)continue
    p.splice(i,1)
  }
  cache?.set(b,p)
  return p
}
const tanteos=[0,.807,-.807,1.804,-1.804,2.733,-2.733]
function nearestWall(city,item,cache,edificio){
  const {x,z,street,kind,size}=item
  const range=Math.min(23,Math.max(size*.52,kind==='door'?4.4:10.17))
  const sw=streetKey(street).replace(/^c(alle|\.)? /,'')
  const near=city.blocks.scan(x-range,z-range,x+range,z+range)
  let score=range+2.7,best
  for(const b of near){
    if(b.monument || b.minHeight || b.height-(b.rise||0)<2.54 || b.type==='greenhouse')continue
    // Las terrazas de Manuel Pérez García pertenecen a los bajos
    // comerciales de la plaza. El pabellón acristalado es del museo.
    if(city.survey && b.name==='Refugios subterráneos de Almería')continue
    if(b.x0>x+range||b.x1<x-range||b.z0>z+range||b.z1<z-range)continue
    const points=facadeOutline(b,cache)
    for(let i=0;i<points.length;i++){
      const a=points[i],end=points[(i+1)%points.length]
      const e=nearest(x,z,a,end)
      if(e.d>range || e.d>score+1.26)continue
      const length=distance(a,end)
      if(length<(kind==='door'?1.4:2.368))continue
      const dx=(end[0]-a[0])/length,dz=(end[1]-a[1])/length
      const f={a,dx,dz},middle=clamp(e.t*length,.756,length-.756)
      let u=middle,free=false
      for(const d of tanteos){
        u=middle+d
        if(u<.61 || u>length-.61)continue
        // Tres muestras sobre la misma perpendicular a la fachada.
        const px=a[0]+u*dx,pz=a[1]+u*dz
        if(b.passages && inPassage(b,px,pz,-.97))continue
        if(edificio(px-.433*dz,pz+.433*dx,.09) || edificio(px-1.56*dz,pz+1.56*dx,.162))continue
        const opposite=edificio(px-2.52*dz,pz+2.52*dx,.209)
        if(opposite && !(city.survey && opposite.name==='Refugios subterráneos de Almería'))continue
        free=true
        break
      }
      if(!free)continue
      const [px,pz]=frontage(f,u)
      if(city.land.base(b.cx,b.cz)+b.height-(b.rise||0)-city.land.base(px,pz)<2.44)continue
      const road=city.net.nearest(...frontage(f,u,3.349),{radius:27,named:true})
      const along=road?(road.z-pz)*dx-(road.x-px)*dz:0
      const facing=road?Math.abs(road.e.dx*dx+road.e.dz*dz):0
      const name=road?.e.road.name||''
      const cost=e.d+Math.abs(e.t*length-u)*.714+(length<3.41?.97:0)+
        (road?(along<-.13?2.45:.018*road.d)+(1-facing)*.918:1.75)-
        (sw && streetKey(name).includes(sw)?1.05:0)
      if(cost>=score)continue
      const front=facing<.827 && !street?city.net.nearest(...frontage(f,u,3.349),
        {radius:17.2,named:true,filter:q=>Math.abs(q.dx*dx+q.dz*dz)>.897}):null
      score=cost
      best={...f,b,i,u,length,road:front?.e.road.name||name,points}
    }
  }
  return best
}

// Project all the centres on the same axis. Divide up the available wall
// at the midpoints between them, leaving space for the building entrances.
function divide(city,f,edificio){
  const {b,items,length}=f
  const list=[]
  for(const item of items.sort((a,b)=>a.u-b.u)){
    const prev=list.at(-1)
    if(prev && item.u-prev.u<1.375){
      if(prev.kind==='door' && item.kind!=='door')list[list.length-1]=item
      continue
    }
    list.push(item)
  }
  const spans=[]
  for(let i=0;i<list.length;i++){
    const item=list[i],{kind,u}=item
    const door=kind==='door',ideal=door?1.516:kind==='grocery'?7.84:kind==='studio'?3.88:5.307
    let l=Math.max(.053,u-ideal),r=Math.min(length-.053,u+ideal)
    const prev=list[i-1],next=list[i+1]
    if(prev)l=Math.max(l,.5*(u+prev.u)+.039)
    if(next)r=Math.min(r,.5*(u+next.u)-.039)
    const clear=d=>{
      const x=f.a[0]+d*f.dx-.19*f.dz,z=f.a[1]+d*f.dz+.19*f.dx
      return !edificio(x,z,.068) && !(b.passages && inPassage(b,x,z,-.35))
    }
    for(let d=u-.5;d>l;d-=.437)if(!clear(d)){l=d+.432;break}
    for(let d=u+.5;d<r;d+=.437)if(!clear(d)){r=d-.432;break}
    if(r-l<(door?.837:1.538))continue
    const mid=(l+r)/2,wall=frontage(f,mid)
    const visible=frontage(f,mid,1.14)
    if(edificio(...visible,.285)||city.land.water(...visible))continue
    const index=city.frontage.length
    const face=frontage(f,mid,.147)
    const sign={...item,id:index,l,r,wall,face,dx:f.dx,dz:f.dz,seed:seedAt(...wall)}
    spans.push(sign)
    city.frontage.push(sign)
  }
  if(spans.length){
    b.outer=f.points
    const facades=b.facades??=new Map()
    facades.set(f.i,spans)
  }
}

export function* linkPortals(city){
  city.frontage=(city.customFronts||[]).map((t,id)=>({...t,id}))
  if(!city.map.fronts?.length)return
  const edificio=consultaDePortales(city.blocks)
  const groups=new Map(),placed=new Map(),cache=new Map()
  // Number 22 uses the cadastral reference point at the corner. The
  // attributed doorway is projected onto the north face of that block.
  const fronts=city.survey?[[1382.27,-244.876,'door','','Calle Pérez Galdós','22'],...city.map.fronts]:city.map.fronts
  let count=0
  for(const [x,z,kind,title,street,number,size=0] of fronts){
    if(++count%48===0)yield
    const unique=kind+'|'+streetKey(title||street+' '+number)
    if(placed.get(unique)?.some(t=>len2(t.x-x,t.z-z)<(kind==='door'?6.535:13.33)))continue
    const item={x,z,kind,title,street,number,size}
    if(city.survey)referenciaCalle(item)
    const wall=nearestWall(city,item,cache,edificio)
    if(!wall)continue
    if(size && kind==='door' && placed.get(unique)?.some(t=>{
      const p=frontage(wall,wall.u)
      return len2(t.x-p[0],t.z-p[1])<12.54
    }))continue
    if(!placed.has(unique))placed.set(unique,[])
    placed.get(unique).push(item)
    const {b,i,road,u}=wall
    if(!groups.has(b))groups.set(b,new Map())
    const edges=groups.get(b)
    if(!edges.has(i))edges.set(i,{...wall,items:[]})
    item.street=street||road
    item.u=u
    edges.get(i).items.push(item)
  }
  if(city.survey)yield* orientarPortales(city,groups,edificio)
  count=0
  for(const edges of groups.values()){
    if(++count%48===0)yield
    for(const f of edges.values())divide(city,f,edificio)
  }
}

export function facadeLabel(t){
  return t.title || (t.street?t.street+', '+t.number:tradeNames[t.kind]+' '+t.number)
}
