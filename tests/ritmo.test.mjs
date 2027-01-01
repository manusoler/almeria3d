import test from 'node:test'
import assert from 'node:assert/strict'
import { FramePacer, inMotion } from '../src/ritmo.js'

// Ritmo con un número entero de refrescos donde el límite no divide la
// frecuencia. A 75 Hz se conserva la media de 60 con el reparto anterior.
const regular={
  auto:{90:45,144:48,165:55},
  60:{90:45,144:48,165:55},
  eco:{50:25,75:25,144:28.8,165:27.5}
}

// Refrescos que separan dibujos consecutivos, con fluctuación del reloj y
// sin aviso en los refrescos de lost.
function cadence(hz,mode,{seconds=20,from=1,jitter=.3,lost=()=>false,active=true}={}){
  const pace=new FramePacer(),steps=[]
  let seed=12345,last=-1
  for(let i=0;i<seconds*hz;i++){
    seed=(seed*1103515245+12345)%2147483648
    if(lost(i))continue
    const now=1000*i/hz+jitter*(2*seed/2147483648-1)
    if(!pace.due(now,mode,active))continue
    // La estimación necesita una ventana de intervalos.
    if(last>=from*hz)steps.push(i-last)
    last=i
  }
  return {pace,steps}
}

test('Los límites siguen el reloj de la pantalla y respetan el tiempo simulado',()=>{
  for(const hz of [30,50,59.94,60,75,90,120,144,165,240]){
    for(const [mode,limit] of [['auto',60],['eco',30],['60',60],['free',Infinity]]){
      const pace=new FramePacer()
      let frames=0,last=0,seconds=0
      for(let i=0;i<30*hz;i++){
        const now=Math.round(10000*i/hz)/10
        if(!pace.due(now,mode,true))continue
        seconds+=(now-last)/1000
        last=now;frames++
      }
      const rate=regular[mode]?.[hz]
      // Hasta medir la pantalla se reparten los plazos como antes.
      assert.ok(Math.abs(frames-30*(rate ?? Math.min(hz,limit)))<(rate?8:2),hz+' Hz, '+mode+', '+frames+' fotogramas')
      assert.ok(Math.abs(30-seconds)<.06)
    }
  }
})

test('Un reloj redondeado a 60, 90 o 120 Hz no alterna intervalos cortos y largos',()=>{
  for(const [period,mode,limit] of [[16.666,'eco',30],[11.111,'eco',30],[8.333,'eco',30],[8.333,'auto',60]]){
    const pace=new FramePacer()
    let last=0,frames=0,irregular=0
    for(let i=0;i*period<60000;i++){
      const now=Math.round(10*i*period)/10
      if(!pace.due(now,mode,true))continue
      if(frames && Math.abs(now-last-1000/limit)>1)irregular++
      last=now
      frames++
    }
    // El adelanto acumulado solo justifica esperar una vez un refresco más.
    assert.ok(irregular<=1,period+' ms, '+mode+', '+irregular+' intervalos irregulares')
    assert.ok(Math.abs(frames-60*limit)<=1)
  }
})

test('Con fluctuación de 0,3 ms los dibujos se separan siempre los mismos refrescos',()=>{
  for(const [hz,mode,every] of [[60,'auto',1],[90,'auto',2],[120,'auto',2],[144,'auto',3],[165,'auto',3],
    [60,'eco',2],[90,'eco',3],[120,'eco',4],[144,'eco',5],[165,'eco',6],[144,'60',3]]){
    const {pace,steps}=cadence(hz,mode)
    assert.ok(Math.abs(steps.length-19*hz/every)<3)
    assert.ok(steps.every(n=>n===every),hz+' Hz, '+mode+': '+[...new Set(steps)])
    // Nunca bastante por encima del límite pedido.
    assert.ok(Math.abs(pace.limit-hz/every)<hz/every*.03,hz+' Hz, '+mode+', '+pace.limit)
    assert.ok(pace.limit<=(mode==='eco'?30:60)*1.05)
  }
})

test('El reposo a 15 fps también cuenta refrescos enteros',()=>{
  for(const [hz,every] of [[60,4],[90,6],[144,10],[165,11]]){
    const {pace,steps}=cadence(hz,'eco',{active:false,from:7})
    assert.equal(pace.idle,true)
    assert.ok(Math.abs(steps.length-13*hz/every)<3)
    assert.ok(steps.every(n=>n===every),hz+' Hz: '+[...new Set(steps)])
  }
})

test('Un fotograma perdido retrasa un dibujo sin desordenar los siguientes',()=>{
  for(const [hz,every] of [[90,2],[144,3],[165,3]]){
    const {steps}=cadence(hz,'auto',{lost:i=>i%211===0})
    const late=steps.filter(n=>n!==every)
    assert.ok(late.every(n=>n===every+1),hz+' Hz: '+[...new Set(steps)])
    assert.ok(late.length<=Math.ceil(20*hz/211))
  }
  // Donde el límite divide la frecuencia se mantiene el reparto anterior,
  // que recupera el plazo en el dibujo siguiente.
  for(const [hz,every] of [[60,1],[120,2]]){
    const {steps}=cadence(hz,'auto',{lost:i=>i%211===0})
    const lost=Math.ceil(20*hz/211)
    assert.ok(steps.filter(n=>n!==every).length<=2*lost,hz+' Hz')
    assert.ok(Math.abs(steps.length-19*hz/every)<lost+3)
  }
})

test('La frecuencia estimada ignora pausas, tirones y dibujos que ocupan dos refrescos',()=>{
  const pace=new FramePacer()
  let now=0
  const run=(count,gap)=>{for(let i=0;i<count;i++)pace.due(now+=typeof gap==='function'?gap(i):gap,'auto',true)}
  run(70,1000/144)
  assert.ok(Math.abs(pace.hz-144)<1)
  assert.equal(pace.every,3)
  // Pestaña oculta y panel abierto.
  run(3,5000)
  // Tirones sueltos y avisos alternos a uno y dos refrescos.
  run(64,i=>i%7===0?120:1000/144)
  run(64,i=>1000/144*(1+i%2))
  assert.ok(Math.abs(pace.hz-144)<1)
  assert.ok(Math.abs(pace.limit-48)<.5)
  // La pausa reinicia los plazos y conserva la pantalla medida.
  pace.reset()
  assert.equal(pace.due(now+=3000,'auto',true),true)
  assert.equal(pace.every,3)
  // Al pasar a otra pantalla basta una ventana de intervalos.
  run(70,1000/60)
  assert.equal(pace.every,0)
  assert.equal(pace.limit,60)
})

test('A 60 Hz y sin pantalla medida el limitador decide igual que antes',()=>{
  // Copia del reparto de plazos anterior a contar refrescos.
  const before=()=>{
    let next=0,late=false,limit=0
    return (now,goal)=>{
      const change=goal!==limit
      limit=goal
      if(!change && now+(late ? .15 : .65)<next)return false
      const period=1000/goal
      if(change || now-next>=period)next=now
      late=now-next>1
      next+=period
      return true
    }
  }
  for(const hz of [59.94,60,120,240]){
    for(const [mode,goal] of [['auto',60],['eco',30]]){
      const pace=new FramePacer(),old=before()
      let seed=99
      for(let i=0;i<30*hz;i++){
        seed=(seed*1103515245+12345)%2147483648
        if(i%173===0)continue
        const now=Math.round(10*(1000*i/hz+.3*(2*seed/2147483648-1)))/10
        assert.equal(pace.due(now,mode,true),old(now,goal),hz+' Hz, '+mode+', refresco '+i)
        assert.equal(pace.limit,goal)
      }
    }
  }
})

test('El modo automático descansa por etapas y despierta al primer toque',()=>{
  const pace=new FramePacer()
  assert.equal(pace.due(1200,'auto',false),true)
  assert.equal(pace.limit,60)
  pace.due(7198,'auto',false)
  assert.equal(pace.idle,false)
  pace.due(7200,'auto',false)
  assert.equal(pace.limit,30)
  pace.due(61200,'auto',false)
  assert.equal(pace.limit,15)
  assert.equal(pace.due(61209,'auto',false),false)
  assert.equal(pace.due(61217,'auto',true),true)
  assert.equal(pace.limit,60)
  pace.due(69600,'eco',false)
  assert.equal(pace.limit,15)
  pace.wake()
  assert.equal(pace.due(69608,'eco',false),true)
  assert.equal(pace.limit,30)
  pace.reset()
  assert.equal(pace.due(69612,'auto',false),true)
  assert.equal(pace.limit,60)
})

test('La rayuela mantiene el ritmo al apuntar y moverse, y descansa con la marca fija o entre saltos',()=>{
  const sim={player:{speed:0},neighbours:{},rayuela:{phase:'aim'}}
  assert.ok(inMotion(sim,{}))
  sim.calm=true
  assert.ok(!inMotion(sim,{}))
  for(const phase of ['throw','hop','reach','ready','collect','finished']){
    sim.rayuela.phase=phase
    assert.equal(inMotion(sim,{}),['throw','hop','reach'].includes(phase),phase)
  }
})

test('El viaje, un saludo y el movimiento de cámara mantienen la animación activa',()=>{
  const sim={player:{speed:0},neighbours:{}}
  assert.equal(inMotion(sim,{}),false)
  assert.ok(inMotion(sim,{lookX:.6}))
  assert.ok(inMotion({...sim,player:{speed:-1.3}},{}))
  assert.ok(inMotion({...sim,passenger:{}},{}))
  assert.ok(inMotion({...sim,voyage:{finish:false}},{}))
  assert.ok(!inMotion({...sim,voyage:{finish:true}},{}))
  assert.ok(inMotion({...sim,roomState:{piano:true,playing:true,mode:'listen'}},{}))
  assert.ok(!inMotion({...sim,roomState:{piano:true,playing:true,mode:'follow'}},{}))
  assert.ok(inMotion({...sim,training:{finish:false}},{}))
  assert.ok(inMotion({...sim,neighbours:{message:{}}},{}))
  assert.ok(inMotion({...sim,neighbours:{near:{sport:true}}},{}))
  assert.equal(inMotion({...sim,neighbours:{near:{}}},{}),false)
})

test('El ejercicio, el columpio y el café siguen en movimiento al soltar los mandos',()=>{
  const sim={player:{speed:0,bench:{seat:{type:'bench'}}},neighbours:{}}
  assert.equal(inMotion(sim,{}),false)
  for(const key of ['exercise','swing','cafe']){
    const pace=new FramePacer()
    sim.player.bench.seat={[key]:{}}
    for(const now of [0,6100,61000])pace.due(now,'auto',inMotion(sim,{}))
    assert.equal(pace.limit,60)
    pace.due(68000,'eco',inMotion(sim,{}))
    assert.equal(pace.limit,30)
  }
})
