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

const barrio='Centro',ruta='PaseoOfalia',fin='RegresoOfalia'
const vistas=['HaciaOfalia','BajoOfalia','RejaOfalia','PortalDoce','PasoBurro','BurroTriste','PuertaOfalia','Brutus','BalconBrutus','RegresoOfalia']

export function checkOfalia(check,city,plan){
  const titulo=plan+' · Del helado al karaoke · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:40,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'Dos locales a ambos lados de la entrada del diez',()=>{
    for(const [k,nombres] of [
      ['Brutus',['Brutus','Karaoke Brutus','The Garrison Club','Brutus Club Karaoke']],
      ['BurroTriste',['Burro Triste','El Burro Triste','Restaurante El Burro Triste']]
    ]){
      for(const nombre of nombres){
        const t=addressEntry(city,nombre,p(108.447,92.433))?.premise
        assert.equal(t?.arrival?.access,grupo.get(k).access,nombre)
        assert.ok(t.modelo && t.number==='10' && t.street==='Calle Conde Ofalia')
      }
    }
    const a=grupo.get('Brutus'),b=grupo.get('BurroTriste')
    assert.ok(distance(a.face,b.face)>6 && distance(a.access,b.access)>5)
  })
  check(titulo+'Del karaoke a San Pedro por el callejón sin cruzar Conde Ofalia',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,ruta)))
    advance(s,.242)
    for(const key of ['Brutus',fin,'BurroTriste','Jaatelo','GatoSocrates','Postigo','PubCuatro','CalleTrece','Brutus']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j],true)
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(key).access)<.17,key)
    }
  })
}
