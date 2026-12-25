import { clamp, mix } from './math.js'
import { UP } from './mesh.js'

// Losas con suelo nivelado y extremos en rampa hacia las aceras. Apoyar
// al peatón en los mismos dos triángulos que forman cada paño de la losa.
export function plataforma({city,p,a,m},base,izq,norte,ancho,fondo,color,material,escala,borde){
  const n=Math.ceil(ancho/1.5),d=Math.ceil(fondo/1.5)
  const grid=new Float32Array((n+1)*(d+1))
  const f=(i,j)=>j*(n+1)+i
  for(let j=0;j<=d;j++)for(let i=0;i<=n;i++){
    const u=izq+ancho*i/n,v=norte+fondo*j/d
    const w=borde(u,v),q=p(u,v)
    const h=w?Math.max(city.land.triangleHeight(...q),city.land.height(...q))-.039:base
    const y=grid[f(i,j)]=mix(base,Math.min(base,h),w)+Math.max(0,h-base)
    const k=m.vertex([u,y-base,v],UP,color,material,u/escala,v/escala)
    if(i && j){
      const prev=k-n-1
      m.index(k-1,k,prev)
      m.index(k-1,prev,prev-1)
    }
  }
  city.addStep(...p(izq+ancho*.5,norte+fondo*.5),ancho,fondo,a,0,(x,z)=>{
    const u=clamp(x/ancho+.5,0,1)*n,v=clamp(z/fondo+.5,0,1)*d
    const i=Math.min(n-1,Math.floor(u)),j=Math.min(d-1,Math.floor(v))
    const dx=u-i,dz=v-j
    const a=grid[f(i,j)],b=grid[f(i+1,j)],c=grid[f(i+1,j+1)],e=grid[f(i,j+1)]
    return dx+dz<1?a+(b-a)*dx+(e-a)*dz:c+(b-c)*(1-dz)+(e-c)*(1-dx)
  })
}
