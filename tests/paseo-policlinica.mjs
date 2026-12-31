import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { Simulation } from '../src/simulation.js'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Altamira',ruta='PaseoPoliclinica',fin='AlianzaEstacion'
const vistas=['Palenzuela','Vintage54','Obesidad','Policlinica',fin]
export function checkPoliclinica(check,city,plan){
  const titulo=plan+' · Del quiosco de La Salle a la avenida de la Estación · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva La Salle sin trasladar el local del 50',()=>{
      assert.ok(!activityEntry(new Simulation(city),ruta))
      assert.ok(!city.vistasBarrio.get(barrio)?.has('Obesidad'))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:129,cruces:[],fin,vistas})
  check(titulo+'El cartel y HLA llevan al mismo local del 50 sin mover la puerta',()=>{
    const grupo=city.vistasBarrio.get(barrio)
    const v=grupo.get('Obesidad'),puerta=grupo.get('Policlinica')
    const ficha=nombre=>addressEntry(city,nombre,v.access)?.premise
    const t=ficha('HLA')
    assert.ok(t?.modelo && t.number==='50' && t.street==='Avenida Federico García Lorca')
    assert.equal(ficha('obesidad almeria'),t)
    assert.equal(addressEntry(city,'OBESIDAD ALMERÍA',[20,-410]).access,v.access)
    assert.ok(t.arrival.salidaCoche && t.arrival.streetWalk===v.streetWalk)
    assert.equal(ficha('Policlínica de Almería'),t)
    assert.ok(distance(t.face,puerta.face)<2.5 && distance(t.face,v.face)<4)
    assert.ok(distance(v.access,v.face)<2.6 && distance(v.access,puerta.access)>5)
    assert.ok(grupo.get(fin).parkWalk.points.includes(v.access))
  })
  check(titulo+'El escaparate izquierdo conserva las dos líneas del cartel a ambas distancias',()=>{
    const t=city.frontage.find(v=>v.title==='Policlínica de Almería')
    for(const detalle of [false,true]){
      const m=new Mesh(),lineas=[0,0]
      t.modelo(m,t,t.r-t.l,3.8,detalle)
      // Contar sólo letras de la placa, fuera del rótulo alto y las hojas de la puerta.
      for(let j=0;j<m.n;j++){
        const k=j*STRIDE/4,f=m.floats
        if(m.bytes[j*STRIDE+15]!==M.decal || f[k]>-1.22 || f[k+1]>2.5)continue
        lineas[f[k+1]<1.67?1:0]++
        assert.ok(f[k+2]>.196)
      }
      assert.deepEqual(lineas,[4*'OBESIDAD'.length,4*'ALMERÍA'.length])
    }
  })
}
