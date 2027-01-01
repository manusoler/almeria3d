import { len2 } from './math.js'

// Axis-aligned bounds in world coordinates. Mesh construction and buffer upload
// happen together: keep the six numbers, not another copy of the vertices.
export function extents(m){
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  const a=m.floats
  for(let i=0;i<m.n*7;i+=7){
    x0=Math.min(x0,a[i]);y0=Math.min(y0,a[i+1]);z0=Math.min(z0,a[i+2])
    x1=Math.max(x1,a[i]);y1=Math.max(y1,a[i+1]);z1=Math.max(z1,a[i+2])
  }
  return [(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,(x1-x0)/2,(y1-y0)/2,(z1-z0)/2]
}

// Distancia en planta desde la cámara al punto más cercano de una caja.
export const nearEdge=(box,x,z)=>len2(Math.max(0,Math.abs(box[0]-x)-box[3]),Math.max(0,Math.abs(box[2]-z)-box[5]))

const overlap=(a,b)=>{
  const p=a.item.box,q=b.item.box
  if(p && q)return Math.abs(p[0]-q[0])<=p[3]+q[3] && Math.abs(p[2]-q[2])<=p[5]+q[5]
  return len2(a.obj.x-b.obj.x,a.obj.z-b.obj.z)<=a.obj.radius+b.obj.radius
}

// La lista solo contiene las teselas, de cerca a lejos, y los edificios
// singulares llegan detrás de todas. Adelantar cada singular opaco hasta la primera tesela que
// empieza más allá de su punto más lejano: así tapa las calles de detrás
// antes de que se sombreen. Las teselas que lo pisan y los singulares que
// se solapan con él conservan su orden, del que dependen las caras
// coplanarias. El resultado solo depende de la cámara y de las cajas.
export function interleave(list,entries,x,z){
  const mark=list.length
  let early=0
  for(let i=0;i<entries.length;i++){
    const e=entries[i],{item}=e
    if(!item)continue
    e.at=mark
    if(item.blend || item.hidden)continue
    const box=item.box
    const far=box?len2(Math.abs(box[0]-x)+box[3],Math.abs(box[2]-z)+box[5]):e.dist+e.obj.radius
    let at=mark
    for(let k=mark-1;k>=0;k--){
      const edge=list[k].edge
      // Los coches aparcados y la sombra acompañan a su tesela.
      if(edge===undefined)continue
      if(edge<=far)break
      at=k
    }
    for(let j=0;j<i;j++){
      const o=entries[j]
      if(o.item && o.at>at && !o.item.blend && !o.item.hidden && overlap(o,e))at=o.at
    }
    e.at=at
    if(at<mark)early++
  }
  // Abrir hueco y colocar desde el final, sin listas intermedias.
  for(let n=early;n--;)list.push(null)
  let from=mark-1,to=mark+early-1
  for(let n=early;n--;){
    let pick=null
    for(const e of entries)if(e.item && e.at>=0 && e.at<mark && (!pick || e.at>=pick.at))pick=e
    while(from>=pick.at)list[to--]=list[from--]
    list[to--]=pick.item
    pick.at=-1
  }
  for(const e of entries)if(e.item && e.at===mark)list.push(e.item)
}

const count=1024,mask=count-1,radToCell=count/(2*Math.PI)

// At eye level each closed building spans a continuous horizontal angle.
// Record only FULL cells, with the farthest possible depth, the lowest
// roofline and the highest floor. Narrow gaps must continue to show through.
export class Occlusion {
  constructor(land) {
    this.land=land
    this.depth=new Float64Array(count)
    this.above=new Float64Array(count)
    this.below=new Float64Array(count)
    this.spans=new WeakMap()
    this.fed=[]
  }
  // La tabla solo depende del ojo y de las listas de edificios recibidas.
  // Con la cámara quieta se conserva la del fotograma anterior: cada lista
  // cuesta un atan2 por vértice. El ojo se compara con sus tres valores
  // exactos, así que otra cámara o un paso de un milímetro la rehacen.
  start(eye){
    const at=this.at||=[NaN,NaN,NaN]
    this.eye=eye
    this.n=0
    this.same=at[0]===eye[0] && at[1]===eye[1] && at[2]===eye[2]
    if(this.same)return
    at[0]=eye[0];at[1]=eye[1];at[2]=eye[2]
    this.fed.length=0
    this.clear()
  }
  clear(){
    this.depth.fill(Infinity)
    this.active=false
  }
  // Rehacer la tabla con las listas que sí han vuelto a llegar. `fed`
  // contiene siempre las que están anotadas en la tabla, y en su orden.
  redo(n){
    this.same=false
    this.fed.length=n
    this.clear()
    for(let i=0;i<n;i++)this.cover(this.fed[i])
  }
  blockers(buildings){
    const i=this.n++
    if(this.same && i<this.fed.length){
      if(this.fed[i]===buildings)return
      // Ha terminado una tesela o ha cambiado el encuadre. Las listas que
      // llegan detrás de las ya anotadas se añaden sin rehacer nada.
      this.redo(i)
    }
    this.fed[i]=buildings
    this.cover(buildings)
  }
  // Al acabar la pasada, comprobar que no han llegado menos listas.
  settle(){
    if(this.same && this.fed.length!==this.n)this.redo(this.n)
  }
  cover(buildings){
    const [x,y,z]=this.eye
    for(const b of buildings){
      if(b.passages || b.clearance || b.minHeight || b.holes || b.type==='greenhouse')continue
      const u=b.cx-x,v=b.cz-z,d2=u*u+v*v
      if(d2>90**2 || d2<1)continue
      let span=this.spans.get(b)
      if(!span){
        let base=-Infinity,prev=b.points.at(-1)
        for(const pt of b.points){
          base=Math.max(base,this.land.base(pt[0],pt[1]))
          // drawBuilding deliberately skips degenerate edges.
          if(len2(pt[0]-prev[0],pt[1]-prev[1])<.12)base=Infinity
          prev=pt
        }
        span=[base,this.land.base(b.cx,b.cz)+(b.alero??b.height-(b.rise||0))-.4]
        this.spans.set(b,span)
      }
      const low=y-span[0],high=span[1]-y
      if(low<.12 || high<.12)continue
      let first=Infinity,last=-Infinity,far=0
      for(const pt of b.points){
        const dx=pt[0]-x,dz=pt[1]-z
        const angle=Math.atan2(dz*u-dx*v,dx*u+dz*v)
        first=Math.min(first,angle)
        last=Math.max(last,angle)
        far=Math.max(far,dx*dx+dz*dz)
      }
      if(last-first>=Math.PI-.03 || far>125**2)continue
      const anchor=Math.atan2(v,u)
      const begin=Math.ceil((first+anchor)*radToCell+.002)
      const end=Math.floor((last+anchor)*radToCell-.002)
      const depth=Math.sqrt(far)+.25
      for(let i=begin;i<end;i++){
        const j=i&mask
        if(depth>=this.depth[j])continue
        this.depth[j]=depth
        this.above[j]=high/depth
        this.below[j]=low/depth
        this.active=true
      }
    }
  }
  hidden(box){
    const dx=box[0]-this.eye[0],dz=box[2]-this.eye[2]
    const d=len2(dx,dz),r=len2(box[3],box[5]),near=d-r
    if(near<28)return false
    const dy=box[1]-this.eye[1]
    const up=(dy+box[4]+.08)/near,down=(box[4]-dy+.08)/near
    const angle=Math.atan2(dz,dx),radius=Math.asin(r/d)
    const begin=Math.floor((angle-radius)*radToCell)
    const end=Math.floor((angle+radius)*radToCell)
    for(let i=begin;i<=end;i++){
      const j=i&mask
      if(this.depth[j]>=near || this.above[j]<up || this.below[j]<down)return false
    }
    return true
  }
  filter(list){
    this.settle()
    if(!this.active)return
    let write=0
    for(const obj of list){
      if(!obj.hidden && obj.box && this.hidden(obj.box)){
        // A wall that cannot be seen can still cast a shadow in the street.
        // Tampoco se pierde lo que dibuja la cascada de sombras lejanas.
        if(!obj.cast && !obj.still)continue
        obj.hidden=true
      }
      list[write++]=obj
    }
    list.length=write
  }
}
