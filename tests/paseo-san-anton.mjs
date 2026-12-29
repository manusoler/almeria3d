import assert from 'node:assert/strict'
import { distance, offset } from '../src/math.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='La Hoya',vistas=['PlazaAnton','ArcoAnton','SanAnton','GeraniosAnton','PortadaAnton']
export function checkSanAnton(check,city,plan){
  const titulo=plan+' · San Antón · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio),fin='PortadaAnton'
  const cruces=real?['']:['Calle de las Conchas']
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoSanAnton',metros:real?28:24,cruces,fin,vistas})

  paseoCapital(check,city,plan+' · De patio en patio · ',{
    barrio:'Casco histórico',ruta:'PaseoMisericordia',metros:real?240:95,fin:'PortalDefensa',vistas:['PortalDefensa'],
    cruces:real?['','Plaza de San Antón']:['Calle de las Conchas','Calle de la Estación','Calle de la Rambla']
  })

  check(titulo+'El arco deja pasar a pie y los dos niveles de detalle respetan el patio',()=>{
    const [u,v]=zona.get('SanAnton').face
    const b=city.buildingAt(u,v,.16)
    assert.ok(b?.modelo && contorno(b).length===7)
    const {x,z,yaw}=frente(contorno(b),1),p=(u,v)=>offset([x,z],u,v,yaw)
    const puerta=zona.get('ArcoAnton').face
    const r=(u,v)=>offset(puerta,u,v,yaw)
    for(const s of [-1,1]){
      assert.ok(city.collision(...r(1.58*s,0),.32))
      paso(city,r(.382*s,.75),r(.382*s,-1.52))
    }
    assert.ok(!city.collision(...p(0,2.1),.408))
    for(const cerca of [false,true]){
      const m=new Mesh()
      assert.ok(b.modelo(m,b,city,cerca) && m.n>16)
      for(let i=0;i<m.n;i++){
        // La textura de viviendas repetiría ventanas sobre la cal de la nave.
        assert.notEqual(m.bytes[i*STRIDE+15],M.lime)
        for(let j=0;j<3;j++)assert.ok(Number.isFinite(m.floats[i*(STRIDE/4)+j]))
      }
    }
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,fin),false))
    for(const k of vistas.slice(0,-1).reverse()){
      s.target(districtEntry(barrio,k))
      assert.ok(s.route?.guidedWalk,k)
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),zona.get(k).access)<.18,k)
    }
  })
}
