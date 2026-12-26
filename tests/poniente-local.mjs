import assert from 'node:assert/strict'
import { along, distance, offset } from '../src/math.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { walkLevel } from '../src/suelo.js'
import { landscape } from '../src/ground.js'
import { EXTENT } from '../src/geo.js'
import { pathLevel } from '../src/cycleways.js'
import { districtEntry } from '../src/rincones.js'
import { Simulation } from '../src/simulation.js'
import { carCollision } from '../src/driving.js'
import { restorable, snapshot } from '../src/partida.js'

function paseo(city,a,b){
  const n=Math.ceil(distance(a,b)/.088)
  let y=walkLevel(city,...a)
  for(let i=0;i<=n;i++){
    const q=along(a,b,i/n),v=walkLevel(city,...q)
    assert.equal(city.collision(...q,.356),null,q.join())
    assert.ok(Math.abs(v-y)<.218,q+' · '+v+' / '+y)
    y=v
  }
}

export function checkPonienteLocal(check,city,world,plan){
  check(plan+' · Horizonte · la sierra queda fuera del terreno transitable en los tres extremos',()=>{
    const fondo=landscape(city.land),[oeste,norte,este]=EXTENT
    let paso=fondo.next()
    while(!paso.done)paso=fondo.next()
    const [sierra]=paso.value
    let margen=Infinity
    for(let i=0;i<sierra.count;i+=3){
      let x0=Infinity,x1=-Infinity,z1=-Infinity
      for(let j=0;j<3;j++){
        const k=sierra.indices[i+j]*7,x=sierra.floats[k],z=sierra.floats[k+2]
        x0=Math.min(x,x0)
        x1=Math.max(x,x1)
        z1=Math.max(z,z1)
      }
      margen=Math.min(margen,Math.max(oeste-x1,norte-z1,x0-este))
    }
    assert.ok(Number.isFinite(margen) && margen>8,margen+' m de margen')
  })
  check(plan+' · Horizonte · el peatón pisa la acera de Poniente o la roca que aflora sobre ella',()=>{
    const [acera,roca]=city.survey?[[-2075.658,777.695],[-3201.288,1358.23]]:
      [[-3270.41,1305.34],[-2528.121,1158.969]]
    for(const q of [acera,roca]){
      const nivel=pathLevel(city.net,...q)
      assert.ok(nivel!=null)
      const piedra=city.land.triangleHeight(...q)-.103
      const losa=city.land.base(...q)+nivel
      assert.ok(q===acera?losa>piedra+.15:piedra>losa+.01)
      assert.equal(walkLevel(city,...q),Math.max(piedra,losa))
    }
  })
  if(city.map.source!=='local')return
  check(plan+' · Poniente local · los peldaños de San Roque llegan al atrio sin cerrar la calle',()=>{
    const vistas=city.vistasBarrio.get('Pescadería')
    assert.ok(vistas.get('SanRoque') && vistas.get('Escalinata'))
    const b=city.blocks.cell(-1214.86,232.67).find(b=>b.modelo && Math.hypot(b.cx+1214.86,b.cz-232.67)<.1)
    const {x,z,yaw}=frente(contorno(b),2),p=(u,v)=>offset([x,z],u,v,yaw)
    for(const x of [-2.114,0,2.114])paseo(city,p(x,12.316),p(x,.74))
    assert.ok(walkLevel(city,...p(0,.74))>walkLevel(city,...p(0,12.316))+.364)
    paseo(city,p(-11.893,11.816),p(5.923,11.816))
  })
  check(plan+' · Poniente local · el GPS sigue la subida de Castell del Rey en los dos sentidos',()=>{
    const sim=new Simulation(city)
    const muro=sim.resolve(districtEntry('Barranco Caballar','Almenas'))
    const jardin=sim.resolve(districtEntry('Barranco Caballar','Castell'))
    const subir=sim.routeTo(jardin,jardin.carAccess)
    const bajar=sim.routeTo(muro,jardin.access)
    for(const [ruta,inicio,fin] of [[subir,jardin.carAccess,jardin.access],[bajar,jardin.access,muro.access]]){
      assert.ok(distance(ruta.points[0],inicio)<.02)
      assert.ok(distance(ruta.points.at(-1),fin)<.02)
      assert.ok(ruta.total>185 && ruta.total<250,ruta.total)
      for(let i=1;i<ruta.points.length;i++)paseo(city,ruta.points[i-1],ruta.points[i])
    }
    for(const p of bajar.points)assert.ok(!city.net.surface(...p,.313,true))
    const casas=city.buildings.filter(b=>b.cx< -3070 && b.cz>1070 && b.cz<1280 && b.type==='house')
    assert.ok(casas.length>=10 && casas.every(b=>b.modelo))
    const p=(u,v)=>offset([-3400,1380],u,v,Math.atan2(-1,2))
    assert.ok(city.collision(...p(160,-18.54),.31))
    for(const v of [-4,0,4])paseo(city,p(112,v),p(207,v))
  })
  check(plan+' · Poniente local · las nuevas vistas admiten llegada en coche y partida a pie',()=>{
    const sim=new Simulation(city)
    for(const clave of ['Castell','Almenas','Escalinata']){
      const entrada=districtEntry(clave==='Escalinata'?'Pescadería':'Barranco Caballar',clave)
      assert.ok(sim.visit(entrada,false))
      const partida=restorable(snapshot(sim),city.map)
      assert.ok(partida)
      const lugar=sim.resolve(entrada)
      assert.ok(!city.net.surface(...lugar.access,.313,true))
      assert.ok(sim.visit(entrada,true))
      assert.ok(!carCollision(city,sim.car.x,sim.car.z,sim.car.yaw))
      sim.resumeFrom(partida)
      assert.ok(!sim.drive && distance([sim.walker.x,sim.walker.z],lugar.access)<.05)
    }
  })
}
