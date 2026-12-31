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

const barrio='Centro',ruta='PaseoMaracas',fin='LaGuacha'
const vistas=['FrenteAPiripi','Maracas','CristalMaracas','EsquinaMaracas','CasaEnLuque','PasamanosLuque','LaGuacha','PuertaGuacha','TerrazaGuacha']

export function checkMaracas(check,city,plan){
  const titulo=plan+' · De San Pedro a La Guacha · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:42,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'El antiguo Cuore lleva a Maracas y el 22 a la puerta roja',()=>{
    for(const [k,n,nombres] of [
      ['Maracas','2',['Cuore','Pub Cuore','Discoteca Maracas','Maracas Almería','Maracas']],
      [fin,'22',['La Guacha','Padre Luque 22','Café Pub La Guacha']]
    ])for(const nombre of nombres){
      const t=addressEntry(city,nombre,[0,0])?.premise
      assert.equal(t?.arrival?.access,grupo.get(k).access,nombre)
      assert.ok(t.modelo && t.number===n)
    }
    const antes=savedPremise(city,{p:[-69.621,120.84],name:'Cuore'})
    assert.equal(antes?.access,grupo.get('Maracas').access)
    const v=addressEntry(city,'San Pedro 2',p(25.28,51.583))?.premise
    assert.ok(v?.modelo && v.number==='2')
  })
  check(titulo+'Se puede tomar un café y levantarse hacia la calle desde ambos asientos',()=>{
    const s=new Simulation(city)
    const silla=grupo.get('TerrazaGuacha').seat
    const asientos=city.cafeSeats.filter(v=>distance(at(v),at(silla))<2)
    assert.equal(asientos.length,2)
    for(const seat of asientos){
      const stand=seat.cafe.stand
      assert.ok(s.travel(...stand,false) && s.nearbyBench?.seat===seat && s.interact())
      advance(s,4.7)
      assert.ok(s.walker.bench?.seat===seat && s.interact())
      advance(s,3.8)
      assert.ok(!s.walker.bench && distance(at(s.walker),stand)<.014)
    }
  })
  check(titulo+'El paseo reconoce los dos caminos de vuelta a la Unión',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,ruta)))
    advance(s,.242)
    for(const key of [fin,'Piripi','LaMala','Maracas','TerrazaGuacha','Bambalina',fin,'DesdeSiloy']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(key).access)<.17,key)
    }
  })
}
