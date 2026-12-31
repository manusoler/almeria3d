import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { homenaje } from '../src/grafitis-paseo.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { distance, offset } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { landmarksFor, terms } from '../src/search.js'
import { at, Simulation } from '../src/simulation.js'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoPintadas',vistas=['Eloy','Eli']

export function checkPintadas(check,city,plan){
  const titulo=plan+' · Homenajes del Paseo · '
  if(!city.survey){
    check(titulo+'No se añade otra valla cuando falta la obra',()=>{
      assert.ok(!activityEntry(new Simulation(city),ruta))
      for(const k of vistas)assert.ok(!city.vistasBarrio.get(barrio)?.has(k))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:96,cruces:[],fin:vistas[1],vistas})
  check(titulo+'Se puede buscar la E invertida y la normal para llegar al mismo lado',()=>{
    const s=new Simulation(city)
    for(const [q,k] of [['Eloy campeón','Eloy'],['Mundial 86','Eloy'],['Eli Preciosa','Eli'],['Ǝli Preciosa','Eli']]){
      const destino=landmarksFor(terms(q),city).find(d=>d.corner===k)
      const v=city.vistasBarrio.get(barrio).get(k)
      assert.ok(destino && s.visit(destino,false) && distance(at(s.walker),v.access)<.13,q)
      assert.ok(!s.doorway && !s.room && !s.drive)
    }
  })
  check(titulo+'La pintura queda en la chapa, sin pisar el cartel de obras ni los avisos',()=>{
    const b=city.blocks.cell(4,6).find(b=>b.type==='construction' && b.modelo)
    for(const [i,key] of vistas.entries()){
      const {x,z,yaw,w}=frente(contorno(b),2*i),m=new Mesh()
      homenaje(m,0,!i)
      assert.ok(m.n>0)
      for(let j=0;j<m.n;j++){
        const [u,h,d]=m.floats.subarray(j*STRIDE/4,j*STRIDE/4+3)
        assert.ok(u>-.394*w+.276 && u<-.146 && h>.32 && h<2.48 && d>.055 && d<.08)
      }
      const v=city.vistasBarrio.get(barrio).get(key)
      assert.ok(distance(v.face,offset([x,z],-2.1,.07,yaw))<.32,key)
      assert.ok(distance(v.access,v.face)<3.8,key)
    }
  })
}
