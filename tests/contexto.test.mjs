import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ContextRecovery } from '../src/contexto.js'

function prueba(rebuild=()=>{}){
  const events=[]
  const recovery=new ContextRecovery({
    pause:()=>events.push('pausa'),rebuild,resume:()=>events.push('jugar'),
    notice:status=>events.push(status),hidden:()=>false
  })
  return {events,recovery}
}

test('Una restauración aislada no inicia otra partida y el tercer corte exige una acción',async()=>{
  const {events,recovery:r}=prueba()
  r.restored()
  assert.deepEqual(events,[])
  for(let i=0;i<3;i++){
    r.lost()
    r.retry()
    assert.equal(r.paused,true)
    assert.equal(events.at(-1),'waiting')
    await r.restored()
    r.restored()
    assert.equal(r.paused,i===2)
  }
  assert.equal(events.at(-1),'repeated')
  assert.equal(events.filter(x=>x==='jugar').length,2)
  await r.retry()
  assert.equal(events.at(-1),'jugar')
  assert.equal(r.paused,false)
})

test('Un corte al decodificar invalida el intento y espera su salida antes de empezar el siguiente',async()=>{
  let end,starts=0
  const {events,recovery:r}=prueba(async current=>{
    if(++starts===1){
      await new Promise(resolve=>{end=resolve})
      assert.equal(current(),false)
      throw Error('Corte durante la copia')
    }
    assert.equal(current(),true)
  })
  r.lost()
  const work=r.restored()
  r.lost()
  await r.restored()
  assert.equal(starts,1)
  end()
  await work
  assert.deepEqual(events,['pausa','waiting','building','pausa','waiting','building','jugar'])
  assert.equal(r.running,false)
})

test('No se restauran texturas en segundo plano ni se vuelve a intentar en bucle tras un fallo',async()=>{
  let failed=false
  const {events,recovery:r}=prueba(()=>{if(!failed){failed=true;throw Error('Falta memoria')}})
  r.lost()
  r.hidden=()=>true
  await r.restored()
  assert.deepEqual(events,['pausa','waiting'])
  r.hidden=()=>false
  await r.continue()
  assert.equal(events.at(-1),'failed')
  assert.equal(r.paused,true)
  await r.continue()
  assert.equal(events.at(-1),'failed')
  await r.retry()
  assert.equal(r.paused,false)
  assert.equal(events.at(-1),'jugar')
})
