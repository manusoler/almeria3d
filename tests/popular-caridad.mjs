import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { carCollision } from '../src/driving.js'
import { footAccess } from '../src/enlaces-pie.js'
import { along, distance, heading, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'

const punto=(u,v)=>offset([-71.423,-898.217],u,v,-.557)
const puertas=[
  [-31.53,-7.76],[-27.57,-7.69],[-23.67,-7.15],[-18.5,-7.2],[-11.46,-7.58],[-7.62,-10.59],
  [-3.49,-7.77],[.35,-7.5],[4.43,-7.71],[8.25,-7.61],[12.16,-7.43],[16.35,-7.75],
  [20.42,-7.65],[24.19,-7.66],[27.98,-7.47],[32.24,-7.3],[36.28,-7.1]
]

function paso(city,a,b){
  const n=Math.ceil(distance(a,b)/.147)
  let anterior=walkLevel(city,...a)
  for(let j=1;j<=n;j++){
    const q=along(a,b,j/n),nivel=walkLevel(city,...q)
    assert.equal(city.collision(...q,.328),null,'Paso ocupado en '+q)
    assert.ok(Math.abs(nivel-anterior)<.22,'Salto al pisar '+q)
    anterior=nivel
  }
}

export function checkCaridad(check,city,world,plan){
  if(!city.survey)return
  check(plan+' · Paseo de la Caridad, acera y diecisiete patios de puerta y ventana',()=>{
    const sim=new Simulation(city)
    paso(city,punto(-34,-1.03),punto(40,-1.03))
    for(const [u,v] of puertas){
      const entrada=punto(u,-1.03),meseta=punto(u,v)
      const vivienda=city.buildingAt(...punto(u,v-.86))
      assert.ok(vivienda?.modelo)
      assert.ok(walkLevel(city,...meseta)>walkLevel(city,...entrada)+1.2)
      paso(city,entrada,meseta)
      sim.placeWalker(...entrada,heading(entrada,meseta))
      follow(sim,[meseta,entrada])
    }
  })

  check(plan+' · La visita a las casas de la Caridad conserva el GPS y la partida',()=>{
    const sim=new Simulation(city),lugar=districtEntry('Plaza de Toros','Caridad')
    const destino=sim.resolve(lugar)
    assert.equal(destino.key,'Caridad')
    assert.ok(sim.visit(lugar,false))
    assert.ok(distance(at(sim.player),destino.access)<.02)
    assert.ok(!city.net.surface(...destino.access,.313,true))
    const ojo=sim.viewpoint().eye
    assert.ok(distance(destino.access,[ojo[0],ojo[2]])>2.7,'Cámara recortada contra la fachada')
    const guardado=restorable(snapshot(sim),city.map)
    const ruta=footAccess(city,destino)||accessWalk(city,destino)
    assert.ok(ruta && distance(ruta.points.at(-1),destino.access)<.02)
    for(let i=1;i<ruta.points.length;i++)paso(city,ruta.points[i-1],ruta.points[i])
    assert.ok(sim.visit(lugar,true))
    assert.ok(!carCollision(city,sim.car.x,sim.car.z,sim.car.yaw))
    sim.resumeFrom(guardado)
    assert.ok(!sim.drive && distance(at(sim.player),destino.access)<.052)
  })
}
