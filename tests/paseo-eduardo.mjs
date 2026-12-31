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

const barrio='Centro',fin='BalconesEduardo',ruta='PaseoCuatroCalles'
const vistas=['CuatroCalles','PubParada','Serafin','MamaYa','Vertice','NocheEduardo',fin]

export function checkEduardo(check,city,plan){
  const titulo=plan+' · Pubs de Eduardo Pérez · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva su propia zona del teatro',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoClasica') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:60,cruces:['Calle Eduardo Pérez'],fin,vistas})
  check(titulo+'Desde Trajano hasta el Vértice, el disco y las dos aceras',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'EvaTrajano'),false))
    for(const key of ['Vertice','PubParada',fin,'MamaYa','EvaTrajano']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),points.at(-1))<.17,key)
    }
  })
  check(titulo+'Las fichas antiguas apuntan a los nuevos portales',()=>{
    for(const [key,nombre,p] of [['PubParada','La Parada',[-152.835,200.688]],
      ['MamaYa','Mamá Ya Lo Sabe',[-168.813,196.588]],['Vertice','Vértice',[-204.237,177.085]],
      ['Serafin','Peluquería Serafín']]){
      const v=city.vistasBarrio.get(barrio).get(key),t=city.frontage.find(t=>t.title===nombre && t.arrival?.access===v.access)
      assert.ok(t?.modelo && t.arrival.face===t.face,nombre)
      assert.equal(savedPremise(city,{p:p||t.wall,name:nombre})?.access,v.access,key)
      assert.equal(addressEntry(city,nombre,t.wall)?.premise,t)
    }
    const bar=addressEntry(city,'Vértice',[-169,189]).premise
    assert.ok(bar.number==='4' && distance(bar.wall,[-165,188])<3.12)
    assert.ok(city.frontage.some(t=>t.nombres?.includes('Bibelot') && t.street===bar.street))
  })
  check(titulo+'Rótulos retroiluminados y vanos en ambas mallas',()=>{
    for(const [x,z,i,luz] of [[-153.615,211.67,16,true],[-163.84,207.885,7,true],
      [-178.5,206.555,6,true],[-178.5,206.59,12,false],[-150.84,189.995,9,false],[-164.23,184.145,1,true]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.013)
      assert.equal(typeof b?.frentesCentro?.[i],'function',x+' '+i)
      let lejos
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        let cartel=false
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
          cartel||=m.bytes[j*STRIDE+15]===M.backlit
        }
        assert.ok((!luz || cartel) && m.count/3<14000,x+' '+m.count/3)
        if(d)assert.ok(m.count>lejos,x)
        else lejos=m.count
      }
    }
  })
}
