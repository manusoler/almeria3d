import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='San Luis',ruta='PaseoAlondra',fin='Gonzaga'
const vistas=['Mirlo33','JavierVerdejo','Satelco','BarToni','BolaAzul','BancoMulian',fin]
export function checkAlondra(check,city,plan){
  const titulo=plan+' · De Mirlo a San Luis Gonzaga · '
  const t=city.vistasBarrio.get(barrio)
  if(!city.survey){
    check(titulo+'El plano sencillo conserva el paseo desde Cuevas de Almanzora',()=>{
      const s=new Simulation(city)
      assert.ok(t.get('Mirlo33') && activityEntry(s,'PaseoMirlo') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:297,
    cruces:['Calle Mirlo','Calle Alondra','Calle Profesor Mulian','Calle Zurgena','Calle Haza de Acosta'],fin,vistas})
  check(titulo+'De la mueblería al antiguo bar del 19 por la acera de la bodega',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'MueblesMirlo'),false))
    for(const key of ['BarToni','BancoMulian','Satelco','Mirlo33']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),t.get(key).access)<.17,key)
    }
  })
  check(titulo+'El GPS conserva las tres entradas y se puede buscar con el nombre de la calle',()=>{
    for(const [key,nombre,direccion] of [['Satelco','Satelco Electrónica','Alondra 12'],
      ['BarToni','De Toñi','Profesor Mulián 19'],['BolaAzul','Ortopedia Bola Azul','Profesor Mulian 2']]){
      const v=t.get(key),a=addressEntry(city,direccion,[0,0])
      assert.equal(a?.premise?.title,nombre,direccion)
      assert.equal(a.access,v.access,key)
      assert.equal(savedPremise(city,{p:a.premise.wall,name:a.name})?.access,v.access,key)
      assert.ok(a.streetWalk && a.continueOnFoot && city.collision(...a.premise.wall,.29),key)
      const s=new Simulation(city)
      assert.ok(s.visit(a,false))
      assert.ok(distance(at(s.walker),a.access)<.13)
    }
  })
  check(titulo+'Las ocho fachadas conservan las ventanas y simplifican sus salientes a distancia',()=>{
    const casas=city.buildings.filter(b=>b.alondra)
    assert.equal(casas.length,8)
    for(const b of casas){
      const tipo=b.alondra.tipo
      let lejos
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        let ventana=false
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),tipo)
          ventana||=m.bytes[j*STRIDE+15]===M.window
        }
        assert.ok(ventana && m.count/3<13500,tipo+' '+m.count/3)
        if(d)assert.ok(m.count>lejos,tipo)
        else lejos=m.count
      }
    }
  })
}
