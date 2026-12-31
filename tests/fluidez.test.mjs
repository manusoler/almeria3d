import test from 'node:test'
import assert from 'node:assert/strict'
import { medirFase, times } from '../tools/tiempos.js'
import { medirRecorrido, textoMedicion } from '../tools/informe-fluidez.mjs'
import { intervaloEn, leerMedicion } from '../tools/leer-fluidez.mjs'
import { etapasCarga, observarPausas, primerDibujo } from '../tools/inicio-fluidez.mjs'

test('Los percentiles de fluidez conservan el orden del recorrido y separan la peor muestra',()=>{
  const rows=Array.from({length:100},(_,i)=>100-i)
  assert.deepEqual(times(rows),{muestras:100,media:50.5,p50:50,p95:95,p99:99,máximo:100,'>33,3':67,'>50':50})
  assert.equal(rows[0],100)
  assert.equal(rows.at(-1),1)
})

test('La carga conserva la primera marca de cada fase y el visor admite informes anteriores',()=>{
  const ajuste={motor:'Software',mapa:'Plano local',trafico:false,calidad:'Fluido',fotogramas:'Ahorro'}
  const r=medirRecorrido(ajuste,nombres)
  const motor={quality:0,width:477,height:268},vista={eye:[1,2,3]}
  for(const ms of [10,70,30010])r.frame(ms-1,ms,motor,vista,22)
  const informe=r.terminar({trafico:[0,1],animacion:[0,3],ciudad:[1,0]},mallas(),1500)
  const leer=()=>leerMedicion(JSON.stringify(informe))
  assert.equal(leer().inicio,undefined)
  const fases=etapasCarga()
  for(const [p,ms] of [[13,30],[51,190],[54,260],[62,570],[80,950]])fases.marcar(p,ms)
  assert.equal(fases.terminar(1500),undefined)
  fases.marcar(81,1200)
  fases.marcar(100,1450)
  const etapasMs=fases.terminar(1500)
  assert.deepEqual(etapasMs,{preparacion:190,ciudad:380,mundo:630,vista:300})
  informe.inicio={etapasMs}
  assert.deepEqual(leer().inicio,informe.inicio)
  const datos={etapasMs,pausas:{cantidad:3,mayorMs:139},primerDibujoMs:106.3}
  informe.inicio=datos
  assert.deepEqual(leer().inicio,datos)
  const tramo=(cantidad=0,mayorMs=0)=>({cantidad,mayorMs})
  const porEtapa={apertura:tramo(1,139),preparacion:tramo(),ciudad:tramo(2,81),mundo:tramo(),vista:tramo()}
  const pausas={...datos.pausas,porEtapa}
  informe.inicio={...datos,pausas}
  assert.deepEqual(leer().inicio,informe.inicio)
  for(const falso of [null,[],{primerDibujoMs:-2},{etapasMs:null},{etapasMs:{...etapasMs,ciudad:380.5}},
    {pausas},{etapasMs,pausas:{...pausas,porEtapa:null}},
    {etapasMs,pausas:{...pausas,porEtapa:{...porEtapa,ciudad:tramo(1,81)}}},
    {etapasMs,pausas:{...pausas,porEtapa:{...porEtapa,apertura:tramo(1,140)}}},
    {etapasMs,pausas:{...pausas,porEtapa:{...porEtapa,vista:undefined}}},
    {etapasMs,pausas:{...pausas,porEtapa:{...porEtapa,ciudad:tramo(2,50)}}},
    {pausas:{cantidad:0,mayorMs:70}},{pausas:{cantidad:1,mayorMs:49}},{pausas:{cantidad:1,mayorMs:1600}}]){
    informe.inicio=falso
    assert.throws(leer,/Faltan datos/)
  }
})

test('El recuento incluye las pausas de carga aún en cola y descarta lo ocurrido al empezar la partida',()=>{
  let guardar,fin=false
  class Observador{
    static supportedEntryTypes=['longtask']
    constructor(fn){guardar=fn}
    observe(options){assert.deepEqual(options,{type:'longtask',buffered:true})}
    takeRecords(){
      return [{startTime:890,duration:190},{startTime:1100,duration:110}]
    }
    disconnect(){fin=true}
  }
  const terminar=observarPausas(Observador)
  guardar({getEntries:()=>[{startTime:11,duration:50},{startTime:80,duration:76}]})
  assert.deepEqual(terminar(1000),{cantidad:2,mayorMs:110})
  assert.ok(fin)
  assert.equal(observarPausas({}),undefined)
  Observador.prototype.observe=()=>{throw Error('Sin soporte')}
  assert.equal(observarPausas(Observador),undefined)
})

test('Cada pausa se cuenta donde empezó aunque el navegador la entregue al acabar la carga',()=>{
  let avisar
  class Observador{
    static supportedEntryTypes=['longtask']
    constructor(fn){avisar=fn}
    observe(){}
    takeRecords(){return [{startTime:710,duration:150},{startTime:900,duration:86}]}
    disconnect(){}
  }
  const etapas=etapasCarga(90)
  const terminar=observarPausas(Observador,etapas)
  avisar({getEntries:()=>[{startTime:15,duration:97}]})
  etapas.marcar(51,250)
  etapas.marcar(62,480)
  etapas.marcar(81,710)
  // Una entrega atrasada alcanza la vista, pero comenzó en el escenario.
  avisar({getEntries:()=>[{startTime:120,duration:50},{startTime:250,duration:112},
    {startTime:395,duration:67},{startTime:620,duration:95}]})
  assert.deepEqual(terminar(810),{cantidad:5,mayorMs:112,porEtapa:{
    apertura:{cantidad:1,mayorMs:97},preparacion:{cantidad:0,mayorMs:0},
    ciudad:{cantidad:2,mayorMs:112},mundo:{cantidad:1,mayorMs:95},vista:{cantidad:1,mayorMs:100}
  }})
  // Si faltan marcas se conserva solo el total, como en informes anteriores.
  const parcial=observarPausas(Observador,etapasCarga(90))
  assert.deepEqual(parcial(810),{cantidad:1,mayorMs:100})
})

test('La tarea que retira la pantalla solo cuenta hasta ese instante',()=>{
  let avisar,cerrar,fin,cola
  class Observador{
    static supportedEntryTypes=['longtask']
    constructor(fn){avisar=fn}
    observe(){}
    takeRecords(){return cola}
    disconnect(){fin=true}
  }
  const etapas=etapasCarga(50)
  for(const [p,ms] of [[51,100],[62,320],[81,480]])etapas.marcar(p,ms)
  const tareas=[{startTime:710,duration:185},{startTime:932,duration:191}]
  for(const enviadas of [0,1,2]){
    fin=false
    const terminar=observarPausas(Observador,etapas)
    const salida=terminar(850,fn=>cerrar=fn)
    assert.equal(fin,false)
    cola=tareas.slice(enviadas)
    avisar({getEntries:()=>tareas.slice(0,enviadas)})
    cerrar()
    assert.ok(fin)
    assert.equal(salida.cantidad,1)
    assert.equal(salida.mayorMs,140)
    assert.deepEqual(salida.porEtapa.vista,{cantidad:1,mayorMs:140})
  }
})

test('El primer dibujo se mide una vez y la pausa devuelve el método original antes de medir la partida',()=>{
  const motor={valor:2,render(x){return this.valor+x}}
  const original=motor.render,tiempos=[]
  const medir=()=>primerDibujo(motor,performance.now(),ms=>tiempos.push(ms))
  medir()
  assert.equal(motor.render(3),5)
  assert.equal(motor.render,original)
  assert.ok(tiempos[0]>=0)
  const cancelar=medir()
  cancelar()
  assert.equal(motor.render(5),7)
  assert.equal(motor.render,original)
  assert.equal(tiempos.length,1)
})

test('El visor recupera los tiempos aunque el resumen recibido esté redondeado y no confunde intervalos contiguos',()=>{
  const ajuste={motor:'Software',mapa:'Plano local',trafico:false,calidad:'Fluido',fotogramas:'Ahorro'}
  const r=medirRecorrido(ajuste,nombres)
  const motor={quality:0,width:477,height:268},vista={eye:new Float32Array([-1,1,2])}
  for(const ms of [0,50,100.001,30100])r.frame(ms-1,ms,motor,vista,22)
  const informe=r.terminar({trafico:[0,1,3],animacion:[0,0,9],ciudad:[1,5,21]},mallas(),1500)
  const leer=()=>leerMedicion(JSON.stringify(informe))
  informe.resumenMs.intervalo['>50']=1
  const medido=leer(),f=medido.finales
  assert.equal(medido.resumenMs.intervalo['>50'],2)
  assert.equal(intervaloEn(f,0),0)
  assert.equal(intervaloEn(f,50),0)
  assert.equal(intervaloEn(f,50.001),1)
  assert.equal(intervaloEn(f,100.00100001),1)
  assert.equal(intervaloEn(f,100.002),2)
  assert.equal(intervaloEn(f,30500),2)
  assert.equal(intervaloEn(f,medido.peor.finMs),medido.peor.indice)
  informe.version=2
  assert.throws(leer,/versión/)
  informe.version=1
  informe.peor.intervaloMs=0
  assert.throws(leer,/Faltan datos/)
  informe.peor.intervaloMs=medido.peor.intervaloMs
  informe.seriesMs.trafico[1]=-1
  assert.throws(leer,/Faltan datos/)
  informe.seriesMs.trafico.pop()
  assert.throws(leer,/Faltan datos/)
  assert.throws(()=>leerMedicion('null'),/versión/)
  assert.throws(()=>leerMedicion('{'),SyntaxError)
})

const nombres=['Fluido','Equilibrado']
const mallas=()=>({bytes:50,peak:96,projection:4,bounds:{bytes:12}})

test('El informe de pausa localiza el máximo sin conservar la cámara ni el medidor de mallas',()=>{
  const ajuste={motor:'Software',calidad:'Automático',trafico:true}
  const r=medirRecorrido(ajuste,nombres)
  const motor={quality:1,width:648,height:364},vista={eye:[1,2,3],persona:'privado'}
  assert.equal(r.iniciado,false)
  assert.equal(r.frame(21,100,motor,vista,19),false)
  assert.equal(r.iniciado,true)
  const trafico=[],animacion=[],ciudad=[]
  for(let i=1;i<=600;i++){
    const final=100+i*50+(i===3?.001:0)
    vista.eye[0]=i
    if(i===3)Object.assign(motor,{quality:0,width:477,height:268})
    if(i===9)Object.assign(motor,{quality:1,width:648,height:364})
    trafico.push(i===3?4:1)
    animacion.push(.28)
    ciudad.push(i===3?14:3)
    assert.equal(r.frame(final-i%6,final,motor,vista,19+i/100),i===600)
  }
  const memoria=mallas()
  const informe=r.terminar({trafico,animacion,ciudad},memoria,654.34)
  vista.eye.fill(0)
  memoria.bounds.bytes=0
  const archivo=JSON.parse(JSON.stringify(informe))
  assert.equal(archivo.cargaMs,654.34)
  assert.equal(archivo.fps,20)
  assert.equal(archivo.duracionMs,30000)
  assert.equal(archivo.resumenMs.intervalo['>50'],1)
  assert.equal(archivo.resumenMs.intervalo.muestras,600)
  assert.deepEqual(archivo.memoriaBytes,{mallas:50,picoMallas:96,proyeccion:4,limites:12})
  assert.deepEqual(archivo.perfiles.map(p=>p.nivel),[1,0,1])
  assert.equal(archivo.minimo.ancho,477)
  assert.deepEqual(archivo.ajustes,ajuste)
  const {indice,finMs,hora,camara}=archivo.peor
  assert.deepEqual(camara,{x:3,y:2,z:3})
  assert.equal(indice,2)
  assert.equal(hora,19.03)
  assert.ok(Math.abs(finMs-150.001)<1e-8)
  const {seriesMs}=archivo
  assert.equal(seriesMs.intervalo[indice],archivo.peor.intervaloMs)
  assert.equal(seriesMs.trafico[indice],4)
  assert.equal(seriesMs.ciudad[indice],14)
  assert.equal(seriesMs.dibujo[indice],3)
  for(const [k,v] of Object.entries(seriesMs))assert.deepEqual(archivo.resumenMs[k],times(v))
  const t=textoMedicion(archivo)
  assert.match(t,/Mínimo · Fluido · 477 × 268/)
  assert.match(t,/2 cambios/)
  assert.match(t,/Dibujo /)
  assert.match(t,/Cámara X 3,0 m, Z 3,0 m/)
})

test('Un cambio de tamaño se cuenta aunque no cambie el perfil y el primero de dos máximos conserva su posición',()=>{
  const r=medirRecorrido({motor:'WebGL 2'},nombres)
  const motor={quality:0,width:812,height:375},vista={eye:[0,1,2]}
  for(let i=0;i<=600;i++){
    if(i===10)motor.width=772
    r.frame(i*50-2,i*50,motor,vista,21.5)
  }
  const serie=Array(600).fill(0)
  const data=r.terminar({trafico:serie,animacion:serie,ciudad:serie},mallas(),1500)
  assert.equal(data.perfiles[1].ms,500)
  assert.equal(data.peor.indice,0)
  assert.equal(data.minimo.ancho,772)
  const t=textoMedicion(data)
  assert.match(t,/1 cambio\n/)
  assert.match(t,/Envío a WebGL/)
  assert.doesNotMatch(t,/Mínimo/)
  assert.throws(()=>r.terminar({trafico:[1]},mallas(),1500),/Faltan muestras de trafico/)
})

test('Los límites de 30 y 20 fps se aplican antes del redondeo',()=>{
  const row=times([1000/30,1000/30+.001,50,50.001])
  assert.equal(row['>33,3'],3)
  assert.equal(row['>50'],1)
  assert.equal(row.máximo,50)
  assert.throws(()=>times([]),/Faltan muestras/)
})

test('El desglose suma los pasos por fotograma, excluye el arranque y deja de medir al terminar',()=>{
  let clock=0
  class Traffic {
    step(dt,rate){clock+=dt;return this.x+=dt*rate}
  }
  const car=new Traffic(),original=Traffic.prototype.step
  car.x=0
  const phase=medirFase(Traffic.prototype,'step',()=>clock)
  assert.equal(car.step(80,2),160)
  phase.frame(false)
  assert.equal(car.step(1,3),163)
  clock+=5
  assert.equal(car.step(2,4),171)
  phase.frame(true)
  phase.frame(true)
  car.step(6,0)
  phase.frame(true)
  assert.deepEqual(phase.stats(),times([3,0,6]))
  assert.deepEqual(phase.stop(),[3,0,6])
  assert.equal(Traffic.prototype.step,original)
  const second=medirFase(Traffic.prototype,'step',()=>clock)
  second.stop()
  assert.equal(Traffic.prototype.step,original)
})
