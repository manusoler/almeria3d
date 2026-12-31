import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { soportalReal as p } from '../src/soportal-real.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',fin='Porron',ruta='PaseoPubsReal'
const vistas=['ArcosReal','SoportalReal','Vhada','SalidaVhada','PortalReal','BalconPorron',fin]

export function checkPubsReal(check,city,plan){
  const titulo=plan+' · Pubs de Real · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las actividades de la plaza de los Burros',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoClasica') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:49,cruces:['Calle Real'],fin,vistas})
  check(titulo+'Las galerías conservan el paso entre la pared y los cuatro pilares',()=>{
    for(const z of [.276,4.074,8.084,11.864]){
      assert.ok(city.collision(...p(-.219,z),.181))
      assert.ok(city.collision(...p(-4.42,Math.min(z,10)),.181))
    }
    for(const x of [-3.43,-1.28])paso(city,p(x,.051),p(x,12.301),true)
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'EvaTrajano'),false))
    for(const key of ['Vhada','PortalReal',fin,'PubParada','PaloSanto','SoportalReal','EvaTrajano']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),points.at(-1))<.17,key)
    }
  })
  check(titulo+'La búsqueda por nombre y los puntos anteriores llegan a la fachada nueva',()=>{
    for(const [key,nombre,portal,antes] of [['Vhada','Vhada','56',[-145.913,215.023]],
      ['Porron','Porrón','67',[-141.286,226.404]]]){
      const v=city.vistasBarrio.get(barrio).get(key),t=addressEntry(city,nombre,antes)?.premise
      assert.equal(t?.arrival?.access,v.access,nombre)
      assert.ok(t.modelo && t.street==='Calle Real' && t.number===portal,nombre)
      assert.equal(savedPremise(city,{p:antes,name:nombre})?.access,v.access,key)
      assert.equal(city.frontage.filter(k=>k.title===nombre).length,1)
      const exterior=city.buildings.filter(b=>[...b.facades?.values()||[]].some(ts=>ts.includes(t)))
      const interior=city.buildings.filter(b=>b.localSoportal?.fila.includes(t))
      assert.equal(exterior.length+interior.length,1)
      if(key==='Vhada'){
        assert.equal(interior.length,1)
        assert.ok(!interior[0].facades.has(14))
        assert.ok(distance(t.wall,p(-4.252,8.444))<.001)
        assert.ok(city.collision(...p(-4.32,8.444),.19))
        assert.ok(!city.collision(...p(-3.48,8.444),.19))
      }else assert.equal(exterior.length,1)
    }
  })
  check(titulo+'Se ven los rótulos, las rejas y los balcones en los dos niveles de detalle',()=>{
    for(const [x,z,i,luz] of [[-153.615,211.67,14,true],[-125.255,228.665,0,false],
      [-127.2,227.23,0,false],[-135.65,239.325,7,true]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.013)
      assert.equal(typeof b?.frentesCentro?.[i],'function',x+' '+i)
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
      }
    }
  })
}
