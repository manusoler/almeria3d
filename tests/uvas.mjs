import assert from 'node:assert/strict'
import { activities, activityEntry, beginActivity } from '../src/actividades.js'
import { stopChoices } from '../src/choices.js'
import { angle, distance, heading, offset } from '../src/math.js'
import { tip } from '../src/search.js'
import { snapshot } from '../src/partida.js'
import { at, Simulation } from '../src/simulation.js'
import { accionUvas } from '../src/uvas.js'

function reloj(fn){
  const original=Date.now
  try{
    let t=Date.UTC(2026,11,31,20)
    Date.now=()=>t
    fn(valor=>{t=valor})
  }finally{Date.now=original}
}
export function checkUvas(check,city,world,plan){
  const titulo=plan+' · Nochevieja · '
  check(titulo+'El plan está disponible todo el 31 y requiere estar a pie mirando la esfera',()=>reloj(fecha=>{
    const sim=new Simulation(city)
    const plaza=city.nochevieja
    assert.ok(plaza && !city.collision(...plaza.access,.36))
    assert.equal(world.hands.filter(h=>distance(at(h),plaza.face)<.01).length,2)
    const item=activities(sim)[0]
    assert.equal(item.activity,'Uvas')
    assert.match(tip({id:3}),/reloj.*uvas/)
    assert.ok(sim.routeTo(item))
    assert.ok(beginActivity(sim,item))
    assert.ok(sim.juntoReloj)
    assert.deepEqual(stopChoices(sim),[])
    const yaw=sim.camera.yaw
    assert.ok(Math.abs(angle(yaw-heading(at(sim.player),plaza.face)))<.02)
    sim.look(1.18,0)
    assert.equal(sim.juntoReloj,false)
    sim.look(-1.18,0)
    sim.lookBack=true
    assert.equal(sim.juntoReloj,false)
    sim.lookBack=false
    const [x,z]=offset(plaza.centro,0,plaza.fondo+1,plaza.giro)
    Object.assign(sim.walker,{x,z})
    sim.camera.yaw=heading([x,z],plaza.face)
    assert.equal(sim.juntoReloj,false)
    assert.ok(beginActivity(sim,item,true))
    assert.ok(sim.drive && !sim.juntoReloj && !sim.uvas)
    assert.ok(beginActivity(sim,item))
    fecha(Date.UTC(2026,11,31,23))
    assert.equal(activityEntry(sim,'Uvas'),undefined)
    assert.match(tip({id:3}),/Portocarrero/)
    assert.ok(!sim.juntoReloj && !beginActivity(sim,item))
    fecha(Date.UTC(2027,11,31,0))
    assert.ok(sim.interact() && sim.uvas.año===2028)
    assert.ok(accionUvas(sim,'salirUvas') && !sim.uvas)
  }))
  check(titulo+'La última campanada puede sonar en enero y se vuelve a la plaza con la misma partida',()=>reloj(fecha=>{
    const sim=new Simulation(city),item=activityEntry(sim,'Uvas')
    assert.ok(beginActivity(sim,item))
    const antes=snapshot(sim),vista=sim.camera.yaw
    assert.ok(sim.interact() && sim.uvas)
    const control=sim.uvas
    sim.look(.3,.4)
    sim.jump()
    sim.update(16,{forward:1,right:1})
    assert.equal(sim.interact(),false)
    fecha(Date.UTC(2027,0,1))
    sim.update(4)
    assert.equal(sim.viewpoint().hour,0)
    assert.ok(sim.interact() && !sim.interact())
    for(let i=1;i<=11;i++){
      sim.update(3)
      assert.ok(accionUvas(sim,'enter'))
    }
    sim.update(6)
    assert.equal(control.cantidad,12)
    assert.equal(control.año,2027)
    assert.equal(sim.viewpoint(.1,.55).uvas,control)
    accionUvas(sim,'reset')
    assert.equal(sim.uvas,control)
    assert.equal(sim.camera.yaw,vista)
    assert.deepEqual(snapshot(sim),antes)
    accionUvas(sim,'enter')
    assert.ok(!sim.uvas && !sim.juntoReloj)
    fecha(Date.UTC(2027,11,31))
    assert.ok(sim.interact() && sim.uvas)
    sim.returnToCar()
    assert.ok(!sim.uvas)
  }))
}
