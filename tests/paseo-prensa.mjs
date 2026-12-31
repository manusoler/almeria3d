import assert from 'node:assert/strict'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Oliveros',vistas=['QuioscoAguila','QuioscoFernandez']
const diarios=[
  ['Centro','QuioscoPlaza','Kiosco Plaza','Quiosco Plaza'],
  ['Centro','QuioscoToni','Kiosko de Toni','Quiosco de Toñi'],
  [barrio,vistas[0],'Prensa del Aguila','Quiosco del Águila'],
  [barrio,vistas[1],'Kiosco Fernandez','Quiosco Fernández']
]

export function checkPrensa(check,city,plan){
  const titulo=plan+' · Quioscos de prensa · '
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoPrensa',metros:city.survey?74:87,fin:vistas[1],vistas,cruces:[]})
  check(titulo+'El mostrador que aparece al buscar cada nombre coincide con la visita del barrio',()=>{
    const s=new Simulation(city),edificios=new Set()
    for(const [zona,clave,nombre,titulo] of diarios){
      const lugar=s.resolve(districtEntry(zona,clave))
      const [t]=city.frontage.filter(q=>q.title===titulo)
      assert.ok(t && lugar?.access,clave)
      const edificio=city.buildingAt(...t.wall,.151)
      assert.equal(edificio?.type,'kiosk',clave)
      edificios.add(edificio)
      const sitio=addressEntry(city,nombre,[0,0])
      assert.equal(sitio?.name,titulo,clave)
      assert.ok(s.visit(sitio,false) && distance(at(s.walker),lugar.access)<.13,clave)
      assert.ok(!city.net.surface(...lugar.access,.377,true),clave)
    }
    assert.equal(edificios.size,4)
  })
  check(titulo+'Los cuatro puestos se pueden dibujar a distancia y de cerca con la prensa y las bolsas',()=>{
    for(const [,,,nombre] of diarios){
      const t=city.frontage.find(q=>q.title===nombre)
      const b=city.buildingAt(...t.wall,.151)
      const lejos=new Mesh(),cerca=new Mesh()
      assert.ok(b.modelo(lejos,b,city,false))
      assert.ok(b.modelo(cerca,b,city,true))
      assert.ok(lejos.count>0 && cerca.count>lejos.count,nombre)
      for(const m of [lejos,cerca])assert.ok(m.data().indices.every(i=>i<m.n),nombre)
    }
  })
  check(titulo+'Se deja el coche fuera del Paseo y se llega por el GPS hasta los dos quioscos',()=>{
    for(const [zona,clave] of diarios.slice(0,2)){
      const s=new Simulation(city),sitio=districtEntry(zona,clave)
      const v=s.resolve(sitio)
      assert.ok(s.visit(sitio,true) && s.drive,clave)
      assert.ok(!carCollision(city,...at(s.car),s.car.yaw),clave)
      advance(s,.4)
      s.interact()
      advance(s,1.8)
      assert.ok(!s.drive && s.route?.guidedWalk,clave)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.walker),v.access)<.17,clave)
    }
  })
}
