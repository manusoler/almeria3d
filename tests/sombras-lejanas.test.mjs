import test from 'node:test'
import assert from 'node:assert/strict'
import { identity, pose } from '../src/math.js'
import { Renderer, presets } from '../src/render.js'
import { SoftwareRenderer } from '../src/software.js'
import { sceneFragment, solidFragment } from '../src/shaders.js'
import { Occlusion } from '../src/occlusion.js'
import { newDriver } from '../src/simulation.js'

const MIB=1<<20
// WebGL simulado: anota texturas, destinos, unidades y dónde cae cada dibujo.
function fakeGL(){
  const s={textures:new Set(),targets:new Set(),bound:null,unit:0,units:[],draws:[],clears:[],
    refuse:()=>false,status:()=>1,lost:false,errors:0}
  const base={
    FRAMEBUFFER_COMPLETE:1,TEXTURE0:1000,NO_ERROR:0,
    createTexture(){
      if(s.lost || s.refuse())return null
      const t={}
      s.textures.add(t)
      return t
    },
    deleteTexture(t){
      assert.ok(s.textures.has(t),'no se borra dos veces la misma textura')
      // Como pide setQuality: separar cada textura con su destino enlazado.
      // Al soltar el motor entero ya no importa.
      for(const target of s.targets)if(target.texture===t){
        if(!s.releasing)assert.equal(s.bound,target)
        target.texture=null
      }
      s.textures.delete(t)
    },
    createFramebuffer(){
      if(s.lost)return null
      const f={texture:null}
      s.targets.add(f)
      return f
    },
    deleteFramebuffer(f){
      assert.ok(s.targets.has(f))
      s.targets.delete(f)
      if(s.bound===f)s.bound=null
    },
    bindFramebuffer(_,f){s.bound=f},
    activeTexture(unit){s.unit=unit-1000},
    bindTexture(_,t){s.units[s.unit]=t;s.last=t},
    texStorage2D(_target,_levels,format,w,h){Object.assign(s.last,{format,w,h})},
    framebufferTexture2D(_target,_attachment,_kind,t){s.bound.texture=t},
    checkFramebufferStatus:()=>s.status(),
    getError(){s.errors++;return 0},
    isContextLost:()=>s.lost,
    clear(){s.clears.push(s.bound)},
    bindVertexArray(vao){s.vao=vao},
    drawElements(){s.draws.push({target:s.bound,vao:s.vao})},
    drawElementsInstanced(){s.draws.push({target:s.bound,vao:s.vao})}
  }
  // Las constantes sin valor valen su nombre y lo demás no hace nada.
  const gl=new Proxy(base,{get:(o,k)=>k in o?o[k]:typeof k==='string' && /^[A-Z0-9_]+$/.test(k)?k:()=>{}})
  return {gl,s}
}
const program=()=>{
  const values=new Map()
  const note=name=>(key,...v)=>values.set(key,v.length===1?v[0]:v)
  return {values,use(){},int:note(),float:note(),vec2:note(),vec3:note(),vec4:note(),mat:note(),models(){}}
}
// Un motor con los destinos reservados como en `initialize`, sin sombreadores.
function rig(quality){
  const {gl,s}=fakeGL()
  const r=Object.assign(Object.create(Renderer.prototype),{
    gl,textureSizes:new Map(),generation:0,id:identity(),shadowBatches:[],ranges:[],drawToken:0,
    instanceData:new Float32Array(16)
  })
  const mount=q=>{
    Object.assign(r,{atlas:{},skyTexture:{},decal:{},empty:{},lights:{prepare:()=>null},
      scene:program(),solid:program(),cast:program(),depth:program(),sky:program(),finish:program(),capture:program()})
    for(const name of ['shadows','buffer','probeTarget','mirrorTarget','backupTarget'])r[name]=gl.createFramebuffer()
    r.width=r.height=0
    r.setQuality(q)
    r.resize(320,180)
  }
  mount(quality)
  return {r,gl,s,mount}
}
const mesh=r=>({count:6,generation:r.generation,vao:{},indexType:'UNSIGNED_SHORT'})
// Una tesela de 96 m centrada en (x, z), como las lista World en Alto y Ultra.
const tile=(r,x,z,eye=[0,0])=>{
  const dist=Math.hypot(x-eye[0],z-eye[1])
  return {mesh:mesh(r),box:[x,8,z,48,8,48],cast:dist<166,hidden:false,still:dist<330}
}
const car=newDriver()
const view=(x,z,extra)=>({eye:[x,1.7,z+6],target:[x,1,z],fov:1.04,...extra})

test('La cascada lejana solo se reserva en Alto y Ultra, cuenta sus 2 MiB y se suelta al bajar de perfil',()=>{
  const near=q=>presets[q].shadow**2*2
  for(const q of [0,1]){
    const {r,s}=rig(q)
    assert.equal(r.farShadow,null)
    assert.equal(r.farTarget,null)
    assert.equal(s.targets.size,5)
    assert.equal(s.textures.size,9)
    assert.equal(r.resources().shadow,near(q))
  }
  const {r,s}=rig(2)
  const counts=()=>[s.textures.size,s.targets.size,r.textureSizes.size]
  assert.deepEqual(counts(),[10,6,10])
  assert.deepEqual([r.farShadow.w,r.farShadow.h,r.farShadow.format],[1024,1024,'DEPTH_COMPONENT16'])
  assert.equal(r.farTarget.texture,r.farShadow)
  assert.equal(r.textureSizes.get(r.farShadow),2*MIB)
  assert.equal(r.resources().shadow,near(2)+2*MIB)
  const total=r.resources().bytes
  r.setQuality(3)
  assert.deepEqual(counts(),[10,6,10])
  assert.equal(r.resources().shadow,near(3)+2*MIB)
  // Hacia abajo se devuelven la textura y el destino, y hacia arriba vuelven.
  for(const q of [1,0]){
    r.setQuality(q)
    assert.deepEqual(counts(),[9,5,9])
    assert.equal(r.farShadow,null)
    assert.equal(r.farTarget,null)
    assert.equal(r.farKept,null)
    assert.equal(r.resources().shadow,near(q))
  }
  r.setQuality(2)
  assert.deepEqual(counts(),[10,6,10])
  assert.equal(r.resources().bytes,total)
  assert.equal(s.bound,null)
  s.releasing=true
  r.lights=null
  r.release()
  assert.deepEqual(counts(),[0,0,0])
  assert.equal(r.farShadow,null)
  assert.equal(r.farTarget,null)
})

test('El motor por software no conoce la cascada lejana',()=>{
  for(const name of ['farShadow','setFar','farPass','farDue'])assert.equal(name in SoftwareRenderer.prototype,false)
})

test('Si no cabe la cascada lejana, Alto arranca con una sola cascada y sin restos',()=>{
  // La textura lejana es la octava del perfil, tras la sombra cercana y
  // los tres destinos de reflejos. El mapa cercano de Alto mide 2048: solo
  // el lejano es de 1024.
  for(const [what,arm] of [['textura',s=>{let n=0;s.refuse=()=>++n===8}],
    ['destino incompleto',s=>{s.status=()=>s.bound?.texture?.w===1024 && s.bound.texture.h===1024?0:1}]]){
    const {gl,s}=fakeGL()
    arm(s)
    const r=Object.assign(Object.create(Renderer.prototype),{gl,textureSizes:new Map()})
    for(const name of ['shadows','buffer','probeTarget','mirrorTarget','backupTarget'])r[name]=gl.createFramebuffer()
    r.width=r.height=0
    assert.doesNotThrow(()=>{r.setQuality(2);r.resize(320,180)},what)
    assert.equal(r.farShadow,null,what)
    assert.equal(r.farTarget,null,what)
    assert.equal(s.targets.size,5,what)
    assert.equal(s.textures.size,9,what)
    assert.equal(r.textureSizes.size,9,what)
    assert.equal(s.bound,null)
    // Cuando vuelve a haber sitio, el siguiente cambio de perfil la recupera.
    s.refuse=()=>false
    s.status=()=>1
    r.setQuality(3)
    assert.ok(r.farShadow,what)
    assert.equal(s.textures.size,10,what)
  }
})

test('La cascada lejana se rehace al alejarse 8 m, al girar el sol o al llegar una tesela, y no en cada fotograma',()=>{
  const {r,s}=rig(2)
  const moving={mesh:mesh(r),model:pose(3,0,-4,0),cast:true}
  const items=[tile(r,0,0),tile(r,96,0),tile(r,0,-192),moving,{mesh:mesh(r),backdrop:true}]
  const far=()=>s.draws.filter(d=>d.target===r.farTarget)
  const draw=(x,z,hour=12,extra)=>{
    s.draws.length=0
    r.render(items,view(x,z,extra),car,1,hour,false)
    return r.farDraws||0
  }
  // Parado: un solo dibujo, solo con las tres teselas y sin el coche.
  assert.equal(draw(0,0),1)
  assert.deepEqual(far().map(d=>d.vao),items.slice(0,3).map(o=>o.mesh.vao))
  assert.equal(r.farCalls,3)
  assert.equal(s.clears.filter(t=>t===r.farTarget).length,1)
  for(let i=0;i<90;i++)assert.equal(draw(0,0),1)
  assert.equal(far().length,0)
  assert.equal(r.farCalls,0)
  // La escena lee la unidad 8 con la matriz que se guardó al dibujarla.
  for(const p of [r.scene,r.solid]){
    assert.equal(p.values.get('uFarShadow'),8)
    assert.deepEqual(p.values.get('uFarMap'),[1024,1])
    assert.equal(p.values.get('uFarLight'),r.farKept.matrix)
    assert.equal(p.values.get('uShadow'),3)
  }
  assert.equal(s.units[8],r.farShadow)
  assert.equal(s.units[3],r.shadow)
  const first=r.farKept.matrix
  // Avanzar 3 m no la toca. A 12 m más, una vez.
  assert.equal(draw(0,-3),1)
  assert.equal(r.farKept.matrix,first)
  assert.equal(draw(0,-15),2)
  assert.notEqual(r.farKept.matrix,first)
  assert.deepEqual(r.farKept.center,[0,1,-15])
  assert.equal(draw(0,-15),2)
  // Una cámara que gira sin moverse tampoco.
  r.render(items,{eye:[6,1.7,-15],target:[0,1,-15],fov:1.04},car,1,12,false)
  assert.equal(r.farDraws,2)
  // El sol: 0,28° no bastan y 1,4° sí.
  assert.equal(draw(0,-15,12.02),2)
  assert.equal(draw(0,-15,12.1),3)
  assert.equal(draw(0,-15,12.1),3)
  // Una tesela que termina dentro del cuadrado espera el descanso de 30
  // fotogramas y provoca un único redibujo. Fuera del alcance, ninguno.
  items.push(tile(r,-96,-96,[0,-15]))
  assert.equal(draw(0,-15,12.1),3)
  for(let i=0;i<27;i++)assert.equal(draw(0,-15,12.1),3)
  assert.equal(draw(0,-15,12.1),4)
  assert.equal(far().length,4)
  for(let i=0;i<60;i++)assert.equal(draw(0,-15,12.1),4)
  items.push({...tile(r,900,0),still:true})
  for(let i=0;i<60;i++)assert.equal(draw(0,-15,12.1),4)
  // Una tesela que cambia de detalle en su misma malla.
  r.update(items[0].mesh,{data:()=>({vertices:new Float32Array(0),indices:new Uint16Array(0)}),n:0},true)
  items[0].mesh.count=6
  assert.equal(draw(0,-15,12.1),5)
  // Lo que no está marcado como inmóvil no la rehace aunque sea nuevo.
  items.push({mesh:mesh(r),box:[0,8,-15,4,4,4],cast:true},{mesh:mesh(r),model:pose(0,0,-20,0),cast:true})
  for(let i=0;i<60;i++)assert.equal(draw(0,-15,12.1),5)
})

test('De noche, en la vista aérea, el garaje y los interiores no hay cascada lejana ni se rehace',()=>{
  const {r,s}=rig(3)
  const items=[tile(r,0,0)]
  const draw=(hour,extra)=>r.render(items,view(0,0,extra),car,1,hour,false)
  const off=()=>{
    for(const p of [r.scene,r.solid]){
      assert.deepEqual(p.values.get('uFarMap'),[0,0])
      assert.equal(p.values.get('uFarShadow'),8)
    }
    // Un muestreador de sombras siempre tiene delante un mapa de sombras.
    assert.equal(s.units[8],r.shadow)
  }
  draw(2)
  assert.equal(r.farDraws,undefined)
  off()
  draw(12,{aerial:true,radius:120,altitude:90})
  draw(12,{studio:true})
  assert.equal(r.farDraws,undefined)
  off()
  draw(12)
  assert.equal(r.farDraws,1)
  assert.deepEqual(r.scene.values.get('uFarMap'),[1024,1])
  // Al anochecer pierde peso antes de apagarse.
  let last=1
  for(const hour of [19.6,20,20.3,20.6,21]){
    draw(hour)
    const [size,weight]=r.scene.values.get('uFarMap')
    assert.ok(weight<=last && weight>=0 && (size===1024)===(weight>0),`peso ${weight} a las ${hour}`)
    last=weight
  }
  assert.equal(last,0)
  const drawn=r.farDraws
  for(let i=0;i<40;i++)draw(1+i*.05)
  assert.equal(r.farDraws,drawn)
})

test('En Fluido y Equilibrado la escena no recibe cascada lejana ni se dibuja en otro destino',()=>{
  for(const q of [0,1]){
    const {r,s}=rig(q)
    const items=[{...tile(r,0,0),still:true}]
    for(let i=0;i<40;i++)r.render(items,view(0,-i*3),car,1,12,false)
    assert.equal(r.farDraws,undefined)
    assert.equal(r.farKept,null)
    assert.deepEqual(r.scene.values.get('uFarMap'),[0,0])
    assert.equal(r.scene.values.has('uFarLight'),false)
    assert.equal(s.units[8],r.shadow)
    assert.ok(s.draws.every(d=>d.target===r.shadows || d.target===r.buffer))
    assert.equal(s.textures.size,9)
  }
})

test('La cascada lejana cede el fotograma a los reflejos como mucho dos veces',()=>{
  const {r}=rig(2)
  const items=[tile(r,0,0)]
  r.render(items,view(0,0),car,1,12,false)
  assert.equal(r.farDraws,1)
  // Una pasada de espejos en cada fotograma, como en la cabina.
  r.captureSurroundings=function(){this.drawCalls+=7}
  const seen=[]
  for(let i=0;i<4;i++){
    r.render(items,view(0,-20),car,1,12,false)
    seen.push(r.farDraws)
  }
  assert.deepEqual(seen,[1,1,2,2])
  // Sin mapa anterior no espera.
  r.farKept=null
  r.render(items,view(0,-20),car,1,12,false)
  assert.equal(r.farDraws,3)
})

test('Tras perder el contexto la cascada lejana se reserva y se dibuja de nuevo',()=>{
  const {r,s,mount}=rig(2)
  const items=[tile(r,0,0),tile(r,96,0)]
  r.render(items,view(0,0),car,1,12,false)
  assert.equal(r.farDraws,1)
  const lost=r.farShadow,errors=s.errors
  s.lost=true
  r.release(true)
  assert.equal(r.farShadow,null)
  assert.equal(r.farTarget,null)
  assert.equal(r.farKept,null)
  assert.equal(r.textureSizes.size,0)
  assert.equal(s.errors,errors)
  // El navegador ya ha invalidado los objetos: no se borra ninguno.
  assert.equal(s.textures.size,10)
  s.lost=false
  s.textures.clear()
  s.targets.clear()
  mount(2)
  assert.ok(r.farShadow && r.farShadow!==lost)
  assert.equal(r.textureSizes.get(r.farShadow),2*MIB)
  // Las mallas vuelven por su camino habitual al dibujarlas.
  let restored=0
  r.restoreMesh=gpu=>{restored++;gpu.generation=r.generation}
  s.draws.length=0
  r.render(items,view(0,0),car,1,12,false)
  assert.equal(r.farDraws,2)
  assert.equal(restored,2)
  assert.equal(s.draws.filter(d=>d.target===r.farTarget).length,2)
  assert.equal(s.units[8],r.farShadow)
})

test('Lo que tapa una pared sigue en la lista si lo dibuja la cascada lejana',()=>{
  const o=new Occlusion()
  o.active=true
  o.settle=()=>{}
  o.hidden=()=>true
  const list=[{box:[0,0,0,1,1,1]},{box:[0,0,0,1,1,1],still:true},{box:[0,0,0,1,1,1],cast:true},{box:[0,0,0,1,1,1],still:false}]
  o.filter(list)
  assert.deepEqual(list.map(x=>[!!x.still,!!x.cast,x.hidden]),[[true,false,true],[false,true,true]])
})

test('El sombreado deja la cuenta de siempre cuando uFarMap vale cero',()=>{
  for(const source of [sceneFragment,solidFragment]){
    // Las dos salidas sin cascada lejana son las expresiones anteriores.
    assert.match(source,/if\(edge>=1\. \|\| p\.z<=0\. \|\| p\.z>=1\.\)\{\n    if\(uFarMap\.x<1\.\) return 1\.;/)
    assert.match(source,/if\(uFarMap\.x<1\. \|\| edge<=0\.\) return mix\(s\*\.25,1\.,edge\);/)
    assert.equal(source.match(/texture\(uFarShadow/g).length,1)
    assert.equal(source.match(/uniform highp sampler2DShadow/g).length,2)
    // farVisibility solo se alcanza tras comprobar uFarMap.x.
    assert.equal(source.match(/farVisibility\(n,lambert\)/g).length,2)
    assert.ok(source.indexOf('float farVisibility')<source.indexOf('float sunVisibility'))
  }
})
