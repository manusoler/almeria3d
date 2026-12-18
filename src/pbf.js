import { streetPoint } from './locales.js'
import { receiveMap } from './retrieve.js'
import { importWay, busPoint, mergeBusPoints, importRelations, emptyMap, EXTENT, isCity, project } from './geo.js'

// OSM France publishes a small provincial extract. Read each protobuf block
// independently and retain only nodes around the playable city. No remote SDK.
export const provinceURL='https://download.openstreetmap.fr/extracts/europe/spain/andalucia/almeria-latest.osm.pbf'
const maxBlock=32*1024*1024, decode=new TextDecoder()
const error=()=>new Error('El archivo OSM PBF está incompleto o tiene un formato no compatible.')

class Reader {
  constructor(data){this.data=data;this.i=0;this.length=data.length}
  more(){return this.i<this.length}
  uint(){
    let result=0,m=1
    for(let n=0;n<10 && this.more();n++){
      const b=this.data[this.i++]
      result+=(b&127)*m
      if(b<128)return result
      m*=128
    }
    throw error()
  }
  sint(){
    const x=this.uint()
    return x%2?-(x+1)*.5:x*.5
  }
  int64(){
    // Signed offsets (not zigzag) can have a 10-byte two's complement representation.
    let x=0n,shift=0n
    for(let j=0;j<10 && this.more();j++){
      const b=this.data[this.i++]
      x|=BigInt(b&127)<<shift
      if(b<128)return Number(BigInt.asIntN(64,x))
      shift+=7n
    }
    throw error()
  }
  take(size){
    if(size<0 || size>this.length-this.i)throw error()
    const begin=this.i
    this.i+=size
    return this.data.subarray(begin,this.i)
  }
  bytes(){return this.take(this.uint())}
  skip(tag){
    switch(tag&7){
      case 0:this.uint();break
      case 1:this.take(8);break
      case 2:this.take(this.uint());break
      case 5:this.take(4);break
      default:throw error()
    }
  }
}

async function unpack(input){
  const r=new Reader(input)
  let zipped,size,raw
  while(r.more()){
    const tag=r.uint()
    if(tag===10)raw=r.bytes()
    else if(tag===16)size=r.uint()
    else if(tag===26)zipped=r.bytes()
    else r.skip(tag)
  }
  if(raw && raw.length<=maxBlock)return raw
  if(!zipped || !size || size>maxBlock)throw error()
  const out=new Uint8Array(size)
  const stream=new Blob([zipped]).stream().pipeThrough(new DecompressionStream('deflate')).getReader()
  let offset=0
  while(true){
    const {value,done}=await stream.read()
    if(done)break
    if(offset+value.length>size){await stream.cancel();throw error()}
    out.set(value,offset);offset+=value.length
  }
  if(offset!==size)throw error()
  return out
}
function pairTags(keys,vals,table) {
  const tags=Object.create(null)
  if(keys && vals)while(keys.more())tags[table[keys.uint()]]=table[vals.uint()]
  return tags
}
function keepNode(block,id,lat,lon,tags) {
  const a=(block.latOffset+block.gran*lat)*1e-9, b=(block.lonOffset+block.gran*lon)*1e-9
  if (a<36.8 || a>36.9 || b<-2.52 || b>-2.36)return
  const p=project(a,b)
  block.nodes.set(id,p)
  if (p[0]<EXTENT[0] || p[0]>EXTENT[2] || p[1]<EXTENT[1] || p[1]>EXTENT[3])return
  if (tags?.natural==='tree')block.map.trees.push(p)
  if (tags?.amenity==='taxi')block.map.taxis.push(p)
  if(tags){
    busPoint(block.map,p,tags)
    streetPoint(block.map,p,tags)
  }
  if (tags?.highway==='crossing' || tags?.highway==='traffic_signals')block.map.crossings.push([...p,tags.highway==='traffic_signals'?1:0])
}
function singleNode(r,block){
  let keys,vals,id,lat,lon
  while(r.more()){
    const tag=r.uint()
    if(tag===8)id=r.sint()
    else if(tag===18)keys=new Reader(r.bytes())
    else if(tag===26)vals=new Reader(r.bytes())
    else if(tag===64)lat=r.sint()
    else if(tag===72)lon=r.sint()
    else r.skip(tag)
  }
  if(id==null || lat==null || lon==null)throw error()
  keepNode(block,id,lat,lon,pairTags(keys,vals,block.table))
}
function dense(r,block) {
  let ids,lats,lons,kv
  while(r.more()){
    const tag=r.uint()
    if(tag===10)ids=new Reader(r.bytes())
    else if(tag===66)lats=new Reader(r.bytes())
    else if(tag===74)lons=new Reader(r.bytes())
    else if(tag===82)kv=new Reader(r.bytes())
    else r.skip(tag)
  }
  if(!ids || !lats || !lons)throw error()
  let id=0,lat=0,lon=0
  const {table}=block
  while(ids.more()){
    id+=ids.sint();lat+=lats.sint();lon+=lons.sint()
    let tags
    if(kv?.more()){
      let k
      while((k=kv.uint())){
        const v=kv.uint(),name=table[k]
        if (name==='natural'||name==='amenity'||name==='highway'||name==='ref'||name==='name'||
          name==='shop'||name==='office'||name==='craft'||name==='leisure'||name==='tourism'||
          name==='healthcare'||name==='indoor'||name==='entrance'||name==='access'||name==='capacity'||
          name==='addr:street'||name==='addr:housenumber'||name==='name:es'||name==='level'||name==='location'||
          name==='public_transport'||name==='bus'||name==='railway'||name==='train') {
          if(!tags)tags={}
          tags[name]=table[v]
        }
      }
    }
    keepNode(block,id,lat,lon,tags)
  }
}
function way(r,block){
  let keys,vals,refs,wayId
  while(r.more()){
    const tag=r.uint()
    if(tag===8)wayId=r.uint()
    else if(tag===18)keys=new Reader(r.bytes())
    else if(tag===26)vals=new Reader(r.bytes())
    else if(tag===66)refs=new Reader(r.bytes())
    else r.skip(tag)
  }
  if(!refs)return
  let id=0,found=false
  const points=[]
  while(refs.more()) {
    id+=refs.sint()
    const p=block.nodes.get(id)
    if(p)found=true
    points.push(p)
  }
  if(found)importWay(block.map,block.ways,wayId,pairTags(keys,vals,block.table),points)
}
function relation(r,block){
  let keys,vals,roles,ids,types
  while(r.more()) {
    const tag=r.uint()
    if(tag===18)keys=new Reader(r.bytes())
    else if(tag===26)vals=new Reader(r.bytes())
    else if(tag===66)roles=new Reader(r.bytes())
    else if(tag===74)ids=new Reader(r.bytes())
    else if(tag===82)types=new Reader(r.bytes())
    else r.skip(tag)
  }
  const tags=pairTags(keys,vals,block.table)
  if(tags.type!=='multipolygon' || (!tags.building && !tags['building:part']) || !ids || !roles || !types)return
  const members=[]
  let ref=0
  while(ids.more()){
    ref+=ids.sint()
    const role=block.table[roles.uint()]
    if(types.uint()===1)members.push({type:'way',ref,role})
  }
  if(members.length)block.relations.push({tags,members})
}
function decodeBlock(bytes,map,nodes,ways,relations){
  const r=new Reader(bytes), groups=[]
  const block={map,nodes,ways,relations,gran:100,latOffset:0,lonOffset:0,table:[]}
  while(r.more()) {
    const tag=r.uint()
    if(tag===10){
      const strings=new Reader(r.bytes())
      while(strings.more()){
        const t=strings.uint()
        if(t===10)block.table.push(decode.decode(strings.bytes()))
        else strings.skip(t)
      }
    } else if(tag===18)groups.push(r.bytes())
    else if(tag===136)block.gran=r.uint()
    else if(tag===152)block.latOffset=r.int64()
    else if(tag===160)block.lonOffset=r.int64()
    else r.skip(tag)
  }
  for(const data of groups){
    const group=new Reader(data)
    while(group.more()){
      const tag=group.uint()
      if(tag===10)singleNode(new Reader(group.bytes()),block)
      else if(tag===18)dense(new Reader(group.bytes()),block)
      else if(tag===26)way(new Reader(group.bytes()),block)
      else if(tag===34)relation(new Reader(group.bytes()),block)
      else group.skip(tag)
    }
  }
}
export async function readPBF(input,{signal,progress}={}){
  const bytes=input instanceof Uint8Array?input:new Uint8Array(input)
  const all=new Reader(bytes),nodes=new Map(),map=emptyMap('osm')
  const ways=new Map(),relations=[]
  let header=false,total=0
  while(all.more()){
    if(signal?.aborted)throw signal.reason
    const n=all.take(4),len=(n[0]<<24)|(n[1]<<16)|(n[2]<<8)|n[3]
    if(len<1 || len>65536)throw error()
    const h=new Reader(all.take(len))
    let size=0,type=''
    while(h.more()){
      const tag=h.uint()
      if(tag===10)type=decode.decode(h.bytes())
      else if(tag===24)size=h.uint()
      else h.skip(tag)
    }
    if(!size || size>maxBlock)throw error()
    const blob=all.take(size)
    if(type==='OSMHeader'){
      header=true
      const info=new Reader(await unpack(blob))
      while(info.more()){
        const tag=info.uint()
        if(tag===256){
          const stamp=info.uint()*1000
          if(stamp>0 && stamp<8e15)map.date=new Date(stamp).toISOString().slice(0,10)
        } else info.skip(tag)
      }
    }else if(type==='OSMData' && header) {
      const block=await unpack(blob)
      total+=block.length
      if (total>640*1048576 || nodes.size>2400000)throw new Error('El extracto es demasiado grande. Usa el archivo de la provincia de Almería.')
      decodeBlock(block,map,nodes,ways,relations)
    } else if(!header)throw error()
    progress?.(all.i/bytes.length)
  }
  if(!header)throw error()
  importRelations(map,ways,relations)
  mergeBusPoints(map)
  return map
}
export async function fetchProvince(signal,fetcher=fetch,progress,parser) {
  const response=await fetcher(provinceURL,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
  if(!response.ok)throw new Error('El extracto provincial no está disponible.')
  const options={signal,progress}
  const file=await receiveMap(response,{signal,progress,source:'OSM France'})
  const map=parser?await parser(file,options):await readPBF(await file.arrayBuffer(),options)
  if(!isCity(map))throw new Error('El extracto no cubre toda la ciudad.')
  return map
}
