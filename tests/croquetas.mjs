import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'

const id=districtRooms.mala,planCata='Croquetas'
const centro=k=>districtEntry('Centro',k)
export function checkCroquetas(check,city,plan){
  const titulo=plan+' · Croquetería La Mala · '
  const r=city.rooms.get(id)
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las dos barras de Rachid',()=>{
      const s=new Simulation(city)
      assert.ok(!r && !activityEntry(s,planCata))
      for(const k of ['KebabRachid','KebabVega'])assert.ok(activityEntry(s,k))
    })
    return
  }
  check(titulo+'Se llega desde la casa de Padilla y se vuelve por las mesas',()=>{
    const s=new Simulation(city)
    assert.ok(r && s.visit(addressEntry(city,'La Mala Original',[0,0]),false) && s.doorway===r)
    assert.ok(s.visit(centro('CasaPadilla'),false))
    s.target(centro('LaMala'))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.doorway===r)
    const p=(u,v)=>r.point(u,v),fuera=at(s.player)
    assert.ok(s.interact() && s.room===r && s.exitDoor===0 && !s.roomAction)
    for(const [x,z] of [[2.001,.937],[-2.116,2.911],[.172,-.178],[-1.981,1.533]])assert.ok(r.blocked(...p(x,z)))
    follow(s,[p(-1.029,2.431),p(-.975,.864)])
    assert.equal(s.roomAction,'Pedir tres croquetas')
    assert.ok(s.interact() && s.roomState.detalle)
    advance(s,1.6)
    follow(s,[p(.767,1.812),p(.713,3.519)])
    assert.ok(!s.roomAction && !s.viewpoint(.01).hideActor)
    const vuelta=new Simulation(city)
    vuelta.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!vuelta.room && vuelta.doorway===r)
    assert.ok(s.exitDoor===0 && s.interact() && !s.room && s.doorway===r)
    assert.ok(distance(fuera,at(s.player))<.32)
  })
  check(titulo+'La pizarra trae tres sabores y cada croqueta se prueba en dos bocados',()=>{
    let timbres=0,duracion=0
    const s=new Simulation(city,{event:n=>{if(n==='bell')timbres++},
      announce:(texto,ms)=>{if(texto==='Tres croquetas')duracion=ms}})
    assert.ok(beginActivity(s,activityEntry(s,'sala-'+id)) && s.exitDoor===0)
    for(const hz of [20,30,120]){
      const tick=t=>{for(let k=0;k<Math.round(t*hz);k++)s.update(1/hz,{})}
      assert.ok(beginActivity(s,activityEntry(s,planCata)) && s.room===r)
      assert.equal(s.roomAction,'Ver la pizarra')
      timbres=0
      assert.ok(duracion>0 && duracion<1243)
      tick(.3)
      assert.ok(s.interact() && s.roomState.probar==null)
      tick(1.1)
      for(const [i,sabor] of ['rabo de toro','cabrales','trufa'].entries()){
        assert.equal(s.roomAction,'Probar la de '+sabor)
        const e=s.roomState
        const mostrar=()=>r.frame(s.time,e)
        assert.equal(mostrar().sombras.length,3-i)
        assert.ok(s.interact())
        tick(.74)
        const antes=mostrar()
        assert.ok(antes.cubierto && antes.cubierto.every(Number.isFinite))
        const t=e.probar
        for(const aspecto of [.48,1.777,2.45]){
          const v=s.viewpoint(1/hz,aspecto)
          assert.ok(v.hideActor && v.eye.every(Number.isFinite) && v.target.every(Number.isFinite))
        }
        assert.equal(e.probar,t)
        assert.deepEqual(mostrar(),antes)
        tick(.94)
        assert.notDeepEqual(antes.piezas[i],mostrar().piezas[i])
        assert.equal(s.roomAction,'De '+sabor)
        assert.ok(s.interact() && s.roomState.turno===i)
        tick(1.31)
      }
      assert.equal(timbres,1)
      assert.deepEqual(s.roomState,r.start())
      assert.equal(s.roomAction,'Pedir tres croquetas')
    }
  })
  check(titulo+'Al viajar o recuperar el coche se retira la pizarra',()=>{
    const s=new Simulation(city)
    for(const salir of [()=>s.visit(centro('LaMala'),false),()=>s.recover()]){
      assert.ok(s.visit(centro(planCata),false) && s.room===r)
      advance(s,1.49)
      assert.ok(s.interact() && s.roomState.probar===0)
      salir()
      assert.ok(!s.room && !s.roomState)
    }
  })
}
