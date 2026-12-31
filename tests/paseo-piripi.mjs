import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { enUrrutia as p } from '../src/paseo-silva.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoPiripi',fin='Piripi'
const vistas=['LuqueOnce','Cope','CurvaSanPedro','Piripi','CeramicaPiripi','ChaflanPiripi','TorreSanPedro','LlegadaPiripi']

export function checkPiripi(check,city,plan){
  const titulo=plan+' · La esquina de Piripi en San Pedro · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:32,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'La Chica de Ayer apunta a las ventanas rojas y el portal queda en el chaflán',()=>{
    for(const [k,n,nombres] of [
      ['Cope','11',['COPE Almería','Padre Luque 11']],
      [fin,'1',['Piripi','Bar Piripi','La chica de ayer','Pub La Chica de Ayer']]
    ])for(const nombre of nombres){
      const t=addressEntry(city,nombre,[0,0])?.premise
      assert.equal(t?.arrival?.access,grupo.get(k).access,nombre)
      assert.ok(t.modelo && t.number===n)
    }
    const antes=savedPremise(city,{p:[-57.643,124.17],name:'La chica de ayer'})
    assert.equal(antes?.access,grupo.get(fin).access)
    const v=addressEntry(city,'San Pedro 1',p(32.622,46.139))?.premise
    assert.ok(v?.modelo && v.number==='1')
  })
  check(titulo+'El paseo reconoce los dos caminos de vuelta a la Unión',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,ruta)))
    advance(s,.242)
    for(const key of [fin,'LaMala','Cope','Bambalina','ChaflanPiripi','YoSinTi',fin,'DesdeSiloy']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(key).access)<.17,key)
    }
  })
}
