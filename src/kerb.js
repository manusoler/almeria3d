import { mix,normal } from './math.js'
import { M } from './mesh.js'
import { outerKerb } from './aceras.js'
import { isPaseo } from './paseo.js'

// The mapped arms of a junction often consist of several tiny segments.
// A fixed setback from the last node can leave a strip of kerb cutting
// through the next lane. Subtract the actual road surface from the raised
// pavement. Keep UVs and heights continuous along the clipped edges.
const outlines=new WeakMap()
function outline(q){
  if(outlines.has(q))return outlines.get(q)
  const {a,b,dx,dz}=q,r=(q.plataforma||q.road.width*.5)+.013
  const lines=[]
  const edge=(x,z,p)=>lines.push([x,z,x*p[0]+z*p[1]+r])
  edge(-dz,dx,a)
  edge(dz,-dx,a)
  for(const [p,s] of [[a,-1],[b,1]]){
    // Los cruces peatonales quedan enrasados. El límite es el mismo
    // bisel de las losas, sin prolongar un arco en los dos extremos.
    if(q.plataforma){
      const k=(s<0?q.cutStart:q.cutEnd)||0
      const x=s*(dx+k*dz),z=s*(dz-k*dx)
      lines.push([x,z,x*p[0]+z*p[1]+.013-((s<0?q.inicio:q.fin)||0)])
      continue
    }
    edge(dx*s,dz*s,p)
    for(const angle of [Math.PI/8,Math.PI/4,Math.PI*3/8]){
      const f=Math.cos(angle)*s,g=Math.sin(angle)
      edge(dx*f-dz*g,dz*f+dx*g,p)
      edge(dx*f+dz*g,dz*f-dx*g,p)
    }
  }
  outlines.set(q,lines)
  return lines
}
// En los cruces de la Rambla y Orberá el enlosado ancho llega hasta
// las fachadas. Recortar las losas de las calles laterales contra el
// mismo rectángulo que usa roadMesh, dejando el hueco de la calzada.
const rango=q=>q.rambla?2:q.orbera?1:0
const aceras=new WeakMap()
function aceraPrincipal(q){
  if(aceras.has(q))return aceras.get(q)
  const {a,b,dx,dz,from,to}=q
  const inicio=from.junction?from.radius+1:0,fin=q.len-(to.junction?to.radius+1:0)
  if(fin-inicio<.1)return
  const izq=outerKerb(q,-1),der=outerKerb(q,1),r=Math.max(izq,der)
  const t=a[0]*dx+a[1]*dz,u=a[1]*dx-a[0]*dz
  const borde={x0:Math.min(a[0],b[0])-r,x1:Math.max(a[0],b[0])+r,
    z0:Math.min(a[1],b[1])-r,z1:Math.max(a[1],b[1])+r,lines:[
      [dx,dz,t+fin],[-dx,-dz,-t-inicio],[-dz,dx,u+der],[dz,-dx,-u+izq]
    ]}
  aceras.set(q,borde)
  return borde
}

// Rectángulos de acera que dibuja una vía. Se descuentan los retranqueos
// de los cruces y el hueco de los aparcamientos en línea.
const pavimentos=new WeakMap()
function losas(q,parking){
  if(pavimentos.has(q))return pavimentos.get(q)
  const {a,dx,dz,road}=q,w=road.width*.5,lista=[]
  const lo=q.from?.junction?q.from.radius+1:0,hi=q.len-(q.to?.junction?q.to.radius+1:0)
  const bays=parking?.get(q.id)
  for(const s of [-1,1]){
    const nx=-dz*s,nz=dx*s,n=a[0]*nx+a[1]*nz,t=a[0]*dx+a[1]*dz,fin=outerKerb(q,s)-.01
    const losa=(d0,d1,u)=>{
      if(d1-d0<.1 || fin-u<.1)return
      const xs=[],zs=[]
      for(const d of [d0,d1])for(const v of [u,fin]){xs.push(a[0]+dx*d+nx*v);zs.push(a[1]+dz*d+nz*v)}
      lista.push({x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs),
        lines:[[nx,nz,n+fin],[-nx,-nz,-n-u],[dx,dz,t+d1],[-dx,-dz,-t-d0]]})
    }
    let cursor=lo
    if(bays)for(const bay of bays){
      if(bay.s!==s || bay.start>=hi || bay.end<=lo)continue
      const l=Math.max(bay.start,lo),r=Math.min(bay.end,hi)
      losa(cursor,l,w);losa(l,r,w+(bay.taxi||bay.depth||2.29))
      cursor=r
    }
    losa(cursor,hi,w)
  }
  pavimentos.set(q,lista)
  return lista
}
const dist=(line,p)=>line[0]*p[0]+line[1]*p[2]-line[2]
function subtract(poly,lines,result){
  for(const l of lines){
    let outside=true
    for(const p of poly)if(dist(l,p)<0){outside=false;break}
    if(outside){result.push(poly);return}
  }
  for(const l of lines){
    // La mayoría de los lados del cruce dejan la pieza entera dentro.
    // Conservar sus vértices y sus UV hasta que un lado la corte.
    let j=0
    while(j<poly.length && dist(l,poly[j])<0)j++
    if(j===poly.length)continue
    let outer=null,inner=null,a=poly[poly.length-1],d=dist(l,a)
    for(const b of poly){
      const t=dist(l,b)
      if((d<0)!==(t<0)){
        const k=d/(d-t)
        const p=[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k),mix(a[3],b[3],k),mix(a[4],b[4],k)]
        ;(outer??=[]).push(p)
        ;(inner??=[]).push(p)
      }
      if(t>=0)(outer??=[]).push(b)
      else (inner??=[]).push(b)
      a=b;d=t
    }
    if(outer?.length>=3)result.push(outer)
    if(!inner || inner.length<3)return
    poly=inner
  }
}

export function clipKerbs(mesh,net,e,start,end,reach,parking=null,restos=null){
  const [x,z]=e.a,{dx,dz}=e
  const xa=x+dx*start,za=z+dz*start,xb=x+dx*end,zb=z+dz*end
  const x0=Math.min(xa,xb)-reach,x1=Math.max(xa,xb)+reach,z0=Math.min(za,zb)-reach,z1=Math.max(za,zb)+reach
  const near=net.grid.rect(x0,z0,x1,z1)
  // Donde se solapan dos aceras de losa manda la vía más ancha.
  const roads=[],aceras=[]
  for(const q of near){
    // Sólo los vados tienen cota propia. Los demás pasos comparten rasante.
    if(q===e || q.road.foot && !q.plataforma || q.vado && e.road.bridge)continue
    const unidas=q.from===e.from || q.from===e.to || q.to===e.from || q.to===e.to
    const jerarquia=unidas?rango(q)-rango(e):0
    if(jerarquia>0){
      const borde=aceraPrincipal(q)
      if(borde)roads.push(borde)
    }else if(parking && !q.road.parking && !q.vado && !isPaseo(q.road) && !q.road.foot && !q.plataforma &&
      !q.bocacalleReyes && !q.sanLeonardo && (Math.abs(dx*q.dx+dz*q.dz)<.97 || !unidas || (q.from===e.from || q.to===e.from?e.from:e.to).junction)){
      const manda=!jerarquia && (q.road.width===e.road.width?q.id<e.id:q.road.width>e.road.width)
      for(const losa of losas(q,parking))
        if(losa.x0<=x1 && losa.x1>=x0 && losa.z0<=z1 && losa.z1>=z0)aceras.push({losa,manda})
    }
    const l=q.a[0]-x,v=q.a[1]-z,m=q.b[0]-x,t=q.b[1]-z
    const s=l*dx+v*dz,h=m*dx+t*dz,r=(q.plataforma||q.road.width*.5)+.07
    if(Math.max(s,h)+r<start || Math.min(s,h)-r>end)continue
    const u=v*dx-l*dz,w=t*dx-m*dz
    if(Math.min(u,w)>reach+r || Math.max(u,w)<-reach-r)continue
    if(Math.abs(dx*q.dx+dz*q.dz)>.9997 && Math.max(Math.abs(u),Math.abs(w))+r<e.road.width*.5+.13)continue
    roads.push({x0:Math.min(q.a[0],q.b[0])-r,x1:Math.max(q.a[0],q.b[0])+r,z0:Math.min(q.a[1],q.b[1])-r,z1:Math.max(q.a[1],q.b[1])+r,lines:outline(q)})
  }
  // Restos de acera aislados en un cruce, que se dibujan como calzada.
  if(restos){
    const nudos=new Set([e.from,e.to])
    for(const q of near){nudos.add(q.from);nudos.add(q.to)}
    for(const n of nudos)for(const r of restos(n))
      if(r.x0<=x1 && r.x1>=x0 && r.z0<=z1 && r.z1>=z0)roads.push(r)
  }
  if(!roads.length && !aceras.length)return null
  // «capa» distingue la losa (1) y el bisel exterior (2) del bordillo.
  return (a,b,c,d,col,mat,uv,n,scale=3.8,capa=0)=>{
    const x0=Math.min(a[0],b[0],c[0],d[0]),x1=Math.max(a[0],b[0],c[0],d[0])
    const z0=Math.min(a[2],b[2],c[2],d[2]),z1=Math.max(a[2],b[2],c[2],d[2])
    let pieces
    const recorta=road=>{
      if(x0>road.x1 || z0>road.z1 || x1<road.x0 || z1<road.z0)return false
      for(const l of road.lines)if(dist(l,a)>=0 && dist(l,b)>=0 && dist(l,c)>=0 && dist(l,d)>=0)return false
      if(!pieces){
        const uvp=(p,i,j)=>[p[0],p[1],p[2],uv?uv[i]:p[0]/scale,uv?uv[j]:p[2]/scale]
        pieces=[[uvp(a,0,3),uvp(b,2,3),uvp(c,2,1),uvp(d,0,1)]]
      }
      const result=[]
      for(const poly of pieces)subtract(poly,road.lines,result)
      pieces=result
      return !result.length
    }
    for(const road of roads)if(recorta(road))return true
    if(capa===2 || capa===1 && mat===M.paving)
      for(const {losa,manda} of aceras)if((manda || capa===2) && recorta(losa))return true
    if(!pieces)return false
    const direction=n||normal(a,b,d)
    for(const poly of pieces){
      const k=mesh.n
      for(const p of poly)mesh.vertex(p,direction,col,mat,p[3],p[4])
      for(let j=2;j<poly.length;j++)mesh.index(k,k+j-1,k+j)
    }
    return true
  }
}

// La base redonda de un nudo queda justo debajo de la calzada. En una ladera
// sus triángulos unen puntos a distinta cota y la cruzarían por arriba. Se
// les quita la parte que tapa el asfalto, menos un solape de 10 cm.
const SOLAPE=.1
export function clipBase(net,node,reach){
  const [x,z]=node.p,vias=[]
  for(const q of net.grid.rect(x-reach,z-reach,x+reach,z+reach)){
    const unida=q.from===node || q.to===node
    if(q.road.foot || q.vado || q.road.parking || q.road.bridge && !unida)continue
    vias.push(outline(q).map(([a,b,k])=>[a,b,k-SOLAPE]))
  }
  return vertices=>{
    let pieces=[vertices]
    for(const lines of vias){
      if(lines.some(l=>vertices.every(p=>dist(l,p)>=0)))continue
      const result=[]
      for(const poly of pieces)subtract(poly,lines,result)
      pieces=result
      if(!pieces.length)return
    }
    return pieces
  }
}
