import assert from 'node:assert/strict'
import { district, places } from '../src/almeria.js'
import { barTop, barX, footing, head, stick } from '../src/baquetas.js'
import { carCollision } from '../src/driving.js'
import { pitch, playBars } from '../src/eco.js'
import { posture } from '../src/marcha.js'
import { along, distance, heading, offset, point, pose } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { besideStop, boardingPlaces } from '../src/platforms.js'
import { awnings } from '../src/pajaros-plan.js'
import { followMusic } from '../src/paseo-pajaros.js'
import { districtEntry, districtOptions } from '../src/rincones.js'
import { benchActor, sitPosture } from '../src/sentarse.js'
import { Simulation, at } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'

const visits=[['San Luis','Metalofono',52],['La Loma','Xilofono',25]]
const wait=(sim,t,hz=30)=>{
  for(let i=0;i<Math.round(t*hz);i++)sim.update(1/hz)
}
const gap=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]))

export function checkBirds(check,city,plan){
  const title=plan+' · San Luis y La Loma · '
  check(title+'Las dos plazas conservan la calle anterior y los accesos a pie y en coche',()=>{
    const sim=new Simulation(city)
    for(const [name,key,old] of visits){
      const views=districtOptions(districtEntry(name),city)
      assert.ok(views.some(v=>v.place.corner===key))
      const previous=sim.resolve(districtEntry(name,'Calle'))
      const ref=sim.resolve(places[old])
      assert.deepEqual(previous.access,ref.access||ref.p)
      for(const {place} of views){
        const shot=sim.resolve(place)
        assert.ok(sim.visit(place,false))
        if(place.insideAt){
          const room=city.rooms.get(shot.roomId)
          assert.ok(room && sim.room===room && room.arrivals[place.insideAt])
          const [x,z]=room.arrivals[place.insideAt]
          assert.ok(distance(at(sim.player),room.point(x,z))<.01)
          assert.ok(!room.blocked(...at(sim.player),.34))
        }else{
          assert.ok(distance(at(sim.player),shot.access)<.01)
          assert.ok(!city.collision(...at(sim.player),.34))
        }
        assert.ok(sim.visit(place,true))
        const {x,z,yaw}=sim.car
        assert.ok(!carCollision(city,x,z,yaw),place.corner)
        if(place.corner!=='Calle')assert.equal(district(x,z),name)
      }
    }
    sim.visit(districtEntry('San Luis'),false)
    const {square}=city.birdWalk
    for(const row of awnings)for(const [x,z] of row){
      const p=offset(square,x,z,square[2])
      const seat=city.objectAt(...p,.12)
      assert.equal(seat?.type,'bench')
      sim.placeWalker(...offset(p,0,-1.114,seat.yaw),seat.yaw)
      assert.equal(sim.nearbyBench?.seat,seat)
      assert.ok(sim.interact())
      wait(sim,2.4)
      assert.equal(sim.walker.bench.t,1.23)
      sim.interact()
      wait(sim,1.5)
      assert.ok(!sim.walker.bench)
    }
  })

  check(title+'La cámara evita los pilares y acompaña la recogida de las baquetas',()=>{
    const sim=new Simulation(city)
    for(const [name,key] of visits){
      for(const view of [0,1,2])for(const aspect of [.49,1.78]){
        sim.view=view
        sim.visit(districtEntry(name,key),false)
        let prev
        for(let i=0;i<60;i++){
          sim.update(1/30)
          const cam=sim.viewpoint(1/30,aspect)
          const [x,y,z]=cam.eye
          if(view!==2){
            const obj=city.objectAt(x,z,.123)
            assert.ok(!obj || obj.height<y-city.land.height(x,z))
          }else if(prev){
            assert.ok(gap(cam.eye,prev.eye)<.146)
            assert.ok(gap(cam.target,prev.target)<.22)
          }
          prev=cam
        }
        assert.ok(sim.music)
      }
    }
  })

  check(title+'El golpe coincide con el sonido y el suelo al cambiar de cámara y de ritmo',()=>{
    const notes=[]
    const sim=new Simulation(city,{event:(event,n)=>{if(event==='bar')notes.push(n)}})
    for(const [name,key] of visits)for(const hz of [20,30,60,120]){
      sim.view=hz===30?2:0
      sim.visit(districtEntry(name,key),false)
      const {seat}=sim.walker.bench
      wait(sim,2,hz)
      assert.equal(sim.music.tone,seat.bars.tone)
      assert.equal(sim.location.name,seat.bars.name)
      const before=sim.music.time
      const {eye,target}=sim.viewpoint(1/hz,.49)
      assert.ok(eye.every(Number.isFinite))
      assert.ok(gap(target,[seat.x,seat.y+barTop,seat.z])<.001)
      assert.ok(playBars(sim,'view'))
      assert.ok(!sim.viewpoint(1/hz,1.78).inside)
      assert.equal(sim.music.time,before)
      const saved=new Simulation(city)
      saved.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!saved.music && !saved.walker.bench)
      assert.equal(saved.nearbyBench?.seat,seat)
      for(const i of [3,0,4,7]){
        assert.ok(playBars(sim,'bar'+(i+1)))
        sim.update(.086,{forward:1,right:1})
        assert.deepEqual(notes.shift(),{tone:seat.bars.tone,hz:pitch(seat.bars.tone,i)})
        const actor=benchActor(sim.walker),body=posture(actor,sim.time)
        const {sticks,hands}=sitPosture(body,actor,sim.time)
        const side=i<4?0:1,frame=sticks[side]
        const strike=point(frame,[0,0,-stick])
        assert.ok(gap(strike,[barX(i),barTop+head,-footing])<.0001)
        assert.ok(gap(hands[side].pos,point(frame,[0,0,0]))<.1)
        for(const f of body.feet){
          const [x,,z]=point(pose(actor.x,actor.y,actor.z,actor.yaw),[f.x,0,f.z])
          assert.ok(Math.abs(actor.y+f.floor-sim.groundY(x,z))<.001)
          assert.ok(gap(f.hip,[f.x,f.y,f.z])<.89301)
        }
        wait(sim,.2,hz)
        assert.ok(sim.musicFrame.pulse>0)
      }
      playBars(sim,'echo')
      wait(sim,.1,hz)
      assert.ok(sim.interact())
      assert.ok(!sim.music)
      wait(sim,1.5,hz)
      assert.ok(!sim.walker.bench && !notes.length)
      assert.equal(sim.nearbyBench?.seat,seat)
      assert.ok(sim.interact())
      wait(sim,2,hz)
      assert.equal(sim.music.mode,'free')
      sim.recover()
      assert.ok(!sim.music && !sim.walker.bench)
    }
  })

  check(title+'Los pasos de peatones y los accesos quedan libres con los coches aparcados',()=>{
    const {points,crossings,signs,onCrossing}=city.birdWalk
    assert.ok(signs.length>=3)
    for(const [x,z] of crossings){
      const {e,t}=city.net.nearest(x,z,{drive:true,radius:5})
      assert.ok(e.crossings?.some(d=>Math.abs(d-t*e.len)<.1))
      for(const o of city.features.near(x,z,10))assert.ok(!onCrossing(o.x,o.z),o.type+' en '+[x,z])
    }
    for(let i=1;i<points.length;i++){
      const n=Math.ceil(distance(points[i-1],points[i])/.14)
      for(let j=0;j<=n;j++){
        const p=along(points[i-1],points[i],j/n)
        assert.ok(!city.collision(...p,.385),p.join(', '))
      }
    }
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    sim.traffic.enabled=true
    for(const [name,key] of visits){
      sim.visit(districtEntry(name,key),false)
      wait(sim,2.2)
      assert.ok(sim.music)
      playBars(sim,'echo')
      sim.visit(districtEntry(name,'Calle'),false)
      assert.ok(!sim.music && !sim.walker.bench)
    }
  })

  if(city.survey)check(title+'Un turismo deja libre el paso de Mirlo al cruzar andando o de lado',()=>{
    const {e}=city.net.nearest(1438.6,-983.04,{drive:true,radius:5})
    assert.equal(e.road.name,'Calle Mirlo')
    const parked={x:1393,z:-950,speed:0,yaw:0}
    for(const hz of [20,30,60,120]){
      const traffic=new Traffic(city)
      const car={id:1,e,reverse:false,x:1425.27,z:-982.29,yaw:e.yaw,speed:7.27,base:7.27,
        dist:12.49,side:1,phase:0,age:0,gait:1,stuck:0}
      traffic.cars.push(car)
      const p={x:1438.14,z:-977.27,speed:2.08,yaw:hz===30?0:e.yaw,vx:.19,vz:-2.07}
      let waited=false
      for(let i=0;i<3.6*hz;i++){
        p.x+=p.vx/hz
        p.z+=p.vz/hz
        assert.ok(traffic.updateAgent(car,1/hz,p,parked,22+i/hz,false))
        assert.ok(!traffic.hitCar(p.x,p.z,1.08))
        if(car.speed<.2 && car.x<1435)waited=true
      }
      assert.ok(waited && car.speed>1)
    }
  })

  if(city.survey)check(title+'Se puede esperar al bus a los dos lados de la avenida del Mediterráneo',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    sim.traffic.enabled=true
    for(const ref of [60,68]){
      const stop=boardingPlaces(city).find(item=>item.platform.ref===ref)
      assert.ok(stop?.lineNames.length)
      assert.ok(!city.collision(...stop.access,.38))
      assert.ok(sim.visit(stop,false))
      wait(sim,2)
      assert.equal(besideStop(sim)?.ref,ref)
      assert.ok(!sim.drive && !sim.walker.bench)
    }
  })

  check(title+'Tras un desvío se recupera el paseo hasta el puesto de las baquetas',()=>{
    const {points}=city.birdWalk
    for(const [i,[name,key]] of visits.entries()){
      const sim=new Simulation(city)
      sim.visit(districtEntry(visits[1-i][0],'Calle'),false)
      sim.target(districtEntry(name,key))
      assert.ok(!sim.route?.birdWalk)
      const saved=new Simulation(city)
      saved.resumeFrom(restorable(snapshot(sim),city.map))
      const [a,b]=i?points.slice(-2):[points[1],points[0]]
      saved.placeWalker(...along(a,b,.2),heading(a,b))
      wait(saved,2.4)
      assert.ok(saved.route?.birdWalk)
      assert.ok(saved.remaining<9 && saved.remaining>1)
      saved.placeWalker(...b,heading(a,b))
      wait(saved,.3)
      assert.ok(!saved.route && !saved.goal)
      assert.equal(saved.nearbyBench?.seat,saved.resolve(districtEntry(name,key)).seat)
    }
  })

  check(title+'El GPS se recupera en el camino y lleva hasta el otro instrumento en ambos sentidos',()=>{
    const sim=new Simulation(city)
    for(const [i,[name,key]] of visits.entries()){
      sim.visit(districtEntry(name,key),false)
      wait(sim,2)
      assert.ok(followMusic(sim))
      wait(sim,1.28)
      const {route}=sim
      const [to,next]=visits[1-i]
      assert.equal(sim.goal.name,to)
      assert.ok(route.birdWalk && route.turns.length>=5)
      assert.ok(route.total>(city.survey?500:300))
      const {points}=route
      for(let j=1;j<points.length;j++){
        const q=points[j]
        const limit=Math.ceil((distance(points[j-1],q)+10)*30)
        for(let step=0;distance(at(sim.player),q)>.15;step++){
          assert.ok(step<limit,'Atasco hacia '+q)
          const d=distance(at(sim.player),q)
          sim.camera.yaw=heading(at(sim.player),q)
          sim.update(1/30,{forward:d<.82?.69:1,run:d>1.82})
        }
        if(j===Math.floor(points.length/2)){
          const data=snapshot(sim)
          assert.deepEqual(data.gps,{district:to,corner:next})
          const recovered=new Simulation(city)
          recovered.resumeFrom(restorable(data,city.map))
          assert.ok(recovered.route?.birdWalk)
          assert.ok(Math.abs(recovered.remaining-sim.remaining)<.5)
        }
      }
      wait(sim,1.2)
      assert.ok(!sim.goal && !sim.route)
      assert.equal(sim.nearbyBench?.seat,sim.resolve(districtEntry(to,next)).seat)
      assert.ok(sim.interact())
      wait(sim,2.2)
      assert.ok(sim.music)
    }
  })
}
