import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { enUrrutia as p } from '../src/paseo-silva.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoSocrates',fin='LlegadaTrajano'
const vistas=['BocaSocrates','EsquinaSocrates','DiezSocrates','LateralOfalia','SillarSocrates','GatoSocrates','RejaDoce','VentanaBaja','CatorceSocrates','FondoSocrates','LlegadaTrajano']

export function checkSocrates(check,city,plan){
  const titulo=plan+' · Sócrates · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:50,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'El alféizar del doce queda en la acera junto a la fachada',()=>{
    const v=grupo.get('GatoSocrates')
    const b=city.buildingAt(-18.726,187.49,.018)
    assert.ok(b?.frentesCentro?.[0])
    assert.ok(!city.collision(...v.access,.412))
    assert.ok(city.collision(...p(86.85,103.895),.162))
    assert.ok(distance(v.access,v.face)<1.213)
  })
  check(titulo+'Las dos bocas de Sócrates comunican con los pubs',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,ruta)))
    advance(s,.242)
    for(const key of ['GatoSocrates','Carmela','Jarapa','Postigo','PubCuatro','CafeGuzman',fin,'Jaatelo']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j],true)
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(key).access)<.17,key)
    }
  })
}
