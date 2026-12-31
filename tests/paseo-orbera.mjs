import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { restorable, snapshot } from '../src/partida.js'
import { boardingPlaces } from '../src/platforms.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoOrbera',fin='Pescaderias',compra='CompraPlaza'
const id=districtRooms.pescaderias

export function checkOrbera(check,city,plan){
  const titulo=plan+' · Orberá y las pescaderías · '
  const r=city.rooms.get(id)
  if(!city.survey){
    check(titulo+'El plano aproximado conserva el mercado sin la bajada de Juan Leal',()=>{
      const s=new Simulation(city)
      assert.ok(!r && !activityEntry(s,compra) && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:396,fin,
    cruces:['Calle Valero Rivera','Calle Javier Sanz','Calle Navarro Rodrigo','Calle Rambla Obispo Orberá','Calle San Leonardo','Calle García Alix'],
    vistas:['BusConcordia','EsquinaLeonardo','Alix',fin]})
  check(titulo+'La 419 enlaza con la Compañía de María, la nave y la bajada de la plaza',()=>{
    for(const key of ['PuertaCompania','NaveMercado',fin]){
      const s=new Simulation(city,{traffic:new Traffic(city)})
      const stop=city.transit.find(p=>p.ref===419)
      const lugar=boardingPlaces(city).find(v=>v.platform===stop)
      const departure=stop.departures.find(d=>d.line===6 || d.line===7)
      assert.ok(departure && s.visit({...lugar,departure},false),key)
      const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
      assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}) && leavePassenger(s))
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),city.vistasBarrio.get(barrio).get(key).access)<.17,key)
      if(key===fin)assert.ok(s.doorway===r)
    }
  })
  check(titulo+'Bajar, pasar por los puestos 34, 26 y 16 y volver a subir hasta Juan Leal',()=>{
    const s=new Simulation(city)
    assert.ok(r && s.visit(districtEntry(barrio,fin),false) && s.doorway===r)
    const ir=(...pts)=>follow(s,pts.map(q=>r.point(...q)))
    assert.ok(s.interact() && s.room===r && s.exitDoor===0 && !s.roomAction)
    const y=s.walker.y
    ir([0,2.411],[-5.623,2.411])
    assert.ok(Math.abs(y-s.walker.y-2.608)<.05)
    assert.match(s.roomAction,/gamba roja/)
    assert.ok(s.interact() && s.roomState.siguiente.n===26)
    ir([0,2.411],[0,-4.115],[5.623,-4.115])
    assert.match(s.roomAction,/pulpo/)
    assert.ok(s.interact() && s.roomState.siguiente.n===16)
    ir([0,-4.115],[0,-6.269])
    assert.match(s.roomAction,/sardinas/)
    assert.ok(s.interact() && s.roomState.hechos===3)
    ir([0,2.375],[0,9.82])
    assert.ok(s.exitDoor===0 && Math.abs(y-s.walker.y)<.05)
    assert.ok(s.interact() && !s.room && s.doorway===r)
  })
  check(titulo+'Siete comienzos, tres puestos distintos y un único timbre por compra',()=>{
    let avisos=0
    const s=new Simulation(city,{event:n=>{if(n==='bell')avisos++}})
    const fila=[[-5.623,2.412],[5.623,2.412],[-5.623,-4.115],[5.623,-4.115],[-6.089,-6.269],[0,-6.269],[6.089,-6.269]]
    for(const hz of [20,60,120])for(let i=0;i<fila.length;i++){
      assert.ok(beginActivity(s,activityEntry(s,compra)) && s.room===r && /gamba/.test(s.roomAction))
      const e=s.roomState,visitados=new Set()
      avisos=0
      for(const j of [i,(i+3)%7,(i+5)%7]){
        s.placeWalker(...r.point(...fila[j]),r.yaw)
        assert.match(s.roomAction,/^Pedir /)
        assert.ok(s.interact())
        visitados.add(e.ultimo.n)
        assert.equal(e.hechos,visitados.size)
        if(e.hechos<3){
          assert.match(s.roomAction,/Buscar el puesto/)
          assert.ok(s.interact() && e.hechos===visitados.size && avisos===0)
        }
        const t=e.detalle
        assert.ok(s.viewpoint(1/hz,.59).hideActor && s.viewpoint(1/hz,1.78).hideActor)
        assert.equal(e.detalle,t)
        for(let l=0;l<hz*2;l++)s.update(1/hz,{})
        assert.equal(e.detalle,0)
      }
      assert.equal(avisos,1)
      assert.match(s.roomAction,/otra compra/)
      assert.ok(s.interact() && e.hechos===1 && avisos===1)
    }
  })
  check(titulo+'Al viajar, salir o recuperar el coche se deja la compra y se recupera la puerta',()=>{
    const s=new Simulation(city)
    for(const salir of [()=>s.interact(),()=>s.visit(districtEntry(barrio,'Alix'),false),()=>s.recover()]){
      assert.ok(beginActivity(s,activityEntry(s,compra)) && s.interact())
      const t=new Simulation(city)
      t.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(!t.room && t.doorway===r)
      follow(s,[r.point(0,2.411)])
      advance(s,.1)
      assert.ok(!s.roomAction && !s.roomState.detalle)
      salir()
      assert.ok(!s.room && !s.roomState)
      assert.ok(beginActivity(s,activityEntry(s,'sala-'+id)) && s.exitDoor===0)
      assert.deepEqual(s.roomState,r.start())
    }
  })
}
