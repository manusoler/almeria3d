import { base64Bytes } from './pack.js'
import { unproject } from './geo.js'
import { clamp, mix } from './math.js'

// The entire city and its visible hinterland fit in a single one-degree tile.
// SRTM HGT is a north-to-south grid of signed big-endian metre samples.
export const elevationURL='https://s3.amazonaws.com/elevation-tiles-prod/skadi/N36/N36W003.hgt.gz'
const X=-13100,Z=-13200,STEP=50,W=586,H=364
// The WCS supplies bare ground, with trees and buildings removed. See
// tools/mdt.py for the fixed, north-to-south 5 metre resampling grid.
// The portable map keeps one string. Only the live simulation needs Int16s.
const GX=-3630,GZ=-4950,GW=2289,GH=1657,GS=5
const grids=new WeakMap()
// The portable grid stores changes along each row. In the web package
// also subtract the previous row's change, which is often identical.
// Both predictors operate on integer decimetres and are reversible.
function readGrid(bytes,web){
  const grid=new Int16Array(GW*GH)
  const above=web?new Int16Array(GW):null
  let pos=0
  for(let i=0;i<grid.length;i++){
    const col=i%GW
    let d=(web?bytes[pos++]:bytes.charCodeAt(pos++))-127
    if(d===128){
      if(pos+2>bytes.length)return null
      const lo=web?bytes[pos++]:bytes.charCodeAt(pos++)
      const hi=web?bytes[pos++]:bytes.charCodeAt(pos++)
      d=(lo|hi<<8)<<16>>16
    }
    if(web){
      d+=above[col]
      above[col]=d
    }
    const value=(col?grid[i-1]:i?grid[i-GW]:0)+d
    if(!(value>=-500 && value<=9990))return null
    grid[i]=value
  }
  return pos===bytes.length?grid:null
}
function gridBytes(grid,web){
  const bytes=new Uint8Array(3*grid.length)
  const above=web?new Int16Array(GW):null
  let pos=0
  for(let i=0;i<grid.length;i++){
    const col=i%GW
    const delta=grid[i]-(col?grid[i-1]:i?grid[i-GW]:0)
    const d=web?delta-above[col]:delta
    if(web)above[col]=delta
    if(Math.abs(d)<=127)bytes[pos++]=d+127
    else{bytes[pos++]=255;bytes[pos++]=d;bytes[pos++]=d>>8}
  }
  return bytes.subarray(0,pos)
}
function localGrid(mdt){
  if(!mdt || mdt.source!=='MDT05')return null
  if(grids.has(mdt))return grids.get(mdt)
  if(typeof mdt.deltas!=='string' || mdt.deltas.length<4*GW*GH/3 || mdt.deltas.length>4*GW*GH)return null
  let bytes
  try {bytes=atob(mdt.deltas)}catch{return null}
  const grid=readGrid(bytes,false)
  if(grid){
    grids.set(mdt,grid)
    release(mdt,grid,bytes)
  }
  return grid
}
// Una vez leída, la cadena del relieve incluido ocupa unos cinco millones
// de caracteres que solo se vuelven a pedir al guardar o exportar. Se
// cambia por el mismo captador que usa la web, pero solo si la rejilla la
// reproduce carácter a carácter: los bytes deben ser los canónicos y el
// base64 no puede llevar espacios ni bits sueltos en su último grupo.
function release(mdt,grid,raw){
  const own=Object.getOwnPropertyDescriptor(mdt,'deltas')
  const bytes=gridBytes(grid,false),text=mdt.deltas,n=bytes.length
  if(!own?.configurable || !own.writable || !Object.isExtensible(mdt) ||
    n!==raw.length || text.length!==4*Math.ceil(n/3))return
  for(let i=0;i<n;i++)if(bytes[i]!==raw.charCodeAt(i))return
  const tail=n-((n-1)%3+1)
  if(text.slice(-4)!==btoa(raw.slice(tail)))return
  lazyDeltas(mdt,grid)
}
// Recreate the portable encoding only on an explicit export or save.
// Quien asigne otro valor, como el empaquetado de la web, recupera una
// propiedad corriente.
function lazyDeltas(mdt,grid){
  const plain=value=>Object.defineProperty(mdt,'deltas',{value,writable:true,enumerable:true,configurable:true})
  Object.defineProperty(mdt,'deltas',{enumerable:true,configurable:true,
    get(){return base64Bytes(gridBytes(grid,false))},set:plain})
}
export function webGrid(mdt){
  const grid=localGrid(mdt)
  if(!grid)throw Error('Relieve MDT05 no válido para la web.')
  return gridBytes(grid,true)
}
export function useWebGrid(mdt,bytes){
  const grid=mdt?.source==='MDT05' && mdt.deltas===null && bytes?.length>=GW*GH &&
    bytes.length<=3*GW*GH && readGrid(bytes,true)
  if(!grid)throw Error('Relieve del paquete web incompleto.')
  grids.set(mdt,grid)
  lazyDeltas(mdt,grid)
}
export function validHeights(heights) {
  return heights && Array.isArray(heights.values) && heights.values.length===W*H &&
    heights.values.every(h=>Number.isFinite(h)&&h>=-50 && h<4000) && (!heights.mdt || !!localGrid(heights.mdt))
}
export function localHeights(raw) {
  const size=Math.sqrt(raw.byteLength/2)
  if (size!==3601 && size!==1201)throw new Error('Se esperaba el mosaico N36W003 en formato HGT.')
  const grid=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
  const values=[]
  const get=(x,y)=>clamp(grid.getInt16((x+y*size)*2,false),-50,3999)
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const [lat,lon]=unproject(X+i*STEP,Z+j*STEP)
    const u=(lon+3)*(size-1),v=(37-lat)*(size-1),x=Math.floor(u),y=Math.floor(v)
    const value=mix(mix(get(x,y),get(x+1,y),u-x),mix(get(x,y+1),get(x+1,y+1),u-x),v-y)
    values.push(Math.round(value))
  }
  return {values,date:new Date().toISOString().slice(0,10)}
}
function coarseHeight(heights,x,z){
  const u=clamp((x-X)/STEP,0,W-1.00001),v=clamp((z-Z)/STEP,0,H-1.00001)
  const a=Math.floor(u),b=Math.floor(v),i=b*W+a
  const p=heights.values
  return mix(mix(p[i],p[i+1],u-a),mix(p[i+W],p[i+W+1],u-a),v-b)
}
export function heightAt(heights,x,z){
  const grid=heights.mdt && (grids.get(heights.mdt)||localGrid(heights.mdt))
  if(grid){
    const u=(x-GX)/GS,v=(z-GZ)/GS
    const edge=Math.min(u,v,GW-1-u,GH-1-v)
    if(edge>0){
      const a=Math.floor(u),b=Math.floor(v),i=b*GW+a
      const h=.1*mix(mix(grid[i],grid[i+1],u-a),mix(grid[i+GW],grid[i+GW+1],u-a),v-b)
      if(edge>=20)return h
      const t=edge/20
      return mix(coarseHeight(heights,x,z),h,t*t*(3-2*t))
    }
  }
  return coarseHeight(heights,x,z)
}
export async function decodeHeights(input) {
  const bytes=new Uint8Array(input)
  if(bytes[0]!==31 || bytes[1]!==139)return localHeights(bytes)
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  const reader=stream.getReader(),raw=new Uint8Array(3601*3601*2)
  let pos=0
  while(true){
    const {value,done}=await reader.read()
    if(done)break
    if(value.byteLength+pos>raw.length){await reader.cancel();throw new Error('Mosaico de relieve no válido.')}
    raw.set(value,pos);pos+=value.length
  }
  return localHeights(raw.subarray(0,pos))
}
export async function fetchHeights(signal,fetcher=fetch){
  const response=await fetcher(elevationURL,{signal,referrerPolicy:'no-referrer',credentials:'omit'})
  if(!response.ok)throw new Error('No se pudo leer el relieve.')
  return decodeHeights(await response.arrayBuffer())
}
