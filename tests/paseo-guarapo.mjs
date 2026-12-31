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

const barrio='Centro',ruta='PaseoGuarapo',fin='TerrazaEgea'
const vistas=['EntradaEgea','Consentida','Guarapo','VentanasGuarapo','CasaEgea','EscaleraEgea','TerrazaEgea','BalconConsentida','FarolesEgea','MesaConsentida']

export function checkGuarapo(check,city,plan){
  const titulo=plan+' · La plaza de Guarapo · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:63,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'La Consentida y Guarapo tienen dirección en la plaza y conservan sus antiguas fichas',()=>{
    for(const [k,q,nombres] of [
      ['Consentida',[-101.179,144.083],['La Consentida','Brasería La Consentida','La Consentida Martínez Almagro']],
      ['Guarapo',[-91.505,131.845],['Guarapo','Pub Guarapo','Guarapo Almería']]
    ]){
      for(const nombre of nombres){
        const t=addressEntry(city,nombre,p(1.13,78.117))?.premise
        assert.equal(t?.arrival?.access,grupo.get(k).access,nombre)
        assert.ok(t.modelo && t.street==='Plaza Antonio González Egea')
      }
      const antes=savedPremise(city,{p:q,name:nombres[0]})
      assert.equal(antes?.access,grupo.get(k).access)
    }
  })
  check(titulo+'Los cinco escalones descienden hasta la terraza y el pasamanos cierra el desnivel',()=>{
    const altura=z=>walkLevel(city,...p(8.418,z))
    let anterior=altura(76.192)
    for(let i=0;i<5;i++){
      const z=76.357+.417*(i+.5),nivel=altura(z)
      assert.ok(nivel<anterior-.049 && nivel>anterior-.21,[z,nivel,anterior])
      assert.ok(!city.collision(...p(8.418,z),.401))
      anterior=nivel
    }
    assert.ok(city.collision(...p(5.041,76.283),.34))
    assert.ok(Math.abs(altura(78.677)-anterior)<.22)
  })
  check(titulo+'Sentarse a ambos lados de la mesa y volver al pie de la escalera',()=>{
    const s=new Simulation(city)
    const silla=grupo.get('MesaConsentida').seat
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
    for(const key of ['Guarapo','Consentida','MesaConsentida','Guarapo',fin,'PuertaEsclavas','LaGuacha','CalleTrece','Piripi',fin]){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(key).access)<.17,key)
    }
  })
}
