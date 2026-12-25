import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { footAccess } from '../src/enlaces-pie.js'
import { along, distance, heading, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'

const marco=(x,z,a)=>(u,v)=>offset([x,z],u,v,a)

function paso(city,puntos){
  let y=walkLevel(city,...puntos[0])
  for(let i=1;i<puntos.length;i++){
    const a=puntos[i-1],b=puntos[i],n=Math.ceil(distance(a,b)/.135)
    for(let j=1;j<=n;j++){
      const q=along(a,b,j/n),nivel=walkLevel(city,...q)
      assert.equal(city.collision(...q,.328),null,'Paso ocupado en '+q)
      assert.ok(Math.abs(nivel-y)<.22,'Salto al pisar '+q)
      y=nivel
    }
  }
}

function recorrido(sim,puntos){
  paso(sim.city,puntos)
  sim.placeWalker(...puntos[0],heading(puntos[0],puntos[1]))
  sim.resetCamera()
  follow(sim,puntos.slice(1))
  follow(sim,puntos.slice().reverse().slice(1))
}

function edificio(city,x,z){
  const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.02)
  assert.ok(b?.modelo,'Falta modelo en '+[x,z])
  return b
}

function accesos(city){
  const claves=['Pescadores','Pabellon','Cordoneros','Varadero']
  const chanca=['Ancla','Escaparates','Socorro']
  if(city.survey){
    chanca.push('Patio')
    claves.push('Marinera','Marinos')
  }
  const sim=new Simulation(city)
  for(const key of [...chanca,...claves]){
    const lugar=districtEntry(chanca.includes(key)?'La Chanca':'Pescadería',key)
    const v=sim.resolve(lugar)
    assert.equal(v.key,key)
    sim.view=0
    assert.ok(sim.visit(lugar,false),key)
    assert.ok(distance(at(sim.player),v.access)<.009)
    assert.ok(!city.net.surface(...v.access,.313,true),'Visita en calzada '+key)
    const partida=restorable(snapshot(sim),city.map)
    assert.ok(partida,key)
    for(const modo of [0,1]){
      sim.view=modo
      for(let j=0;j<20;j++)sim.viewpoint(.025)
      const {eye}=sim.viewpoint(.016)
      assert.ok(distance(v.access,[eye[0],eye[2]])>2.31,'Cámara tapada en '+key)
    }
    // El coche aparcado por la visita tampoco debe ocupar el enlace.
    const gps=footAccess(city,v)||accessWalk(city,v)
    assert.ok(gps && distance(gps.points.at(-1),v.access)<.012,'GPS a '+key)
    recorrido(sim,gps.points)
    assert.ok(sim.visit(lugar,true),key)
    const {x,z,yaw}=sim.car
    assert.ok(!carCollision(city,x,z,yaw),'Coche en '+key)
    sim.resumeFrom(partida)
    assert.ok(!sim.drive && distance(at(sim.player),v.access)<.056)
  }
}

export function checkPonientePescaderia(check,city,plan){
  const real=!!city.survey
  check(plan+' · Los dos barrios del puerto permiten visitas, cámara, GPS y guardado',()=>accesos(city))

  check(plan+' · El ancla deja sus dos pasos y el Varadero conserva el acceso al muelle',()=>{
    const a=marco(-1079.726,268,.02)
    assert.ok(city.collision(...a(0,1.581),.328))
    for(const s of [-1,1])paso(city,[a(s*.875,-.79),a(s*.875,2.638)])
    if(!real){
      const p=marco(-1399.113,367.199,2.94767)
      paso(city,[p(-8.891,-9.736),p(8.771,-9.736)])
      return
    }
    const p=marco(-1396.31,358.11,-1.143)
    for(const u of [-2.341,.014,2.351]){
      paso(city,[p(u,-12.016),p(u,-7.914)])
      const alturas=[-7.914,-8.178,-8.556,-8.876].map(v=>walkLevel(city,...p(u,v)))
      assert.ok(alturas.every((y,i)=>!i || y<alturas[i-1]-.061))
    }
    paso(city,[p(-9.078,-8.211),p(11.273,-8.211)])
    paso(city,[p(-16.778,11.316),p(7.178,11.316)])
    for(const q of [p(-3.402,15.77),p(-8.062,19.36),[-1353.24,276.497]]){
      assert.ok(city.collision(...q,.33))
      assert.ok(!city.net.surface(...q,.881))
    }
    paso(city,[[-1359.323,271.743],[-1353.908,273.815],[-1348.92,274.166]])
  })

  check(plan+' · El Socorro, Ruano y el Varadero conservan sus volúmenes y escaparates',()=>{
    const bloques=real?[[-1004.92,93.835],[-1260.385,103.825],[-1287.735,135.96],
      [-1291.33,135.45],[-1214.185,103.75],[-1049.19,72.16],[-1072.255,64.515],
      [-1034.115,246.975],[-1013.295,236.215],[-1402.45,553.64],[-1396.31,358.11]]:
      [[-1004.821,97.489],[-1269.033,82.361],[-1310.656,119.615],[-1251.296,120.92],
        [-1030.416,216.898],[-1013.758,214.583],[-1399.113,367.199]]
    const m=new Mesh(),tiendas=[]
    for(const [x,z] of bloques){
      const b=edificio(city,x,z)
      for(const rows of b.facades?.values()||[])for(const t of rows)if(t.modelo)tiendas.push(t.title)
      const medidas=[false,true].map(detalle=>{
        m.clear()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>0 && m.count<22000,b.name || [x,z].join())
        for(let i=0;i<m.n;i++)for(const j of [0,1,2,5,6])assert.ok(Number.isFinite(m.floats[i*7+j]))
        return m.count
      })
      assert.ok(medidas[0]<medidas[1])
    }
    const sala=edificio(city,...bloques.at(-1))
    assert.ok(sala.alero>5 && sala.height>sala.alero+3)
    if(real)assert.deepEqual(tiendas.sort(),['Bazar Al Mansor','Electrodomésticos El Ancla'])
  })

  if(real)check(plan+' · El Patio conecta ambas entradas y la escalera de ocho huellas',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry('La Chanca','Patio'),false))
    const p=marco(-1067,68,.325)
    recorrido(sim,[p(11.282,-32.344),p(11.471,31.316)])
    recorrido(sim,[p(11.312,-1.95),p(-11.913,-1.95)])
    const niveles=Array.from({length:8},(_,i)=>walkLevel(city,...p(-1.38+(i+.5)*.337,-1.95)))
    assert.ok(niveles.every((y,i)=>!i || y<niveles[i-1]-.08))
    assert.ok(city.collision(...p(-1.38,1.643),.327))
  })

  if(real)check(plan+' · Las dos sendas de la avenida del Mar se pueden recorrer alrededor del Ancla',()=>{
    const sim=new Simulation(city)
    assert.ok(sim.visit(districtEntry('La Chanca','Ancla'),false))
    const a=marco(-1079.726,268,.02)
    // Los dos ejes rodean el perímetro de la misma isleta. El ancho
    // nominal de cinco metros se solapa con la otra senda y la calle.
    const borde=[[-2.979,.78],[-1.751,-9.317],[-.389,-20.247],[.214,-20.078],
      [2.593,1.808],[2.186,3.967],[.993,4.841],[-1.064,5.012],[-2.07,4.202],
      [-2.801,3.207],[-2.979,.78]].map(q=>a(...q))
    recorrido(sim,borde)
    paso(city,[a(1.191,-10.761),a(1.935,-1.469),a(1.928,.818),a(1.168,3.941)])
  })

  if(real)check(plan+' · Se llega a la Casa del Mar por la escalera y la rampa junto al vial',()=>{
    const sim=new Simulation(city),p=marco(-1402.45,553.64,-.557)
    assert.ok(sim.visit(districtEntry('Pescadería','Marinos'),false))
    recorrido(sim,[p(-8.613,-3.734),p(-4.167,-3.734),p(-4.167,-11.528)])
    const alto=walkLevel(city,...p(-4.167,-3.734))
    assert.ok(alto-walkLevel(city,...p(-8.613,-3.734))>.56)
    assert.ok(alto-walkLevel(city,...p(-4.167,-11.528))>.56)
    assert.ok(city.collision(...p(-5.134,-1.582),.314))
    paso(city,[p(-21.262,-2.163),p(-6.919,-2.163)])
  })
}
