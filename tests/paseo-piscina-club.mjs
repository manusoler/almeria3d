import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { aMuelle } from '../src/amarres-club.js'
import { drawBuilding } from '../src/buildings.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Las Almadrabillas',fin='BancoClub',ruta='PaseoPiscinaClub'
const vistas=['PistasClub','PadelClub','CristalClub','GimnasioClub','TenisClub','PiscinaClub','SombrillasClub',fin]
export function checkPiscinaClub(check,city,plan){
  const titulo=plan+' · Del pádel al banco de la piscina del Club de Mar · '
  const s=new Simulation(city)
  if(!city.survey){
    check(titulo+'El paseo del puerto queda en el plano real',()=>{
      assert.ok(!activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:172,cruces:[''],fin,vistas})
  check(titulo+'El banco mira al mar y se llega por el paseo de los mástiles',()=>{
    assert.ok(s.visit(districtEntry(barrio,'Mastiles'),false))
    for(const key of [fin,'TenisClub','PuertaClub','VaraderoClub']){
      const lugar=districtEntry(barrio,key)
      s.target(lugar)
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),s.resolve(lugar).access)<.17,key)
    }
  })
  check(titulo+'Los dos recintos de pádel dejan de ser edificios genéricos',()=>{
    for(const [x,z] of [[287.9,934.7],[302.8,941.5]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.31)
      assert.ok(b.height<4.2 && !b.modelled && b.modelo)
      assert.ok(city.collision(x,z,.331))
      let n
      for(const detalle of [false,true]){
        const m=new Mesh(512)
        drawBuilding(m,b,city,detalle)
        let lineas=0
        for(let i=0;i<m.n;i++)if(m.bytes[STRIDE*i+15]===M.stripe)lineas++
        if(detalle)assert.ok(lineas>6 && n<m.count && m.count/3<3000,m.count/3)
        else n=m.count
      }
    }
  })
  check(titulo+'El plano marca las cuatro pistas y el agua queda fuera del paseo',()=>{
    const [x,z]=aMuelle(46,-26)
    const cerca=city.courts.filter(f=>Math.hypot(f.x-x,f.z-z)<35)
    assert.deepEqual(cerca.map(f=>f.kind).sort(),['padel','padel','pool','tennis'])
    assert.ok(city.collision(...aMuelle(71.651,-13),.388))
    assert.ok(city.collision(...aMuelle(57.113,-.319),.388))
    assert.ok(city.collision(...aMuelle(70.6,-42.69),.388))
    assert.ok(city.collision(...aMuelle(70.6,-48),.388)) // Red a ambos lados de la línea central
    for(const x of [64.5,76.7])assert.ok(!city.collision(...aMuelle(x,-48),.388))
  })
}
