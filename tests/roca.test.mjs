import test from 'node:test'
import assert from 'node:assert/strict'
import { roca, sceneFragment } from '../src/shaders.js'
import { cross, dot, unit } from '../src/math.js'

// Réplica de la proyección de la roca del fragmento de escena. Devuelve
// las dos filas que llevan un desplazamiento en metros a las coordenadas
// del grano, antes de aplicar la escala, y las del dibujo de gran periodo.
const [sx,sz]=roca.sesgo,nula=unit([-sx,1,-sz])
const planta=[[1,0,0],[0,0,1]],sesgada=[[1,sx,0],[0,sz,1]]
const lateral=n=>Math.abs(n[1])<roca.minimo || Math.abs(dot(n,nula))<roca.minimo
function proyeccion(n){
  if(!lateral(n))return {grano:sesgada,dibujo:planta}
  const [x,y,z]=n.map(Math.abs)
  const filas=y>=Math.max(x,z)?planta:x>z?[[0,0,1],[0,1,0]]:[[1,0,0],[0,1,0]]
  return {grano:filas,dibujo:filas}
}

// Menor y mayor avance de la textura por metro recorrido sobre la cara.
function avance(filas,n){
  const u=unit(cross(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])),v=cross(n,u)
  const a=dot(filas[0],u),b=dot(filas[0],v),c=dot(filas[1],u),d=dot(filas[1],v)
  const s=a*a+b*b+c*c+d*d,det=Math.abs(a*d-b*c),r=Math.sqrt(Math.max(0,s*s/4-det*det))
  return [Math.sqrt(Math.max(0,s/2-r)),Math.sqrt(s/2+r)]
}

function* normales(paso=3){
  for(let lat=-90;lat<=90;lat+=paso)for(let lon=0;lon<360;lon+=paso){
    const a=lat*Math.PI/180,b=lon*Math.PI/180
    yield [Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b)]
  }
}

test('el grano de la roca no se estira a más del doble en ninguna cara',()=>{
  const ancho=Math.hypot(1,sx,sz)
  let peor=Infinity,laterales=0
  for(const n of normales()){
    const {grano,dibujo}=proyeccion(n)
    for(const filas of [grano,dibujo]){
      const [lo,hi]=avance(filas,n)
      // Una vuelta de textura mide 1/escala metros en las caras llanas
      // y, como mucho, el doble a lo largo de cualquier otra.
      assert.ok(lo>=roca.minimo-1e-9,`${n.map(v=>v.toFixed(2))}: ${lo.toFixed(3)}`)
      assert.ok(hi<=ancho+1e-9)
      peor=Math.min(peor,lo)
    }
    if(lateral(n))laterales++
  }
  assert.ok(laterales>0 && peor<.71)
  assert.ok(1/(roca.escala*roca.minimo)<20)
})

test('la proyección anterior barría la roca en las caras empinadas',()=>{
  // Paredes verticales: el dibujo en planta no avanza con la altura.
  assert.ok(avance(planta,[1,0,0])[0]<1e-9)
  assert.ok(avance(planta,unit([.6,.2,.7]))[0]<.22)
  // Caras que contienen la dirección nula del sesgo.
  const n=unit(cross(nula,[1,0,0]))
  assert.ok(Math.abs(n[1])>.6 && avance(sesgada,n)[0]<1e-9)
  assert.ok(avance(proyeccion(n).grano,n)[0]>=.57)
})

test('las caras llanas de la roca conservan su proyección',()=>{
  for(const n of [[0,1,0],unit([.2,1,.1]),unit([0,1,.9]),unit([-.5,1,.3]),unit([.3,.8,.5])]){
    const p=proyeccion(n)
    assert.equal(p.grano,sesgada)
    assert.equal(p.dibujo,planta)
  }
})

test('el fragmento de escena aplica esa misma regla solo a la roca',()=>{
  const f=v=>Number.isInteger(v)?v+'.':String(v)
  const src=sceneFragment
  assert.ok(src.includes(`vec2 lean=vPos.xz+vPos.y*vec2(${f(sx)},${f(sz)});`))
  assert.ok(src.includes(`if(kind==18 && (abs(n.y)<${f(roca.minimo)} || abs(dot(n,vec3(${f(-sx)},1.,${f(-sz)})))<${f(roca.minimo*Math.hypot(1,sx,sz))})){`))
  assert.ok(src.includes('coord=eje.y>=max(eje.x,eje.z)?vPos.xz:eje.x>eje.z?vPos.zy:vPos.xy;'))
  assert.ok(src.includes(`vec2 uv=kind==35?vUV*.31:lean*${f(roca.escala)};`))
  // El grano y el dibujo se leen después de elegir la proyección.
  const regla=src.indexOf('vec3 eje=abs(n);')
  assert.ok(regla>0 && regla<src.indexOf('float macro=noise(coord*.043);'))
  assert.ok(regla<src.indexOf('texture(uTexture,vec3(coord*.085,0)).r'))
})
