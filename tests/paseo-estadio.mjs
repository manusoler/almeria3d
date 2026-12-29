import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { puertaEstadio } from '../src/accesos-estadio.js'
import { distance, offset } from '../src/math.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { boardingPlaces } from '../src/platforms.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='La Goleta',fin='FondoGoleta'
const puertas=[['PuertaCinco',40],['PuertaSiete',31],['PuertaOcho',16],['PuertaSeis',7]]
const vistas=['BusEstadio','ArcoNorte','ZumoNorte','BocaPreferencia',...puertas.map(([k])=>k),fin]
export function checkEstadioBus(check,city,plan){
  const titulo=plan+' · Desde la parada al estadio · ',zona=city.vistasBarrio.get(barrio)
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoEstadio',metros:city.survey?482:472,cruces:[''],fin,vistas})

  check(titulo+'La parada 385 enlaza con la terraza de Fondo Norte',()=>{
    const s=new Simulation(city,{traffic:new Traffic(city)})
    const stop=city.transit.find(s=>s.ref===385),salida=zona.get('BusEstadio').access
    assert.ok(distance([stop.post.x,stop.post.z],salida)<3.171)
    if(city.survey){
      const lugar=boardingPlaces(city).find(v=>v.platform===stop)
      const departure=stop.departures.find(d=>d.line===19)
      assert.ok(departure && s.visit({...lugar,departure},false))
      const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
      assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}))
      assert.ok(leavePassenger(s))
    }else{
      // El plano local conserva los postes pero no simula servicios.
      assert.ok(s.visit(districtEntry(barrio,'BusEstadio'),false))
    }
    assert.ok(activityEntry(s,'ZumoNorte') && zona.get('ZumoNorte').seat.cafe.zumo)
    s.target(districtEntry(barrio,'ZumoNorte'))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(distance(at(s.player),zona.get('ZumoNorte').access)<.17 && !s.goal)
  })

  check(titulo+'Cada puesto tiene una persona detrás de la barra y quedan dos sillas libres',()=>{
    const lugar=zona.get('ZumoNorte')
    const centro=lugar.access
    const cerca=o=>distance([o.x,o.z],centro)<27
    assert.equal(city.vendors.filter(cerca).length,6)
    const sillas=city.cafeSeats.filter(cerca)
    assert.equal(sillas.length,2)
    assert.ok(sillas.includes(lugar.seat) && sillas.every(s=>s.cafe.zumo && !s.cafe.americano))
  })

  check(titulo+'Queda paso entre las vallas y se puede volver al fondo desde el túnel',()=>{
    for(const [key,i] of puertas){
      const acceso=zona.get(key),p=puertaEstadio(city,i)
      assert.deepEqual(acceso.face,p.slice(0,2))
      paso(city,acceso.access,offset(p,0,1.76,p[2]),true)
      for(const s of [-1,1])assert.ok(city.collision(...offset(p,s*2.156,3.306,p[2]),.328))
    }
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'PuertaSiete'),false))
    for(const k of ['BocaPreferencia','PuertaOcho',fin]){
      s.target(districtEntry(barrio,k))
      assert.ok(s.route?.guidedWalk,k)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),zona.get(k).access)<.17 && !s.goal,k)
    }
  })
}
