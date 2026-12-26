import { M, UP } from './mesh.js'
import { along, bounds, distance, inside, len2, mix, offset } from './math.js'
import { pathLevel } from './cycleways.js'
import { sueloVado } from './channel.js'

// Suelo pisable que comparten peatones, bancos y aves fuera de los interiores.
export function walkLevel(city,x,z,anterior){
  if(city.map.source==='local' && Math.abs(x+299)<36 && z>=135 && z<=171)return city.land.base(x,z)-.024
  const stair=city.stepAt(x,z)
  if(stair!=null)return stair
  const hall=city.hallAt(x,z)
  if(hall && hall.floor!=null)return hall.y+hall.floor
  const track=city.track
  if(track && Math.abs(x-track.x)<120 && Math.abs(z-track.z)<120){
    const [u,v]=offset([0,0],x-track.x,z-track.z,-track.yaw)
    if(len2(u,Math.max(0,Math.abs(v)-42.195))<48.5)return track.y+.018
  }
  if(x>2080 && x<5260){
    const y=sueloVado(city,x,z,anterior)
    if(y!=null)return y
  }
  const h=pathLevel(city.net,x,z)
  // En las curvas del acantilado la ladera triangulada puede aflorar
  // sobre la acera. Donde queda por debajo, se pisa el pavimento.
  if(x<-1850 && z>195 && !city.net.surface(x,z,0)){
    const roca=city.land.triangleHeight(x,z)-.103
    return h==null?roca:Math.max(roca,city.land.base(x,z)+h)
  }
  if(h!=null)return city.land.base(x,z)+h
  return city.land.height(x,z)-.1
}

// Al terminar un jardín se conocen ya sus niveles. Solo se ajustan
// los objetos propios, sin modificar fachadas ni aceras del entorno.
export function settleGarden(city,first){
  for(const o of city.streetProps.slice(first)){
    if(o.type==='bench')city.solid(o.x,o.z,1.89,.553,o.yaw,.94)
    if(['tree','palm','lamp'].includes(o.type))o.y=walkLevel(city,o.x,o.z)
  }
}

// La superficie pisable sigue el mismo perfil que las baldosas o la tierra.
export function surface({city,p,a,h,y},path,level,gaps=[]){
  const {cx,cz,x0,x1,z0,z1}=bounds(path)
  city.addStep(...p(cx,cz),x1-x0,z1-z0,a,y,(u,v)=>{
    const x=cx+u,z=cz+v
    return inside(x,z,path) && !gaps.some(g=>inside(x,z,g))?h(x,z)+level:null
  })
}

// Fill the actual outline of a paved or planted area, including islands.
// Work in a site's local coordinates. Intersect each slab with the edges,
// then sample terrain on a grid so the surface follows grades and curbs.
export function paving(site,outline,paint,mat=M.tile,level=-.064,scale=4,gaps=[],meshSize=3.12){
  const heights=new Set(),edges=[]
  for(const path of [outline,...gaps]){
    let [x,z]=path.at(-1)
    for(const [u,v] of path){
      heights.add(v)
      if(Math.abs(v-z)>.0001){
        const slope=(u-x)/(v-z)
        edges.push({x,z,slope,low:Math.min(z,v),high:Math.max(z,v)})
      }
      x=u;z=v
    }
  }
  const {m,on}=site
  const rows=[...heights].sort((a,b)=>a-b)
  const point=(x,z)=>m.vertex(on(x,z,level),UP,paint,mat,x/scale,z/scale)
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],mid=(a+b)*.5
    const lines=edges.filter(e=>e.low<mid && e.high>mid)
      .map(e=>[e.x+e.slope*(a-e.z),e.x+e.slope*(b-e.z)])
      .sort((l,r)=>l[0]+l[1]-r[0]-r[1])
    for(let j=1;j<lines.length;j+=2){
      const [l0,l1]=lines[j-1],[r0,r1]=lines[j]
      const dx=Math.max(r0-l0,r1-l1)
      if(dx<.001)continue
      const nx=Math.ceil(dx/meshSize),nz=Math.max(1,Math.ceil(Math.hypot(Math.max(Math.abs(r0-r1),Math.abs(l0-l1)),b-a)/meshSize))
      for(let k=0;k<=nz;k++){
        const t=k/nz,l=mix(l0,l1,t),r=mix(r0,r1,t),z=mix(a,b,t)
        for(let q=0;q<=nx;q++){
          const index=point(mix(l,r,q/nx),z)
          if(k && q){
            const prev=index-nx-1
            if(r-l>.00001)m.index(index-1,index,prev)
            if(k!==1 || r0-l0>.00001)m.index(index-1,prev,prev-1)
          }
        }
      }
    }
  }
}

// A constant-width ribbon with bevel limits at sharp corners. Useful
// for the dark strips in the pedestrian esplanade and the garden edging.
export function ribbon(site,path,w,paint,mat=M.tile,level=-.035,closed=false,rise=0){
  const {m,on}=site,n=path.length,lanes=w>2?Math.ceil(w/1.4):1
  const span=(p,q)=>{
    const d=distance(p,q)
    return [(p[1]-q[1])/d,(q[0]-p[0])/d]
  }
  const pts=path.map((p,i)=>{
    const a=closed || i>0?span(path[(i+n-1)%n],p):span(p,path[1])
    const b=closed || i<n-1?span(p,path[(i+1)%n]):a
    const k=w*.5/Math.max(.38,1+a[0]*b[0]+a[1]*b[1])
    const u=k*(a[0]+b[0]),v=k*(a[1]+b[1])
    return [[p[0]+u,p[1]+v],[p[0]-u,p[1]-v]]
  })
  for(let i=1;i<(closed?n+1:n);i++){
    const p=pts[i-1],q=pts[i%n]
    const len=distance(path[i-1],path[i%n]),parts=Math.ceil(len/2.63)
    let [a,b]=p.map(s=>on(...s,level+rise))
    for(let k=1;k<=parts;k++){
      const g=along(p[0],q[0],k/parts),r=along(p[1],q[1],k/parts)
      const c=on(...g,level+rise),d=on(...r,level+rise)
      // Una banda ancha necesita puntos intermedios para seguir la curvatura
      // del terreno. Con un solo paño taparía los adornos que lleva encima.
      let u=a,v=c
      for(let j=1;j<=lanes;j++){
        const t=j/lanes
        const e=j<lanes?on(...along([a[0],a[2]],[b[0],b[2]],t),level+rise):b
        const f=j<lanes?on(...along(g,r,t),level+rise):d
        m.quad(u,v,f,e,paint,mat,[0,(1-t)*w/3,len/parts/3,(1-t+1/lanes)*w/3],UP)
        u=e;v=f
      }
      if(rise){
        const low=t=>[t[0],t[1]-rise-.171,t[2]]
        m.quad(low(a),low(c),c,a,paint,mat)
        m.quad(low(d),low(b),b,d,paint,mat)
      }
      a=c;b=d
    }
  }
  return pts
}

// El volumen pisable sigue los mismos encuentros que los bordes visibles.
export function walkway(site,path,w,paint,mat,level){
  const pts=ribbon(site,path,w,paint,mat,level-.211,false,.211)
  for(let i=1;i<pts.length;i++){
    const [a,b]=pts[i-1],[c,d]=pts[i]
    // Los dos polígonos pueden excluir el mismo punto de la junta por
    // redondeo al pasar a coordenadas locales. Solapar sólo el apoyo
    // una décima de milímetro en cada extremo, sin duplicar baldosas.
    const margin=-.0001/distance(path[i-1],path[i])
    surface(site,[along(a,c,margin),along(b,d,margin),along(d,b,margin),along(c,a,margin)],level)
  }
  return pts
}
