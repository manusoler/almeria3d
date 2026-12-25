import { area, bounds, Grid, inside } from './math.js'
import { SURFACE } from './terrain.js'

// El mapa de alturas y la física siguen usando la cuadrícula original.
// En los límites de un jardín, una pista o una explanada se reparte el mismo
// par de triángulos entre los acabados que hay a cada lado del contorno.
export function recortable(type){
  return type===SURFACE.park || type===SURFACE.plaza || type===SURFACE.pitch ||
    type===SURFACE.parking || type===SURFACE.fields
}

export function* parcelasVerdes(city,size){
  if(!city.survey && city.map.source!=='local')return
  const grid=city.parterres=new Grid(size)
  const insertar=(points,type)=>{
    if(!recortable(type) || points.length<3)return
    const box=bounds(points)
    grid.insert({box,points,type,surface:area(points)},box,2)
  }
  let count=0
  for(const {kind,points} of city.map.areas){
    insertar(points,SURFACE[kind])
    if(++count%256===0)yield
  }
  for(const {points,type} of city.land.parcelas||[])insertar(points,type)
}

// Solo se recortan las celdas que atraviesa una arista. El margen abarca
// el medio metro de desfase entre el origen del plano y el de las teselas.
export function contornos(areas,x,z,n,step){
  if(!areas?.length)return
  const lines=new Array(n*n)
  for(const {points} of areas){
    let [a,b]=points.at(-1)
    for(const [u,v] of points){
      const dx=u-a,dz=v-b
      const lo=Math.max(0,Math.floor((Math.min(b,v)-z-1)/step))
      const hi=Math.min(n-1,Math.floor((Math.max(b,v)-z+1)/step))
      const edge={a,b,dx,dz,x0:Math.min(a,u),x1:Math.max(a,u),z0:Math.min(b,v),z1:Math.max(b,v)}
      for(let j=lo;j<=hi;j++){
        const row=z+step*j
        let l=a,r=u
        if(dz){
          const xAt=h=>a+dx*Math.max(0,Math.min(1,(h-b)/dz))
          l=xAt(row-1)
          r=xAt(row+step+1)
        }
        const left=Math.max(0,Math.floor((Math.min(l,r)-x-1)/step))
        const right=Math.min(n-1,Math.floor((Math.max(l,r)-x+1)/step))
        for(let i=left;i<=right;i++){
          const t=x+step*i
          const k=i+j*n
          // La arista no cruza esta celda pero puede cambiar su material.
          const side=(t+step*.5-a)*dz-(row+step*.5-b)*dx
          if(t>=edge.x1 || t+step<=edge.x0 || row>=edge.z1 || row+step<=edge.z0 ||
              Math.abs(side)>=(Math.abs(dx)+Math.abs(dz))*step*.5){
            lines[k]??=[]
          }else if(dx || dz)(lines[k]??=[]).push(edge)
        }
      }
      a=u;b=v
    }
  }
  return lines
}

export function acabado(areas,x,z,base){
  // Igual que Terrain.paint, la última superficie manda si hay solape.
  for(let i=areas.length-1;i>=0;i--){
    const {box,points,type}=areas[i]
    if(x>=box.x0 && x<=box.x1 && z>=box.z0 && z<=box.z1 && inside(x,z,points))return type
  }
  return base
}

function cortar(face,{a,b,dx,dz}){
  const tol=(Math.abs(dx)+Math.abs(dz))*1e-8
  const side=p=>{
    const d=(p[0]-a)*dz-(p[2]-b)*dx
    return Math.abs(d)<tol?0:d
  }
  let start=face.at(-1),s=side(start)
  let negative=false,positive=false
  const left=[],right=[]
  for(const end of face){
    const d=side(end)
    if(d*s<0){
      const t=s/(s-d)
      const shared=[start[0]+t*(end[0]-start[0]),start[1]+t*(end[1]-start[1]),start[2]+t*(end[2]-start[2])]
      left.push(shared)
      right.push(shared)
    }
    if(d<0)negative=true
    if(d>0)positive=true
    if(d<=0)left.push(end)
    if(d>=0)right.push(end)
    start=end
    s=d
  }
  return negative && positive?[left,right]:null
}

export function recortaSuelo(m,cell,edges,areas,base,normal,styles){
  // Se conserva la diagonal y se interpola la Y de cada vértice nuevo.
  // Los cortes son convexos incluso en polígonos cóncavos o anidados.
  const pieces=[[cell[0],cell[1],cell[2]],[cell[2],cell[3],cell[0]]]
  for(const edge of edges){
    for(let i=pieces.length-1;i>=0;i--){
      const pair=cortar(pieces[i],edge)
      if(pair){
        pieces[i]=pair[0]
        pieces.push(pair[1])
      }
    }
  }
  for(const p of pieces){
    let x=0,z=0
    for(const point of p){x+=point[0];z+=point[2]}
    const [paint,kind,s]=styles[acabado(areas,x/p.length,z/p.length,base)]
    const first=m.n
    for(const v of p)m.vertex(v,normal,paint,kind,v[0]/s,v[2]/s)
    for(let k=2;k<p.length;k++)m.index(first,first+k-1,first+k)
  }
}
