import test from 'node:test'
import assert from 'node:assert/strict'
import { Agenda,claveAgenda,diaAlmeria,misionDelDia,rotuloDia } from '../src/agenda.js'
import { distintivos,laminas,misiones,porLamina } from '../src/misiones.js'

const inicio=diaAlmeria(Date.UTC(2026,11,28,12))
const memoria=()=>({
  getItem(clave){assert.equal(clave,claveAgenda);return this.valor??null},
  setItem(clave,valor){assert.equal(clave,claveAgenda);this.valor=valor}
})

test('Hoy en Almería cambia a medianoche peninsular incluso al adelantar y atrasar el reloj',()=>{
  const dia=fecha=>diaAlmeria(Date.parse(fecha+'Z'))
  for(const [antes,despues] of [
    ['2026-03-28T22:59:59.999','2026-03-29T21:59:59.999'],
    ['2026-10-24T21:59:59.999','2026-10-25T22:59:59.999']
  ]){
    const primero=dia(antes)
    assert.equal(diaAlmeria(Date.parse(antes+'Z')+1),primero+1)
    assert.equal(dia(despues),primero+1)
    assert.equal(diaAlmeria(Date.parse(despues+'Z')+1),primero+2)
  }
  assert.equal(dia('2026-10-25T00:30'),dia('2026-10-25T01:30'))
  assert.match(rotuloDia(dia('2026-12-31T23:00')),/1 de enero/)
})

test('La selección diaria recorre todas las postales, también antes del estreno',()=>{
  const ids=new Set(misiones.map(m=>m.id))
  assert.equal(misiones.length,65)
  assert.equal(ids.size,misiones.length)
  assert.equal(Math.ceil(misiones.length/porLamina),laminas.length)
  assert.equal(new Set(misiones.map(m=>m.imagen)).size,misiones.length)
  for(const desde of [inicio-107,inicio,inicio+201]){
    const ciclo=misiones.map((_,i)=>misionDelDia(desde+i).id)
    assert.deepEqual(new Set(ciclo),ids)
    assert.equal(misionDelDia(desde+misiones.length).id,ciclo[0])
  }
  for(const m of misiones){
    assert.ok(m.dato && m.titulo && m.postal && m.historia && m.min<=7)
    for(const pasos of [m.pasos,m.local?.pasos].filter(Boolean)){
      assert.ok(pasos.length>=2 && pasos.length<=3 && pasos[0].plan)
      for(const p of pasos)if(p.tipo==='elegir' && p.respuesta!=null)assert.ok(p.opciones[p.respuesta] && p.pista)
    }
  }
})

test('Al retomar se conservan el paso y la salida, una segunda pestaña no rebobina ni duplica el día',()=>{
  const store=memoria(),a=new Agenda(inicio,store),b=new Agenda(inicio,store)
  a.guardar({activa:true,paso:1,salida:true})
  b.guardar({paso:0})
  assert.equal(b.hoy.paso,1)
  assert.ok(b.hoy.activa && b.hoy.salida)
  b.guardar({activa:false})
  const c=new Agenda(inicio,store)
  assert.ok(!c.hoy.activa && c.hoy.salida)
  c.guardar({activa:true})
  c.guardar({},true)
  a.guardar({activa:true})
  b.guardar({},true)
  assert.ok(a.completa && !a.hoy.activa)
  assert.equal(b.dias.size,1)
  const d=new Agenda(inicio+1,store)
  assert.ok(!d.completa && !d.hoy.activa && !d.hoy.salida)
  assert.equal(d.hoy.paso,0)
  assert.ok(d.postales.has(misionDelDia(inicio).id))
})

test('Los días sueltos suman y saltarse un ciclo nunca ofrece un encargo superado',()=>{
  const store=memoria()
  for(let i=0;i<50;i++){
    const a=new Agenda(inicio+misiones.length*i,store)
    assert.ok(!a.completa)
    a.guardar({},true)
    assert.equal(a.dias.size,i+1)
    assert.equal(a.postales.size,i+1)
  }
  assert.deepEqual(distintivos.map(([meta])=>meta),[7,15,30,50])
})

test('Una destacada y tantas opcionales como se quiera, incluso después de cerrar el juego',()=>{
  const store=memoria()
  let a=new Agenda(inicio,store)
  assert.equal(a.destacada,'americano')
  assert.equal(a.siguiente().id,'taxi')
  a.avisos(false)
  for(let n=0;n<misiones.length;n++){
    const id=a.hoy.id
    assert.ok(!a.postales.has(id))
    assert.ok(a.guardar({},true))
    a=new Agenda(inicio,store)
    assert.equal(a.destacada,'americano')
    assert.equal(a.dias.size,1)
    assert.equal(a.logros,n+1)
    assert.ok(!a.sugerencias && a.completa && !a.elegir('americano'))
    assert.equal(a.hoy.id,id)
    if(n+1<misiones.length)assert.ok(a.elegir(a.siguiente().id))
  }
  assert.ok(a.agotada && !a.siguiente())
  a.cambiar(inicio+1)
  assert.ok(a.completa && !a.siguiente() && !a.guardar({},true))
  assert.equal(a.dias.size,1)
  a.avisos(true)
  assert.ok(new Agenda(inicio+1,store).sugerencias)
})

test('Las opcionales no se repiten al llegar su fecha y las pausas guardan cada paso por separado',()=>{
  const store=memoria()
  const a=new Agenda(inicio,store)
  a.guardar({activa:true,paso:1})
  assert.ok(!a.elegir('taxi'))
  a.guardar({activa:false})
  assert.ok(a.elegir('taxi'))
  assert.equal(a.hoy.paso,0)
  a.guardar({paso:1})
  a.guardar({},true)
  const b=new Agenda(inicio,store)
  assert.ok(b.completa && b.elegir(b.destacada))
  assert.equal(b.hoy.paso,1)
  b.guardar({},true)
  const c=new Agenda(inicio+1,store)
  assert.ok(!c.completa && !c.postales.has(c.hoy.id))
  assert.equal(c.pausadas.size,0)
  assert.ok(!c.elegir('taxi'))
  assert.equal(c.destacada,c.hoy.id)
})

test('Una pestaña desactualizada no completa la siguiente misión y los avisos se comparten',()=>{
  const store=memoria(),a=new Agenda(inicio,store),b=new Agenda(inicio,store)
  a.guardar({},true)
  a.elegir('piano')
  a.avisos(false)
  assert.ok(!b.guardar({},true))
  assert.ok(!b.sugerencias && !b.completa)
  assert.equal(b.hoy.id,'piano')
  assert.equal(b.postales.size,1)
  assert.equal(new Agenda(inicio,store).hoy.id,'piano')
})

test('Las partidas de 30 postales conservan premios, sombrilla y misión en curso',()=>{
  const store=memoria()
  const dias=Array.from({length:50},(_,i)=>[inicio-49+i,'sombrilla'])
  store.valor=JSON.stringify({dias,hoy:{dia:inicio,id:'sombrilla',paso:1,color:2}})
  const a=new Agenda(inicio,store)
  assert.ok(a.completa && a.sugerencias)
  assert.deepEqual(a.sombra,{dia:inicio,color:2})
  assert.equal(a.logros,50)
  assert.equal(a.postales.size,1)
  store.valor=JSON.stringify({dias,hoy:{dia:inicio+1,id:'indalo',paso:1,activa:true}})
  const b=new Agenda(inicio+1,store)
  assert.equal(b.hoy.id,'indalo')
  assert.ok(b.hoy.activa && !b.completa && !b.sombra)
})

test('Un álbum de sesenta ofrece solo los nuevos encargos, también después de recargar',()=>{
  const store=memoria()
  const antiguas=misiones.slice(0,60).map(m=>m.id)
  const faltan=new Set(misiones.slice(60).map(m=>m.id))
  store.valor=JSON.stringify({postales:antiguas})
  const a=new Agenda(inicio,store)
  assert.deepEqual([...a.postales],antiguas)
  while(faltan.size){
    if(a.completa)assert.ok(a.elegir(a.siguiente().id))
    assert.ok(faltan.delete(a.hoy.id))
    assert.ok(a.guardar({},true))
    for(const id of antiguas)assert.ok(!a.elegir(id))
  }
  const b=new Agenda(inicio+1,store)
  assert.ok(b.agotada && !b.siguiente())
})

test('Las entradas dañadas se ignoran y es posible jugar con el almacenamiento bloqueado',()=>{
  const store=memoria(),id=misionDelDia(inicio).id
  for(const valor of ['','{','null','[]',JSON.stringify({dias:[null,[],[1e18,id],[inicio,'?']],
    hoy:{dia:inicio,id,paso:77,activa:true}})]){
    store.valor=valor
    const a=new Agenda(inicio,store)
    assert.ok(!a.hoy.activa && !a.completa)
    assert.equal(a.postales.size,0)
  }
  const falla=()=>{throw Error('Bloqueado')}
  const a=new Agenda(inicio,{getItem:falla,setItem:falla})
  a.guardar({activa:true})
  assert.ok(a.sinGuardar && a.hoy.activa)
  a.guardar({},true)
  assert.ok(a.completa)
  a.cambiar(inicio+1)
  assert.ok(a.postales.has(id) && !a.completa)
})
