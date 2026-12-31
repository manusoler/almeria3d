import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { dibujarCromos } from '../src/album-cromos.js'
import { stopChoices } from '../src/choices.js'
import { elegido, señalCromos } from '../src/cromos.js'
import { districtEntry } from '../src/rincones.js'
import { Simulation } from '../src/simulation.js'
import { advance } from './a-pie.mjs'

export function checkCromos(check,city,plan){
  const titulo=plan+' · Quiosco Plaza · '
  const juego=s=>activityEntry(s,'CromosPlaza')
  check(titulo+'El marco, la pista y el botón eligen el mismo cromo a 20, 30 y 120 Hz',()=>{
    for(const hz of [20,30,120]){
      const s=new Simulation(city)
      assert.ok(beginActivity(s,juego(s)) && s.nearbyStickers)
      assert.deepEqual(stopChoices(s),[])
      const j=s.camera.sobre
      assert.equal(elegido(j,s.time),-1)
      assert.ok(s.interact() && j.fin==null)
      const mundo={city,renderer:{upload:m=>m}}
      const reparto=[]
      dibujarCromos(mundo,reparto,s.viewpoint(1/60,.5625,800))
      assert.ok(reparto.some(t=>t.mesh===mundo.mallasCromos[6]))
      for(let k=0;k<4;k++){
        if(k){
          advance(s,1.5)
          assert.ok(s.interact())
        }
        const jugada=s.camera.sobre
        assert.equal(new Set(jugada.mazo).size,3)
        const i=jugada.mazo.indexOf(jugada.falta)
        const esperado=k===3?(i+1)%3:i
        for(let n=0;n<Math.round(hz*(1.15+esperado*jugada.paso));n++)s.update(1/hz,{})
        assert.equal(elegido(jugada,s.time),esperado)
        assert.match(señalCromos(s),/^Pegar /)
        assert.ok(s.interact())
        assert.equal(jugada.acierto,k!==3)
        advance(s,.5)
        const anterior=s.time
        for(const aspecto of [.48,1.777]){
          const c=s.viewpoint(1/60,aspecto,800),objetos=[]
          assert.ok(c.hideActor && c.cromos===jugada)
          dibujarCromos(mundo,objetos,c)
          assert.ok(objetos.length>=6 && objetos.every(t=>t.mesh.n>0 && t.model.every(Number.isFinite)))
          assert.equal(mundo.mallasCromos.length,7)
          assert.ok(!objetos.some(t=>t.mesh===mundo.mallasCromos[6]))
          assert.equal(s.time,anterior)
        }
        s.interact()
        assert.equal(s.camera.sobre,jugada)
      }
      advance(s,3)
      assert.ok(!s.camera.sobre)
    }
  })
  check(titulo+'Se sale al caminar, mirar alrededor, viajar y recuperar el coche',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,juego(s)))
    advance(s,.1,{forward:1})
    assert.ok(!s.camera.sobre && s.nearbyStickers)
    assert.ok(s.interact())
    s.look(.1,.2)
    assert.ok(!s.camera.sobre)
    assert.ok(s.interact())
    assert.ok(s.visit(districtEntry('Centro','QuioscoToni'),false))
    assert.ok(!s.camera.sobre && !s.nearbyStickers)
    assert.ok(beginActivity(s,juego(s)))
    s.returnToCar()
    assert.ok(s.drive && !s.camera.sobre && !s.nearbyStickers)
  })
}
