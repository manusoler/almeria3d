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

const barrio='Centro',ruta='PaseoGranada59',fin='Aranda'
const vistas=['FlorValencia','Tress','Modesto','Farmaherbo','Granada56','EsquinaAmalia','BalconesFlor',fin]

export function checkPaseoAmalia(check,city,plan){
  const titulo=plan+' · Ida y vuelta entre La Flor de Valencia y los escaparates de Aranda · '
  const t=city.vistasBarrio.get(barrio)
  if(!city.survey){
    check(titulo+'El plano sencillo conserva el paseo desde el hotel a la cafetería',()=>{
      const s=new Simulation(city)
      assert.ok(t.get('LaCupula') && activityEntry(s,'PaseoCruz') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:120,cruces:['Calle Granada','Calle Amalia'],fin,vistas})
  check(titulo+'Se puede continuar desde el 41 y regresar por los pares sin invadir el carril',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'LaCupula'),false))
    for(const key of [fin,'EsquinaAmalia','Modesto','FlorValencia','ParesGranada']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),t.get(key).access)<.17,key)
    }
  })
  check(titulo+'El buscador y las partidas guardadas llevan al escaparate corregido',()=>{
    for(const [key,nombre,calle,antes] of [
      ['Tress','Tr3ss Dis3ño','Tress Diseño',[192.492,-381.387]],
      ['Modesto','Modesto','Ciclos López Mateos'],
      ['Farmaherbo','Farmaherbo','Farmaherbo'],
      [fin,'Electricidad Aranda','Aranda Iluminación',[192.12,-370.24]]]){
      const v=t.get(key),a=addressEntry(city,calle,[0,0])
      assert.equal(a?.premise?.title,nombre,calle)
      assert.equal(a.access,v.access,key)
      assert.equal(savedPremise(city,{p:a.premise.wall,name:a.name})?.access,v.access,key)
      if(antes)assert.equal(savedPremise(city,{p:antes,name:nombre})?.access,v.access,key)
      assert.ok(a.streetWalk && a.continueOnFoot && city.collision(...a.premise.wall,.29),key)
      assert.ok(distance(a.premise.wall,v.face)<.16,key)
    }
  })
  check(titulo+'Los balcones, las lámparas y los armarios conservan los huecos al alejarse',()=>{
    const bloque=(x,z)=>city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.11)
    for(const b of [bloque(181.21,-383.34),bloque(189.805,-395.095),bloque(208.455,-417.335),
      bloque(198.885,-363.21),bloque(202.145,-367.405)]){
      assert.ok(b?.frentesCentro?.some(t=>typeof t==='function'))
      let lejos
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        let ventana=false
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),b.cx)
          ventana||=m.bytes[j*STRIDE+15]===M.window
        }
        assert.ok(ventana && m.count/3<16300,b.cx+' '+m.count/3)
        if(d)assert.ok(m.count>lejos,b.cx)
        else lejos=m.count
      }
    }
  })
}
