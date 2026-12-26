import { extents } from './occlusion.js'
import { M, Mesh, UP, tint } from './mesh.js'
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
  setMosaic(images){
    // Reuse the same IGN tiles as the street map. Only distant terrain
    // receives this material. Streets and buildings remain real meshes.
    if(this.images===images)return
    let image=null
    if(images){
      image=document.createElement('canvas')
      image.width=this.simple?2048:3072;image.height=2048
      const g=image.getContext('2d',{alpha:false})
      const w=image.width/2,h=image.height/2
      for(let i=0;i<4;i++)g.drawImage(images[i],i%2*w,(i>>1)*h,w,h)
    }
    this.renderer.setOrtho(image)
    this.images=images
    this.clear()
  }
  clear(){
    for(const s of this.sectors){
      if(s.mesh)this.renderer.free(s.mesh)
      s.mesh=null
      s.ready=false
    }
  }
  build(s){
    const m=this.mesh,land=this.city.land
    m.clear()
    const [west,north,east,south]=EXTENT
    const step=this.simple?64:32
    for(let x=s.x;x<s.x+SIZE;x+=step)for(let z=s.z;z<s.z+SIZE;z+=step){
      const h=(dx,dz)=>land.height(x+dx,z+dz)-.71
      const a=h(0,0),b=h(step,0),c=h(step,step),d=h(0,step)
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
    for(const b of s.buildings) {
      if(b.height<3.6 || (this.simple && (b.height<7 || b.seed%3===0)))continue
      const p=b.points,base=b.datum?land.base(...b.datum):land.base(b.cx,b.cz),top=base+b.height-.3
      const tintIndex=Math.abs(b.seed)%walls.length,c=walls[tintIndex]
      const a=area(p)>0?1:-1
      const inset=v=>[b.cx+(v[0]-b.cx)*.976,b.cz+(v[1]-b.cz)*.976]
      let prev=inset(p.at(-1))
      for(const v of p){
        const next=inset(v)
        const dx=next[0]-prev[0],dz=next[1]-prev[1],width=len2(dx,dz)
        const from=[prev[0],top,prev[1]],to=[next[0],top,next[1]]
        if(width>.26){
          m.quad([from[0],base-3,from[2]],[to[0],base-3,to[2]],to,from,c,M.farWall,[0,0,width/14,b.height/13],
            [dz/width*a,0,-dx/width*a],[.7,.7,.98,.98])
          m.tri([b.cx,top,b.cz],from,to,b.roofPaint??tint(c,.93),M.farLand,UP)
        }
        prev=next
      }
    }
    if(m.count){s.box=extents(m);s.mesh=this.renderer.upload(m)}
    s.ready=true
  }
  append(items,eye,nx,nz,cosine,far,budget){
    const queue=[]
    const range=this.simple?2250:this.renderer.quality===0?2600:5910
    for(const s of this.sectors){
      const x=s.x+MID-eye[0],z=s.z+MID-eye[2]
      const d=len2(x,z)
      if(d>range+RADIUS || d<far*.71-RADIUS || outOfView(x*nx+z*nz,d,cosine,RADIUS+20))continue
      if(!s.ready)queue.push({s,d})
      else if(s.mesh)items.push({mesh:s.mesh,box:s.box,far:range,horizon:true})
    }
    if(!queue.length)return 0
    queue.sort((a,b)=>a.d-b.d)
    const begin=performance.now()
    for(let i=0;i<queue.length;i++){
      if(i && performance.now()-begin>budget)return queue.length-i
      const {s}=queue[i]
      this.build(s)
      if(s.mesh)items.push({mesh:s.mesh,box:s.box,far:range,horizon:true})
    }
    return 0
  }
}
