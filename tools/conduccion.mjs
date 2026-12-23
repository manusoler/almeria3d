// Check the body, trailer and doors on the same roads as the desktop game.
// Optionally drive continuous runs in traffic, applying only accelerator
// and the service key. No fast travel between stops in a run.
import { readFile } from 'node:fs/promises'
import { readData } from '../src/data.js'
import { City } from '../src/city.js'
import { World } from '../src/world.js'
import { Traffic } from '../src/traffic.js'
import { Simulation } from '../src/simulation.js'
import { busContact,takeBus } from '../src/bus-control.js'
import { busPath,nextDeparture } from '../src/bus-trip.js'
import { isArticulated } from '../src/bus-types.js'
import { towRear } from '../src/surbus.js'
import { checkContacts } from './contactos.mjs'
import { lineTrace } from '../src/platforms.js'

const args=process.argv.slice(2)
function option(key,otherwise=null){
  const n=args.indexOf('--'+key)
  if(n<0)return otherwise
  const value=Number(args[n+1])
  if(!Number.isInteger(value) || value<0)throw new Error('Falta el número para --'+key)
  return value
}
const hz=option('fps',20),quality=option('calidad',1),line=option('linea'),ref=option('parada')
const contacts=args.includes('--contactos')
const verbose=args.includes('--detalle'),interactive=args.includes('--trafico')
if(!hz || hz>120 || quality>3)throw new Error('Indica de 1 a 120 fps y calidad de 0 a 3')
const map=await readData(await readFile(new URL('../assets/almeria.json.gz',import.meta.url)))
const city=new City(map)
new World(city,{upload:()=>0,free(){}})
const lines=city.transit.flatMap(s=>s.departures||[])
const selected=lines.filter(d=>(line==null || d.line===line) && (ref==null || d.start.ref===ref))
const summary=d=>'L'+d.line+' · '+d.start.ref+' '+d.start.name+' → '+d.next.ref+' '+d.next.name
let n=0,passed=0,metres=0
function error(d,reason){
  console.error(summary(d)+' · '+reason)
  process.exitCode=1
}

function inspect(d){
  n++
  const path=busPath(city,d)
  if(!path || !Number.isFinite(path.total) || path.total<3)return error(d,'Tramo incompleto')
  if(nextDeparture(d)?.next!==lineTrace(d).stops[1])return error(d,'Secuencia inconexa')
  const vehicle={bus:true,line:d.line,articulated:isArticulated(d.line)}
  const steps=Math.ceil(path.total/.156)
  for(let i=0;i<=steps;i++){
    const s=i*path.total/steps
    Object.assign(vehicle,path.frame(s))
    if(vehicle.articulated)towRear(vehicle)
    const obstacle=busContact(city,null,vehicle)
    if(obstacle)return error(d,obstacle+' a '+s.toFixed(2)+' m del inicio del tramo')
  }
  passed++
  metres+=path.total
  if(verbose)console.log(summary(d),Math.round(path.total)+' m')
}

function run(d){
  const traffic=new Traffic(city)
  traffic.quality=quality
  const sim=new Simulation(city,{traffic})
  if(!takeBus(sim,d)){n++;error(d,'No hay sitio para salir');return}
  const c=sim.car,w=c.work
  const until=option('tramos',Infinity)
  const input={forward:1}
  let clock=0,stopped=0,mark=0,start=0
  while(w.path && w.served<until){
    const from=w.path.departure,limit=Math.max(229,w.path.total/2+96)
    n++
    while(w.path?.departure===from){
      sim.update(1/hz,input)
      if(contacts){
        try{checkContacts(sim,c)}
        catch(e){return error(from,e.message+' a '+w.s.toFixed(2)+' m del inicio del tramo')}
      }
      if(w.waiting && !w.exchange && Math.abs(c.speed)<.05)sim.serviceAction()
      if(w.trip-mark>1.18){mark=w.trip;stopped=0}
      else stopped+=1/hz
      // Serving a stop can replace the leg with a much shorter one.
      // Its own time budget only starts at the end of this exchange.
      if(w.path?.departure===from && (stopped>42 || sim.time-clock>limit)){
        error(from,'Detenido en '+w.s.toFixed(2)+' m de recorrido')
        return
      }
    }
    const length=w.trip-start
    if(verbose)console.log(summary(from),Math.round(length)+' m',Math.round(sim.time-clock)+' s')
    start=w.trip
    clock=sim.time
    passed++
    metres+=length
  }
  console.log('L'+d.line,'desde',d.start.name,'·',w.served,'paradas atendidas')
}
if(interactive){
  // The default runs are those linked directly from the map.
  const shortcuts=[[56,3],[56,11],[385,19],[388,30],[409,1],[144,11],[482,19]]
  const starts=ref!=null?selected:line!=null || args.includes('--todas')?
    selected.filter(d=>!selected.some(k=>k.next===d.start && nextDeparture(k)===d)):
    shortcuts.map(([id,no])=>selected.find(d=>d.line===no && d.start.ref===id)).filter(Boolean)
  for(const d of starts)run(d)
}else for(const d of selected)inspect(d)
if(!n)throw new Error('No hay salidas para esa selección')
console.log(passed+'/'+n,'tramos sin incidencias ·',(metres/1000).toFixed(2),'km')
