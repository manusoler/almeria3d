import { TAU, area, cross, diff, dot, identity, mul, normal, pose, triangulate, unit, unit3 } from './math.js'

// Material numbers match the texture array and the branches of the scene shader.
export const M = Object.freeze({
  plain:0, road:1, tile:2, stone:3, levante:4, centro:5, zapillo:6, shops:7,
  frond:8, tree:9, paint:10, glass:11, chrome:12, light:13, lamp:14, sea:15,
  grass:16, sand:17, rock:18, stripe:19, cloth:20, rubber:21, shade:22, decal:23,
  brake:24, head:25, bark:26, metal:27, plaster:28, red:29, green:30, trim:31,
  water:32, window:33, dirt:34, cliff:35, body:36, lampGlow:37, trail:38, barrio:39, vega:40, portada:41, station:42,
  mirror:43, purchena:44, farWall:45, farLand:46, amber:47, dashboard:48, surf:49, wetSand:50,
  ashlar:51, brick:52, sol:53, hall:54, jet:55, marble:56, hyper:57, turf:58, seat:59, beacon:60, film:61, crop:62, iroko:63, lanes:64,
  terrace:65, goods:66, painting:67, porcelain:68, bulbs:69, pool:70,
  street:71, paving:72, tactile:73, cover:74, campra:75, buffBrick:76, smoothBark:77, cortes:78, balustrade:79,
  autoGlass:80, blinkerL:81, blinkerR:82, signLED:83, backlit:84, fountain:85, lake:86, studio:87,reverse:88,retail:89,belt:90,mediaPanel:91,maritime:92,palm:93,scooterHead:94,briseSoleil:95,
  services:96,grocers:97,workshops:98,showcase:99,shutter:100,
  exposed:101,veranda:102,lime:103,rail:104,rooftop:105,photovoltaic:106,ortho:107,diamond:108,stadiumLED:109,siding:110,portrait:111,neighbor:112,portraitB:113,skin:114,hair:115,
  jersey:116,denim:117,leather:118,scarf:119,portraitC:120,print:121,pennant:122,linen:123,soundboard:124,postal:125,
  wetTile:126,gente:127,efigie:128,rejilla:129,granito:130
})
export const textures = ['asfalto','baldosa','muralla','levante','centro','zapillo','locales','palma','arbol','barrio','vega','portada','vidriera','purchena','suelos','silleria','ladrillo','sol','consistorio','hiper','terraza','estanteria','retablos','escaparates','servicios','alimentacion','oficios','ladrillovisto','galerias','cal','protagonista','vecinos','retratos','vestuario','estampas','postales','gente']
export const STRIDE=28

// La caché del mundo puede rehacer estas mallas. No reservar además una
// copia para recuperarlas si se pierde el contexto gráfico.
export function uploadCached(renderer,mesh){
  return renderer.upload(mesh,false,true)
}
export const UP = [0,1,0]
const FULL=[0,0,1,1]
const POS_Z=[0,0,1],NEG_Z=[0,0,-1],POS_X=[1,0,0],NEG_X=[-1,0,0],DOWN=[0,-1,0]
// Cada perfil conserva los dos extremos de la costura, con su ángulo
// exacto. Solo se guardan las divisiones habituales de los modelos.
const circles=[]
function circle(sides){
  const keep=Number.isInteger(sides) && sides>=3 && sides<=64
  if(keep && circles[sides])return circles[sides]
  const points=[]
  for(let j=0;j<=sides;j++){
    const a=TAU*j/sides
    points.push(Math.cos(a),Math.sin(a))
  }
  if(keep)circles[sides]=points
  return points
}
function set3(p,x,y,z){
  p[0]=x;p[1]=y;p[2]=z
  return p
}
const colors=new Map()
export function rgb(c) {
  if (typeof c!=='number') return c
  let values=colors.get(c)
  if (!values) {
    values=[(c>>16)&255,(c>>8)&255,c&255]
    colors.set(c,values)
  }
  return values
}
export function tint(c,factor) {
  const values=rgb(c)
  return [values[0]*factor,values[1]*factor,values[2]*factor]
}

// Indexed geometry with packed normals and vertex colour. Small draw-call count on integrated GPUs.
export class Mesh {
  // Un mismo borrador puede contener varias mallas de un interior.
  // El siguiente bloque debe quedar alineado para Float32Array.
  static storage(size,indices){
    const bytes=Math.max(3,indices)*(size<=65535?2:4)
    return Math.max(1,size)*STRIDE+Math.ceil(bytes/4)*4
  }
  constructor(size=256,indexCapacity=size*2,draft=null) {
    this.n=0; this.count=0
    // Los modelos diferidos conocen ambas cantidades. Una malla
    // inicialmente vacía también debe poder crecer al añadir una cara.
    size=Math.max(1,size)
    indexCapacity=Math.max(3,indexCapacity)
    const Type=size<=65535?Uint16Array:Uint32Array
    const end=draft && draft.offset+Mesh.storage(size,indexCapacity)
    if(draft && end<=draft.data.byteLength){
      const {data,offset}=draft,length=size*STRIDE
      this.bytes=new Uint8Array(data,offset,length)
      this.floats=new Float32Array(data,offset,length/4)
      this.capacity=size
      this.indices=new Type(data,offset+length,indexCapacity)
      draft.offset=end
    }else{
      this.reserve(size)
      this.indices=new Type(indexCapacity)
    }
    this.transform=null
  }
  reserve(size) {
    const data=new ArrayBuffer(size*STRIDE)
    if (this.bytes) new Uint8Array(data).set(this.bytes)
    this.bytes=new Uint8Array(data)
    this.floats=new Float32Array(data)
    this.capacity=size
  }
  clear() { this.n=this.count=0 }
  edit(first,fn){fn(this.floats,first,this.n)}
  data() {
    return {vertices:this.bytes.subarray(0,this.n*STRIDE),indices:this.indices.subarray(0,this.count)}
  }
  at(matrix,fn) {
    const prior=this.transform
    this.transform=prior?mul(prior,matrix):matrix
    fn(this)
    this.transform=prior
  }
  vertex(p,n,c,mat=0,u=0,v=0,ao=1) {
    const i=this.n++
    if (i>=this.capacity) this.reserve(this.capacity*2)
    let nx=n[0],ny=n[1],nz=n[2]
    const m=this.transform
    const a=this.floats,b=this.bytes,k=i*7,j=k*4
    const x=p[0],y=p[1],z=p[2]
    if (m) {
      a[k]=x*m[0]+y*m[4]+z*m[8]+m[12]
      a[k+1]=x*m[1]+y*m[5]+z*m[9]+m[13]
      a[k+2]=x*m[2]+y*m[6]+z*m[10]+m[14]
      nx=m[0]*n[0]+m[4]*n[1]+m[8]*n[2]
      ny=m[1]*n[0]+m[5]*n[1]+m[9]*n[2]
      nz=m[2]*n[0]+m[6]*n[1]+m[10]*n[2]
    }else{
      a[k]=x; a[k+1]=y; a[k+2]=z
    }
    b[j+12]=Math.round(nx*127); b[j+13]=Math.round(ny*127); b[j+14]=Math.round(nz*127); b[j+15]=mat
    // Los colores enteros sin sombra de contacto ya tienen los tres
    // canales listos. Evitar consultar la paleta por cada vértice.
    if(typeof c==='number' && ao===1){
      b[j+16]=(c>>>16)&255; b[j+17]=(c>>>8)&255; b[j+18]=c&255
    }else{
      const color=rgb(c)
      b[j+16]=Math.min(255,color[0]*ao); b[j+17]=Math.min(255,color[1]*ao); b[j+18]=Math.min(255,color[2]*ao)
    }
    b[j+19]=255
    a[k+5]=u; a[k+6]=v
    return i
  }
  index(a,b,c) {
    // El índice 65535 reinicia la primitiva en WebGL 2. Un edificio
    // diferido puede referirse a vértices aún no escritos en la malla.
    const short=this.indices.BYTES_PER_ELEMENT===2
    const grow=this.count+3>this.indices.length
    if(grow || short && (a>=65535 || b>=65535 || c>=65535)){
      const Type=short && a<65535 && b<65535 && c<65535?Uint16Array:Uint32Array
      const more=new Type(this.indices.length*(grow?2:1))
      more.set(this.indices)
      this.indices=more
    }
    this.indices[this.count++]=a
    this.indices[this.count++]=b
    this.indices[this.count++]=c
  }
  tri(a,b,c,col,mat=0,n=null) {
    n=n||normal(a,b,c)
    const i=this.vertex(a,n,col,mat,0,1)
    this.vertex(b,n,col,mat,1,1)
    this.vertex(c,n,col,mat,.5,0)
    this.index(i,i+1,i+2)
  }
  quad(a,b,c,d,col,mat=0,uv=FULL,n=null,ao=null) {
    n=n||normal(a,b,d)
    const i=this.vertex(a,n,col,mat,uv[0],uv[3],ao?.[0])
    this.vertex(b,n,col,mat,uv[2],uv[3],ao?.[1])
    this.vertex(c,n,col,mat,uv[2],uv[1],ao?.[2])
    this.vertex(d,n,col,mat,uv[0],uv[1],ao?.[3])
    this.index(i,i+1,i+2); this.index(i,i+2,i+3)
  }
  floor(x,y,z,w,d,c,mat=0,uv=FULL) {
    const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2
    this.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],c,mat,uv,UP)
  }
  shade(x,y,z,w,d,opacity=1){
    this.floor(x,y,z,w,d,0x211c14,M.shade)
    for(let i=this.n-4;i<this.n;i++)this.bytes[i*STRIDE+19]=Math.round(255*opacity)
  }
  polygon(pts,y,c,mat=0,scale=5,holes=null) {
    if(holes?.length) {
      // Fill the intervals between successive edge crossings. Splitting at
      // every vertex height keeps concave roofs and disjoint courtyards open.
      const levels=new Set(),edges=[]
      for(const ring of [pts,...holes]){
        for(let i=0;i<ring.length;i++){
          const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
          levels.add(z)
          if(Math.abs(v-z)<.00001)continue
          edges.push({x,z,lo:Math.min(z,v),hi:Math.max(z,v),k:(u-x)/(v-z)})
        }
      }
      const cuts=[...levels].sort((a,b)=>a-b)
      const vertex=(x,z)=>this.vertex([x,y,z],UP,c,mat,x/scale,z/scale)
      for(let j=1;j<cuts.length;j++){
        const z=cuts[j-1],v=cuts[j],mid=(z+v)*.5
        const lines=[]
        for(const e of edges){
          if(mid<=e.lo || mid>=e.hi)continue
          const a=e.x+(z-e.z)*e.k,b=e.x+(v-e.z)*e.k
          lines.push({a,b,k:a+b})
        }
        lines.sort((a,b)=>a.k-b.k)
        for(let k=1;k<lines.length;k+=2){
          const l=lines[k-1],r=lines[k],i=this.n
          if(r.k-l.k<.00001)continue
          vertex(l.b,v);vertex(r.b,v);vertex(r.a,z);vertex(l.a,z)
          if(r.b-l.b>.00001)this.index(i,i+1,i+2)
          if(r.a-l.a>.00001)this.index(i,i+2,i+3)
        }
      }
      return
    }
    const i=this.n
    for (const [x,z] of pts) this.vertex([x,y,z],UP,c,mat,x/scale,z/scale)
    const idx=triangulate(pts)
    for (let j=0;j<idx.length;j+=3) this.index(i+idx[j],i+idx[j+1],i+idx[j+2])
  }
  box(x,y,z,w,h,d,c,mat=0,bottom=true) {
    const l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,f=z+d*.5,k=z-d*.5
    // Reutilizar las ocho posiciones. Cada cara conserva su normal y sus UV.
    const frontL=[l,b,f],frontR=[r,b,f],backL=[l,b,k],backR=[r,b,k]
    const topFL=[l,t,f],topFR=[r,t,f],topBL=[l,t,k],topBR=[r,t,k]
    this.quad(frontL,frontR,topFR,topFL,c,mat,FULL,POS_Z)
    this.quad(backR,backL,topBL,topBR,c,mat,FULL,NEG_Z)
    this.quad(frontR,backR,topBR,topFR,c,mat,FULL,POS_X)
    this.quad(backL,frontL,topFL,topBL,c,mat,FULL,NEG_X)
    this.quad(topFL,topFR,topBR,topBL,c,mat,FULL,UP)
    if(bottom)this.quad(backL,backR,frontR,frontL,c,mat,FULL,DOWN)
  }
  tube(a,b,r0,r1,col,mat=0,sides=8,caps=true,repeat=1) {
    const dir=unit(diff(b,a)), u=unit(cross(dir,Math.abs(dir[1])<.9?UP:[1,0,0])), v=cross(dir,u)
    const i=this.n,ring=circle(sides)
    const pos=[0,0,0],radial=[0,0,0]
    for (let j=0;j<=sides;j++) {
      const c=ring[2*j],s=ring[2*j+1]
      const n=set3(radial,c*u[0]+s*v[0],c*u[1]+s*v[1],c*u[2]+s*v[2])
      this.vertex(set3(pos,a[0]+r0*n[0],a[1]+r0*n[1],a[2]+r0*n[2]),n,col,mat,j/sides,repeat)
      this.vertex(set3(pos,b[0]+r1*n[0],b[1]+r1*n[1],b[2]+r1*n[2]),n,col,mat,j/sides,0)
      if (j) {
        const k=i+j*2
        this.index(k-2,k,k+1); this.index(k-2,k+1,k-1)
      }
    }
    if (caps) {
      for (let k=0;k<2;k++) {
        const n=k?dir:set3(radial,-dir[0],-dir[1],-dir[2]),p=k?b:a,r=k?r1:r0
        if (!r) continue
        const base=this.n
        for (let j=0;j<sides;j++) {
          const c=ring[2*j],s=ring[2*j+1]
          set3(pos,p[0]+r*(c*u[0]+s*v[0]),p[1]+r*(c*u[1]+s*v[1]),p[2]+r*(c*u[2]+s*v[2]))
          this.vertex(pos,n,col,mat,.5+c*.5,.5+s*.5)
          if (j>1) this.index(base,base+j-k,base+j-1+k)
        }
      }
    }
  }
  post(x,y,z,h,r,c,mat=0,sides=8,r2=r) {
    this.tube([x,y,z],[x,y+h,z],r,r2,c,mat,sides,true,h/(TAU*r))
  }
  ellipsoid(x,y,z,rx,ry,rz,c,mat=0,seg=10,stacks=6) {
    const i=this.n,ring=circle(seg)
    const pos=[0,0,0],n=[0,0,0]
    for (let j=0;j<=stacks;j++) {
      const lat=Math.PI*(j/stacks-.5),r=Math.cos(lat),ny=Math.sin(lat)
      for (let k=0;k<=seg;k++) {
        const nx=ring[2*k]*r,nz=ring[2*k+1]*r
        set3(pos,x+rx*nx,y+ry*ny,z+rz*nz)
        this.vertex(pos,unit3(nx/rx,ny/ry,nz/rz,n),c,mat,k/seg,1-j/stacks)
        if (j && k) {
          const a=i+j*(seg+1)+k,b=a-seg-1
          this.index(a-1,a,b); this.index(a-1,b,b-1)
        }
      }
    }
  }
  // Body parts are lofted over elliptical cross-sections: [height, radius X, radius Z, dx, dz].
  loft(rings,c,mat=0,sides=12) {
    const base=this.n,ring=circle(sides)
    const pos=[0,0,0],n=[0,0,0]
    for (let j=0;j<rings.length;j++) {
      const [y,rx,rz,x=0,z=0]=rings[j]
      const prev=rings[Math.max(0,j-1)],next=rings[Math.min(rings.length-1,j+1)]
      const slope=(prev[1]+prev[2]-next[1]-next[2])/(2*(next[0]-prev[0])||1)
      for (let i=0;i<=sides;i++) {
        const cs=ring[2*i],sn=ring[2*i+1]
        unit3(cs*rz/Math.max(.001,rx),slope,sn,n)
        this.vertex(set3(pos,x+cs*rx,y,z+sn*rz),n,c,mat,i/sides,j/(rings.length-1))
        if (j && i) {
          const k=base+j*(sides+1)+i,l=k-sides-1
          this.index(k-1,k,l);this.index(k-1,l,l-1)
        }
      }
    }
  }
}
