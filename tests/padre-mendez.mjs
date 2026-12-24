import assert from 'node:assert/strict'
import { activities, activityEntry, beginActivity } from '../src/actividades.js'
import { destination, places } from '../src/almeria.js'
import { catalogue, roadBody } from '../src/body-spec.js'
import { chassis, contact, stepBody } from '../src/contactos.js'
import { along, distance, nearest, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { rows, spacing } from '../src/rayuela.js'
import { districtEntry } from '../src/rincones.js'
import { availableBench, benchActor } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

const visit=corner=>districtEntry('Nueva Andalucía',corner)

export function checkPadre(check,city,world,plan){
  const title=plan+' · Padre Méndez · '
  const {church,school,walks,crossings,onCrossing}=city?.nueva||{}

  check(title+'Los itinerarios del barrio salvan las vallas y solo cruzan la calzada por los pasos',()=>{
    const sim=new Simulation(city),list=activities(sim)
    for(const p of crossings){
      const {e,t}=city.net.nearest(...p,{drive:true,radius:5})
      assert.ok(e.crossings?.some(d=>Math.abs(d-t*e.len)<.1),String(p))
      for(const o of city.features.near(...p,10))assert.ok(!onCrossing(o.x,o.z),o.type+' en '+p)
    }
    const clear=({points,edges})=>{
      assert.equal(points.length,edges.length+1)
      let level=sim.groundY(...points[0])
      for(const [i,p] of points.entries()){
        if(!i)continue
        const from=points[i-1],n=Math.ceil(distance(from,p)/.1)
        for(let j=0;j<=n;j++){
          const q=along(from,p,j/n),next=sim.groundY(...q)
          assert.ok(!city.collision(...q,.356),String(q))
          assert.ok(Math.abs(next-level)<.22,String(q))
          if(city.net.surface(...q,.33,true))assert.ok(onCrossing(...q),String(q))
          level=next
        }
      }
    }
    for(const walk of [walks.school,walks.justice]){
      clear(walk)
      assert.ok(walk.signs.length>=2)
      for(const o of walk.signs){
        assert.ok(!city.net.surface(o.x,o.z,.63))
        assert.ok(!walk.points.some((p,i)=>i && nearest(o.x,o.z,walk.points[i-1],p).d<1.17))
      }
    }
    const [{net}]=city.footpaths
    assert.ok(net.edges.length && net.mainComponent(false).every(Boolean))
    for(const e of net.edges)clear({points:[e.a,e.b],edges:[e]})
    for(const key of ['Colegio','Patio','Rayuela','Adela','Nave','Montserrat','SanIsidro','Justicia','Pasarelas','PatioArcas']){
      const v=sim.resolve(visit(key))
      if(v.streetWalk)clear(v.streetWalk)
      else assert.ok(city.net.nearest(...v.access,{walk:true}).d<.05,key)
    }
    const item=list.find(a=>a.activity==='canastas')
    clear(item.streetWalk)
    assert.ok(sim.visit(visit('Adela'),false))
    sim.target(item)
    assert.ok(sim.route?.guidedWalk)
    follow(sim,sim.route.points.slice(1))
    advance(sim,.5)
    assert.ok(!sim.goal && distance(at(sim.player),item.access)<.3)
    assert.ok(beginActivity(sim,list.find(a=>a.activity==='PaseoPadreMendez')))
    assert.ok(sim.route?.guidedWalk && sim.goal.corner==='SanIsidro')
    assert.ok(beginActivity(sim,list.find(a=>a.activity==='PaseoJusticia')))
    assert.ok(sim.route?.guidedWalk && sim.goal.corner==='Adela')
  })

  check(title+'El GPS une las aceras, los dos patios y las puertas sin volver a la calle entre pistas',()=>{
    const sim=new Simulation(city)
    const keys=[47,'Colegio','Patio','Rayuela','SanIsidro','Montserrat','Nave','Adela','Pasarelas','Justicia',49,'Ocho','PatioArcas']
    const stops=keys.map(k=>sim.resolve(typeof k==='number'?places[k]:visit(k)))
    const board=activityEntry(sim,'Rayuela'),hall=activityEntry(sim,'Ensayo')
    stops.push(activityEntry(sim,'canastas'),hall)
    for(const a of stops)for(const b of stops){
      if(a===b)continue
      const start=destination(a,false),end=destination(b,false)
      const r=sim.routeTo(b,start)
      assert.ok(r?.guidedWalk,(a.corner||a.name)+' → '+(b.corner||b.name))
      assert.ok(distance(r.points[0],start)<.06 && distance(r.points.at(-1),end)<.06)
      assert.equal(r.points.length,r.edges.length+1)
      assert.ok(r.edges.every(e=>e.road.name))
    }
    assert.ok(sim.visit(visit('Patio'),false))
    sim.target(board)
    assert.ok(sim.route.total<65)
    for(const item of [board,hall,board]){
      sim.target(item)
      follow(sim,sim.route.points.slice(1))
      advance(sim,.4)
      assert.equal(sim.nearbyPlan,item)
      assert.ok(!sim.goal)
    }
    sim.target(visit('Patio'))
    const points=sim.route.points
    const before=along(points.at(-1),points.at(-2),Math.min(1,3/distance(points.at(-1),points.at(-2))))
    follow(sim,[...points.slice(1,-1),before])
    assert.equal(sim.goal?.corner,'Patio')
    follow(sim,[points.at(-1)])
    advance(sim,.3)
    assert.ok(!sim.goal)
  })

  check(title+'El GPS sale desde las canchas, los bancos del patio y la terraza al reabrir la partida',()=>{
    const sim=new Simulation(city),board=activityEntry(sim,'Rayuela')
    const courts=city.courts.filter(c=>c.id===47)
    const starts=[...courts.map(at),at(city.adela),school.p(-5.274,8.91),
      school.p(5.274,22.25),school.p(city.survey?6.214:-5.264,-28.297),
      sim.resolve(visit('Churros')).access,city.nueva.arcas.access,
      city.nueva.arcas.p(...(city.survey?[6.475,39.12]:[8,21]))]
    for(const [i,p] of starts.entries()){
      assert.ok(sim.travel(...p,false))
      sim.target(board)
      const restored=new Simulation(city)
      restored.resumeFrom(restorable(snapshot(sim),city.map))
      const {route,goal}=restored
      assert.equal(goal.activity,'Rayuela')
      assert.ok(route?.guidedWalk && distance(route.points[0],p)<.06,String(p))
      if(i<courts.length){
        // La calle más cercana queda detrás de la tapia del parque.
        assert.ok(route.total<115)
        follow(restored,route.points.slice(1))
        advance(restored,.3)
        assert.equal(restored.nearbyPlan,goal)
      }
      const exit=sim.routeTo(sim.resolve(places[30]))
      assert.ok(exit && distance(exit.points[0],p)<.06,String(p))
    }
  })

  check(title+'La acera sur de la avenida une el colegio Ciudad de Almería con los jardines',()=>{
    const sim=new Simulation(city)
    // Al llegar desde el estanque se puede seguir por la avenida sin
    // recorrer primero el interior de los jardines.
    const east=walks.garden.points.find(p=>p[1]>45),gate=sim.resolve(visit('Cooperativa'))
    const route=sim.routeTo(gate,east)
    assert.ok(route.guidedWalk && route.total<distance(east,gate.access)+10)
    for(const [key,limit] of [['Cooperativa',110],['PistaCiudad',190]]){
      for(const [from,to] of [['Padre',key],[key,'Padre']]){
        assert.ok(sim.visit(visit(from),false))
        sim.target(visit(to))
        const {guidedWalk,total,points}=sim.route
        assert.ok(guidedWalk && total<limit && points.every(p=>p[1]>45),from+' → '+to+' · '+total)
        follow(sim,points.slice(1))
        advance(sim,.3)
        assert.ok(!sim.goal && distance(at(sim.player),points.at(-1))<.3)
      }
    }
  })

  check(title+'Al venir de otro barrio el GPS conserva el último tramo hasta la puerta a pie',()=>{
    const sim=new Simulation(city)
    for(const key of [47,49,'Calle','Rayuela','Nave','Pasarelas','PatioArcas','Vida','Churros','Banco','Columpio','Bicicleta']){
      assert.ok(sim.visit(places[30],false))
      sim.target(typeof key==='number'?places[key]:visit(key))
      const {points,lengths,total,guidedWalk}=sim.route
      assert.ok(!guidedWalk && distance(points.at(-1),sim.goal.access)<.06,String(key))
      // Reproducir la llegada desde la red de calles sin pedir una ruta
      // nueva a mitad del recorrido. Caminar los tres metros finales.
      const i=lengths.findLastIndex(d=>d<total-3)
      const q=along(points[i],points[i+1],(total-3-lengths[i])/(lengths[i+1]-lengths[i]))
      sim.placeWalker(...q,0)
      sim.navigation(.1)
      assert.equal(sim.goal?.corner||sim.goal?.id,key)
      follow(sim,points.slice(i+1))
      advance(sim,.3)
      assert.ok(!sim.goal,key)
      if(key==='Rayuela')assert.ok(sim.nearbyRayuela)
    }
  })

  check(title+'Desde el mirador del Cable Inglés el GPS mantiene el acceso a pie tras la pasarela',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(places[33],false) && sim.walker.onDeck)
    for(const place of [places[47],places[49],visit('PistaCiudad'),visit('Pasarelas'),visit('Vida')]){
      sim.target(place)
      const {deck,points,edges}=sim.route
      assert.ok(deck && distance(points.at(-1),sim.goal.access)<.06,sim.goal.corner||place.name)
      assert.equal(points.length,edges.length+1)
      assert.equal(edges[0].road.name,'Cable Inglés')
      assert.notEqual(edges.at(-1).road.name,'Cable Inglés')
    }
  })

  check(title+'Las visitas a pie y en coche dejan libres los pasos de la avenida y del parque',()=>{
    const sim=new Simulation(city)
    const corners=[47,49,'Colegio','Patio','Rayuela','Banco','Montserrat','Nave','Adela','PatioArcas',
      'Estanque','Juegos','Ocho','SanIsidro','Cooperativa','Bicicleta','PistaCiudad']
    const end=destination(sim.resolve(places[30]),true)
    for(const {id} of catalogue)for(const key of corners)for(const drive of [false,true]){
      sim.car.garage=id
      assert.ok(sim.visit(places[key]||visit(key),drive))
      const {car}=sim,{w,n}=roadBody(car)
      const {e}=city.net.nearest(...at(car),{drive:true,radius:8})
      assert.ok(!e.road.roundabout,key+' · '+id)
      assert.ok(city.net.route(at(car),end,true)?.total>0,key+' · '+id)
      for(const x of [-w,0,w])for(const z of [-n,0,n]){
        assert.ok(!onCrossing(...offset(at(car),x,z,car.yaw)),key+' · '+id)
      }
    }
  })

  if(city?.survey)check(title+'Si había un coche en el paso del banco, al reanudar se rodea por el extremo libre',()=>{
    const sim=new Simulation(city)
    const saved={...snapshot(sim),drive:false,car:{x:996.45,z:45.2,yaw:-1.564},
      gps:{district:'Nueva Andalucía',corner:'Banco'}}
    for(const [x,z] of [[998.74,43.59],[999.48,42.78],[993.86,39.91]]){
      sim.resumeFrom(restorable({...saved,walker:{x,z,yaw:0}},city.map))
      assert.deepEqual(at(sim.car),at(saved.car))
      const {points,edges,total}=sim.route
      assert.deepEqual(sim.routeTo(sim.goal).points,points)
      assert.ok(total<28 && edges.length+1===points.length)
      const body=chassis(sim.car)
      let a=at(sim.player)
      for(const b of points){
        assert.ok(!contact(stepBody(...b,a),body),String(b))
        a=b
      }
      follow(sim,points)
      assert.ok(distance(at(sim.player),city.restStops.get('Nueva Andalucía').access)<.3)
    }
  })

  check(title+'Se llega a la sala de audiciones a pie por el patio del Julián Arcas',()=>{
    const sim=new Simulation(city),{p}=city.nueva.arcas
    const patio=visit('PatioArcas'),hall=activityEntry(sim,'Ensayo')
    assert.ok(sim.visit(patio,false))
    assert.equal(sim.location.name,'Patio del Conservatorio Julián Arcas')
    sim.target(hall)
    assert.ok(sim.route?.guidedWalk && sim.route.total<(city.survey?55:7))
    follow(sim,sim.route.points.slice(1))
    advance(sim,.3)
    assert.equal(sim.nearbyPlan,hall)
    sim.target(patio)
    assert.ok(sim.route?.guidedWalk && sim.route.total<(city.survey?55:7))
    follow(sim,sim.route.points.slice(1))
    if(!city.survey)return
    for(const q of [p(-.62,-40),p(-8.265,18),p(6.475,34.38)]){
      const level=sim.groundY(...q)
      const clearance=city.belowCeiling(...q,level+9,level)-level
      assert.ok(clearance>2.65 && clearance<2.82 && !city.collision(...q,.41))
    }
    follow(sim,[p(-8.265,8.48),p(-8.265,25.486),p(6.475,25.486),p(6.475,39.12)])
    for(const z of [-28.36,-15.27,-2.262]){
      sim.placeWalker(...p(-.974,z),city.nueva.arcas.a-Math.PI/2)
      const seat=availableBench(sim)?.seat
      assert.ok(seat && distance(at(seat),p(-.12,z))<.04)
    }
  })

  check(title+'Los focos de la nave, las pasarelas y el gimnasio iluminan el recorrido',()=>{
    const {court}=city.nueva
    for(const [p,radius] of [[church.p(0,0),2.1],[school.p(-11.21,18.88),.1],
      [court.p(-8.51,21.63),5],[court.p(-8.51,-1.97),5]]){
      const lamps=world.lamps(...p)
      const lights=lamps.filter(([x,y,z,power])=>distance([x,z],p)<radius && y>city.land.base(x,z)+1.85 && power>0)
      assert.ok(lights.length,String(p))
    }
  })

  check(title+'El pasaje de los juzgados conserva las dos pasarelas por encima del peatón',()=>{
    const sim=new Simulation(city),{p,base,rise,stair}=city.nueva.court
    assert.ok(beginActivity(sim,activityEntry(sim,'Pasarelas')))
    assert.equal(sim.location.name,'Ciudad de la Justicia de Almería')
    const high=sim.groundY(...p(stair,25)),low=sim.groundY(...p(stair,31.5))
    assert.ok(Math.abs(high-base-rise)<.02 && high-low>.46)
    for(const v of [-1.97,21.63]){
      const q=p(-8.51,v),level=sim.groundY(...q)
      assert.ok(!city.collision(...q,.418))
      const eye=city.belowCeiling(...q,level+9,level)
      assert.ok(eye>level+2.7 && eye<level+6.5)
    }
    for(const spot of [p(-8.51,-15),p(-8.51,30.5)])follow(sim,[spot])
  })

  check(title+'El desnivel del colegio deja dos canchas horizontales, una rampa continua y una salida al parque',()=>{
    const sim=new Simulation(city),{p,y,grade,front,back}=school
    const courts=city.courts.filter(c=>c.kind==='school' && c.id===47)
    assert.equal(courts.length,2)
    for(const court of courts)for(const u of [-12,0,12])for(const v of [-5,0,5]){
      const q=offset(at(court),u,v,court.yaw)
      assert.ok(Math.abs(sim.groundY(...q)-court.y)<.001)
      assert.ok(!city.collision(...q,.35))
    }
    let prev=y
    for(let i=front;i>back;i-=.125){
      const q=p(0,i),h=sim.groundY(...q)
      assert.ok(!city.collision(...q,.42),String(q))
      assert.ok(Math.abs(y+grade(i)-h)<.02 && h-prev<.024 && h>=prev-.001)
      prev=h
    }
    assert.ok(prev-y>.5)
    if(city.survey)for(let v=-40;v<40;v++){
      const q=offset([1081.21,-13.623],-25.78,v,.0182)
      assert.ok(!city.collision(...q,.42))
      for(const s of [-1,1]){
        const side=offset(q,.73*s,0,.0182)
        assert.ok(Math.abs(sim.groundY(...q)-sim.groundY(...side))<.003)
      }
    }
  })

  check(title+'El GPS entra al patio por la cancela y la rayuela se guarda a pie en la salida',()=>{
    const sim=new Simulation(city),board=city.nueva.rayuela
    assert.ok(sim.visit(places[47],false))
    const item=activityEntry(sim,'Rayuela')
    sim.target(item)
    assert.ok(sim.route?.guidedWalk)
    follow(sim,sim.route.points.slice(1))
    advance(sim,.4)
    assert.equal(sim.nearbyPlan,item)
    assert.ok(sim.interact() && sim.rayuela)
    assert.equal(sim.location.name,'CEPR Padre Méndez')
    const parked=at(sim.car)
    for(let i=0;i<rows.length;i++){
      const q=offset(board.access,0,-spacing*i*board.scale,board.yaw)
      assert.ok(Math.abs(sim.groundY(...q)-board.y)<.001)
      for(const d of [-.489,0,.489])assert.ok(!city.collision(...offset(q,d,0,board.yaw),.36))
    }
    const eye=sim.viewpoint(0).eye
    sim.changeCamera()
    assert.notDeepEqual(eye,sim.viewpoint(0).eye)
    sim.jump()
    advance(sim,1.3)
    sim.jump()
    advance(sim,.9)
    sim.toggleScooter()
    advance(sim,.3)
    assert.equal(sim.rayuela.phase,'hop')
    const saved=restorable(snapshot(sim),city.map),other=new Simulation(city)
    other.resumeFrom(saved)
    assert.equal(other.nearbyRayuela,board)
    assert.ok(!other.rayuela && other.walker.jump===0)
    assert.deepEqual(parked,at(sim.car))
    assert.ok(sim.interact() && !sim.rayuela)
    assert.ok(beginActivity(sim,item))
    sim.target(places[47])
    assert.ok(!sim.rayuela)
    assert.ok(beginActivity(sim,item))
    sim.recover()
    assert.ok(!sim.rayuela && sim.toCar<55)
    assert.ok(!city.collision(...at(sim.player),.334))
  })

  check(title+'Las cuatro esferas de Montserrat dan la hora y el pasillo conecta la avenida con el altar',()=>{
    const sim=new Simulation(city),{p,level}=church
    const hands=world.hands.filter(h=>distance(at(h),p(0,0))<1)
    assert.equal(hands.length,8)
    for(const minute of [true,false]){
      const sides=hands.filter(h=>h.minute===minute)
      assert.equal(new Set(sides.map(h=>h.yaw)).size,4)
      for(const h of sides)assert.ok(h.y>level+15)
    }
    const item=activityEntry(sim,'Montserrat')
    assert.ok(beginActivity(sim,item))
    assert.equal(sim.location.name,'Parroquia Nuestra Señora de Montserrat')
    const point=sim.resolve(visit('Montserrat')).access
    follow(sim,[point,p(0,10),p(0,-9)])
    const start=sim.player.y
    follow(sim,[p(0,-11.72)])
    assert.ok(Math.abs(sim.player.y-start-.42)<.01)
    assert.ok(city.collision(...p(0,-13.31),.32))
    for(const s of [-1,1])assert.ok(city.collision(...p(5*s,13.94),.32))
  })

  check(title+'En las tres alas se puede tomar asiento y la partida se recupera delante del banco',()=>{
    const sim=new Simulation(city),seats=city.streetProps.filter(o=>o.pew)
    const board=activityEntry(sim,'Rayuela'),outside=sim.resolve(places[30])
    assert.equal(seats.length,78)
    for(const [i,seat] of seats.entries()){
      const stand=offset(at(seat),0,-.854,seat.yaw)
      sim.placeWalker(...stand,seat.yaw)
      assert.ok(availableBench(sim)?.seat===seat,String(i))
      sim.interact()
      advance(sim,2)
      const actor=benchActor(sim.walker)
      assert.ok(actor.settle?.bend===1 && distance(at(actor),at(seat))<.04)
      const data=restorable(snapshot(sim),city.map)
      assert.ok(distance(at(data.walker),stand)<.081)
      if(i%11===0){
        const restored=new Simulation(city)
        restored.resumeFrom(data)
        assert.ok(!restored.walker.bench && availableBench(restored)?.seat===seat)
      }
      sim.interact()
      advance(sim,1.4)
      assert.ok(!sim.walker.bench && distance(at(sim.player),stand)<.01)
      assert.ok(sim.routeTo(board)?.guidedWalk)
      const exit=sim.routeTo(outside)
      assert.ok(distance(exit.points[0],stand)<.02)
      assert.ok(exit.points.some(q=>distance(q,church.p(0,18))<.1))
    }
  })
}
