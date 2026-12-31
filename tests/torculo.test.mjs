import test from 'node:test'
import assert from 'node:assert/strict'
import { STRIDE } from '../src/mesh.js'
import { grabado, solar } from '../src/laminas-arte.js'
import { estampa, pasoTaller, planchas, señalTaller, tintas, usarTorculo } from '../src/torculo.js'

function prueba(){
  const mensajes=[],sonidos=[]
  const s={time:0,camera:{},nearbyPress:true,event:n=>sonidos.push(n),announce:m=>mensajes.push(m)}
  const pulsar=()=>usarTorculo(s)
  const avanzar=(t,input={})=>{
    s.time=t
    pasoTaller(s,input)
  }
  return {s,sonidos,mensajes,pulsar,avanzar}
}

test('El tórculo permite combinar los tres motivos con las tres tintas',()=>{
  for(const [j,lugar] of planchas.entries())for(const [k,tinta] of tintas.entries()){
    const {s,pulsar,avanzar,mensajes,sonidos}=prueba()
    assert.equal(señalTaller(s),'Estampar una lámina')
    pulsar()
    pulsar()
    const elegir=.5+2.3*j,imprimir=elegir+.5+1.93*k
    avanzar(elegir)
    assert.ok(señalTaller(s).includes(lugar))
    pulsar()
    avanzar(imprimir)
    assert.ok(señalTaller(s).includes(tinta))
    pulsar()
    for(const t of [.6,1.52,2.4,3.8]){
      avanzar(imprimir+t)
      pulsar()
      assert.equal(s.camera.torculo.fase,'prensa')
    }
    avanzar(imprimir+4.5)
    assert.equal(s.camera.torculo.fase,'lista')
    assert.deepEqual(estampa(s.camera.torculo,31),{plancha:j,tinta:k,avance:1,alzar:1})
    assert.equal(mensajes.at(-1),lugar+' · '+tinta)
    assert.equal(sonidos.filter(s=>s==='bell').length,1)
    pulsar()
    assert.equal(s.camera.torculo.fase,'motivo')
    avanzar(imprimir+5,{forward:1})
    assert.ok(!s.camera.torculo)
  }
})

test('El rodillo sigue el carro a 20, 30 y 120 Hz sin levantar la hoja antes de salir',()=>{
  for(const hz of [20,30,120]){
    const {s,pulsar,avanzar,sonidos}=prueba()
    pulsar()
    avanzar(1)
    pulsar()
    avanzar(2)
    pulsar()
    const j=s.camera.torculo
    for(let i=1;i<=5*hz;i++){
      const t=2+i/hz
      avanzar(t)
      const {avance,alzar}=estampa(j,t)
      assert.ok(avance>=0 && avance<=1 && alzar>=0 && alzar<=1)
      if(t>=3.1 && t<3.25)assert.equal(avance,0)
      if(t>=2.45 && t<=5.2)assert.equal(alzar,0)
      if(t>=6.3)assert.equal(j.fase,'lista')
    }
    assert.deepEqual(sonidos,['click','click','click','click','bell'])
  }
})

test('Cada linograbado cabe en la hoja y comparte el registro de la tinta de color',()=>{
  for(const m of [grabado(0),grabado(1),grabado(2),solar(0xcc3411)]){
    assert.ok(m.n>50 && m.n<1200,m.n)
    m.edit(0,(v,start,n)=>{
      const stride=STRIDE/Float32Array.BYTES_PER_ELEMENT
      for(let j=start;j<n;j++){
        const i=j*stride
        assert.ok(Math.abs(v[i])<.412 && Math.abs(v[i+1])<.292 && Math.abs(v[i+2])<=.012)
      }
    })
  }
})
