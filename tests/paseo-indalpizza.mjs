import assert from 'node:assert/strict'
import { pathLevel } from '../src/cycleways.js'
import { distance } from '../src/math.js'
import { addressEntry, directory, savedPremise } from '../src/map-fronts.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { pizzeria } from '../src/indalpizza.js'
import { paseoCapital } from './paseos-capital.mjs'

const molinos='Los Molinos',canada='La Cañada'

export function checkIndalpizza(check,city,plan){
  const titulo=plan+' · Indalpizza · ',real=city.survey
  paseoCapital(check,city,titulo+'Los Molinos · ',{barrio:molinos,ruta:'PaseoIndalpizza',metros:real?80:48,
    fin:'PortalNijar',vistas:['NijarMolinos','Indalpizza','EsquinaIndal','PortalNijar'],cruces:[]})
  paseoCapital(check,city,titulo+'La Cañada · ',{barrio:canada,ruta:'PaseoIndalpizzaCanada',metros:real?33:11,
    fin:'IndalpizzaCanada',vistas:['NijarCanada','IndalpizzaCanada'],cruces:[]})
  if(real)check(titulo+'Las baldosas continúan desde El Heraldo hasta el escaparate de la pizzería',()=>{
    for(const p of [[4398.191,-39.836],[4412.283,-46.315],[4420.007,-48.108],[4428.811,-51.378],[4426.995,-54.443]]){
      assert.ok(pathLevel(city.net,...p)>.09,p.join(', '))
    }
  })
  check(titulo+'El barrio y los dos números publicados en La Cañada resuelven sin duplicar la tienda',()=>{
    const tiendas=city.frontage.filter(t=>t.title==='Indalpizza')
    assert.equal(tiendas.length,2)
    const s=new Simulation(city)
    for(const [barrio,key,n,otros] of [
      [molinos,'Indalpizza','278',['Indal Pizza Los Molinos','Carretera de Nijar 278']],
      [canada,'IndalpizzaCanada','13',['Indal Pizza La Cañada','Indalpizza Cañada','Carretera de Níjar 13','Indalpizza La Canada 17']]
    ]){
      const t=tiendas.find(t=>t.number===n),rival=tiendas.find(otra=>otra!==t)
      const v=s.resolve(districtEntry(barrio,key))
      assert.ok(t && t.modelo===pizzeria && v.access)
      assert.ok(directory(city)[t.id].description.includes(barrio))
      for(const q of ['Indalpizza '+barrio,...otros]){
        const puerta=addressEntry(city,q,rival.wall)
        assert.equal(puerta?.premise?.id,t.id,q)
        assert.ok(s.visit(puerta,false) && distance(at(s.walker),v.access)<.13,q)
      }
      if(real && barrio===molinos){
        const destino=savedPremise(city,{name:'Indalpizza',p:t.anterior.p})
        assert.equal(destino?.premise.id,t.id)
        assert.ok(distance(v.access,destino.access)<.01)
      }
    }
  })
}
