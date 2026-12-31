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

const barrio='Centro',ruta='PaseoEntrefinos',fin='Entrefinos'
const vistas=['CasaTeja','RejasEntrefinos','EsquinaUnion','LateralUnion','GiroAlfonso','BanderaEntrefinos',fin,'CafeEntrefinos']

export function checkEntrefinos(check,city,plan){
  const titulo=plan+' · Las dos portadas de Entrefinos · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:41,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'Se pasa por la Unión, sin atravesar el zócalo de la casa roja',()=>{
    for(let i=0;i<=120;i++){
      const q=along([-51.33,73.28],[-30.08,78.67],i/120)
      assert.ok(!city.collision(...q,.393),q)
    }
    for(let i=0;i<=126;i++){
      const q=along([-30.08,78.67],[-41.56,119.01],i*.00264)
      assert.ok(!city.collision(...q,.391),q)
    }
    for(const [x,z] of [[36.673,1.582],[45.797,1.514],[31.417,5.795],[49.282,3.162],[48.946,9.93]])
      assert.ok(city.collision(...p(x,z),.31),[x,z])
    const v=grupo.get(fin)
    for(const nombre of ['Padre Alfonso Torres 8','Taberna Entrefinos','Entrefinos']){
      const t=addressEntry(city,nombre,[0,0])?.premise
      assert.equal(t?.arrival?.access,v.access,nombre)
      assert.ok(t.modelo && t.number==='8')
    }
    const antes=savedPremise(city,{p:[-33.312,83.86],name:'Entrefinos'})
    assert.equal(antes?.access,v.access)
  })
  check(titulo+'Del café a La Mala, de vuelta por Padre Alfonso Torres y hasta Siloy',()=>{
    const s=new Simulation(city)
    const k='CafeEntrefinos'
    const item=activityEntry(s,k),silla=grupo.get(k).seat
    assert.ok(item && beginActivity(s,item) && s.walker.bench?.seat===silla)
    advance(s,4)
    assert.ok(s.interact())
    advance(s,2.911)
    assert.ok(!s.walker.bench && distance(at(s.walker),silla.cafe.stand)<.015)
    for(const v of ['LaMala','CasaPadilla',fin,'DesdeSiloy','GiroAlfonso','Late']){
      s.target(districtEntry(barrio,v))
      assert.ok(s.route?.guidedWalk,k+' a '+v)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(v).access)<.17,v)
    }
  })
}
