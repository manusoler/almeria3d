import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

export function checkClasica(check,city,plan){
  const titulo=plan+' · La Clásica · ',real=city.survey
  const zona=city.vistasBarrio.get('Centro'),barrio='Centro',ruta='PaseoClasica',fin='LaClasica'
  const vistas=['HaciaClasica',...(real?['TerrazasBurros']:[]),fin]
  paseoCapital(check,city,titulo,{barrio,ruta,metros:real?112:28,cruces:[],fin,vistas})
  check(titulo+'El número 4 y el rótulo del pub llevan al mismo hueco entre los toldos',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,ruta)) && s.hour>21)
    const v=zona.get(fin),sala=city.frontage.find(t=>t.title==='La Clásica')
    assert.equal(sala.number,'4')
    assert.equal(sala.street,'Calle Poeta Villaespesa')
    for(const nombre of ['La Clasica','Pub La Clásica','Poeta Villaespesa 4']){
      const lugar=addressEntry(city,nombre,at(s.player))
      assert.ok(lugar && distance(s.resolve(lugar).access,v.access)<.01,nombre)
    }
    const {points}=s.route
    for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i],true)
    follow(s,points.slice(1))
    assert.ok(!s.goal && distance(at(s.walker),v.access)<.17)
  })
}
