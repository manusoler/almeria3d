import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { distance } from '../src/math.js'
import { addressEntry } from '../src/map-fronts.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='La Loma',vistas=['Villablanca','CostaLuz','Marbe','PortalLuz']

export function checkMarbe(check,city,plan){
  const titulo=plan+' · Villablanca · '
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoMarbe',metros:222,fin:'Marbe',vistas,
    cruces:['Calle Costa de la Luz','']})
  check(titulo+'El 92 de Costa de la Luz lleva a Marbe y el 94 a su propio portal',()=>{
    const s=new Simulation(city)
    const puntos=city.frontage.filter(t=>t.street==='Calle Costa de la Luz')
    const marbe=puntos.find(t=>t.number==='92'),portal=puntos.find(t=>t.number==='94')
    assert.ok(marbe && portal && marbe.id!==portal.id && portal.kind==='door')
    assert.ok(distance(marbe.wall,[1895.893,-1600.91])<2)
    assert.ok(distance(portal.wall,[1895.212,-1594.713])<2)
    assert.ok(distance(marbe.wall,portal.wall)>4)
    for(const texto of ['Marbe','Academia de Ingles Marbe Villablanca','Costa de la Luz 92']){
      assert.ok(s.visit(addressEntry(city,texto,[0,0]),false),texto)
      assert.ok(distance(at(s.player),marbe.arrival.access)<.13,texto)
    }
    const otra=addressEntry(city,'Academia de Inglés Marbe',[0,0])
    assert.equal(otra.name,'Academia de Inglés Marbe')
    assert.notEqual(otra.premise?.id,marbe.id)
    s.target(addressEntry(city,'Costa de la Luz 94',at(s.player)))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),portal.arrival.access)<.16)
  })
  check(titulo+'De la acera al aula por el pasillo de recepción y vuelta al 92',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.marbe)
    const entrada=addressEntry(city,'Marbe Villablanca',[0,0])
    assert.ok(r && s.visit(entrada,false) && s.doorway===r)
    const coche=at(s.car)
    assert.ok(s.interact() && s.room===r && s.exitDoor===0)
    const p=(u,v)=>r.point(u,v)
    for(const [x,z] of [[.813,2.437],[.418,1.468],[1.632,-1.812],[-1.632,-3.245]])
      assert.ok(r.blocked(...p(x,z)))
    const paso=[p(-1.628,4.264),p(-1.628,1.324),p(-1.628,-.237),p(0,-.237),p(0,-4.186)]
    follow(s,paso)
    assert.ok(!s.doorway && s.exitDoor==null && s.room===r)
    const recarga=new Simulation(city)
    recarga.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!recarga.room && recarga.doorway===r)
    follow(s,[...paso.slice(0,-1).reverse(),p(0,4.658)])
    assert.ok(s.exitDoor===0 && s.interact() && !s.room && s.doorway===r)
    assert.ok(distance(at(s.car),coche)<.02 && distance(at(s.walker),entrada.access)<.19)
    assert.ok(s.visit(districtEntry(barrio,'PortalLuz'),false) && !s.doorway)
  })
  check(titulo+'La recepción y la clase se pueden elegir por separado sin cambiar de academia',()=>{
    const s=new Simulation(city),r=city.rooms.get(districtRooms.marbe)
    for(const key of ['sala-'+r.id,'AulaMarbe']){
      const ficha=activityEntry(s,key)
      assert.ok(ficha && beginActivity(s,ficha) && s.room===r)
      assert.equal(s.exitDoor,key==='AulaMarbe'?null:0)
    }
    assert.ok(s.visit(districtEntry(barrio,'AulaMarbe'),false) && s.room===r)
    const [u,v]=r.arrivals.AulaMarbe
    assert.ok(distance(at(s.walker),r.point(u,v))<.1)
  })
}
