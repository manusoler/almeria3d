import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { enUrrutia as p } from '../src/paseo-silva.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoGuzman',fin='VueltaPostigo'
const vistas=['HaciaCafetin','PlacaGuzman','BalconCafetin','Cafetin','FirmaCafetin','Bordiu','VueltaGuzman','Postigo','TabernaGuzman','CafeGuzman','VueltaPostigo']

export function checkGuzman(check,city,plan){
  const titulo=plan+' · De San Pedro a Sócrates por Guzmán · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:52,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'Las direcciones del Cafetín y El Postigo llevan a puertas distintas',()=>{
    for(const [k,n,nombres] of [
      ['Cafetin','',['El Cafetín','Cafetín','Pub Cafetín','Cafetín Guzmán 3','Cafetín Guzmán 5']],
      ['Postigo','1',['El Postigo','Taberna El Postigo','Guzmán 1']]
    ]){
      for(const nombre of nombres){
        const t=addressEntry(city,nombre,p(62.083,82.068))?.premise
        assert.equal(t?.arrival?.access,grupo.get(k).access,nombre)
        assert.ok(t.modelo && t.number===n && t.street==='Calle Guzmán')
      }
    }
  })
  check(titulo+'Sentarse a ambos lados de la mesa y volver a la esquina del Cafetín',()=>{
    const s=new Simulation(city)
    const silla=grupo.get('CafeGuzman').seat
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
  check(titulo+'A pie desde la taberna a Trajano y la plaza de Guarapo',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,ruta)))
    advance(s,.242)
    for(const key of ['Cafetin','Postigo',fin,'CafeGuzman','PubCuatro','Guarapo','EntradaTrajano',fin]){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j],true)
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(key).access)<.17,key)
    }
  })
}
