import { bounds } from './math.js'

// Entre los ramales de un nudo quedan a veces restos de acera menores que
// una losa de paso, rodeados de calzada por todos lados. Se asfaltan. Se
// conservan las isletas mayores, los refugios peatonales y las que tienen
// un poste, una señal o cualquier otro objeto.
const PASO=.3,ALCANCE=9,MINIMA=2.5
const nudos=new WeakMap()

const dentro=(e,x,z,r)=>{
  const u=x-e.a[0],v=z-e.a[1],t=Math.max(0,Math.min(e.len,u*e.dx+v*e.dz))
  return (u-t*e.dx)**2+(v-t*e.dz)**2<=r*r
}
// Contorno convexo, ampliado para solapar un poco con las calzadas.
function contorno(celdas){
  const pts=[]
  const m=PASO*.5+.2
  for(const [x,z] of celdas)for(const s of [-m,m])for(const t of [-m,m])pts.push([x+s,z+t])
  pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  const cadena=lista=>{
    const r=[]
    for(const p of lista){
      while(r.length>1){
        const a=r[r.length-2],b=r[r.length-1]
        if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>1e-9)break
        r.pop()
      }
      r.push(p)
    }
    r.pop()
    return r
  }
  return [...cadena(pts),...cadena(pts.reverse())]
}

export function isletas(city,node){
  if(!node.junction)return []
  if(nudos.has(node))return nudos.get(node)
  const lista=[],[cx,cz]=node.p
  nudos.set(node,lista)
  const vias=[],pasos=[]
  for(const e of city.net.grid.rect(cx-ALCANCE,cz-ALCANCE,cx+ALCANCE,cz+ALCANCE)){
    if(e.vado)return lista
    const grupo=e.road.foot?pasos:vias
    grupo.push(e)
  }
  // La malla parte del origen para que dos nudos vecinos den lo mismo.
  const i0=Math.ceil((cx-ALCANCE)/PASO),j0=Math.ceil((cz-ALCANCE)/PASO),n=Math.floor(2*ALCANCE/PASO)
  const vista=new Uint8Array(n*n)
  for(const e of vias){
    const {a,b,len,dx,dz}=e,w=e.road.width*.5,r=w*w
    const inicio=Math.max(0,Math.ceil((Math.min(a[0],b[0])-w)/PASO)-i0)
    const i1=Math.min(n-1,Math.floor((Math.max(a[0],b[0])+w)/PASO)-i0)
    const j1=Math.min(n-1,Math.floor((Math.max(a[1],b[1])+w)/PASO)-j0)
    for(let j=Math.max(0,Math.ceil((Math.min(a[1],b[1])-w)/PASO)-j0);j<=j1;j++){
      const v=(j0+j)*PASO-a[1]
      for(let i=inicio;i<=i1;i++){
        if(vista[j*n+i])continue
        const u=(i0+i)*PASO-a[0],t=Math.max(0,Math.min(len,u*dx+v*dz))
        if((u-t*dx)**2+(v-t*dz)**2<=r)vista[j*n+i]=1
      }
    }
  }
  // Solo las isletas interiores y pequeñas necesitan coordenadas.
  // Al descartar una zona hay que terminar de marcarla en la misma visita.
  const pila=[],grupo=[]
  const visitar=k=>{
    if(!vista[k]){vista[k]=1;pila.push(k)}
  }
  for(let k=0;k<n*n;k++){
    if(vista[k])continue
    grupo.length=0
    let descartada=false
    visitar(k)
    while(pila.length){
      const q=pila.pop(),i=q%n,j=(q-i)/n
      if(!i || !j || i===n-1 || j===n-1){descartada=true;continue}
      if(!descartada){
        grupo.push(q)
        if(grupo.length*PASO*PASO>MINIMA)descartada=true
      }
      visitar(q-1);visitar(q+1);visitar(q-n);visitar(q+n)
    }
    if(descartada)continue
    const celdas=grupo.map(q=>[(i0+q%n)*PASO,(j0+Math.floor(q/n))*PASO])
    if(celdas.some(([x,z])=>pasos.some(e=>dentro(e,x,z,e.road.width*.5+.3)) || city.objectAt(x,z,.1)))continue
    const puntos=contorno(celdas)
    lista.push({...bounds(puntos),puntos,area:celdas.length*PASO*PASO,lines:puntos.map((a,i)=>{
      const b=puntos[(i+1)%puntos.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[1]-a[1])/l,z=(a[0]-b[0])/l
      return [x,z,x*a[0]+z*a[1]]
    })})
  }
  return lista
}

// Los peatones y las ruedas pisan la misma cota que se dibuja.
export function asfaltada(city,x,z){
  for(const e of city.net.grid.cell(x,z)){
    if(e.road.foot)continue
    for(const node of [e.from,e.to]){
      if(!node.junction || Math.abs(x-node.p[0])>ALCANCE || Math.abs(z-node.p[1])>ALCANCE)continue
      for(const q of isletas(city,node))
        if(x>=q.x0 && x<=q.x1 && z>=q.z0 && z<=q.z1 && q.lines.every(([a,b,k])=>a*x+b*z<=k))return true
    }
  }
  return false
}
