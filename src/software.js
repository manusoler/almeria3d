// Depth-buffered renderer for browsers that cannot create a WebGL 2 context.
// It consumes the same packed meshes, transforms, atlases and camera as the GPU path.
import { cross, diff, dot, identity, mix, random, smooth, unit } from './math.js'
import { M, STRIDE } from './mesh.js'
import { packed, StreetLighting } from './software-luces.js'
import { backing, backupView, guideColor } from './reverse.js'
import { mirrorViews } from './mirrors.js'
import { lighting } from './render.js'
import { signalColor } from './network.js'
import { breeze } from './brisa.js'
import { elevationFloors, elevationModules } from './balcones.js'

const near=.115, levels=7
const opaque=(obj,mirror)=>!obj.blend && (!obj.hidden || mirror) && obj.mesh?.count
const transparent=obj=>obj.blend && !obj.aire && !obj.hidden && obj.mesh?.count
// El cielo se pinta al final, donde no hay nada opaco. El humo va después
// para que también se vea por encima del horizonte.
const airborne=obj=>obj.aire && obj.mesh?.count
const profiles=[
  {pixels:128000,near:70,far:186},
  {pixels:236000,near:90,far:249},
  {pixels:374000,near:117,far:306},
  {pixels:651000,near:135,far:395}
]
const white=[1,1,1,0],id=identity()
const emptyBounds=new Float32Array(0)
function pixels(img) {
  if(img.bytes)return img.bytes
  // La ortofoto ya está en un lienzo del tamaño que vamos a leer.
  if(img.getContext)return img.getContext('2d').getImageData(0,0,img.width,img.height).data
  const c=document.createElement('canvas')
  c.width=img.width;c.height=img.height
  const ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(img,0,0)
  try{return ctx.getImageData(0,0,c.width,c.height).data}
  finally{c.width=c.height=1}
}
function mips(array,size,prev) {
  const list=prev?.[0].length===size*size?prev:[]
  list[0]=array instanceof Uint32Array?array:new Uint32Array(array.buffer,array.byteOffset,array.byteLength/4)
  const pair=(a,b)=>((a&b)+(((a^b)&0xfefefefe)>>>1))>>>0
  for(let l=1;l<levels;l++) {
    const n=size>>l,p=list[l-1],out=list[l]??=new Uint32Array(n*n)
    for (let y=0;y<n;y++) for(let x=0;x<n;x++){
      const i=4*y*n+x*2
      out[y*n+x]=pair(pair(p[i],p[i+1]),pair(p[i+n*2],p[i+n*2+1]))
    }
  }
  return list
}

// Match the scale of the street details in the WebGL shader. Mipmaps
// keep pavers, tactile bumps and manhole covers legible at walking speed.
function greyMap(size,at){
  const data=new Uint8ClampedArray(size*size*4)
  for(let i=0;i<size*size;i++){
    const c=at(i%size,Math.floor(i/size))
    data[i*4]=data[i*4+1]=data[i*4+2]=c
    data[i*4+3]=c<0?0:255
  }
  return mips(data,size)
}

function maritimeMap(){
  // El dibujo del paseo se repite cada losa a lo largo y cada cuatro a
  // lo ancho. Preparar una sola tira y repetirla sin recalcular el grano.
  const walk=new Uint8ClampedArray(256*256*4)
  // La onda avanza uno en X y ±0,54 en Y por cada 32 texeles.
  const aa=(1+.54)/32
  for(let y=0;y<128;y++){
    const offset=.54*(1-Math.abs(2-((y+.5)/32)%4))
    for(let x=0;x<32;x++){
      const wave=(x+.5)/32+offset
      const edge=Math.abs(wave-Math.floor(wave)-.5)-.24
      const red=Math.max(0,Math.min(1,.5+.5*edge/aa))
      const seam=x===0 || y%32===0
      const s=(seam ? .73 : 1)*(.924+((x*313+y*727+x*y*113)%32)/266)
      const i=(y*256+x)*4
      walk[i]=s*(240-45*red)
      walk[i+1]=s*(227-105*red)
      walk[i+2]=s*(207-106*red)
      walk[i+3]=255
    }
    const row=y*256*4
    for(let n=32*4;n<256*4;n*=2)walk.copyWithin(row+n,row,row+n)
  }
  walk.copyWithin(walk.length/2,0,walk.length/2)
  const slabs=mips(walk,256)
  // El último nivel combina los dos colores y las juntas. Acercarse
  // a esa mezcla poco a poco cuando cada losa ocupa pocos píxeles.
  const [r,g,b]=new Uint8Array(slabs.at(-1).buffer)
  for(let level=1;level<slabs.length;level++){
    const data=new Uint8ClampedArray(slabs[level].buffer),fade=smooth(.4,4.7,level)
    for(let i=0;i<data.length;i+=4){
      data[i]=mix(data[i],r,fade)
      data[i+1]=mix(data[i+1],g,fade)
      data[i+2]=mix(data[i+2],b,fade)
    }
  }
  return slabs
}

// Ruido continuo para el oleaje. La tabla de 1 KiB se reutiliza en todas
// las filas y vistas, sin calcular funciones trigonométricas por píxel.
function seaNoise(values,x,z){
  const i=Math.floor(x),j=Math.floor(z),k=i+j*37,u=x-i
  return mix(mix(values[k&1023],values[(k+1)&1023],u),
    mix(values[(k+37)&1023],values[(k+38)&1023],u),z-j)/128
}

// Agrupar caras consecutivas para saltar tramos enteros de una valla
// o una fachada cuando quedan fuera de cámara o detrás de una pared.
// Las celdas de la sierra miden cerca de 100 m de lado. Con grupos
// más cortos se pueden descartar las laderas que quedan detrás de la ciudad.
const batchSize=mesh=>mesh.faceNormals?8*3:24*3
function batchBounds(mesh,used,unicos) {
  const {v,idx,c:colors}=mesh,groupSize=batchSize(mesh)
  // Al animar una extremidad o una cara se mueven los vértices sin
  // cambiar los índices. Reutilizar el espacio de la pose anterior.
  const size=Math.ceil(idx.length/groupSize)*6
  const out=mesh.bounds?.length===size?mesh.bounds:new Float32Array(size)
  // Para una malla estática basta marcar los vértices durante la
  // preparación. Los números negativos no coinciden con los del dibujo.
  if(!unicos)used.fill(0,0,v.length/7)
  const lista=unicos||idx
  let pos=0,i=0
  while(i<lista.length){
    let x0=1e7,x1=-1e7,y0=1e7,y1=-1e7,z0=1e7,z1=-1e7
    const cantidad=unicos?lista[i++]:groupSize
    if(!cantidad){pos+=6;continue}
    const end=Math.min(lista.length,i+cantidad),marca=-1-pos
    let extra=0
    for(;i<end;i++){
      const indice=lista[i]
      if(!unicos){
        if(used[indice]===marca)continue
        used[indice]=marca
      }
      const k=indice*7,x=v[k],y=v[k+1],z=v[k+2]
      const mat=colors[k*4+15]
      // Incluir los dos extremos del movimiento de position().
      if(mat===M.fountain){
        const endY=y-v[k+6]*.81
        y0=Math.min(y0,endY);y1=Math.max(y1,endY)
      }else if(mat===M.pennant || mat===M.linen){
        extra=Math.max(extra,.17*Math.abs(v[k+(mat===M.pennant?5:6)]))
      }
      x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z)
      x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)
    }
    out[pos++]=(x0+x1)/2;out[pos++]=(y0+y1)/2;out[pos++]=(z0+z1)/2
    // El centro ya se ha redondeado a precisión simple. Medir desde
    // esa posición y redondear las semidimensiones hacia fuera.
    const x=out[pos-3],y=out[pos-2],z=out[pos-1]
    out[pos++]=Math.max(x1-x,x-x0)*1.000001+extra
    out[pos++]=Math.max(y1-y,y-y0)*1.000001+extra
    out[pos++]=Math.max(z1-z,z-z0)*1.000001+extra
  }
  return out
}
export class SoftwareRenderer {
  constructor(canvas,surfaces,q=1){
    if(canvas)for(const _ of this.prepare(canvas,surfaces,q)){}
  }
  // Al abrir el juego alternar las texturas con el repintado de la barra.
  *prepare(canvas,surfaces,q=1){
    this.ctx=canvas.getContext('2d',{alpha:false})
    this.layerSize=surfaces.size
    this.meshCount=this.meshBytes=this.indexBytes=this.peakBytes=this.groupBytes=0
    // Marcar como variables desde el primer dibujo las medidas y los
    // búferes del perfil. Así V8 no tiene que volver a optimizar el dibujo
    // de triángulos al cambiar de resolución por primera vez.
    this.profile=null
    this.inner=this.width=this.height=0
    this.rgba=this.buf=this.z=this.covered=null
    this.setQuality(q)
    this.sky={width:surfaces.sky.width,height:surfaces.sky.height}
    const sky=pixels(surfaces.sky)
    this.clouds=new Uint32Array(sky.buffer,sky.byteOffset,sky.byteLength/4)
    yield
    const seed=random(183)
    this.noise=Int8Array.from({length:1024},()=>seed()*256-128)
    this.maps=[]
    for(let i=0;i<Math.min(14,surfaces.layers.length);i++){
      this.maps[i<9?i+1:i===13?M.purchena:i+30]=mips(surfaces.layers[i],surfaces.size)
      yield
    }
    for(let i=15;i<surfaces.layers.length;i++){
      const kind=i===36?M.gente:i===35?M.postal:i===34?M.portraitC:i===33?M.jersey:i>=30?i+81:i>=27?i+74:
        i>=24?i+72:i===23?M.retail:i>19?i+45:i>18?i+38:i+36
      this.maps[kind]=mips(surfaces.layers[i],surfaces.size)
      yield
    }
    this.maps[M.wetTile]=this.maps[M.tile]
    this.maps[M.efigie]=this.maps[M.gente]
    this.maps[M.print]=this.maps[M.portraitC]
    this.maps[M.showcase]=this.maps[M.retail]
    this.maps[M.scarf]=this.maps[M.leather]=this.maps[M.denim]=this.maps[M.jersey]
    this.maps[M.granito]=greyMap(128,(x,y)=>{
      const v=Math.sin(x*237.7+y*41.11)*8574.731
      const t=v-Math.floor(v)
      return t<.06?32:163+t*121
    })
    this.maps[M.rejilla]=greyMap(64,(x,y)=>Math.hypot(x-31.5,y-31.5)<20?69:238)
    yield
    const siding=greyMap(64,(_,v)=>{
      const s=(v+.5)/64
      return 251+13*Math.cos(s*6.283)-(Math.abs(s-.19)<.053?101:0)
    })
    // Con dos muestras por pliegue se verían bandas al girar la cámara.
    // Usar ya a esa escala el color medio del último nivel.
    const base=siding.at(-1)[0],far=siding.at(-3)
    siding.at(-2).fill(base)
    for(let i=0;i<far.length;i++){
      const c=((far[i]&255)+(base&255))>>1
      far[i]=0xff000000+c*0x010101
    }
    this.maps[M.siding]=siding
    this.maps[M.shutter]=greyMap(128,(_,v)=>{
      const s=v*13/128%1
      return 177+14*Math.cos(s*6.283)-(Math.min(s,1-s)<.071?71:0)
    })
    const bulbs=new Uint8ClampedArray(64*64*4)
    for(let i=0;i<4096;i++){
      const radius=Math.hypot((i%64-31.5)/64,((i>>6)-31.5)/64)
      const glow=255-181*smooth(.157,.486,radius)
      bulbs[i*4]=bulbs[i*4+1]=bulbs[i*4+2]=glow
      bulbs[i*4+3]=255
    }
    this.maps[M.bulbs]=mips(bulbs,64)
    if(surfaces.layers[16]){
      yield
      // Para el ladrillo claro basta recorrer una vez los canales de
      // la textura original. No hacen falta coordenadas por píxel.
      const brick=surfaces.layers[16],light=new Uint8ClampedArray(brick.length)
      for(let i=0;i<brick.length;i+=4){
        light[i]=light[i+1]=light[i+2]=brick[i]*.61+brick[i+1]*.71+brick[i+2]*.13
        light[i+3]=255
      }
      this.maps[M.buffBrick]=mips(light,surfaces.size)
    }
    this.maps[M.street]=this.maps[M.road]
    yield
    this.maps[M.paving]=greyMap(256,(x,y)=>{
      if(!(x%32) || !(y%32))return 132
      const t=((x>>5)*93+(y>>5)*59)%18
      return 229+t+(x*37+y*53+x*y)%17-(!(x%8)||!(y%8)?31:0)
    })
    yield
    this.maps[M.maritime]=maritimeMap()
    yield
    this.maps[M.briseSoleil]=greyMap(256,(x,y)=>{
      const t=y*5/256-Math.floor(y*5/256)
      return t<.458?-1:113+144*t
    })
    this.maps[M.rooftop]=greyMap(256,(x,y)=>{
      const a=x*10/256,b=y*10/256
      const seam=!(x*y),joint=(a%1)<.063 || (b%1)<.063
      const seed=(x*977+y*157+x*y*93)%31
      return (seam?141:joint?168:203)+seed+((Math.floor(a)*47+Math.floor(b)*73)%19)
    })
    yield
    this.maps[M.photovoltaic]=greyMap(256,(x,y)=>x<5||y<3||(x*6%256)<22||(y*10%256)<22?255:171)
    this.maps[M.rail]=greyMap(256,(x)=>{
      const u=x*7/256%1
      return u>.193?-1:147+107*Math.sin(16.16*u)
    })
    yield
    this.maps[M.palm]=greyMap(256,(x,y)=>{
      const u=x*11/256,v=y*25/256
      const d=(u+(Math.floor(v)%2)*.5)%1-.5
      const t=Math.abs((v%1)-.727+Math.abs(d)*.663)
      return 166+83*smooth(.031,.158,t)+34*Math.cos(1.775*x+.091*y)
    })
    this.maps[M.tactile]=greyMap(64,(x,y)=>Math.hypot(x-32,y-32)<16?239+(x-y)*2:201)
    this.maps[M.cover]=greyMap(64,(x,y)=>{
      const r=Math.hypot(x-31.5,y-31.5)
      if(r>31.8)return -1
      if(Math.abs(r-26.25)<.62 || Math.abs(r-30)<.74)return 254
      return r<25&&(!((x+y)%5)||!((x-y)%5))?244:165
    })
    yield
    this.maps[M.diamond]=greyMap(256,(x,y)=>{
      const q=((x+y)&255)/256,t=((y-x)&255)/256
      return Math.min(q,1-q,t,1-t)<.009?157:238+24*(Math.abs(q-.5)-Math.abs(t-.5))
    })
    this.maps[M.farWall]=this.maps[M.levante]
    yield
    const {decal}=surfaces
    try{this.maps[M.decal]=mips(pixels(decal),decal.width??1024)}
    finally{if(decal.getContext)decal.width=decal.height=1}
    this.maps[M.signLED]=this.maps[M.backlit]=this.maps[M.decal]
    this.vertex=new Float64Array(0)
    this.serial=0
    // Los 42 m de suelo visible reciben luz de farolas hasta 17 m más
    // allá. Sumar los 23 m de reutilización del mundo y el brazo del poste.
    this.lightRadius=86
    this.lightSources=this.pavement=this.lightGrid=null
    // La cámara, la luz y los límites cambian entre la primera vista
    // y el primer paso. Prepararlos como campos variables para que V8
    // conserve las funciones de dibujo que optimizó durante la carga.
    this.eye=this.target=this.cam=this.right=this.up=null
    this.light=this.car=this.rider=null
    this.aerial=this.fwdX=this.fwdZ=NaN
    this.mesh=this.model=this.ownCar=this.distant=null
    this.innerAim=0
    this.coveredParking=false
    // El reloj pasa de 0 a una fracción y la escala puede no ser entera.
    this.time=this.sunDot=this.far=this.normalScale=NaN
    this.focal=this.sx=this.sy=this.hx=this.hy=NaN
    this.poly=new Int32Array(4)
    this.color=new Float32Array(6)
    this.tint=new Float64Array(4)
    // triangle y shade comparten la misma profundidad, también en las
    // caras recortadas. El paso como argumento decimal creaba un objeto
    // temporal por cara en V8. Conservar aquí la doble precisión.
    this.faceDepth=new Float64Array(1)
    this.point=new Float64Array(3)
    this.corners=new Float64Array(6)
    this.mat=new Float64Array(12)
    this.flags=new Uint8Array(0)
    this.used=new Int32Array(0)
    // Las imágenes se crean al entrar en la cabina o dar marcha atrás.
    this.mirror=this.backupView=this.backupMap=this.navMap=null
  }
  setOrtho(image){
    this.maps[M.ortho]=image?mips(pixels(image),2048):null
  }
  setQuality(q){this.quality=q;this.profile=profiles[q]}
  setNavigation(image) {
    const bytes=image.bytes||image.getContext('2d').getImageData(0,0,256,256).data
    this.navMap=this.maps[M.dashboard]=mips(bytes,256,this.navMap)
  }
  resize(w,h){
    if(w===this.width && h===this.height)return
    this.width=w;this.height=h
    this.rgba=this.ctx.createImageData(w,h)
    this.buf=new Uint32Array(this.rgba.data.buffer)
    this.z=new Float32Array(w*h)
    // Los retrovisores y la cámara de marcha atrás comparten este espacio.
    this.covered=new Uint16Array(2*Math.max(128,h))
  }
  upload(mesh){
    // Los límites se rellenan de nuevo al flexionar las extremidades.
    // Compartir solo la tabla vacía hasta asignar la de cada malla.
    const gpu={bounds:emptyBounds}
    this.update(gpu,mesh)
    return gpu
  }
  update(gpu,mesh){
    if(gpu.bytes==null)this.meshCount++
    else{
      this.meshBytes-=gpu.bytes
      this.indexBytes-=gpu.idx.byteLength
      this.groupBytes-=gpu.bounds.byteLength
    }
    const {vertices,indices}=mesh.data()
    gpu.idx=mesh.n<=65536 && indices.BYTES_PER_ELEMENT!==2?new Uint16Array(indices):indices.slice()
    this.indexBytes+=gpu.idx.byteLength
    gpu.faceNormals=mesh.faceNormals||null
    gpu.bytes=vertices.byteLength+gpu.idx.byteLength+(gpu.faceNormals?.byteLength||0)
    gpu.count=indices.length
    const copy=vertices.slice().buffer
    gpu.v=new Float32Array(copy)
    gpu.s=new Int8Array(copy)
    gpu.c=new Uint8Array(copy)
    // Cuatro valores por vértice y dos intersecciones de seis valores
    // (los dos puntos de recorte llevan también sus UV divididas por Z).
    const n=vertices.length/STRIDE+3
    if(n>this.flags.length){
      this.flags=new Uint8Array(n+1024)
      this.used=new Int32Array(n+1024)
      this.vertex=new Float64Array((n+1024)*4)
    }
    gpu.bounds=batchBounds(gpu,this.used)
    this.groupBytes+=gpu.bounds.byteLength
    this.meshBytes+=gpu.bytes
    this.peakBytes=Math.max(this.peakBytes,this.meshBytes)
  }
  free(gpu){
    if(gpu?.bytes==null)return
    this.meshCount--
    this.meshBytes-=gpu.bytes
    this.indexBytes-=gpu.idx.byteLength
    this.groupBytes-=gpu.bounds.byteLength
    if(this.mesh===gpu)this.mesh=null
    gpu.bytes=gpu.v=gpu.idx=gpu.s=gpu.c=gpu.faceNormals=null
    gpu.bounds=emptyBounds
    gpu.count=0
  }
  resources(){
    // Varias superficies usan el mismo material. Contar una sola vez
    // tanto la imagen original como sus niveles de detalle.
    const maps=new Set([this.navMap,this.backupMap,...this.maps].filter(Boolean))
    let bytes=this.clouds.byteLength
    for(const map of maps)for(const layer of map)bytes+=layer.byteLength
    const size=a=>a?.byteLength||0
    const mirrors=size(this.mirror?.buf)+size(this.mirror?.depth)+size(this.backupView?.buf)+size(this.backupView?.z)
    const depth=size(this.z)+size(this.mirror?.depth)+size(this.backupView?.z)
    const screen=size(this.buf)+size(this.z)+size(this.covered)+mirrors
    const ortho=this.maps[M.ortho]?.reduce((sum,layer)=>sum+layer.byteLength,0)||0
    return {count:maps.size+1,bytes,screen,depth,mirrors,ortho,projection:this.vertex.byteLength+this.flags.byteLength+this.used.byteLength}
  }
  // Para una prenda o cara que conserva sus índices, guardar una sola
  // referencia a cada vértice por lote. El primer número indica cuántas
  // referencias siguen. Cero conserva la caja del lote inmóvil.
  vertexGroups(mesh,movil){
    const idx=mesh.indices,cuenta=mesh.count,paso=batchSize(mesh)
    const marcas=new Uint32Array(mesh.n)
    const Tipo=mesh.n<=65536?Uint16Array:Uint32Array
    const lista=new Tipo(cuenta+Math.ceil(cuenta/paso))
    let n=0
    for(let i=0;i<cuenta;i+=paso){
      const desde=n++,fin=Math.min(cuenta,i+paso)
      let cambia=false
      for(let j=i;j<fin;j++){
        const k=idx[j]
        if(marcas[k]===i+1)continue
        marcas[k]=i+1
        if(!cambia && movil(k))cambia=true
        lista[n++]=k
      }
      if(!cambia)n=desde+1
      lista[desde]=n-desde-1
    }
    return lista.slice(0,n)
  }
  updateVertices(gpu,mesh,grupos){
    gpu.c.set(mesh.bytes.subarray(0,mesh.n*STRIDE))
    gpu.bounds=batchBounds(gpu,this.used,grupos)
  }
  render(items,camera,car,time,hour,cabin=camera.inside){
    this.prepareMirrors(items,camera,car,time,hour,cabin)
    this.drawFrame(items,camera,car,time,hour)
    this.ctx.putImageData(this.rgba,0,0)
  }
  // El navegador aún está optimizando el dibujo de la primera imagen.
  // Ceder entre objetos y mostrarla de una vez, con las transparencias al final.
  *firstFrame(items,camera,car,time,hour,cabin=camera.inside){
    const image=this.rgba
    if(cabin){
      yield
      if(image!==this.rgba)return
    }
    this.prepareMirrors(items,camera,car,time,hour,cabin)
    yield
    if(image!==this.rgba)return
    this.beginFrame(camera,car,time,hour)
    for(const visible of [opaque,transparent])for(const obj of items){
      if(!visible(obj))continue
      this.draw(obj)
      yield
      // Al girar el móvil se necesita el encuadre de la nueva pantalla.
      if(image!==this.rgba)return
    }
    this.drawSky()
    this.lightGrid?.glow(this)
    this.ctx.putImageData(image,0,0)
  }
  prepareMirrors(items,camera,car,time,hour,cabin){
    const mirrors=cabin && !camera.passenger && items.some(item=>item.ownCar && !item.hidden && !item.blend)
    const reverse=mirrors && backing(car)
    if(mirrors &&
      (!this.mirror || reverse!==this.mirror.reverse || Math.abs(this.mirror.time-time)>(reverse?.074:.115) || Math.abs(this.mirror.hour-hour)>.1 ||
        Math.abs(car.x-this.mirror.x)+Math.abs(car.z-this.mirror.z)>5)){
      this.renderMirror(items,car,time,hour,camera)
    }
    this.maps[M.dashboard]=reverse && this.backupMap?this.backupMap:this.navMap
  }
  renderMirror(items,car,time,hour,camera){
    const side=128,h=32
    const {buf,z,width,height}=this
    const view=this.mirror??={buf:new Uint32Array(side*h),depth:new Float32Array(side*h),sample:new Uint32Array(side*side)}
    view.time=time;view.hour=hour;view.x=car.x;view.z=car.z;view.reverse=backing(car)
    this.buf=view.buf;this.z=view.depth;this.height=h
    const scene=items.filter(o=>!o.ownCar && !o.blend && (!o.far || o.inMirror) && (!o.model || o.vehicle || o.parked))
    for(const {side:s,eye,dir,fov} of mirrorViews(car,camera,width/height).reverse()){
      const target=eye.map((v,i)=>v+dir[i])
      const w=this.width=s?side/2:side
      this.drawFrame(scene,{eye,target,fov},car,time,hour,true)
      const start=(s?side*side/2:0)+(s>0?side/2:0)
      for(let j=0;j<side/2;j++){
        const row=(h-1-(j>>1))*w
        for(let i=0;i<w;i++)view.sample[start+i+j*side]=view.buf[row+w-1-i]
      }
    }
    if(view.reverse){
      const size=256,n=size/2
      const lens=this.backupView??={buf:new Uint32Array(size*n),z:new Float32Array(size*n),sample:new Uint32Array(size*size)}
      this.buf=lens.buf;this.z=lens.z;this.width=size;this.height=n
      const {eye,dir,fov,guide}=backupView(car)
      const target=eye.map((v,i)=>v+dir[i])
      this.drawFrame(scene,{eye,target,fov},car,time,hour,true)
      for(let j=0;j<n;j++){
        for(let i=0;i<size;i++){
          const color=guideColor((i+.5)/size,(j+.5)/n,guide)||lens.buf[j*size+size-1-i]
          lens.sample[j*size*2+i]=lens.sample[j*size*2+size+i]=color
        }
      }
      this.backupMap=mips(lens.sample,size,this.backupMap)
    }
    this.buf=buf;this.z=z;this.width=width;this.height=height
    this.maps[M.mirror]=mips(view.sample,side,this.maps[M.mirror])
  }
  drawFrame(items,camera,car,time,hour,mirror=false){
    this.beginFrame(camera,car,time,hour)
    for(const obj of items)if(opaque(obj,mirror))this.draw(obj)
    for(const obj of items)if(transparent(obj))this.draw(obj)
    this.drawSky()
    for(const obj of items)if(airborne(obj))this.draw(obj)
    this.lightGrid?.glow(this)
  }
  beginFrame(camera,car,time,hour){
    const {eye,target,fov}=camera,w=this.width,h=this.height
    this.eye=eye
    this.cam=unit(diff(target,eye))
    this.right=unit(cross(this.cam,[0,1,0]))
    this.up=cross(this.right,this.cam)
    this.light=lighting(hour,camera.room)
    const hall=this.hall
    this.coveredParking=!!(hall?.carPark && eye[1]<hall.y+4 && Math.abs(eye[0]-hall.x)<hall.w && Math.abs(eye[2]-hall.z)<hall.d)
    this.lightGrid=null
    if(this.light.night>.0001 && this.lightSources && !camera.room && !camera.aerial && !camera.studio && !this.coveredParking){
      this.lightGrid=this.pavement??=new StreetLighting()
      this.lightGrid.prepare(eye,this.lightSources(eye[0],eye[2]))
      if(!this.lightGrid.nearby.length)this.lightGrid=null
    }
    this.sunDot=dot(this.cam,this.light.sun)
    this.time=time
    this.car=car
    this.rider=camera.rider
    this.aerial=camera.aerial?camera.radius:0
    this.target=target
    this.inner=(this.profile.far-53)**2
    this.innerAim=this.aerial?Math.min(this.profile.far+14,254)**2:0
    this.fwdX=Math.sin(car.yaw)
    this.fwdZ=-Math.cos(car.yaw)
    this.focal=h*.5/Math.tan(fov*.5)
    this.hx=.5*w;this.hy=.5*h
    this.sx=this.hx/this.focal;this.sy=this.hy/this.focal
    this.triangles=0
    this.z.fill(0)
    this.covered.fill(0)
  }
  drawSky(){
    const {buf,z,cam,up,right,focal,hx,hy,width:w,height:h,clouds,covered}=this
    const {night,warm,haze,sun}=this.light
    const sw=this.sky.width,sh=this.sky.height
    const k=1/focal,day=1-night,across=dot(right,sun)
    const red=haze[0]*255,green=haze[1]*255,blue=haze[2]*255
    for(let y=0;y<h;y++) {
      const start=covered[y*2],end=w-covered[y*2+1]
      if(start>=end)continue
      const t=(hy-y-.5)*k,ay=cam[1]+t*up[1],ax=cam[0]+t*up[0],az=cam[2]+t*up[2]
      const along=ax*sun[0]+ay*sun[1]+az*sun[2]
      const step=Math.min(12,1+Math.floor(focal*.034*Math.sqrt(ax*ax+az*az)))
      let next=-1,ex=0,ey=0,dx=0,dy=0
      for(let x=start,i=y*w+x;x<end;x++,i++){
        if(z[i])continue
        const u=(x+.5-hx)*k
        const len=1/Math.sqrt(1+t*t+u*u)
        const v=Math.min(1,Math.max(0,ay*len))
        const glow=Math.max(0,(along+across*u)*len)
        const g2=glow*glow,g4=g2*g2,g8=g4*g4
        const spot=glow>.9999?1:g8*g8*.39
        // De noche basta el degradado del cielo y la luna. Evitar la
        // proyección esférica y la lectura de las nubes que no se ven.
        let r=0,g=0,b=0
        if(night){
          const low=(1-v)*(1-v),rim=low*low
          r=night*(9+38*rim+spot*93);g=night*(16+49*rim+spot*122);b=night*(36+56*rim+spot*163)
          if(!day){buf[i]=packed(r,g,b);continue}
        }
        // Interpolar los ángulos en tramos cortos, más cortos cerca del
        // cenit. El acimut vuelve al origen al cruzar el borde del panorama.
        if(x>=next){
          const a=x===next?ex:Math.atan2(az+right[2]*u,ax+right[0]*u)*.15915494+.5
          const b=x===next?ey:Math.asin(v)
          const to=u+step*k
          ex=Math.atan2(az+right[2]*to,ax+right[0]*to)*.15915494+.5
          ey=Math.asin(Math.min(1,Math.max(0,ay/Math.sqrt(1+t*t+to*to))))
          dx=(ex-a-Math.round(ex-a))/step;dy=(ey-b)/step
          next=x+step
        }
        const tx=ex-dx*(next-x),ty=ey-dy*(next-x)
        const y0=Math.max(0,(.992-ty*.73)*sh)|0
        const x0=((tx-Math.floor(tx))*sw)|0
        const c=clouds[y0*sw+x0]
        const f=day*(.68+warm*.27)*(1-smooth(0,.27,v))
        const sky=(day-f)*(1-warm*.47),sunset=(day-f)*warm,add=day*spot*252
        buf[i]=packed((c&255)*sky+f*red+r+sunset*68+add,
          ((c>>8)&255)*sky+f*green+g+sunset*52+add*(.86-.35*warm),
          ((c>>16)&255)*sky+f*blue+b+sunset*74+add*(.64-.42*warm))
      }
    }
  }
  // El mar es un plano horizontal. A una altura de pantalla le corresponde
  // una sola distancia, incluso si la fila cruza los dos triángulos del mar.
  seaLine(y,start,end,d,zx,zy,surf,v,vx){
    const {buf,z,width:w,cam,right,up,eye,focal,hx,hy,time,noise}=this
    const row=y*w,last=row+end
    const {night,haze,sun,warm}=this.light
    const dist=1/d,t=(hy-y-.5)/focal,ax=cam[0]+t*up[0],az=cam[2]+t*up[2]
    const tilt=Math.abs(cam[1]+t*up[1]),deep=smooth(5,141,dist)
    const mirror=.08+.6*Math.max(0,1-tilt)**4
    const mist=mirror+(1-mirror)*smooth(120,3200,dist)
    const light=(1-.78*night)*(1-mist),shallow=Math.min(1,tilt)*(1-deep)
    const r=(9+6*shallow)*light+haze[0]*255*mist
    const g=(146-72*deep+15*shallow)*light+haze[1]*255*mist
    const b=(144-32*deep+19*shallow)*light+haze[2]*255*mist
    // Dos direcciones ancladas en el mundo. Suavizar las olas que ya
    // ocupan menos de un píxel para evitar destellos al mover la cámara.
    const span=Math.max(dist/focal,Math.abs(zy)*dist*dist)
    const facing=1-smooth(.1,.39,tilt)*(1-smooth(23,48,dist))
    const ripple=(1-smooth(1.7,9,span))*(1-.79*night)*facing
    const detail=1-smooth(.4,2.1,span)
    const x0=eye[0]+ax*dist,z0=eye[2]+az*dist
    const along=ax*sun[0]+tilt*sun[1]+az*sun[2],across=dot(right,sun)
    // Mirando hacia abajo predomina el color del agua. El brillo del sol
    // solo alcanza la fila si su parábola en u tiene un máximo positivo.
    const focus=48
    if(!surf && !ripple && (along<=0 || along*along<=(1-across*across)*(1+t*t-1/focus))){
      const color=packed(r,g,b)
      for(let i=row+start;i<last;i++)if(d>z[i]){z[i]=d;buf[i]=color}
      return
    }
    const crest=surf?.8+.075*Math.sin(time*1.48):0
    // Interpolar entre muestras separadas alrededor de un metro. Alinear
    // los tramos entre triángulos. La orilla sí requiere precisión de píxel.
    const shift=surf?0:!ripple?4:dist<focal*.048?5:dist<focal*.105?4:dist<focal*.26?3:2
    const step=1<<shift,rb=0xff00ff,green=0xff00
    let i=row+start,prev=0
    for(let x=start & -step;i<last;x+=step){
      const u=(x+.5-hx)/focal,lateral=dist*u
      const wx=x0+lateral*right[0],wz=z0+lateral*right[2]
      let wave=0
      if(ripple || surf){
        wave=seaNoise(noise,.084*wx+.03*wz-time*.058,.21*wz-.052*wx+time*.19)
        if(detail)wave+=detail*.72*seaNoise(noise,.214*wx-.11*wz+time*.16,.324*wx+.63*wz+time*.59)
      }
      let white=0
      if(surf){
        const edge=v/d-crest-wave*.09
        v+=vx
        if(edge>0 || d<=z[i]){i++;d+=zx;continue}
        white=smooth(-.32,0,edge)*(.8+.18*wave)*(1-.7*night)
      }
      wave*=ripple
      const sunward=along+across*u
      const glint=sunward>0?Math.max(0,1-focus*(1+t*t+u*u-sunward*sunward)):0
      const shine=glint*glint*(1-.89*night)*Math.max(0,123+136*wave)
      const color=packed(Math.max(0,r+wave*(11+24*mist)+shine+white*185),
        g+wave*18+shine*(.9-.28*warm)+white*125,b+wave*16+shine*(.7-.41*warm)+white*90)
      if(surf){
        buf[i]=color;z[i]=d;i++;d+=zx
      }else if(x>start){
        // Rojo y azul caben juntos con hasta cinco bits de fracción.
        // La profundidad se sigue comprobando para cada píxel.
        const stop=Math.min(last,row+x),offset=i-row-x+step
        if(color===prev){
          for(;i<stop;i++)if(d>z[i]){z[i]=d;buf[i]=color}
          continue
        }
        const drb=(color&rb)-(prev&rb),dg=(color&green)-(prev&green)
        let a=((prev&rb)<<shift)+drb*offset,c=((prev&green)<<shift)+dg*offset
        for(;i<stop;i++,a+=drb,c+=dg)if(d>z[i]){
          buf[i]=0xff000000|((a>>shift)&rb)|((c>>shift)&green)
          z[i]=d
        }
      }
      prev=color
    }
  }
  position(index){
    const {mesh:{s:normals,v,c},model:m,point:p}=this,k=index*7,mat=c[index*28+15]
    let x=v[k],y=v[k+1],z=v[k+2]
    if(mat===M.fountain){
      const wave=.5+.5*Math.sin(this.time*2.08-v[k+5]*.46)
      y-=v[k+6]*.81*(1-wave*wave)
    }else if(mat===M.pennant || mat===M.linen){
      const j=index*28,nx=normals[j+12],ny=normals[j+13],nz=normals[j+14]
      const worldX=x*m[0]+y*m[4]+z*m[8]+m[12],worldY=x*m[1]+y*m[5]+z*m[9]+m[13]
      const worldZ=x*m[2]+y*m[6]+z*m[10]+m[14]
      const wave=breeze(worldX,worldY,worldZ,this.time,v[k+(mat===M.pennant?5:6)])
      const d=wave/Math.hypot(nx,ny,nz)
      x+=nx*d;y+=ny*d+.157*wave;z+=nz*d
    }
    p[0]=x;p[1]=y;p[2]=z
    return p
  }
  draw(obj){
    const {mesh}=obj,{v,idx,bounds,c:colors}=mesh
    const m=obj.model||id, {eye,cam,up,right,used,flags,mat:t,vertex:p}=this
    // La pintura trae decimales y las luces suelen traer enteros. Un
    // único formato para los dos evita reoptimizar shade en cada cambio.
    const tint=obj.tint||white
    this.tint[0]=tint[0];this.tint[1]=tint[1];this.tint[2]=tint[2];this.tint[3]=tint[3]
    this.mesh=mesh;this.ownCar=obj.ownCar
    this.far=this.aerial?Math.max(obj.far||this.profile.far,this.aerial+155):obj.far||this.profile.far
    this.distant=obj.horizon
    this.model=m
    const size2=m===id?1:m[0]*m[0]+m[1]*m[1]+m[2]*m[2]
    this.normalScale=size2 && Math.abs(1-size2)>.00001?1/Math.sqrt(size2):1
    for(let j=0;j<4;j++){
      const k=j*4
      const x=m[k]-(j===3?eye[0]:0),y=m[k+1]-(j===3?eye[1]:0),z=m[k+2]-(j===3?eye[2]:0)
      t[j]=right[0]*x+right[2]*z
      t[j+4]=up[0]*x+up[1]*y+up[2]*z
      t[j+8]=cam[0]*x+cam[1]*y+cam[2]*z
    }
    // Los vértices del objeto comparten la misma transformación. Leer las
    // tres filas una vez por dibujo, también en las cámaras de los espejos.
    const xx=t[0],xy=t[1],xz=t[2],xw=t[3]
    const yx=t[4],yy=t[5],yz=t[6],yw=t[7]
    const zx=t[8],zy=t[9],zz=t[10],zw=t[11]
    const {sx,sy,hx,hy,focal,width,height,z:depthBuffer}=this
    const maxDepth=this.far*1.3,serial=++this.serial
    // Proyectar los tres semiejes de la caja sobre cada eje de la
    // cámara. Así se conserva la altura de una valla estrecha y se
    // tiene en cuenta también el escalado de cada modelo.
    const axx=Math.abs(xx),axy=Math.abs(xy),axz=Math.abs(xz)
    const ayx=Math.abs(yx),ayy=Math.abs(yy),ayz=Math.abs(yz)
    const azx=Math.abs(zx),azy=Math.abs(zy),azz=Math.abs(zz)
    const groupSize=batchSize(mesh)
    for(let ix=0,bin=0;ix<idx.length;ix+=groupSize,bin+=6){
      const bx=bounds[bin],by=bounds[bin+1],bz=bounds[bin+2]
      const dx=bounds[bin+3],dy=bounds[bin+4],dz=bounds[bin+5]
      const depth=bx*zx+by*zy+bz*zz+zw,rz=dx*azx+dy*azy+dz*azz
      if(depth+rz<near || (m===id && depth-rz>maxDepth && depth+rz<2000))continue
      const x=bx*xx+by*xy+bz*xz+xw,rx=dx*axx+dy*axy+dz*axz
      if(Math.abs(x)>sx*(depth+rz)+rx)continue
      const y=-(bx*yx+by*yy+bz*yz+yw),ry=dx*ayx+dy*ayy+dz*ayz
      if(Math.abs(y)>sy*(depth+rz)+ry)continue
      // Por cada dos caras se admite la superficie de una caja de 27 px
      // de semiancho, hasta 64 px. Solo se descarta al comprobar todos
      // los píxeles. El cristal no escribe profundidad.
      const limit=Math.min(idx.length,ix+groupSize)
      const span=Math.min(64,27*Math.sqrt((limit-ix)/6))
      if(depth>rz+near && Math.max(rx,ry)*focal<span*(depth-rz)){
        const closest=focal/(depth-rz),farthest=focal/(depth+rz)
        const left=Math.max(0,Math.ceil(hx+(x-rx)*(x<rx?closest:farthest)-.501))
        const right=Math.min(width,Math.ceil(hx+(x+rx)*(x< -rx?farthest:closest)-.499))
        if(left>=right)continue
        const top=Math.max(0,Math.ceil(hy+(y-ry)*(y<ry?closest:farthest)-.501))
        const bottom=Math.min(height,Math.ceil(hy+(y+ry)*(y< -ry?farthest:closest)-.499))
        if(top>=bottom)continue
        const iz=1.00001/(depth-rz)
        // Si el centro está a la vista no merece la pena recorrer el rectángulo.
        if(depthBuffer[((top+bottom)>>1)*width+((left+right)>>1)]>iz){
          let covered=true
          scan:for(let row=top;row<bottom;row++){
            const end=row*width+right
            let index=row*width+left
            for(;index+3<end;index+=4){
              if(depthBuffer[index]<=iz || depthBuffer[index+1]<=iz ||
                depthBuffer[index+2]<=iz || depthBuffer[index+3]<=iz){
                covered=false;break scan
              }
            }
            for(;index<end;index++)if(depthBuffer[index]<=iz){
              covered=false;break scan
            }
          }
          if(covered)continue
        }
      }
      // Si la caja cabe entera en la vista, sus vértices también. Guardar
      // igualmente un cero en flags por si otro grupo comparte el vértice.
      const minDepth=depth-rz-.000001
      const inside=minDepth>near && Math.abs(x)+rx<sx*minDepth && Math.abs(y)+ry<sy*minDepth
      for(let j=ix;j<limit;j+=3){
        const a=idx[j],b=idx[j+1],c=idx[j+2]
        for(let l=j;l<j+3;l++){
          const index=idx[l]
          if(used[index]===serial)continue
          used[index]=serial
          const k=index*7,i=index*4,mat=colors[index*28+15]
          let x,y,z
          if(mat===M.fountain || mat===M.pennant || mat===M.linen){
            const pt=this.position(index)
            x=pt[0];y=pt[1];z=pt[2]
          }else{x=v[k];y=v[k+1];z=v[k+2]}
          const d=x*zx+y*zy+z*zz+zw
          const u=x*xx+y*xy+z*xz+xw, r=x*yx+y*yy+z*yz+yw
          // Guardar profundidad, posición en pantalla e inversa de profundidad.
          p[i]=d
          const oc=inside?0:(u<-sx*d?1:0)|(u>sx*d?2:0)|(r<-sy*d?4:0)|(r>sy*d?8:0)|(d<near?16:0)
          flags[index]=oc
          if(d>=near){
            const iz=1/d
            p[i+1]=hx+u*focal*iz;p[i+2]=hy-r*focal*iz
            p[i+3]=iz
          }
        }
        if(!inside){
          const fa=flags[a],fb=flags[b],fc=flags[c]
          if(fa&fb&fc)continue
          if((fa|fb|fc)&16){
            this.clip(a,b,c,j)
            continue
          }
        }
        // Si los tres puntos quedan entre dos filas o columnas de
        // centros de píxel, la cara no cubre ninguno. Usar el mismo
        // redondeo que en triangle y hacerlo después del recorte.
        const i=a*4,h=b*4,k=c*4
        const row=Math.ceil(p[i+2]-.5)
        if(row===Math.ceil(p[h+2]-.5) && row===Math.ceil(p[k+2]-.5))continue
        const col=Math.ceil(p[i+1]-.5)
        if(col===Math.ceil(p[h+1]-.5) && col===Math.ceil(p[k+1]-.5))continue
        this.triangle(i,h,k,a,b,c,j)
      }
    }
  }
  clip(a,b,c,face){
    const {vertex:p,poly,mat:m,mesh:{v}}=this
    let j=0,buf=v.length/7*4,prev=c
    // Recuperar las posiciones antes de dividir por la profundidad sólo
    // al recortar. Conservar el movimiento del agua y las telas.
    const xy=this.corners
    for(let k=0;k<3;k++){
      const pt=this.position(k===0?a:k===1?b:c)
      xy[2*k]=pt[0]*m[0]+pt[1]*m[1]+pt[2]*m[2]+m[3]
      xy[2*k+1]=pt[0]*m[4]+pt[1]*m[5]+pt[2]*m[6]+m[7]
    }
    for(let k=0;k<3;k++){
      const next=k===0?a:k===1?b:c
      const i=prev*4,n=next*4
      const d=p[i],e=p[n]
      if((d>=near)!==(e>=near)){
        const t=(near-d)/(e-d)
        const last=k===0?4:2*k-2
        const u=xy[last],r=xy[last+1],x=xy[k*2],y=xy[k*2+1]
        p[buf]=near
        p[buf+1]=this.hx+(u+(x-u)*t)*this.focal/near
        p[buf+2]=this.hy-(r+(y-r)*t)*this.focal/near
        p[buf+3]=1/near
        p[buf+4]=(v[prev*7+5]*(1-t)+v[next*7+5]*t)/near
        p[buf+5]=(v[prev*7+6]*(1-t)+v[next*7+6]*t)/near
        poly[j++]=buf;buf+=6
      }
      if(e>=near)poly[j++]=n
      prev=next
    }
    if(j>=3)this.triangle(poly[0],poly[1],poly[2],a,b,c,face)
    if(j===4)this.triangle(poly[0],poly[2],poly[3],a,b,c,face)
  }
  shade(a,b,c,face){
    const {mesh,tint,model:m,light,cam,color:out}=this
    const {s,c:col,v}=mesh
    const i=a*28,j=b*28,k=c*28,mat=col[i+15]
    // Los dos triángulos de una cara recortada conservan su normal
    // original. En la sierra la normal se guarda una vez por cara.
    const faces=mesh.faceNormals
    const x=faces?faces[face]/127:(s[i+12]+s[j+12]+s[k+12])/381
    const y=faces?faces[face+1]/127:(s[i+13]+s[j+13]+s[k+13])/381
    const z=faces?faces[face+2]/127:(s[i+14]+s[j+14]+s[k+14])/381
    let nx=x*m[0]+y*m[4]+z*m[8],ny=x*m[1]+y*m[5]+z*m[9],nz=x*m[2]+y*m[6]+z*m[10]
    if(this.normalScale!==1){nx*=this.normalScale;ny*=this.normalScale;nz*=this.normalScale}
    const d=nx*cam[0]+ny*cam[1]+nz*cam[2]
    if(d>.12 && Math.abs(ny)<.92){nx=-nx;ny=-ny;nz=-nz}
    const {night,warm,sun,haze,ambient,direct}=light
    const leaves=mat===M.frond||mat===M.tree
    let r=(col[i+16]+col[j+16]+col[k+16])/3,g=(col[i+17]+col[j+17]+col[k+17])/3,bl=(col[i+18]+col[j+18]+col[k+18])/3
    let sunlight=nx*sun[0]+ny*sun[1]+nz*sun[2]
    sunlight=leaves?.41+.51*Math.abs(sunlight):Math.max(0,sunlight)
    const accent=mat===M.shade?0:(1-col[i+19]/255)*night*(1-.95*Math.max(0,ny))
    let power=accent*.72,shine=0
    if(accent>0){r*=1+accent*.22;bl*=1-accent*.34}
    if(mat>=M.portrait && mat<=M.skin || mat===M.portraitC || mat===M.efigie){
      power+=.215-.11*night
      sunlight*=.76
    }
    if(mat===M.paint){ r*=tint[0];g*=tint[1];bl*=tint[2] }
    if(mat===M.glass || mat===M.window || mat===M.chrome || mat===M.body || mat===M.paint){
      const reflect=mat===M.glass || mat===M.window?.5:mat===M.chrome?.63:.196
      const f=reflect*(.4+.6*(1-Math.abs(d))**3)
      const sky=cam[1]-2*d*ny
      const a=smooth(-.32,.52,sky)
      const highlight=this.sunDot-2*sunlight*d
      if(highlight>.6 && night<1)shine=highlight**34*(1-night)*155
      r=r*(1-f)+f*(41+108*a)
      g=g*(1-f)+f*(49+151*a)
      bl=bl*(1-f)+f*(58+183*a)
    }
    if(this.coveredParking){
      sunlight*=.177;power+=.301
    }
    if(mat===M.light || mat===M.signLED || mat===M.backlit)power=1
    if(mat===M.stadiumLED){
      r=113+28*Math.cos(this.time*.63);g=16;bl=32;power=.684+.29*night
    }
    if(mat===M.mediaPanel){
      const x=(v[a*7+5]+v[b*7+5]+v[c*7+5])*.11/3,y=(v[a*7+6]+v[b*7+6]+v[c*7+6])*.11/3,t=this.time*.51
      const phase=Math.sin(1.7*x+.8*Math.sin(y*4+t)-t)+.7*Math.cos(y*2.7+.72*x+t)
      const n=smooth(-1.6,.1,phase),k=smooth(.04,.137,phase)
      r=(14+n*131)*(1-k)+245*k;g=(51-35*n)*(1-k)+k*(37+95*smooth(.13,1.56,phase))
      bl=(184-n*49)*(1-k)+32*k
      power=.81+.2*night
    }
    if(mat===M.beacon){
      const t=this.time%12
      power=t<.3 || (t>2 && t<2.3)?3.6:.16
    }
    if(mat===M.dashboard){sunlight=0;power=.82}
    if(mat===M.mirror){sunlight=0;power=.79;r=245;g=248;bl=251}
    if(mat===M.stripe)power=.08
    if(mat===M.lamp)power=1.6*night
    if(mat===M.bulbs)power=.26+1.93*night
    if(mat===M.terrace)power=.31*night
    if(mat===M.retail)power=.193
    if(mat===M.postal || mat===M.gente){sunlight*=.31;power=.483+.519*night}
    if(mat>=M.services && mat<=M.showcase){sunlight*=.58;power=.273+.571*night}
    if(mat===M.hyper)power=.15+.69*night
    if(mat===M.jet || mat===M.fountain)power=.31+.55*night
    if(mat===M.shops)power=.19*night
    if(mat===M.blinkerL || mat===M.blinkerR){
      if(tint[mat===M.blinkerL?0:1]>1.5 && (this.time*1.41)%1<=.52)power=2.26
    }
    if(mat===M.reverse){
      if(this.ownCar && backing(this.car))power=1.74
      else {r*=.58;g*=.59;bl*=.614}
    }
    if(mat===M.brake)power=.66+tint[3]*1.3
    if(mat===M.scooterHead){
      const lamp=this.rider
      const off=lamp && !lamp.on && Math.abs(m[12]-lamp.x)<.64 && Math.abs(m[14]-lamp.z)<.64
      power=off?.023:.28+night*1.68
      if(off){r*=.46;g*=.46;bl*=.46}
    }
    if(mat===M.head){
      if(this.ownCar && !this.car.lights){power=.04;r*=.54;g*=.54;bl*=.54}
      else power=.3+night*1.35
    }
    if(mat===M.green || mat===M.red || mat===M.amber){
      const color=mat===M.red?'red':mat===M.green?'green':'amber'
      const on=signalColor(this.time,v[a*7+5])===color
      if(on)power=1.57
      else {r*=.23;g*=.23;bl*=.23}
    }
    if(night>0 && this.car.lights && (mat===M.road || mat===M.street || mat===M.stripe) && m===id){
      const u=(v[a*7]+v[b*7]+v[c*7])/3-this.car.x
      const t=(v[a*7+2]+v[b*7+2]+v[c*7+2])/3-this.car.z
      const front=u*this.fwdX+t*this.fwdZ
      const side=Math.abs(u*this.fwdZ-t*this.fwdX)
      const strength=smooth(.2,4.7,front)*(1-smooth(7,48,front))
      power+=night*strength*(1-smooth(.6+front*.19,2+front*.44,side))*.91
    }
    if(night>0 && this.rider?.on && m===id && ny>.71){
      const l=this.rider
      const u=(v[a*7]+v[b*7]+v[c*7])/3-l.x,t=(v[a*7+2]+v[b*7+2]+v[c*7+2])/3-l.z
      const front=u*l.dx+t*l.dz,side=Math.abs(u*l.dz-t*l.dx)
      if(front>0 && front<23)power+=night*smooth(1,5,front)*(1-smooth(5,23,front))*(1-smooth(front*.115,.33+front*.37,side))*1.26*(l.power??1)
    }
    // El brillo propio del agua es el del cielo que refleja.
    const lit=1-.9*night
    if(mat===M.wetTile)shine=lit*(11+7*Math.sin(this.time*1.838+v[a*7]*4.73+v[a*7+2]))
    if(mat===M.lake){r=76;g=127;bl=134;power=.21*lit}
    if(this.hall?.id===1002 && mat===M.balustrade){
      power=.37+.097*Math.sin(this.time*.72+v[a*7]*2.61+v[a*7+2])
    }
    if(warm>0 && mat===M.lake){
      const t=.17*warm*(1-night)
      r+=(haze[0]*255-r)*t;g+=(haze[1]*190-g)*t;bl+=(haze[2]*190-bl)*t
    }
    if(mat===M.cliff){r=121;g=107;bl=98}
    if(mat===M.shade||mat===M.lampGlow){power=1;sunlight=0}
    const hemi=.94+.15*ny
    // La misma curva que en WebGL. El horizonte continúa la niebla de las
    // calles próximas y sólo se cierra al final de su propio alcance.
    const dist=this.faceDepth[0]
    let fog=mat===M.cliff?.48:1-Math.exp(-dist*(.00034+.00045*warm))
    if(mat!==M.cliff){
      if(this.distant)fog+=(1-fog)*smooth(this.far*.72,this.far,dist)
      else fog+=(.61-fog)*.21*smooth(this.far*.86,this.far*1.11,dist)
    }
    const fill=(1-fog)
    out[0]=r*Math.sqrt(ambient[0]*hemi+direct[0]*sunlight+power)*fill
    out[1]=g*Math.sqrt(ambient[1]*hemi+direct[1]*sunlight+power)*fill
    out[2]=bl*Math.sqrt(ambient[2]*hemi+direct[2]*sunlight+power)*fill
    out[3]=fog*haze[0]*255+shine
    out[4]=fog*haze[1]*255+shine
    out[5]=fog*haze[2]*255+shine
  }
  triangle(i,j,k,a,b,c,face){
    const {vertex:p,width:w,height:h}=this
    if(p[i+2]>p[j+2]){const n=i;i=j;j=n}
    if(p[j+2]>p[k+2]){const n=j;j=k;k=n}
    if(p[i+2]>p[j+2]){const n=i;i=j;j=n}
    const y0=p[i+2],y1=p[j+2],y2=p[k+2]
    const lo=Math.max(0,Math.ceil(y0-.5)),hi=Math.min(h,Math.ceil(y2-.5))
    if(hi<=lo)return
    const x0=p[i+1],x1=p[j+1],x2=p[k+1]
    const short=y1-y0,long=y2-y0
    const det=(x1-x0)*long-(x2-x0)*short
    if(Math.abs(det)<.028)return
    const nearDist=Math.min(p[i],p[j],p[k])
    if(nearDist>this.far*1.3 && nearDist<2000)return
    const iz=p[i+3],dist=3/(iz+p[j+3]+p[k+3])
    if(Math.abs(det)<.22 && dist>11)return
    const mat=this.mesh.c[a*28+15]
    if(mat===M.farWall || mat===M.farLand || mat===M.ortho){
      const v=this.mesh.v
      const x=(v[a*7]+v[b*7]+v[c*7])/3,z=(v[a*7+2]+v[b*7+2]+v[c*7+2])/3
      if((x-this.eye[0])**2+(z-this.eye[2])**2<this.inner ||
         (x-this.target[0])**2+(z-this.target[2])**2<this.innerAim)return
    }
    const maps=this.maps[mat],blend=mat===M.shade || mat===M.lampGlow || mat===M.balustrade || mat===M.autoGlass
    const slopeA=(x2-x0)/long,slopeB=(x1-x0)/(short||1),slopeC=(x2-x1)/(y2-y1||1)
    const q=1/det
    const zx=((p[j+3]-iz)*long-(p[k+3]-iz)*short)*q
    const zy=(p[k+3]-iz)/long-slopeA*zx
    this.triangles++
    const sea=mat===M.sea || mat===M.surf
    const co=this.color
    let ready=false,rgb=0,lr=0,lg=0,lb=0,tr=0,tg=0,tb=0
    let lamp=0,cols=0,rows=0,salt=0,street=null
    let u=0,v=0,uj=0,uk=0,vj=0,vk=0
    let tex=null,size=0,ux=0,uy=0,vx=0,vy=0
    const {buf,z}=this
    const opacity=mat===M.shade?.68*this.mesh.c[a*STRIDE+19]/255:mat===M.balustrade?.46:mat===M.autoGlass?.37:this.light.night*.54
    for(let y=lo;y<hi;y++){
      const dy=y+.5-y0
      const l=x0+dy*slopeA,r=y+.5<y1?x0+dy*slopeB:x1+(y+.5-y1)*slopeC
      const start=Math.max(0,Math.ceil(Math.min(l,r)-.5)),end=Math.min(w,Math.ceil(Math.max(l,r)-.5))
      if(end<=start) continue
      // El mar es opaco, incluso cuando lo oculta un objeto más cercano.
      // No volver a recorrer esas franjas al completar el cielo.
      if(mat===M.sea){
        if(!start)this.covered[y*2]=end
        if(end===w)this.covered[y*2+1]=w-start
      }
      let ix=y*w+start,last=y*w+end
      let d=iz+zy*dy+zx*(start+.5-x0)
      // Esperar al primer píxel visible para calcular la iluminación y
      // elegir el nivel de textura. Una cara puede estar tapada por completo.
      for(;ix<last && d<=z[ix];ix++)d+=zx
      if(ix===last)continue
      const dx=ix-y*w+.5-x0
      if(!ready && (maps || blend || mat===M.surf)){
        // Leer las UV al encontrar el primer píxel visible de la cara.
        // Los puntos de recorte no tienen una entrada en la malla.
        const attr=this.mesh.v,lim=attr.length/7*4
        const i0=i/4*7,i1=j/4*7,i2=k/4*7
        u=i<lim?attr[i0+5]*iz:p[i+4]
        v=i<lim?attr[i0+6]*iz:p[i+5]
        uj=j<lim?attr[i1+5]*p[j+3]:p[j+4]
        vj=j<lim?attr[i1+6]*p[j+3]:p[j+5]
        uk=k<lim?attr[i2+5]*p[k+3]:p[k+4]
        vk=k<lim?attr[i2+6]*p[k+3]:p[k+5]
        ux=((uj-u)*long-(uk-u)*short)*q
        uy=(uk-u)/long-slopeA*ux
        vx=((vj-v)*long-(vk-v)*short)*q
        vy=(vk-v)/long-slopeA*vx
      }
      if(sea){
        ready=true
        this.seaLine(y,ix-y*w,end,d,zx,zy,mat===M.surf,v+vy*dy+vx*dx,vx)
        continue
      }
      if(!ready){
        this.faceDepth[0]=dist
        this.shade(a,b,c,face)
        if(maps){
          const au=(u+uj+uk)*dist/3,av=(v+vj+vk)*dist/3
          const base=Math.sqrt(maps[0].length)
          const stretch=Math.max(Math.abs(ux-au*zx),Math.abs(vx-av*zx),Math.abs(uy-au*zy),Math.abs(vy-av*zy))*dist*base
          const level=Math.min(levels-1,Math.max(0,Math.floor(Math.log2(stretch)+.12)))
          tex=maps[level];size=base>>level
          lr=co[0]/255;lg=co[1]/255;lb=co[2]/255;tr=co[3];tg=co[4];tb=co[5]
          if(this.light.night && (mat>=M.levante && mat<=M.zapillo || mat===M.vega ||
            mat===M.farWall || mat>=M.exposed && mat<=M.lime)){
            cols=elevationModules(mat);rows=elevationFloors(mat)
            salt=this.mesh.s[a*STRIDE+12]+7*this.mesh.s[a*STRIDE+14]
            lamp=this.light.night*(1-smooth(.06,.22,stretch/base))
          }
        }else rgb=packed(co[0]+co[3],co[1]+co[4],co[2]+co[5])
        if(this.lightGrid && nearDist<46 && this.model===id &&
          this.lightGrid.gradient(this,i,j,k,a,mat,q,long,short,slopeA,size))street=this.lightGrid
        ready=true
      }
      if(street){
        street.span(this,ix,last,d,zx,street.base+street.dx*dx+street.dy*dy,
          tex,size,u+uy*dy+ux*dx,v+vy*dy+vx*dx,ux,vx)
        continue
      }
      if(!tex && !blend){
        for(;ix<last;ix++,d+=zx) if(d>z[ix]){
          z[ix]=d;buf[ix]=rgb
        }
        continue
      }
      let xx=u+uy*dy+ux*dx,yy=v+vy*dy+vx*dx
      if(tex){
        const mask=size-1
        for(;ix<last;ix++,d+=zx,xx+=ux,yy+=vx) {
          if(d<=z[ix])continue
          const f=size/d,tx=xx*f,ty=yy*f
          const col=tex[(Math.floor(tx)&mask)+(Math.floor(ty)&mask)*size]
          if((col>>>24)<108)continue
          // Solo los cristales oscuros del centro de cada hueco. Mantener
          // el mismo encendido a ambos lados de la diagonal del paño.
          let lit=0
          if(lamp && (col&255)<145){
            const x=tx*cols/size,y=ty*rows/size,u=Math.floor(x),v=Math.floor(y)
            if(Math.abs(x-u-.5)<.34 && Math.abs(y-v-.5)<.3 && this.noise[(u+37*v+salt)&1023]>39)
              lit=(145-(col&255))*1.56*lamp
          }
          buf[ix]=packed((col&255)*lr+tr+lit,((col>>8)&255)*lg+tg+.61*lit,((col>>16)&255)*lb+tb+.28*lit)
          z[ix]=d
        }
      } else {
        for(;ix<last;ix++,d+=zx,xx+=ux,yy+=vx){
          if(d<=z[ix])continue
          const f=2/d,dx=xx*f-1,dy=yy*f-1,t=mat===M.balustrade || mat===M.autoGlass?1:1-dx*dx-dy*dy
          if(t<=0)continue
          const alpha=opacity*t*t,left=1-alpha,col=buf[ix]
          buf[ix]=packed((col&255)*left+alpha*co[0],((col>>8)&255)*left+alpha*co[1],((col>>16)&255)*left+alpha*co[2])
        }
      }
    }
  }
}
