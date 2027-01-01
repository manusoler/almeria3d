// Compara dos versiones del motor sin guardar imágenes ni duplicar el
// plano. Redirigir la salida a un archivo antes y después y comparar
// ambos con diff. No usar esta prueba para medir tiempos de carga.
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { readData } from '../src/data.js'
import { fallbackMap } from '../src/almeria.js'
import { City } from '../src/city.js'
import { World } from '../src/world.js'
import { medirMallas } from './medir-mallas.mjs'

const local=process.argv.includes('--local')
const map=local?fallbackMap():await readData(await readFile(new URL('../assets/almeria.json.gz',import.meta.url)),{bundled:true})
const city=new City(),world=new World(),engine=medirMallas()
let last=performance.now()
async function pause(){
  if(performance.now()-last>40){await wait(15);last=performance.now()}
}
function signature(mesh){
  const {vertices,indices}=mesh.data()
  // Comparar valores con la misma representación aunque se haya
  // compactado la reserva de índices en una de las dos versiones.
  const values=indices.BYTES_PER_ELEMENT===4?indices:new Uint32Array(indices)
  return createHash('sha256').update(vertices).update(values).digest('hex')
}
const digest=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex')
const upload=engine.upload
engine.upload=function(mesh,...args){
  const result=upload.call(this,mesh,...args)
  result.signature=signature(mesh)
  return result
}
for(const _ of city.prepare(map))await pause()
for(const _ of world.prepare(city,engine))await pause()
if(process.argv.includes('--reservas')){
  console.log('// Vértices e índices del cuerpo, techo, suelo pulido y cristales.')
  console.log('// Medidos en el plano incluido con tools/prueba-geometria.mjs --reservas.')
  console.log('export const roomSize={')
  for(const room of [...city.rooms.values()].sort((a,b)=>a.id-b.id)){
    room.ensure()
    const counts=[room.mesh,room.roof,room.tiles,room.glazing].filter(Boolean).flatMap(m=>[m.n,m.count])
    console.log('  '+room.id+':['+counts.join(',')+'], // '+room.name)
    room.release(engine)
    await pause()
  }
  console.log('}')
  world.dispose()
}else{
  console.log(local?'Aproximado':'Incluido','·',world.landmarks.length,'modelos y',city.rooms.size,'interiores')
  for(const [i,obj] of world.landmarks.entries()){
    const data=obj.plan?signature(obj.plan.build()):obj.mesh?.signature
    assert.ok(data,'Sin malla en el modelo '+i)
    console.log('Modelo',i,obj.x,obj.z,obj.radius,obj.distance,data)
    await pause()
  }
  for(const room of city.rooms.values()){
    let reference
    for(let n=0;n<3;n++){
      room.upload(engine,3.8,room.start?.(0),16)
      const meshes=room.handle.map(o=>o.mesh.signature)
      const guests=room.guests.map(({x,z,y,yaw,style})=>[x,z,y,yaw,style])
      const result=digest([meshes,room.obstacles,guests])
      if(n===0){
        reference=result
        console.log('Interior',room.id,room.name,result)
      }else assert.equal(result,reference,'Al volver a entrar en '+room.name)
      room.release(engine)
      await pause()
    }
  }
  // La foto solicita los niveles completos antes de devolver las mallas.
  // Comprobar también las sombras y las transformaciones de los objetos.
  for(const [x,z] of [[0,-168],[0,0],[-138,43],[-430,40],[2119,2195],[1400,2250],[400,340],[3100,1670]]){
    const y=city.land.base(x,z)
    const items=world.visible({eye:[x,y+3,z],target:[x+8,y+1,z-6],hour:16,time:1,fov:1},Infinity)
    const models=items.map(o=>[o.mesh?.signature,o.cast,o.hidden,o.model && Array.from(o.model)])
    console.log('Vista',x,z,models.length,digest(models))
    await pause()
  }
  world.dispose()
  assert.equal(engine.bytes,0,'Mallas pendientes al cerrar la ciudad')
}
