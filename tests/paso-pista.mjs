import assert from 'node:assert/strict'
import { courtPoint } from '../src/baloncesto.js'
import { newBike } from '../src/bicicleta.js'
import { contact,person,twoWheels } from '../src/contactos.js'
import { racePose } from '../src/cronometro.js'
import { distance } from '../src/math.js'
import { newScooter } from '../src/scooter.js'
import { at,Simulation } from '../src/simulation.js'

export function checkAthletes(check,city,plan){
  check(plan+' · los deportistas rodean al personaje sin arrastrar la bici ni el patinete',()=>{
    const sim=new Simulation(city),s=sim.sports
    for(const mode of ['a pie','en bici','en patinete'])for(const hz of [20,30,60]){
      for(const [a,field,start,time] of [[s.runner,racePose(city.track,400,356+2.7*2.65),0,2.7],
        [s.shooter,city.adela,0,1.75],[s.team[2],city.pickup,5,8.1]]){
        // Ocupar el lugar de un futuro apoyo antes de que llegue el deportista.
        sim.time=time
        assert.ok(sim.travel(field.x,field.z,false))
        s.update(sim)
        const pos=at(a)
        sim.time=start
        sim.placeWalker(...pos,a.yaw)
        if(mode==='en bici')sim.bike=newBike(city.bicycles[0])
        if(mode==='en patinete')sim.scooter=newScooter()
        s.update(sim)
        const p=sim.walker
        const body=sim.rider?twoWheels(p,!!sim.bike):person(p,.318)
        const label=[mode,hz,a.style].join(' · ')
        for(let i=0;i<6*hz;i++){
          const before=at(a)
          sim.update(1/hz)
          assert.ok(distance(pos,at(p))<.00001,label)
          assert.ok(distance(before,at(a))*hz<6,label)
          for(const who of s.actors)assert.ok(!contact(person(who,.285*who.size),body),label)
        }
        if(a===s.runner)assert.ok(distance(at(a),at(racePose(city.track,400,a.meters)))<.001)
      }
    }
  })

  check(plan+' · al esquivar la bici el tiro sale de las manos y conserva su parábola hasta el aro',()=>{
    const sim=new Simulation(city),{sports:s}=sim,{shooter:p,smallBall:ball}=s
    sim.time=1.75
    assert.ok(sim.travel(city.adela.x,city.adela.z,false))
    s.update(sim)
    const spot=at(p),rim=courtPoint(city.adela,0,0)
    sim.placeWalker(...spot,p.yaw)
    sim.bike=newBike(city.bicycles[0])
    let release,previous
    for(let i=0;i<=600;i++){
      sim.time=i/100
      s.update(sim)
      if(previous)assert.ok(Math.hypot(ball.x-previous.x,ball.y-previous.y,ball.z-previous.z)<.11)
      previous={...ball}
      if(i===240){
        release=at(ball)
        assert.ok(distance(at(p),spot)>.56)
        assert.ok(distance(release,at(p))<.44)
      }
      if(i>=240 && i<=344){
        const t=(i-240)/104
        const target=release.map((x,j)=>x+(rim[j]-x)*t)
        assert.ok(distance(at(ball),target)<.00001)
      }
      if(i===344)assert.ok(Math.abs(ball.y-city.adela.rimY)<.0001)
    }
  })
}
