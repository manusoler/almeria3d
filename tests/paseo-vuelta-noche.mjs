import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { stopChoices } from '../src/choices.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro'

export function checkVueltaNoche(check,city,plan){
  const titulo=plan+' · Noche de pubs · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva los planes de los Burros',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoBurros') && !activityEntry(s,'PaseoNoche') && !activityEntry(s,'PaseoCabina'))
    })
    return
  }
  paseoCapital(check,city,titulo+'Desde Séneca · ',{barrio,ruta:'PaseoNoche',metros:621,
    cruces:['Calle Séneca','Calle Real','Calle Murillo'],fin:'NocheBrutus',vistas:['NocheRock','NocheBrutus']})
  paseoCapital(check,city,titulo+'Desde Brutus · ',{barrio,ruta:'PaseoCabina',metros:298,
    cruces:['Calle Real','Calle Eduardo Pérez'],fin:'NochePalo',vistas:['DeBrutus','NochePalo']})

  check(titulo+'El paseo se retoma al salir del Porrón, del billar y al cargar la partida',()=>{
    const s=new Simulation(city),grupo=city.vistasBarrio.get(barrio)
    assert.ok(beginActivity(s,activityEntry(s,'PaseoNoche')))
    const paradas=[
      ['PuertaPorron','PuertaPorron',districtRooms.porron,[[.146,2.528],[-.138,.837],[-.872,-1.261]],'Jugar a los dardos'],
      ['EntradaTrece','PuertaTrece',districtRooms.trece,[[2.784,3.966],[1.132,2.724],[-.398,2.053]],'Jugar al billar']
    ]
    for(const [acera,puerta,id,camino,accion] of paradas){
      const r=city.rooms.get(id),p=s.route.points
      const i=p.findIndex(t=>distance(t,grupo.get(acera).access)<.05)
      assert.ok(i>0,acera)
      follow(s,p.slice(1,i+1))
      if(puerta!==acera)follow(s,[grupo.get(puerta).access])
      assert.ok(s.doorway===r && s.interact() && s.room===r,puerta)
      const entrada=at(s.player),dentro=camino.map(t=>r.point(...t))
      follow(s,dentro)
      assert.equal(s.roomAction,accion)
      assert.ok(s.interact() && s.roomState.practica)
      advance(s,.91)
      s.jump()
      advance(s,.53)
      s.jump()
      advance(s,3.6)
      const t=new Simulation(city)
      t.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(!t.room && t.doorway===r && t.goal?.corner==='NocheBrutus',puerta)
      assert.ok(t.route?.guidedWalk && t.route.edges.some(e=>e.road.name==='Calle Sócrates'),puerta)
      assert.ok(s.interact() && !s.roomState.practica)
      follow(s,[dentro[1],dentro[0],entrada])
      assert.ok(s.exitDoor===0 && s.interact() && !s.room,puerta)
      assert.equal(s.goal?.corner,'NocheBrutus')
      assert.ok(s.route?.guidedWalk && Math.abs(s.route.total-t.route.total)<.4,puerta)
    }
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && s.doorway===city.rooms.get(districtRooms.brutus))
    s.target(activityEntry(s,'PaseoNoche').start)
    for(const [acera,puerta,id] of paradas.toReversed()){
      const p=s.route.points,i=p.findIndex(t=>distance(t,grupo.get(acera).access)<.05)
      assert.ok(i>0,acera)
      follow(s,p.slice(1,i+1))
      if(puerta!==acera)follow(s,[grupo.get(puerta).access])
      assert.ok(s.doorway===city.rooms.get(id) && s.interact() && s.exitDoor===0,puerta)
      assert.ok(s.interact() && !s.room && s.goal?.corner==='NocheRock',puerta)
      assert.ok(s.route?.guidedWalk && s.route.edges.some(e=>e.road.name==='Calle Séneca'),puerta)
    }
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && s.doorway===city.rooms.get(districtRooms.psychedelic))
  })

  check(titulo+'Desde la acera se pueden encadenar los paseos sin cambiar la hora ni traer el coche',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,'PaseoNoche')))
    const auto=at(s.car)
    // Volver a empezar a pie en Séneca, con la puerta libre para entrar.
    s.target(null)
    for(const [key,fin,id,pasos] of [
      ['PaseoNoche','NocheBrutus',districtRooms.psychedelic,2],
      ['PaseoCabina','NochePalo',districtRooms.brutus,3]
    ]){
      assert.ok(s.doorway===city.rooms.get(id) && s.interact() && s.room===city.rooms.get(id),key)
      assert.ok(!s.nearbyWalk && s.interact() && !s.room,key)
      const tramo=activityEntry(s,key).parkWalk
      follow(s,tramo.points.slice(1,pasos+1))
      assert.ok(!s.doorway && s.nearbyWalk?.goal.corner===fin,key)
      assert.deepEqual(stopChoices(s),[])
      const ahora=s.hour,p=at(s.player)
      assert.ok(s.interact() && s.goal?.corner===fin && s.route?.guidedWalk,key)
      assert.equal(s.hour,ahora)
      assert.deepEqual(at(s.player),p)
      assert.ok(!s.nearbyWalk)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && !s.room)
    }
    assert.ok(s.doorway===city.rooms.get(districtRooms.paloSanto))
    assert.deepEqual(at(s.car),auto)
  })

  check(titulo+'El GPS comparte la red de aceras sin perder las entradas de cada portal',()=>{
    const grupo=city.vistasBarrio.get(barrio)
    for(const keys of [
      ['DesdeSilva','DesdeSiloy','UnionEste','CasaTeja','MiradorAscuas','DeLaTabla','LuqueOnce',
        'FrenteAPiripi','BancosSanPedro','EntradaEgea','TerrazaEgea'],
      ['HaciaCuatro','HaciaCafetin','BocaSocrates','HaciaOfalia','DesdeEva','HaciaLaUnion']
    ]){
      const inicio=grupo.get(keys[0])
      const red=city.footpaths.find(r=>r.canJoin===inicio.parkWalk.canJoin)
      assert.ok(red?.gates.length)
      const desde=red.net.nearest(...inicio.access,{radius:.1})
      for(const key of keys){
        const {streetWalk,parkWalk,access}=grupo.get(key)
        assert.equal(parkWalk.canJoin,red.canJoin,key)
        assert.equal(streetWalk.canJoin,red.canJoin,key)
        const hasta=red.net.nearest(...access,{radius:.1})
        assert.ok(hasta && red.net.path(desde,hasta,false),key)
      }
    }
  })

  check(titulo+'Se puede parar a cantar entre el futbolín y la pista sin perder la salida',()=>{
    const s=new Simulation(city)
    const uno=activityEntry(s,'PaseoNoche'),dos=activityEntry(s,'PaseoCabina')
    const {psychedelic,brutus,paloSanto}=districtRooms
    assert.ok(uno && dos && distance(uno.goal.access,dos.start.access)<.01)
    assert.ok(beginActivity(s,uno) && s.hour>=21 && s.doorway===city.rooms.get(psychedelic))
    const tramos=new Set(s.route.edges.map(e=>e.road.name))
    for(const nombre of ['Real','Siloy','la Unión','Padre Luque','San Pedro','Guzmán','Sócrates','Conde Ofalia']){
      assert.ok(tramos.has('Calle '+nombre),nombre)
    }
    const p=s.route.points
    follow(s,p.slice(1))
    assert.ok(!s.goal && s.doorway===city.rooms.get(brutus))
    assert.ok(s.interact() && s.room===city.rooms.get(brutus))
    assert.ok(s.interact() && !s.room && s.doorway===city.rooms.get(brutus))
    const a=at(s.player)
    assert.ok(beginActivity(s,dos) && s.hour>22 && distance(a,at(s.player))<.32)
    assert.ok(s.route.edges.some(e=>e.road.name==='Calle Trajano'))
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && s.doorway===city.rooms.get(paloSanto))
    assert.ok(s.interact() && s.room===city.rooms.get(paloSanto))
  })
}
