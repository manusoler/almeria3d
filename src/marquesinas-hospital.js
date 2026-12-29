import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'

const chapa=0xc5c8c3,perfil=0x9aa5a3,verde=0x126844,blanco=0xf6f5ea

// Cinco cubiertas a cuatro aguas. La cornisa sigue la pendiente
// longitudinal. Los fustes del lado bajo son algo más largos.
function pabellones({m,h,prop,soffit,patch}){
  const fondo=2.113,luz=6.874
  const borde=u=>3.474+u*(h(17,0)-h(-17,0))/34
  patch(0,0,35.051,4.647,0xdbd6c9,M.tile,.014)
  soffit(0,0,luz*5,fondo*2,borde(0))
  for(let i=0;i<6;i++){
    const u=(i-2.5)*luz,y=borde(u)
    for(const s of [-1,1]){
      const v=s*(fondo-.247),base=h(u,v)
      m.post(u,base-.335,v,y-base+.335,.097,perfil,M.metal,8)
      m.post(u,base-.091,v,.334,.168,chapa,M.metal,8)
      m.tube([u,y-.681,v],[u,y-.131,v*.571],.051,.051,perfil,M.metal,6)
      prop(u,v,.132,3.713)
    }
    m.box(u,y-.075,0,.142,.162,2*fondo,perfil,M.metal)
    if(i===5)continue
    const a=u+luz,b=u+luz*.5
    const esquinas=[[u,borde(u),-fondo],[u,borde(u),fondo],[a,borde(a),fondo],[a,borde(a),-fondo]]
    const punto=[b,borde(b)+.941,0]
    for(const [j,p] of esquinas.entries()){
      const q=esquinas[(j+1)%4]
      m.tri(p,q,punto,chapa,M.metal)
      m.tri(q,p,punto,blanco,M.plaster)
      m.tube(p,punto,.047,.047,perfil,M.metal,5)
      m.tube(p,q,.092,.092,perfil,M.metal,6)
    }
    m.box(b,borde(b)-.031,0,.143,.142,fondo*2,perfil,M.metal)
    m.box(b,borde(b)-.122,0,.28,.053,1.255,blanco,M.light)
  }
  for(const s of [-1,1]){
    const x=s*1.5*luz
    m.at(pose(x,borde(x),0,s*Math.PI/2),()=>{
      for(const v of [-1.4,1.4])m.post(v,-.537,0,.536,.028,perfil,M.metal,5)
      m.box(0,-.498,0,3.448,.528,.086,verde,M.metal)
      for(const f of [-1,1]){
        const nombre=f*s<0?'CONSULTAS EXTERNAS':'HOSPITAL GENERAL'
        letters(m,nombre,[0,-.506,f*.054],[f,0],3.152,.282,blanco)
      }
    })
  }
}

// La fila de sombra queda al sur de la calzada en el plano real y
// entre la acera y la explanada del hospital en el aproximado.
export function marquesinasHospital(world){
  const real=!!world.city.survey
  const origen=real?[2018.503,-2575.355,-.215]:[2000,-2399.876,-.129]
  forecourt(world,origen,pabellones,24,368)
  return (u,v=0)=>offset(origen,u,v,origen[2])
}
