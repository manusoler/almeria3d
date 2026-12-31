import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { enUrrutia as p } from '../src/paseo-silva.js'
import { walkLevel } from '../src/suelo.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoPubCuatro',fin='HastaTrajano'
const vistas=['HaciaCuatro','MiradorGuzman','CasaSanPedro','OnceSanPedro','PubCuatro','VolutasCuatro','VentanaCuatro','EntrePubs','EsquinaDalia','HastaTrajano']

export function checkCuatroCalles(check,city,plan){
  const titulo=plan+' · Del once a las Cuatro Calles · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las Esclavas',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoEsclavas') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:63,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'El pub del 13 y la puerta del 6 llevan a locales distintos',()=>{
    for(const n of ['Pub 4 Calles','4 Calles Pub','Cuatro Calles','San Pedro 13','Pub Cuatro Calles']){
      const t=addressEntry(city,n,p(39.99,111.422))?.premise
      assert.equal(t?.arrival?.access,grupo.get('PubCuatro').access,n)
      assert.ok(t.modelo && t.number==='13' && t.street==='Calle San Pedro')
    }
    for(const n of ['Calle 13','Pub Calle 13','San Pedro 6']){
      const bar=addressEntry(city,n,p(39.99,111.422))?.premise
      assert.equal(bar?.arrival?.access,grupo.get('CalleTrece').access,n)
    }
  })
  check(titulo+'Las puertas iluminadas sustituyen al frente genérico en los dos niveles de detalle',()=>{
    const t=addressEntry(city,'Pub 4 Calles',p(39.99,111.422)).premise
    for(const detalle of [true,false]){
      const m=new Mesh()
      assert.equal(t.modelo(m,t,t.r-t.l,3.54,detalle),true)
      assert.ok(m.count>0)
    }
  })
  check(titulo+'La finca del once cierra el hueco y conserva la acera libre',()=>{
    const calle=p(39.382,101.256)
    const b=city.buildingAt(-58.43,175.79,.052)
    assert.ok(b?.frentesCentro?.[0] && b.levels===2)
    assert.ok(city.collision(-59.18,175.22,.317))
    assert.ok(!city.collision(...calle,.4))
    const y=walkLevel(city,...calle)
    assert.ok(Math.abs(y-walkLevel(city,...p(39.453,103)))<.163)
  })
  check(titulo+'Desde la plaza de los Burros hasta González Egea sin salir a la calzada',()=>{
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,ruta)))
    advance(s,.242)
    for(const key of ['PubCuatro',fin,'Charka','EntradaTrajano','Bodeguilla','CalleTrece','Guarapo','PuertaTrece',fin]){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j],true)
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(key).access)<.17,key)
    }
  })
}
