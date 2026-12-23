// End-to-end road tests against the same embedded data used in the browser.
// Run all cases with npm run trayectos, or select e.g. --linea 3 or --taxi.
import { readFile } from 'node:fs/promises'
import { readData } from '../src/data.js'
import { City } from '../src/city.js'
import { World } from '../src/world.js'
import { Traffic } from '../src/traffic.js'
import { Simulation,at } from '../src/simulation.js'
import { boardingPlaces } from '../src/platforms.js'
import { distance } from '../src/math.js'
import { places } from '../src/almeria.js'
import { freeStep } from '../src/contactos.js'
import { checkContacts } from './contactos.mjs'

const args=process.argv.slice(2)
function value(key,defaultValue){
  const n=args.indexOf('--'+key)
  if(n<0)return defaultValue
  if(!/^\d+$/.test(args[n+1]))throw new Error('Falta el número para --'+key)
  return +args[n+1]
}
const line=value('linea'),stop=value('parada'),taxi=value('lugar')
const onlyTaxi=args.includes('--taxi') || taxi!=null
const onlyBus=args.includes('--bus') || line!=null || stop!=null
const part=value('grupo'),hz=value('fps',20)
const contacts=args.includes('--contactos')
if(part>2 || hz<10 || hz>120 || onlyBus && onlyTaxi)throw new Error('Selección no válida')
const map=await readData(await readFile(new URL('../assets/almeria.json.gz',import.meta.url)))
const city=new City(map)
new World(city,{upload:()=>0,free(){}})
const traffic=new Traffic(city)
const sim=new Simulation(city,{traffic})
const dt=1/hz
let failures=0,passed=0,serial=0

function exercise(label,quality,prepare,destination){
  if(part!=null && part!==quality)return
  sim.time=value('hora',0)
  traffic.quality=value('calidad',quality)
  try {
    prepare()
    const p=sim.passenger
    if(!p)throw new Error('Sin viajero')
    const v=p.vehicle
    const end=destination?.p||p.route.points.at(-1)
    if(p.bus && p.next!==destination)throw new Error('La siguiente parada es incorrecta')
    const limit=hz*(p.remaining/(p.bus?4.7:3.4)+114)
    let held=0
    for(let i=0;i<limit && sim.passenger;i++){
      sim.update(dt)
      if(contacts)checkContacts(sim,v)
      if(sim.passenger && p.bus && !p.wait && !p.called)sim.interact()
      held=v.speed>.1?0:held+dt
      if(held>65)throw new Error('Sin avance')
    }
    if(sim.passenger)throw new Error('Tiempo agotado')
    if(p.bus && v.lastStop!==destination)throw new Error('Parada equivocada')
    if(!p.bus && distance(end,at(v))>5.5)throw new Error('Taxi lejos del acceso')
    if(distance(end,at(sim.player))>(p.bus?29:19))throw new Error('Salida lejos de la acera')
    if(sim.drive || city.collision(...at(sim.player),.32))throw new Error('Salida ocupada')
    if(contacts && !freeStep(sim,...at(sim.player)))throw new Error('Sin espacio al bajar del vehículo')
    if(args.includes('--detalle'))console.log('OK',label,Math.round(sim.time)+' s')
    passed++
  }catch(err){
    failures++
    const v=sim.passenger?.vehicle||sim.player
    console.error('FALLO',label,'·',err.message,'·',at(v).map(x=>x.toFixed(2)).join(', '),'·',v.e?.road.name||'')
    if(sim.passenger)sim.recover()
  }
  if((failures+passed)%40===0)console.log(passed,'de',passed+failures,'viajes completados')
}
if(!onlyTaxi)for(const item of boardingPlaces(city)){
  for(const d of item.platform.departures){
    const ref=item.platform.ref,q=serial++%3
    if(line!=null && d.line!==line || stop!=null && ref!==stop)continue
    exercise('L'+d.line+' · '+ref+' a '+d.next.ref,q,()=>{
      if(!sim.visit({...item,departure:d},false))throw new Error('Sin acceso a la parada')
      if(sim.boarding?.departure!==d || !sim.interact())throw new Error('No se pudo subir')
    },d.next)
  }
}
if(!onlyBus)for(const place of places){
  if(place.id===75 || taxi!=null && taxi!==place.id)continue
  exercise('Taxi · '+place.id+' · '+place.name,place.id%3,()=>{
    sim.visit(places[75],false)
    if(sim.interact()!=='taxi' || !sim.bookTaxi(place))throw new Error('Falta una ruta de taxi')
  })
}
console.log('Completados',passed,'de',passed+failures)
if(failures || !passed)process.exitCode=1
