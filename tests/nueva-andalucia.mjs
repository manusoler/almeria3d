import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { galleryEntry } from '../src/arrivals.js'
import { conduct } from '../src/batuta.js'
import { catalogue,roadBody } from '../src/body-spec.js'
import { stopChoices } from '../src/choices.js'
import { carCollision } from '../src/driving.js'
import { posture } from '../src/marcha.js'
import { along,distance,mul,nearest,point,pose } from '../src/math.js'
import { restorable,snapshot } from '../src/partida.js'
import { districtEntry,districtOptions } from '../src/rincones.js'
import { benchActor,sitPosture } from '../src/sentarse.js'
import { at,Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { advance,follow } from './a-pie.mjs'

const name='Nueva Andalucía'
const visit=corner=>districtEntry(name,corner)
const routes=[['park',undefined,'Esfera'],['garden','Estanque','Padre'],['music','Juegos','Conservatorio'],
  ['skate','Quiosco','Ocho'],['school','Montserrat','SanIsidro'],['justice','Justicia','Adela']]
const gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))

function resumeNearEnd(sim,left){
  const {points,lengths,total}=sim.route
  const i=lengths.findLastIndex(d=>d<total-left)
  sim.placeWalker(...along(points[i],points[i+1],(total-left-lengths[i])/(lengths[i+1]-lengths[i])),0)
  const again=new Simulation(sim.city)
  again.resumeFrom(restorable(snapshot(sim),sim.city.map))
  return again
}

export function checkNueva(check,city,plan){
  const title=plan+' · '+name+' · '
  check(title+'Las visitas empiezan fuera de la calzada y se puede cruzar la entrada a pie',()=>{
    const s=new Simulation(city)
    for(const place of [places[46],places[47],places[48],places[49],visit('Calle'),visit('Conservatorio')]){
      assert.ok(s.visit(place,false))
      const start=at(s.player)
      assert.ok(!city.collision(...start,.318),place.name)
      assert.ok(!city.net.surface(...start,.318,true),place.name)
      if(place.id===48||place.corner)continue
      advance(s,4,{run:true,forward:1})
      assert.ok(distance(start,at(s.player))>21,place.name)
    }
  })
  check(title+'Las visitas en coche al Conservatorio y las partidas del antiguo acceso libran los pilares',()=>{
    const sim=new Simulation(city)
    const libre=car=>!carCollision(city,car.x,car.z,car.yaw,null,roadBody(car))
    for(const {id,name} of catalogue){
      sim.car.garage=id
      for(const entry of [visit('Conservatorio'),visit('PatioArcas'),places[49]]){
        assert.ok(sim.visit(entry,true) && sim.drive && libre(sim.car),name)
        const road=city.net.nearest(...at(sim.car),{drive:true,radius:5})
        if(city.survey)assert.equal(road.e.road.name,'Avenida Padre Méndez')
      }
      if(!city.survey)continue
      // Antes se guardaba en la curva de la vía de servicio, bajo el
      // rótulo. El coche conserva la posición y puede salir marcha atrás.
      sim.target(places[47])
      const save=snapshot(sim)
      Object.assign(save.car,{x:1005.55,z:58.49,yaw:.818})
      sim.resumeFrom(restorable(save,city.map))
      assert.deepEqual(at(sim.car),at(save.car),name)
      assert.ok(sim.route && sim.goal.id===47 && libre(sim.car),name)
      const {e}=city.net.nearest(...at(sim.car),{drive:true,radius:2,filter:e=>!e.road.private})
      for(let i=0;i<=40;i++){
        const [x,z]=along(e.a,e.b,i/40)
        assert.ok(libre({...sim.car,x,z,yaw:e.yaw}),name)
      }
    }
  })
  check(title+'La escalinata del CEPR se sube de frente y los pasamanos protegen el rellano',()=>{
    const sim=new Simulation(city),{p,axis,front,y}=city.nueva.school
    assert.ok(sim.visit(visit('Colegio'),false))
    follow(sim,[p(axis,front+.7),p(axis,35.86)])
    advance(sim,.3)
    assert.ok(Math.abs(sim.walker.y-y-.566)<.01)
    for(const sign of [-1,1])for(const v of [35.65,36.57,37.78]){
      assert.ok(city.collision(...p(axis+sign*3.65,v),.318))
      assert.ok(!city.collision(...p(axis+sign*2.9,v),.318))
    }
    let prev=y
    for(let i=0;i<34;i++){
      const h=sim.groundY(...p(axis,39-.1*i))
      assert.ok(h>=prev && h-prev<.15)
      prev=h
    }
  })
  check(title+'Las cancelas y marquesinas del colegio dejan pasar a pie y limitan la cámara',()=>{
    const sim=new Simulation(city),{p,front,back}=city.nueva.school
    for(const [x,z,max] of [[0,front,2.1],[0,back,2.1],[-20.56,-6.21,3.01],[-10.86,12.69,2.8],[-10.86,25.07,2.8]]){
      const q=p(x,z),level=sim.groundY(...q)
      assert.ok(!city.collision(...q,.37))
      const eye=city.belowCeiling(...q,level+9,level)-level
      assert.ok(eye>1.82 && eye<max,String(q))
    }
  })
  if(city.survey)check(title+'Entre los juzgados y la tapia del CEPR los pies siguen el terreno visible',()=>{
    const sim=new Simulation(city),{p,west}=city.nueva.school
    for(let v=-19;v<=-5;v++){
      let prev
      for(let u=west-8;u<=west-1;u+=.25){
        const q=p(u,v),h=sim.groundY(...q)
        assert.ok(!city.collision(...q,.37))
        assert.ok(Math.abs(h-city.land.triangleHeight(...q)+.135)<.22,String(q))
        if(prev!=null)assert.ok(Math.abs(prev-h)<.06,String(q))
        prev=h
      }
    }
  })
  check(title+'Las escaleras y la rampa del Colegio Ciudad de Almería llevan al mismo rellano',()=>{
    const sim=new Simulation(city),{p,level}=city.nueva.coop
    const stairs=[p(.57,11.06),p(.57,8.05),p(.57,5.75)]
    const ramp=[p(-12.68,11.12),p(-12.68,8.88),p(-2.18,8.88),p(-2.18,5.75)]
    for(const [up,down] of [[stairs,ramp],[ramp,stairs]]){
      assert.ok(sim.visit(visit('Cooperativa'),false))
      const start=at(sim.player),entry=[p(0,14),p(0,11.12)]
      follow(sim,[...entry,...up])
      assert.ok(Math.abs(sim.player.y-level-1.05)<.02)
      assert.ok(city.belowCeiling(...p(-2.18,6),level+8,level)<level+3.99)
      follow(sim,[...down.slice().reverse(),...entry.reverse(),start])
      assert.ok(distance(at(sim.player),start)<.16)
    }
    for(let i=0;i<7;i++)assert.ok(Math.abs(sim.groundY(...p(.57,8.267+i*.367))-level-.15*(7-i))<.01)
  })
  check(title+'La pista de la Cooperativa se alcanza por el pasillo lateral y está nivelada hasta la valla',()=>{
    const sim=new Simulation(city),{p,level,grade}=city.nueva.coop
    const gate=visit('Cooperativa'),court=visit('PistaCiudad')
    for(const [start,end] of [[gate,court],[court,gate],[visit('Adela'),court]]){
      assert.ok(sim.visit(start,false))
      sim.target(end)
      assert.ok(sim.route?.guidedWalk && sim.route.total<205)
      const goal=sim.resolve(end).access
      follow(sim,sim.route.points.slice(1))
      advance(sim,.3)
      assert.ok(!sim.goal && distance(at(sim.player),goal)<.25)
    }
    for(const v of [-31,-28.3,-24,-17.1])for(let u=-14.84;u<13.45;u+=.25){
      assert.ok(Math.abs(sim.groundY(...p(u,v))-level-grade(v))<.05)
    }
  })
  check(title+'Desde la plaza se llega a los jardines, la terraza, el parque y el Conservatorio',()=>{
    const s=new Simulation(city),options=districtOptions(visit(),city)
    const hub=s.resolve(visit())
    assert.ok(distance(hub.access,s.resolve(places[48]).access)<.1)
    for(const key of ['Calle','Vida','Esfera','Estanque','Padre','Juegos','Columpio','Banco','Quiosco','Churros',
      'Ocho','Monopatin','Conservatorio','Bicicleta','Interior','Ensayo','Batuta','Adela','Colegio','Patio',
      'Montserrat','Nave','SanIsidro','Justicia','Pasarelas','Rayuela','PatioArcas','Cooperativa','PistaCiudad']){
      const place=options.find(({place:p})=>(p.indoor?p.insideAt||'Interior':p.corner)===key)?.place
      assert.ok(place,key)
      assert.ok(s.visit(place,false),key)
      if(s.room){
        assert.equal(s.room.id,49)
        continue
      }
      const result=s.resolve(place)
      assert.ok(!city.collision(...at(s.player),.318),key)
      if(!s.skate)assert.ok(distance(at(s.player),result.access)<.01,key)
      if(result.seat)assert.ok(s.walker.bench?.seat===result.seat,key)
      if(key==='Bicicleta')assert.ok(s.bikePickup)
      assert.equal(!!s.skate,key==='Monopatin')
    }
  })
  check(title+'El GPS recorre los seis paseos en ambos sentidos, también al reabrir a mitad de camino',()=>{
    for(const [id,a,b] of routes)for(const reverse of [false,true]){
      const [from,to]=(reverse?[b,a]:[a,b]).map(visit)
      let s=new Simulation(city)
      assert.ok(s.visit(from,false))
      if(reverse && id==='skate')s.target(to)
      else s.interact()
      assert.ok(s.route?.guidedWalk,id)
      assert.equal(s.goal?.corner,to.corner)
      const {points,total}=s.route
      assert.ok(points.length>=3,id)
      // Al rodear la esquina de los juzgados y la del estanque no
      // se desanda el camino, ni a la ida ni a la vuelta.
      if(id==='justice' || id==='garden')assert.ok(s.route.turns.every(t=>Math.abs(t.angle)<2.47),id)
      const {signs}=city.nueva.walks[id]
      assert.ok(signs.length>=2,id)
      for(const {x,z} of signs){
        const gap=Math.min(...points.slice(1).map((q,i)=>nearest(x,z,points[i],q).d))
        assert.ok(gap>=1.17 && gap<3.4,id+' · '+gap)
      }
      if(id==='school')assert.ok(Math.abs(total-(city.survey?154:212))<1,id)
      else if(id==='justice')assert.ok(Math.abs(total-(city.survey?308:254))<1,id)
      else assert.ok(total>200,id)
      const half=Math.floor(points.length/2)
      follow(s,points.slice(1,half+1))
      const save=restorable(snapshot(s),city.map),left=s.remaining
      s=new Simulation(city)
      s.resumeFrom(save)
      assert.ok(s.route?.guidedWalk && Math.abs(left-s.remaining)<.46,id)
      follow(s,points.slice(half+1))
      advance(s,.7)
      assert.ok(!s.goal && !s.route,id)
      assert.ok(distance(at(s.player),points.at(-1))<.4,id)
    }
  })
  check(title+'Al bajar del coche se llega a Montserrat, los juzgados y la rayuela por la acera y los pasos',()=>{
    for(const [key,limit] of [['PaseoPadreMendez',15],['Montserrat',35],['PaseoJusticia',80],['Rayuela',56]]){
      const sim=new Simulation(city),plan=activityEntry(sim,key)
      assert.ok(sim.visit(plan,true) && sim.exitVehicle(),key)
      advance(sim,1.55)
      sim.target(plan)
      const again=new Simulation(city)
      again.resumeFrom(restorable(snapshot(sim),city.map))
      const {points,total}=again.route
      assert.ok(total<limit,key+' · '+total)
      if(key==='Rayuela')assert.ok(points.some(p=>city.nueva.onCrossing(...p)))
      follow(again,points)
      advance(again,.3)
      assert.ok(distance(at(again.player),plan.access)<.3,key)
      assert.equal(again.planHere?.activity,key)
      if(plan.goal || plan.start.rayuela)assert.equal(again.nearbyPlan?.activity,key)
    }
  })
  check(title+'Desde el banco se sale a Padre Méndez sin rozar el respaldo',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(visit('Banco'),false))
    const start=sim.resolve(visit('Banco')).access
    const route=sim.routeTo(sim.resolve(places[47]),start)
    assert.ok(route.guidedWalk && distance(route.points[0],start)<.05)
    for(const [i,p] of route.points.entries()){
      if(!i)continue
      const a=route.points[i-1],n=Math.ceil(distance(a,p)/.08)
      for(let j=0;j<=n;j++)assert.ok(!city.collision(...along(a,p,j/n),.356))
    }
  })
  if(city.survey)check(title+'Al reanudar junto a los juzgados se rodea el poste que queda entre la acera y el jardín',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(visit('Justicia'),false))
    sim.placeWalker(914.2,39.25,0)
    sim.target(visit('Pasarelas'))
    const again=new Simulation(city)
    again.resumeFrom(restorable(snapshot(sim),city.map))
    const {points,total}=again.route
    assert.ok(distance(points[0],at(again.player))<.1 && total<35)
    follow(again,points.slice(1))
    advance(again,.3)
    assert.ok(!again.goal && distance(at(again.player),sim.goal.access)<.3)
  })
  check(title+'Desde el eje de la avenida se mantiene el acceso al Conservatorio al reabrir el juego',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(places[30],false))
    sim.target(visit('Conservatorio'))
    const left=city.survey?97.8:100,again=resumeNearEnd(sim,left)
    assert.ok(Math.abs(again.route.total-left)<1)
    follow(again,again.route.points)
    advance(again,.3)
    assert.ok(!again.goal && distance(at(again.player),sim.goal.access)<.3)
  })
  check(title+'El GPS conduce al inicio del paseo de los juzgados antes de entrar al patio',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(places[30],false))
    sim.target(activityEntry(sim,'PaseoJusticia'))
    // Esta acera coincide con el regreso del paseo. Aún hay que llegar
    // al primer cartel, sin dar una vuelta por el jardín de las pasarelas.
    const left=city.survey?65:34,again=resumeNearEnd(sim,left)
    assert.equal(again.goal.activity,'PaseoJusticia')
    assert.ok(again.route.total<left+3)
    follow(again,again.route.points.slice(1))
    advance(again,.3)
    assert.equal(again.nearbyPlan?.activity,'PaseoJusticia')
    assert.ok(again.interact() && again.goal.corner==='Adela')
    const patio=again.resolve(visit('Pasarelas')).access
    assert.ok(again.route.points.some(p=>distance(p,patio)<.1))
  })
  check(title+'Al reanudar junto al columpio se llega al asiento sin volver a la calle',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(places[30],false))
    sim.target(activityEntry(sim,'columpio-Nueva Andalucía'))
    const again=resumeNearEnd(sim,1.5)
    assert.ok(again.route.total<1.6)
    follow(again,again.route.points.slice(1))
    advance(again,.3)
    assert.equal(again.nearbyPlan?.activity,'columpio-Nueva Andalucía')
    assert.ok(again.interact() && again.swing)
  })
  check(title+'Para salir hacia Carrefour se usan las salidas de la plaza y del quiosco',()=>{
    const sim=new Simulation(city)
    for(const [key,limit] of [['Vida',400],['Churros',550],['Estanque',700]]){
      assert.ok(sim.visit(visit(key),false))
      sim.target(places[30])
      const {total,points}=sim.route
      assert.ok(total<limit,key+' · '+total)
      assert.ok(distance(points[0],at(sim.player))<.5,key)
      assert.ok(points.every(p=>p[0]>1200),key)
    }
  })
  check(title+'En la terraza se sirven café y churros, también al pedir salir durante el desayuno',()=>{
    const s=new Simulation(city,{traffic:new Traffic(city)})
    const chairs=city.cafeSeats.filter(seat=>seat.cafe.churro)
    assert.equal(chairs.length,4)
    for(const [i,seat] of chairs.entries()){
      const {stand,cup,churro}=seat.cafe
      const hz=[20,30,60,120][i]
      const tick=t=>{for(let k=0;k<Math.round(hz*t);k++)s.update(1/hz)}
      const actor=()=>{
        const p=benchActor(s.walker)
        return sitPosture(posture(p,s.time),p,s.time)
      }
      assert.ok(s.travel(...stand,false))
      assert.ok(s.nearbyBench?.seat===seat)
      assert.ok(s.interact())
      tick(3)
      const rest=actor(),frame=pose(seat.x,seat.y,seat.z,seat.yaw)
      assert.ok(gap(mul(frame,rest.cup),cup)<.0001)
      assert.ok(gap(mul(frame,rest.churro),churro)<.0001)
      tick(3.5)
      const sip=actor()
      assert.ok(sip.cup[13]>1.05)
      assert.ok(gap(sip.churro,rest.churro)<.0001)
      tick(4.3)
      const bite=actor()
      assert.ok(bite.churro[13]>1.03)
      assert.ok(gap(bite.cup,rest.cup)<.0001)
      assert.ok(gap(bite.hands[0].pos,point(bite.churro,[-.068,.022,.111]))<.001)
      assert.ok(s.interact())
      tick(.6)
      const down=actor()
      assert.ok(gap(down.churro,rest.churro)<gap(bite.churro,rest.churro)*.25)
      assert.ok(s.walker.bench?.cafe)
      tick(2)
      assert.ok(!s.walker.bench && distance(at(s.walker),stand)<.01)
      assert.ok(s.nearbyBench?.seat===seat)
    }
  })
  check(title+'Escuchar y dirigir usan la misma partitura y se sale por el acceso de la sala',()=>{
    const s=new Simulation(city)
    for(const vista of ['Ensayo','Batuta']){
      const place=galleryEntry(new URLSearchParams({lugar:49,vista}))
      assert.ok(s.visit(place,false))
      assert.equal(s.room?.id,49)
      const state=s.roomState
      assert.ok(state.conductor && state.playing)
      assert.equal(state.listening,vista==='Ensayo')
      if(state.listening){
        assert.ok(conduct(s,'beat'))
        advance(s,.4)
        assert.equal(state.beat,0)
      }else assert.ok(conduct(s,'faster'))
      assert.ok(conduct(s,'beat'))
      advance(s,1)
      assert.ok(Math.abs(state.beat-state.bpm/60)<.01)
      const again=new Simulation(city)
      again.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(!again.room && again.doorway?.id===49)
      s.interact()
      assert.ok(!state.playing)
      assert.ok(s.leaveRoom())
      assert.ok(!s.room && s.doorway?.id===49 && !city.collision(...at(s.player),.33))
    }
  })
  check(title+'La entrada de El Ocho deja empezar y abandonar la tabla en los dos modos',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(visit('Ocho'),false))
    assert.ok(s.nearbyRink)
    assert.equal(stopChoices(s).length,0)
    for(const free of [false,true]){
      assert.ok(s.interact())
      assert.ok(s.skate?.guide)
      if(free)s.switchAssist()
      assert.equal(s.skate.guide,!free)
      advance(s,1.5,{forward:1})
      s.jump()
      advance(s,.2)
      assert.ok(s.skate.air)
      s.interact()
      assert.ok(!s.skate && s.nearbyRink && !city.collision(...at(s.player),.33))
    }
  })
}
