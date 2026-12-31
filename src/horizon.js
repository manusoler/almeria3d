import { extents } from './occlusion.js'
import { M, Mesh, UP, tint, uploadCached } from './mesh.js'
import { area, len2, outOfView, unit } from './math.js'
import { EXTENT } from './geo.js'
import { SURFACE } from './terrain.js'

const SIZE=512, MID=SIZE/2, RADIUS=SIZE*Math.SQRT1_2
const walls=[0xc9bca6,0xcacdd0,0xf6e6c8,0xdaaa95,0xe7d0bc,0xcabd9c,0xacc3cc]
const ground=[0xabaa9f,0x8e8467,0x788963,0xe9ca96,0xc6beb1,0x297481,0x78885c,0xaa876d,0xafaba2,0x6a6865,0xa69b5a,0xab9d7d]
const key=(x,z)=>Math.floor(x/SIZE)+Math.floor(z/SIZE)*32768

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
    // Usar las mismas teselas que el callejero. Solo el suelo lejano
    // lleva esta textura. Se instala al final, junto con sus niveles.
    let canvas=null
    try{
      let image=null
      if(images){
        canvas=document.createElement('canvas')
        canvas.width=this.simple?2048:3072;canvas.height=2048
        const g=canvas.getContext('2d',{alpha:false,willReadFrequently:this.simple})
        const w=canvas.width/2,h=canvas.height/2
        for(let i=0;i<4;i++){
          g.drawImage(images[i],i%2*w,(i>>1)*h,w,h)
          if(this.simple && i%2)yield
        }
        if(this.simple){
          // Liberar el lienzo antes de crear los niveles.
          const {data}=g.getImageData(0,0,canvas.width,canvas.height)
          canvas.width=canvas.height=1
          canvas=null
          image={bytes:data}
          yield
        }else image=canvas
      }
      this.renderer.setOrtho(image)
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
      s.mesh=null
      s.ready=false
    }
  }
  *build(s){
    const m=this.mesh,land=this.city.land
    m.clear()
    const [west,north,east,south]=EXTENT
    // Los cuatro vértices se comparten con las celdas vecinas. Mantener
    // las cotas en doble precisión hasta escribir la malla, como antes.
    const step=this.simple?64:32,width=SIZE/step+1
    const heights=new Float64Array(width*width)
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
      const n=unit([a-b+d-c,2*step,a-d+b-c])
      const mapped=this.images && x>=west && x+step<=east && z>=north && z+step<=south
      const uv=mapped?[(x-west)/(east-west),(z-north)/(south-north),(x+step-west)/(east-west),(z+step-north)/(south-north)]:undefined
      // La foto ya trae la luz del sol: sin rebajarla, los cerros salen blancos.
      const color=mapped?0xc4a07c:hill?0xa8815e:ground[t]??ground[0]
      m.quad([x,d,z+step],[x+step,c,z+step],[x+step,b,z],[x,a,z],color,mapped?M.ortho:M.farLand,uv,n)
    }
    let count=0
    for(const b of s.buildings) {
      if(b.height<3.6 || (this.simple && (b.height<7 || b.seed%3===0)))continue
      if(count++%24===0)yield
      const p=b.points,base=b.datum?land.base(...b.datum):land.base(b.cx,b.cz),top=base+b.height-.3
      const tintIndex=Math.abs(b.seed)%walls.length,c=walls[tintIndex]
      const roof=b.roofPaint??tint(c,.93)
      const a=area(p)>0?1:-1
      const inset=v=>[b.cx+(v[0]-b.cx)*.976,b.cz+(v[1]-b.cz)*.976]
      let prev=inset(p.at(-1)),center
      for(const v of p){
        const next=inset(v)
        const dx=next[0]-prev[0],dz=next[1]-prev[1],width=len2(dx,dz)
        const from=[prev[0],top,prev[1]],to=[next[0],top,next[1]]
        if(width>.26){
          m.quad([from[0],base-3,from[2]],[to[0],base-3,to[2]],to,from,c,M.farWall,[0,0,width/14,b.height/13],
            [dz/width*a,0,-dx/width*a],[.7,.7,.98,.98])
          // Cada triángulo de la azotea tiene el mismo vértice central.
          // Los extremos mantienen sus UV y el orden de dibujo original.
          center??=m.vertex([b.cx,top,b.cz],UP,roof,M.farLand,0,1)
          const edge=m.vertex(from,UP,roof,M.farLand,1,1)
          m.vertex(to,UP,roof,M.farLand,.5,0)
          m.index(center,edge,edge+1)
        }
        prev=next
      }
    }
    if(m.count){s.box=extents(m);s.mesh=uploadCached(this.renderer,m)}
    s.ready=true
  }
  append(items,eye,nx,nz,cosine,far,budget){
    const queue=[]
    const range=this.simple?2250:this.renderer.quality===0?2600:5910
    for(const s of this.sectors){
      const x=s.x+MID-eye[0],z=s.z+MID-eye[2]
      const d=len2(x,z)
      if(d>range+RADIUS || d<far*.71-RADIUS || outOfView(x*nx+z*nz,d,cosine,RADIUS+20))continue
      if(!s.ready)queue.push({s,d:s===this.job?.s?-1:d})
      else if(s.mesh)items.push({mesh:s.mesh,box:s.box,far:range,horizon:true})
    }
    if(!queue.length){this.job=null;return 0}
    queue.sort((a,b)=>a.d-b.d)
    // Solo hay una malla de trabajo. Terminarla primero si sigue a la
    // vista y descartarla al girar o cambiar de mosaico.
    if(this.job && this.job.s!==queue[0].s)this.job=null
    const begin=performance.now()
    for(let i=0;i<queue.length;i++){
      if(i && performance.now()-begin>=budget)return queue.length-i
      const {s}=queue[i]
      this.job??={s,work:this.build(s)}
      while(!this.job.work.next().done){
        if(performance.now()-begin>=budget)return queue.length-i
      }
      this.job=null
      if(s.mesh)items.push({mesh:s.mesh,box:s.box,far:range,horizon:true})
    }
    return 0
  }
}
