import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { places } from '../src/almeria.js'
import { distance } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const paseos=[
  ['PaseoSalmeron','La Chanca','Chafarinas','Jardinera',989,977],
  ['PaseoVelas','Oliveros','TomateVelas','IndaloPueblos',245,137],
  ['PaseoLevante','Las Almadrabillas','MiradorVelas','AutoridadPortuaria',329,338],
  ['PaseoCapitania','Puerto de Almería','Capitania','PortalCapitania',127,134]
]

function reanudar(sim){
  const s=new Simulation(sim.city)
  s.resumeFrom(restorable(snapshot(sim),sim.city.map))
  return s
}

function libre(city,ruta,fin){
  assert.ok(ruta && distance(ruta.points.at(-1),fin)<.06)
  const {points}=ruta
  for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
}

export function checkPaseosParque(check,city,plan){
  const real=city.survey
  if(!real && city.map.source!=='local')return
  for(const [key,barrio,inicio,fin,largo,corto] of paseos){
    check(plan+' · '+key+' · ida, recuperación y vuelta por el mismo paseo',()=>{
      const sim=new Simulation(city),item=activityEntry(sim,key)
      assert.equal(item?.category,'walk')
      assert.equal(item.start.corner,inicio)
      assert.equal(item.goal.corner,fin)
      assert.ok(beginActivity(sim,item) && sim.route.guidedWalk)
      const {points,total}=sim.route
      assert.ok(Math.abs(total-(real?largo:corto))<.61)
      libre(city,sim.route,item.goal.access)
      if(key==='PaseoSalmeron'){
        const [x,z]=places[32].p
        if(!real)for(const p of points)assert.ok(distance(p,[x,z])>23)
        else for(const i of [13,32]){
          const v=sim.resolve(places[i])
          assert.ok(points.some(p=>distance(p,v.access)<.06))
        }
      }
      follow(sim,points.slice(1,1+Math.floor(points.length/2)))
      const s=reanudar(sim)
      assert.ok(s.route?.guidedWalk && s.route.total<total && s.goal.corner===fin)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),item.goal.access)<.16)
      s.target(districtEntry(barrio,inicio))
      assert.ok(s.route?.guidedWalk && Math.abs(s.route.total-total)<.32)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),item.p)<.16)
    })
  }
  check(plan+' · Parque Nicolás Salmerón y Levante · del coche a pie sin rodear la manzana',()=>{
    const grupos=[
      [null,13,16,32],['La Chanca','Chafarinas'],
      ['Casco histórico','Discobolo','Alameda','BustoNavarro','PlazaMarina',...(real?['SanLuis','Hormiguita']:[])],
      ['Centro','TempleteParque','Delfines','Remador','Jardinera',...(real?['Favorita']:[])],
      ['Oliveros','TomateVelas'],
      ['Las Almadrabillas','MiradorVelas','CascadaVelas','MonolitoPueblos','IndaloPueblos','Pueblos'],
      ['Puerto de Almería','PuertaLevante','AutoridadPortuaria','Capitania','PretilLevante','PortalCapitania']
    ]
    for(const [barrio,...keys] of grupos)for(const key of keys){
      const sim=new Simulation(city),vista=barrio?districtEntry(barrio,key):places[key]
      const {access,seat}=sim.resolve(vista)
      assert.ok(sim.visit(vista,true) && sim.drive,key)
      advance(sim,.35)
      const limite=key===32?28:61
      assert.ok(sim.walkPreview?.total<limite,key)
      libre(city,sim.walkPreview,access)
      sim.interact()
      advance(sim,1.66)
      const s=reanudar(sim)
      assert.ok(!s.drive && s.goal && s.route?.total<limite,key)
      libre(city,s.route,access)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),access)<.16,key)
      if(key==='Hormiguita' || key==='Favorita'){
        assert.equal(s.nearbyBench?.seat,seat)
        s.interact()
        advance(s,2.1)
        assert.ok(s.walker.bench?.seat.cafe)
        const bebida=activityEntry(sim,barrio+'-'+key)
        assert.ok(bebida && beginActivity(sim,bebida) && sim.walker.bench?.seat===seat)
      }
    }
  })
}
