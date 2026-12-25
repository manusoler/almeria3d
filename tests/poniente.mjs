import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { along, distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry, districtOptions } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'
import { checkPonientePescaderia } from './poniente-pescaderia.mjs'

const comunes=[['La Chanca','Katiuska'],['La Chanca','Cuevas'],['Pescadería','SanRoque'],['Barranco Caballar','Fielato']]
const incluidas=[['La Chanca','SanJoaquin'],['Pescadería','Escalinata'],['Barranco Caballar','Castell'],['Barranco Caballar','Almenas']]

export function checkPoniente(check,city,plan){
  checkPonientePescaderia(check,city,plan)
  check(plan+' · Katiuska, San Roque y la costa de poniente admiten visitas, coche y guardado',()=>{
    const sim=new Simulation(city)
    for(const [barrio,key] of city.survey?comunes.concat(incluidas):comunes){
      const vista=city.vistasBarrio.get(barrio)?.get(key)
      assert.ok(vista,key)
      const opcion=districtOptions(districtEntry(barrio),city).find(q=>q.place.corner===key)
      assert.equal(opcion?.name,vista.description)
      assert.ok(!city.collision(...vista.access,.36),key)
      assert.ok(!city.net.surface(...vista.access,.313,true),key)
      assert.ok(sim.visit(opcion.place,false),key)
      assert.ok(distance(at(sim.player),vista.access)<.012,key)
      assert.equal(sim.camera.pitch,vista.pitch)
      const partida=restorable(snapshot(sim),city.map)
      assert.ok(partida,key)
      assert.ok(sim.visit(opcion.place,true),key)
      const {x,z,yaw}=sim.car
      assert.ok(!carCollision(city,x,z,yaw),key)
      sim.resumeFrom(partida)
      assert.ok(!sim.drive && distance(at(sim.player),vista.access)<.051,key)
    }
  })

  check(plan+' · La torre del Fielato deja libre el Camino Viejo por el lado del monte',()=>{
    const sim=new Simulation(city)
    const tramo=[[-1932.48,490.64],[-1958.39,489.03]]
    const torre=[-1945.015,491.875]
    assert.ok(city.collision(...torre,.33))
    assert.ok(sim.visit(districtEntry('Barranco Caballar','Fielato'),false))
    const inicio=at(sim.player)
    if(!city.survey){
      // Desde la carretera baja el GPS debe seguir la rampa y pasar
      // por la abertura del murete, no cortar la ladera en diagonal.
      const vista=sim.resolve(districtEntry('Barranco Caballar','Fielato'))
      const ruta=sim.routeTo(vista,vista.carAccess)
      assert.ok(distance(ruta.points.at(-1),inicio)<.02)
      for(let i=1;i<ruta.points.length;i++){
        const a=ruta.points[i-1],b=ruta.points[i],n=Math.ceil(distance(a,b)/.147)
        let y=walkLevel(city,...a)
        for(let j=1;j<=n;j++){
          const p=along(a,b,j/n),nivel=walkLevel(city,...p)
          assert.ok(Math.abs(y-nivel)<.22 && !city.collision(...p,.33))
          y=nivel
        }
      }
    }
    follow(sim,[...tramo,inicio])
    let prev=null
    for(let i=0;i<=200;i++){
      const p=tramo[0].map((x,j)=>x+(tramo[1][j]-x)*i/200)
      assert.ok(!city.collision(...p,.44))
      const h=walkLevel(city,...p)
      assert.ok(h>city.land.triangleHeight(...p)-.134)
      if(prev!=null)assert.ok(Math.abs(h-prev)<.087)
      prev=h
    }
  })

  check(plan+' · Las fachadas de poniente conservan la huella y reducen geometría en los espejos',()=>{
    const m=new Mesh()
    const edificios=city.survey?[[-986.25,190.19],[-1197.65,266.49],[-1945.015,491.875],[-3179.49,1155.05],[-1013,-325.6]]:
      [[-999.75,218.78],[-1214.86,232.67]]
    for(const [x,z] of edificios){
      const b=city.buildingAt(x,z)
      assert.equal(typeof b?.modelo,'function',[x,z].join())
      const medidas=[false,true].map(detalle=>{
        m.clear()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>0 && m.count<24000)
        for(let i=0;i<m.n;i++)for(const j of [0,1,2,5,6])assert.ok(Number.isFinite(m.floats[i*7+j]))
        return m.count
      })
      assert.ok(medidas[0]<medidas[1])
    }
  })

  check(plan+' · Se puede subir desde la vereda, entrar en las cuevas y volver a la ladera',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry('La Chanca','Cuevas'),false))
    const vereda=[-1097.07,-631.31]
    follow(sim,[vereda])
    for(const x of [-1088.58,-1075.823]){
      const acceso=[x,-607.19],interior=[x,-602.6]
      assert.ok(city.collision(x,-600,.4))
      assert.ok(!city.collision(...interior,.36))
      follow(sim,[acceso,interior,acceso,vereda])
    }
  })

  if(!city.survey)return
  check(plan+' · El sendero de San Joaquín cruza la arboleda hasta la calle inferior',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry('La Chanca','SanJoaquin'),false))
    const inicio=at(sim.player)
    const sendero=[[-996.7,-334.3],[-995.49,-349.16],[-989.32,-345.429],[-980.27,-341.72],
      [-970.48,-340.83],[-959.59,-342.368],[-953.924,-337.88],[-952.217,-332.621],[-952.844,-328.824]]
    follow(sim,[...sendero,...sendero.reverse(),inicio])
  })

  check(plan+' · Los tres tramos de San Roque se suben y se bajan desde el carril bici',()=>{
    const sim=new Simulation(city)
    const p=(u,v)=>offset([-1234,271],u,v,.14)
    for(const u of [.361,3.12,6.11]){
      assert.ok(sim.visit(districtEntry('Pescadería','Escalinata'),false))
      const subida=[p(u,16.041),p(u,.014),p(2.23,-3.3),p(16.2,-9.41)]
      const alturas=new Set()
      for(let v=1.84;v<16.055;v+=.053){
        const q=p(u,v)
        const h=city.stepAt(...q)
        assert.ok(h>city.land.triangleHeight(...q)-.135)
        assert.ok(!city.net.surface(...q,0))
        alturas.add(h)
      }
      assert.equal(alturas.size,35)
      follow(sim,[...subida,...subida.reverse()])
    }
  })
  check(plan+' · El jardín alto de Castell del Rey tiene paso entre los parterres y salida por Reina Isabel II',()=>{
    const sim=new Simulation(city)
    const p=(u,v)=>offset([-3173,1129],u,v,.49)
    const vista=districtEntry('Barranco Caballar','Castell')
    assert.ok(sim.visit(vista,false))
    follow(sim,[p(-6.284,1.643),p(-1.385,1.026),p(4.63,.163),p(8.013,-.491),p(11.367,-.294)])
    const faro=districtEntry('Barranco Caballar')
    assert.ok(sim.visit(vista,true))
    assert.ok(sim.routeTo(sim.resolve(faro)))
    assert.ok(sim.visit(faro,true))
    assert.ok(sim.routeTo(sim.resolve(vista)))
  })
}
