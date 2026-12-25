import { along, area, pose } from './math.js'
import { M } from './mesh.js'
import { contorno, frente, volumen } from './levante-arquitectura.js'
import { paredesPaso, tramosCerrados } from './pasajes.js'

// Los soportales conservan el techo a la cota de paso que usa la física.
// Las jambas se recortan también en los patios y las galerías interiores.
// Cada frente mantiene su propio sistema local, como en volumen().
export function volumenConPaso(m,b,city,detalle,color,arriba,abajo,tejado){
  if(!b.passages)return volumen(m,b,city,color,arriba,b.height,tejado)
  const top=b.clearance,y=city.land.base(...(b.datum||[b.cx,b.cz]))
  volumen(m,{...b,minHeight:top},city,color,arriba,b.height,tejado)
  paredesPaso(m,b,city,y+top,color,detalle)
  const z=(a,f,t)=>city.land.base(...along(a,f,t))-y
  for(const [j,ring] of [contorno(b),...b.holes||[]].entries()){
    const patio=j!==0,p=patio && area(ring)<0?ring.slice().reverse():ring
    for(let i=0;i<p.length;i++){
      const a=p[i],f=p[(i+1)%p.length],front=frente(p,i)
      const {x,z:v,w,yaw}=front
      if(w<.01)continue
      m.at(pose(x,y,v,yaw),()=>{
        for(const [u,t] of tramosCerrados(b,a,f)){
          const l=u-w/2,r=t-w/2,base=z(a,f,(u+t)*.5/w)
          const low=Math.min(base,z(a,f,u/w),z(a,f,t/w))-.48
          if(low>=top)continue
          m.quad([l,low,0],[r,low,0],[r,top,0],[l,top,0],color,M.plaster,
            [u/3.3,0,t/3.3,(top-low)/3.3],[0,0,1],[.73,.73,.96,.96])
          abajo?.({...front,i,base,l,r,patio,low,top})
        }
      })
    }
  }
  return true
}
