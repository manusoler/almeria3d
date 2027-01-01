import test from 'node:test'
import assert from 'node:assert/strict'
import { places,destination } from '../src/almeria.js'
import { distance } from '../src/math.js'
import { Occlusion } from '../src/occlusion.js'
import { Simulation } from '../src/simulation.js'
import { newRequests,tileRequests } from '../src/world.js'

// Azar repetible para las secuencias.
const azar=seed=>()=>(seed=(seed*1664525+1013904223)>>>0)/2**32

test('La tabla de oclusión se conserva con el ojo quieto y da lo mismo que rehecha',()=>{
  const r=azar(7),land={base:()=>0}
  const finca=()=>{
    const cx=(r()-.5)*160,cz=(r()-.5)*160,w=4+r()*9,h=4+r()*9
    return {cx,cz,height:6+r()*14,points:[[cx-w,cz-h],[cx+w,cz-h],[cx+w,cz+h],[cx-w,cz+h]]}
  }
  const listas=Array.from({length:9},()=>Array.from({length:14},finca))
  const cajas=Array.from({length:60},()=>[(r()-.5)*300,2+r()*6,(r()-.5)*300,2+r()*8,2+r()*5,2+r()*8])
  const oc=new Occlusion(land)
  let hechas=0
  const cover=oc.cover
  oc.cover=function(b){hechas++;return cover.call(this,b)}
  const pasada=(o,ojo,elegidas)=>{
    o.start(ojo)
    for(const i of elegidas)o.blockers(listas[i])
    const lista=cajas.map((box,i)=>({box,cast:i%3===0}))
    o.filter(lista)
    return lista
  }
  const todas=[0,1,2,3,4,5,6,7,8]
  // [ojo, listas que llegan, tablas que se esperan rehacer]
  const pasos=[
    [[3,1.7,-2],todas,9],
    [[3,1.7,-2],todas,0],
    [[3,1.7,-2],todas,0],
    // La cámara gira: llegan otras teselas, en otro orden o en menor número.
    [[3,1.7,-2],[0,1,2,3],4],
    [[3,1.7,-2],[0,1,2,3],0],
    [[3,1.7,-2],[0,1,2,3,4,5],2],
    [[3,1.7,-2],[0,1,5,3,4],5],
    [[3,1.7,-2],[0,1,5,3,4],0],
    [[3,1.7,-2],[],0],
    [[3,1.7,-2],[],0],
    [[3,1.7,-2],todas,9],
    // Un milímetro, la altura o la cámara de otra vista rehacen la tabla.
    [[3.001,1.7,-2],todas,9],
    [[3.001,1.9,-2],todas,9],
    [[3.001,1.9,-2],todas,0],
    [[-40,6,25],[2,3,4],3],
    [[3.001,1.9,-2],todas,9],
    [[3.001,1.9,-2],todas,0]
  ]
  let ocultas=0
  for(const [n,[ojo,elegidas,esperadas]] of pasos.entries()){
    hechas=0
    // El dibujo entrega un vector nuevo en cada fotograma.
    const lista=pasada(oc,[...ojo],elegidas)
    assert.equal(hechas,esperadas,'paso '+n)
    const nueva=new Occlusion(land),referencia=pasada(nueva,ojo,elegidas)
    assert.deepEqual(lista,referencia,'paso '+n)
    assert.equal(oc.active,nueva.active)
    assert.deepEqual(oc.depth,nueva.depth)
    if(oc.active){
      // Solo cuentan las celdas cubiertas: las demás conservan restos.
      for(let i=0;i<oc.depth.length;i++)if(oc.depth[i]<Infinity){
        assert.equal(oc.above[i],nueva.above[i])
        assert.equal(oc.below[i],nueva.below[i])
      }
    }
    ocultas+=cajas.length-lista.length+lista.filter(o=>o.hidden).length
  }
  assert.ok(ocultas>20)
  // Una pasada interrumpida antes de filtrar no deja una tabla a medias.
  oc.start([9,2,9]);oc.blockers(listas[0])
  const lista=pasada(oc,[9,2,9],[0,1]),referencia=pasada(new Occlusion(land),[9,2,9],[0,1])
  assert.deepEqual(lista,referencia)
})

test('Las peticiones de teselas se conservan con la cámara quieta y siguen a lo construido',()=>{
  const r=azar(21)
  const campos=list=>list.map(({x,z,dist,lod,goal,old,behind,close,priority})=>({x,z,dist,lod,goal,old,behind,close,priority}))
  const cache=new Map(),memo=newRequests()
  const clave=(x,z)=>x+z*65536
  // ex, ez, dx, dz, alcance, corte, far, near, aérea, altitud, foto, carga
  const calle=[12.5,-40.25,30,-8,520,.42,520,150,false,0,false,false]
  const con=(base,cambios)=>base.map((v,i)=>i in cambios?cambios[i]:v)
  const vistas=[
    calle,calle,calle,calle,
    con(calle,{2:29.9}),con(calle,{2:29.9}),
    con(calle,{0:12.51}),con(calle,{0:12.51}),
    // Otro perfil, otro tamaño de lienzo, una captura y la pantalla de carga.
    con(calle,{6:330,7:90,4:330}),con(calle,{6:330,7:90,4:330}),
    con(calle,{5:.5}),con(calle,{10:true}),con(calle,{11:true}),con(calle,{11:true}),
    // La vista aérea y la cámara de otra vista intercaladas.
    [300,900,0,-120,700,-1,520,150,true,180,false,false],
    [300,900,0,-120,700,-1,520,150,true,180,false,false],
    [300,900,0,-120,700,-1,520,150,true,260,false,false],
    calle,[-800,300,-5,22,520,.42,520,150,false,0,false,false],calle,calle
  ]
  let reusadas=0,reordenadas=0
  for(const [n,v] of vistas.entries()){
    const antes=memo.list,orden=antes && [...antes]
    const lista=tileRequests(memo,cache,...v)
    const referencia=tileRequests(newRequests(),cache,...v)
    assert.ok(lista.length>20,'vista '+n)
    assert.deepEqual(campos(lista),campos(referencia),'vista '+n)
    for(let i=0;i<lista.length;i++)assert.equal(lista[i].old,referencia[i].old)
    if(lista===antes){
      reusadas++
      if(lista.some((q,i)=>q!==orden[i]))reordenadas++
    }
    // Entre fotogramas se construyen, mejoran y descartan teselas.
    for(let i=0;i<7;i++){
      const q=lista[Math.floor(r()*lista.length)],k=clave(q.x,q.z)
      if(r()<.2)cache.delete(k)
      else cache.set(k,{lod:Math.floor(r()*3)})
    }
  }
  assert.equal(reusadas,9)
  // Al terminar una tesela cercana deja de ser urgente y cambia de sitio.
  assert.ok(reordenadas>0)
  // Otra ciudad estrena mundo y, con él, memoria.
  assert.equal(newRequests().list,null)
})

test('El descubrimiento de lugares se mira cada 0,21 s y al momento tras un salto',()=>{
  const eventos=[]
  let consultas=0
  const s=Object.create(Simulation.prototype)
  Object.assign(s,{city:{entrances:new Map()},room:null,routeWait:0,planHere:null,streetTimer:1e9,drive:false,
    walker:{x:0,z:0,yaw:0,onDeck:false},car:{},goal:null,found:new Set(),placeTimer:0,placeAt:[Infinity,Infinity],
    event:(name,place)=>eventos.push([name,place.id])})
  const resolve=s.resolve
  s.resolve=function(p){consultas++;return resolve.call(this,p)}
  // La referencia mira todos los lugares en cada fotograma.
  const visto=new Map()
  let t=0
  const mirar=()=>{
    const p=[s.walker.x,s.walker.z]
    for(const place of places){
      if(visto.has(place.id))continue
      if(distance(p,place.p)<45 || place.access && distance(p,destination(place,false))<40)visto.set(place.id,t)
    }
  }
  const hallado=new Map()
  const paso=dt=>{
    t+=dt
    mirar()
    s.navigation(dt)
    for(const id of s.found)if(!hallado.has(id))hallado.set(id,t)
  }
  // De pie en la Puerta de Purchena: el primer paso ya descubre la plaza.
  Object.assign(s.walker,{x:places[2].p[0],z:places[2].p[1]})
  paso(1/60)
  assert.ok(s.found.has(2))
  assert.equal(consultas,places.length)
  consultas=0
  for(let i=0;i<600;i++)paso(1/60)
  // Diez segundos quieto: 600 fotogramas y 46 repasos de los pendientes.
  const pendientes=places.length-s.found.size
  assert.equal(consultas,46*pendientes)
  // A pie, en coche rápido y con otra tasa de fotogramas hacia el Paseo.
  for(const [v,fps,id] of [[1.6,60,6],[30,60,3],[12,20,7],[3,144,8]]){
    const [x,z]=places[id].p
    Object.assign(s.walker,{x:x+55,z})
    for(let i=0;i<fps*12;i++){
      const u=x-s.walker.x,w=z-s.walker.z,d=Math.hypot(u,w)
      if(d>.5){s.walker.x+=u/d*v/fps;s.walker.z+=w/d*v/fps}
      paso(1/fps)
    }
    assert.ok(s.found.has(id))
  }
  // Un viaje a otro barrio se atiende en el mismo paso.
  for(const id of [0,9,4,11]){
    Object.assign(s.walker,{x:places[id].p[0],z:places[id].p[1]})
    const antes=consultas
    paso(1/60)
    assert.ok(s.found.has(id))
    assert.ok(consultas>antes)
  }
  for(let i=0;i<30;i++)paso(1/60)
  // Los mismos lugares que mirando cada fotograma, y nunca antes ni más
  // de 0,21 s después.
  assert.deepEqual([...s.found].sort(),[...visto.keys()].sort())
  for(const [id,cuando] of hallado){
    assert.ok(cuando>=visto.get(id)-1e-9)
    assert.ok(cuando-visto.get(id)<=.21+1/20+1e-9,places[id].name)
  }
  assert.deepEqual(eventos.map(e=>e[1]),[...s.found])
  assert.ok(eventos.every(e=>e[0]==='discover'))
  // Dentro de un interior no se mira.
  s.room={}
  const antes=consultas
  paso(1)
  assert.equal(consultas,antes)
})
