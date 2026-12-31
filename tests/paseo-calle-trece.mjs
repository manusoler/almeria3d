import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { enUrrutia as p } from '../src/paseo-silva.js'
import { walkLevel } from '../src/suelo.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoCalleTrece',fin='PortalEgea'
const vistas=['BancosSanPedro','PortonTrece','VueltaSanPedro','EntradaTrece','VinilosTrece','AleroEgea','CruceGuzman','CalleTrece','PortalEgea']

export function checkCalleTrece(check,city,plan){
  const titulo=plan+' · Las dos caras de Calle 13 · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:46,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'El rótulo, el portal del 6 y la partida antigua llegan frente a la puerta',()=>{
    for(const n of ['Calle 13','Calle Trece','Campanilla','Pub Campanilla','San Pedro 6','Pub Calle 13']){
      const t=addressEntry(city,n,p(29.427,78.053))?.premise
      assert.equal(t?.arrival?.access,grupo.get('CalleTrece').access,n)
      assert.ok(t.modelo && t.number==='6')
    }
    const antes=savedPremise(city,{p:[-72.901,149.787],name:'Campanilla'})
    assert.equal(antes?.access,grupo.get('CalleTrece').access)
  })
  check(titulo+'El despiece claro continúa al doblar la esquina sin escalón en la junta',()=>{
    for(const uv of [[29.542,87.675],[29.303,83.37],[22.347,88.239],[16.273,88.725]]){
      const xy=p(...uv),suelo=walkLevel(city,...xy)
      assert.ok(Math.abs(suelo-city.land.base(...xy)-.014)<.001)
      assert.ok(!city.collision(...xy,.34))
    }
  })
  check(titulo+'El paseo reconoce los dos caminos de vuelta a la Unión',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,ruta)))
    advance(s,.242)
    for(const key of [fin,'PuertaEsclavas','LaGuacha','CalleTrece','Piripi',fin,'TerrazaGuacha','LaMala']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(key).access)<.17,key)
    }
  })
}
