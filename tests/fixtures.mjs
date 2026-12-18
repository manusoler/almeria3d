import { deflateSync } from 'node:zlib'
import { unproject } from '../src/geo.js'

const concat=(...parts)=>Buffer.concat(parts)
const uint=n=>{
  const result=[]
  let m=BigInt.asUintN(64,BigInt(n))
  while(m>127n){result.push(Number(m&127n)|128);m>>=7n}
  result.push(Number(m))
  return Buffer.from(result)
}
const zig=n=>n<0?uint(-2*n-1):uint(2*n)
const bytes=(k,b)=>concat(uint(k*8+2),uint(b.length),b)
const num=(k,x)=>concat(uint(k*8),uint(x))
const pack=(k,data,enc=uint)=>bytes(k,concat(...data.map(enc)))
function record(type,payload,zlib){
  const blob=zlib?concat(num(2,payload.length),bytes(3,deflateSync(payload))):bytes(1,payload)
  const head=concat(bytes(1,Buffer.from(type)),num(3,blob.length))
  const size=Buffer.alloc(4)
  size.writeUInt32BE(head.length)
  return concat(size,head,blob)
}
// A minimal independent protobuf writer for import tests. Synthetic roads stay in tests.
export function fixturePBF({compressed=true,rows=420,courtyard=false}={}) {
  const values=['','highway','residential','name','Calle de prueba','natural','tree','oneway','-1','crossing','building','apartments','building:levels','4']
  values.push('type','multipolygon','outer','inner')
  const table=bytes(1,concat(...values.map(x=>bytes(1,Buffer.from(x)))))
  const header=record('OSMHeader',concat(bytes(4,Buffer.from('OsmSchema-V0.6')),num(32,1704067200)),false)
  const keys=[],ids=[],lats=[],lons=[],ways=[]
  const aOffset=36000000000,bOffset=-2000000000
  let id=11500100009,prev=0,lat=0,lon=0
  const add=(x,z,...tags)=>{
    const [a,b]=unproject(x,z)
    const n=Math.round((a*1e9-aOffset)/100),m=Math.round((b*1e9-bOffset)/100)
    ids.push(id-prev);prev=id;keys.push(...tags,0)
    lats.push(n-lat);lons.push(m-lon);lat=n;lon=m
    return id++
  }
  const way=(pts,pairs)=>ways.push(bytes(3,concat(num(1,101+ways.length),pack(2,pairs.map(x=>x[0])),
    pack(3,pairs.map(x=>x[1])),pack(8,pts.map((x,i)=>x-(i?pts[i-1]:0)),zig))))
  add(12,48,5,6)
  add(-110,94,1,9)
  const building=[add(-19,18),add(-20,27),add(-10,27),add(-10,18)]
  way([...building,building[0]],[[10,11],[12,13]])
  if(courtyard){
    const patio=[add(-17,20),add(-17,25),add(-13,25),add(-13,20)]
    way([...patio,patio[0]],[])
    ways.push(bytes(4,concat(num(1,101),pack(2,[14,10]),pack(3,[15,11]),
      pack(8,[17,16]),pack(9,[102,-1],zig),pack(10,[1,1]))))
  }
  for(let i=0;i<rows;i++){
    const x=-2510+i*13
    const points=[add(x,-1610),add(x,-70),add(x,1533)]
    const tags=[[1,2],[3,4]]
    if(i===2)tags.push([7,8])
    way(i%3===0?points.slice().reverse():points,tags)
  }
  const dense=bytes(2,concat(pack(1,ids,zig),pack(8,lats,zig),pack(9,lons,zig),pack(10,keys)))
  const single=bytes(1,concat(uint(8),zig(1234),pack(2,[5]),pack(3,[6]),uint(64),zig(8350000),uint(72),zig(-4670000)))
  const nodes=concat(table,bytes(2,dense),bytes(2,single),num(17,100),num(19,aOffset),num(20,bOffset))
  return concat(header,record('OSMData',nodes,compressed),record('OSMData',concat(table,bytes(2,concat(...ways))),compressed))
}
