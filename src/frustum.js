import { M } from './mesh.js'

// Clip coordinates use -w <= x,y,z <= w. The main and mirror cameras
// subtract the eye before projection. For shadow maps the view matrix
// already includes the translation. Plane normals need not be unit length.
export function frustum(matrix,eye=null){
  const planes=new Float64Array(6*7)
  let k=0
  for(let i=0;i<3;i++)for(let sign=-1;sign<=1;sign+=2){
    const a=matrix[3]+sign*matrix[i]
    const b=matrix[7]+sign*matrix[i+4]
    const c=matrix[11]+sign*matrix[i+8]
    const d=matrix[15]+sign*matrix[i+12]
    planes[k++]=a;planes[k++]=b;planes[k++]=c
    planes[k++]=d-(eye?a*eye[0]+b*eye[1]+c*eye[2]:0)
    planes[k++]=Math.abs(a);planes[k++]=Math.abs(b);planes[k++]=Math.abs(c)
  }
  return planes
}

// Preserve the original index order, including for glass. Store seven
// numbers per group, without keeping the vertex buffer on the CPU.
export const groupSize=768*3
export function groupBounds(mesh){
  const {indices,floats,bytes,count}=mesh
  const boxes=new Float64Array(Math.ceil(count/groupSize)*7)
  for(let i=0,k=0;i<count;i+=groupSize){
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
    let extra=0
    const end=Math.min(i+groupSize,count)
    for(let j=i;j<end;j++){
      const n=indices[j]*7
      const x=floats[n],y=floats[n+1],z=floats[n+2]
      x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z)
      x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)
      // meshVertex applies these animated offsets in world space.
      const material=bytes[4*n+15]
      if(material===M.frond || material===M.tree){
        const amp=material===M.frond?floats[n+5]:1-floats[n+6]
        extra=Math.max(extra,.068*amp*amp)
      }else if(material===M.fountain)extra=Math.max(extra,Math.abs(floats[n+6]))
      else if(material===M.jet)extra=Math.max(extra,.086)
      else if(material===M.pennant || material===M.linen)
        extra=Math.max(extra,.17*floats[n+(material===M.pennant?5:6)])
    }
    boxes[k++]=(x0+x1)*.5;boxes[k++]=(y0+y1)*.5;boxes[k++]=(z0+z1)*.5
    boxes[k++]=(x1-x0)*.5;boxes[k++]=(y1-y0)*.5;boxes[k++]=(z1-z0)*.5
    boxes[k++]=extra+.025 // Also cover float32 rounding across the map.
  }
  return boxes
}

// Materiales cuyo fragmento puede descartarse en la escena o en la sombra.
// El resto se dibuja con un programa sin «discard», que deja a las gráficas
// por teselas eliminar lo que queda tapado antes de sombrearlo.
const cutout=new Uint8Array(256)
for(const m of [M.frond,M.tree,M.shade,M.decal,M.lampGlow,M.trail,M.farWall,M.farLand,M.surf,M.jet,M.cover,
  M.signLED,M.backlit,M.fountain,M.briseSoleil,M.rail,M.ortho])cutout[m]=1
// Una marca por grupo, o null si toda la malla es opaca. Las mallas
// animadas no tienen grupos y se clasifican enteras.
export function cutGroups(mesh,whole=false){
  const {indices,bytes,count}=mesh
  const marks=new Uint8Array(whole?1:Math.ceil(count/groupSize))
  let any=0
  for(let i=0;i<count;i++)if(cutout[bytes[indices[i]*28+15]]){
    const g=whole?0:Math.floor(i/groupSize)
    marks[g]=any=1
    if(whole)break
    i=(g+1)*groupSize-1
  }
  return any?marks:null
}

// Los triángulos recortados quedan salpicados entre los opacos. Llevarlos
// al final, sin cambiar el orden dentro de cada clase, deja casi toda la
// malla en grupos opacos. Devuelve null si no hay nada que mover.
// El renderizador presta el destino y las marcas (desde «from») de su
// borrador, que llega con restos de otra malla: escribir todas las marcas.
// El destino puede ser más estrecho que los índices si la malla cabe.
export function cutLast(mesh,sorted,marks,from=0){
  const {indices,bytes,count}=mesh
  marks||=new Uint8Array(count/3)
  let cut=0
  for(let i=0,t=from;i<count;i+=3,t++){
    const c=cutout[bytes[indices[i]*28+15]] || cutout[bytes[indices[i+1]*28+15]] || cutout[bytes[indices[i+2]*28+15]]
    marks[t]=c
    cut+=c
  }
  if(!cut || cut===Math.floor(count/3))return null
  // Sin destino, conservar el tipo de los índices de la malla.
  sorted||=new indices.constructor(count)
  let a=0,b=count-cut*3
  for(let i=0,t=from;i<count;i+=3,t++){
    if(marks[t]){sorted[b++]=indices[i];sorted[b++]=indices[i+1];sorted[b++]=indices[i+2]}
    else{sorted[a++]=indices[i];sorted[a++]=indices[i+1];sorted[a++]=indices[i+2]}
  }
  return sorted
}

function visible(planes,boxes,i,m){
  let x=boxes[i],y=boxes[i+1],z=boxes[i+2]
  let w=boxes[i+3],h=boxes[i+4],d=boxes[i+5]
  if(m){
    const u=x,v=y,s=w,t=h
    x=m[0]*u+m[4]*v+m[8]*z+m[12]
    y=m[1]*u+m[5]*v+m[9]*z+m[13]
    z=m[2]*u+m[6]*v+m[10]*z+m[14]
    w=Math.abs(m[0])*s+Math.abs(m[4])*t+Math.abs(m[8])*d
    h=Math.abs(m[1])*s+Math.abs(m[5])*t+Math.abs(m[9])*d
    d=Math.abs(m[2])*s+Math.abs(m[6])*t+Math.abs(m[10])*d
  }
  const pad=boxes[i+6]
  w+=pad;h+=pad;d+=pad
  for(let j=0;j<planes.length;j+=7){
    const dist=x*planes[j]+y*planes[j+1]+z*planes[j+2]+planes[j+3]
    if(dist+w*planes[j+4]+h*planes[j+5]+d*planes[j+6]<0)return false
  }
  return true
}

// Write pairs of [first, end) into a reusable list and return how many
// numbers are valid. Bridge small holes to avoid replacing the saved
// geometry with many tiny draw calls.
// La lista nunca se acorta: al vaciarla, el motor de JavaScript suelta su
// reserva y la primera pareja de cada pieza volvía a crearla. Lo que quede
// más allá de la cuenta devuelta es de una pieza anterior.
// «pass» 1 deja solo los grupos opacos y 2 los que pueden descartar. Un
// hueco nunca se salva por encima de un grupo de la otra clase.
export function drawRanges(planes,mesh,model,out,pass=0){
  const {groups,count,cut}=mesh
  if(pass===2 && !cut)return 0
  if(!groups){
    if(pass===1 && cut)return 0
    out[0]=0;out[1]=count
    return 2
  }
  if(!planes && !(pass && cut)){
    if(pass===2)return 0
    out[0]=0;out[1]=count
    return 2
  }
  let blocked=false,n=0
  for(let i=0,g=0,first=0;i<groups.length;i+=7,g++,first+=groupSize){
    if(pass && cut && (pass===2)!==!!cut[g]){blocked=true;continue}
    if(planes && !visible(planes,groups,i,model))continue
    const end=Math.min(first+groupSize,count)
    if(n && !blocked && first-out[n-1]<=groupSize)out[n-1]=end
    else{out[n++]=first;out[n++]=end}
    blocked=false
  }
  return n
}
