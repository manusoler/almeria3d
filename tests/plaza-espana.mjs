import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { otherViews } from '../src/arrivals.js'
import { fountainSound } from '../src/audio.js'
import { handle, peg, rail, tread } from '../src/ejercicio.js'
import { addressEntry } from '../src/map-fronts.js'
import { posture } from '../src/marcha.js'
import { along, distance, heading, inside, mul, offset, point, pose } from '../src/math.js'
import { cafeTable } from '../src/mobiliario.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { benchActor, sitPosture } from '../src/sentarse.js'
import { Simulation, at } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'

const plaza=(x,z)=>offset([947.02,875.895],x,z,.27286287445)
const visit=key=>districtEntry('Ciudad Jardín',key)
const gap=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]))

export function checkPlaza(check,city,world){
  check('Plaza de España · El paseo conserva el plano, las tres fuentes, el local y la pista de atletismo',()=>{
    const sim=new Simulation(city)
    const {park,play}=city.plazaEspana
    assert.ok(city.map.areas.includes(park) && city.map.areas.includes(play))
    const garden=city.streetProps.filter(o=>inside(o.x,o.z,park.points))
    assert.ok(garden.filter(o=>o.type==='bench').length>=16)
    const seat=city.restStops.get('Ciudad Jardín').seat
    assert.ok(garden.includes(seat) && !seat.occupied)
    for(const [x,z] of [[-89.56,25.24],[-63.58,25.45],[-43.98,25.44]]){
      const o=city.objectAt(...plaza(x,z),.01)
      assert.ok(o?.type==='wall' && o.radius>1 && o.height<.8)
    }
    const choices=otherViews(visit(),city)
    for(const key of ['Portico','Pergola','Plaza','Ejercicio','Quiosco','Cafe','Banco','Calle']){
      const entry=choices.find(v=>v.place.corner===key)
      assert.ok(entry,key)
      if(key==='Calle')assert.match(entry.name,/Juventud|Campra/)
      else if(key!=='Portico')assert.ok(inside(...sim.resolve(entry.place).access,park.points))
    }
    const shop=addressEntry(city,'quiosco plaza de españa',at(seat))
    assert.ok(shop?.premise && distance(shop.p,plaza(-114,23))<4)
    assert.ok(sim.visit(shop,false))
    assert.ok(distance(at(sim.player),shop.access)<.01)
    assert.ok(!city.collision(...shop.access,.4))
    const hut=city.buildingAt(...plaza(-114,23))
    assert.ok(hut?.modelled && hut.height<5)
    assert.equal(city.tables.filter(o=>inside(o.x,o.z,park.points)).length,3)
  })

  check('Plaza de España · Las cuatro sillas del quiosco tienen salida lateral y la taza vuelve a su plato al levantarse',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    assert.ok(sim.visit(visit('Cafe'),false))
    assert.ok(sim.walker.bench?.seat.cafe)
    const seats=city.cafeSeats.filter(o=>inside(o.x,o.z,city.plazaEspana.park.points))
    assert.equal(seats.length,4)
    for(const [index,seat] of seats.entries()){
      const {stand,cup,side}=seat.cafe
      const hz=[20,30,60,120][index]
      const run=s=>{for(let i=0;i<Math.round(s*hz);i++)sim.update(1/hz)}
      const actor=()=>{
        const p=benchActor(sim.walker),body=posture(p,sim.time)
        const rest=sitPosture(body,p,sim.time)
        for(const f of body.feet)assert.ok(gap(f.hip,[f.x,f.y,f.z])<.89301)
        return {p,rest}
      }
      sim.placeWalker(...offset(stand,side*.174,0,seat.yaw),seat.yaw)
      assert.equal(sim.nearbyBench?.seat,seat)
      assert.ok(sim.interact())
      run(1.2)
      assert.ok(!actor().rest.cup)
      run(1.8)
      const {p,rest}=actor()
      assert.ok(distance(at(p),at(seat))<.001)
      assert.ok(gap(mul(pose(p.x,p.y,p.z,p.yaw),rest.cup),cup)<.0001)
      assert.ok(Math.abs(cup[13]-seat.y-cafeTable.surface-cafeTable.plate)<.0001)
      run(3.5)
      const drink=actor().rest
      assert.ok(drink.cup[5]<.88 && drink.cup[13]>1.05)
      assert.ok(gap(drink.hands[1].pos,point(drink.cup,[.151,.06,.073]))<.001)
      const next=new Simulation(city)
      next.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!next.walker.bench && !city.collision(...at(next.player),.38))
      assert.equal(next.nearbyBench?.seat,seat)
      assert.ok(sim.interact())
      run(.35)
      assert.ok(actor().rest.cup[13]<drink.cup[13])
      assert.ok(distance(at(actor().p),at(seat))<.001)
      run(.7)
      assert.ok(!actor().rest.cup)
      run(1)
      assert.ok(!sim.walker.bench && !city.collision(...at(sim.walker),.38))
      assert.ok(distance(at(sim.walker),stand)<.001)
      assert.equal(sim.nearbyBench?.seat,seat)
    }
  })

  check('Plaza de España · El agua sigue los surtidores y cambia de lado cuando gira la cámara',()=>{
    const {fountains}=city.plazaEspana
    assert.equal(fountains.length,3)
    for(const {x,z,index} of fountains){
      const sim={city,player:{x:x-2.25,z},camera:{yaw:0},time:(Math.PI/2+index*.46)/2.08}
      const peak=fountainSound(sim)
      assert.ok(peak.pan>.7 && peak.gain>.08)
      sim.camera.yaw=Math.PI
      assert.ok(Math.abs(peak.pan+fountainSound(sim).pan)<1e-8)
      sim.lookBack=true
      assert.ok(fountainSound(sim).pan>.7)
      sim.time+=Math.PI/2.08
      assert.ok(fountainSound(sim).gain<peak.gain*.7)
      sim.room={}
      assert.equal(fountainSound(sim),undefined)
      sim.room=null
      sim.player.z+=40
      assert.equal(fountainSound(sim),undefined)
    }
  })

  check('Plaza de España · Se puede correr por ambos lados hasta el pórtico y atravesar las dos puertas del parque',()=>{
    const sim=new Simulation(city)
    const terrace=[[-119.5,28.55],[-109.51,28.11],[-109,25.39],[-94.5,25.46]]
    const church=[[-4.4,25.51],[-4.4,4.62]]
    const paths=[
      [...terrace,[-91.7,23.04],[-26,22.93],[-22.55,19.36],[-13.91,19.36],[-10.99,23.33],[-6.73,23.81],...church],
      [...terrace,[-91.66,27.986],[-25.91,28.16],[-22.72,31.477],[-13.88,31.477],[-13.5,28.53],[-7.5,27.96],...church],
      [[-18.21,14],[-18.21,22.72],[-20.54,23.924],[-22.4,24.56],[-22.4,26.12],[-20.48,26.7],[-17.85,27.75],[-17.85,31.51]]
    ]
    for(const route of paths){
      const path=route.map(p=>plaza(...p))
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],n=Math.ceil(distance(a,b)/.19)
        for(let j=0;j<=n;j++){
          const p=along(a,b,j/n)
          assert.ok(!city.collision(...p,.44),p.join(','))
          const height=sim.groundY(...p)-city.land.base(...p)
          assert.ok(height<.16 && height>-.14)
        }
      }
      for(const hz of [20,30,60,120]){
        sim.visit(visit('Quiosco'),false)
        sim.placeWalker(...path[0],heading(path[0],path[1]))
        sim.resetCamera()
        for(const target of path.slice(1)){
          const limit=hz*(distance(at(sim.player),target)/2+1.25)
          for(let j=0;j<limit && distance(at(sim.player),target)>.149;j++){
            sim.camera.yaw=heading(at(sim.player),target)
            sim.update(1/hz,{forward:1,run:true})
          }
          assert.ok(distance(at(sim.player),target)<=.149,[hz,target].join(' · '))
        }
      }
    }
  })

  check('Plaza de España · Los ocho aparatos se pueden usar y las manos y los pies siguen las piezas móviles',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    const stations=city.streetProps.filter(o=>o.exercise && inside(o.x,o.z,city.plazaEspana.park.points))
    assert.equal(stations.length,8)
    assert.equal(new Set(stations.map(o=>o.exercise)).size,4)
    for(const seat of stations){
      const {x,z,y,yaw,exercise:model}=seat
      const root=pose(x,y,z,yaw)
      const parts=world.movingParts.flatMap(p=>p.motions).filter(motion=>{
        const m=motion(0)
        return Math.hypot(m[12]-x,m[14]-z)<.83
      })
      assert.equal(parts.length,model.radius && !model.span?1:2)
      const access=offset([x,z],.05,1.31,yaw)
      sim.travel(...access,false)
      sim.placeWalker(...access,yaw)
      sim.resetCamera()
      assert.equal(sim.nearbyBench?.seat,seat)
      assert.ok(sim.interact())
      let max=0,walked
      for(let j=0;j<288;j++){
        if(j===229)assert.ok(sim.interact())
        sim.update(1/30)
        const actor=benchActor(sim.walker)
        if(!actor.settle)continue
        const body=posture(actor,sim.time)
        const rest=sitPosture(body,actor,sim.time)
        const chest=pose(body.sway,body.height,0,body.twist+rest.twist,body.pitch+rest.lean,body.roll+rest.tilt*.186)
        for(const [i,hand] of rest.hands.entries()){
          const foot=body.feet[i],s=i?1:-1
          assert.ok(gap(foot.hip,[foot.x,foot.y,foot.z])<.89301)
          if(hand.weight===1)assert.ok(gap(point(chest,[s*.19,.428,.004]),hand.pos)<.55)
        }
        const b=sim.walker.bench
        if(!b.exercise || b.rising)continue
        walked??=sim.distanceWalked
        assert.equal(sim.distanceWalked,walked)
        const cam=sim.viewpoint(0)
        assert.ok(!cam.swing && cam.exercise.seat===seat)
        max=Math.max(max,Math.abs(cam.exercise.angle))
        for(const [i,hand] of rest.hands.entries()){
          const s=i?1:-1,motion=parts[i]||parts[0],frame=motion(sim.time,cam.exercise)
          assert.deepEqual(frame,motion(sim.time,sim.viewpoint(0).exercise))
          const foot=body.feet[i]
          if(model.drop){
            const ankle=point(frame,[s*tread,.087-model.drop,0])
            assert.ok(gap(ankle,point(root,[foot.x,foot.y,foot.z]))<.001)
            assert.ok(Math.abs(foot.pitch-s*cam.exercise.angle)<1e-8)
          }else assert.ok(Math.abs(foot.y-.087)<.001)
          const grip=model.levers?point(frame,[s*handle[0],handle[1],handle[2]]):
            model.drop?point(root,[s*rail[0],rail[1],rail[2]]):
            point(frame,[(model.span?1:s)*model.radius,0,peg])
          assert.equal(hand.weight,1)
          assert.ok(gap(grip,point(root,hand.pos))<.09)
        }
      }
      assert.ok(max>.99*model.limit && max<=model.limit)
      assert.ok(!sim.walker.bench && !sim.exercise)
      assert.ok(!city.collision(...at(sim.walker),.36))
      assert.equal(sim.nearbyBench?.seat,seat)
    }
  })

  check('Plaza de España · El ritmo usa tiempo de simulación y la partida se recupera junto al aparato',()=>{
    let ref
    for(const hz of [20,30,60,120]){
      const sim=new Simulation(city),place=visit('Ejercicio')
      const run=(seconds,keys={})=>{
        for(let i=0;i<Math.round(hz*seconds);i++)sim.update(1/hz,keys)
      }
      sim.view=2
      assert.ok(sim.visit(place,false))
      run(4)
      const {exercise:cycle,seat}=sim.walker.bench
      assert.equal(cycle.reps,1)
      run(4,{forward:1})
      assert.equal(cycle.reps,4)
      const cam=sim.viewpoint(0)
      assert.ok(cam.inside && cam.target[1]<cam.eye[1]-.6)
      const vals=[cycle.turns,cam.exercise.angle,...cam.eye]
      if(ref)assert.ok(gap(vals,ref)<1e-8)
      else ref=vals
      const saved=snapshot(sim)
      assert.ok(!city.collision(...at(saved.walker),.36))
      const next=new Simulation(city)
      next.resumeFrom(restorable(saved,city.map))
      assert.ok(!next.exercise && !next.walker.bench)
      assert.equal(next.nearbyBench?.seat,seat)
      assert.ok(next.interact())
      next.update(.1)
      assert.equal(next.exercise.angle,0)
      assert.equal(sim.exercise.angle,cam.exercise.angle)
      sim.calm=true
      run(2.5)
      const eye=sim.viewpoint(0).eye
      run(.5)
      assert.ok(Math.abs(sim.exercise.angle)<seat.exercise.limit*.47)
      assert.deepEqual(eye,sim.viewpoint(0).eye)
      const reps=cycle.reps
      sim.jump()
      run(.75)
      assert.ok(sim.walker.bench.rising && !sim.walker.jump)
      assert.equal(sim.exercise.angle,0)
      assert.equal(cycle.reps,reps)
      run(1.1)
      assert.ok(!sim.exercise && !sim.walker.bench)
      assert.ok(sim.visit(place,false))
      sim.recover()
      assert.ok(!sim.exercise && !sim.walker.bench)
      assert.ok(sim.visit(place,false))
      run(3)
      assert.ok(sim.visit(places[30],false))
      assert.ok(!sim.exercise && !sim.walker.bench)
    }
  })
}
