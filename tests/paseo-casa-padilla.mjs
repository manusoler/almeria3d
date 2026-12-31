import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoCasaPadilla',fin='LaMala'
const vistas=['UnionEste','CincoUnion','SeisUnion','GiroGabriel','Zaira','CasaPadilla','PortadaGabriel','MolinoGabriel','DosBares',fin]

export function checkCasaPadilla(check,city,plan){
  const titulo=plan+' · Gabriel Callejón · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:51,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'De Siloy a Gabriel Callejón pasando por el Late y regreso al Silva',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'DesdeSiloy'),false))
    for(const v of ['Late','GiroGabriel','CasaPadilla','MolinoGabriel',fin,'PuertaEsclavas','Zaira','Silva']){
      s.target(districtEntry(barrio,v))
      assert.ok(s.route?.guidedWalk,'Hacia '+v)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(v).access)<.17,v)
    }
  })
  check(titulo+'La dirección moderna y la calle Zaira señalan la misma placa',()=>{
    const v=grupo.get('CasaPadilla')
    for(const k of ['Casa natal de José Padilla','Calle Zaira 6','Gabriel Callejón 2']){
      const t=addressEntry(city,k,[0,0])?.premise
      assert.equal(t?.arrival?.access,v.access,k)
      assert.ok(t.modelo && t.number==='2' && t.kind==='door')
      assert.equal(t.face,v.face)
    }
  })
  check(titulo+'El Molino deja libre el portal de la placa y comparte el 10 con La Mala',()=>{
    for(const [k,n] of [['MolinoGabriel','Molino'],['MolinoGabriel','Restaurante bar 180°'],
      ['LaMala','Croquetería La Mala'],['LaMala','La Mala Original']]){
      const t=addressEntry(city,n,[0,0])?.premise
      assert.equal(t?.arrival?.access,grupo.get(k).access,n)
      assert.ok(t.modelo && t.number==='10' && t.street==='Calle Gabriel Callejón')
    }
    const bar=grupo.get('MolinoGabriel')
    for(const [name,p] of [['Molino',[-54.825,76.35]],['Restaurante bar 180°',[-57.502,88.492]]])
      assert.equal(savedPremise(city,{p,name})?.access,bar.access,name)
    assert.equal(savedPremise(city,{p:[-59.397,94.644],name:'La Mala Original'})?.access,grupo.get(fin).access)
  })
}
