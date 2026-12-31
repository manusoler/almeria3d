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

const barrio='Altamira',ruta='PaseoPinzon',fin='CashEstacion'
const vistas=['JuegosPinzon','Podozen','Trejo','GaleriaAbril','GaleriaEstacion',fin]
export function checkPinzon(check,city,plan){
  const titulo=plan+' · De Hermanos Pinzón a la avenida por las galerías · '
  const t=city.vistasBarrio.get(barrio)
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las dársenas sin duplicar la terraza',()=>{
      const s=new Simulation(city)
      assert.ok(t.get('ChurrosAbril') && activityEntry(s,'PaseoAbril') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:156,cruces:[],fin,vistas})
  check(titulo+'A pie entre la terraza, los dos extremos del paseo y las clínicas',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'HermanosPinzon'),false))
    for(const key of ['JuegosPinzon','Trejo','Podozen','PuertaChurreria','GaleriaAbril',fin,'DarsenasAbril','PinzonAbril']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),t.get(key).access)<.17,key)
    }
  })
  check(titulo+'El buscador y las partidas guardadas llevan al mismo escaparate',()=>{
    for(const [key,nombre,calle] of [['JuegosPinzon','Los Juegos de Sauron','Los Juegos de Sauron'],
      ['Podozen','Podozen','Podozen'],['Trejo','Clínica Dental Trejo','Clínica Dental Trejo'],
      [fin,'Cash Converters','Avenida de la Estación 37']]){
      const v=t.get(key),a=addressEntry(city,calle,[0,0])
      assert.equal(a?.premise?.title,nombre,calle)
      assert.equal(a.access,v.access,key)
      assert.equal(savedPremise(city,{p:a.premise.wall,name:a.name})?.access,v.access,key)
      assert.ok(a.streetWalk && a.continueOnFoot && city.collision(...a.premise.wall,.29),key)
      assert.ok(distance(a.premise.wall,v.face)<.16,key)
    }
  })
  check(titulo+'La torre deja la galería libre y ambos cuerpos simplifican sus huecos',()=>{
    const bloque=(x,z)=>city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.15)
    const z=bloque(648.3,309.4),rojo=bloque(643.3,337.4)
    assert.ok(z.plinth && z.height<7 && z.levels===2 && rojo.galeriaAbril)
    const altos=sobreZocalo(city,z)
    assert.equal(altos.length,1)
    assert.ok(altos[0].levels===5 && altos[0].x1<660 && altos[0].minHeight===z.height)
    for(const b of [z,rojo,...altos,bloque(617.58,292),bloque(636.07,258.2),bloque(618.92,292.34)]){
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
