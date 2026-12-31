import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { sobreZocalo } from '../src/fincas.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Regiones Devastadas',ruta='PaseoPeru',fin='Montesinos'
const vistas=['Patios21','Merced21','TallerMerced','PortalesDelMar','Patri','Auto04',fin]
export function checkPeru(check,city,plan){
  const titulo=plan+' · Del 21 de la Merced a la Carrera del Perú · '
  const t=city.vistasBarrio.get(barrio)
  if(!city.survey){
    check(titulo+'El plano sencillo conserva el paseo desde la pista hasta el INEM',()=>{
      const s=new Simulation(city)
      assert.ok(t.get('OficinaMerced') && activityEntry(s,'PaseoMerced') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:160,
    cruces:['Calle Nuestra Señora del Mar','Carrera del Perú','Calle Blasco Ibáñez'],fin,vistas})
  check(titulo+'El otro lado de la Merced enlaza con la oficina y los tres escaparates',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'TallerMerced'),false))
    for(const key of ['PortalesDelMar','Patios21','OficinaMerced','Patri','Auto04',fin,'Merced21']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),t.get(key).access)<.17,key)
    }
  })
  check(titulo+'El buscador y las partidas guardadas llevan al mismo escaparate',()=>{
    for(const [key,nombre,calle] of [['Patri','Patri II','Carrera del Perú 83'],['Auto04','El 04','Carrera del Perú 60'],
      ['Montesinos','Montesinos','Carrera del Perú 66']]){
      const v=t.get(key),a=addressEntry(city,calle,[0,0])
      assert.equal(a?.premise?.title,nombre,calle)
      assert.equal(a.access,v.access,key)
      assert.equal(savedPremise(city,{p:a.premise.wall,name:a.name})?.access,v.access,key)
      assert.ok(a.streetWalk && a.continueOnFoot && city.collision(...a.premise.wall,.29),key)
      // En Patri se mira 30 cm hacia el extremo del toldo para salvar el árbol.
      assert.ok(distance(a.premise.wall,v.face)<(key==='Patri'?.32:.07),key)
    }
  })
  check(titulo+'El único zócalo del 21 sostiene las dos alas, con tres patios abiertos',()=>{
    const z=city.blocks.cell(1350,-482).find(b=>b.plinth && Math.abs(b.cx-1321.244)<.07)
    assert.ok(z && !z.passages)
    const altos=sobreZocalo(city,z)
    assert.equal(altos.length,2)
    for(const [x,y] of [[1351,-477],[1310,-452],[1333,-453]]){
      const bajos=city.blocks.cell(x,y).filter(b=>b.points && !b.minHeight && b.x0<x && b.x1>x && b.z0<y && b.z1>y)
      assert.equal(bajos.length,1,x)
      assert.equal(bajos[0],z)
      assert.ok(city.collision(x,y,.328))
    }
    for(const t of altos)assert.equal(t.minHeight,z.height)
    for(const b of [z,...altos]){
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
        assert.ok(ventana && m.count/3<14000,b.cx+' '+m.count/3)
        if(d)assert.ok(m.count>lejos,b.cx)
        else lejos=m.count
      }
    }
  })
}
