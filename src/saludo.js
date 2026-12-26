import { forecourt } from './forecourt.js'
import { giroRambla, rambla } from './ejes-centro.js'
import { M } from './mesh.js'
import { pose, TAU } from './math.js'

// Dos volúmenes huecos se abren a distinta altura sobre sendos pedestales.
// Las secciones giran y se separan a medida que sube la chapa.
function volumen(m,lado){
  const perfil=[
    [0,.291,.344,0,0],[.524,.313,.403,.076,.049],[.901,.458,.444,.228,-.017],
    [1.341,.503,.451,.359,-.064],[1.734,.373,.319,.336,-.142],
    [2.216,.268,.298,.194,-.193],[2.811,.446,.483,.362,-.091],
    [3.419,.549,.521,.487,.012],[3.92,.441,.435,.409,.126]
  ]
  for(const s of [-1,1]){
    const p=(j,i)=>{
      const [y,rx,rz,x,z]=perfil[j],a=TAU*i/22
      const t=lado*(.136+y*.481),u=s*x+rx*Math.cos(a),v=s*z+rz*Math.sin(a)
      return [u*Math.cos(t)-v*Math.sin(t),y+1.123+(j===8?.261*Math.sin(a+.3*s):0),u*Math.sin(t)+v*Math.cos(t)]
    }
    for(let i=0;i<22;i++){
      const c=[0x4b6964,0x557772,0x4d635c,0x61746a][(i*7)%4]
      for(let j=1;j<perfil.length;j++)m.quad(p(j-1,i),p(j,i),p(j,i+1),p(j-1,i+1),c,M.metal)
      m.tri(p(8,i),[s*.15,4.479,s*.19],p(8,i+1),0x293d39,M.metal)
    }
  }
}

export function saludo(world){
  forecourt(world,[...rambla(0,598),giroRambla],site=>{
    const {m,at,rect,patch,tree}=site
    for(const s of [-1,1]){
      const u=s<0?-8.696:7.827
      rect(u,0,1.373,1.386,5.342)
      patch(u,0,3.535,5.749,0x74964d,M.grass,.023)
      at(u,0,s*.581,()=>{
        m.box(0,.434,0,1.319,1.434,1.313,0xc0ad9a,M.ashlar)
        m.box(0,1.141,0,1.371,.067,1.372,0xc9baa1,M.marble)
        m.at(pose(0,0,0,s<0?1.39:0),()=>volumen(m,s))
        for(let i=0;i<16;i++){
          const a=TAU*i/16,x=Math.cos(a),z=Math.sin(a)
          m.ellipsoid(x,.194,z,.282,.224,.288,0x37652b,M.grass,5,3)
          m.ellipsoid(x,.386,z,.128,.097,.131,i%2?0xa82d54:0xec4366,M.plaster,5,3)
        }
      })
      for(const v of [-4.6,4.42])tree(u,v,'palm',10.39+s*.51)
      for(const v of [-3.022,-2.636,2.636,3.022])patch(s*4.043,v,8.068,.173,0xfff7e3,M.marble,-.023)
    }
  },14,326)
}
