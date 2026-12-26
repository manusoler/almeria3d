// Depth-buffered renderer for browsers that cannot create a WebGL 2 context.
// It consumes the same packed meshes, transforms, atlases and camera as the GPU path.
import { cross, diff, dot, identity, smooth, unit } from './math.js'
import { M, STRIDE } from './mesh.js'
import { backing, backupView, guideColor } from './reverse.js'
import { mirrorViews } from './mirrors.js'
import { lighting } from './render.js'
import { signalColor } from './network.js'
import { breeze } from './brisa.js'

const near=.115, levels=7, groupSize=64*3
const profiles=[
  {pixels:128000,near:70,far:186},
  {pixels:236000,near:90,far:249},
  {pixels:374000,near:117,far:306},
  {pixels:651000,near:135,far:395}
]
const white=[1,1,1,0],id=identity()
const packed=(r,g,b)=>0xff000000|(Math.min(255,b)<<16)|(Math.min(255,g)<<8)|Math.min(255,r)
function pixels(img) {
  if(img.bytes)return img.bytes
  const c=document.createElement('canvas')
  c.width=img.width;c.height=img.height
  const ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(img,0,0)
  return ctx.getImageData(0,0,c.width,c.height).data
}
function mips(array,size) {
  const list=[new Uint32Array(array.buffer,array.byteOffset,array.byteLength/4)]
  const pair=(a,b)=>((a&b)+(((a^b)&0xfefefefe)>>>1))>>>0
  for(let l=1;l<levels;l++) {
    const n=size>>l,p=list.at(-1),out=new Uint32Array(n*n)
    for (let y=0;y<n;y++) for(let x=0;x<n;x++){
      const i=4*y*n+x*2
      out[y*n+x]=pair(pair(p[i],p[i+1]),pair(p[i+n*2],p[i+n*2+1]))
    }
    list.push(out)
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

// Coarse culling on small consecutive batches of triangles avoids processing
// whole blocks of windows, railings and scenery behind the camera.
function batchBounds(v,idx,colors) {
  const out=[]
  for(let i=0;i<idx.length;i+=groupSize){
    let x0=1e7,x1=-1e7,y0=1e7,y1=-1e7,z0=1e7,z1=-1e7
    const end=Math.min(idx.length,i+groupSize)
    let extra=0
    for(let j=i;j<end;j++){
      const k=idx[j]*7,x=v[k],y=v[k+1],z=v[k+2]
      const mat=colors[k*4+15]
      const floor=mat===M.fountain?y-Math.max(0,v[k+6])*.81:y
      if(mat===M.pennant || mat===M.linen)extra=Math.max(extra,.17*v[k+(mat===M.pennant?5:6)])
      x0=Math.min(x0,x);y0=Math.min(y0,floor);z0=Math.min(z0,z)
      x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)
    }
    out.push((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,Math.hypot(x1-x0,y1-y0,z1-z0)*.5+extra)
  }
  return Float32Array.from(out)
}
export class SoftwareRenderer {
  constructor(canvas,surfaces,q=1){
    this.ctx=canvas.getContext('2d',{alpha:false})
    this.setQuality(q)
    this.sky=surfaces.sky
    const sky=pixels(surfaces.sky)
    this.clouds=new Uint32Array(sky.buffer,sky.byteOffset,sky.byteLength/4)
    this.maps=[]
    for(let i=0;i<Math.min(14,surfaces.layers.length);i++)this.maps[i<9?i+1:i===13?M.purchena:i+30]=mips(surfaces.layers[i],surfaces.size)
    for(let i=15;i<surfaces.layers.length;i++){
      const kind=i===36?M.gente:i===35?M.postal:i===34?M.portraitC:i===33?M.jersey:i>=30?i+81:i>=27?i+74:
        i>=24?i+72:i===23?M.retail:i>19?i+45:i>18?i+38:i+36
      this.maps[kind]=mips(surfaces.layers[i],surfaces.size)
    }
    this.maps[M.wetTile]=this.maps[M.tile]
    this.maps[M.efigie]=this.maps[M.gente]
    this.maps[M.print]=this.maps[M.portraitC]
    this.maps[M.showcase]=this.maps[M.retail]
    this.maps[M.scarf]=this.maps[M.leather]=this.maps[M.denim]=this.maps[M.jersey]
    this.maps[M.rejilla]=greyMap(64,(x,y)=>Math.hypot(x-31.5,y-31.5)<20?69:238)
    this.maps[M.siding]=greyMap(128,(_,v)=>{
      const s=v/128
      return 251+13*Math.cos(s*6.283)-(Math.abs(s-.19)<.053?101:0)
    })
    this.maps[M.shutter]=greyMap(128,(_,v)=>{
      const s=v*13/128%1
      return 177+14*Math.cos(s*6.283)-(Math.min(s,1-s)<.071?71:0)
    })
    const bulbs=new Uint8ClampedArray(64*64*4)
    for(let i=0;i<4096;i++){
      const radius=Math.hypot((i%64-31.5)/64,((i>>6)-31.5)/64)
      const glow=255-181*smooth(.157,.486,radius)
      bulbs.set([glow,glow,glow,255],i*4)
    }
    this.maps[M.bulbs]=mips(bulbs,64)
    if(surfaces.layers[16]){
      const brick=surfaces.layers[16]
      this.maps[M.buffBrick]=greyMap(surfaces.size,(x,y)=>{
        const i=(x+y*surfaces.size)*4
        return brick[i]*.61+brick[i+1]*.71+brick[i+2]*.13
      })
    }
    this.maps[M.street]=this.maps[M.road]
    this.maps[M.paving]=greyMap(256,(x,y)=>{
      if(!(x%32) || !(y%32))return 132
      const t=((x>>5)*93+(y>>5)*59)%18
      return 229+t+(x*37+y*53+x*y)%17-(!(x%8)||!(y%8)?31:0)
    })
    const walk=new Uint8ClampedArray(256*256*4)
    for(let i=0;i<65536;i++){
      const x=i%256,y=i>>8
      const tile=(x+17*Math.cos(((y>>5)+.5)*Math.PI*.5))/32
      const red=tile-Math.floor(tile)<.479
      const s=(y%32===0||!(x%32)?.71:1)*(.924+((x*313+y*727+x*y*113)%32)/266)
      walk.set([s*(red?202:241),s*(red?127:228),s*(red?112:205),255],i*4)
    }
    this.maps[M.maritime]=mips(walk,256)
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
    this.maps[M.photovoltaic]=greyMap(256,(x,y)=>x<5||y<3||(x*6%256)<22||(y*10%256)<22?255:171)
    this.maps[M.rail]=greyMap(256,(x)=>{
      const u=x*7/256%1
      return u>.193?-1:147+107*Math.sin(16.16*u)
    })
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
    this.maps[M.diamond]=greyMap(256,(x,y)=>{
      const q=((x+y)&255)/256,t=((y-x)&255)/256
      return Math.min(q,1-q,t,1-t)<.009?157:238+24*(Math.abs(q-.5)-Math.abs(t-.5))
    })
    this.maps[M.farWall]=this.maps[M.levante]
    this.maps[M.decal]=mips(pixels(surfaces.decal),1024)
    this.maps[M.signLED]=this.maps[M.backlit]=this.maps[M.decal]
    this.vertex=new Float64Array(0)
    this.serial=0
    this.poly=new Int32Array(4)
    this.color=new Float32Array(6)
    this.mat=new Float64Array(12)
    this.flags=new Uint8Array(0)
    this.used=new Int32Array(0)
  }
  setOrtho(image){
    this.maps[M.ortho]=image?mips(pixels(image),2048):null
  }
  setQuality(q){this.quality=q;this.profile=profiles[q]}
  setNavigation(image) {
    const bytes=image.bytes||image.getContext('2d').getImageData(0,0,256,256).data
    this.navMap=this.maps[M.dashboard]=mips(bytes,256)
  }
  resize(w,h){
    if(w===this.width && h===this.height)return
    this.width=w;this.height=h
    this.rgba=this.ctx.createImageData(w,h)
    this.buf=new Uint32Array(this.rgba.data.buffer)
    this.z=new Float32Array(w*h)
  }
  upload(mesh){
    const gpu={}
    this.update(gpu,mesh)
    return gpu
  }
  update(gpu,mesh){
    const {vertices,indices}=mesh.data()
    gpu.idx=mesh.n<=65536?new Uint16Array(indices):indices.slice()
    gpu.bytes=vertices.byteLength+gpu.idx.byteLength;gpu.count=indices.length
    const copy=vertices.slice().buffer
    gpu.v=new Float32Array(copy)
    gpu.s=new Int8Array(copy)
    gpu.c=new Uint8Array(copy)
    gpu.bounds=batchBounds(gpu.v,gpu.idx,gpu.c)
    const n=vertices.length/STRIDE+2
    if(n>this.flags.length){
      this.flags=new Uint8Array(n+1024)
      this.used=new Int32Array(n+1024)
      this.vertex=new Float64Array((n+1024)*8)
    }
  }
  free(){}
  updateVertices(gpu,mesh){
    gpu.c.set(mesh.data().vertices)
    gpu.bounds=batchBounds(gpu.v,gpu.idx,gpu.c)
  }
  render(items,camera,car,time,hour){
    const reverse=camera.inside && !camera.passenger && backing(car)
    if(camera.inside && !camera.passenger && items.some(item=>item.ownCar && !item.hidden && !item.blend) &&
      (!this.mirror || reverse!==this.mirror.reverse || Math.abs(this.mirror.time-time)>(reverse?.074:.115) || Math.abs(this.mirror.hour-hour)>.1 ||
        Math.abs(car.x-this.mirror.x)+Math.abs(car.z-this.mirror.z)>5)){
      this.renderMirror(items,car,time,hour,camera)
    }
    this.maps[M.dashboard]=reverse && this.backupMap?this.backupMap:this.navMap
    this.drawFrame(items,camera,car,time,hour)
    this.ctx.putImageData(this.rgba,0,0)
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
      this.backupMap=mips(lens.sample,size)
    }
    this.buf=buf;this.z=z;this.width=width;this.height=height
    this.maps[M.mirror]=mips(view.sample,side)
  }
  drawFrame(items,camera,car,time,hour,mirror=false){
    const {eye,target,fov}=camera,w=this.width,h=this.height
    this.eye=eye
    this.cam=unit(diff(target,eye))
    this.right=unit(cross(this.cam,[0,1,0]))
    this.up=cross(this.right,this.cam)
    this.light=lighting(hour,camera.room)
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
    this.fx=Math.hypot(1,this.sx);this.fy=Math.hypot(1,this.sy)
    this.triangles=0
    this.z.fill(0)
    for(const obj of items)if(!obj.blend && (!obj.hidden || mirror) && obj.mesh?.count)this.draw(obj)
    for(const obj of items)if(obj.blend && !obj.hidden && obj.mesh?.count)this.draw(obj)
    this.drawSky()
  }
  drawSky(){
    const {buf,z,cam,up,right,focal,hx,hy,width:w,height:h,clouds}=this
    const {night,warm,haze,sun}=this.light
    const sw=this.sky.width,sh=this.sky.height
    const k=1/focal
    for(let y=0;y<h;y++) {
      const t=(hy-y)*k,ay=cam[1]+t*up[1],ax=cam[0]+t*up[0],az=cam[2]+t*up[2]
      for(let x=0,i=y*w;x<w;x++,i++){
        if(z[i])continue
        const u=(x-hx)*k, dx=ax+right[0]*u,dz=az+right[2]*u
        const len=1/Math.sqrt(1+t*t+u*u)
        const v=Math.max(0,ay*len)
        const y0=Math.max(0,(.992-Math.asin(v)*.73)*sh)|0
        const x0=((Math.atan2(dz,dx)*.15915494+.5)*sw)|0
        const c=clouds[y0*sw+x0]
        const glow=Math.max(0,(dx*sun[0]+ay*sun[1]+dz*sun[2])*len)
        const sunspot=glow>.9999?1:glow**16*.36
        const f=(.72+warm*.24)*(1-smooth(0,.27,v))
        const b=(1-f)*(1-night)*(.99-warm*.31)
        const add=(1-night)*(sunspot*252+warm*29)
        buf[i]=packed((c&255)*b+f*haze[0]*255+night*8+add,((c>>8)&255)*b+f*haze[1]*255+night*13+add*.78,((c>>16)&255)*b+f*haze[2]*255+night*34+add*.53)
      }
    }
  }
  draw(obj){
    const {mesh}=obj,{v,idx,bounds}=mesh
    const m=obj.model||id, {eye,cam,up,right,used,flags,mat:t,vertex:p}=this
    this.tint=obj.tint||white;this.mesh=mesh;this.ownCar=obj.ownCar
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
    const serial=++this.serial
    for(let ix=0,bin=0;ix<idx.length;ix+=groupSize,bin+=4){
      const bx=bounds[bin],by=bounds[bin+1],bz=bounds[bin+2],rad=bounds[bin+3]
      const depth=bx*t[8]+by*t[9]+bz*t[10]+t[11]
      if(depth+rad<near || (m===id && depth-rad>this.far*1.3 && depth+rad<2000) ||
        Math.abs(bx*t[0]+by*t[1]+bz*t[2]+t[3])>depth*this.sx+rad*this.fx ||
        Math.abs(bx*t[4]+by*t[5]+bz*t[6]+t[7])>depth*this.sy+rad*this.fy)continue
      // Static batches already hidden by a closer wall do not need any
      // vertex transforms. Bound the perspective projection by a box around
      // the sphere, rounded outwards. Include glass in the test only as an
      // object being tested. It never writes opaque depth.
      if(m===id && depth>rad+near && rad*this.focal<15*(depth-rad)){
        const x=bx*t[0]+by*t[1]+bz*t[2]+t[3]
        const y=-(bx*t[4]+by*t[5]+bz*t[6]+t[7])
        const closest=this.focal/(depth-rad),farthest=this.focal/(depth+rad)
        const left=Math.max(0,Math.ceil(this.hx+(x-rad)*(x<rad?closest:farthest)-.501))
        const right=Math.min(this.width,Math.ceil(this.hx+(x+rad)*(x< -rad?farthest:closest)-.499))
        if(left>=right)continue
        const top=Math.max(0,Math.ceil(this.hy+(y-rad)*(y<rad?closest:farthest)-.501))
        const bottom=Math.min(this.height,Math.ceil(this.hy+(y+rad)*(y< -rad?farthest:closest)-.499))
        if(top>=bottom)continue
        const iz=1.00001/(depth-rad)
        let covered=true
        scan:for(let row=top;row<bottom;row++){
          const end=row*this.width+right
          for(let index=row*this.width+left;index<end;index++)if(this.z[index]<=iz){
            covered=false;break scan
          }
        }
        if(covered)continue
      }
      const end=Math.min(idx.length,ix+groupSize)
      for(let j=ix;j<end;j+=3){
        const a=idx[j],b=idx[j+1],c=idx[j+2]
        for(let l=j;l<j+3;l++){
          const index=idx[l]
          if(used[index]===serial)continue
          used[index]=serial
          const k=index*7,i=index*8,mat=mesh.c[index*28+15]
          let x=v[k],y=v[k+1],z=v[k+2]
          if(mat===M.fountain){
            const wave=.5+.5*Math.sin(this.time*2.08-v[k+5]*.46)
            y-=v[k+6]*.81*(1-wave*wave)
          }else if(mat===M.pennant || mat===M.linen){
            const j=index*28,nx=mesh.s[j+12],ny=mesh.s[j+13],nz=mesh.s[j+14]
            const worldX=x*m[0]+y*m[4]+z*m[8]+m[12],worldY=x*m[1]+y*m[5]+z*m[9]+m[13]
            const worldZ=x*m[2]+y*m[6]+z*m[10]+m[14]
            const wave=breeze(worldX,worldY,worldZ,this.time,v[k+(mat===M.pennant?5:6)])
            const d=wave/Math.hypot(nx,ny,nz)
            x+=nx*d;y+=ny*d+.157*wave;z+=nz*d
          }
          const d=x*t[8]+y*t[9]+z*t[10]+t[11]
          const u=x*t[0]+y*t[1]+z*t[2]+t[3], r=x*t[4]+y*t[5]+z*t[6]+t[7]
          p[i]=u;p[i+1]=r;p[i+2]=d
          const oc=(u<-this.sx*d?1:0)|(u>this.sx*d?2:0)|(r<-this.sy*d?4:0)|(r>this.sy*d?8:0)|(d<near?16:0)
          flags[index]=oc
          if(d>=near){
            const iz=1/d
            p[i+3]=this.hx+u*this.focal*iz;p[i+4]=this.hy-r*this.focal*iz
            p[i+5]=iz;p[i+6]=v[k+5]*iz;p[i+7]=v[k+6]*iz
          }
        }
        if(flags[a]&flags[b]&flags[c])continue
        if((flags[a]|flags[b]|flags[c])&16)this.clip(a,b,c)
        else this.triangle(a*8,b*8,c*8,a,b,c)
      }
    }
  }
  clip(a,b,c){
    const {vertex:p,poly,mesh:{v}}=this
    let j=0,buf=v.length/7*8,prev=c
    for(let k=0;k<3;k++){
      const next=k===0?a:k===1?b:c
      const i=prev*8,n=next*8
      const d=p[i+2],e=p[n+2]
      if((d>=near)!==(e>=near)){
        const t=(near-d)/(e-d)
        p[buf+2]=near
        p[buf+3]=this.hx+(p[i]+(p[n]-p[i])*t)*this.focal/near
        p[buf+4]=this.hy-(p[i+1]+(p[n+1]-p[i+1])*t)*this.focal/near
        p[buf+5]=1/near
        p[buf+6]=(v[prev*7+5]*(1-t)+v[next*7+5]*t)/near
        p[buf+7]=(v[prev*7+6]*(1-t)+v[next*7+6]*t)/near
        poly[j++]=buf;buf+=8
      }
      if(e>=near)poly[j++]=n
      prev=next
    }
    if(j>=3)this.triangle(poly[0],poly[1],poly[2],a,b,c)
    if(j===4)this.triangle(poly[0],poly[2],poly[3],a,b,c)
  }
  shade(a,b,c,dist){
    const {mesh,tint,model:m,light,cam,color:out}=this
    const {s,c:col,v}=mesh
    const i=a*28,j=b*28,k=c*28,mat=col[i+15]
    const x=(s[i+12]+s[j+12]+s[k+12])/381,y=(s[i+13]+s[j+13]+s[k+13])/381,z=(s[i+14]+s[j+14]+s[k+14])/381
    let nx=x*m[0]+y*m[4]+z*m[8],ny=x*m[1]+y*m[5]+z*m[9],nz=x*m[2]+y*m[6]+z*m[10]
    if(this.normalScale!==1){nx*=this.normalScale;ny*=this.normalScale;nz*=this.normalScale}
    const d=nx*cam[0]+ny*cam[1]+nz*cam[2]
    if(d>.12 && Math.abs(ny)<.92){nx=-nx;ny=-ny;nz=-nz}
    const {night,warm,sun,haze,ambient,direct}=light
    const leaves=mat===M.frond||mat===M.tree
    let r=(col[i+16]+col[j+16]+col[k+16])/3,g=(col[i+17]+col[j+17]+col[k+17])/3,bl=(col[i+18]+col[j+18]+col[k+18])/3
    let sunlight=nx*sun[0]+ny*sun[1]+nz*sun[2]
    sunlight=leaves?.41+.51*Math.abs(sunlight):Math.max(0,sunlight)
    const accent=mat===M.shade?0:(1-col[i+19]/255)*night
    let power=accent*.72,shine=0
    if(accent>0){r*=1+accent*.22;bl*=1-accent*.34}
    if(mat>=M.portrait && mat<=M.skin || mat===M.portraitC || mat===M.efigie){
      power+=.215-.15*night
      sunlight*=.76
    }
    if(mat===M.paint){ r*=tint[0];g*=tint[1];bl*=tint[2] }
    if(mat===M.glass || mat===M.window || mat===M.chrome || mat===M.body || mat===M.paint){
      const reflect=mat===M.glass || mat===M.window?.5:mat===M.chrome?.63:.196
      const f=reflect*(.4+.6*(1-Math.abs(d))**3)
      const sky=cam[1]-2*d*ny
      const a=smooth(-.32,.52,sky)
      shine=Math.max(0,dot(cam,sun)-2*sunlight*d)**34*(1-night)*155
      r=r*(1-f)+f*(41+108*a)
      g=g*(1-f)+f*(49+151*a)
      bl=bl*(1-f)+f*(58+183*a)
    }
    if(this.hall?.carPark && this.eye[1]<this.hall.y+4 && Math.abs(this.eye[0]-this.hall.x)<this.hall.w && Math.abs(this.eye[2]-this.hall.z)<this.hall.d){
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
      const on=M[signalColor(this.time,v[a*7+5])]===mat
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
    if(mat===M.sea){r=34;g=125;bl=154;power=.38*lit}
    if(mat===M.surf){r=116;g=184;bl=192;power=.32*lit}
    if(warm>0 && (mat===M.sea || mat===M.surf || mat===M.lake)){
      const t=.17*warm*(1-night)
      r+=(haze[0]*255-r)*t;g+=(haze[1]*190-g)*t;bl+=(haze[2]*190-bl)*t
    }
    if(mat===M.cliff){r=121;g=107;bl=98}
    if(mat===M.shade||mat===M.lampGlow){power=1;sunlight=0}
    const hemi=.94+.15*ny
    // La misma curva que en WebGL. El horizonte continúa la niebla de las
    // calles próximas y sólo se cierra al final de su propio alcance.
    let fog=mat===M.sea?.35*smooth(150,5200,dist)*(1+.8*warm):mat===M.cliff?.48:1-Math.exp(-dist*(.00034+.00045*warm))
    if(mat!==M.sea && mat!==M.cliff){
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
  triangle(i,j,k,a,b,c){
    const {vertex:p,width:w,height:h}=this
    if(p[i+4]>p[j+4]){const n=i;i=j;j=n}
    if(p[j+4]>p[k+4]){const n=j;j=k;k=n}
    if(p[i+4]>p[j+4]){const n=i;i=j;j=n}
    const y0=p[i+4],y1=p[j+4],y2=p[k+4]
    const lo=Math.max(0,Math.ceil(y0-.5)),hi=Math.min(h,Math.ceil(y2-.5))
    if(hi<=lo)return
    const x0=p[i+3],x1=p[j+3],x2=p[k+3]
    // A subpixel sliver may span several scanlines without covering any
    // pixel centres. For tiny faces, also test the existing depth buffer
    // before calculating lighting, perspective gradients and texture LOD.
    if(hi-lo<9){
      const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5))
      const right=Math.min(w,Math.ceil(Math.max(x0,x1,x2)-.5))
      if(left>=right)return
      if(right-left<=9 && !this.ownCar){
        const maxDepth=Math.max(p[i+5],p[j+5],p[k+5])*1.00001
        let hidden=true
        scan:for(let y=lo;y<hi;y++){
          const end=y*w+right
          for(let index=y*w+left;index<end;index++)if(this.z[index]<=maxDepth){
            hidden=false;break scan
          }
        }
        if(hidden)return
      }
    }
    const short=y1-y0,long=y2-y0
    const det=(x1-x0)*long-(x2-x0)*short
    if(Math.abs(det)<.028)return
    const nearDist=Math.min(p[i+2],p[j+2],p[k+2])
    if(nearDist>this.far*1.3 && nearDist<2000)return
    const iz=p[i+5],u=p[i+6],v=p[i+7]
    const slopeA=(x2-x0)/long,slopeB=(x1-x0)/(short||1),slopeC=(x2-x1)/(y2-y1||1)
    const q=1/det
    const zx=((p[j+5]-iz)*long-(p[k+5]-iz)*short)*q
    const zy=(p[k+5]-iz)/long-slopeA*zx
    const ux=((p[j+6]-u)*long-(p[k+6]-u)*short)*q
    const uy=(p[k+6]-u)/long-slopeA*ux
    const vx=((p[j+7]-v)*long-(p[k+7]-v)*short)*q
    const vy=(p[k+7]-v)/long-slopeA*vx
    const mat=this.mesh.c[a*28+15]
    if(mat===M.farWall || mat===M.farLand || mat===M.ortho){
      const v=this.mesh.v
      const x=(v[a*7]+v[b*7]+v[c*7])/3,z=(v[a*7+2]+v[b*7+2]+v[c*7+2])/3
      if((x-this.eye[0])**2+(z-this.eye[2])**2<this.inner ||
         (x-this.target[0])**2+(z-this.target[2])**2<this.innerAim)return
    }
    const maps=this.maps[mat],blend=mat===M.shade || mat===M.lampGlow || mat===M.balustrade || mat===M.autoGlass
    const az=(iz+p[j+5]+p[k+5])/3
    const dist=1/az
    const area=Math.abs(det)
    if(area<.22 && dist>11)return
    this.triangles++
    this.shade(a,b,c,dist)
    const co=this.color
    const lr=co[0]/255,lg=co[1]/255,lb=co[2]/255,tr=co[3],tg=co[4],tb=co[5]
    const rgb=packed(co[0]+tr,co[1]+tg,co[2]+tb)
    let tex=null,size=0
    if(maps){
      const au=(u+p[j+6]+p[k+6])*dist/3,av=(v+p[j+7]+p[k+7])*dist/3
      const base=Math.sqrt(maps[0].length)
      const stretch=Math.max(Math.abs(ux-au*zx),Math.abs(vx-av*zx),Math.abs(uy-au*zy),Math.abs(vy-av*zy))*dist*base
      const level=Math.min(levels-1,Math.max(0,Math.floor(Math.log2(stretch)+.12)))
      tex=maps[level];size=base>>level
    }
    const mask=size-1
    const {buf,z}=this
    const opacity=mat===M.shade?.68*this.mesh.c[a*STRIDE+19]/255:mat===M.balustrade?.46:mat===M.autoGlass?.37:this.light.night*.54
    for(let y=lo;y<hi;y++){
      const dy=y+.5-y0
      const l=x0+dy*slopeA,r=y+.5<y1?x0+dy*slopeB:x1+(y+.5-y1)*slopeC
      const start=Math.max(0,Math.ceil(Math.min(l,r)-.5)),end=Math.min(w,Math.ceil(Math.max(l,r)-.5))
      if(end<=start) continue
      const dx=start+.5-x0
      let d=iz+zy*dy+zx*dx
      let ix=y*w+start,last=y*w+end
      if(!tex && !blend){
        for(;ix<last;ix++,d+=zx) if(d>z[ix]){
          z[ix]=d;buf[ix]=rgb
        }
        continue
      }
      let xx=u+uy*dy+ux*dx,yy=v+vy*dy+vx*dx
      if(tex){
        for(;ix<last;ix++,d+=zx,xx+=ux,yy+=vx) {
          if(d<=z[ix])continue
          const f=size/d
          const col=tex[(Math.floor(xx*f)&mask)+(Math.floor(yy*f)&mask)*size]
          if((col>>>24)<108)continue
          buf[ix]=packed((col&255)*lr+tr,((col>>8)&255)*lg+tg,((col>>16)&255)*lb+tb)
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
