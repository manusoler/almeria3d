import { TAU } from './math.js'
import { M, tint } from './mesh.js'

// Los dos grupos de la Rambla comparten el modelado de las extremidades.
// Varían la pátina, la postura y el vuelo de los pliegues sobre el suelo.
export function fundicion(m,metal,patina,claro){
  const brazo=(a,b,c,r)=>{
    m.tube(a,b,r,r*.79,metal,M.metal,8,false)
    m.ellipsoid(...b,r*.81,r*.821,r*.81,metal,M.metal,7,4)
    m.tube(b,c,r*.76,r*.512,claro,M.metal,8,false)
    m.ellipsoid(...c,r*.538,r*.612,r*.578,metal,M.metal,7,4)
  }
  const cabeza=(x,y,z,r)=>{
    m.ellipsoid(x,y,z,r,r*1.196,r*.936,metal,M.metal,10,7)
    m.ellipsoid(x,y+r*.426,z-r*.182,r*1.078,r*.996,r*.991,patina,M.metal,10,6)
    m.ellipsoid(x,y-r*.124,z+r*.915,r*.153,r*.236,r*.185,claro,M.metal,6,4)
    for(const s of [-1,1])m.ellipsoid(x+s*r*.419,y+r*.135,z+r*.835,r*.19,r*.079,r*.112,patina,M.metal,5,3)
  }
  function habito(perfil,inclinacion){
    const p=(j,i)=>{
      const [y,rx,rz]=perfil[j],a=i*TAU/36-.247*y
      const f=i%3?.939:1.053
      return [f*Math.cos(a)*rx+inclinacion*y,y,f*Math.sin(a)*rz]
    }
    for(let j=1;j<perfil.length;j++)for(let i=0;i<36;i++)
      m.quad(p(j-1,i+1),p(j-1,i),p(j,i),p(j,i+1),tint(metal,i%3?.92:1.19),M.metal)
  }
  return {brazo,cabeza,habito}
}
