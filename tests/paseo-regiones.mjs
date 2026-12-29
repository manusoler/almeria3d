import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Regiones Devastadas',baja='Calle Baja de la Iglesia',javier='Calle San Francisco Javier'
export function checkRegiones(check,city,plan){
  const titulo=plan+' · Del mercado de Regiones al Parque Infantil de Tráfico · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio),fin='ParqueTrafico'
  const vistas=['PatioRegiones','BancoBurlo','BajaIglesia','AtrioBurlo','TorreBurlo','BodaBurlo','BoticaRegiones',fin]
  const cruces=[baja,'Calle Alta de la Iglesia','Calle Santiago','Calle Dama','Calle de la Merced']
  if(real)cruces.unshift('San Francisco Javier','Calle Nuestra Señora del Mar')
  else{
    cruces.splice(4,0,'Calle San Isidro')
    cruces.push('')
  }
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoRegiones',metros:real?345:424,cruces,fin,vistas})

  check(titulo+'El desvío de la plaza permite entrar al atrio y volver al banco',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'BajaIglesia'),false))
    for(const key of ['AtrioBurlo','BancoBurlo']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),zona.get(key).access)<.17,key)
    }
  })

  check(titulo+'El 110 de Santiago conserva la ficha de farmacia y la llegada anterior',()=>{
    const visita=zona.get('BoticaRegiones'),desde=zona.get('PatioRegiones').access
    for(const nombre of ['Farmacia Regiones','Farmacia Martínez Lao','Santiago 110']){
      const lugar=addressEntry(city,nombre,desde),t=lugar?.premise
      assert.equal(t?.street,'Calle Santiago',nombre)
      assert.equal(t.number,'110')
      assert.equal(t.kind,'pharmacy')
      assert.equal(city.frontage[t.id],t)
      assert.deepEqual(lugar.access,visita.access)
      assert.ok(lugar.streetWalk && lugar.continueOnFoot)
      if(real){
        const viejo=savedPremise(city,{name:'Farmacia Martínez Lao',p:[1233.546,-489.44]})
        assert.equal(viejo?.premise,t)
      }
    }
  })

  check(titulo+'Los portales se pueden buscar y se dibujan en ambos niveles de detalle',()=>{
    const s=new Simulation(city),desde=zona.get('BancoBurlo').access,mesh=new Mesh()
    const calles=real?[[javier,[10,12,14,16,18,20]],[baja,[42,44,46,48,50,52,54,56]],
      ['Calle Santiago',[112,114,116]]]:[[baja,[44,46]]]
    const edificios=new Set()
    for(const [calle,numeros] of calles)for(const n of numeros){
      const nombre='Portal '+calle+' '+n,lugar=addressEntry(city,nombre,desde),t=lugar?.premise
      assert.equal(t?.street,calle,nombre)
      assert.equal(t.number,String(n),nombre)
      assert.ok(s.visit(lugar,false) && distance(at(s.player),lugar.access)<.057,nombre)
      assert.ok(s.visit(lugar,true) && !carCollision(city,...at(s.car),s.car.yaw),nombre)
      const pie=offset(t.wall,0,.549,Math.atan2(t.dz,t.dx))
      for(const q of [pie,lugar.access])assert.ok(!city.collision(...q,.328) && !city.net.surface(...q,.334,true),nombre)
      edificios.add(city.buildingAt(...t.wall,.085))
    }
    for(const nombre of real?['Indalin','Farmacia Regiones']:['Farmacia Regiones']){
      const t=addressEntry(city,nombre,desde).premise
      edificios.add(city.buildingAt(...t.wall,.085))
    }
    for(const b of edificios){
      assert.ok(b?.modelo)
      let anterior=0
      for(const detalle of [false,true]){
        mesh.clear()
        drawBuilding(mesh,b,city,detalle)
        assert.ok(mesh.n>anterior)
        anterior=mesh.n
      }
    }
  })
}
