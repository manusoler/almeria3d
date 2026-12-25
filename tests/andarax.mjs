import assert from 'node:assert/strict'
import { Channel, distintoNivel, sueloVado } from '../src/channel.js'
import { along, distance, nearest, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'

const cerca=(a,b,tol)=>assert.ok(Math.abs(a-b)<tol,a+' frente a '+b)

export function checkAndarax(check,city,plan){
  const {land,net}=city,river=land.channel
  check(plan+' · Los caminos del Andarax se apoyan en el lecho y las carreteras conservan sus puentes',()=>{
    assert.ok(river.pistas.length>0)
    if(city.survey){
      const linea=new Channel(city.map.river)
      cerca(river.center(-1750)-linea.center(-1750),34,.001)
      cerca(river.center(1810)-linea.center(1810),-28,.001)
    }
    const vias=new Set()
    let inferior=0,superior=0
    for(const e of net.edges){
      if(!e.vado && !e.puente)continue
      const n=Math.max(1,Math.ceil(e.len/.39))
      for(let j=0;j<=n;j++){
        const [x,z]=along(e.a,e.b,j/n)
        if(river.edge(x,z)> -7)continue
        if(e.vado){
          const h=walkLevel(city,x,z,-Infinity)
          cerca(h,land.triangleHeight(x,z)-.027,.001)
          assert.ok(!city.collision(x,z,.318,0,true,h),e.id)
          inferior++
        }else{
          if(city.survey)assert.ok(e.road.bridge)
          const base=land.base(x,z)
          cerca(walkLevel(city,x,z),base+.013,.001)
          const bajo=sueloVado(city,x,z,-Infinity)
          if(bajo!=null && river.pistas.some(q=>nearest(x,z,q.a,q.b).d<.39)){
            assert.ok(base-bajo>4.47,[e.road.name,x,z,base-bajo].join(' '))
            assert.ok(distintoNivel(city,{x,z,y:base},{x,z,y:bajo}))
          }
          vias.add(e.road.name)
          superior++
        }
      }
    }
    assert.ok(inferior>(city.survey?15500:150))
    assert.ok(superior>325)
    const nombres=city.survey?['Carretera de Níjar','Autovía del Aeropuerto','Carretera Viator']:
      ['Carretera de Níjar','Autovía del Aeropuerto','Carretera de Cabo de Gata']
    for(const nombre of nombres)assert.ok(vias.has(nombre),nombre)
  })
  if(!city.survey)return
  check(plan+' · La cámara y el guardado distinguen los dos niveles de Viator',()=>{
    const referencia=[3123,-4510]
    const cruce=f=>net.grid.cell(...referencia).find(e=>f(e) && nearest(...referencia,e.a,e.b).d<1.6)
    const pista=cruce(e=>e.vado),puente=cruce(e=>e.puente)
    assert.ok(pista && puente)
    const otra=new Simulation(city)
    for(const modo of ['paseo','coche','patinete','carretera']){
      const arriba=modo==='carretera',drive=arriba || modo==='coche'
      const e=arriba?puente:pista
      const q=nearest(...referencia,e.a,e.b)
      const salida=offset([q.x,q.z],0,18,e.yaw)
      const sim=new Simulation(city)
      assert.ok(sim.travel(...salida,drive))
      if(drive){
        Object.assign(sim.car,{x:salida[0],z:salida[1],yaw:e.yaw,travel:e.yaw})
        sim.fitCar()
      }else sim.placeWalker(...salida,e.yaw)
      sim.camera.yaw=e.yaw
      if(modo==='patinete')assert.ok(sim.toggleScooter())
      let guardada=false
      for(let i=0;distance(at(sim.player),salida)<39;i++){
        assert.ok(i<430,modo)
        const y0=sim.player.y
        sim.update(1/30,{forward:drive && sim.car.speed>5?.1:1,run:true})
        const {x,z,y}=sim.player
        cerca(y,y0,.16)
        if(guardada || Math.hypot(x-q.x,z-q.z)>.28)continue
        const base=land.base(x,z)
        if(arriba)cerca(y,base,.12)
        else{
          assert.ok(base-y>4.71)
          assert.ok(sim.viewpoint().eye[1]<base-1.11)
        }
        const data=snapshot(sim)
        assert.equal(!!(drive?data.car:data.walker).cauce,!arriba)
        otra.resumeFrom(restorable(data,city.map))
        assert.ok(distance(at(otra.player),[x,z])<.016)
        cerca(otra.player.y,y,.083)
        if(modo==='coche'){
          otra.interact()
          assert.equal(otra.drive,false)
          cerca(otra.walker.y,y,.22)
        }
        guardada=true
      }
      assert.ok(guardada,modo)
    }
  })
  check(plan+' · Se puede caminar por la pista bajo la carretera de Níjar y la autovía',()=>{
    const sim=new Simulation(city)
    for(const tramo of [
      [[3063.8,-304.05],[3066.71,-335.4],[3065.71,-352.52]],
      [[3090.77,-173.95],[3088.25,-192.06],[3084.25,-205.88],[3073.11,-221.37],[3070.14,-236.37]]
    ]){
      const puntos=tramo.map(p=>{
        const q=net.nearest(...p,{radius:6,filter:e=>e.vado})
        assert.ok(q)
        return [q.x,q.z]
      })
      assert.ok(sim.travel(...puntos[0],false))
      sim.placeWalker(...puntos[0],0,-Infinity)
      follow(sim,puntos)
      assert.ok(sim.player.y<land.base(...at(sim.player))-3)
    }
  })
}
