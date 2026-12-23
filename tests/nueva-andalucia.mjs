import assert from 'node:assert/strict'
import { places } from '../src/almeria.js'
import { galleryEntry } from '../src/arrivals.js'
import { conduct } from '../src/batuta.js'
import { stopChoices } from '../src/choices.js'
import { posture } from '../src/marcha.js'
import { distance,mul,point,pose } from '../src/math.js'
import { restorable,snapshot } from '../src/partida.js'
import { districtEntry,districtOptions } from '../src/rincones.js'
import { benchActor,sitPosture } from '../src/sentarse.js'
import { at,Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { advance,follow } from './a-pie.mjs'

const name='Nueva Andalucía'
const visit=corner=>districtEntry(name,corner)
const routes=[['park',undefined,'Esfera'],['garden','Estanque','Padre'],['music','Juegos','Conservatorio'],['skate','Quiosco','Ocho']]
const gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))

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
  check(title+'Desde la plaza se llega a los jardines, la terraza, el parque y el Conservatorio',()=>{
    const s=new Simulation(city),options=districtOptions(visit(),city)
    const hub=s.resolve(visit())
    assert.ok(distance(hub.access,s.resolve(places[48]).access)<.1)
    for(const key of ['Calle','Vida','Esfera','Estanque','Padre','Juegos','Columpio','Banco','Quiosco','Churros',
      'Ocho','Monopatin','Conservatorio','Bicicleta','Interior','Ensayo','Batuta']){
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
  check(title+'El GPS recorre los cuatro paseos en ambos sentidos, también al reabrir a mitad de camino',()=>{
    for(const [id,a,b] of routes)for(const reverse of [false,true]){
      const [from,to]=(reverse?[b,a]:[a,b]).map(visit)
      let s=new Simulation(city)
      assert.ok(s.visit(from,false))
      if(reverse && id==='skate')s.target(to)
      else s.interact()
      assert.ok(s.route?.guidedWalk,id)
      assert.equal(s.goal?.corner,to.corner)
      const {points,total}=s.route
      assert.ok(total>200 && points.length>=3,id)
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
