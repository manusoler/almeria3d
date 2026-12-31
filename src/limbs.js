import { smooth } from './math.js'
import { Mesh, STRIDE } from './mesh.js'

// Express the second bone's orientation in the first one's local frame.
// Use the largest diagonal near half turns to keep the axis well defined.
function relative(a,b){
  // Both bones inherit the same uniform scale from the character.
  const scale2=a[0]**2+a[1]**2+a[2]**2
  const at=(i,j)=>(a[i]*b[j]+a[i+1]*b[j+1]+a[i+2]*b[j+2])/scale2
  const xx=at(0,0),yy=at(4,4),zz=at(8,8),trace=xx+yy+zz
  let q
  if(trace>0)q=[at(8,4)-at(4,8),at(0,8)-at(8,0),at(4,0)-at(0,4),1+trace]
  else if(xx>=yy && xx>=zz)q=[1+xx-yy-zz,at(0,4)+at(4,0),at(0,8)+at(8,0),at(8,4)-at(4,8)]
  else if(yy>=zz)q=[at(0,4)+at(4,0),1+yy-xx-zz,at(4,8)+at(8,4),at(0,8)-at(8,0)]
  else q=[at(0,8)+at(8,0),at(4,8)+at(8,4),1+zz-xx-yy,at(4,0)-at(0,4)]
  const k=(q[3]<0?-1:1)/Math.hypot(...q)
  return q.map(v=>v*k)
}

// Las normales usan bytes con signo. Comparar la fracción evita que
// una suma de 0,5 redondee antes de tiempo. Un empate va hacia +∞,
// igual que en Math.round. El byte no distingue el signo del cero.
function normalEntera(x){
  const base=Math.floor(x)
  return base+Number(x-base>=.5)
}

function peso(pos,i,length,span){
  return Math.fround(smooth(-span,span,-pos[i*7+1]-length))
}

// Las costuras y los anillos repiten un peso. Agrupar una sola vez
// permite compartir la rotación sin alterar el orden de los vértices.
function segmentos(pos,vertices,length,span){
  const groups=new Map()
  let count=0
  for(let i=0;i<vertices;i++){
    const t=peso(pos,i,length,span)
    if(!t)continue
    let ids=groups.get(t)
    if(!ids)groups.set(t,ids=[])
    ids.push(i)
    count++
  }
  const weights=new Float32Array(groups.size)
  const indices=new (vertices>65535?Uint32Array:Uint16Array)(count+groups.size)
  let g=0,write=0
  for(const [t,ids] of groups){
    weights[g++]=t
    indices[write++]=ids.length
    indices.set(ids,write)
    write+=ids.length
  }
  return {weights,indices}
}

// A continuous garment in bind pose. Blend rotations about the joint,
// preserving the radius of the sleeve even in a deeply flexed elbow.
// Left and right have independent buffers. Topology and UVs never change.
export function flexible(renderer,build,length,span){
  const mesh=new Mesh(1536)
  build(mesh)
  const rest=mesh.data().vertices.slice()
  const pos=new Float32Array(rest.buffer),normal=new Int8Array(rest.buffer)
  const dst=new Int8Array(mesh.bytes.buffer),out=mesh.floats
  const {weights,indices}=segmentos(pos,mesh.n,length,span)
  const sides=[{},{}]
  let grupos
  return (s,upper,lower)=>{
    const part=sides[s>0?1:0]
    const q=relative(upper,lower)
    // La malla de trabajo se comparte entre los dos lados. Tras una
    // restauración recalcular cada pose, aunque la articulación esté quieta.
    if(part.last && part.gpu?.generation===renderer.generation && q.every((v,i)=>Math.abs(v-part.last[i])<.00014))return part.gpu
    part.last=q
    // Cada grupo empieza con la cantidad de índices que le siguen.
    let from=0
    for(let group=0;group<weights.length;group++){
      const t=weights[group]
      const x=t*q[0],y=t*q[1],z=t*q[2],w=1-t+t*q[3]
      const k=2/(x*x+y*y+z*z+w*w)
      const xx=1-k*(y*y+z*z),xy=k*(x*y-z*w),xz=k*(x*z+y*w)
      const yx=k*(x*y+z*w),yy=1-k*(x*x+z*z),yz=k*(y*z-x*w)
      const zx=k*(x*z-y*w),zy=k*(y*z+x*w),zz=1-k*(x*x+y*y)
      const end=from+1+indices[from]
      for(from++;from<end;from++){
        const i=indices[from]
        const j=i*7,n=i*STRIDE+12
        const u=pos[j],v=pos[j+1]+length,r=pos[j+2]
        out[j]=xx*u+xy*v+xz*r
        out[j+1]=yx*u+yy*v+yz*r-length
        out[j+2]=zx*u+zy*v+zz*r
        const a=normal[n],b=normal[n+1],c=normal[n+2]
        dst[n]=normalEntera(xx*a+xy*b+xz*c)
        dst[n+1]=normalEntera(yx*a+yy*b+yz*c)
        dst[n+2]=normalEntera(zx*a+zy*b+zz*c)
      }
    }
    if(!part.gpu)part.gpu=renderer.upload(mesh,true)
    else if(renderer.updateVertices){
      // Las dos piernas o mangas comparten índices y pesos. Cada lado
      // mantiene su pose y sus cajas de visibilidad de forma independiente.
      if(!grupos && renderer.vertexGroups){
        grupos=renderer.vertexGroups(mesh,i=>peso(pos,i,length,span))
      }
      renderer.updateVertices(part.gpu,mesh,grupos)
    }else renderer.update(part.gpu,mesh)
    return part.gpu
  }
}

export function drawArm(draw,rig,s,upper,lower){
  if(rig.sleeve)draw(rig.sleeve(s,upper,lower),upper)
  else {
    draw(rig.arm,upper)
    draw(rig.gripArm,lower)
  }
}

export function drawLeg(draw,rig,s,upper,lower){
  if(rig.trouser)draw(rig.trouser(s,upper,lower),upper)
  else {
    draw(rig.upper,upper)
    draw(rig.shin,lower)
  }
}
