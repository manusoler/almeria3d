import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { barrasMarPlan, pistaBarras } from '../src/barras-plan.js'
import { bar } from '../src/ejercicio.js'
import { distance, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { boardingPlaces } from '../src/platforms.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Las Almadrabillas',llave='BarrasMar'
const visita=k=>districtEntry(barrio,k)
export function checkBarrasMar(check,city,plan){
  const titulo=plan+' · Calistenia en las Almadrabillas · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio)
  const vistas=['TerrazaMar','ParalelasMar',llave]
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoBarras',metros:real?120:111,
    cruces:real?['']:[],fin:llave,vistas})

  check(titulo+'La barra tiene una entrada propia entre las paralelas y el paseo',()=>{
    const s=new Simulation(city),v=zona.get(llave)
    const centro=real?barrasMarPlan.real:barrasMarPlan.local
    const p=(u,w)=>offset(centro,u,w,centro[2])
    for(const obj of city.streetProps)if(obj.type==='tree' || obj.type==='palm')
      assert.ok(!pistaBarras(real,obj.x,obj.z),'Árbol en '+[obj.x,obj.z])
    for(const lado of [-1,1]){
      const x=8.083*lado-.777
      assert.ok(city.collision(...p(x-.3315,-5.631),.081))
      assert.ok(!city.collision(...p(x,-5.631),.201))
    }
    assert.ok(distance([v.seat.x,v.seat.z],p(0,1.149))<.001 && v.seat.exercise===bar)
    assert.ok(beginActivity(s,activityEntry(s,llave)) && s.walker.bench?.seat===v.seat)
    advance(s,4.7)
    assert.ok(s.walker.bench.exercise.reps>0)
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!t.walker.bench && t.nearbyBench?.seat===v.seat)
    assert.ok(!city.collision(...at(t.walker),.338) && t.interact())
  })

  if(!real)return
  check(titulo+'Desde el autobús de la línea 7 se llega a las barras sin atravesar la marquesina',()=>{
    const s=new Simulation(city,{traffic:new Traffic(city)})
    const lugar=boardingPlaces(city).find(v=>v.platform.ref===94)
    const stop=lugar.platform,departure=stop.departures.find(d=>d.line===7)
    assert.ok(departure && s.visit({...lugar,departure},false))
    const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
    assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}) && leavePassenger(s))
    s.target(activityEntry(s,llave))
    assert.ok(s.route?.guidedWalk)
    const {points}=s.route
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
    follow(s,points.slice(1))
    assert.ok(s.nearbyBench?.seat===zona.get(llave).seat && !s.goal && s.interact())
    advance(s,2.4)
    assert.equal(s.walker.bench?.seat,zona.get(llave).seat)
  })

  check(titulo+'Desde la piscina exterior se enlaza por el paseo sin invadir el agua ni la calzada',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(visita('Piscina'),false))
    s.target(visita(llave))
    assert.ok(s.route?.guidedWalk)
    const {points,total}=s.route
    assert.ok(total>78 && total<110,total+' m')
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i],true)
    follow(s,points.slice(1))
    assert.ok(!s.goal && s.nearbyBench?.seat===zona.get(llave).seat)
    s.target(visita('Piscina'))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(distance(at(s.walker),zona.get('Piscina').access)<.18)
  })
}
