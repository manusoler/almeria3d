import { Grid } from './math.js'

// Las vistas complementarias comparten la ficha del barrio, incluso si su
// entrada principal es un lugar numerado o difiere entre los dos planos.
// No cambian el punto de llegada ni las claves de los recorridos guardados.
export function vistaBarrio(city,name,view){
  const [x,z]=view.access
  if(city.collision(x,z,.36))return false
  city.vistasBarrio??=new Map()
  let list=city.vistasBarrio.get(name)
  if(!list)city.vistasBarrio.set(name,list=new Map())
  if(list.has(view.key))throw Error('Vista repetida en '+name+' · '+view.key)
  list.set(view.key,{...view,p:view.access,rincon:true})
  city.rotulosBarrio??=new Grid(24)
  city.rotulosBarrio.insert({x,z,name:view.description,area:name},{x0:x,z0:z,x1:x,z1:z},4)
  return true
}

export function rotuloBarrio(city,x,z){
  let near,limit=4*4
  for(const item of city.rotulosBarrio?.cell(x,z)||[]){
    const d=(item.x-x)**2+(item.z-z)**2
    if(d<limit){near=item;limit=d}
  }
  if(near)return {name:near.name,area:near.area}
}
