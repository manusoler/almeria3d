import { compact, expand } from './compact.js'
import { Mesh, STRIDE } from './mesh.js'

// Most landmarks consist of many repeated architectural shapes. Keep
// their dimensions, transforms and colours until the camera can see
// them. The placement code (collisions, entrances, steps, lighting) still
// runs immediately for the entire map, independent of the renderer.
const MATRIX=-1,COPY=0,BOX=1,TUBE=2,ELLIPSOID=3
const direct=Mesh.prototype

// Estas tres figuras no aplican oclusión por vértice. Guardar los mismos
// bytes que escribiría Mesh.vertex, incluso si vienen de un tinte decimal.
const byte=v=>Math.min(255,v)&255
function paint(c,mat){
  if(typeof c==='number')return (mat<<24)|(c&0xffffff)
  return (mat<<24)|(byte(c[0])<<16)|(byte(c[1])<<8)|byte(c[2])
}

export class LandmarkMesh {
  constructor(){
    this.raw=new Mesh(128)
    this.ops=[]
    this.matrices=[]
    this.edits=[]
    this.transform=this.last=null
    this.copied=this.indexed=0
    this.n=this.count=0
  }
  at(m,fn){return direct.at.call(this,m,fn)}
  quad(a,b,c,d,col,mat,uv,n,ao){direct.quad.call(this,a,b,c,d,col,mat,uv,n,ao)}
  tri(a,b,c,col,mat,n){direct.tri.call(this,a,b,c,col,mat,n)}
  floor(x,y,z,w,d,c,mat,uv){direct.floor.call(this,x,y,z,w,d,c,mat,uv)}
  polygon(pts,y,c,mat,scale,holes){direct.polygon.call(this,pts,y,c,mat,scale,holes)}
  post(x,y,z,h,r,c,mat,sides,r2){direct.post.call(this,x,y,z,h,r,c,mat,sides,r2)}
  loft(rings,c,mat,sides){direct.loft.call(this,rings,c,mat,sides)}

  // Irregular faces keep their packed bytes and indices into the final
  // mesh. Replay inserts them in the same order as the regular shapes.
  vertex(p,n,c,mat,u,v,ao){
    this.raw.transform=this.transform
    this.raw.vertex(p,n,c,mat,u,v,ao)
    return this.n++
  }
  index(a,b,c){
    this.raw.index(a,b,c)
    this.count+=3
  }
  record(kind,mat,c){
    // La mayoría de las piezas consecutivas comparten origen y no
    // intercalan caras libres. Solo anotar los cambios de esos datos.
    if(this.raw.n!==this.copied || this.raw.count!==this.indexed){
      this.copied=this.raw.n
      this.indexed=this.raw.count
      this.ops.push(COPY,this.copied,this.indexed)
    }
    if(this.transform!==this.last){
      this.ops.push(MATRIX)
      this.matrices.push(this.transform)
      this.last=this.transform
    }
    this.ops.push(kind,paint(c,mat))
  }
  box(x,y,z,w,h,d,c,mat=0,bottom=true){
    this.record(BOX,mat,c)
    this.ops.push(x,y,z,w,h,d,bottom?1:0)
    this.n+=bottom?24:20
    this.count+=bottom?36:30
  }
  tube(a,b,r0,r1,c,mat=0,sides=8,caps=true,repeat=1){
    this.record(TUBE,mat,c)
    this.ops.push(a[0],a[1],a[2],b[0],b[1],b[2],r0,r1,sides,caps?1:0,repeat)
    const ends=caps?(r0?1:0)+(r1?1:0):0
    this.n+=2*(sides+1)+ends*sides
    this.count+=6*sides+ends*(sides-2)*3
  }
  ellipsoid(x,y,z,rx,ry,rz,c,mat=0,seg=10,stacks=6){
    this.record(ELLIPSOID,mat,c)
    this.ops.push(x,y,z,rx,ry,rz,seg,stacks)
    this.n+=(seg+1)*(stacks+1)
    this.count+=seg*stacks*6
  }
  // UV adjustments run after the corresponding vertices exist. Keep the
  // fixed range so later calls on the same landmark stay untouched.
  edit(first,fn){this.edits.push({first,end:this.n,fn})}
  // Some one-off models edit generated positions or UVs directly. Bake
  // the prefix before exposing writable memory to those callers.
  get floats(){
    if(this.ops.length){
      this.raw=this.build()
      this.ops.length=this.matrices.length=this.edits.length=0
      this.last=null
      this.copied=this.indexed=0
    }
    return this.raw.floats
  }
  finish(light){
    const {vertices,indices}=this.raw.data()
    this.ops=compact(new Float64Array(this.ops))
    const small=this.n<=65536 && indices.BYTES_PER_ELEMENT!==2?new Uint16Array(indices):indices
    this.raw={bytes:compact(vertices),indices:compact(small,true),n:this.raw.n,count:this.raw.count}
    this.light=light
    this.bytes=this.ops.byteLength+this.raw.bytes.byteLength+this.raw.indices.byteLength+this.matrices.length*64
    return this
  }
  build(){
    const work=this.parts()
    for(;;){
      const {done,value}=work.next()
      if(done)return value
    }
  }
  // Los edificios grandes se pueden preparar en varios turnos. Las
  // correcciones de UV y de iluminación siempre se aplican al final.
  *parts(){
    const out=new Mesh(this.n,this.count)
    const {raw,matrices}=this
    const q=expand(this.ops),bytes=expand(raw.bytes),indices=expand(raw.indices)
    let i=0,first=0,index=0,matrix=0
    const copy=(v,t)=>{
      if(v>first){
        out.bytes.set(bytes.subarray(first*STRIDE,v*STRIDE),out.n*STRIDE)
        out.n+=v-first
        first=v
      }
      if(t>index){
        out.indices.set(indices.subarray(index,t),out.count)
        out.count+=t-index
        index=t
      }
    }
    let next=2048
    while(i<q.length){
      if(out.n>=next){
        next=out.n+2048
        yield
      }
      const shape=q[i++]
      if(shape===COPY){copy(q[i++],q[i++]);continue}
      if(shape===MATRIX){out.transform=matrices[matrix++];continue}
      const style=q[i++],mat=style>>>24,color=style&0xffffff
      if(shape===BOX){
        out.box(q[i++],q[i++],q[i++],q[i++],q[i++],q[i++],color,mat,q[i++])
      }else if(shape===TUBE){
        out.tube([q[i++],q[i++],q[i++]],[q[i++],q[i++],q[i++]],q[i++],q[i++],color,mat,q[i++],q[i++],q[i++])
      }else{
        out.ellipsoid(q[i++],q[i++],q[i++],q[i++],q[i++],q[i++],color,mat,q[i++],q[i++])
      }
    }
    copy(raw.n,raw.count)
    for(const {first,end,fn} of this.edits)fn(out.floats,first,end)
    if(this.light){
      const v=Math.round(255*(1-this.light))
      for(let j=19;j<out.n*STRIDE;j+=STRIDE)out.bytes[j]=v
    }
    out.transform=null
    return out
  }
}

// Un plano sin correcciones a medida solo contiene números. Los bloques
// compactos llevan el constructor de su tabla, que no se puede enviar a
// otro hilo: viaja su nombre.
const tables={Uint8Array,Uint16Array,Uint32Array,Float64Array}
const pack=block=>block.Type?{...block,Type:block.Type.name}:block
const unpack=block=>typeof block.Type==='string'?{...block,Type:tables[block.Type]}:block
export function exportPlan(plan){
  if(plan.edits.length || !plan.raw.bytes)return null
  const {raw,n,count,light,matrices}=plan
  return {n,count,light,matrices,ops:pack(plan.ops),
    raw:{bytes:pack(raw.bytes),indices:pack(raw.indices),n:raw.n,count:raw.count}}
}
export function importPlan({n,count,light,matrices,ops,raw}){
  return Object.assign(Object.create(LandmarkMesh.prototype),{n,count,light,matrices,edits:[],ops:unpack(ops),
    raw:{bytes:unpack(raw.bytes),indices:unpack(raw.indices),n:raw.n,count:raw.count}})
}
