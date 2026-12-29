import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { distance, heading, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'

const centro='Centro',puerta='EscalinataSindical'
const entrada=districtEntry(centro,puerta),instituto=districtEntry('Oliveros','CeliaVinas')

export function checkSindicatos(check,city,plan){
  const titulo=plan+' · Casa Sindical de Javier Sanz · '
  check(titulo+'El balcón queda retranqueado dos plantas bajo los once huecos de la fachada',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(centro,'CasaSindical'),false))
    const {access,face}=s.resolve(entrada)
    const giro=heading(access,face)
    const b=city.buildingAt(...offset(access,0,-1.23,giro))
    assert.ok(b?.modelo && b.levels===6)
    if(!city.survey){
      for(const punto of [[165.44,192.94],[169.02,174.57],[171.13,182.44]]){
        assert.equal(city.buildingAt(...punto),b)
        assert.equal(city.blocks.cell(...punto).filter(f=>f===b).length,1)
      }
    }
    for(const detalle of [true,false]){
      const m=new Mesh()
      drawBuilding(m,b,city,detalle)
      const filas=new Map(),base=walkLevel(city,...access)
      for(let i=0;i<m.n;i++){
        if(m.bytes[STRIDE*i+15]!==M.window)continue
        const [x,y,z]=m.floats.subarray(7*i,7*i+3)
        const [,v]=offset([0,0],x-access[0],z-access[1],-giro)
        // Distinguir los dos planos del vidrio de los huecos de los laterales.
        if(y<base+4.05 || Math.min(Math.abs(v+.427),Math.abs(v+1.42))>.02)continue
        const altura=Math.round(y*10)
        if(!filas.has(altura))filas.set(altura,{fuera:0,dentro:0})
        filas.get(altura)[v< -1?'dentro':'fuera']++
      }
      const niveles=[...filas.entries()].sort(([a],[b])=>a-b).map(([,n])=>n)
      assert.equal(niveles.length,10)
      for(const [i,n] of niveles.entries()){
        assert.equal(n.dentro,i<4?6:0)
        assert.equal(n.dentro+n.fuera,22)
      }
    }
  })

  check(titulo+'Se puede subir al 14, bajar andando hasta el instituto y regresar por la acera',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(entrada,true) && s.drive)
    advance(s,.4)
    s.interact()
    advance(s,1.8)
    assert.ok(!s.drive && s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    for(const destino of [instituto,entrada]){
      s.target(destino)
      assert.ok(s.route?.guidedWalk)
      const {points,total}=s.route
      assert.ok(Math.abs(total-(city.survey?55:33))<1,total+' m')
      for(let i=1;i<points.length;i++)paso(city,points[i-1],points[i],true)
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),s.resolve(destino).access)<.18)
    }
    assert.ok(s.walker.y-city.land.base(...at(s.walker))>.5)
  })

  check(titulo+'Desde la panorámica se cruza Javier Sanz sin tropezar al volver con el coche aparcado',()=>{
    const s=new Simulation(city),vista=districtEntry(centro,'CasaSindical')
    assert.ok(s.visit(vista,true) && s.drive)
    advance(s,.4)
    s.interact()
    advance(s,1.8)
    assert.ok(!s.drive && s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    for(const destino of [instituto,vista]){
      s.target(destino)
      assert.ok(s.route?.guidedWalk && s.route.total<(city.survey?85:60))
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),s.resolve(destino).access)<.18)
    }
  })
}
