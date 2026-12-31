import { forecourtSteps } from './forecourt.js'
import { M } from './mesh.js'
import { barril, mesaCalle } from './terrazas-centro.js'

const origen=t=>[...t.wall,Math.atan2(t.dz,t.dx)]

export function* mesasGuzman(world,{c,t}){
  let silla
  yield* forecourtSteps(world,origen(c),sitio=>{
    const {m,p,a,y,city}=sitio
    const u=-2.379,v=2.696,nivel=sitio.h(u,v)+.071
    for(const s of [-1,1]){
      const x=u+s*.934
      m.box(x,nivel-.101,v,.359,.201,2.214,0xcdab98,M.tile)
      city.addStep(...p(x,v),.389,2.214,a,y+nivel)
    }
    silla=mesaCalle(sitio,u,v,0,2,true,0xfffcf4,.071)
    mesaCalle(sitio,1.846,2.371,0,3,true,0xfffcf4,.078)
  },8,188)
  yield
  yield* forecourtSteps(world,origen(t),sitio=>{
    const {m,at,prop}=sitio
    mesaCalle(sitio,-1.738,2.116,0,5,false,0x3f5846,.092)
    const x=1.779,z=1.173
    at(x,z,0,()=>{
      barril(m,0,0,0x76513a,0xb68952)
      m.post(.04,1.082,0,.108,.107,0xe8c39c,M.marble,8)
    })
    prop(x,z,.38,1.105)
  },7,188)
  return silla
}
