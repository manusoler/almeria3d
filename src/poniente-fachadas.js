import { along, area, distance, offset, pose } from './math.js'
import { M } from './mesh.js'

// Los puntos de las fachadas se miden desde el centro del paño a pie
// de calle. La misma huella sirve para el modelo, la cámara y el tráfico.
export function parcela(city,x,z,name){
  return city.blocks.cell(x,z).find(b=>!b.modelled && !b.modelo && !b.monument &&
    !b.minHeight && !b.passages && !b.holes && !b.facades?.size &&
    b.name===name && Math.hypot(b.cx-x,b.cz-z)<.15)
}

export function fachada(city,a,b){
  const [x,z]=along(a,b,.5),yaw=Math.atan2(b[1]-a[1],b[0]-a[0])
  const p=(u,v)=>offset([x,z],u,v,yaw)
  const y=city.land.base(x,z)
  return {x,z,y,yaw,p,w:distance(a,b)}
}

// El encuentro de cada muro con la calle sigue la pendiente. Los aleros
// están a la misma cota aunque los portales se abran a distinta altura.
export function paredes(m,city,b,top,paint,draw){
  const points=area(b.points)>0?b.points.slice().reverse():b.points
  for(const [i,a] of points.entries()){
    const q=points[(i+1)%points.length],w=distance(a,q)
    if(w<.05)continue
    const front=fachada(city,a,q)
    const {x,z,y,yaw}=front
    const floor=u=>city.land.base(...front.p(u,0))-y
    m.at(pose(x,y,z,yaw),()=>{
      const n=Math.ceil(w/4.5)
      for(let j=0;j<n;j++){
        const l=w*(j/n-.5),r=l+w/n,h=top-y
        m.quad([l,floor(l)-.5,0],[r,floor(r)-.5,0],[r,h,0],[l,h,0],paint,M.plaster,
          [l/4,0,r/4,h/4],[0,0,1],[.74,.74,1,1])
      }
      draw(front,floor)
    })
  }
}

// Arco con intradós y trasdós, abierto también por detrás cuando lleva
// una campana. El relleno del tímpano puede ser madera o vidrio.
export function arco(m,x,y,z,r,thick,depth,c,fill=null,n=16){
  const pt=(j,d,t)=>[x+Math.cos(j*Math.PI/n)*d,y+Math.sin(j*Math.PI/n)*d,z-t]
  for(let i=0;i<n;i++){
    const a=pt(i,r,0),b=pt(i+1,r,0),u=pt(i,r+thick,0),v=pt(i+1,r+thick,0)
    const k=pt(i,r,depth),l=pt(i+1,r,depth)
    m.quad(a,u,v,b,c,M.plaster)
    m.quad(a,b,l,k,c,M.plaster)
    m.quad(u,pt(i,r+thick,depth),pt(i+1,r+thick,depth),v,c,M.plaster)
    if(fill!=null)m.tri([x,y,z-depth],k,l,fill,M.plaster)
  }
}
