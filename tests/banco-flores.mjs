import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { carCollision } from '../src/driving.js'
import { distance, offset } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

export function checkBancoFlores(check,city,plan){
  if(!city.survey)return
  const zona=city.vistasBarrio.get('Centro'),sitio=k=>districtEntry('Centro',k)
  const titulo=plan+' · Plaza de las Flores · '
  check(titulo+'El lado libre del banco de Lennon deja entrar y levantarse hacia Azara',()=>{
    const s=new Simulation(city),item=activityEntry(s,'BancoLennon')
    const {seat,access}=zona.get('BancoLennon')
    assert.ok(item && beginActivity(s,item))
    advance(s,2.38)
    assert.equal(s.walker.bench?.seat,seat)
    assert.ok(seat.pew)
    const estatua=offset([seat.x,seat.z],-.841,.091,seat.yaw)
    assert.ok(city.collision(...estatua,.119))
    assert.ok(s.interact())
    advance(s,2.74)
    assert.ok(!s.walker.bench && distance(access,at(s.walker))<.054)
    assert.ok(!city.collision(...at(s.walker),.368))
    paso(city,access,zona.get('Lennon').access,true)
  })
  check(titulo+'Se llega desde Siloy sin cortar la terraza del Torreluz ni pisar un alcorque',()=>{
    for(const k of ['Lennon','BancoLennon']){
      const s=new Simulation(city),v=zona.get(k)
      assert.ok(v?.streetWalk && s.visit(sitio(k),true) && s.drive,k)
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw),k)
      const {points}=v.streetWalk
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      advance(s,.4)
      s.interact()
      advance(s,1.8)
      assert.ok(s.route?.guidedWalk,k)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(v.access,at(s.walker))<.17,k)
      if(v.seat)assert.equal(s.nearbyBench?.seat,v.seat)
    }
  })
}
