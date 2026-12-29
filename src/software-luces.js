import { smooth } from './math.js'
import { M, STRIDE } from './mesh.js'

// El lienzo del motor por software guarda los canales RGBA en ese orden.
export const packed=(r,g,b)=>0xff000000|(Math.min(255,b)<<16)|(Math.min(255,g)<<8)|Math.min(255,r)

const suelo=new Uint8Array(256)
for(const material of [M.tile,M.marble,M.road,M.street,M.granito,M.wetTile,M.paving,
  M.maritime,M.purchena,M.plaster,M.stripe,M.tactile,M.rejilla])suelo[material]=1

// Las farolas de la zona se reutilizan entre pasos y entre cámaras.
// Cada celda solo necesita los puntos que pueden iluminar su suelo.
// Cuatro celdas a cada lado cubren los 42 m de alcance incluso al
// cambiar de celda. La contribución de una lámpara termina antes de 17 m.
const size=12,count=9,radius=17
export class StreetLighting {
  constructor(){
    this.nearby=[]
    this.cells=Array.from({length:count*count},()=>[])
  }
  prepare(eye,sources){
    const x0=Math.floor(eye[0]/size)-4,z0=Math.floor(eye[2]/size)-4
    if(this.x0===x0 && this.z0===z0 && sources===this.sources)return
    this.x0=x0;this.z0=z0;this.sources=sources
    for(const cell of this.cells)cell.length=0
    this.nearby.length=0
    for(const light of sources){
      const x=light[0],z=light[2]
      const a=Math.max(0,Math.floor((x-radius)/size)-x0),b=Math.min(count-1,Math.floor((x+radius)/size)-x0)
      const u=Math.max(0,Math.floor((z-radius)/size)-z0),v=Math.min(count-1,Math.floor((z+radius)/size)-z0)
      if(a>b || u>v)continue
      this.nearby.push(light)
      for(let j=u;j<=v;j++)for(let i=a;i<=b;i++)this.cells[j*count+i].push(light)
    }
  }
  light(r,index){
    const {eye,vertex:p,mesh}=r
    let x,y,z
    const k=index/4*7,v=mesh.v
    if(k<v.length){
      x=v[k];y=v[k+1];z=v[k+2]
    }else{
      // Al cortar una losa aparece un punto nuevo en la pantalla.
      const {focal,right,up,cam}=r,d=p[index]
      const du=(p[index+1]-r.hx)*d/focal,dv=(r.hy-p[index+2])*d/focal
      x=eye[0]+cam[0]*d+right[0]*du+up[0]*dv
      y=eye[1]+cam[1]*d+up[1]*dv
      z=eye[2]+cam[2]*d+right[2]*du+up[2]*dv
    }
    const dist=(x-eye[0])**2+(z-eye[2])**2
    if(!(dist<42*42))return 0
    const cell=this.cells[(Math.floor(z/size)-this.z0)*count+Math.floor(x/size)-this.x0]
    let value=0
    for(let i=0;i<cell.length;i++){
      const lamp=cell[i]
      const dy=lamp[1]-y
      if(dy<=-1)continue
      const dx=lamp[0]-x,dz=lamp[2]-z,dd=dx*dx+dy*dy+dz*dz
      if(dd>=280)continue
      const cone=smooth(-1,3,dy)
      const cosine=Math.max(0,dy)/Math.sqrt(Math.max(.01,dd))
      value+=lamp[3]*cone*(1-smooth(74,280,dd))*(.2+.8*cosine)*46/(21+dd)
    }
    if(!value)return 0
    return (1-smooth(27*27,42*42,dist))*Math.min(.63,Math.sqrt(.0625+value*.43)-.25)*p[index+3]
  }
  span(r,ix,last,d,zx,l,tex,size,x,y,ux,vx){
    const {z,buf,color:c}=r
    const {dx,r:red,g:green,b:blue}=this
    if(!tex){
      const cr=c[0]+c[3],cg=c[1]+c[4],cb=c[2]+c[5]
      for(;ix<last;ix++,d+=zx,l+=dx){
        if(d<=z[ix])continue
        const k=l/d
        buf[ix]=packed(cr+red*k,cg+green*k,cb+blue*k)
        z[ix]=d
      }
      return
    }
    const mask=size-1,ar=c[0]/255,ag=c[1]/255,ab=c[2]/255,br=c[3],bg=c[4],bb=c[5]
    for(;ix<last;ix++,d+=zx,l+=dx,x+=ux,y+=vx){
      if(d<=z[ix])continue
      const f=size/d
      const col=tex[(Math.floor(x*f)&mask)+(Math.floor(y*f)&mask)*size]
      if((col>>>24)<108)continue
      const k=l*f
      buf[ix]=packed((col&255)*(ar+red*k)+br,((col>>8)&255)*(ag+green*k)+bg,((col>>16)&255)*(ab+blue*k)+bb)
      z[ix]=d
    }
  }
  // El halo se mezcla sobre la imagen completa, incluido el cielo.
  // Un obstáculo delante de la lámpara lo oculta. La profundidad no cambia.
  glow(r){
    const {eye,right,up,cam,focal,width,height,z,buf}=r
    for(const light of this.nearby){
      const x=light[0]-eye[0],y=light[1]-eye[1],v=light[2]-eye[2]
      const dist=x*x+y*y+v*v
      if(dist>46*46)continue
      const d=x*cam[0]+y*cam[1]+v*cam[2]
      if(d<.4)continue
      const cx=r.hx+(x*right[0]+v*right[2])*focal/d
      const cy=r.hy-(x*up[0]+y*up[1]+v*up[2])*focal/d
      if(cx<0 || cy<0 || cx>=width || cy>=height)continue
      const depth=1/(d-.18)
      if(z[Math.floor(cy)*width+Math.floor(cx)]>depth)continue
      const radius=Math.min(36,focal*(.83/d+.02))
      const inv=1/(radius*radius)
      const edge=smooth(0,radius,Math.min(cx,cy,width-cx,height-cy))
      const energy=edge*r.light.night*Math.min(1,1.25*light[3])*77*(1-smooth(24*24,46*46,dist))
      const x0=Math.max(0,Math.floor(cx-radius)),x1=Math.min(width,Math.ceil(cx+radius))
      const y1=Math.min(height,Math.ceil(cy+radius))
      for(let j=Math.max(0,Math.floor(cy-radius));j<y1;j++){
        const f=1-(j+.5-cy)**2*inv
        for(let i=x0,k=j*width+x0;i<x1;i++,k++){
          if(z[k]>depth)continue
          const a=f-(i+.5-cx)**2*inv
          if(a<0)continue
          const p=buf[k],l=energy*a*a*a
          buf[k]=packed((p&255)+l,((p>>8)&255)+.72*l,((p>>16)&255)+.39*l)
        }
      }
    }
  }
  // La iluminación del suelo se calcula en los vértices y se interpola
  // dividida por la profundidad, igual que las coordenadas de la textura.
  gradient(r,i,j,k,a,mat,q,long,short,slope,scale){
    if(r.mesh.s[a*STRIDE+13]<=89 || !suelo[mat])return false
    const base=this.light(r,i),m=this.light(r,j),end=this.light(r,k)
    if(base+m+end===0)return false
    // Incorporar aquí la escala de la textura y de sus canales de color
    // para no repetir la división en cada píxel de la losa.
    const strength=r.light.night/(scale?scale*255:1)*Math.max(0,1.04-r.color[0]/255*.72)
    this.r=r.mesh.c[a*STRIDE+16]
    this.g=r.mesh.c[a*STRIDE+17]*.74
    this.b=r.mesh.c[a*STRIDE+18]*.41
    this.base=base*strength
    this.dx=((m-base)*long-(end-base)*short)*q*strength
    this.dy=(end-base)*strength/long-slope*this.dx
    return true
  }
}
