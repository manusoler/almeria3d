import { Grid, bounds, clamp, mix, smooth } from './math.js'
import { sidewalk } from './aceras.js'

const DESNIVEL=3
// Cut a narrow, level bed across the hillside for drivable streets. Shared
// junctions must have exactly the same elevation in every approach. Beyond
// the kerb, gradually return to the surrounding terrain.
export class StreetGrades {
  constructor(edges,land){
    if(edges)for(const _ of this.build(edges,land)){}
  }
  // Staged construction: the loader yields between batches of streets.
  *build(edges,land,nivelPista){
    const grid=this.grid=new Grid(19)
    const nodes=new Map(),lines=[]
    const anchos=!nivelPista && land.heights?.mdt?[]:null
    const level=nivelPista||((x,z)=>land.base(x,z))
    const get=n=>{
      if(!nodes.has(n))nodes.set(n,{h:level(...n.p)})
      return nodes.get(n)
    }
    for(const e of edges){
      if(e.id%1024===1023)yield
      if(!nivelPista && (e.road.foot || e.road.hw==='track' || e.vado))continue
      if(!nivelPista && !land.heights && (Math.min(e.a[0],e.b[0])>85 || Math.min(e.a[1],e.b[1])>1600))continue
      const n=Math.max(1,Math.ceil(e.len/(nivelPista?3.6:9.6)))
      const step=e.len/n,profile=new Array(n+1)
      profile[0]=get(e.from)
      for(let i=1;i<n;i++)profile[i]={h:level(e.a[0]+step*i*e.dx,e.a[1]+step*i*e.dz)}
      profile[n]=get(e.to)
      // Cada apoyo de una rueda o un pie consulta la rasante. Conservar
      // en el perfil los datos geométricos que necesita para calcularla.
      const {a,dx,dz,len}=e
      const paved=e.road.width*.5+1.87,borde=e.road.width*.5+sidewalk(e.road)
      const line={a,dx,dz,len,profile,step,paved,limit:step*(e.road.major?.093:.143)}
      lines.push(line)
      anchos?.push(borde)
      grid.insert(line,bounds([a,e.b]),Math.max(paved+10,borde+10.1))
    }
    this.lines=lines
    yield
    yield* this.relax()
    if(anchos)yield* this.ensanchar(level,anchos)
  }
  // En un desmonte o un terraplén la explanación abarca la acera entera.
  // La calzada, el dibujo y los peatones leen después la misma cota.
  *ensanchar(level,anchos){
    let count=0
    for(const line of this.lines){
      const borde=anchos[count++]
      if(count%1024===0)yield
      const {a,dx,dz,profile,step}=line
      if(borde+.1<=line.paved)continue
      const u=dz*borde,v=dx*borde
      for(let i=0;i<profile.length;i++){
        const x=a[0]+step*i*dx,z=a[1]+step*i*dz,h=profile[i].h
        if(Math.abs(level(x+u,z-v)-h)>DESNIVEL || Math.abs(level(x-u,z+v)-h)>DESNIVEL){
          line.paved=borde+.1
          break
        }
      }
    }
  }
  *relax(){
    const lines=this.lines
    // Approach the grade limit from both directions without introducing
    // discontinuities at nodes. Do not change the natural slope of streets
    // that are already within the limits.
    for(let i=0;i<38;i++){
      if(i%3===2)yield
      for(const {profile,limit} of lines){
        const n=profile.length-1
        for(let j=0;j<n;j++){
          const k=i%2?n-1-j:j,a=profile[k],b=profile[k+1]
          const d=b.h-a.h
          if(Math.abs(d)<limit)continue
          const rise=(d-Math.sign(d)*limit)*.78
          a.h+=rise;b.h-=rise
        }
      }
    }
  }
  // Landmarks level plots, some of which extend to the kerb. Sample the
  // new profile once at each shared axial point, enforce longitudinal grade
  // limits again and let that profile govern the full paved width. Otherwise
  // the two sides of the same lane could inherit two different land heights.
  finish(land){for(const _ of this.finishing(land)){}}
  // The same work in stages, so that the loader can yield between them.
  *finishing(land){
    if(this.ready)return
    if(!land.heights?.mdt){
      this.freeze()
      return
    }
    const affected=new Set()
    let count=0
    for(const line of this.lines){
      const {a,dx,dz,profile,step}=line
      if(++count%2048===0)yield
      for(let i=0;i<profile.length;i++){
        const point=profile[i]
        // Solo los extremos se comparten entre tramos. Cada muestra
        // interior se crea una vez en build y pertenece a una sola vía.
        const compartido=i===0 || i===profile.length-1
        if(compartido && affected.has(point))continue
        const x=a[0]+step*i*dx,z=a[1]+step*i*dz
        if(!land.pads.cells.has(land.pads.key(x,z)))continue
        point.h=land.padAt(x,z,point.h)
        if(compartido)affected.add(point)
      }
    }
    yield
    yield* this.relax()
    yield
    yield* this.matchLevels()
    this.freeze()
    this.ready=true
  }
  // Mientras se nivelan, los tramos comparten un objeto por cruce. Al
  // terminar basta la cota de cada muestra: ocho bytes en una sola tabla
  // en vez de un objeto por muestra.
  freeze(){
    if(this.heights)return
    let total=0
    for(const line of this.lines)total+=line.profile.length
    const heights=this.heights=new Float64Array(total)
    let next=0
    for(const line of this.lines){
      line.first=next
      line.samples=line.profile.length
      for(const point of line.profile)heights[next++]=point.h
      line.profile=null
    }
  }
  // Las calzadas separadas no comparten nodos. En laderas, limitar la
  // diferencia de altura a través de la mediana evita saltos entre vías.
  // Los tramos elevados tienen su propio tablero.
  *levelPairs(){
    const bins=new Map(),seen=new Set(),pairs=[],limits=[]
    let count=0
    for(const line of this.lines){
      const {a,dx,dz,profile,step}=line
      if(++count%2048===0)yield
      for(let i=0;i<profile.length;i++){
        const point=profile[i]
        if(i===0 || i===profile.length-1){
          if(seen.has(point))continue
          seen.add(point)
        }
        const x=a[0]+step*i*dx,z=a[1]+step*i*dz
        const k=Math.floor(x/11)+4096*Math.floor(z/11)
        for(let l=k-4096;l<=k+4096;l+=4096)for(let j=l-1;j<=l+1;j++){
          for(let node=bins.get(j);node;node=node.next){
            const u=x-node.x,v=z-node.z
            const d2=u*u+v*v
            if(d2>=121 || node.line===line)continue
            const d=Math.sqrt(d2)
            const limit=.11+.081*d
            if(Math.abs(node.point.h-point.h)>limit*.51 || x< -1650 || z< -2700){
              pairs.push(point,node.point)
              limits.push(limit)
            }
          }
        }
        // Enlazar las muestras en vez de reservar un array por celda.
        // Añadir por la cola conserva el orden de los ajustes.
        const first=bins.get(k),node={x,z,line,point,next:null,last:null}
        if(first){
          const tail=first.last||first
          tail.next=node
          first.last=node
        }else bins.set(k,node)
      }
    }
    return {pairs,limits}
  }
  *matchLevels(){
    // Solo las parejas de puntos y sus límites intervienen en las 55
    // pasadas. Soltar antes el índice espacial usado para encontrarlas.
    const {pairs,limits}=yield* this.levelPairs()
    // Alternar el ajuste entre calzadas y el longitudinal conserva
    // la altura media de cada pareja incluso en curvas cerradas.
    yield
    for(let i=0;i<55;i++){
      if(i%3===2)yield
      for(let j=0;j<limits.length;j++){
        const a=pairs[2*j],b=pairs[2*j+1],limit=limits[j]
        const d=b.h-a.h
        if(Math.abs(d)<limit)continue
        const u=(d-Math.sign(d)*limit)*.528
        a.h+=u;b.h-=u
      }
      for(const {profile,limit} of this.lines){
        const n=profile.length-1
        for(let j=0;j<n;j++){
          const a=profile[j],b=profile[j+1]
          const d=b.h-a.h
          if(Math.abs(d)<limit)continue
          const u=(d-Math.sign(d)*limit)*.672
          a.h+=u;b.h-=u
        }
      }
    }
  }
  height(x,z,h){
    const lines=this.grid.cell(x,z)
    let w=0,sum=0,blend=0
    for(const line of lines){
      const {a,dx,dz,len,paved}=line,extent=paved+10
      const u=x-a[0],v=z-a[1]
      const t=clamp(u*dx+v*dz,0,len)
      const rx=u-t*dx,rz=v-t*dz,d2=rx*rx+rz*rz
      if(d2>=extent*extent)continue
      const {profile,step}=line
      const factor=smooth(extent,paved,Math.sqrt(d2))
      const weight=factor/((13+d2)*(13+d2))
      if(profile){
        const k=Math.min(profile.length-2,Math.floor(t/step))
        sum+=mix(profile[k].h,profile[k+1].h,t/step-k)*weight
      }else{
        const k=line.first+Math.min(line.samples-2,Math.floor(t/step)),heights=this.heights
        sum+=mix(heights[k],heights[k+1],t/step-(k-line.first))*weight
      }
      w+=weight
      blend=Math.max(blend,factor)
    }
    return w?mix(h,sum/w,blend):h
  }
}
