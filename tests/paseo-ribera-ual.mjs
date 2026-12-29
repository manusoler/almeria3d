import assert from 'node:assert/strict'
import { along, distance, offset } from '../src/math.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { boardingPlaces } from '../src/platforms.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { Traffic } from '../src/traffic.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Universidad',fin='BancoRibera'
const vista=k=>districtEntry(barrio,k)

export function checkRiberaUAL(check,city,plan){
  const titulo=plan+' · Campus y Ribera · ',zona=city.vistasBarrio.get(barrio)
  const vistas=['BusCampus','VelasUniversidad','NaranjosUAL','CafeNaranjos','RiberaUAL',fin]
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoRiberaUAL',metros:city.survey?494:319,
    cruces:city.survey?['','Camino de Ribera']:['Carretera de la Universidad'],fin,vistas})

  check(titulo+'Desde la parada 144 hasta el café, el mar y la Biblioteca',()=>{
    const s=new Simulation(city,{traffic:new Traffic(city)})
    s.traffic.quality=0
    const stop=city.transit.find(s=>s.ref===144)
    assert.ok(stop?.post && distance(at(stop.post),zona.get('BusCampus').access)<4)
    if(city.survey){
      const lugar=boardingPlaces(city).find(v=>v.platform===stop)
      const departure=stop.departures.find(d=>d.line===4)
      assert.ok(departure && s.visit({...lugar,departure},false))
      const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
      assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}) && leavePassenger(s))
    }else assert.ok(s.visit(vista('BusCampus'),false))
    for(const k of ['CafeNaranjos',fin,'PatioBiblioteca','BusCampus']){
      s.target(vista(k))
      assert.ok(s.route?.guidedWalk,k)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),zona.get(k).access)<.17 && !s.goal,k)
    }
  })

  check(titulo+'Desde el menú se toma asiento en el porche o frente al mar sin un salto de altura',()=>{
    const s=new Simulation(city)
    for(const k of ['CafeNaranjos',fin]){
      const {seat,access}=zona.get(k)
      assert.ok(k===fin?seat.type==='bench':seat.cafe)
      assert.ok(Math.abs(walkLevel(city,...access)-seat.y)<.084)
      assert.ok(s.visit(vista(k),false))
      advance(s,2.4)
      assert.ok(s.walker.bench?.seat===seat,k)
      assert.ok(s.interact())
      advance(s,3)
      assert.ok(!s.walker.bench && !city.collision(...at(s.walker),.328))
    }
  })

  check(titulo+'La escollera se puede recorrer por ambos lados sin invadir el carril bici',()=>{
    const {points}=zona.get(fin).parkWalk
    const i=points.indexOf(zona.get('RiberaUAL').access)
    assert.ok(i>0)
    for(let j=i+1;j<points.length;j++){
      const a=points[j-1],b=points[j],g=Math.atan2(b[1]-a[1],b[0]-a[0])
      for(const v of [-.811,.423])paso(city,offset(a,0,v,g),offset(b,0,v,g),true)
      for(let k=0;k<11;k++)assert.ok(city.stepAt(...along(a,b,k/10))!=null)
    }
    const {seat}=zona.get(fin)
    assert.ok(Math.abs(walkLevel(city,seat.x,seat.z)-seat.y)<.015)
    assert.ok(city.collision(...offset(at(seat),0,-3.072,seat.yaw),.34))
    if(city.survey)paso(city,[5443.98,1350.58],[5460.73,1341.7],true)
  })
}
