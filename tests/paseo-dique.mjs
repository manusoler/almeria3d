import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { aMuelle } from '../src/amarres-club.js'
import { drawBay } from '../src/bahia.js'
import { drawBuilding } from '../src/buildings.js'
import { shorePoint } from '../src/coast.js'
import { distance } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Las Almadrabillas',fin='Prismaticos',ruta='PaseoDique'
const vistas=['VaraderoClub','PuertaClub','Babor','ClubMar','Mastiles','Pantalan',fin]
export function checkClub(check,city,world,plan){
  const titulo=plan+' · Del varadero al dique del Club de Mar · '
  const s=new Simulation(city)
  if(!city.survey){
    check(titulo+'El plano aproximado conserva la caña sin superponer los pantalanes',()=>{
      assert.ok(activityEntry(s,'PescaClub'))
      assert.ok(!city.amarresClub && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:352,cruces:[''],fin,vistas})
  check(titulo+'Los prismáticos del dique están conectados a pie al puesto de pesca',()=>{
    const a=activityEntry(s,barrio+'-visor')
    assert.ok(a && beginActivity(s,a))
    assert.ok(s.camera.scope || s.nearbyScope)
    assert.ok(s.visit(districtEntry(barrio,fin),false))
    const inicio=at(s.player)
    const {x,z}=s.nearbyScope
    // El borde visible del muelle es más preciso que la cuadrícula del terreno.
    for(const punto of [inicio,[x,z]]){
      const borde=shorePoint(city.land.shore,...punto)
      assert.ok(borde?.d>.7,JSON.stringify({punto,borde}))
    }
    const p=districtEntry(barrio,'PescaClub')
    s.target(p)
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(!s.goal && s.juntoPesca)
    s.target(districtEntry(barrio,fin))
    assert.ok(s.route?.guidedWalk)
    follow(s,s.route.points.slice(1))
    assert.ok(s.nearbyScope && distance(at(s.player),inicio)<.17)
  })
  check(titulo+'El pórtico deja paso y la cancela detiene al jugador antes del agua',()=>{
    paso(city,aMuelle(-34,-50),aMuelle(-34,-43.1))
    paso(city,aMuelle(-55.04,-13.21),aMuelle(-55.04,-20.4))
    for(const x of [-105.12,-79.27,-45.14])assert.ok(city.collision(...aMuelle(x,7.14),.3))
    const b=city.blocks.cell(236,904.3).find(b=>Math.hypot(b.cx-236,b.cz-904.3)<.26)
    assert.equal(typeof b.modelo,'function')
    let lejos
    for(const detalle of [false,true]){
      const m=new Mesh(1024)
      drawBuilding(m,b,city,detalle)
      const n=m.count/3
      if(detalle)assert.ok(n>lejos && n<16000,n)
      else lejos=n
    }
  })
  check(titulo+'Los 110 barcos comparten seis mallas sin cargarse fuera de cámara',()=>{
    assert.equal(city.amarresClub?.length,22)
    const models=new Map(),render={quality:1,gl:true,upload:m=>m}
    const dibujar=(eye,dx,dz,time)=>{
      const list=[]
      drawBay({city:{amarresClub:city.amarresClub},bay:{boats:[],models},renderer:render},list,{eye,time},dx,dz,.37)
      return list
    }
    assert.equal(dibujar([0,5,0],0,1,1).length,0)
    assert.equal(dibujar([255,4,914],0,-1,1).length,0)
    assert.equal(models.size,0)
    const antes=dibujar([263,5,946],-.8,.6,1)
    const despues=dibujar([263,5,946],-.8,.6,2)
    assert.ok(antes.length>=18,antes.length)
    assert.ok(models.size<=6)
    for(const [i,t] of antes.entries()){
      assert.equal(t.mesh,despues[i].mesh)
      assert.notEqual(t.model[13],despues[i].model[13])
      assert.ok(t.mesh.count/3<3000,t.mesh.count/3)
    }
  })
}
