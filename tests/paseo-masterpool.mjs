import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { mesaTrece } from '../src/billar-fisica.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry } from '../src/rincones.js'
import { districtRooms } from '../src/rooms.js'
import { mesaMasterpool } from '../src/sala-masterpool.js'
import { at, Simulation } from '../src/simulation.js'
import { advance, follow } from './a-pie.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Regiones Devastadas',ruta='PaseoMasterpool',fin='Masterpool',id=districtRooms.masterpool
const vistas=['PerezGaldos','PasoGaldos','PortalGaldos',fin]

export function checkMasterpool(check,city,plan){
  const titulo=plan+' · Masterpool en Pérez Galdós · '
  if(!city.survey){
    check(titulo+'El plano sencillo no anuncia la sala ni el paseo',()=>{
      assert.ok(!city.rooms?.has(id) && !activityEntry(new Simulation(city),ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:99,cruces:['Calle Blasco Ibáñez','Calle Pérez Galdós'],fin,vistas})
  check(titulo+'De la acera a la mesa libre, una bola dentro, guardar y volver a la calle',()=>{
    const s=new Simulation(city),r=city.rooms.get(id)
    assert.ok(r && s.visit(districtEntry(barrio,fin),false) && s.doorway===r)
    const fuera=at(s.player)
    assert.ok(s.interact() && s.room===r && s.exitDoor===0)
    const p=(u,v)=>r.point(u,v)
    // Las ocho mesas, la barra y los veladores cierran el paso.
    for(const u of [-6.6,-3.5,-.4,2.7])for(const v of [-3.3,.9])assert.ok(r.blocked(...p(u,v)),u+' '+v)
    for(const [u,v] of [[7.42,-2.6],[-3.4,4.55],[-8.4,.9]])assert.ok(r.blocked(...p(u,v)),u+' '+v)
    const camino=[p(5.9,4.6),p(4.6,2.2),p(...mesaMasterpool.acceso)]
    follow(s,camino)
    assert.equal(s.roomAction,'Jugar al billar')
    assert.ok(s.interact() && s.roomState.practica)
    const origen=at(s.player),practica=s.roomState.practica
    assert.ok(practica.sitio===mesaMasterpool && practica.sitio.sala==='Masterpool 3.0' && !mesaTrece.sala)
    s.jump()
    assert.equal(practica.fase,'fuerza')
    advance(s,.528)
    s.jump()
    advance(s,.18,{right:1})
    assert.equal(practica.fase,'rodando')
    advance(s,3.268,{forward:1})
    assert.deepEqual(practica.metidas,[1])
    assert.equal(practica.fase,'apuntar')
    assert.deepEqual(at(s.player),origen)
    const q=new Simulation(city)
    q.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!q.room && q.doorway===r)
    assert.ok(s.interact() && !s.roomState.practica)
    follow(s,[camino[1],camino[0],p(5.9,5.6)])
    assert.ok(s.exitDoor===0 && s.interact() && !s.room && s.doorway===r)
    assert.ok(distance(fuera,at(s.player))<.32)
  })
  check(titulo+'La sala, sus mesas, la barra y la partida se abren desde la lista',()=>{
    const s=new Simulation(city)
    for(const key of ['sala-'+id,'MesasMasterpool','BarraMasterpool','BillarMasterpool']){
      const a=activityEntry(s,key)
      assert.ok(a && beginActivity(s,a) && s.room?.id===id,key)
      assert.ok(!s.room.blocked(s.walker.x,s.walker.z),key)
      assert.equal(!!s.roomState.practica,key==='BillarMasterpool')
    }
    assert.ok(s.visit(districtEntry(barrio,'BillarMasterpool'),false))
    assert.ok(s.roomState.practica && s.roomAction==='Dejar el billar')
    assert.ok(s.visit(districtEntry(barrio,'PerezGaldos'),false) && !s.room && !s.roomState)
  })
  check(titulo+'El bloque del 29 es de ladrillo por todas sus caras y tiene portal y rótulo',()=>{
    const b=city.blocks.cell(1404.36,-282.69).find(t=>Math.hypot(t.cx-1404.36,t.cz+282.69)<.02)
    assert.ok(b?.frentesCentro?.length===8 && b.frentesCentro.every(f=>typeof f==='function'))
    const cerca=[1405,-268]
    const portal=addressEntry(city,'Calle Pérez Galdós 29',cerca),sala=addressEntry(city,'Masterpool 3.0',cerca)
    assert.equal(portal?.premise?.number,'29')
    assert.equal(sala?.premise?.title,'Masterpool 3.0')
    assert.ok(b.facades.get(2).includes(portal.premise) && b.facades.get(2).includes(sala.premise))
    assert.ok(distance(sala.access,city.vistasBarrio.get(barrio).get(fin).access)<.01)
    for(const d of [false,true]){
      const m=new Mesh()
      drawBuilding(m,b,city,d)
      let ladrillo=0
      for(let j=0;j<m.n;j++){
        const k=j*STRIDE/4,f=m.floats
        assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]))
        if(m.bytes[j*STRIDE+15]===M.brick)ladrillo++
      }
      assert.ok(ladrillo>=32 && m.count/3<14000,ladrillo+' '+m.count/3)
    }
  })
}
