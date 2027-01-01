import { extents } from './occlusion.js'
import { M, Mesh, UP, tint, uploadCached } from './mesh.js'
import { area, len2, outOfView, unit3 } from './math.js'
import { EXTENT } from './geo.js'
import { SURFACE } from './terrain.js'

const SIZE=512, MID=SIZE/2, RADIUS=SIZE*Math.SQRT1_2
const walls=[0xc9bca6,0xcacdd0,0xf6e6c8,0xdaaa95,0xe7d0bc,0xcabd9c,0xacc3cc]
const roofs=walls.map(c=>tint(c,.93))
const shade=[.7,.7,.98,.98]
const ground=[0xabaa9f,0x8e8467,0x788963,0xe9ca96,0xc6beb1,0x297481,0x78885c,0xaa876d,0xafaba2,0x6a6865,0xa69b5a,0xab9d7d]
const key=(x,z)=>Math.floor(x/SIZE)+Math.floor(z/SIZE)*32768

// Quitar de un contorno cerrado las esquinas que sobran sin que ningún
// punto original quede a más de la tolerancia del contorno resultante.
// Empieza por la que menos lo desvía y nunca deja menos de cuatro.
export function outline(points,tolerance){
  const n=points.length
  if(n<=4 || !(tolerance>0))return points
  // Índices originales de las esquinas que se conservan.
  const kept=points.map((_,i)=>i)
  // Mayor distancia al segmento de los puntos originales que quedan
  // entre dos esquinas conservadas.
  const span=(from,to)=>{
    const a=points[from],c=points[to],dx=c[0]-a[0],dz=c[1]-a[1],l2=dx*dx+dz*dz
    let worst=0
    for(let i=(from+1)%n;i!==to;i=(i+1)%n){
      const p=points[i],x=p[0]-a[0],z=p[1]-a[1]
      const t=l2>1e-12?Math.max(0,Math.min(1,(x*dx+z*dz)/l2)):0
      worst=Math.max(worst,len2(x-t*dx,z-t*dz))
    }
    return worst
  }
  for(;;){
    if(kept.length<=4)break
    let best=-1,least=tolerance
    for(let i=0;i<kept.length;i++){
      const d=span(kept[(i+kept.length-1)%kept.length],kept[(i+1)%kept.length])
      if(d<least){least=d;best=i}
    }
    if(best<0)break
    kept.splice(best,1)
  }
  return kept.length===n?points:kept.map(i=>points[i])
}

// A simplified second set of meshes keeps the coastline, port, roofline and
// hills visible beyond the streets streamed around the player.
export class Horizon {
  constructor(city,renderer) {
    this.city=city
    this.renderer=renderer
    this.sectors=[]
    this.mesh=new Mesh(2048)
    this.simple=!!renderer.ctx
    const bins=new Map()
    for(const b of city.buildings) {
      const k=key(b.cx,b.cz)
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(b)
    }
    const [west,north,east,south]=EXTENT
    for(let i=Math.floor(west/SIZE)-1;i<=Math.floor(east/SIZE)+1;i++)
      for(let j=Math.floor(north/SIZE)-1;j<=Math.floor(south/SIZE);j++){
        const x=i*SIZE,z=j*SIZE
        const buildings=bins.get(key(x,z))||[]
        if(!buildings.length && z>2450)continue
        this.sectors.push({x,z,buildings,ready:false,mesh:null})
      }
  }
  // El motor se comparte al cambiar de plano. Solo el plano activo
  // puede sustituir la textura o descartar los sectores del fondo.
  async setMosaic(images,pause,current){
    if(this.images===images){this.loading=null;return false}
    if(this.loading?.images===images)return false
    const job=this.loading={images}
    try{
      for(const _ of this.composeMosaic(images)){
        await pause()
        if(this.loading!==job || !current())return false
      }
      return true
    }finally{
      if(this.loading===job)this.loading=null
    }
  }
  *composeMosaic(images){
    // Usar las mismas teselas que el callejero. WebGL las recibe por
    // separado. El renderizador por software necesita los píxeles unidos.
    let canvas=null
    // Las fotos se sueltan fuera del mapa. Sin decodificar no se toca la
    // textura instalada. Quien llama las recupera y vuelve a intentarlo.
    if(images && images.length<4)throw new Error('La ortofoto no está decodificada.')
    try{
      let image=images
      if(images && this.simple){
        canvas=document.createElement('canvas')
        canvas.width=canvas.height=2048
        const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
        const w=canvas.width/2,h=canvas.height/2
        for(let i=0;i<4;i++){
          g.drawImage(images[i],i%2*w,(i>>1)*h,w,h)
          if(i%2)yield
        }
        // Liberar el lienzo antes de crear los niveles.
        const {data}=g.getImageData(0,0,canvas.width,canvas.height)
        canvas.width=canvas.height=1
        canvas=null
        image={bytes:data}
        yield
      }
      this.renderer.setOrtho(image)
    }catch(error){
      // Si falló la sustitución en WebGL, seguir mostrando el terreno.
      if(!this.simple && this.images){this.images=null;this.clear()}
      throw error
    }finally{
      if(canvas)canvas.width=canvas.height=1
    }
    this.images=images
    this.clear()
  }
  clear(){
    this.job=null
    for(const s of this.sectors){
      if(s.mesh)this.renderer.free(s.mesh)
      s.mesh=s.box=null
      s.ready=s.released=false
    }
  }
  *build(s){
    const m=this.mesh,land=this.city.land
    m.clear()
    const [west,north,east,south]=EXTENT
    // Los cuatro vértices se comparten con las celdas vecinas. Mantener
    // las cotas en doble precisión hasta escribir la malla, como antes.
    const step=this.simple?64:32,width=SIZE/step+1
    const heights=this.heights??=new Float64Array(width*width)
    // Se termina o se abandona un sector antes de preparar el siguiente.
    // Mesh copia los puntos y las normales al añadir cada cara.
    const left=[0,0,0],right=[0,0,0],to=[0,0,0],from=[0,0,0]
    const normal=[0,0,0],uv=[0,0,1,1]
    const position=(p,x,y,z)=>{p[0]=x;p[1]=y;p[2]=z}
    for(let i=0;i<width;i++){
      if(i && i%4===0)yield
      for(let j=0;j<width;j++)heights[i*width+j]=land.height(s.x+i*step,s.z+j*step)-.71
    }
    for(let x=s.x;x<s.x+SIZE;x+=step)for(let z=s.z;z<s.z+SIZE;z+=step){
      const k=((x-s.x)*width+z-s.z)/step
      const a=heights[k],b=heights[k+width],c=heights[k+width+1],d=heights[k+1]
      if (Math.max(a,b,c,d)<-.8)continue
      const t=land.type(x+step*.5,z+step*.5)
      const hill=t===SURFACE.town && (x<-1090 || z<-2390 || x>3350 || Math.abs(a-c)>4)
      unit3(a-b+d-c,2*step,a-d+b-c,normal)
      const mapped=this.images && x>=west && x+step<=east && z>=north && z+step<=south
      if(mapped){
        uv[0]=(x-west)/(east-west);uv[1]=(z-north)/(south-north)
        uv[2]=(x+step-west)/(east-west);uv[3]=(z+step-north)/(south-north)
      }
      // La foto ya trae la luz del sol: sin rebajarla, los cerros salen blancos.
      const color=mapped?0xc4a07c:hill?0xa8815e:ground[t]??ground[0]
      position(left,x,d,z+step);position(right,x+step,c,z+step)
      position(to,x+step,b,z);position(from,x,a,z)
      m.quad(left,right,to,from,color,mapped?M.ortho:M.farLand,mapped?uv:undefined,normal)
    }
    uv[0]=uv[1]=normal[1]=0
    let count=0
    for(const b of s.buildings) {
      if(b.height<3.6 || (this.simple && (b.height<7 || b.seed%3===0)))continue
      if(count++%24===0)yield
      // A esta distancia, medio metro de planta no se aprecia.
      const p=outline(b.points,.5),base=b.datum?land.base(...b.datum):land.base(b.cx,b.cz),top=base+b.height-.3
      const tintIndex=Math.abs(b.seed)%walls.length,c=walls[tintIndex]
      const roof=b.roofPaint??roofs[tintIndex]
      const a=area(p)>0?1:-1
      const last=p.at(-1)
      let x=b.cx+(last[0]-b.cx)*.976,z=b.cz+(last[1]-b.cz)*.976,center
      // La azotea no usa coordenadas de textura. Cada esquina se escribe
      // una vez y la comparten los dos triángulos que la tocan.
      let corner=-1,start=-1,edges=0
      uv[3]=b.height/13
      for(let k=0;k<p.length;k++){
        const v=p[k]
        const u=b.cx+(v[0]-b.cx)*.976,w=b.cz+(v[1]-b.cz)*.976
        const dx=u-x,dz=w-z,width=len2(dx,dz)
        if(width>.26){
          position(left,x,base-3,z);position(right,u,base-3,w)
          position(to,u,top,w);position(from,x,top,z)
          normal[0]=dz/width*a;normal[2]=-dx/width*a
          uv[2]=width/14
          m.quad(left,right,to,from,c,M.farWall,uv,normal,shade)
          center??=m.vertex([b.cx,top,b.cz],UP,roof,M.farLand,0,1)
          // Tras un lado que no se dibuja, la esquina anterior ya no sirve.
          const edge=corner<0?m.vertex(from,UP,roof,M.farLand,1,1):corner
          if(!edges++ && !k)start=edge
          // El último lado vuelve a la primera esquina, si se dibujó.
          corner=k===p.length-1 && start>=0?start:m.vertex(to,UP,roof,M.farLand,.5,0)
          m.index(center,edge,corner)
        }else corner=-1
        x=u;z=w
      }
    }
    if(m.count){s.box=extents(m);s.mesh=uploadCached(this.renderer,m)}
    s.ready=true
  }
  append(items,eye,nx,nz,cosine,far,budget){
    const queue=[]
    let rebuilding
    const range=this.simple?2250:this.renderer.quality===0?2600:5910
    for(const s of this.sectors){
      const x=s.x+MID-eye[0],z=s.z+MID-eye[2]
      const d=len2(x,z)
      // Conservar un sector de margen para no rehacer las colinas cada
      // vez que se cruza el límite. Al girar permanece todo lo cercano.
      if(d>range+RADIUS+SIZE && s.mesh){
        this.renderer.free(s.mesh)
        s.box=s.mesh=null
        s.ready=false
        s.released=true
      }
      if(d>range+RADIUS || d<far*.71-RADIUS || outOfView(x*nx+z*nz,d,cosine,RADIUS+20))continue
      if(!s.ready){
        queue.push({s,d:s===this.job?.s?-1:d})
        if(s.released){
          rebuilding??=[]
          rebuilding.push({s,at:items.length})
        }
      }else if(s.mesh)items.push({mesh:s.mesh,box:s.box,far:range,horizon:true})
    }
    if(!queue.length){this.job=null;return 0}
    queue.sort((a,b)=>a.d-b.d)
    // Solo hay una malla de trabajo. Terminarla primero si sigue a la
    // vista y descartarla al girar o cambiar de mosaico.
    if(this.job && this.job.s!==queue[0].s)this.job=null
    const begin=performance.now()
    let i=0
    building: for(;i<queue.length;i++){
      if(i && performance.now()-begin>=budget)break
      const {s}=queue[i]
      this.job??={s,work:this.build(s)}
      while(!this.job.work.next().done){
        if(performance.now()-begin>=budget)break building
      }
      this.job=null
      if(s.mesh && !s.released)items.push({mesh:s.mesh,box:s.box,far:range,horizon:true})
    }
    // Mantener el orden de los sectores ya visitados, incluso si se
    // reconstruyen primero los más cercanos. No dibujar trabajos a medias.
    if(rebuilding)for(let k=rebuilding.length-1;k>=0;k--){
      const {s,at}=rebuilding[k]
      if(!s.ready)continue
      s.released=false
      if(s.mesh)items.splice(at,0,{mesh:s.mesh,box:s.box,far:range,horizon:true})
    }
    return queue.length-i
  }
}
