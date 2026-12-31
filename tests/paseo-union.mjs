import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoUnion',fin='AtajoUnion'
const vistas=['DesdeSiloy','VerdeUnion','MiradorUnion','OcreUnion','RojaUnion','PlacaUnion',fin]

export function checkUnion(check,city,plan){
  const titulo=plan+' · Casas de la Unión · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva el trayecto de las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:40,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'De la calle Siloy a las terrazas y vuelta por la cuesta',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'DesdeSiloy'),false))
    for(const v of ['Joseba','Late','AzulejosSilva','RojaUnion','MiradorUnion','DesdeSiloy']){
      s.target(districtEntry(barrio,v))
      assert.ok(s.route?.guidedWalk,'Hacia '+v)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(v).access)<.17,v)
    }
  })
  check(titulo+'Los balcones corresponden a las cuatro casas contiguas del 17 al 11',()=>{
    for(const [x,z,i] of [[-112.595,67.94,4],[-104.975,69.755,7],[-96.875,69.915,11],[-89.58,71.8,14]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.013)
      assert.equal(typeof b?.frentesCentro?.[i],'function')
    }
  })
}
