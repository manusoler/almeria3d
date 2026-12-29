import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { puertaBahia } from '../src/consultas-bahia.js'
import { distance } from '../src/math.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { boardingPlaces } from '../src/platforms.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Torrecárdenas',fin='PuertaBahia'
const vista=k=>districtEntry(barrio,k)
export function checkConsultas(check,city,plan){
  const titulo=plan+' · Consultas externas · ',zona=city.vistasBarrio.get(barrio)
  const vistas=['BusHospital','TaxisHospital','MarquesinasHospital','HospitalGeneral','FachadaBahia',fin,'BancoBahia']
  if(city.survey)vistas.push('BusAparcamiento')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoConsultas',metros:city.survey?172:99,
    cruces:city.survey?['Calle Hermandad de los Donantes de Sangre']:[],fin,vistas})

  check(titulo+'Desde el autobús se puede llegar al porche y volver a la puerta del hospital',()=>{
    for(const [ref,key] of [[22,'BusHospital'],[426,'BusAparcamiento']]){
      if(!city.survey && ref===426)continue
      const s=new Simulation(city,{traffic:new Traffic(city)})
      s.traffic.quality=0
      const stop=city.transit.find(s=>s.ref===ref)
      assert.ok(stop?.post && distance(at(stop.post),zona.get(key).access)<3,ref)
      if(ref===22)assert.ok(stop.post.shelter)
      if(city.survey){
        const lugar=boardingPlaces(city).find(v=>v.platform===stop)
        const departure=stop.departures.find(d=>d.line===3)
        assert.ok(departure && s.visit({...lugar,departure},false),ref)
        const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
        assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}) && leavePassenger(s),ref)
      }else assert.ok(s.visit(vista(key),false))
      for(const k of ['BancoBahia','HospitalGeneral','TaxisHospital',key]){
        s.target(vista(k))
        assert.ok(s.route?.guidedWalk,k)
        follow(s,s.route.points.slice(1))
        assert.ok(distance(at(s.player),zona.get(k).access)<.17 && !s.goal,k)
      }
    }
  })

  check(titulo+'La planta baja tiene tres pasos entre pilares y las cristaleras cortan el paso',()=>{
    const {p,centro}=puertaBahia(city.survey)
    for(const u of [-6.31,0,7.26])paso(city,p(centro+u,1.773),p(centro+u,-3.19))
    for(const u of [-9.968,-3.234,3.491,10.156])assert.ok(city.collision(...p(centro+u,-.681),.31))
    for(const u of [-2.782,2.782])assert.ok(city.collision(...p(centro+u,-8.781),.31))
    const [x,z]=zona.get('MarquesinasHospital').access,y=city.land.base(x,z)
    const alto=city.belowCeiling(x,z,y+9,y)-y
    assert.ok(alto>2.31 && alto<4.2)
  })

  check(titulo+'El primer taxi sale de su fila y llega al Juan Rojas',()=>{
    const s=new Simulation(city,{traffic:new Traffic(city)})
    s.traffic.quality=0
    assert.ok(s.visit(vista('TaxisHospital'),false))
    const fila=city.taxiRanks.find(t=>distance(t.p,at(s.player))<8)
    assert.ok(fila?.post && fila.cars.length===2)
    assert.equal(s.interact(),'taxi')
    assert.ok(s.taxiRank===fila.cars[0] && s.bookTaxi(places[26]))
    const fin=s.passenger.route.points.at(-1),v=s.passenger.vehicle
    let salio=false
    for(let i=0;i<2400 && s.passenger;i++){
      s.update(1/24,{brake:true})
      if(v.odometer>11 && v.odometer<16){
        assert.ok(v.y-city.land.base(v.x,v.z)<.061)
        salio=true
      }
    }
    assert.ok(salio && !s.passenger && !fila.cars[0].departed && distance(at(s.player),fin)<15)
  })
}
