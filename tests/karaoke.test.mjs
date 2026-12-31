import test from 'node:test'
import assert from 'node:assert/strict'
import { cantar, ensayar, guia, medioPulso, notas, preparar, sonarBrutus, versos } from '../src/karaoke-ritmo.js'
import { karaoke, microfono, posturaBrutus } from '../src/karaoke.js'

const inicio=()=>preparar(microfono)
const silencio=()=>{}
const instantes=versos.flatMap(([,a,pasos],i)=>pasos.map(t=>(t+8+16*i)*medioPulso))

test('Entrar en el karaoke espera a que el jugador arranque los cuatro pulsos',()=>{
  const p=inicio()
  ensayar(p,7,silencio)
  assert.ok(p.espera && !p.tiempo && !p.turno)
  assert.ok(cantar(p) && !p.espera && !cantar(p))
  const clic=[]
  for(let i=4;i>=1;i--){
    assert.equal(guia(p).cuenta,i)
    assert.ok(!guia(p).ahora)
    ensayar(p,medioPulso*2,t=>clic.push(t))
  }
  assert.deepEqual(clic,[-8,-7,-6,-5,-4,-3,-2,-1,0])
  assert.ok(guia(p).ahora && cantar(p))
  assert.equal(p.turno,1)
  assert.ok(!cantar(p) && !guia(p).ahora)
})

test('Un solo reloj mueve la bola, las 24 sílabas y la música a 24, 30, 60, 120 y 144 Hz',()=>{
  for(const hz of [24,30,60,120,144]){
    const p=inicio(),sonidos=[]
    cantar(p)
    let j=0
    for(let i=0;i<20*hz && !p.fin;i++){
      ensayar(p,1/hz,t=>sonidos.push(t))
      const q=guia(p)
      if(i%5===0){
        const {hip,limbs}=posturaBrutus(p)
        assert.ok(hip[1]>.891 && hip[1]<.94)
        for(const s of [-1,1])assert.equal(limbs(s).ankle[1],.087)
      }
      if(p.tiempo<instantes[j] || j>=notas)continue
      assert.equal(q.linea,Math.floor(j/6))
      assert.ok(Math.abs(q.x-j%6)<.09)
      assert.ok(q.ahora && cantar(p))
      assert.equal(p.aciertos,++j)
    }
    assert.equal(sonidos.length,72)
    assert.ok(sonidos.every((x,j)=>x===j-8))
    assert.ok(p.fin && p.record===24 && p.combos===notas)
    assert.ok(p.estado.every(e=>e===1))
    assert.ok(!cantar(p))
  }
})

test('Una omisión no arrastra el verso y una doble pulsación no se cobra dos veces',()=>{
  const p=inicio()
  cantar(p)
  for(const [j,t] of instantes.entries()){
    if(j===1)continue
    ensayar(p,t-p.tiempo+(j%2?.127:-.123),silencio)
    assert.ok(cantar(p) && !cantar(p))
  }
  ensayar(p,2,silencio)
  assert.ok(p.fin && p.aciertos===23 && p.record===22)
  assert.deepEqual(p.estado.slice(0,3),[1,-1,1])
  assert.ok(!p.combos)
  const q=inicio()
  cantar(q)
  ensayar(q,18.55,silencio)
  assert.ok(q.fin && q.turno===24 && q.estado.every(e=>e===-1))
})

test('Machacar el botón entre sílabas no completa el karaoke. Se puede retomar el pulso',()=>{
  for(const intervalo of [.056,.087,.124,.173,.181,.196,.24,.3,.34]){
    const p=inicio()
    cantar(p)
    while(!p.fin){
      ensayar(p,intervalo,silencio)
      cantar(p)
    }
    assert.ok(p.aciertos<4 && p.record<=2,intervalo+' s')
  }
  const p=inicio()
  cantar(p)
  ensayar(p,instantes[0]-.21,silencio)
  assert.ok(!cantar(p))
  ensayar(p,.21,silencio)
  assert.ok(!guia(p).ahora)
  ensayar(p,.155,silencio)
  assert.ok(guia(p).ahora && cantar(p))
  ensayar(p,.036,silencio)
  assert.ok(!cantar(p))
  for(const t of instantes.slice(1)){
    ensayar(p,t-p.tiempo,silencio)
    assert.ok(cantar(p))
  }
  assert.equal(p.aciertos,notas)
})

test('El final conserva la mejor marca y la cámara al repetir dentro de la sala',()=>{
  const p=inicio(),state={practica:p,marcas:{}}
  const eventos=[]
  const sim={roomState:state,room:{juego:karaoke},time:0,event:(...a)=>eventos.push(a)}
  p.side=true
  karaoke.pulsar(p,sim)
  for(const t of instantes){
    karaoke.paso(p,t-p.tiempo,{},sim)
    karaoke.pulsar(p,sim)
  }
  karaoke.paso(p,2,{},sim)
  assert.equal(eventos.filter(([a])=>a==='palmaBrutus').length,notas)
  assert.equal(eventos.filter(([a])=>a==='arrived').length,1)
  assert.ok(p.fin && p.mejor===notas)
  karaoke.pulsar(p,sim)
  const q=state.practica
  assert.ok(q!==p && q.espera && !q.turno && q.side)
  karaoke.pulsar(q,sim)
  karaoke.paso(q,19,{},sim)
  assert.ok(!q.aciertos && q.fin && q.mejor===notas)
})

test('Las notas proceden del sintetizador local y sólo suenan durante la pieza',()=>{
  const golpes=[]
  const sound={hit:(...args)=>golpes.push(args)}
  for(let i=-8;i<64;i++){
    const n=golpes.length
    sonarBrutus(sound,i)
    if(i<0)assert.equal(golpes.length-n,i%2?0:1)
    else assert.ok(golpes.length>n)
  }
  for(const [hz,vol,dure] of golpes)assert.ok(hz>=36 && hz<8000 && vol>0 && vol<.24 && dure<.6)
})
