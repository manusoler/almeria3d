import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { treintaOfalia } from '../src/conde-ofalia.js'
import { distance } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoCazard',fin='CartelesCervantes'
const vistas=['CirculoMercantil',fin,'Ofalia30','FuenteBurros']
export function checkCazard(check,city,plan){
  const titulo=plan+' · Del Círculo a Pablo Cazard · '
  const t=city.vistasBarrio.get(barrio)
  const s=new Simulation(city)
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las dos visitas de Villaespesa',()=>{
      assert.ok(activityEntry(s,'PaseoFama') && activityEntry(s,'PaseoBurros'))
      assert.ok(!t.has('FuenteBurros') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:130,cruces:[],fin,vistas})
  check(titulo+'La fuente tiene pretil y se puede caminar por todo el perímetro',()=>{
    const [x,z]=t.get('FuenteBurros').face
    assert.ok(city.collision(x,z,.32))
    let anterior
    for(let i=0;i<=24;i++){
      const a=i*Math.PI/12
      const p=[x+Math.cos(a)*2.59,z+Math.sin(a)*2.59]
      if(anterior)paso(city,anterior,p)
      anterior=p
    }
    const b=city.blocks.cell(-29.655,287.665).find(b=>b.frentesCentro?.[11]===treintaOfalia)
    assert.ok(b)
  })
  check(titulo+'Se puede continuar hacia el claustro o la fuente sin salir a la calzada',()=>{
    assert.ok(s.visit(districtEntry(barrio,fin),false))
    for(const key of ['Claustro','PabloCazard','Ofalia30','FuenteBurros','CirculoMercantil']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),t.get(key).access)<.17,key)
    }
  })
}
