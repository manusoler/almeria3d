import test from 'node:test'
import assert from 'node:assert/strict'
import { comparar, leerConsumo } from '../tools/comparar-consumo.mjs'

const arrival=(arranqueMs,motor='WebGL 2')=>({inicio:'coche',plano:'real',motor,gráficos:'auto',arranqueMs,
  ancho:1280,alto:720,capasPx:512,chromium:{procesos:7,leídos:7,pssLeídaMiB:800}})
const route=(table,mirrors=true)=>({profile:'Fluido',mirrors,table:table.map(tramo=>({tramo,p95:3}))})

test('compara medianas de pasadas completas y muestra si se solapan sus intervalos',()=>{
  const base=[50,350,90,120].map(n=>arrival(n)),actual=[80,82,61].map(n=>arrival(n))
  const rows=comparar(base,actual).resultados
  const get=k=>rows.find(r=>r.medida===k)
  assert.deepEqual(get('arranqueMs').antes,{mín:50,mediana:105,máx:350})
  assert.equal(get('arranqueMs').diferencia,-25)
  assert.equal(get('arranqueMs').cambio,'se solapan')
  assert.equal(get('pssMiB').cambio,'igual')
  actual[1].chromium.leídos--
  assert.ok(!comparar(base,actual).resultados.some(r=>r.medida==='pssMiB'))
})

test('separa la memoria de regreso de la memoria máxima y de la que queda sin ciudad',()=>{
  const memory=n=>({plano:'real',memoria:[{etapa:'Calle 2',pico:150+n,mallas:120},
    {etapa:'Regreso 2',pico:150+n,mallas:80-n},{etapa:'Sin ciudad',pico:150+n,mallas:10}],
    carga:[{ms:30}],visitas:[{p95:100}]})
  const {resultados}=comparar([memory(0)],[memory(3)])
  assert.equal(resultados.find(x=>x.medida==='regresoMiB').cambio,'baja')
  assert.equal(resultados.find(x=>x.medida==='picoMallasMiB').cambio,'sube')
  assert.equal(resultados.find(x=>x.medida==='sinCiudadMiB').después.mediana,10)
  assert.throws(()=>comparar([memory(0)],[{...memory(3),plano:'local'}]),/distintos/)
})

test('rechaza mezclar motores, trayectos, capturas, reflejos o gráficos',()=>{
  const street={motor:'WebGL 2',modo:'Estable',captura:false,aPieMetros:21,recorridoMetros:307,
    escritorio:false,ligero:false,pérdidas:0,memoria:{trasRecoger:{jsMiB:161}}}
  for(const other of [{modo:'Automático'},{captura:true},{aPieMetros:0},{ligero:true},{pérdidas:2},{cabina:true}]){
    assert.throws(()=>comparar([street],[{...street,...other}]),/distintos/)
  }
  assert.throws(()=>comparar([arrival(60)],[arrival(60,'software')]),/distintos/)
  for(const other of [route(['Total'],false),route(['Centro','Total'])])
    assert.throws(()=>comparar([route(['Total'])],[other]),/distintos/)
  assert.throws(()=>comparar([{}],[arrival(20)]),/JSON/)
})

test('separa la vuelta de la plaza de la siguiente y distingue la recogida de basura de la llegada',()=>{
  const lap=(pasada,jsMiB)=>({pasada,natural:true,cabina:true,recorridoMetros:307,
    motor:'WebGL 2',modo:'Automático',resolución:[844,390],memoria:{llegada:{jsMiB}}})
  const file=rows=>leerConsumo(rows.map(x=>JSON.stringify(x)).join('\n')+'\n')
  const a=file([lap(1,111),lap(2,170)]),b=file([lap(1,122),lap(2,128)])
  const c=comparar([a],[b])
  assert.deepEqual(c.pasadas,[1,1])
  assert.equal(c.resultados.find(x=>x.medida==='Vuelta 1 · jsMiB').diferencia,11)
  assert.equal(c.resultados.find(x=>x.medida==='Vuelta 2 · jsMiB').diferencia,-42)
  assert.equal(c.resultados.find(x=>x.medida==='Vuelta 1 · píxeles').antes.mediana,844*390)
  assert.throws(()=>comparar([a],[[...b,lap(3,126)]]),/distintos/)
  assert.throws(()=>comparar([a],[[b[0],lap(3,126)]]),/saltos/)
  assert.throws(()=>comparar([a],[[b[0],{...b[1],cabina:false}]]),/distintos/)
  const gc={...a[0],natural:false,memoria:{trasRecoger:{jsMiB:83}}}
  assert.throws(()=>comparar([a[0]],[gc]),/distintos/)
  assert.throws(()=>leerConsumo('{"pasada":1}\n{"pasada":2'),SyntaxError)
})

test('El recorrido agrupa los intervalos de cada vuelta y separa las pausas de llegada',()=>{
  const stop=(lugar,intervalosMs,llamadas)=>({vuelta:1,lugar,intervalosMs,muestras:intervalosMs.length,
    llamadas,máximoAlLlegarMs:510,pausasAlLlegar:3,errorGL:0,fallos:0})
  const a=[stop('Paseo',Array(19).fill(10),100),stop('Regreso',[120],300),
    {recorrido:[['Paseo',6],['Regreso',2]],vueltas:1,motor:'WebGL 2',soloRuta:true}]
  const rows=comparar([a],[leerConsumo(a.map(row=>JSON.stringify(row)).join('\n'))]).resultados
  const value=name=>rows.find(r=>r.medida==='Vuelta 1 · '+name).antes.mediana
  assert.equal(value('llamadas'),110)
  assert.equal(value('fps'),20000/310)
  assert.equal(value('p95Ms'),10)
  assert.equal(value('máximoMs'),120)
  assert.equal(value('másDe100Ms'),1)
  assert.equal(value('máximoAlLlegarMs'),510)
  assert.equal(value('pausasAlLlegar'),6)
  assert.throws(()=>comparar([a],[a.slice(1)]),/incompleto/)
  assert.throws(()=>comparar([a],[a.slice(0,-1)]))
  assert.throws(()=>comparar([a],[[a[1],a[0],a[2]]]),/Paradas/)
  assert.throws(()=>comparar([a],[[{...a[0],muestras:20},a[1],a[2]]]),/intervalos/)
  assert.throws(()=>comparar([a],[[a[0],a[1],{...a[2],natural:true}]]),/distintos/)
})
