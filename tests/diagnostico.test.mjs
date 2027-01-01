import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Diagnostics, FrameStats, diagnosticKey, platform } from '../src/diagnostico.js'

function page(type='navigate'){
  const store=new Map()
  const env={
    ALMERIA_VERSION:'123456789abc',
    navigator:{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.2 Mobile/XXXX Safari/604.1 privado'},
    document:{},
    performance:{getEntriesByType:()=>[{type}],now:()=>8723.1234},
    sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
  }
  const renderer={gl:true,width:1356,height:627,quality:0,layerSize:512,meshCount:5,
    meshBytes:5242880,peakBytes:6291456,savedBytes:1048576,groupBytes:524288,drawCalls:122,triangles:4200,
    indexBytes:524288,resources:()=>({bytes:7340032,count:12,targets:5,programs:5,depth:3145728})}
  const sim={player:{x:16.922,z:-163.729},drive:true,car:{},view:2}
  const open=()=>new Diagnostics(()=>({sim,renderer,quality:'auto',pacing:'eco',webp:new Map()}),env)
  return {env,renderer,sim,open,store}
}

test('El navegador se resume por familia y versión sin conservar el agente, el modelo ni el identificador de dispositivo',()=>{
  assert.deepEqual(platform(page().env.navigator),{sistema:'iOS 18.2',navegador:'Safari 18.2'})
  assert.deepEqual(platform({userAgent:'Macintosh Intel Mac OS X 10_15 AppleWebKit Version/18.0 Safari/605.1',maxTouchPoints:5}),
    {sistema:'iPadOS',navegador:'Safari 18.0'})
  assert.deepEqual(platform({userAgent:'Linux; Android 12; oculto Chrome/108.0.5359.61 Safari/537.36'}),
    {sistema:'Android 12',navegador:'Chrome 108.0'})
  assert.equal(platform({userAgent:'iPhone; CPU iPhone OS 17_4 CriOS/120.9.4 Safari/605'}).navegador,'Chrome 120.9')
  assert.deepEqual(platform(),{sistema:'desconocido',navegador:'desconocido'})
})

test('Un corte conserva la última estimación antes de la liberación y la siguiente se renueva tras recuperarse',()=>{
  const {open,renderer,sim,store}=page(),d=open()
  d.save('listo','jugando')
  d.stats.frame(.1,renderer)
  d.save('pérdida WebGL','interrumpida')
  renderer.meshBytes=0
  d.save('contexto devuelto')
  const cut=JSON.parse(d.report()).actual
  assert.equal(cut.mallasMiB,5)
  assert.equal(cut.arranqueMs,8723)
  assert.equal(cut.pérdidas,1)
  assert.equal(cut.zona,'Centro')
  assert.equal(cut.actividad,'coche')
  assert.equal(cut.llamadas,122)
  assert.equal(cut.triángulos,4200)
  assert.equal(cut.texturasMiB,7)
  assert.equal(cut.profundidadMiB,3)
  assert.equal(cut.índicesMiB,.5)
  assert.equal(cut.búferes,10)
  assert.equal(cut.copiasMiB,1)
  renderer.meshBytes=2097152
  sim.drive=false
  sim.room={id:1027,name:'privado'}
  d.save('imagen recuperada','jugando')
  const current=JSON.parse(d.report()).actual
  assert.match(JSON.parse(d.report()).imagen,/sin recargar/)
  assert.equal(current.mallasMiB,2)
  assert.equal(current.recuperaciones,1)
  assert.equal(current.actividad,'interior')
  assert.equal(current.sala,1027)
  assert.doesNotMatch(d.report(),/privado|XXXX|16\.922|163\.729/)
  assert.equal(store.size,1)
  assert.equal(store.has(diagnosticKey),true)
})

test('La zona se toma de la puerta exterior y las actividades no exportan datos de la partida',()=>{
  const {open,sim}=page(),d=open()
  sim.drive=false
  sim.outside=sim.player
  sim.player={x:8500,z:-700}
  sim.room={id:345,title:'privado'}
  sim.roomState={playing:true}
  const details=d.save('entrada al interior')
  assert.equal(details.zona,'Centro')
  assert.equal(details.actividad,'música')
  sim.roomState={practica:{}}
  sim.room.juego={modo:'dardos'}
  assert.equal(d.save().actividad,'dardos')
  sim.room.juego.modo='privado'
  assert.equal(d.save().actividad,'práctica')
  sim.room=sim.roomState=null
  for(const [key,value] of [['ride','noria'],['kart','kart'],['bike','bicicleta'],['scooter','patinete'],['rayuela','rayuela']]){
    sim[key]={name:'privado'}
    assert.equal(d.save().actividad,value)
    sim[key]=null
  }
  assert.doesNotMatch(d.report(),/privado|8500/)
})

test('La ventana de fotogramas se reutiliza y el p95 se calcula por rango más próximo',()=>{
  const stats=new FrameStats()
  assert.deepEqual(stats.read(),{})
  for(let i=0;i<5000;i++)stats.frame(1,{})
  for(let i=1;i<=180;i++)stats.frame(i/1000,{drawCalls:i,triangles:i*3,shadowCalls:i%2?i:0})
  const m=stats.read()
  assert.equal(m.muestras,180)
  assert.equal(m.p95Ms,171)
  assert.equal(m.máximoMs,180)
  assert.ok(Math.abs(m.fps-1000/90.5)<.00001)
  assert.equal(m.másDe100Ms,80)
  assert.equal(m.llamadas,90.5)
  assert.equal(m.actualizacionesSombras,90)
  assert.equal(m.llamadasPorSombra,90)
  assert.equal(m.triángulos,271.5)
})

test('Dos recargas sin señal de salida ofrecen el inicio protegido. Ni una recarga con salida ni el historial se atribuyen a un cierre',()=>{
  const {open,env}=page('reload')
  let d=open()
  assert.ok(!d.unexpected)
  d.save('listo','jugando')
  d=open()
  assert.ok(d.unexpected && !d.protect)
  d=open()
  assert.ok(d.unexpected && d.protect)
  assert.match(JSON.parse(d.report()).lectura,/Causa desconocida/)
  d.save('salida','salida')
  d=open()
  assert.ok(!d.unexpected && !d.protect)
  d.save('oculto','oculta')
  d.save('salida','en caché')
  d=open()
  assert.ok(!d.unexpected)
  d.save('reintento solicitado')
  assert.ok(!open().unexpected)
  env.performance.getEntriesByType=()=>[{type:'back_forward'}]
  assert.ok(!open().unexpected)
  env.document.wasDiscarded=true
  assert.ok(open().unexpected)
})

test('El informe sólo repite campos y etiquetas conocidos, con espacio acotado y sin depender de un almacén',()=>{
  const {open,env,store}=page()
  for(const value of ['{','a'.repeat(5000),'null','[]','{"versión":"privado"}']){
    store.set(diagnosticKey,value)
    assert.equal(open().previous,undefined)
  }
  store.set(diagnosticKey,JSON.stringify({versión:'desarrollo',estado:'jugando',llamadas:'privado',
    zona:'privado',sistema:'privado',nombre:'privado',sucesos:[[2,'privado'],[3,'oculto','privado']]}))
  const d=open()
  for(let i=0;i<100;i++){d.save('privado');d.save('oculto');d.save('visible')}
  assert.equal(d.info.sucesos.length,12)
  assert.doesNotMatch(d.report(),/privado/)
  assert.ok(store.get(diagnosticKey).length<=4096)
  assert.deepEqual(JSON.parse(d.report()).anterior.sucesos,[[3,'oculto']])
  env.sessionStorage.setItem=()=>{throw Error('cuota')}
  assert.ok(open().report())
  Object.defineProperty(env,'sessionStorage',{get:()=>{throw Error('bloqueado')}})
  assert.ok(open().report())
  const err=new Diagnostics(()=>{throw Error('fallo de montaje privado')},env)
  assert.doesNotMatch(err.report(),/privado/)
})

test('Se distingue una recarga solicitada desde el juego de un descarte y de una pestaña duplicada',()=>{
  const {open,env}=page('reload')
  let d=open()
  d.save('reintento solicitado')
  d.save('salida','salida')
  d=open()
  assert.match(JSON.parse(d.report()).lectura,/solicitada en el juego/)
  env.document.wasDiscarded=true
  d=open()
  assert.match(JSON.parse(d.report()).lectura,/descartó la página/)
  env.opener={}
  env.performance.getEntriesByType=()=>[{type:'navigate'}]
  assert.equal(open().previous,undefined)
})

test('Una reapertura solicitada por software se reconoce incluso con pagehide posterior',()=>{
  const {open,renderer}=page()
  const d=open()
  d.save('pérdida WebGL','interrumpida')
  d.save('software solicitado')
  d.save('salida','salida')
  renderer.gl=null
  const report=JSON.parse(open().report())
  assert.match(report.lectura,/por software solicitada/)
  assert.equal(report.actual.interrupciones,0)
  assert.equal(report.anterior.pérdidas,1)
})

test('Los fallos registran sólo el tipo conocido, aunque el nombre del error no se pueda consultar',()=>{
  const d=page().open()
  d.save('error de script',null,new TypeError('privado'))
  d.save('promesa rechazada',null,{name:'privado'})
  d.save('reconstrucción fallida',null,{get name(){throw Error('privado')}})
  const report=d.report()
  assert.match(report,/TypeError/)
  assert.doesNotMatch(report,/privado/)
})
