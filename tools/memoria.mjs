// Dos vueltas con la misma ciudad y los mismos recursos compartidos.
// Las pausas y la recogida de basura quedan fuera de los tiempos de carga.
import { readFile } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { parseArgs } from 'node:util'
import { readData } from '../src/data.js'
import { fallbackMap } from '../src/almeria.js'
import { City } from '../src/city.js'
import { World } from '../src/world.js'
import { Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { PlayerCar } from '../src/car.js'
import { People } from '../src/people.js'
import { Showroom } from '../src/showroom.js'
import { catalogue } from '../src/body-spec.js'
import { medirMallas } from './medir-mallas.mjs'
import { times } from './tiempos.js'

const {values}=parseArgs({options:{local:{type:'boolean'},json:{type:'boolean'}}})
if(!global.gc)throw Error('Ejecuta npm run memoria para poder medir después de recoger la basura.')
const renderer=medirMallas(0,true),memoria=[],carga=[],visitas=[]
const mib=n=>+(n/1048576).toFixed(2)
const now=()=>performance.now()

async function prepare(etapa,steps){
  const intervals=[]
  let last=now()
  for(;;){
    const start=now(),step=steps.next()
    intervals.push(now()-start)
    if(step.done)break
    if(now()-last>50){await pause(20);last=now()}
  }
  carga.push({etapa,ms:Math.round(intervals.reduce((a,b)=>a+b)),...times(intervals)})
}

async function snapshot(etapa,world){
  // V8 puede liberar los ArrayBuffer en segundo plano después de la recogida.
  global.gc()
  await pause(20)
  global.gc()
  const {heapUsed,arrayBuffers}=process.memoryUsage()
  const interiores=world?[...world.city.rooms.values()].reduce((sum,r)=>
    sum+(r.handle?.reduce((n,o)=>n+o.mesh.bytes,0)||0),0):0
  const planos=world?.landmarks.reduce((n,obj)=>n+(obj.plan?.bytes||0),0)||0
  memoria.push({etapa,js:mib(heapUsed),búferes:mib(arrayBuffers),planos:mib(planos),
    respaldo:mib(renderer.savedBytes),mallas:mib(renderer.bytes),
    pico:mib(renderer.peak),teselas:mib(world?.bytes||0),edificios:mib(world?.resident||0),interiores:mib(interiores)})
}

const start=now()
const map=values.local?fallbackMap():await readData(await readFile(new URL('../assets/almeria.json.gz',import.meta.url)),{bundled:true})
const lecturaMs=Math.round(now()-start)
const car=new PlayerCar()
await prepare('Coche',car.prepare(renderer))
const people=new People(renderer,true)
await prepare('Personajes',people.build())
let garage
await snapshot('Mapa y modelos comunes')

async function visit(){
  const city=new City(),world=new World()
  await prepare('Calles y edificios',city.prepare(map))
  await prepare('Escenario',world.prepare(city,renderer))
  const sim=new Simulation(city,{traffic:new Traffic(city)})
  const first=sim.viewpoint(.01,renderer.width/renderer.height,375)
  // Completar cada vista como en una foto, incluso con una CPU lenta.
  world.visible(first,Infinity)
  await snapshot('Llegada',world)
  for(let lap=1;lap<=2;lap++){
    renderer.peak=renderer.bytes
    for(const [x,z] of [[-430,40],[2119,2195],[1400,2250],[400,340],[3100,1670],[0,0]]){
      const y=city.land.base(x,z)
      world.visible({eye:[x,y+3,z],target:[x+8,y+1,z-6],hour:16,time:1,fov:1},Infinity)
      world.reflected(x,z,Infinity)
      await pause(50)
    }
    await snapshot('Calle '+lap,world)
    garage??=new Showroom(renderer,car)
    for(const {id:style} of catalogue){
      garage.render({style})
      garage.render({style,inside:true})
      await pause(12)
    }
    await snapshot('Garaje '+lap,world)
    world.visible({eye:[490,209,820],target:[0,0,0],aerial:true,altitude:209,radius:420,fov:1,hour:15,time:1},Infinity)
    await snapshot('Vista aérea '+lap,world)
    const rooms=[]
    for(const room of city.rooms.values()){
      const begin=now()
      world.visible({room,hour:17,time:1},3)
      rooms.push(now()-begin)
      await pause(15)
    }
    visitas.push({vuelta:lap,...times(rooms)})
    await snapshot('Interiores '+lap,world)
    world.visible(first,Infinity)
    await snapshot('Regreso '+lap,world)
  }
  world.clearViews()
  await snapshot('Antes del cambio',world)
  world.dispose()
}

await visit()
await pause(30)
await snapshot('Sin ciudad')
if(values.json)console.log(JSON.stringify({lecturaMs,carga,memoria,visitas}))
else{
  console.log('Lectura del mapa en ms',lecturaMs)
  console.log('Preparación por pasos en ms, sin dibujo')
  console.table(carga)
  console.log('Entrada en cada interior en ms')
  console.table(visitas)
  console.log('Memoria en MiB · Fluido · El pico de mallas se reinicia al empezar cada vuelta')
  console.table(memoria)
}
