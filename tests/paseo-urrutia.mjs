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

const barrio='Centro',ruta='PaseoUrrutia',fin='TardeUrrutia'
const vistas=['DesdeSilva','Amarillas','Joseba','AzulUrrutia','Late','TaburetesLate','CafeJoseba','CafeLate',fin]

export function checkUrrutia(check,city,plan){
  const titulo=plan+' · Veladores de Urrutia · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:47,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'De las dos mesas a la Unión y de vuelta al quiosco sin atravesar el vallado',()=>{
    for(const k of ['CafeLate','CafeJoseba']){
      const s=new Simulation(city)
      const item=activityEntry(s,k),silla=grupo.get(k).seat
      assert.ok(item && beginActivity(s,item) && s.walker.bench?.seat===silla,k)
      advance(s,4)
      assert.ok(s.interact())
      advance(s,2.911)
      assert.ok(!s.walker.bench && distance(at(s.walker),silla.cafe.stand)<.015,k)
      for(const v of ['TardeUrrutia','Late','Joseba','AzulejosSilva','PuertaEsclavas']){
        s.target(districtEntry(barrio,v))
        assert.ok(s.route?.guidedWalk,k+' a '+v)
        const {points}=s.route
        for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
        follow(s,points.slice(1))
        assert.ok(distance(at(s.player),grupo.get(v).access)<.17,v)
      }
    }
    for(const [x,z] of [[3.02,-6.647],[3.913,-10.26],[1.754,-12.226]])
      assert.ok(city.collision(...p(x,z),.31))
  })
  check(titulo+'Nombres y rótulos del 7 y el 9 en la calle la Unión',()=>{
    const antes=[-77.955,68.52]
    assert.equal(savedPremise(city,{p:antes,name:'Taverna restaurante Joseba Anorga'})?.access,grupo.get('Joseba').access)
    for(const [k,n,nro] of [['Joseba','Joseba Añorga','9'],['Late','El Candil','7'],['Late','Late Coffee & Drinks','7']]){
      const t=addressEntry(city,n,antes)?.premise
      assert.equal(t?.arrival?.access,grupo.get(k).access,n)
      assert.equal(t?.number,nro)
      assert.ok(t.modelo && t.street==='Calle la Unión')
    }
  })
}
