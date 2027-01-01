import test from 'node:test'
import assert from 'node:assert/strict'
import { avanzarReyes, comitiva, diaDeReyes, irTramoReyes, lugarReyes, puntoReyes, recorridoReyes, tramoReyes } from '../src/cabalgata.js'
import { dibujarCarrozas, liberarCarrozas } from '../src/carrozas.js'
import { distance } from '../src/math.js'

test('Cabalgata · del 5 a las 00:00 al 6 a las 00:00, hora civil de Almería',()=>{
  for(const año of [2027,2028,2031]){
    const inicio=Date.UTC(año,0,4,23),fin=Date.UTC(año,0,5,23)
    assert.equal(diaDeReyes(inicio-1),false)
    assert.equal(diaDeReyes(inicio),true)
    assert.equal(diaDeReyes(fin-1),true)
    assert.equal(diaDeReyes(fin),false)
    assert.equal(diaDeReyes(Date.UTC(año,5,5,17)),false)
    assert.equal(diaDeReyes(Date.UTC(año,11,31,20)),false)
  }
})

test('Cabalgata · del inicio en Purchena a las gradas, con las dos calzadas en su sentido',()=>{
  const ruta=recorridoReyes(true),t=ruta.tramos
  assert.deepEqual(t.map(q=>q.nombre),['Puerta de Purchena','Rambla Obispo Orberá','Federico García Lorca · bajada',
    'Belén','Canónigo Molina Alonso','José Artés de Arcos','Maestro Padilla','Altamira','Doctor Carracido',
    'Federico García Lorca · subida','Anfiteatro de la Rambla'])
  assert.ok(t[3].p[1]>t[2].p[1] && t[10].p[1]<t[9].p[1])
  assert.ok(ruta.total>2390 && ruta.total<2420)
  assert.equal(t.at(-1).d,ruta.total)
  assert.notDeepEqual(recorridoReyes(false).tramos,t)
  for(const [i,p] of ruta.puntos.entries()){
    if(i)assert.ok(p.d>ruta.puntos[i-1].d)
    assert.ok(distance(puntoReyes(ruta,p.d),p.p)<1e-6)
  }
  for(const {d} of t)assert.ok(Number.isFinite(lugarReyes(ruta,d).yaw))
})

test('Cabalgata · misma velocidad con 15, 60 y 120 imágenes por segundo, pausa, guía y llegada',()=>{
  for(const fps of [15,60,120]){
    const j={ruta:recorridoReyes(true),d:0,t:0,ritmo:0}
    for(let i=0;i<fps*10;i++)avanzarReyes(j,1/fps)
    assert.ok(Math.abs(j.d-16.5)<1e-8)
    irTramoReyes(j,5)
    assert.equal(tramoReyes(j),5)
    const previo=j.d
    j.pausa=true
    avanzarReyes(j,40)
    j.pausa=false
    j.mapa=true
    avanzarReyes(j,40)
    assert.equal(j.d,previo)
    j.mapa=false
    j.ritmo=2
    avanzarReyes(j,1)
    assert.ok(Math.abs(j.d-previo-13.2)<1e-8)
    avanzarReyes(j,360)
    assert.equal(j.d,j.ruta.total)
    assert.equal(tramoReyes(j),10)
  }
})

function escenario(fallo=Infinity){
  const vivas=new Set()
  let subidas=0
  const renderer={
    upload(m,dinamico,temporal){
      if(++subidas===fallo)throw Error('Fallo de reserva')
      assert.equal(temporal,true)
      const {vertices,indices}=m.data()
      for(let i=0;i<m.n;i++)for(let j=0;j<3;j++)assert.ok(Number.isFinite(m.floats[i*7+j]))
      const mesh={bytes:vertices.byteLength+indices.byteLength}
      vivas.add(mesh)
      return mesh
    },
    free(m){assert.ok(vivas.delete(m))}
  }
  return {renderer,city:{land:{height:(x,z)=>.01*x+.007*z}},vivas}
}

test('Cabalgata · seis carrozas, un único modelo cercano y liberación de todas las reservas',()=>{
  const scene=escenario(),j={ruta:recorridoReyes(true),d:280,t:20}
  assert.deepEqual(comitiva,['Melchor','Cartero Real','Gaspar','Fábrica de Caramelos','Baltasar','Carbón'])
  for(const vista of [0,1,2,0])for(const carroza of comitiva.keys()){
    const lista=[]
    Object.assign(j,{vista,carroza})
    dibujarCarrozas(scene,lista,j)
    assert.equal(lista.length,vista===1?6:carroza%2?8:9)
    for(const {model,mesh} of lista){
      assert.ok(scene.vivas.has(mesh))
      assert.ok(model.every(Number.isFinite))
    }
    assert.ok([...scene.vivas].reduce((n,m)=>n+m.bytes,0)<600*1024)
  }
  liberarCarrozas(scene)
  liberarCarrozas(scene)
  assert.equal(scene.vivas.size,0)
  for(let n=1;n<=8;n++){
    const parcial=escenario(n)
    assert.throws(()=>dibujarCarrozas(parcial,[],{...j,carroza:0}),/reserva/)
    assert.equal(parcial.vivas.size,0)
    dibujarCarrozas(parcial,[],j)
    liberarCarrozas(parcial)
    assert.equal(parcial.vivas.size,0)
  }
})
