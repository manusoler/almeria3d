import { mix,normal } from './math.js'
import { outerKerb } from './aceras.js'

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

const dist=([x,z,k],p)=>x*p[0]+z*p[2]-k
function subtract(poly,lines,result){
  for(const l of lines){
    let outside=true
    for(const p of poly)if(dist(l,p)<0){outside=false;break}
    if(outside){result.push(poly);return}
  }
  for(const l of lines){
    let outer=null,inner=null,a=poly.at(-1),d=dist(l,a)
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

export function clipKerbs(mesh,net,e,start,end,reach){
  const [x,z]=e.a,{dx,dz}=e
  const xa=x+dx*start,za=z+dz*start,xb=x+dx*end,zb=z+dz*end
  const near=net.grid.rect(Math.min(xa,xb)-reach,Math.min(za,zb)-reach,Math.max(xa,xb)+reach,Math.max(za,zb)+reach)
  const roads=[]
  for(const q of near){
    if(q===e || q.road.foot && !q.plataforma || q.road.bridge!==e.road.bridge && (q.road.bridge || e.road.bridge))continue
    if(!e.rambla && (q.rambla || q.orbera && !e.orbera) &&
      (q.from===e.from || q.from===e.to || q.to===e.from || q.to===e.to)){
      const borde=aceraPrincipal(q)
      if(borde)roads.push(borde)
    }
    const l=q.a[0]-x,v=q.a[1]-z,m=q.b[0]-x,t=q.b[1]-z
    const s=l*dx+v*dz,h=m*dx+t*dz,r=(q.plataforma||q.road.width*.5)+.07
    if(Math.max(s,h)+r<start || Math.min(s,h)-r>end)continue
    const u=v*dx-l*dz,w=t*dx-m*dz
    if(Math.min(u,w)>reach+r || Math.max(u,w)<-reach-r)continue
    if(Math.abs(dx*q.dx+dz*q.dz)>.9997 && Math.max(Math.abs(u),Math.abs(w))+r<e.road.width*.5+.13)continue
    roads.push({x0:Math.min(q.a[0],q.b[0])-r,x1:Math.max(q.a[0],q.b[0])+r,z0:Math.min(q.a[1],q.b[1])-r,z1:Math.max(q.a[1],q.b[1])+r,lines:outline(q)})
  }
  if(!roads.length)return null
  return (a,b,c,d,col,mat,uv,n,scale=3.8)=>{
    const x0=Math.min(a[0],b[0],c[0],d[0]),x1=Math.max(a[0],b[0],c[0],d[0])
    const z0=Math.min(a[2],b[2],c[2],d[2]),z1=Math.max(a[2],b[2],c[2],d[2])
    let pieces
    for(const road of roads){
      if(x0>road.x1 || z0>road.z1 || x1<road.x0 || z1<road.z0)continue
      if(road.lines.some(l=>dist(l,a)>=0 && dist(l,b)>=0 && dist(l,c)>=0 && dist(l,d)>=0))continue
      if(!pieces){
        const uvp=(p,i,j)=>[...p,uv?uv[i]:p[0]/scale,uv?uv[j]:p[2]/scale]
        pieces=[[uvp(a,0,3),uvp(b,2,3),uvp(c,2,1),uvp(d,0,1)]]
      }
      const result=[]
      for(const poly of pieces)subtract(poly,road.lines,result)
      if(!result.length)return true
      pieces=result
    }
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
