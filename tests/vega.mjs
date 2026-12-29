import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { galleryEntry } from '../src/arrivals.js'
import { stopChoices } from '../src/choices.js'
import { cue } from '../src/circuito-canino.js'
import { carCollision } from '../src/driving.js'
import { bar } from '../src/ejercicio.js'
import { posture } from '../src/marcha.js'
import { along, distance, heading, nearest, point, pose } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { followPark } from '../src/paseo-vega.js'
import { besideStop, boardingPlaces } from '../src/platforms.js'
import { districtEntry, districtOptions } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { benchActor, sitPosture } from '../src/sentarse.js'
import { Simulation, at } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'

const visits=[['Cortijo Grande','Cine',12],['Vega de Acá','Orilla',21]]
const wait=(sim,t,hz=30,keys={})=>{
  for(let i=0;i<Math.round(t*hz);i++)sim.update(1/hz,keys)
}
const gap=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]))

export function checkVega(check,city,plan){
  const title=plan+' · Cortijo Grande y Vega de Acá · '
  check(title+'Las visitas conservan el banco y la calle anterior y dejan el coche fuera del parque',()=>{
    const sim=new Simulation(city)
    assert.equal(city.courses.length,3)
    for(const [name,key,id] of visits){
      const views=districtOptions(districtEntry(name),city)
      const ref=sim.resolve(places[id])
      assert.deepEqual(sim.resolve(districtEntry(name,'Calle')).access,ref.access||ref.p)
      for(const corner of ['Agility','Canino',key,'Banco','Calle'])assert.ok(views.some(v=>v.place.corner===corner))
      if(city.survey){
        const shot=sim.resolve(galleryEntry(new URLSearchParams({lugar:id,vista:key})))
        assert.deepEqual(sim.resolve(districtEntry(name,key)).access,shot.access)
      }
      for(const {place} of views){
        const {access}=sim.resolve(place)
        assert.ok(sim.visit(place,false))
        if(place.indoor){
          assert.ok(distance(at(sim.outside),access)<.01,place.corner)
          const [u,v]=sim.room.arrivals[place.insideAt]||sim.room.entry
          assert.ok(distance(at(sim.player),sim.room.point(u,v))<.01,place.insideAt)
          if(place.corner==='PortalLaura')assert.equal(sim.room.id,districtRooms.voz)
          else if(place.corner==='PizzaLopez'){
            assert.equal(sim.room.id,districtRooms.pizza)
            if(place.insideAt)assert.equal(sim.roomAction,'Primera mitad de huerta')
          }else assert.ok(sim.roomState.practica,place.insideAt)
        }else assert.ok(distance(at(sim.player),access)<.01,place.corner)
        assert.ok(!city.collision(...access,.34),place.corner)
        assert.equal(!!sim.agility,place.corner==='Agility')
        assert.ok(sim.visit(place,true))
        const {x,z,yaw}=sim.car
        assert.ok(sim.drive && !sim.agility && !sim.walker.bench)
        assert.ok(!carCollision(city,x,z,yaw),place.corner)
        assert.ok(city.net.surface(x,z,.35,true),place.corner)
      }
    }
  })

  check(title+'Las dos manos mantienen el agarre de la barra y los pies se recogen al subir',()=>{
    let reps
    const barras=[['Cortijo Grande','Dominadas'],['Nueva Almería','BarraEnfermeria'],['Las Almadrabillas','BarrasMar']]
    if(city.survey)barras.push(['Barrio Alto','Calistenia'])
    for(const [barrio,llave] of barras)
    for(const hz of [20,30,60,120]){
      const sim=new Simulation(city)
      assert.ok(sim.visit(districtEntry(barrio,llave),false))
      const {seat}=sim.walker.bench
      assert.equal(seat.exercise,bar)
      const root=pose(seat.x,seat.y,seat.z,seat.yaw)
      const start=sim.walker.bench.stand,walked=sim.distanceWalked+distance(start,at(sim.walker))
      let max=0,high=0
      for(let j=0;j<hz*10;j++){
        sim.update(1/hz,{forward:1})
        const actor=benchActor(sim.walker)
        if(!actor.settle)continue
        const body=posture(actor,sim.time)
        const rest=sitPosture(body,actor,sim.time)
        const chest=pose(body.sway,body.height,0,body.twist+rest.twist,body.pitch+rest.lean,body.roll)
        const coords=pose(actor.x,actor.y,actor.z,seat.yaw)
        for(const [i,hand] of rest.hands.entries()){
          const foot=body.feet[i],s=i?1:-1
          assert.ok(gap(foot.hip,[foot.x,foot.y,foot.z])<.89301)
          if(hand.weight===1){
            assert.ok(gap(point(chest,[s*.19,.428,.004]),hand.pos)<.55)
            const grip=point(root,[s*bar.grip,bar.axis-.08,bar.z+.017])
            assert.ok(gap(point(coords,hand.pos),grip)<.002)
          }
          if(actor.settle.extra>.44){
            assert.ok(foot.clearance>.53 && foot.z>.29)
            high++
          }
        }
        max=Math.max(max,actor.settle.extra)
      }
      assert.ok(high>0 && Math.abs(max-bar.limit)<.003)
      assert.ok(Math.abs(sim.distanceWalked-walked)<.001)
      const count=sim.walker.bench.exercise.reps
      reps??=count
      assert.ok(count>=4 && reps===count)
      const saved=new Simulation(city)
      saved.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!saved.walker.bench && distance(start,at(saved.walker))<.01)
      assert.ok(sim.interact())
      wait(sim,2.4,hz)
      assert.ok(!sim.walker.bench && !city.collision(...at(sim.walker),.34))
    }
  })

  check(title+'Se puede dirigir a los perros desde la puerta, salir, recuperar el coche y volver a jugar',()=>{
    const sim=new Simulation(city)
    for(const [i,[name]] of visits.entries()){
      const c=city.courses[i]
      sim.visit(districtEntry(name,'Canino'),false)
      assert.equal(sim.nearbyCourse,c)
      assert.deepEqual(stopChoices(sim),[])
      assert.ok(sim.interact())
      const race=sim.agility,walked=sim.distanceWalked
      assert.equal(race.course,c)
      assert.ok(!sim.toggleScooter())
      for(let j=0;j<1800 && !race.finish;j++){
        const hint=cue(race)
        if(hint?.prompt){
          const command=hint.mark.command
          if(command==='jump')assert.ok(sim.jump())
          else if(command==='left')assert.ok(sim.serviceAction())
          else assert.ok(sim.switchAssist())
          assert.ok(race.ready)
        }
        if(!(j%51))sim.changeCamera()
        sim.update(1/30,{forward:1,run:true})
        assert.ok(sim.viewpoint(0,1.5).eye.every(Number.isFinite))
      }
      assert.equal(race.index,c.marks.length)
      assert.ok(race.finish && race.record && race.stops===0)
      assert.equal(sim.distanceWalked,walked)
      assert.deepEqual(at(sim.player),c.access)
      assert.equal(sim.bests[c.name],race.time)
      const restored=new Simulation(city)
      restored.resumeFrom(restorable(snapshot(sim),city.map))
      assert.ok(!restored.agility && restored.nearbyCourse===c)
      assert.ok(sim.interact())
      assert.ok(!sim.agility && sim.nearbyCourse===c)
      assert.ok(sim.interact())
      assert.equal(sim.agility.best,race.time)
      sim.recover()
      assert.ok(!sim.agility)
      sim.visit(districtEntry(name,'Agility'),false)
      assert.ok(sim.agility)
      sim.visit(places[30],false)
      assert.ok(!sim.agility && !sim.nearbyCourse)
    }
  })

  check(title+'Las señales, las paradas y los coches respetan los pasos y los senderos',()=>{
    if(!city.survey){
      const acera=city.vega.onPavement
      assert.ok(acera(1815.82,740.41))
      assert.ok(!acera(1815.82,744.41))
      for(const o of city.features.near(1810,743,22))
        assert.ok(!acera(o.x,o.z),o.type+' en la acera de Bizet')
    }
    for(const [x,z] of city.vega.crossings){
      const {e,t}=city.net.nearest(x,z,{drive:true,radius:5})
      assert.ok(e.crossings?.some(d=>Math.abs(d-t*e.len)<.1))
      for(const o of city.features.near(x,z,10))assert.ok(!city.vega.onCrossing(o.x,o.z),o.type+' en '+[x,z])
    }
    const sim=new Simulation(city)
    const routes=[[city.vega.walk,city.survey?4:6],[city.vega.bizet.walk,city.survey?5:4],[city.vega.andarax.walk,0]]
    for(const [walk,expected] of routes){
      const {points,signs}=walk
      assert.ok(signs.length>=5)
      for(const {x,z} of signs){
        assert.ok(!city.net.surface(x,z,.63))
        assert.ok(!points.some((q,i)=>i && nearest(x,z,points[i-1],q).d<1.17))
      }
      let height,streets=0
      for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j]
        const n=Math.ceil(distance(a,b)/.19)
        let crossing
        for(let k=0;k<=n;k++){
          const p=along(a,b,k/n)
          assert.ok(!city.collision(...p,.414),p.join(', '))
          const y=sim.groundY(...p)
          if(height!=null)assert.ok(Math.abs(height-y)<.249,p.join(', '))
          height=y
          const hit=city.net.surface(...p,0,true)
          if(hit && (!crossing || hit.d<crossing.d))crossing=hit
        }
        if(crossing){
          const {e,t}=crossing
          assert.ok(e.crossings?.some(d=>Math.abs(d-t*e.len)<1.6),e.road.name)
          streets++
        }
      }
      assert.equal(streets,expected)
    }
  })

  if(city.survey)check(title+'Se puede subir al autobús junto a los jardines y en Adolfo Marsillach',()=>{
    const sim=new Simulation(city,{traffic:new Traffic(city)})
    sim.traffic.enabled=true
    for(const ref of [448,502]){
      const stop=boardingPlaces(city).find(item=>item.platform.ref===ref)
      assert.ok(stop?.lineNames.length)
      assert.ok(!city.collision(...stop.access,.38))
      assert.ok(sim.visit(stop,false))
      wait(sim,2)
      assert.equal(besideStop(sim)?.ref,ref)
      assert.ok(!sim.drive && !sim.agility && !sim.walker.bench)
    }
  })

  check(title+'El GPS desde la calle entra por los senderos hasta las plazas, los parques y los instrumentos',()=>{
    const destinations=visits.flatMap(([name,key])=>[null,'Canino','Agility',key].map(v=>districtEntry(name,v)))
    destinations.push(districtEntry('San Luis','Metalofono'),districtEntry('La Loma','Xilofono'))
    for(const to of destinations){
      const sim=new Simulation(city)
      sim.visit(places[30],false)
      sim.target(to)
      const {access,streetWalk,description}=sim.goal
      const {points,edges}=sim.route
      assert.deepEqual(points.at(-1),access,description)
      assert.equal(points.length,edges.length+1)
      const tail=points.slice(-streetWalk.points.length)
      assert.ok(streetWalk.points.every((p,i)=>distance(p,tail[i])<.001),description)
      sim.placeWalker(...streetWalk.points[0],0)
      sim.replan()
      assert.ok(sim.route.guidedWalk)
      for(const q of sim.route.points.slice(1)){
        for(let i=0;distance(at(sim.player),q)>.15;i++){
          assert.ok(i<1200,description+' · '+q)
          sim.camera.yaw=heading(at(sim.player),q)
          sim.update(1/30,{forward:1})
        }
      }
      assert.ok(!sim.goal && !sim.route,description)
      assert.ok(distance(at(sim.player),access)<.16,description)
    }
  })

  check(title+'El GPS conserva la acera y la dirección al guardar, desviarse o volver a la puerta',()=>{
    const routes=visits.map(([name,end],i)=>[districtEntry(name,'Agility'),districtEntry(name,end),city.courses[i]])
    routes.push([districtEntry('Cortijo Grande'),districtEntry('Vega de Acá')])
    for(const [i,[from,to,c]] of routes.entries())for(const reverse of [false,true]){
      const origin=reverse?to:from
      const goal=reverse?(c?.walk.from||from):to
      const {name,corner}=goal
      let sim=new Simulation(city)
      sim.visit(origin,false)
      assert.deepEqual(stopChoices(sim),[])
      assert.ok(sim.agility?followPark(sim):sim.interact())
      assert.ok(!sim.agility && sim.route?.guidedWalk)
      assert.equal(sim.goal.name,name)
      assert.equal(sim.goal.corner,corner)
      const {points,total}=sim.route
      assert.ok(Math.abs(total-(city.survey?[573,1110,616]:[529,403,758])[i])<1)
      for(let j=1;j<points.length;j++){
        const q=points[j]
        const limit=Math.ceil((distance(points[j-1],q)+10)*30)
        for(let n=0;distance(at(sim.player),q)>.15;n++){
          assert.ok(n<limit,'Paso interrumpido en '+q)
          const d=distance(at(sim.player),q)
          sim.camera.yaw=heading(at(sim.player),q)
          sim.update(1/30,{forward:d<.82?.69:1,run:d>1.82})
        }
        if(j===Math.floor(points.length/2)){
          const data=snapshot(sim),left=sim.remaining
          assert.deepEqual(data.gps,corner?{district:name,corner}:{district:name})
          sim=new Simulation(city)
          sim.resumeFrom(restorable(data,city.map))
          assert.ok(sim.route?.guidedWalk)
          assert.ok(Math.abs(sim.remaining-left)<.5)
          sim.visit(places[30],false)
          sim.target(districtEntry(name,corner))
          assert.ok(!sim.route?.guidedWalk)
          sim.placeWalker(...q,heading(q,points[j+1]))
          wait(sim,2.4)
          assert.ok(sim.route?.guidedWalk)
        }
      }
      wait(sim,.6)
      assert.ok(!sim.goal && !sim.route)
      if(reverse && c){
        assert.equal(sim.nearbyCourse,c)
        assert.ok(sim.interact())
        assert.equal(sim.agility?.course,c)
      }else{
        assert.deepEqual(sim.nearbyWalk?.goal,c?.walk.from||origin)
        assert.ok(sim.interact())
        assert.ok(sim.route?.guidedWalk)
        assert.equal(sim.goal.name,origin.name)
      }
    }
  })
}
