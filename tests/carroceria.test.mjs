import test from 'node:test'
import assert from 'node:assert/strict'
import { coupe } from '../src/body-spec.js'
import { PlayerCar,wheelMesh } from '../src/car.js'
import { endZ,nose,tailgate } from '../src/coupe-ends.js'
import { M,STRIDE } from '../src/mesh.js'

function recorrer(m,material,leer){
  const normales=new Int8Array(m.bytes.buffer)
  for(let i=0;i<m.n;i++){
    const j=i*STRIDE,k=j/4
    if(m.bytes[j+15]!==material)continue
    leer(m.floats[k],m.floats[k+1],m.floats[k+2],normales[j+12],normales[j+13],normales[j+14],j)
  }
}

test('El capó y el maletero comparten borde con el paragolpes, también en las juntas',()=>{
  const {body}=new PlayerCar({upload:m=>m})
  for(const extremo of [nose,tailgate]){
    const tapa=new Set(),frente=new Set()
    recorrer(body,M.paint,(x,y,z,nx,ny,nz)=>{
      if(Math.abs(x)>.76 || Math.abs(z-endZ(extremo,x,y))>1e-6)return
      const punto=[x,y,z].join(',')
      if(ny>100)tapa.add(punto)
      if(nz*Math.sign(extremo)>80)frente.add(punto)
    })
    assert.ok(tapa.size>20)
    for(const punto of tapa)assert.ok(frente.has(punto),'falta el borde en '+punto)
  }
  let izquierda=0,derecha=0
  recorrer(body,M.paint,(x,y,z,nx,ny)=>{
    if(Math.abs(x)>.75 || y<=.95 || z<=2.065 || Math.abs(ny)<100)return
    assert.ok(ny>0,'la cara superior del alerón debe mirar hacia arriba')
    if(x<0)izquierda++
    if(x>0)derecha++
  })
  assert.ok(izquierda>0)
  assert.equal(izquierda,derecha)
})

test('Ambos extremos de cada puerta cerrada siguen el perfil de la carrocería',()=>{
  const coche=new PlayerCar({upload:m=>m})
  for(const lado of [-1,1])for(const extremo of [coupe.hinge,coupe.split]){
    const canto=m=>{
      const puntos=new Set()
      recorrer(m,M.paint,(x,y,z,nx)=>{
        if(z===Math.fround(extremo) && x*lado>.82 && nx*lado>100)puntos.add([x,y].join(','))
      })
      return puntos
    }
    const carroceria=canto(coche.body),puerta=canto(coche.doors[lado])
    assert.ok(carroceria.size>=10)
    for(const p of carroceria)assert.ok(puerta.has(p),'la puerta deja un hueco en '+p)
  }
})

test('La banda, los surcos y el flanco no sobresalen del neumático de la suspensión',()=>{
  const m=wheelMesh()
  let radio=0,ancho=0,banda=0,hombro=0
  recorrer(m,M.rubber,(x,y,z)=>{
    const r=Math.hypot(y,z)
    if(r<.2)return
    radio=Math.max(radio,r)
    ancho=Math.max(ancho,Math.abs(x))
    if(Math.abs(r-coupe.r)<1e-6)banda=Math.max(banda,Math.abs(x))
    if(Math.abs(Math.abs(x)-coupe.tyreWidth/2)<1e-6)hombro=Math.max(hombro,r)
  })
  assert.ok(Math.abs(radio-coupe.r)<1e-6)
  assert.ok(Math.abs(ancho-coupe.tyreWidth/2)<1e-6)
  assert.ok(Math.abs(banda-coupe.tyreWidth*coupe.treadRatio)<1e-6)
  assert.ok(Math.abs(hombro-coupe.r*(1-coupe.shoulderDrop))<1e-6)
})

test('Las ocho resistencias forman parte de la luna trasera transparente y dejan libre el parabrisas',()=>{
  const cristal=new PlayerCar({upload:m=>m}).windows.body
  const tiras=new Map()
  recorrer(cristal,M.autoGlass,(x,y,z,nx,ny,nz,j)=>{
    if(cristal.bytes[j+16]<=cristal.bytes[j+18])return
    assert.ok(z>.9 && z<1.6)
    if(!tiras.has(z))tiras.set(z,[])
    tiras.get(z).push(x)
  })
  assert.equal(tiras.size,8)
  for(const fila of tiras.values()){
    assert.ok(fila[0]<-.5 && fila.at(-1)>.5)
    assert.ok(fila.every((x,i)=>!i || x>fila[i-1] && x-fila[i-1]<.14))
  }
})
