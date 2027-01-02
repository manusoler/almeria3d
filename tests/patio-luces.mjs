import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { distance } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { belen, temporadaBelen } from '../src/patio-luces.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'

const id=districtRooms.patioLuces,llegadas=['BelenProvincial','CastilloBelen','ReyesBelen']
// Medianoche en Almería del 14 de diciembre y del 6 de enero.
const apertura=Date.UTC(2026,11,13,23),cierre=Date.UTC(2027,0,5,23),verano=Date.UTC(2027,6,15,10)

function en(fecha,prueba){
  const reloj=Date.now
  try{
    Date.now=()=>fecha
    prueba()
  }finally{Date.now=reloj}
}

function dibujar(room){
  const m=new Mesh(),techo=new Mesh()
  const r={x:0,y:0,z:0,yaw:0,bloques:0,block(){this.bloques++},person(){}}
  room.draw(m,r,techo)
  for(let j=0;j<m.n;j++){
    const k=j*STRIDE/4,f=m.floats
    assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]))
  }
  return {...r,vertices:m.n}
}

export function checkPatioLuces(check,city,plan){
  const titulo=plan+' · Patio de Luces y Belén Provincial · '
  check(titulo+'La temporada sigue el calendario de Almería del 14 de diciembre al 5 de enero',()=>{
    assert.equal(temporadaBelen(apertura-60000),false)
    assert.equal(temporadaBelen(apertura),true)
    assert.equal(temporadaBelen(Date.UTC(2026,11,31,12)),true)
    assert.equal(temporadaBelen(cierre-60000),true)
    assert.equal(temporadaBelen(cierre),false)
    assert.equal(temporadaBelen(verano),false)
  })
  check(titulo+'Desde el zaguán se sube a la cancela, se rodea el tablero y se vuelve a la escalera',()=>{
    const s=new Simulation(city),r=city.rooms.get(id)
    assert.ok(r && s.visit(districtEntry('Centro','ZaguanLirola'),false) && !s.room)
    const cancela=r.doors[0].slice(0,2)
    follow(s,[cancela])
    assert.ok(s.doorway===r)
    const q=new Simulation(city)
    q.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!q.room && distance(at(q.player),cancela)<.2)
    assert.ok(s.interact() && s.room===r)
    const p=(u,v)=>r.point(u,v)
    assert.ok(r.blocked(...p(belen.u,belen.v)) && r.blocked(...p(belen.u+belen.w,belen.v+belen.d)))
    follow(s,[p(0,5.5),p(7.05,5.2),p(7.05,-6.4),p(-7.05,-6.4),p(-7.05,5.2),p(0,5.5),p(0,8)])
    assert.ok(s.exitDoor===0 && s.interact() && !s.room && s.doorway===r)
    assert.ok(distance(at(s.player),cancela)<.32)
    follow(s,[districtEntry('Centro','ZaguanLirola') && s.resolve(districtEntry('Centro','ZaguanLirola')).access])
  })
  check(titulo+'En temporada hay más de 150 figuras, tres piezas en movimiento y tres visitas',()=>en(apertura+3600000,()=>{
    const r=city.rooms.get(id),dentro=dibujar(r)
    assert.ok(dentro.figuras>150 && dentro.mobiles.length===3,dentro.figuras+' figuras')
    for(const {mesh,motion} of dentro.mobiles)assert.ok(mesh.n>0 && motion(12.5).every(Number.isFinite))
    const s=new Simulation(city)
    for(const key of ['sala-'+id,...llegadas]){
      const a=activityEntry(s,key)
      assert.ok(a && beginActivity(s,a) && s.room?.id===id,key)
      assert.ok(!s.room.blocked(s.walker.x,s.walker.z),key)
    }
    assert.ok(s.visit(districtEntry('Centro','ZaguanLirola'),false) && !s.room)
  }))
  check(titulo+'Fuera de temporada el patio sigue abierto, sin belén ni visitas anunciadas',()=>en(verano,()=>{
    const r=city.rooms.get(id),fuera=dibujar(r)
    assert.ok(fuera.figuras===0 && !fuera.mobiles && fuera.bloques>20)
    const s=new Simulation(city)
    assert.ok(activityEntry(s,'sala-'+id))
    for(const key of llegadas)assert.ok(!activityEntry(s,key),key)
  }))
}
