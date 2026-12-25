import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { activityEntry } from '../src/actividades.js'
import { courtPoint } from '../src/baloncesto.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { footAccess } from '../src/enlaces-pie.js'
import { along, distance, heading, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { ferial, ferialLocal } from '../src/sports-plan.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'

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

function llegada(city,destino,peaton){
  const ruta=footAccess(city,destino)||accessWalk(city,destino)
  assert.ok(ruta && distance(ruta.points.at(-1),destino.access)<.02)
  const {points}=ruta
  for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i])
  if(peaton){
    peaton.placeWalker(...points[0],heading(points[0],points[1]))
    peaton.resetCamera()
    follow(peaton,points.slice(1))
    follow(peaton,points.slice().reverse().slice(1))
  }
}

function mercadillo(city,local,sim){
  const pista=local?ferialLocal:ferial
  const punto=([u,v])=>offset([1738,1556],u,v,-.131)
  const filas=local?[
    [[-44,-30.41],[2.65,-30.41]],[[13.75,-19.8],[13.75,23]]
  ]:[
    [[-33.44,-110],[-33.44,-31]],[[13.12,-110],[13.12,16]],
    [[15.52,38],[15.52,115]],[[-33.91,38],[-33.91,115]],[[-57,29.24],[28,29.24]]
  ]
  for(const [a,b] of filas)paso(city,punto(a),punto(b))
  let puestos=0
  for(const b of city.blocks.scan(1659,1430,1802,1692)){
    if(!b.monument || b.height!==2.968)continue
    puestos++
    for(const [x,z] of b.points){
      assert.equal(!!city.net.surface(x,z,.174),false,'Puesto en la vía')
      assert.equal(!!city.objectAt(x,z,.23),false,'Puesto en un árbol')
      const [u,v]=offset([0,0],x-pista[0],z-pista[1],-pista[2])
      assert.ok(Math.abs(u)>17 || Math.abs(v)>19.5,'Puesto en la pista')
    }
  }
  assert.ok(puestos>=(local?33:118))
  const partido=activityEntry(sim,'partido')
  assert.ok(distance(partido.access,courtPoint(city.pickup,4.18,9))<.02)
  llegada(city,partido,sim)
}

function balneario(city,local){
  const p=(u,v)=>offset([773,1042],u,v,.494)
  const bloques=local?[[755.391,1035.461],[768.121,1046.913],[780.921,1064.214]]:
    [[760.305,1011.725],[756.17,1045.6],[802.025,1048.975]]
  const negocios=[]
  let pasos=0
  for(const [x,z] of bloques){
    const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.02)
    assert.ok(b?.modelo)
    for(const t of b.passages||[]){
      paso(city,t.a,t.b)
      pasos++
    }
    for(const rows of b.facades?.values()||[])for(const t of rows)if(t.modelo)negocios.push(t.title)
  }
  if(local){
    paso(city,p(4,18),p(10,.28))
    paso(city,p(10,.28),p(8,-13.079))
  }else{
    assert.equal(pasos,2)
    for(const nombre of ['Librería papelería Zebras','El Cable Ingles','VAM Bar'])assert.ok(negocios.includes(nombre))
    paso(city,p(4.773,-28),p(4.773,16))
    paso(city,p(-39,-3),p(7,-3))
  }
  assert.equal(city.tables.filter(t=>distance([t.x,t.z],p(0,0))<24).length,2)
}

function comercios(city,local){
  const parcelas=local?[
    [1509.328,1620.334],[1524.482,1630.493],[1537.889,1643.045],[1303.997,962.143],[1321.999,964.004]
  ]:[
    [1530.185,1681.475],[1300.325,956.29],[1295.12,956.21],[1313.7,947.865]
  ]
  const m=new Mesh()
  for(const [x,z] of parcelas){
    const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.02)
    assert.ok(b?.modelo)
    for(const detalle of [false,true]){
      m.clear()
      drawBuilding(m,b,city,detalle)
      assert.ok(m.count>0 && m.count/3<(detalle?7200:610))
      for(let i=0;i<m.n;i++){
        const k=i*7
        assert.ok(Number.isFinite(m.floats[k]+m.floats[k+1]+m.floats[k+2]))
      }
    }
  }
  if(local)return
  const frentes=[
    [1509.923,1669.64,'PKO'],[1519.024,1677.703,'Bur-Pollo'],[1528.084,1685.73,'La Palmera'],
    [1535.783,1692.552,'La Taberna de Domi'],[1325.14,961.285,'Ferretería BSNFERCOM'],
    [1324.395,950.265,'Pescadería Avenida'],[1311.675,980.978,'Carnecería Madrid'],
    [1329.95,994.39,'Papelería Estadio'],[1321.282,1005.938,'Bar Barro'],[1328.855,987.211,'72']
  ]
  for(const [x,z,title] of frentes){
    const tiendas=city.blocks.cell(x,z).flatMap(b=>[...b.facades?.values()||[]].flat())
    assert.ok(tiendas.some(t=>t.modelo && t.title===title && distance([x,z],t.wall)<.81),title)
  }
}

export function checkZapilloBarrio(city,local){
  const sim=new Simulation(city)
  mercadillo(city,local,sim)
  balneario(city,local)
  comercios(city,local)
  for(const [barrio,key] of [
    ['El Zapillo','Mercadillo'],['San Miguel','Balneario'],['San Miguel','Zebras'],
    ['El Zapillo','Palmera'],['Ciudad Jardín','Madrid']
  ]){
    const lugar=districtEntry(barrio,key),destino=sim.resolve(lugar)
    assert.equal(destino.key,key)
    assert.ok(sim.visit(lugar,false) && distance(at(sim.player),destino.access)<.02)
    assert.ok(!city.net.surface(...destino.access,.313,true))
    llegada(city,destino)
    assert.ok(sim.visit(lugar,true))
    assert.ok(!carCollision(city,sim.car.x,sim.car.z,sim.car.yaw))
  }
}
