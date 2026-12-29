import assert from 'node:assert/strict'
import { bikeStations } from '../src/bicicleta.js'
import { drawBuilding } from '../src/buildings.js'
import { Mesh } from '../src/mesh.js'
import { distance } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='La Goleta',fin='Ballena'
const vistas=['AceboGoleta','CalleAcebo','ArbolSeda','GalanNoche','ArbolAmor',fin,'Cupula']

export function checkGoletaParque(check,city,plan){
  const titulo=plan+' · Del estadio a la ballena · '
  const cruces=['Calle Acebo','Calle Árbol de la Seda','Calle Galán de Noche','Calle Árbol del Amor']
  if(!city.survey)cruces.push('Camino de la Goleta')
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoGoleta',metros:city.survey?621:654,cruces,fin,vistas})

  if(city.survey)check(titulo+'La mediana de Acebo conserva las dos filas de bicicletas y patinetes',()=>{
    for(const [x,z,n] of [[2571.62,191.69,5],[2611.41,208.64,2]]){
      const centro=[x,z],fila=city.bikeStands.find(v=>distance(v.points[0],centro)<4)
      assert.ok(fila && fila.points.length===8 && fila.docks.length===2)
      const lugar=bikeStations(city).find(t=>distance(t.face,centro)<4)
      assert.equal(lugar?.count,n)
      for(const p of fila.points)assert.ok(Math.abs(city.stepAt(...p)-city.land.base(...p)-.013)<.002)
    }
  })

  check(titulo+'El mismo GPS sale del túnel, entra en los juegos y regresa al estadio',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'BocaPreferencia'),false))
    for(const k of ['FondoGoleta',fin,'Cupula','Columpio','ArcoNorte']){
      const destino=districtEntry(barrio,k),v=s.resolve(destino)
      s.target(destino)
      assert.ok(s.route?.guidedWalk,k)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),v.access)<.17 && !s.goal,k)
      if(k!=='Columpio')continue
      s.interact()
      advance(s,1.92)
      assert.equal(s.walker.bench?.seat?.swingPark,barrio)
      s.interact()
      advance(s,3.8)
      assert.ok(!s.walker.bench)
    }
  })

  check(titulo+'Los balcones se simplifican a distancia y los bajos conservan su comercio',()=>{
    const bloques=city.survey?[[2572.88,270.43],[2676.7,300.34],[2744.69,316.11],[2650.98,415.01],
      [2718.88,430.88],[2765.2,478.3]]:[[2577.629,214.461],[2669.936,274.243],[2726.511,315.909],
      [2661.314,397.296],[2722.91,400.16],[2750.014,435.886]]
    const m=new Mesh()
    for(const [x,z] of bloques){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.15)
      assert.ok(b?.modelo,[x,z].join())
      m.clear()
      drawBuilding(m,b,city,false)
      const lejos=m.n
      m.clear()
      drawBuilding(m,b,city,true)
      assert.ok(lejos>0 && m.n>lejos,[x,z].join())
    }
    if(!city.survey)return
    for(const [id,nombre] of [[613,'Bay Bay Jaya'],[37,'Mombasa'],[614,'Hadar']]){
      const t=city.frontage[id],b=city.buildingAt(...t.wall,.085)
      assert.equal(t.title,nombre)
      assert.ok(b?.plinth && [...b.facades.values()].some(fila=>fila.includes(t)))
    }
  })
}
