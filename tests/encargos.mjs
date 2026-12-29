import assert from 'node:assert/strict'
import { advance, follow } from './a-pie.mjs'
import { aparcarEnConsultas } from './parking-hospital.mjs'
import { bajarGranada } from './bajada-granada.mjs'

function repartir(s,d){
  const r=s.room
  assert.ok(r.name==='Pizza López')
  const mitad=x=>{
    follow(s,[r.point(x,.98)])
    assert.ok(s.interact())
    advance(s,.27)
  }
  for(const buena of [false,true]){
    mitad(.921)
    mitad(buena?-.921:.921)
    advance(s,2.1)
    assert.equal(d.indice,0)
    assert.ok(s.interact())
    advance(s,1.93)
    assert.equal(d.indice,buena?1:0)
  }
  assert.ok(!d.resolver(1))
  assert.ok(!d.reparto)
  follow(s,[r.point(...r.entry)])
  assert.ok(s.interact() && !s.room)
  advance(s,.442)
  assert.ok(d.reparto)
  assert.ok(s.route?.guidedWalk)
  d.aplazar()
  assert.ok(!d.reparto && d.iniciar(true))
  assert.ok(d.reparto && !d.accion && !d.resolver(1))
  assert.ok(s.route?.guidedWalk)
  follow(s,s.route.points.slice(1))
  advance(s,.5)
  assert.ok(d.accion && !d.resolver(0) && d.resolver(1))
  assert.ok(!d.reparto)
}

function fotos(s,d){
  const ancho=16/9
  const disparo=()=>{
    const c=s.viewpoint(1/30,ancho)
    const fuera={...c,target:[c.eye[0],c.eye[1]+.3,c.eye[2]+2]}
    fuera.target[0]=2*c.eye[0]-c.target[0]
    fuera.target[2]=2*c.eye[2]-c.target[2]
    assert.equal(d.fotografiar(fuera,ancho),undefined)
    const guardar=d.fotografiar(c,ancho)
    assert.ok(guardar,d.avisoFoto)
    return guardar
  }
  const primera=disparo()
  assert.equal(d.indice,0)
  primera()
  assert.equal(d.indice,1)
  primera()
  assert.equal(d.indice,1)
  assert.ok(s.route?.guidedWalk)
  follow(s,s.route.points.slice(1))
  const vertical=341/773
  s.viewpoint(1/30,vertical)
  assert.ok(d.iniciar(true))
  for(let i=0;i<120 && !d.espera;i++)advance(s,1/30)
  assert.ok(d.espera && !d.fotografiar())
  for(let i=0;i<120 && !d.accion;i++)advance(s,1/30)
  assert.ok(d.accion)
  advance(s,.426)
  const retrato=s.viewpoint(1/30,vertical)
  assert.ok(d.fotografiar(retrato,vertical),d.avisoFoto)
  const segunda=disparo()
  advance(s,1.815)
  assert.ok(!d.agenda.completa && !d.accion)
  segunda()
}

function monitor(s,d){
  assert.ok(s.kart?.lane && !d.resolver(2))
  const vistas=new Set()
  for(let i=0;!s.kart.lane.end && i<3000;i++){
    s.update(1/30,s.kart.lane.practica.aviso?{brake:true}:{forward:1})
    if(d.espera.startsWith('Pista · '))vistas.add(d.espera.slice(8))
  }
  assert.deepEqual([...vistas],['Rombo','Estrella','Círculo'])
  assert.ok(s.kart.lane.end && d.indice===1)
  assert.equal(d.accion,'Corregir el parte')
  assert.ok(!d.resolver(0))
  d.aplazar()
  assert.ok(d.iniciar(true) && d.indice===1 && !s.kart.lane.end)
  assert.equal(d.accion,'Corregir el parte')
  assert.ok(!d.resolver(1) && d.resolver(2))
}

export function jugarEncargo(sim,d){
  switch(d.mision.id){
    case 'granada':bajarGranada(sim,d);break
    case 'hospital':aparcarEnConsultas(sim,d);break
    case 'reparto':repartir(sim,d);break
    case 'arroz':fotos(sim,d);break
    case 'monitor':monitor(sim,d);break
    default:return false
  }
  assert.ok(d.agenda.completa)
  return true
}
