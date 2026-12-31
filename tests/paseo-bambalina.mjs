import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { along, distance } from '../src/math.js'
import { enUrrutia as p } from '../src/paseo-silva.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoBambalina',fin='BalconDeLuque'
const vistas=['DeLaTabla','CasaCrema','Solar','MiradorTorres','TerrazaBambalina','Bambalina','CafeBambalina','EsquinaLuque','BalconDeLuque']

export function checkBambalina(check,city,plan){
  const titulo=plan+' · Las mesas blancas de La Bambalina · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:35,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'Del antiguo Ancla a La Bambalina con el destino guardado junto al portal',()=>{
    for(const [k,n,nombres] of [
      ['Solar','9',['Bodega El Solar','Padre Alfonso Torres 9','El Ancla']],
      ['Bambalina','14',['Padre Alfonso Torres 14','La Bambalina']]
    ])for(const nombre of nombres){
      const t=addressEntry(city,nombre,[0,0])?.premise
      assert.equal(t?.arrival?.access,grupo.get(k).access,nombre)
      assert.ok(t.modelo && t.number===n)
    }
    const antes=savedPremise(city,{p:[-42.359,112.648],name:'La Bambalina'})
    assert.equal(antes?.access,grupo.get('Bambalina').access)
    for(const q of [[48.144,26.235],[47.932,29.132],[47.677,35.128]])assert.ok(city.collision(...p(...q),.179))
    // Entre la primera sombrilla y el barril se puede seguir tanto el
    // eje peatonal del plano como el itinerario junto a la valla.
    for(let i=0;i<=188;i++){
      const q=along([-41.56,119.01],[-30.08,78.67],.044+i*.0022)
      assert.ok(!city.collision(...q,.391),q.join(', '))
    }
    for(let i=0;i<60;i++)assert.ok(!city.collision(...p(49.476,24.113+i*.281),.374))
  })
  check(titulo+'Del café al balcón, a la tabla de quesos y a la Unión',()=>{
    const s=new Simulation(city)
    const k='CafeBambalina'
    const item=activityEntry(s,k),silla=grupo.get(k).seat
    assert.ok(item && beginActivity(s,item) && s.walker.bench?.seat===silla)
    advance(s,4.265)
    assert.ok(s.interact())
    advance(s,2.911)
    assert.ok(!s.walker.bench && distance(at(s.walker),silla.cafe.stand)<.015)
    for(const v of [fin,'BarrilQueseria','Bambalina','LaMala','Solar','Ascuas','Joseba']){
      s.target(districtEntry(barrio,v))
      assert.ok(s.route?.guidedWalk,k+' a '+v)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(v).access)<.17,v)
    }
  })
}
