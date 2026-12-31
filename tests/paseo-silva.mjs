import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { enSilva as k } from '../src/quiosco-urrutia.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',fin='Silva',ruta='PaseoSilva'
const vistas=['RicardosSilva','AzulejosSilva','AlaSilva',fin,'Urrutia']

export function checkSilva(check,city,plan){
  const titulo=plan+' · Quiosco de Urrutia · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva el quiosco de Marqués de Heredia',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoBurros') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:19,cruces:['Calle Ricardos'],fin,vistas})
  check(titulo+'Los dos rodeos del Silva dan paso a las Esclavas',()=>{
    for(const z of [-1.532,-.343,.677,1.566])assert.ok(city.collision(...k(0,z),.24))
    for(const u of [-1.741,1.839])paso(city,k(u,-2.371),k(u,2.187),true)
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'RicardosSilva'),false))
    for(const v of ['AzulejosSilva','Silva','AlaSilva','Urrutia','PuertaEsclavas','Silva']){
      s.target(districtEntry(barrio,v))
      assert.ok(s.route?.guidedWalk,v)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),city.vistasBarrio.get(barrio).get(v).access)<.17,v)
    }
    for(const [k,n] of [['Silva','Kiosco Silva'],['Silva','Quiosco Silva'],['Urrutia','Plaza Urrutia']])
      assert.equal(addressEntry(city,n,[0,0])?.key,k,n)
  })
}
