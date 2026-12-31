import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { stopChoices } from '../src/choices.js'
import { distance } from '../src/math.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Casco histórico',ruta='PaseoReloj',fin='EsferaCatedral'
const vistas=['DesdePaloSanto','EsquinaXiquena','AlaHotel','VeladoresHotel','EntrePalmeras',fin]

export function checkReloj(check,city,plan){
  const titulo=plan+' · Desde la discoteca hasta el reloj · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva el reloj sin anunciar la discoteca',()=>{
      assert.ok(city.nochevieja && !activityEntry(new Simulation(city),ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:59,cruces:['Calle Conde Xiquena','Plaza de la Catedral'],fin,vistas})
  check(titulo+'La puerta permite entrar a bailar y al salir se puede continuar hasta la torre',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,'PaseoCabina')))
    const auto=at(s.car)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && s.doorway===city.rooms.get(districtRooms.paloSanto))
    assert.ok(s.interact() && s.room && s.interact() && !s.room)
    const paseo=activityEntry(s,ruta)
    assert.ok(distance(paseo.start.access,at(s.player))<.32)
    follow(s,paseo.parkWalk.points.slice(1,3))
    assert.ok(!s.doorway && s.nearbyWalk?.goal.corner===fin)
    assert.deepEqual(stopChoices(s),[])
    const hora=s.hour,p=at(s.player)
    assert.ok(s.interact() && s.goal?.corner===fin && s.route?.guidedWalk)
    assert.equal(s.hour,hora)
    assert.deepEqual(at(s.player),p)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),city.nochevieja.access)<.17)
    assert.deepEqual(at(s.car),auto)
  })
  check(titulo+'El paseo funciona cualquier día y solo el 31 de diciembre permite tomar las uvas',()=>{
    const hora=Date.now
    try{
      Date.now=()=>Date.UTC(2026,11,30,22,59)
      const s=new Simulation(city)
      assert.ok(beginActivity(s,activityEntry(s,ruta)))
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && !s.juntoReloj && !activityEntry(s,'Uvas'))
      Date.now=()=>Date.UTC(2026,11,30,23)
      assert.ok(s.juntoReloj)
      assert.deepEqual(stopChoices(s),[])
      assert.ok(s.interact() && s.uvas?.año===2027)
    }finally{Date.now=hora}
  })
}
