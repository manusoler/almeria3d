import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { stopChoices } from '../src/choices.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { enSeneca as p } from '../src/paseo-seneca.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoPatrona',fin='PortadaMar'
const vistas=['SenecaAbajo','PortonSeis','TorreCinco','RejasTres','EsquinaCatorce','FicusMar','CostadoMar',fin]

export function checkPatrona(check,city,plan){
  const titulo=plan+' · De Séneca a la Virgen del Mar · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva el santuario sin anunciar el paseo',()=>{
      const s=new Simulation(city)
      assert.ok(s.resolve(districtEntry(barrio,'VirgenMar'))?.access && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:118,cruces:['Calle Séneca'],fin,vistas})
  check(titulo+'Unos pasos más abajo del pub se propone el santuario sin mover el coche ni el reloj',()=>{
    const s=new Simulation(city),templo=city.vistasBarrio.get(barrio).get('VirgenMar')
    assert.ok(s.visit(districtEntry(barrio,'PuertaRock'),false))
    const auto=at(s.car),acera=[p(28.153,1.9),p(30.6,1.9)]
    paso(city,at(s.player),acera[0],true)
    paso(city,...acera,true)
    follow(s,acera)
    assert.ok(!s.doorway && s.nearbyWalk?.goal.corner===fin)
    assert.deepEqual(stopChoices(s),[])
    const hora=s.hour,pie=at(s.player)
    assert.ok(s.interact() && s.goal?.corner===fin && s.route?.guidedWalk)
    assert.equal(s.hour,hora)
    assert.deepEqual(at(s.player),pie)
    const {points}=s.route
    for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
    follow(s,points.slice(1))
    assert.ok(!s.goal && distance(at(s.player),templo.access)<.17)
    assert.deepEqual(at(s.car),auto)
  })
  check(titulo+'El GPS a pie une los pubs, la fuente, el quiosco y el claustro sin volver al eje de la calle',()=>{
    for(const [desde,hasta] of [['Porron',fin],[fin,'Kutre'],['Marimorena','Guitarras'],['Claustro','PuertaRock'],
      ['TorreCinco','JardinesMar']]){
      const s=new Simulation(city)
      assert.ok(s.visit(districtEntry(barrio,desde),false),desde)
      s.target(districtEntry(barrio,hasta))
      assert.ok(s.route?.guidedWalk,desde+' → '+hasta)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),points.at(-1))<.17,hasta)
    }
  })
  check(titulo+'El 5 y el 6 de Séneca tienen portal, número, farol y fachada en las dos mallas',()=>{
    const cerca=[-120,252]
    for(const [x,z,i,numero] of [[-115.84,262.535,4,'5'],[-120.23,242.915,11,'6']]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.013)
      assert.equal(typeof b?.frentesCentro?.[i],'function',numero)
      const portal=addressEntry(city,'Calle Séneca '+numero,cerca)
      assert.equal(portal?.premise?.number,numero)
      assert.equal(portal.premise.street,'Calle Séneca')
      assert.ok(b.facades.get(i).includes(portal.premise) && portal.premise.farol,numero)
      assert.ok(!city.collision(...portal.access,.34) && !city.net.surface(...portal.access,.334,true),numero)
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        let lamas=0
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),numero)
          if(m.bytes[j*STRIDE+15]===M.shutter)lamas++
        }
        assert.ok(lamas>30 && m.count/3<14000,numero+' '+lamas+' '+m.count/3)
      }
    }
  })
}
