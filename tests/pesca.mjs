import assert from 'node:assert/strict'
import { activities, activityEntry, beginActivity } from '../src/actividades.js'
import { stopChoices } from '../src/choices.js'
import { along, distance, offset } from '../src/math.js'
import { accionPesca, vuelo } from '../src/pesca.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

function comprobarAcceso(city,visita){
  const puntos=visita.streetWalk?.points
  assert.ok(puntos?.length>=2)
  assert.deepEqual(puntos.at(-1),visita.access)
  for(let i=1;i<puntos.length;i++){
    const a=puntos[i-1],b=puntos[i],pasos=Math.ceil(distance(a,b)/.19)
    for(let k=0;k<=pasos;k++){
      const p=along(a,b,k/pasos)
      assert.ok(!city.collision(...p,.352),'Obstáculo en '+p+' · tramo '+i+' de '+JSON.stringify(puntos))
    }
  }
}

export function checkPesca(check,city,world,plan){
  const titulo=plan+' · Pesca · '
  check(titulo+'Tres cañas junto al mar y una visita independiente a La Ballena',()=>{
    const sim=new Simulation(city)
    assert.equal(city.pesqueros.length,3)
    const mar=activities(sim).filter(i=>i.category==='sea' && i.icon==='fish')
    assert.deepEqual(mar.map(v=>v.activity).sort(),['PescaBallena','PescaClub','PescaCosta'])
    const vista=city.vistasBarrio.get('Las Almadrabillas').get('BallenaMar')
    comprobarAcceso(city,vista)
    assert.ok(city.collision(...vista.face,.32))
  })
  for(const [i,lugar] of ['PescaBallena','PescaClub','PescaCosta'].entries()){
    check(titulo+lugar+' · ruta a pie, puesto libre y flotador siempre en agua',()=>{
      const sim=new Simulation(city),item=activityEntry(sim,lugar)
      const p=city.pesqueros[i]
      assert.ok(item && p)
      comprobarAcceso(city,item)
      const ruta=sim.routeTo(item)
      assert.ok(ruta && distance(ruta.points.at(-1),item.access)<.13)
      assert.ok(beginActivity(sim,item))
      assert.equal(sim.juntoPesca,p)
      assert.deepEqual(stopChoices(sim),[])
      assert.ok(Math.abs(walkLevel(city,p.x,p.z)-p.y)<.06)
      for(let d=p.cerca;d<=p.max;d+=.12)for(const u of [-.4,0,.4]){
        const q=offset(at(p),u,-d,p.yaw)
        assert.ok(city.land.water(...q),'Tierra en '+q+' a '+d+' m')
      }
      assert.ok(beginActivity(sim,item,true))
      assert.ok(sim.drive && !sim.juntoPesca && !sim.pesca)
      advance(sim,.63)
      assert.ok(sim.walkPreview && distance(sim.walkPreview.points.at(-1),item.access)<.13)
      sim.interact()
      advance(sim,1.82)
      assert.ok(!sim.drive && sim.route)
      follow(sim,sim.route.points.slice(1))
      assert.ok(sim.juntoPesca && distance(at(sim.player),item.access)<.19)
    })
    check(titulo+lugar+' · sacar el pez, soltarlo, volver a pie y viajar',()=>{
      const sim=new Simulation(city),item=activityEntry(sim,lugar)
      assert.ok(beginActivity(sim,item))
      const origen=at(sim.player),yaw=sim.camera.yaw
      assert.ok(sim.interact() && sim.pesca)
      const j=sim.pesca
      sim.jump()
      sim.look(.328,.843)
      sim.update(Math.acos((.5-j.zona)/.48)/2.04,{forward:1,right:1})
      assert.ok(sim.interact() && j.perfecto)
      sim.update(vuelo+j.espera+.316)
      assert.equal(j.fase,'picada')
      assert.ok(sim.interact())
      for(let k=0;k<j.tirones;k++){
        sim.update(1.22)
        assert.ok(accionPesca(sim,'enter'))
      }
      sim.update(1.19)
      assert.equal(j.fase,'mostrar')
      assert.ok(j.cm===j.mejor && j.piezas===1)
      const t=j.t
      for(const ratio of [.45,1.9]){
        const vista=sim.viewpoint(.05,ratio)
        assert.equal(vista.pesca,j)
        assert.ok([...vista.eye,...vista.target,vista.fov].every(Number.isFinite))
      }
      assert.equal(j.t,t)
      assert.ok(sim.interact())
      sim.update(1.17)
      assert.equal(j.fase,'fin')
      assert.ok(sim.interact() && j.fase==='apunta')
      assert.ok(accionPesca(sim,'salirPesca'))
      assert.deepEqual(at(sim.player),origen)
      assert.equal(sim.camera.yaw,yaw)
      assert.ok(!sim.pesca && sim.interact())
      sim.returnToCar()
      assert.ok(!sim.pesca)
    })
  }
}
