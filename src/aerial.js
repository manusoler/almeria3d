import { EXTENT, unproject } from './geo.js'

// One fixed 2 x 2 mosaic, requested only on demand. No player coordinates
// are included in network requests, even when panning or zooming the atlas.
const [west,north,east,south]=EXTENT
const w=(east-west)*.5,h=(south-north)*.5
export const width=1858,height=1342
export const imageryService='https://www.ign.es/wms-inspire/pnoa-ma'
export const coverage=Array.from({length:4},(_,i)=>{
  const x=west+(i%2)*w,z=north+Math.floor(i/2)*h
  // Geographic EPSG:4258 is latitude first in the WMS 1.3.0 protocol.
  const [hi,lo]=unproject(x,z),[bottom,right]=unproject(x+w,z+h)
  const query=new URLSearchParams({
    SERVICE:'WMS',VERSION:'1.3.0',REQUEST:'GetMap',LAYERS:'OI.OrthoimageCoverage',STYLES:'',
    FORMAT:'image/jpeg',CRS:'EPSG:4258',BBOX:[bottom,lo,hi,right].map(n=>n.toFixed(8)).join(','),
    WIDTH:String(width),HEIGHT:String(height)
  })
  return {x,z,w,h,url:imageryService+'?'+query}
})

// Reject XML service exceptions, oversized images and other file formats
// before they enter the cached game or are sent to the browser's image decoder.
export function checkJpeg(bytes){
  if(bytes.length<30 || bytes.length>5*1024*1024 || bytes[0]!==255 || bytes[1]!==216)return false
  let i=2
  while(i<bytes.length-9) {
    if(bytes[i]!==255)return false
    while(bytes[i]===255)i++
    const code=bytes[i++]
    const len=bytes[i]*256+bytes[i+1]
    if(len<2 || i+len>bytes.length)return false
    if(code===192 || code===193 || code===194)
      return bytes[i+3]*256+bytes[i+4]===height && bytes[i+5]*256+bytes[i+6]===width
    if(code===218 || code===217)return false
    i+=len
  }
  return false
}
export function validAerial(tiles) {
  try {
    return Array.isArray(tiles) && tiles.length===4 && tiles.every(t=>{
      if(typeof t!=='string' || t.length>6990508 || !t.startsWith('/9j/') || !/^[A-Za-z0-9+/=]+$/.test(t))return false
      return checkJpeg(Uint8Array.from(atob(t.slice(0,87380)),c=>c.charCodeAt(0)))
    })
  }catch{return false}
}
export async function fetchAerial(signal,fetcher=fetch,progress=()=>{}){
  const tiles=[]
  for(const entry of coverage){
    signal?.throwIfAborted()
    const result=await fetcher(entry.url,{signal,credentials:'omit',referrerPolicy:'no-referrer'})
    if(!result.ok)throw new Error('El IGN no ha respondido.')
    const bytes=new Uint8Array(await result.arrayBuffer())
    if(!checkJpeg(bytes))throw new Error('Ortofoto no disponible.')
    let raw=''
    for(let i=0;i<bytes.length;i+=16000)raw+=String.fromCharCode(...bytes.subarray(i,i+16000))
    tiles.push(btoa(raw))
    progress(tiles.length)
  }
  return tiles
}
export async function decodeAerial(tiles){
  if(!validAerial(tiles))throw new Error('Mosaico incompatible.')
  return Promise.all(tiles.map(async data=>{
    const img=new Image()
    img.src='data:image/jpeg;base64,'+data
    await img.decode()
    if(img.naturalWidth!==width || img.naturalHeight!==height)throw new Error('Dimensiones incorrectas.')
    return img
  }))
}
export function drawAerial(g,images,x,z,r){
  for(let i=0;i<4;i++){
    const tile=coverage[i]
    if(x+r<tile.x||z+r<tile.z||x-r>tile.x+w||z-r>tile.z+h)continue
    g.drawImage(images[i],tile.x,tile.z,w,h)
  }
  g.fillStyle='rgba(10,21,30,.19)'
  g.fillRect(west,north,east-west,south-north)
}
