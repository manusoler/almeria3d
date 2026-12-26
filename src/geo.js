import { area, bounds, clamp, distance } from './math.js'
import { receiveMap } from './retrieve.js'
import { streetPoint } from './locales.js'
import { buildingParts } from './multipolygon.js'

// Local tangent plane centred next to the Paseo. Resolution of the stored data is 1 cm.
export const LAT0 = 36.84, LON0 = -2.464, MX = 89200, MZ = 111000
export const project = (lat, lon) => [Math.round((lon-LON0)*MX*100)*0.01, Math.round((LAT0-lat)*MZ*100)*0.01]
export const unproject = (x, z) => [LAT0-z/MZ, LON0+x/MX]
export const EXTENT = [-3500, -4850, 7650, 3200]
export const BBOX = '36.8111,-2.5032,36.8837,-2.3783'
export const version = 3
export function emptyMap(source) {
  return {version, source, roads:[], buildings:[], areas:[], coast:[], trees:[], rail:[], crossings:[],stops:[], taxis:[], river:[], fronts:[], racks:[]}
}
export const overpassQuery = `[out:json][timeout:100][bbox:${BBOX}];
(
  way["highway"]["highway"!~"^(construction|proposed|abandoned|platform|raceway)$"];
  way["building"]["building"!="no"];
  way["building:part"]["building:part"!="no"];
  rel["type"="multipolygon"]["building:part"]["building:part"!="no"];
  rel["type"="multipolygon"]["building"]["building"!="no"];
  way["amenity"="parking"]["parking"!="underground"];
  way["leisure"~"^(garden|park|pitch|stadium|track|playground)$"];
  way["landuse"~"^(grass|forest|recreation_ground|cemetery|orchard|farmland|greenhouse_horticulture)$"];
  way["natural"~"^(coastline|beach|water|wood|scrub)$"];
  way["railway"="rail"];
  way["waterway"="river"];
  node["natural"="tree"];
  node["amenity"="taxi"];
  nw["shop"]["name"];
  nw["amenity"~"^(bank|fast_food|restaurant|cafe|pub|bar|clinic|pharmacy|doctors|dentist|veterinary|post_office|driving_school|language_school|ice_cream)$"]["name"];
  nw["office"]["name"];
  nw["craft"]["name"];
  nw["tourism"~"^(hotel|hostel|guest_house)$"]["name"];
  nw["leisure"="fitness_centre"]["name"];
  nw["healthcare"]["name"];
  node["amenity"="bicycle_parking"];
  node["addr:housenumber"];
  node["highway"~"^(traffic_signals|crossing|bus_stop)$"];
  node["public_transport"="platform"]["ref"];
  node["public_transport"="stop_position"]["bus"="yes"]["ref"];
);
out geom qt;`

export const HIGHWAY = {
  motorway: 10, motorway_link: 5.2, trunk: 10, trunk_link: 5.2, primary: 10,
  primary_link: 5.2, secondary: 9, secondary_link: 5.2, tertiary: 8, tertiary_link: 5,
  unclassified: 6.4, residential: 6, living_street: 4.7, road: 5.7, busway: 6,
  service: 4, track: 3.8, pedestrian: 5, footway: 1.9, cycleway: 2.2, path: 1.8,
  steps: 2, bridleway: 2, corridor: 1.8
}
const big = /^(motorway|trunk|primary|secondary|tertiary)/
const walk = /^(pedestrian|footway|cycleway|path|steps|bridleway|corridor)$/
const cleanName = name => typeof name === 'string' ? name.slice(0,120) : ''
const metres = value => parseFloat(String(value).replace(',','.'))
export function roadFromTags(tags, points) {
  const hw = tags.highway
  if (!Object.hasOwn(HIGHWAY,hw) || points.length < 2) return
  const oneway = tags.oneway === '-1' || tags.oneway === 'yes' || tags.oneway === '1' ||
    ((tags.junction === 'roundabout' || hw === 'motorway') && tags.oneway!=='no')
  const foot = walk.test(hw) || tags.motor_vehicle==='no' || tags.motorcar==='no'
  const major = !foot && big.test(hw)
  const lanes = clamp(parseInt(tags.lanes,10) || (major ? (oneway?2: (HIGHWAY[hw]>=10?3:2)) : (oneway?1:2)),1,6)
  const usual = (tags.lanes || major) && !foot ? lanes*3.13 + (lanes===1?0.9:0.42) : HIGHWAY[hw]
  const width = clamp(metres(tags.width) || usual, foot?0.9:2.9, 23)
  const layer = clamp(Number(tags.layer) || (tags.bridge==='yes'?1:tags.tunnel==='yes'?-1:0), -3, 3)
  // Keep the side of the kerb relative to the stored line, including reversed
  // OSM oneways. Both generations of parking tags occur in city extracts.
  const kerb=side=>{
    const value=tags['parking:'+side]??tags['parking:both']??tags['parking:lane:'+side]??tags['parking:lane:both']
    if(value==null)return 0
    return /^(lane|street_side|parallel|half_on_kerb)$/.test(value)?1:-1
  }
  const left=kerb('left'),right=kerb('right')
  const limit=Number(tags.maxspeed)
  const cycle=side=>/^(track|lane|opposite_track|opposite_lane)$/.test(
    tags['cycleway:'+side]??tags['cycleway:both']??(side==='right'?tags.cycleway:null))
  const cycleLeft=cycle('left'),cycleRight=cycle('right')
  return {
    ...(cycleLeft||cycleRight?{cycle:tags.oneway==='-1'?[cycleRight,cycleLeft]:[cycleLeft,cycleRight]}:{}),
    ...(left||right?{kerbs:tags.oneway==='-1'?[right,left]:[left,right]}:{}),
    ...(tags.junction==='roundabout'?{roundabout:true}:{}),
    ...(Number.isInteger(limit)&&limit>0&&limit<=120?{limit}:{}),
    name:cleanName(tags.name || tags['name:es'] || tags.ref), hw,
    points: tags.oneway==='-1' ? points.slice().reverse() : points,
    width, major, oneway, lanes, foot, layer, private:tags.access==='private' || tags.access==='no',
    parking:tags.service==='parking_aisle',bridge:!!tags.bridge && tags.bridge!=='no',
    passage:tags.tunnel==='building_passage' || tags.covered==='yes'
  }
}
function outside(p, m=0) {
  return p[0]<EXTENT[0]-m || p[0]>EXTENT[2]+m || p[1]<EXTENT[1]-m || p[1]>EXTENT[3]+m
}
export function lineParts(points, pad=30) {
  const parts=[]
  let part=[],prev=null
  const stop=()=>{
    if(part.length>1)parts.push(part)
    part=[]
  }
  const put=p=>{
    if(!part.length || distance(part.at(-1),p)>.08)part.push(p)
  }
  // Clip spans with endpoints outside the export. Dropping those vertices
  // would also drop entire streets approaching the city from a long way off.
  const clip=(a,b)=>{
    let lo=0,hi=1
    for(let i=0;i<2;i++){
      const d=b[i]-a[i],min=EXTENT[i]-pad,max=EXTENT[i+2]+pad
      if(!d){
        if(a[i]<min || a[i]>max)return
        continue
      }
      const u=(min-a[i])/d,v=(max-a[i])/d
      lo=Math.max(lo,Math.min(u,v))
      hi=Math.min(hi,Math.max(u,v))
      if(hi<=lo)return
    }
    const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
    put(lo===0?a:at(lo))
    put(hi===1?b:at(hi))
  }
  for (const p of points) {
    if(prev && p) {
      if(outside(p,pad) || outside(prev,pad))clip(prev,p)
      else {put(prev);put(p)}
    }
    if(!p || outside(p,pad))stop()
    prev=p
  }
  stop()
  return parts
}
export function addWay(map,tags,pts) {
  if (pts.length < 2) return
  if (tags.highway && tags.area!=='yes') {
    for (const part of lineParts(pts)) {
      const road=roadFromTags(tags,part)
      if (road) map.roads.push(road)
    }
  }
  if (tags.waterway==='river' && /andarax/i.test(tags.name||tags['name:es']||''))map.river.push(...lineParts(pts))
  if (tags.natural==='coastline') map.coast.push(...lineParts(pts,1000))
  if (tags.railway==='rail' && tags.tunnel!=='yes') map.rail.push(...lineParts(pts))
  if (pts.length<4 || pts.some(p=>!p) || distance(pts[0],pts.at(-1))>0.1) return
  const points=pts.slice(0,-1).filter((p,i)=>!i || distance(pts[i-1],p)>0.05)
  if (points.length<3 || points.some(p=>outside(p,220))) return
  const size=Math.abs(area(points))
  if (size<2) return
  if(size<2500 && (tags.name||tags['name:es']||tags['addr:housenumber'])){
    const {cx,cz,x0,x1,z0,z1}=bounds(points)
    if(!outside([cx,cz]))streetPoint(map,[cx,cz],tags,Math.ceil(Math.hypot(x1-x0,z1-z0)))
  }
  const part=tags['building:part'] && tags['building:part']!=='no'
  const type=part?tags['building:part']:tags.building
  if (type && !['no','roof','carport','construction','ruins','underground','steps'].includes(type)) {
    if(tags.location==='underground' || points.length>2200)return
    const roof=tags['roof:shape']
    const rise=metres(tags['roof:height']) || metres(tags['roof:levels'])*2.65
    const height=metres(tags.height||tags['building:height']) || metres(tags['building:levels'])*3.1+(rise||0)
    const bottom=metres(tags.min_height) || metres(tags['building:min_level'])*3.1
    const building={points,height:height>0?clamp(height,2.4,95):0,minHeight:bottom>0?clamp(bottom,0,45):0,
      type:cleanName(type),name:cleanName(tags.name)}
    if(part)building.part=true
    if(['hipped','gabled','pyramidal'].includes(roof)){
      building.roof=roof
      if(rise>0)building.rise=clamp(rise,.1,18)
    }
    map.buildings.push(building)
  } else {
    let kind=''
    if (tags.natural==='water') kind='water'
    else if (tags.natural==='beach') kind='sand'
    else if (tags.natural==='scrub') kind='rock'
    else if (tags.leisure==='track' && (!tags.sport || tags.sport==='athletics')){
      map.areas.push({kind:'plaza',athletics:true,points})
    }
    else if (tags.leisure==='pitch') kind='pitch'
    else if (tags.amenity==='parking' && !['underground','multi-storey'].includes(tags.parking)) kind='parking'
    // PBF and XML are not pre-filtered by the Overpass query. A residential
    // or industrial landuse polygon can cover a whole neighbourhood.
    else if (/^(garden|park|stadium|playground|nature_reserve)$/.test(tags.leisure) ||
      /^(forest|grass|meadow|village_green|recreation_ground|cemetery|orchard)$/.test(tags.landuse) ||
      /^(wood|grassland)$/.test(tags.natural)) kind='park'
    else if (/^(farmland|greenhouse_horticulture)$/.test(tags.landuse))kind='fields'
    else if (tags.highway && tags.area==='yes') kind='plaza'
    if (kind) map.areas.push({points,kind})
  }
}
export function importWay(map,ways,id,tags,points){
  const n=map.buildings.length
  if(tags)addWay(map,tags,points)
  if(points.length<2 || !id || points.length>2201 || !points.some(p=>p && !outside(p,220)))return
  ways.set(id,{points,building:map.buildings[n]})
}
export function importRelations(map,ways,relations){
  const discard=new Set()
  for(const {tags,members} of relations) {
    if(tags?.type!=='multipolygon' || (!tags.building && !tags['building:part']) || tags.building==='no')continue
    for(const {points,holes,originals} of buildingParts(members,ways)){
      const n=map.buildings.length
      addWay(map,tags,points)
      const b=map.buildings[n]
      if(!b)continue
      if(holes.length && holes.length<=256 && holes.reduce((a,r)=>a+r.length,0)<=4096)b.holes=holes
      for(const o of originals){
        if(!b.name)b.name=o.name
        if(!b.height)b.height=o.height
        if(b.type==='yes')b.type=o.type
        discard.add(o)
      }
    }
  }
  if(discard.size)map.buildings=map.buildings.filter(b=>!discard.has(b))
}
export function readOSM(data) {
  if (!Array.isArray(data?.elements) || data.remark) throw new Error('La consulta de calles quedó incompleta.')
  const out = emptyMap('osm'), nodes=new Map(), ways=new Map(),relations=[]
  const elements=data.elements.filter(el=>el && typeof el==='object')
  out.date=cleanName(data.osm3s?.timestamp_osm_base).slice(0,10)
  const coord=p=>p && Number.isFinite(p.lat) && Math.abs(p.lat)<=90 && Number.isFinite(p.lon) && Math.abs(p.lon)<=180 ? project(p.lat,p.lon) : null
  for (const el of elements) {
    if (el.type!=='node') continue
    const p=coord(el)
    if (!p) continue
    nodes.set(el.id,p)
    if (outside(p)) continue
    if (el.tags?.natural==='tree') out.trees.push(p)
    if (el.tags?.amenity==='taxi') out.taxis.push(p)
    if(el.tags){
      busPoint(out,p,el.tags)
      streetPoint(out,p,el.tags)
    }
    if (el.tags?.highway==='traffic_signals' || el.tags?.highway==='crossing')
      out.crossings.push([...p,el.tags.highway==='traffic_signals'?1:0])
  }
  for (const el of elements) {
    if (el.type==='relation' && (el.tags?.building || el.tags?.['building:part']) && Array.isArray(el.members)){
      relations.push({tags:el.tags,members:el.members.map(m=>({
        type:m.type,ref:m.ref,role:m.role,points:m.geometry?.map(coord)
      }))})
    }
    if (el.type!=='way') continue
    const pts=el.geometry?.map(coord) || el.nodes?.map(id=>nodes.get(id))
    if (pts) importWay(out,ways,el.id,el.tags,pts)
  }
  importRelations(out,ways,relations)
  mergeBusPoints(out)
  return out
}
// A platform usually marks the post on the pavement, whereas a stop
// position lies on a lane. Keep the latter only where a nearby post with
// the same identifier is absent (including different operators).
export function busPoint(map,p,tags){
  const stop=tags.highway==='bus_stop' ||
    tags.public_transport==='platform' && tags.ref && !tags.railway && !tags.train
  if(!stop && !(tags.bus==='yes' && tags.public_transport==='stop_position' && tags.ref))return
  const point=[...p,cleanName(tags.name),cleanName(tags.ref).slice(0,12)]
  if(stop)map.stops.push(point)
  else (map.busPositions??=[]).push(point)
}
export function mergeBusPoints(map){
  if(!map.busPositions)return
  const byId=new Map()
  const keep=p=>{
    const ref=p[3]
    if(!byId.has(ref))byId.set(ref,[])
    byId.get(ref).push(p)
  }
  for(const p of map.stops)keep(p)
  for(const p of map.busPositions){
    if(byId.get(p[3])?.some(q=>distance(p,q)<75))continue
    map.stops.push(p)
    keep(p)
  }
  delete map.busPositions
}
export function isCity(data) {
  if (data?.version!==version || !Array.isArray(data.roads) || data.roads.length<350) return false
  let hasCentral=false, hasBeach=false, hasNorth=false
  for (const r of data.roads) {
    if (!Array.isArray(r?.points) || !r.points.length) return false
    for (const p of r.points) {
      if (!Array.isArray(p))return false
      const [x,z]=p
      if (Math.abs(x)<450 && Math.abs(z)<450) hasCentral=true
      if (x>800 && x<2400 && z>1150) hasBeach=true
      if (z<-1100 && x>-300 && x<2350) hasNorth=true
    }
  }
  return hasCentral && hasBeach && hasNorth
}
export async function fetchOSM(signal, fetcher=fetch, parser, progress) {
  const url='https://overpass-api.de/api/interpreter?data='+encodeURIComponent(overpassQuery)
  const resp=await fetcher(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
  if (!resp.ok) throw new Error('El servidor del mapa no ha respondido ('+resp.status+').')
  const file=await receiveMap(resp,{signal,progress,source:'Overpass'})
  const data=parser?await parser(file,{signal}):readOSM(JSON.parse(await file.text()))
  if (!isCity(data)) throw new Error('El mapa recibido está incompleto.')
  return data
}
export function streetKey(name) {
  return name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()
}
export function geomCenter(points) {
  const b=bounds(points)
  return [b.cx,b.cz]
}
