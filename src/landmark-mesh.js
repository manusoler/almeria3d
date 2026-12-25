import { Mesh, rgb, STRIDE } from './mesh.js'

// Most landmarks consist of many repeated architectural shapes. Keep
// their dimensions, transforms and colours until the camera can see
// them. The placement code (collisions, entrances, steps, lighting) still
// runs immediately for the entire map, independent of the renderer.
const BOX=1,TUBE=2,ELLIPSOID=3
const direct=Mesh.prototype

export class LandmarkMesh {
  constructor(){
    this.raw=new Mesh(128)
    this.ops=[]
    this.matrices=[]
    this.edits=[]
    this.transform=null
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
    if(this.transform!==this.last){
      this.matrices.push(this.transform)
      this.last=this.transform
    }
    const color=rgb(c)
    this.ops.push(kind,this.raw.n,this.raw.count,this.matrices.length-1,mat,color[0],color[1],color[2])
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
      this.last=undefined
    }
    return this.raw.floats
  }
  finish(light){
    const {vertices,indices}=this.raw.data()
    this.ops=Float64Array.from(this.ops)
    const small=this.n<=65536?Uint16Array.from(indices):indices.slice()
    this.raw={bytes:vertices.slice(),indices:small,n:this.raw.n,count:this.raw.count}
    this.light=light
    this.bytes=this.ops.byteLength+vertices.byteLength+small.byteLength+this.matrices.length*64
    return this
  }
  build(){
    const out=new Mesh(Math.max(this.n,1))
    if(this.count>out.indices.length)out.indices=new Uint32Array(this.count)
    const {raw,ops:q,matrices}=this
    let i=0,first=0,index=0
    const copy=(v,t)=>{
      if(v>first){
        out.bytes.set(raw.bytes.subarray(first*STRIDE,v*STRIDE),out.n*STRIDE)
        out.n+=v-first
        first=v
      }
      if(t>index){
        out.indices.set(raw.indices.subarray(index,t),out.count)
        out.count+=t-index
        index=t
      }
    }
    const color=[0,0,0]
    while(i<q.length){
      const shape=q[i++]
      copy(q[i++],q[i++])
      out.transform=matrices[q[i++]]
      const mat=q[i++]
      color[0]=q[i++];color[1]=q[i++];color[2]=q[i++]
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
