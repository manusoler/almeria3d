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

const barrio='Altamira',ruta='PaseoCanga',fin='Preston'
const vistas=['Alazan','NacarCanga','DosPreston','TristanCanga','MiradoresCanga','Canga5','Frahemar','Canga2','Canga10',fin]
export function checkCanga(check,city,plan){
  const titulo=plan+' · Canga Argüelles entre Altamira y la Rambla · '
  const t=city.vistasBarrio.get(barrio)
  if(!city.survey){
    check(titulo+'El plano sencillo conserva el Mesón y la frutería',()=>{
      const s=new Simulation(city)
      assert.ok(t.get('Medrano') && activityEntry(s,'PaseoNaranjito') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:209,cruces:['','Calle Padre Juan Aguilar','Calle Doctor Giménez Canga-Argüelles'],fin,vistas})
  check(titulo+'De Naranjito al Obelisco por el paso de Santos Zárate y vuelta hasta el café',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'Naranjito'),false))
    for(const key of ['AceraMeson','Alazan','TristanCanga','Frahemar','SantosZarate','Obelisco','Canga2',fin,'Medrano']){
      const zona=['SantosZarate','Obelisco'].includes(key)?'Centro':barrio
      s.target(districtEntry(zona,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),city.vistasBarrio.get(zona).get(key).access)<.17,key)
    }
  })
  check(titulo+'El buscador distingue las dos ubicaciones del salón y recupera las tres visitas',()=>{
    assert.equal(addressEntry(city,'Tristán Peluqueros',[472,-6])?.premise?.number,'1')
    for(const [key,nombre,calle] of [['TristanCanga','Tristán Peluqueros · Canga','Tristán Canga'],['NacarCanga','Perfumería Nácar','Perfumería Nácar'],
      [fin,'Café Preston','Café Preston']]){
      const v=t.get(key),a=addressEntry(city,calle,[0,0])
      assert.equal(a?.premise?.title,nombre,calle)
      assert.equal(a.access,v.access,key)
      assert.equal(savedPremise(city,{p:a.premise.wall,name:a.name})?.access,v.access,key)
      assert.ok(a.streetWalk && a.continueOnFoot && city.collision(...a.premise.wall,.29),key)
      assert.ok(distance(a.premise.wall,v.face)<.16,key)
    }
  })
  check(titulo+'El vuelo del Alazán conserva el vado y sus frentes pierden detalle a distancia',()=>{
    const bloque=(x,z)=>city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.15)
    const z=city.buildings.find(b=>b.plinth && b.name==='Edificio Alazán')
    assert.ok(z && z.facades.get(11)[0].number==='13')
    assert.ok(!z.datum)
    for(const alto of [bloque(590.49,-21.37),bloque(586.725,-15.04)]){
      assert.deepEqual(alto.datum,[z.cx,z.cz])
      assert.equal(alto.minHeight,z.height)
    }
    for(const q of [[580.21,-14.85],[581.281,-16.827],[582.25,-18.69]])assert.ok(!city.collision(...q,1.023))
    assert.ok(city.collision(584.314,-15.218,.265))
    const siete=city.blocks.cell(535.915,-49.78).filter(b=>Math.hypot(b.cx-535.915,b.cz+49.78)<.15)
    assert.equal(siete.length,2)
    const bajo=siete.find(b=>b.plinth)
    assert.ok(bajo && siete.some(b=>b.minHeight===bajo.height))
    for(const b of [z,bloque(590.49,-21.37),bloque(562.325,-30.69),bloque(552.54,-.875),...siete]){
      const materiales=b===bajo?[M.showcase,M.services,M.grocers,M.workshops]:[M.window,M.shutter]
      let lejos
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        let hueco=false
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),b.cx)
          hueco||=materiales.includes(m.bytes[j*STRIDE+15])
        }
        assert.ok(hueco && m.count/3<14000,b.cx+' '+m.count/3)
        if(d)assert.ok(m.count>lejos,b.cx)
        else lejos=m.count
      }
    }
  })
}
