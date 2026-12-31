import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { boardingPlaces } from '../src/platforms.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const locales=[
  ['El Zapillo','Rachid','KebabRachid',districtRooms.rachid,'Paterna del Río 47','Gran Kebab Rachid'],
  ['La Goleta','RachidVega','KebabVega',districtRooms.rachidVega,'Árbol de la Seda 155','Gran Kebab Rachid 2']
]

export function checkRachid(check,city,plan){
  for(const [barrio,vista,key,id,calle,rotulo] of locales){
    const titulo=plan+' · '+barrio+' · '+rotulo+' · '
    const r=city.rooms.get(id)
    if(city.survey){
      const seda=id===districtRooms.rachidVega,parada=seda?'BusSeda':'BusZapillo',ref=seda?367:165
      paseoCapital(check,city,titulo,{barrio,ruta:'Paseo'+vista,metros:seda?119:126,fin:vista,vistas:[parada],
        cruces:seda?['Calle Árbol de la Seda','Calle Galán de Noche']:['Calle Villaricos','Calle Paterna del Río']})
      check(titulo+'Desde el autobús se llega a pie a la puerta',()=>{
        const s=new Simulation(city,{traffic:new Traffic(city)})
        const stop=city.transit.find(p=>p.ref===ref)
        const lugar=boardingPlaces(city).find(v=>v.platform===stop)
        const departure=stop.departures.find(d=>d.line===(seda?7:18))
        assert.ok(departure && s.visit({...lugar,departure},false))
        const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
        assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}) && leavePassenger(s))
        s.target(districtEntry(barrio,vista))
        assert.ok(s.route?.guidedWalk)
        follow(s,s.route.points.slice(1))
        assert.ok(!s.goal && s.doorway===r)
      })
    }
    check(titulo+'El rótulo, el número y la ficha de barrio dan a la misma puerta',()=>{
      const s=new Simulation(city)
      const v=city.vistasBarrio.get(barrio)?.get(vista)
      assert.ok(v && r && v.roomId===r.id)
      assert.ok(!city.collision(...v.access,.37) && !city.net.surface(...v.access,.3,true))
      for(const q of [calle,rotulo,'Rachid '+barrio.replace('El ','')]){
        const comercio=addressEntry(city,q,[120,80])
        assert.ok(comercio && s.visit(comercio,false),q)
        assert.ok(s.doorway===r && distance(at(s.walker),v.access)<.13,q)
      }
      assert.ok(s.visit(districtEntry(barrio,vista),true) && s.drive)
      assert.ok(!carCollision(city,s.car.x,s.car.z,s.car.yaw))
      advance(s,.4)
      s.interact()
      advance(s,1.8)
      assert.ok(!s.drive && s.route?.guidedWalk)
      follow(s,s.route.points.slice(1))
      assert.ok(s.doorway===r && distance(at(s.walker),v.access)<.17)
      const coche=at(s.car)
      assert.ok(s.interact() && s.room===r && s.exitDoor===0 && !s.roomAction)
      assert.ok(r.blocked(...r.point(-.375,.195)) && r.blocked(...r.point(r.w-.742,r.d-(r.vega?2.124:1.739))))
      follow(s,[r.point(-.597,1.247),r.point(.649,1.241)])
      assert.match(s.roomAction,/ternera/)
      const vuelta=new Simulation(city)
      vuelta.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(!vuelta.room && vuelta.doorway===r)
      follow(s,[r.point(.076,r.d-.71)])
      assert.ok(s.exitDoor===0 && s.interact() && !s.room && s.doorway===r)
      assert.ok(distance(at(s.car),coche)<.02 && distance(at(s.walker),v.access)<.23)
    })
    check(titulo+'Cada combinación llega en una bandeja y suena un único aviso',()=>{
      let aviso=0
      const s=new Simulation(city,{event:n=>{if(n==='bell')aviso++}})
      const visita=districtEntry(barrio,key)
      assert.ok(s.visit(visita,false) && s.room===r && s.roomAction)
      assert.ok(beginActivity(s,activityEntry(s,'sala-'+id)) && s.exitDoor===0)
      for(const hz of [20,30,120])for(const carne of [0,1])for(const salsa of [0,1]){
        assert.ok(beginActivity(s,activityEntry(s,key)) && s.room===r)
        const elegir=i=>follow(s,[r.point(i?.75:-.75,1.129)])
        const esperar=t=>{for(let k=0;k<Math.round(hz*t);k++)s.update(1/hz,{})}
        elegir(carne)
        assert.match(s.roomAction,carne?/ternera/:/pollo/)
        assert.ok(s.interact() && s.roomState.carne===carne)
        elegir(salsa)
        assert.match(s.roomAction,salsa?/picante/:/yogur/)
        aviso=0
        assert.ok(s.interact() && s.roomState.salsa===salsa)
        esperar(1)
        const t=s.roomState.t
        assert.ok(s.viewpoint(1/hz,.59).hideActor && s.viewpoint(1/hz,1.78).hideActor)
        assert.equal(s.roomState.t,t)
        assert.ok(s.interact() && s.roomState.recogida==null && !aviso)
        esperar(1.6)
        assert.match(s.roomAction,/Recoger/)
        assert.ok(s.interact() && s.roomState.recogida===0)
        esperar(1.5)
        assert.equal(aviso,1)
        assert.deepEqual(s.roomState,r.start())
      }
    })
    check(titulo+'El pedido se puede dejar y se descarta al salir, viajar o recuperar el coche',()=>{
      const s=new Simulation(city)
      const entrar=()=>beginActivity(s,activityEntry(s,key))
      for(const salir of [()=>s.interact(),()=>s.visit(districtEntry(barrio,vista),false),()=>s.recover()]){
        assert.ok(entrar() && s.interact() && s.interact())
        assert.ok(s.viewpoint(.01).hideActor)
        follow(s,[r.point(0,r.d-.72)])
        assert.ok(!s.viewpoint(.01).hideActor && !s.roomAction)
        salir()
        assert.ok(!s.room && !s.roomState)
        assert.ok(entrar())
        assert.deepEqual(s.roomState,r.start())
      }
    })
  }
}
