import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { stopChoices } from '../src/choices.js'
import { distance } from '../src/math.js'
import { point, level } from '../src/meson-plan.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='La Chanca',ruta='PaseoCuevas',fin='Prismaticos'
const vistas=['DesdeEncuentro','ArribaSereno','VueltaPendiente','PorFernandez','DesdeLaLadera',
  'EscaleraMeson','RellanoMeson','SobreLosTejados','BajoLasCuevas',fin]

export function checkCuevas(check,city,plan){
  const titulo=plan+' · Desde la calle del Encuentro a los prismáticos · '
  if(!city.survey){
    check(titulo+'El plano sencillo mantiene el paseo de Pavía en La Chanca',()=>{
      const s=new Simulation(city)
      assert.ok(city.vistasBarrio.get(barrio)?.get('PuertaSocorro'))
      assert.ok(activityEntry(s,'PaseoSocorro') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:187,cruces:['Calle Encuentro','Calle Sereno'],fin,vistas})
  check(titulo+'Desde Chantre se llega al mirador sin cambiar la hora ni traer el coche',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,'PaseoChantre')))
    const coche=at(s.car)
    follow(s,s.route.points.slice(1))
    for(const llave of ['PasoSantaMaria','FloresEncuentro','Prismaticos']){
      assert.ok(!s.goal && s.nearbyWalk?.goal.corner===llave,llave)
      assert.deepEqual(stopChoices(s),[])
      const hora=s.hour,p=at(s.player)
      assert.ok(s.interact() && s.goal?.corner===llave && s.route?.guidedWalk,llave)
      assert.equal(s.hour,hora)
      assert.deepEqual(at(s.player),p)
      assert.ok(!s.nearbyWalk)
      follow(s,s.route.points.slice(1))
    }
    assert.ok(!s.goal && s.nearbyScope && s.interact() && s.camera.scope)
    assert.deepEqual(at(s.car),coche)
  })

  check(titulo+'Después de subir las escaleras se puede mirar al puerto y volver al paseo',()=>{
    const s=new Simulation(city),a=activityEntry(s,ruta)
    assert.ok(a && beginActivity(s,a))
    const {points}=s.route
    const anterior=city.vistasBarrio.get('Casco histórico').get('FloresEncuentro')
    assert.ok(distance(anterior.access,points[0])<.001)
    assert.ok(points.some(p=>distance(point(39.41,-8.4),p)<.01))
    const abajo=walkLevel(city,...point(39.41,5.63))
    assert.ok(level-abajo>7.5 && level-abajo<7.8)
    follow(s,points.slice(1))
    advance(s,.55)
    assert.ok(!s.goal && s.nearbyScope)
    assert.ok(Math.abs(s.player.y-level)<.16)
    assert.ok(s.interact() && s.camera.scope)
    advance(s,1.3)
    assert.ok(s.interact() && !s.camera.scope)
    assert.ok(distance(at(s.player),points.at(-1))<.17)
  })
}
