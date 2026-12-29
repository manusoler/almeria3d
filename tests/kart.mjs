import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { indicacionVial } from '../src/autoescuela.js'
import { kart } from '../src/body-spec.js'
import { enPista } from '../src/kart.js'
import { dibujarKart, mallasKart } from '../src/kart-malla.js'
import { angle, clamp, distance, heading, nearest, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const barrio='Regiones Devastadas'
const iniciar=sim=>{
  const item=activityEntry(sim,'KartTrafico')
  assert.ok(item?.start.kart && beginActivity(sim,item))
  assert.ok(sim.kart && !sim.drive && !sim.scooter)
  assert.equal(sim.location.name,'Parque Infantil de Tráfico')
  return item
}
function avanzar(sim,t,input={}){
  for(let i=0;i<Math.round(t*60);i++)sim.update(1/60,input)
}

export function checkKart(check,city,plan){
  const titulo=plan+' · Coche de prácticas · ',pista=city.parqueTrafico
  check(titulo+'El volante sigue la pista, exige los dos stop y vuelve a la meta',()=>{
    let tiempo
    for(const hz of [20,30,60,120]){
      const sim=new Simulation(city,{traffic:hz===60?new Traffic(city):null})
      iniciar(sim)
      const {lane}=sim.kart,p=lane.practica,origen=at(sim.player)
      let ticks=0
      const conducir=(input,n=1)=>{
        for(let i=0;i<n;i++){
          sim.update(1/hz,input)
          assert.ok(++ticks<94*hz,'Atasco en '+lane.progress)
          assert.equal(sim.kart.lane,lane)
          const {x,z}=sim.player
          assert.ok(enPista(pista,x,z,.46))
          assert.ok(nearest(x,z,lane.points[lane.cursor],lane.points[lane.cursor+1]).d<.232)
          assert.ok(sim.kart.speed>=0 && sim.kart.speed<=kart.limite)
        }
      }
      for(let j=0;j<2;j++){
        while(!p.aviso)conducir({forward:1})
        conducir({forward:1},hz)
        assert.equal(sim.kart.speed,0)
        assert.equal(p.pasos,j)
        assert.ok(Math.abs(lane.paradas[j]-lane.progress-.921)<.044)
        assert.equal(indicacionVial(lane),'Mantén el freno')
        const freno=j?{forward:-1}:{brake:true}
        conducir(freno,hz*.5)
        assert.match(indicacionVial(lane),/^Freno/)
        conducir({})
        assert.equal(p.tiempo,0)
        conducir(freno,hz*.8)
        assert.equal(p.pasos,j+1)
      }
      while(!lane.end)conducir({forward:1})
      conducir({forward:1},hz)
      assert.equal(sim.kart.speed,0)
      assert.equal(indicacionVial(lane),'Vuelta completada')
      assert.ok(distance(at(sim.player),origen)<.101)
      assert.ok(!tiempo || Math.abs(ticks/hz-tiempo)<.375)
      tiempo=ticks/hz
      sim.switchAssist()
      assert.equal(sim.kart.lane.practica.pasos,0)
      sim.interact()
      assert.ok(!sim.rider && sim.nearbySchool)
    }
  })

  check(titulo+'Cambiar de dirección, frenar en el borde y salir marcha atrás',()=>{
    const sim=new Simulation(city)
    iniciar(sim)
    const salida=at(sim.walker),particular=at(sim.car)
    avanzar(sim,3,{forward:1,right:-1})
    assert.equal(sim.kart.lane,null)
    assert.equal(sim.kart.speed,0)
    assert.ok(distance(at(sim.walker),salida)>1)
    for(const s of [-1,1])for(const k of [-1,1]){
      const p=offset(at(sim.player),s*.438,k*.725,sim.player.yaw)
      assert.ok(enPista(pista,...p))
    }
    avanzar(sim,.65,{forward:-1,right:-1})
    assert.ok(sim.kart.speed<-.1)
    assert.ok(sim.switchAssist())
    assert.deepEqual(at(sim.walker),salida)
    avanzar(sim,1.66,{forward:1})
    sim.interact()
    assert.ok(sim.kart.exit)
    avanzar(sim,.88)
    assert.ok(!sim.rider && !sim.drive)
    assert.deepEqual(at(sim.car),particular)
  })

  check(titulo+'Desde la salida se puede tomar el primer desvío y llegar hasta el centro de la pista',()=>{
    const sim=new Simulation(city)
    iniciar(sim)
    const [a,b]=pista.ramales[city.survey?1:0],rumbo=heading(a,b)
    const {walker:p,kart:s}=sim
    // Girar al ver la bocacalle, enderezar el volante y continuar
    // hasta el centro del ramal, fuera del recorrido de la vuelta guiada.
    const paso=()=>nearest(p.x,p.z,a,b)
    for(let i=0;i<60*20 && paso().t<.5;i++){
      const girar=!s.lane || paso().d<1.416
      const right=girar?clamp(angle(rumbo-p.yaw)*4-.415*s.steer,-1,1):0
      sim.update(1/60,{right,forward:s.lane?.practica.aviso?-1:1})
    }
    assert.ok(!s.lane && s.speed>1 && paso().t>=.5)
    assert.ok(paso().d<.35 && Math.abs(angle(p.yaw-rumbo))<.035)
    assert.ok(sim.switchAssist())
    assert.ok(sim.kart.lane.practica && sim.kart.lane.progress===0)
  })

  check(titulo+'La cochera se alcanza desde la oficina y el jugador conserva su coche',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'KartTrafico'),false))
    assert.ok(s.nearbyKart && !s.kart && distance(at(s.walker),pista.kart.access)<.02)
    assert.ok(s.interact() && s.kart)
    assert.ok(distance(at(s.walker),pista.vuelta.points[0])<.02)
    assert.ok(s.visit(districtEntry(barrio,'OficinaMerced'),false))
    const coche=at(s.car)
    s.target(activityEntry(s,'KartTrafico'))
    assert.ok(s.route?.guidedWalk)
    const {points}=s.route
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
    follow(s,points.slice(1))
    assert.ok(!s.goal && s.nearbyKart && !s.nearbySchool)
    assert.ok(s.interact() && s.kart)
    avanzar(s,2.1,{forward:1})
    assert.deepEqual(at(s.car),coche)
    const t=new Simulation(city)
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!t.rider && !t.drive && distance(at(t.player),at(s.player))<.32)
    assert.ok(distance(at(t.car),coche)<.32)
    s.recover()
    assert.ok(!s.rider && !s.drive)
    assert.deepEqual(at(s.car),coche)
    iniciar(s)
    s.target(districtEntry(barrio,'AtrioBurlo'))
    assert.ok(!s.kart && !s.drive && s.goal)
    iniciar(s)
    assert.ok(s.travel(...pista.access,false))
    assert.ok(!s.rider && s.nearbySchool)
  })

  check(titulo+'El volante mueve las manos y el casco queda fuera de la cámara a bordo',()=>{
    const s=new Simulation(city)
    const mallas=mallasKart({upload:m=>m})
    for(const m of Object.values(mallas)){
      assert.ok(m.n>0)
      for(let i=0;i<m.n;i++)for(let j=0;j<3;j++)assert.ok(Number.isFinite(m.floats[i*7+j]))
    }
    const rig={chest:{},shoulder:.183,head:{animated:()=>({})},grips:[{},{}],gripArm:{},arm:{},foot:{},upper:{},shin:{}}
    const personas={rigs:[rig],scooters:{helmet:{}}}
    const toma=inside=>{
      const items=[]
      dibujarKart(items,mallas,personas,s,{inside})
      assert.equal(items.filter(a=>a.mesh===mallas.rueda).length,4)
      for(const {model,mesh} of items)assert.ok(mesh && model.every(Number.isFinite))
      return items
    }
    const guardado=toma(false)
    assert.ok(!guardado.some(a=>a.mesh===rig.chest))
    assert.ok(guardado.some(a=>a.mesh===mallas.apagados))
    iniciar(s)
    const antes=toma(false)
    assert.ok(antes.some(a=>a.mesh===personas.scooters.helmet && !a.hidden))
    assert.ok(antes.some(a=>a.mesh===mallas.faros))
    s.kart.lights=false
    s.view=2
    s.resetCamera()
    avanzar(s,.47,{forward:1,right:.51})
    assert.ok(s.viewpoint(0).inside && s.viewpoint(0).eye.every(Number.isFinite))
    const dentro=toma(true)
    assert.ok(dentro.some(a=>a.mesh===mallas.apagados))
    const [izq,der,traseraIzq,traseraDer]=s.kart.spin.map(Math.abs)
    assert.ok(izq>der && traseraIzq>traseraDer && izq>traseraIzq && der>traseraDer)
    assert.ok(dentro.find(a=>a.mesh===personas.scooters.helmet).hidden)
    for(const mesh of [mallas.volante,...rig.grips]){
      const modelo=items=>items.find(a=>a.mesh===mesh && !a.hidden).model
      assert.notDeepEqual(modelo(antes),modelo(dentro))
    }
  })
}
