import test from 'node:test'
import assert from 'node:assert/strict'
import { Writable } from 'node:stream'
import { finished } from 'node:stream/promises'
import { Mesh, M, STRIDE } from '../src/mesh.js'
import { cross, diff, normal, point, pose, unit } from '../src/math.js'
import { Renderer, probeTurn } from '../src/render.js'
import { SoftwareRenderer } from '../src/software.js'
import { breeze } from '../src/brisa.js'
import { landscape } from '../src/ground.js'
import { PlayerCar } from '../src/car.js'
import { People, playerAppearance } from '../src/people.js'
import { TrafficView } from '../src/traffic.js'
import { Showroom } from '../src/showroom.js'
import { catalogue, coupe, halfTrack } from '../src/body-spec.js'
import { registration } from '../src/fleet.js'
import { newDriver } from '../src/simulation.js'
import { serve } from '../tools/server.mjs'
import { Sound } from '../src/audio.js'
import { activityEntry } from '../src/actividades.js'
import { temporadaBelen } from '../src/patio-luces.js'
import { districtRooms } from '../src/rooms.js'
import { readSetting, saveSetting } from '../src/data.js'

function cpu(){
  const ctx={
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData(img){this.image=img}
  }
  const renderer=new SoftwareRenderer({getContext:()=>ctx},{
    layers:[],size:1024,
    sky:{width:12,height:8,bytes:new Uint8Array(12*8*4).fill(210)},
    decal:{bytes:new Uint8Array(1024*1024*4).fill(255)}
  },1)
  renderer.resize(160,90)
  return renderer
}
const driver=newDriver()
const cam={eye:[0,0,0],target:[0,0,-1],fov:1.04}
const quad=(r,depth,color)=>{
  const m=new Mesh(2)
  m.quad([-1,-1,depth],[1,-1,depth],[1,1,depth],[-1,1,depth],color)
  return {mesh:r.upload(m)}
}
test('La normal de cada cara respeta el orden, la precisión de los puntos y las caras degeneradas',()=>{
  const a=[1718.61,-.0052,-1148.876],b=[1718.575,.076,-1148.2],c=[1717.314,-.057,-1147.551]
  for(const p of [b,new Float32Array(b)])for(const q of [c,new Float32Array(c)]){
    for(const [u,v] of [[p,q],[q,p],[p,p],[p,a]])assert.deepEqual(normal(a,u,v),unit(cross(diff(u,a),diff(v,a))))
  }
})

test('Software path shades and depth-tests overlapping surfaces in either submission order',()=>{
  const r=cpu()
  const red=quad(r,-2,0xff1212),blue=quad(r,-4,0x1515ff)
  const center=45*160+80
  // El fondo lejano cabe en la comprobación por grupos. El próximo
  // ocupa más pantalla y todavía prueba la profundidad píxel a píxel.
  const close=quad(r,-2.5,0x1515ff)
  let pixels,depth
  for(const order of [[blue,red],[red,blue],[close,red],[red,close]]){
    r.render(order,cam,driver,2,13)
    assert.equal(r.triangles,order[1]===blue?2:4)
    if(!pixels){pixels=r.buf.slice();depth=r.z.slice()}
    else {assert.deepEqual(r.buf,pixels);assert.deepEqual(r.z,depth)}
    assert.equal(r.z[center],.5)
    assert.ok(r.ctx.image.data[center*4]>r.ctx.image.data[center*4+2])
    assert.equal(r.z[0],0)
  }
  const day=r.buf[0]
  r.render([blue],cam,driver,5,23)
  assert.equal(r.z[center],.25)
  assert.notEqual(r.buf[0],day)
  assert.ok(r.buf.every(c=>c>>>24===255))
})
test('Dos caras del mismo material reciben niebla según su propia distancia y en cualquier orden',()=>{
  const r=cpu(),cerca=4,lejos=128
  const pared=(m,s,d)=>{
    const x=(s*.5-.25)*d,t=(s*.5+.25)*d,y=.25*d
    m.quad([x,-y,-d],[t,-y,-d],[t,y,-d],[x,y,-d],0x8e190d,M.paint)
  }
  function imagen(orden,tint){
    const m=new Mesh()
    for(const [s,d] of orden)pared(m,s,d)
    r.render([{mesh:r.upload(m),tint}],cam,driver,2,13)
    const i=45*r.width
    assert.equal(r.z[i+40],1/cerca)
    assert.equal(r.z[i+120],1/lejos)
    return [r.buf[i+40],r.buf[i+120]]
  }
  const orden=[[-1,cerca],[1,lejos]],rojo=[1,1,1,0],oscuro=[.35,.8,.8,0]
  const colores=imagen(orden,rojo)
  assert.notEqual(colores[0],colores[1])
  assert.notEqual(imagen(orden,oscuro)[0],colores[0])
  assert.deepEqual(imagen(orden.slice().reverse(),rojo),colores)
})
test('El destello del faro por software sigue al reloj desde el primer fotograma',()=>{
  const r=cpu(),m=new Mesh()
  m.quad([-1,-1,-2],[1,-1,-2],[1,1,-2],[-1,1,-2],0x995522,M.beacon)
  const items=[{mesh:r.upload(m)}]
  const luz=t=>{
    r.render(items,cam,driver,t,23)
    return r.buf[45*160+80]&255
  }
  const encendido=luz(0)
  assert.equal(luz(1/60),encendido)
  assert.ok(luz(.5)<encendido)
  assert.equal(luz(2.1),encendido)
  assert.equal(luz(0),encendido)
})
test('El dibujo por software conserva la fase del semáforo y separa el color de las luces de cada vehículo',()=>{
  const r=cpu(),center=45*160+80
  const sample=(mat,time,tint)=>{
    const m=new Mesh()
    m.quad([-1,-1,-2],[1,-1,-2],[1,1,-2],[-1,1,-2],0x777777,mat,[2,0,2,1])
    r.render([{mesh:r.upload(m),tint}],cam,driver,time,23)
    return r.buf[center]&255
  }
  for(const [mat,on,off] of [[M.red,14,7],[M.green,7,13],[M.amber,13,14]]){
    assert.ok(sample(mat,on)>sample(mat,off))
  }
  const left=[2,1,1,0]
  assert.ok(sample(M.blinkerL,0,left)>sample(M.blinkerR,0,left))
  assert.equal(sample(M.blinkerL,.5,left),sample(M.blinkerL,0))
  assert.ok(sample(M.brake,0,[1,1,1,1])>sample(M.brake,0))
  assert.ok(sample(M.paint,0,[.125,.3,.7,0])<sample(M.paint,0))
})
test('El horizonte por software lee el lienzo de la ortofoto sin hacer otra copia',()=>{
  const r=cpu(),size=2048
  const data=new Uint8ClampedArray(size*size*4)
  data.set([10,20,30,255])
  const ctx={getImageData(x,y,w,h){
    assert.deepEqual([x,y,w,h],[0,0,size,size])
    return {data}
  }}
  r.setOrtho({width:size,height:size,getContext:kind=>kind==='2d'?ctx:null})
  const maps=r.maps[M.ortho]
  assert.equal(maps[0].buffer,data.buffer)
  assert.equal(maps[1].length,size*size/4)
  assert.equal(r.resources().ortho,maps.reduce((sum,m)=>sum+m.byteLength,0))
  r.setOrtho(null)
  assert.equal(r.maps[M.ortho],null)
  assert.equal(r.resources().ortho,0)
})
test('La sierra por software comparte puntos sin cambiar las caras ni la luz de sus laderas',()=>{
  function sierra(webgl){
    const it=landscape(null,webgl)
    let step
    do{step=it.next()}while(!step.done)
    for(const m of step.value){
      assert.equal(m.capacity,m.n,'la reserva cubre exactamente los vértices de la sierra y el mar')
      assert.equal(m.indices.length,m.count,'los cierres y el mar caben sin ampliar los índices')
    }
    return step.value[0]
  }
  const r=cpu(),compacta=sierra(false),completa=sierra(true)
  assert.equal(compacta.count,completa.count)
  assert.ok(compacta.n<completa.n/4)
  assert.equal(compacta.faceNormals.length,compacta.count)
  const a=r.upload(compacta),b=r.upload(completa)
  assert.ok(a.bytes<b.bytes*.3)
  for(let i=0;i<b.idx.length;i++){
    const u=a.idx[i],v=b.idx[i]
    for(let k=0;k<3;k++){
      assert.equal(a.v[u*7+k],b.v[v*7+k])
      assert.equal(a.faceNormals[i-i%3+k],b.s[v*STRIDE+12+k])
    }
  }
  r.resize(320,180)
  let roca=0
  for(const target of [[-4800,138,0],[0,318,-7900],[-2700,81,-5500]])for(const hour of [17,21.5]){
    const camera={eye:[0,31,680],target,fov:.642}
    r.drawFrame([{mesh:b}],camera,driver,2,hour)
    const color=r.buf.slice(),z=r.z.slice()
    for(const d of z)if(d)roca++
    r.drawFrame([{mesh:a}],camera,driver,2,hour)
    assert.deepEqual(r.z,z)
    assert.deepEqual(r.buf,color)
  }
  assert.ok(roca>1000)
})

test('La primera imagen por software se presenta completa con sus transparencias y retrovisores',()=>{
  const r=cpu(),glass=new Mesh()
  glass.quad([-.5,-.5,-1.5],[.5,-.5,-1.5],[.5,.5,-1.5],[-.5,.5,-1.5],0x2466cc,M.autoGlass)
  const items=[{mesh:r.upload(glass),blend:true},{...quad(r,-2,0xff1212),ownCar:true},
    {...quad(r,-1,0x33cc33),hidden:true},quad(r,-5,0xfcbb22)]
  const camera={...cam,inside:true},car={...driver,reverse:.4}
  let pauses=0
  for(const _ of r.firstFrame(items,camera,car,0,16)){
    assert.equal(r.ctx.image,undefined)
    pauses++
  }
  assert.ok(pauses>=3 && r.mirror?.reverse && r.backupView)
  const image=r.ctx.image.data.slice(),depth=r.z.slice()
  r.render(items,camera,car,0,16)
  assert.deepEqual(r.ctx.image.data,image)
  assert.deepEqual(r.z,depth)
})
test('Al repartir las texturas por software se conservan las capas, los tamaños y los alias de los materiales',()=>{
  const canvas={getContext:()=>({})},size=64
  const layers=Array.from({length:37},(_,i)=>
    Uint8ClampedArray.from({length:size*size*4},(_,j)=>(i*31+j*17)%256))
  const surfaces={layers,size,sky:{bytes:new Uint8Array(32*16*4)},decal:{bytes:new Uint8Array(1024*1024*4)}}
  const partial=new SoftwareRenderer(),steps=partial.prepare(canvas,surfaces,2)
  let n=0
  for(const _ of steps)if(partial.maps?.[M.road] && !partial.maps[M.decal])n++
  assert.ok(n>1)
  const direct=new SoftwareRenderer(canvas,surfaces,2)
  assert.equal(partial.profile,direct.profile)
  assert.equal(partial.maps[M.street],partial.maps[M.road])
  assert.equal(partial.maps[M.backlit],partial.maps[M.decal])
  assert.deepEqual(partial.maps,direct.maps)
  const brick=partial.maps[M.buffBrick][0]
  const src=layers[16],expected=new Uint8ClampedArray(src.length)
  for(let i=0;i<src.length;i+=4){
    expected.fill(src[i]*.61+src[i+1]*.71+src[i+2]*.13,i,i+3)
    expected[i+3]=255
  }
  assert.deepEqual(new Uint8ClampedArray(brick.buffer),expected)
})

test('La chapa conserva los pliegues de cerca y un tono uniforme cuando ya no se distinguen',()=>{
  const niveles=cpu().maps[M.siding]
  function contraste(nivel){
    const tonos=nivel.map(c=>c&255)
    return Math.max(...tonos)-Math.min(...tonos)
  }
  const cerca=niveles[0],medio=niveles.at(-3),lejos=niveles.at(-2),fondo=niveles.at(-1)
  assert.ok(contraste(cerca)>75)
  assert.ok(contraste(medio)>0 && contraste(medio)<contraste(cerca)/2)
  assert.equal(lejos.length,4)
  assert.equal(fondo.length,1)
  assert.ok(lejos.every(c=>c===fondo[0]))
  const media=cerca.reduce((s,c)=>s+(c&255),0)/cerca.length
  assert.ok(Math.abs((fondo[0]&255)-media)<3)
})

test('El coche se prepara por piezas y termina con las mismas puertas, lunas e interior',()=>{
  const renderer=()=>{
    const parts=[]
    return {parts,upload(mesh){
      const {vertices,indices}=mesh.data()
      parts.push({v:vertices.slice(),i:indices.slice()})
      return parts.length
    }}
  }
  const r=renderer(),car=new PlayerCar()
  let stages=0
  for(const _ of car.prepare(r))if(car.body && !car.cabin)stages++
  assert.ok(stages>1)
  const other=renderer(),ref=new PlayerCar(other)
  assert.deepEqual(r.parts,other.parts)
  assert.deepEqual(car.doors,ref.doors)
  assert.deepEqual(car.windows,ref.windows)
  assert.equal(car.cabin,ref.cabin)
  assert.equal(car.steering,ref.steering)
})

test('El paso de rueda deja a la vista el disco y los radios aunque gire la dirección',()=>{
  const r=cpu(),modelo=new PlayerCar(r)
  r.resize(192,124)
  for(const lado of [-1,1])for(const eje of [-1,1]){
    const delante=eje<0,z=delante?coupe.front:coupe.rear,x=lado*halfTrack(coupe,delante)
    for(const dy of [0,.119])for(const steer of delante?[-.604,0,.604]:[0]){
      const car={x:0,y:0,z:0,yaw:0,steer,chassis:{offsets:[dy,dy,dy,dy]}}
      const items=[]
      modelo.draw(items,car)
      const rueda=items.filter(o=>(o.mesh===modelo.wheel || o.mesh===modelo.caliper) &&
        o.model[14]*eje>0 && o.model[12]*lado>0)
      assert.equal(rueda.length,2)
      const vista={eye:[lado*1.93,.363+dy,z],target:[x,coupe.r+dy,z],fov:.834}
      r.drawFrame(rueda,vista,car,0,17)
      const referencia=r.z.slice()
      r.drawFrame(items,vista,car,0,17)
      // Al comprimirse la suspensión la aleta puede cubrir parte de
      // la goma. Los bajos no deben asomar por delante de la llanta.
      let vistos=0,tapados=0
      for(let j=0;j<referencia.length;j++){
        if(!referencia[j])continue
        if(dy && (j%192-95.5)**2+(Math.floor(j/192)-61.5)**2>=30**2)continue
        vistos++
        if(r.z[j]>referencia[j]+1e-4)tapados++
      }
      assert.ok(vistos>1000)
      assert.equal(tapados,0,JSON.stringify({lado,eje,dy,steer}))
    }
  }
})

test('La primera zancada actualiza la malla que se flexiona y conserva las demás al mover la cámara',()=>{
  const r=cpu(),m=new Mesh(8)
  const left=r.upload(m),right=r.upload(m)
  assert.equal(left.bounds.length,0)
  m.quad([-.25,-.6,0],[.25,-.6,0],[.25,.1,0],[-.25,.1,0],0x309cff)
  r.update(left,m)
  assert.equal(right.bounds.length,0)
  r.update(right,m)
  assert.notEqual(left.bounds,right.bounds)
  const objects=[{mesh:left,model:pose(-.34,0,-2)},{mesh:right,model:pose(.34,0,-2)}]
  for(const _ of r.firstFrame(objects,cam,driver,0,13)){}
  const initial=r.z.slice(),still=right.bounds.slice(),moving=left.bounds
  for(let i=0;i<2;i++){
    m.floats[i*7+1]+=.08
    m.floats[i*7+2]+=.19
  }
  r.updateVertices(left,m)
  assert.equal(left.bounds,moving)
  assert.notDeepEqual(left.bounds,still)
  assert.deepEqual(right.bounds,still)
  const camera={eye:[.02,.04,.05],target:[0,-.05,-1],fov:1.04}
  objects[0].model[0]=objects[0].model[5]=objects[0].model[10]=.94
  r.render(objects,camera,driver,1/30,13.01)
  assert.notDeepEqual(r.z,initial)
  assert.ok(r.z.some(d=>d>.5))
  const depth=r.z.slice(),image=r.buf.slice()
  // Comparar con la misma pose subida de una vez y sin los límites anteriores.
  objects[0].mesh=r.upload(m)
  r.render(objects,camera,driver,1/30,13.01)
  assert.deepEqual(r.z,depth)
  assert.deepEqual(r.buf,image)
})

test('Cada lote incluye los vértices compartidos con otros lotes al flexionar una malla',()=>{
  const r=cpu(),m=new Mesh(8)
  for(const p of [[-.5,-.4,-2],[.5,-.4,-2],[0,.4,-2],[-1,0,-2],[.9,0,-2]]){
    m.vertex(p,[0,0,1],0x309cff,M.plain)
  }
  for(let i=0;i<24;i++)m.index(0,1,2)
  for(let i=0;i<24;i++)m.index(1,4,0)
  m.index(0,2,3)
  const grupos=r.vertexGroups(m,i=>i===2)
  const izquierda=r.upload(m),derecha=r.upload(m),quieta=derecha.bounds.slice()
  const inicial=izquierda.bounds
  for(const y of [.7,-.99,.24]){
    m.floats[2*7+1]=y
    r.updateVertices(izquierda,m,grupos)
    const completa=r.upload(m)
    assert.equal(izquierda.bounds,inicial)
    assert.deepEqual(izquierda.bounds,completa.bounds)
    assert.deepEqual(izquierda.bounds.subarray(6,12),quieta.subarray(6,12))
    assert.notDeepEqual(izquierda.bounds.subarray(0,6),quieta.subarray(0,6))
    assert.notDeepEqual(izquierda.bounds.subarray(12),quieta.subarray(12))
    assert.deepEqual(derecha.bounds,quieta)
    r.drawFrame([{mesh:izquierda}],cam,driver,0,13)
    const imagen=r.buf.slice(),z=r.z.slice()
    r.drawFrame([{mesh:completa}],cam,driver,0,13)
    assert.deepEqual(r.z,z)
    assert.deepEqual(r.buf,imagen)
  }
})

test('Los índices de 32 bits no pierden los vértices del último lote de ocho caras',()=>{
  const r=cpu(),m=new Mesh(65537,27)
  m.vertex([-.5,.2,-4],[0,0,1],0xcf4212)
  m.vertex([.5,.4,-4],[0,0,1],0xcf4212)
  m.vertex([.2,.9,-4],[0,0,1],0xcf4212)
  m.n=65536
  const ultimo=m.vertex([.1,1,-4],[0,0,1],0xcf4212)
  m.faceNormals=new Float32Array(9*3)
  for(let i=0;i<8;i++)m.index(0,1,2)
  m.index(0,1,ultimo)
  const gpu=r.upload(m),inicial=gpu.bounds.slice()
  const grupos=r.vertexGroups(m,i=>i===ultimo)
  assert.deepEqual(grupos,Uint32Array.of(0,3,0,1,ultimo))
  m.floats[ultimo*7+1]=1.7
  r.updateVertices(gpu,m,grupos)
  assert.deepEqual(gpu.bounds,r.upload(m).bounds)
  assert.deepEqual(gpu.bounds.subarray(0,6),inicial.subarray(0,6))
  assert.notDeepEqual(gpu.bounds.subarray(6),inicial.subarray(6))
})

test('Al doblar la ropa y gesticular las cajas coinciden con la malla completa en cada pose',()=>{
  const r=cpu(),gente=new People(r,true)
  gente.build().next()
  const update=r.updateVertices.bind(r)
  const porMalla=new Map()
  r.updateVertices=(gpu,m,grupos)=>{
    assert.ok(grupos)
    if(!porMalla.has(m))porMalla.set(m,{grupos,lados:new Set()})
    const anterior=porMalla.get(m)
    assert.equal(grupos,anterior.grupos)
    anterior.lados.add(gpu)
    update(gpu,m,grupos)
    const completa=r.upload(m)
    assert.deepEqual(gpu.c,completa.c)
    assert.deepEqual(gpu.bounds,completa.bounds)
  }
  const p={x:0,z:-2,y:0,yaw:.14,phase:0,gait:1,speed:5.89,jump:0}
  for(let i=0;i<20;i++){
    p.phase=.43*i
    p.speech=.83*Math.abs(Math.sin(.42*i))
    gente.draw([],p,0,1.42+i/42)
  }
  assert.deepEqual([...porMalla.values()].map(b=>b.lados.size).sort(),[1,2,2])
})

test('Al girar la pantalla se descarta la imagen parcial del tamaño anterior',()=>{
  const r=cpu(),items=[quad(r,-3,0xfe3030),quad(r,-2,0x3e4eb0)]
  const first=r.firstFrame(items,cam,driver,0,15)
  while(!r.triangles)assert.ok(!first.next().done)
  r.resize(90,160)
  assert.ok(first.next().done)
  assert.equal(r.ctx.image,undefined)
  for(const _ of r.firstFrame(items,cam,driver,0,15)){}
  assert.equal(r.ctx.image,r.rgba)
  assert.equal(r.z[80*90+45],.5)
})
test('La proyección por software sigue a cada modelo al cambiar de cámara y resolución',()=>{
  const r=cpu(),face=quad(r,0,0xff1212)
  for(const [model,distance,w,h] of [
    [pose(13,1,-9,.82,.16,.4),3,161,91],
    [pose(-5,3,7,-1.62,-.28),6,129,33],
    [pose(0,0,-2),2,161,91]
  ]){
    r.resize(w,h)
    const eye=point(model,[0,0,distance]),target=point(model,[0,0,0])
    r.render([{...face,model}],{eye,target,fov:1},driver,1,14)
    // Con dimensiones impares, el rayo central pasa por el centro de la cara.
    assert.ok(Math.abs(r.z[(w*h-1)/2]-1/distance)<1e-6)
    assert.equal(r.z[0],0)
  }
})
test('Una pared tapa el modelo completo solo desde el lado cubierto y sin perder piezas ampliadas',()=>{
  const r=cpu(),wall=quad(r,-4,0xff1212)
  const part={...quad(r,0,0x1515ff),model:pose(0,0,-10,.2),parked:true}
  r.render([wall],cam,driver,2,13)
  const pixels=r.buf.slice(),depth=r.z.slice()
  r.render([wall,part],cam,driver,2,13)
  // El grupo oculto se descarta antes de transformar su primer vértice.
  assert.notEqual(r.used[0],r.serial)
  assert.deepEqual(r.buf,pixels)
  assert.deepEqual(r.z,depth)
  const side={...cam,eye:[3,0,0],target:[3,0,-1]}
  r.render([wall,part],side,driver,2,13)
  assert.equal(r.used[0],r.serial)
  assert.ok(r.z.some(z=>z>.09 && z<.11))
  // El centro queda detrás de la pared, pero sobresale un extremo.
  part.model=pose(2.2,0,-10)
  r.render([wall,part],cam,driver,2,13)
  assert.ok(r.z.some(z=>Math.abs(z-.1)<1e-6))
  part.model=pose(0,0,-10)
  part.model[5]=3
  r.render([wall,part],cam,driver,2,13)
  assert.ok(r.z.some(z=>Math.abs(z-.1)<1e-6))
})
test('El descarte por software distingue la altura de una valla y las piezas ampliadas en los bordes',()=>{
  const r=cpu(),wall=quad(r,-4,0xff1212)
  wall.model=pose(0,0,0)
  wall.model[5]=.15
  const mesh=new Mesh(2)
  mesh.quad([-2,-.12,0],[2,-.12,0],[2,.12,0],[-2,.12,0],0x40b8ff)
  const rail={mesh:r.upload(mesh),model:pose(0,0,-10)}
  r.render([wall,rail],cam,driver,2,13)
  // Una esfera de dos metros sobresaldría por encima y por debajo.
  assert.notEqual(r.used[0],r.serial)
  assert.ok(!r.z.some(z=>Math.abs(z-.1)<1e-6))
  const bounds=rail.mesh.bounds
  for(let i=0;i<mesh.n;i++)mesh.floats[i*7+1]+=.4
  r.updateVertices(rail.mesh,mesh)
  assert.equal(rail.mesh.bounds,bounds)
  r.render([wall,rail],cam,driver,2,13)
  assert.equal(r.used[0],r.serial)
  assert.ok(r.z.some(z=>Math.abs(z-.1)<1e-6))
  // El centro queda fuera de campo. Al ampliar la valla por un solo
  // eje aparece un extremo en el borde, incluso al reflejar el modelo.
  for(const sign of [-1,1]){
    rail.model=pose(sign*14,-.4,-10)
    r.render([rail],cam,driver,2,13)
    assert.notEqual(r.used[0],r.serial)
    rail.model[0]=sign*3
    r.render([rail],cam,driver,2,13)
    const edge=45*160+(sign>0?159:0)
    assert.ok(Math.abs(r.z[edge]-.1)<1e-6)
  }
})
test('La profundidad por software detecta un hueco de un píxel también al final de cada fila',()=>{
  const r=cpu(),m=new Mesh()
  r.beginFrame(cam,driver,2,13)
  const x=u=>(u-r.hx)*4/r.focal
  // 79 columnas de píxeles, con tres al final del último bloque de cuatro.
  m.quad([x(40.2),-.8,-4],[x(119.1),-.8,-4],[x(119.1),.8,-4],[x(40.2),.8,-4],0x40b8ff)
  for(let i=1;i<12;i++){m.index(0,1,2);m.index(0,2,3)}
  const fondo={mesh:r.upload(m)}
  r.z.fill(.5)
  r.draw(fondo)
  assert.notEqual(r.used[0],r.serial)
  for(const u of [40,41,42,43,116,117,118]){
    const i=40*r.width+u
    r.z.fill(.5)
    r.z[i]=0
    r.draw(fondo)
    assert.equal(r.z[i],.25)
    assert.equal(r.z[i-1],.5)
    assert.equal(r.z[i+1],.5)
  }
})
test('Dos grupos por software pueden compartir el vértice que queda dentro de la cámara',()=>{
  const r=cpu(),m=new Mesh()
  // El primer grupo cabe entero en pantalla. El último triángulo se
  // recorta por el plano cercano y solo comparte el vértice de la punta.
  const v=p=>m.vertex(p,[0,0,1],0xcf6731)
  const punta=v([0,0,-3]),a=v([-.58,-.34,-3]),b=v([-.58,.34,-3])
  for(let i=0;i<24;i++)m.index(punta,a,b)
  m.index(punta,v([.44,-.21,-.05]),v([.44,.21,-.09]))
  const item={mesh:r.upload(m)}
  const lado={...cam,eye:[0,0,-6],target:[0,0,-7]}
  r.render([item],lado,driver,2,13)
  assert.ok(r.z.every(d=>!d))
  r.flags.fill(31)
  r.render([item],cam,driver,2,13)
  assert.ok(r.z[45*160+73]>0)
  assert.ok(r.z[45*160+134]>0)
  const color=r.buf.slice(),prof=r.z.slice()
  // Forzar el recorte habitual incluso para el primer grupo.
  item.mesh.bounds[5]=20
  r.render([item],cam,driver,2,13)
  assert.deepEqual(r.buf,color)
  assert.deepEqual(r.z,prof)
})
test('El agua por software puede asomar por los dos bordes de un obstáculo al moverse',()=>{
  const r=cpu(),wall=quad(r,-2,0xeecc99)
  wall.model=pose(0,0,0)
  wall.model[5]=.2
  for(const sign of [-1,1]){
    const water=new Mesh(2)
    water.quad([-.2,-.12,-6],[.2,-.12,-6],[.2,.12,-6],[-.2,.12,-6],
      0x4488ee,M.fountain,[0,sign,0,sign])
    const items=[wall,{mesh:r.upload(water)}]
    // Los dos extremos de la oscilación del chorro, con U = 0.
    r.render(items,cam,driver,.5*Math.PI/2.08,13)
    assert.ok(!r.z.some(z=>Math.abs(z-1/6)<1e-6))
    r.render(items,cam,driver,1.5*Math.PI/2.08,13)
    const row=45+sign*11
    assert.ok(Math.abs(r.z[row*160+80]-1/6)<1e-6)
  }
})
test('Al recuperar Equilibrado vuelven el alcance, la imagen y la profundidad por software',()=>{
  const r=cpu(),sign=new Mesh(2)
  sign.quad([-25,-12,-270],[25,-12,-270],[25,12,-270],[-25,12,-270],0xffcc00)
  const items=[{mesh:r.upload(sign)}]
  r.render(items,cam,driver,2,14)
  const image=r.ctx.image.data.slice(),depth=r.z.slice()
  assert.ok(depth[45*160+80]>0)
  r.setQuality(0)
  r.resize(127,71)
  r.render(items,cam,driver,2,14)
  assert.equal(r.ctx.image.data.length,127*71*4)
  assert.equal(r.z[35*127+63],0)
  r.setQuality(1)
  r.resize(160,90)
  r.render(items,cam,driver,2,14)
  assert.deepEqual(r.ctx.image.data,image)
  assert.deepEqual(r.z,depth)
})
test('El modo por software omite la iluminación de las caras tapadas y conserva las visibles en parte',()=>{
  const r=cpu(),front=quad(r,-2,0xff1212),back=quad(r,-4,0x1515ff)
  let lit=0
  const shade=r.shade
  r.shade=function(...args){lit++;shade.apply(this,args)}
  r.render([front],cam,driver,2,13)
  const pixels=r.buf.slice(),calls=lit
  assert.ok(calls>0)
  lit=0
  r.render([front,back],cam,driver,2,13)
  assert.equal(lit,calls)
  assert.deepEqual(r.buf,pixels)
  const wall=new Mesh()
  wall.quad([-2,-2,-5],[2,-2,-5],[2,2,-5],[-2,2,-5],0xe9e9ee,M.granito)
  const textured={mesh:r.upload(wall)}
  r.render([back,textured],cam,driver,2,13)
  assert.equal(r.z[45*160+80],.25)
  assert.equal(r.z[45*160+108],Math.fround(.2))
  const partial=r.buf.slice()
  r.render([textured,back],cam,driver,2,13)
  assert.deepEqual(r.buf,partial)
})
test('Las ventanas se encienden por huecos y mantienen la luz al mover la cámara',()=>{
  const r=cpu(),m=new Mesh()
  r.maps[M.levante]=Array.from({length:7},(_,i)=>new Uint32Array((256>>i)**2).fill(0xff32281d))
  m.quad([-1,-1,-2],[1,-1,-2],[1,1,-2],[-1,1,-2],0xffffff,M.levante)
  const block={mesh:r.upload(m)}
  const windows=()=>Array.from({length:16},(_,i)=>{
    const x=50+(i%4)*20,y=15+(i>>2)*20
    return (r.buf[y*160+x]&255)>128
  })
  r.render([block],cam,driver,2,13)
  assert.ok(windows().every(on=>!on))
  r.render([block],cam,driver,2,23)
  const lit=windows()
  assert.ok(lit.some(Boolean) && lit.some(on=>!on))
  r.render([block],{...cam,eye:[.025,0,0],target:[.025,0,-1]},driver,3,23)
  assert.deepEqual(windows(),lit)
})
test('El mar por software conserva la profundidad y refleja el cielo según la distancia y la hora',()=>{
  const r=cpu(),m=new Mesh()
  m.floor(0,-1.7,-500,2000,1000,0xffffff,M.sea)
  const sea={mesh:r.upload(m)}
  const near=83*160+80,far=45*160+80
  r.render([sea],cam,driver,2,13)
  const day=r.buf.slice(),depth=r.z.slice()
  assert.ok(depth[near]>depth[far] && depth[far]>0)
  assert.equal(depth[30*160+80],0)
  assert.ok((day[far]&255)>(day[near]&255)+40)
  assert.ok(((day[near]>>8)&255)>(day[near]&255)+50)
  r.render([sea],cam,driver,3,13)
  assert.notDeepEqual(r.buf,day)
  assert.deepEqual(r.z,depth)
  r.render([sea],cam,driver,2,13)
  assert.deepEqual(r.buf,day)
  r.render([sea],cam,driver,2,23)
  assert.ok(((r.buf[near]>>8)&255)<((day[near]>>8)&255)*.5)
  assert.deepEqual(r.z,depth)
  const wall=quad(r,-2,0xff1212)
  for(const order of [[wall,sea],[sea,wall]]){
    r.render(order,cam,driver,2,13)
    assert.equal(r.z[near],.5)
    assert.ok((r.buf[near]&255)>((r.buf[near]>>8)&255))
    assert.equal(r.buf[83*160+12],day[83*160+12])
  }
  r.render([],cam,driver,2,13)
  assert.ok(r.z.every(d=>d===0))
  assert.notEqual(r.buf[near],day[near])
  assert.equal(r.buf[near],r.buf[far])
})
test('El cielo por software cruza la costura del panorama sin mostrar el lado opuesto',()=>{
  const r=cpu()
  const {width:w}=r.sky
  for(let i=0;i<r.clouds.length;i++)r.clouds[i]=i%w===0 || i%w===w-1?0xff0000ff:0xff00ff00
  r.render([],{...cam,target:[-1,.52,0]},driver,2,13)
  for(let x=75;x<=85;x++){
    const color=r.buf[45*160+x]
    assert.ok((color&255)>((color>>8)&255))
  }
})
test('A pie en primera persona el coche aparcado no activa los retrovisores por software',()=>{
  const r=cpu(),car={...driver,reverse:.4},camera={...cam,inside:true}
  const items=[{...quad(r,-2,0xaa2200),ownCar:true}]
  r.render(items,camera,car,1,16,false)
  assert.ok(!r.mirror && !r.backupView)
  r.render(items,camera,car,2,16,true)
  assert.equal(r.mirror.time,2)
  assert.equal(r.mirror.reverse,true)
  assert.ok(r.backupView && r.maps[M.dashboard]===r.backupMap)
  r.render(items,camera,car,3,16,false)
  assert.equal(r.mirror.time,2)
  assert.notEqual(r.maps[M.dashboard],r.backupMap)
  r.render(items,{...camera,passenger:true},car,4,16,true)
  assert.equal(r.mirror.time,2)
})

test('WebGL conserva el reflejo de la pintura y reserva los espejos para la cabina',()=>{
  const targets=[],shader={use(){},int(){},vec3(){},mat(){}}
  const r={quality:1,width:160,height:90,faceSize:64,mirrorWidth:128,mirrorHeight:32,
    gl:{enable(){},depthFunc(){},bindFramebuffer(_,id){targets.push(id)},clear(){},viewport(){},bindVertexArray(){},drawArrays(){}},
    probeTarget:'pintura',mirrorTarget:'espejos',backupTarget:'trasera',
    capture:shader,sky:shader,environment(){},draw(){},neighborhood(){return []}}
  const car={...driver,reverse:.4},camera={...cam,inside:true}
  const capture=cabin=>Renderer.prototype.captureSurroundings.call(r,[{ownCar:true}],camera,car,1,16,{},cabin)
  capture(false)
  assert.deepEqual(targets,[])
  assert.equal(r.backup,null)
  r.quality=2
  capture(false)
  assert.deepEqual(targets,['pintura'])
  capture(true)
  assert.deepEqual(targets,['pintura','espejos','trasera'])
  capture(false)
  assert.equal(r.backup,null)
  assert.equal(targets.length,3)
})

test('El reflejo de la pintura y los espejos se reparten entre fotogramas al conducir',()=>{
  const shader={use(){},int(){},vec3(){},mat(){}}
  // Cada llamada a draw es una pasada: una cara del cubo o un espejo.
  const rig=(quality,extra={})=>{
    const log=[]
    let target=null,scissor=false,cell=null
    const r={quality,width:1280,height:720,faceSize:64,mirrorWidth:128,mirrorHeight:32,frame:0,
      gl:{SCISSOR_TEST:'recorte',enable(v){if(v==='recorte')scissor=true},disable(v){if(v==='recorte')scissor=false},
        depthFunc(){},bindFramebuffer(_,id){target=id},clear(){log.at(-1).clears.push(scissor?cell:target)},
        scissor(...box){cell=box.join()},viewport(...box){this.port=box.join()},bindVertexArray(){},drawArrays(){}},
      probeTarget:'pintura',mirrorTarget:'espejos',backupTarget:'trasera',
      capture:shader,sky:shader,environment(){},neighborhood(){return []},
      draw(){log.at(-1)[target]++;if(target==='pintura')log.at(-1).cells.push(this.gl.port)},...extra}
    const frame=(camera,car,time,cabin)=>{
      r.frame++
      log.push({pintura:0,espejos:0,trasera:0,clears:[],cells:[]})
      assert.equal(scissor,false)
      Renderer.prototype.captureSurroundings.call(r,[{ownCar:true}],camera,car,time,16,{},cabin)
      assert.equal(scissor,false,'el recorte no llega a la escena')
      return log.at(-1)
    }
    return {r,log,frame}
  }
  // 50 km/h hacia el norte a 60 fotogramas por segundo, con la cámara detrás.
  const speed=50/3.6,dt=1/60
  const at=i=>({...driver,x:0,z:-speed*dt*i,yaw:0,reverse:0})
  const chase=car=>({...cam,eye:[car.x,car.y+2,car.z+6],target:[car.x,car.y+1,car.z]})
  // Antes: las seis caras a la vez cada vez que el coche avanzaba 0,38 m.
  const before=[]
  for(let i=0,last=null;i<12;i++){
    const car=at(i),fresh=!last || Math.hypot(last.x-car.x,last.z-car.z)>.38 || i*dt-last.time>.35
    if(fresh)last={x:car.x,z:car.z,time:i*dt}
    before.push(fresh?6:0)
  }
  assert.deepEqual(before,[6,0,6,0,6,0,6,0,6,0,6,0])
  const paint=rig(2)
  for(let i=0;i<12;i++){const car=at(i);paint.frame(chase(car),car,i*dt,false)}
  const after=paint.log.map(f=>f.pintura)
  // La primera captura es completa. Después, ningún fotograma paga más de dos.
  assert.deepEqual(after,[6,0,2,2,2,2,2,2,2,2,2,2])
  assert.equal(Math.max(...after.slice(1)),2)
  assert.equal(Math.max(...before.slice(1)),6)
  assert.deepEqual(paint.log[0].clears,['pintura'])
  // Una cara por turnos solo borra su celda del atlas.
  assert.deepEqual(paint.log[2].clears,paint.log[2].cells)
  assert.equal(paint.log[2].cells.length,2)
  // La de delante (−Z con rumbo norte) abre el turno y repite antes que el
  // suelo, pero ninguna cara se queda más de tres pasos de 0,38 m atrás.
  assert.equal(paint.log[2].cells[0],[0,64,64,64].join())
  assert.equal(new Set(paint.log.slice(2,8).flatMap(f=>f.cells)).size,6)
  assert.equal(paint.r.lastProbe.faces.length,6)
  for(const f of paint.r.lastProbe.faces)assert.ok(Math.hypot(f.x-at(11).x,f.z-at(11).z)<3*.38+speed*dt)
  // Un salto de posición o de hora vuelve a capturar las seis.
  const far={...at(11),x:400}
  assert.equal(paint.frame(chase(far),far,12*dt,false).pintura,6)
  assert.equal(probeTurn(paint.r.lastProbe,2,far,12*dt,19).length,6)
  // El garaje rehace el cubo entero cuando le toca, no por caras.
  assert.equal(probeTurn(paint.r.lastProbe,2,far,12*dt+.36,16).length,2)
  assert.equal(probeTurn(paint.r.lastProbe,2,far,12*dt+.36,16,[]).length,6)
  assert.equal(probeTurn(paint.r.lastProbe,2,far,12*dt+.1,16,[]).length,0)
  // Muy deprisa se abre un tercer turno antes que dejar crecer la costura.
  const fast=rig(2)
  for(let i=0;i<12;i++){const car={...at(i),z:-1.1*i};fast.frame(chase(car),car,i/30,false)}
  assert.deepEqual(fast.log.map(f=>f.pintura),[6,2,3,4,3,3,3,3,3,3,3,3])

  // En cabina, Equilibrado rehace los espejos en fotogramas alternos.
  const inside=car=>({...cam,inside:true,eye:[car.x,car.y+1.2,car.z],target:[car.x,car.y+1.2,car.z-1]})
  const drive=(q,extra,gear=()=>0)=>{
    const cabin=rig(q,extra),car=at(0)
    for(let i=0;i<12;i++){
      car.z=at(i).z
      car.reverse=gear(i)
      cabin.frame(inside(car),car,i*dt,true)
    }
    return cabin.log.map(f=>f.espejos+f.trasera)
  }
  const views=drive(3)[0]
  assert.ok(views>=1 && views<=3)
  assert.deepEqual(drive(1),[views,0,views,0,views,0,views,0,views,0,views,0])
  assert.deepEqual(drive(0),drive(1))
  // Alto y Ultra los rehacen siempre, salvo con la calidad automática
  // reducida o cuando el cristal ocupa pocos píxeles.
  assert.deepEqual(drive(2),Array(12).fill(views))
  assert.deepEqual(drive(3),Array(12).fill(views))
  assert.deepEqual(drive(3,{reduced:true}),drive(1))
  assert.deepEqual(drive(2,{width:480,height:270}),drive(1))
  // La cámara trasera se dibuja en el mismo fotograma en que entra la marcha.
  const backing=drive(1,{},i=>i>=5?.4:0)
  assert.equal(backing[4],views)
  assert.equal(backing[5],views+1)
  assert.equal(backing[6],0)
  // Al volver a la cabina, y tras pedir una foto, el primer fotograma es completo.
  const cabin=rig(1)
  const car=at(0)
  assert.equal(cabin.frame(inside(car),car,0,true).espejos,views)
  assert.equal(cabin.frame(inside(car),car,dt,false).espejos,0)
  assert.equal(cabin.frame(inside(car),car,2*dt,true).espejos,views)
  assert.equal(cabin.frame(inside(car),car,3*dt,true).espejos,0)
  cabin.frame(inside(car),car,4*dt,true)
  cabin.r.lastProbe=cabin.r.mirrorKept=null
  assert.equal(cabin.frame(inside(car),car,5*dt,true).espejos,views)
  // Otro coche, como el del garaje, no hereda los espejos del anterior.
  cabin.frame(inside(car),car,6*dt,true)
  cabin.frame(inside(car),car,7*dt,true)
  assert.equal(cabin.frame(inside(car),{...car},8*dt,true).espejos,views)
})

test('El dibujo por software conserva las caras finas que cubren centros de píxel',()=>{
  const r=cpu(),m=new Mesh(),triangle=r.triangle
  r.resize(161,91)
  // El origen se proyecta en el centro exacto de la fila 45 y la columna 80.
  m.tri([-.48,.004,-1],[.48,.004,-1],[0,.001,-1],0xff0000)
  m.tri([-.48,0,-1],[.48,0,-1],[0,-.004,-1],0x00ff00)
  m.tri([.004,-.48,-1],[.004,.48,-1],[.001,0,-1],0xff0000)
  m.tri([0,-.48,-1],[0,.48,-1],[.004,0,-1],0x00ff00)
  let caras=0
  r.triangle=function(...args){
    caras++
    triangle.apply(this,args)
  }
  r.drawFrame([{mesh:r.upload(m)}],cam,driver,2,17)
  assert.equal(caras,2)
  assert.ok(r.z[45*161+80]>0)
  assert.ok(r.z[45*161+90]>0 && r.z[55*161+80]>0)
  assert.ok(r.z.every((d,i)=>!d || Math.floor(i/161)===45 || i%161===80))
})

test('El paseo conserva la diagonal roja y crema y pierde contraste con la distancia',()=>{
  const levels=cpu().maps[M.maritime],near=levels[0]
  const band=y=>[4,12,20,28].map(x=>{
    const p=near[y*256+x]
    return (p>>8&255)<.8*(p&255)?'R':'C'
  }).join('')
  // Dos losas en diagonal y dos de vuelta hasta el siguiente pico.
  assert.deepEqual([2,14,48,60,66,80,112,124].map(band),
    ['CRRC','RRCC','CCRR','CRRC','CRRC','CCRR','RRCC','CRRC'])
  assert.ok(near.every((p,i)=>p===near[(i%32)+((i>>8)%128)*256]))
  const contrast=levels.map(level=>{
    let lo=1,hi=0
    for(const p of level){
      const ratio=(p>>8&255)/(p&255)
      lo=Math.min(lo,ratio);hi=Math.max(hi,ratio)
    }
    return hi-lo
  })
  assert.ok(contrast[0]>.3 && contrast.at(-1)<.01)
  assert.ok(contrast.slice(1).every((v,i)=>v<=contrast[i] && contrast[i]-v<.18))
})

test('Las farolas calientan el suelo cercano por software sin cambiar la profundidad ni la luz del día',()=>{
  const r=cpu(),eye=[0,1.66,0],vista={...cam,eye,target:[0,0,-4]}
  const punto=45*160+80,canal=(p,i)=>p>>i&255
  const fuentes=[[0,6,-4,1.1]]
  let consultas=0
  for(const mat of [M.plaster,M.maritime]){
    const losas=new Mesh()
    for(let i=-6;i<6;i++)for(let j=-12;j<=0;j++)losas.floor(i+.5,0,j+.5,1,1,0xcacaca,mat)
    const escena=[{mesh:r.upload(losas)}]
    const dibujar=(hora,fuente,camera=vista)=>{
      r.lightSources=fuente
      r.drawFrame(escena,camera,driver,2,hora)
      return r.buf.slice()
    }
    const encender=()=>{consultas++;return fuentes}
    const base=consultas
    assert.deepEqual(dibujar(13,encender),dibujar(13,null))
    for(const modo of [{room:{id:8,cos:1,sin:0}},{aerial:true,radius:170},{studio:true}]){
      assert.deepEqual(dibujar(23,encender,{...vista,...modo}),dibujar(23,null,{...vista,...modo}))
    }
    assert.equal(consultas,base)
    const oscuro=dibujar(23,null),z=r.z.slice()
    assert.ok(z[punto]>0)
    assert.deepEqual(dibujar(23,()=>[[0,-2,-4,1]]),oscuro)
    assert.deepEqual(dibujar(23,()=>[[100,6,-4,1]]),oscuro)
    const luz=dibujar(23,encender)
    assert.deepEqual(r.z,z)
    const diferencia=[0,8,16].map(k=>canal(luz[punto],k)-canal(oscuro[punto],k))
    assert.ok(diferencia[0]>diferencia[2] && diferencia[1]>0 && diferencia[2]>0)
    assert.deepEqual(dibujar(23,encender),luz)
    assert.deepEqual(dibujar(23,()=>[]),oscuro)
    assert.deepEqual(dibujar(23,encender),luz)
  }
})
test('Una pared tapa el resplandor de la farola y el cielo queda libre al cambiar de calle',()=>{
  const r=cpu(),pared=quad(r,-2,0x552d22),centro=45*r.width+80
  const foco=[[0,0,-6,1]]
  const ver=(objetos,fuentes,vista=cam)=>{
    r.lightSources=()=>fuentes
    r.drawFrame(objetos,vista,driver,2,23)
    return r.buf.slice()
  }
  const fondo=ver([],[]),luz=ver([],foco)
  assert.ok((luz[centro]&255)>(fondo[centro]&255))
  assert.ok(r.z.every(d=>!d))
  assert.deepEqual(ver([pared],foco),ver([pared],[]))
  const otro={...cam,eye:[-96,0,44],target:[-96,0,43]}
  assert.deepEqual(ver([],foco,otro),fondo)
  assert.deepEqual(ver([],foco),luz)
})
test('La textura por software conserva la perspectiva a ambos lados de un recorte',()=>{
  const r=cpu(),near=.115
  const mesh=vertices=>{
    const m=new Mesh()
    for(const [x,y,z,u,v] of vertices)m.vertex([x,y,z],[0,0,1],0xffffff,M.maritime,u,v)
    m.index(0,1,2)
    if(vertices.length===4)m.index(0,2,3)
    return {mesh:r.upload(m)}
  }
  const corte=(a,b)=>{
    const t=(-near-a[2])/(b[2]-a[2])
    return a.map((v,i)=>v+(b[i]-v)*t)
  }
  const a=[-.12,-.082,-.23,.11,.93],c=[-.011,.138,.021,.42,.17]
  for(const z of [-.26,-.04]){
    // Con uno o dos vértices detrás del plano queda un cuadrilátero o un triángulo.
    const b=[.109,-.081,z,.95,.69]
    const visible=z< -near?[corte(c,a),a,b,corte(b,c)]:[corte(c,a),a,corte(a,b)]
    r.drawFrame([mesh(visible)],cam,driver,2,17)
    const color=r.buf.slice(),depth=r.z.slice()
    assert.ok(depth.filter(d=>d>0).length>600)
    assert.ok(new Set(color.filter((_,i)=>depth[i])).size>8)
    r.drawFrame([mesh([a,b,c])],cam,driver,2,17)
    assert.ok(r.z.every((d,i)=>Math.abs(d-depth[i])<.00001))
    // La malla de referencia redondea una vez más a float32 al guardar las UV.
    assert.ok(r.buf.filter((p,i)=>p!==color[i]).length<=2)
  }
})

test('El recorte de una bandera sigue el viento cuando la cámara atraviesa la tela',()=>{
  const r=cpu(),normal=[0,0,1]
  const pts=[[-.12,-.082,-.34],[.145,-.079,-.33],[-.011,.138,.027]].map(p=>p.map(Math.fround))
  const flag=new Mesh()
  flag.tri(...pts,0xe54432,M.pennant,normal)
  const moving={mesh:r.upload(flag)}
  for(const time of [.42,1.19,3.83]){
    const m=new Mesh()
    const vertices=pts.map(([x,y,z],i)=>{
      const free=[0,1,.5][i]
      const d=breeze(x,y,z,time,free)
      return [x,y+.157*d,z+d]
    })
    m.tri(...vertices,0xe54432,0,normal)
    r.drawFrame([{mesh:r.upload(m)}],cam,driver,time,17)
    const depth=r.z.slice()
    r.drawFrame([moving],cam,driver,time,17)
    assert.ok(depth.filter(d=>d>0).length>600)
    assert.ok(r.z.every((d,i)=>Math.abs(d-depth[i])<.00001))
  }
})

test('Software path clips a triangle at the camera and can update the rear view independently',()=>{
  const r=cpu()
  const m=new Mesh()
  m.tri([-.47,-.82,-1],[.65,-.79,-1],[0,.3,.04],0x18ff19)
  const mesh=r.upload(m)
  r.render([{mesh}],cam,driver,1,16)
  assert.ok(r.z.some(d=>d>0))
  assert.ok(r.z.every(d=>Number.isFinite(d) && d>=0 && d<=1/.115+.01))
  const car=quad(r,-2,0xff0000)
  const behind=quad(r,5,0x0000ff)
  r.setNavigation({bytes:new Uint8Array(256*256*4)})
  for(const t of [3,5]){
    r.render([{...car,ownCar:true},behind],{...cam,inside:true},driver,t,15)
    assert.equal(r.z.length,160*90)
    assert.equal(r.mirror.time,t)
    assert.ok(r.mirror.depth.some(v=>v>0))
    assert.equal(r.maps[M.mirror][0].length,128*128)
  }
})
test('Meshes for traffic, animated people, dashboard and car have valid positions, UVs and indices',()=>{
  let total=0
  const types=new Set(Object.values(M))
  const r={
    quality:2,upload(mesh){const result={};this.update(result,mesh);return result},
    update(gpu,mesh){
      const {vertices,indices}=mesh.data()
      const v=new Float32Array(vertices.buffer)
      assert.equal(vertices.byteLength,mesh.n*STRIDE)
      assert.equal(indices.length%3,0)
      for(const i of indices)assert.ok(i<mesh.n)
      for(let i=0;i<mesh.n;i++){
        assert.ok(types.has(vertices[i*STRIDE+15]))
        for(const n of [0,1,2,5,6])assert.ok(Number.isFinite(v[i*7+n]))
      }
      gpu.count=indices.length
      total+=mesh.n
    }
  }
  const people=new People(r)
  const traffic=new TrafficView(r,people)
  const rider={x:0,y:.4,z:0,yaw:1.55,steer:.25,lean:-.22,pitch:.012,style:2,
    spin:-3,frontSpin:-3.2,cycle:{t:.68,impulso:.8,apoyo:0}}
  const before=structuredClone(rider)
  for(const z of [1,54]){
    people.eye=[0,1.7,z]
    const a=[],b=[]
    traffic.cycles.draw(a,rider,3)
    const uploaded=total
    traffic.cycles.draw(b,rider,3)
    assert.ok(a.length>20 && a.every(el=>el.mesh && el.model.every(Number.isFinite)))
    assert.equal(total,uploaded)
    assert.deepEqual(a,b)
    assert.deepEqual(rider,before)
  }
  const car=new PlayerCar(r)
  const items=[]
  for(const inside of [false,true])car.draw(items,driver,inside,false)
  people.draw(items,{...driver,phase:.8,gait:1,jump:0},0,3.8)
  assert.ok(items.some(i=>i.ownCar))
  assert.ok(total>18000)
  r.width=1380;r.height=822
  const scene=new Showroom(r,car)
  r.render=(list,camera)=>{
    assert.ok(camera.eye.concat(camera.target).every(Number.isFinite))
    assert.ok(list.filter(o=>o.ownCar && !o.hidden).length>=5)
    assert.ok(list.every(o=>!o.model || o.model.every(Number.isFinite)))
  }
  for(const entry of catalogue){
    for(const inside of [true,false]){
      scene.render({inside,style:entry.id,color:2,door:inside?0:.612})
    }
  }
})
test('Las matrículas permanecen al girar y varían entre coches del mismo modelo',()=>{
  const moving=Array.from({length:38},(_,id)=>registration({id,style:1}))
  assert.equal(new Set(moving).size,moving.length)
  assert.ok(moving.every(s=>/^\d{4} [BCDFGHJKLMNPRSTVWXYZ]{3}$/.test(s)))
  assert.equal(moving[17],registration({id:17,yaw:1.2,style:1,x:223,z:-78}))
  assert.notEqual(registration({x:4,z:0},true),registration({x:7,z:0},true))
})
test('La protagonista conserva su apariencia y la chaqueta y el retrato originales quedan en el IES',()=>{
  const portraits=[3,6,8]
  for(const [index,portrait] of portraits.entries()){
    const appearance=playerAppearance(undefined,()=>(index+.5)/portraits.length)
    assert.equal(playerAppearance(appearance,()=>assert.fail('Se volvió a elegir al cargar')),index)
    const people=new People({upload:()=>({})},true,appearance)
    const build=people.build()
    build.next()
    const player=people.rigs[0].look
    assert.ok(player.detail && player.slim && !player.rider)
    assert.equal(player.portrait,portrait)
  }
  for(const invalid of [-1,3,1.2,'1',null])assert.equal(playerAppearance(invalid,()=>0),0)
  const author=new People({upload:()=>({})}).rigs[16].look
  assert.ok(author.detail && author.rider && author.jacket)
  assert.equal(author.portrait,0)
})

test('Menu settings and sound keep working when local storage or audio devices are unavailable',()=>{
  const original=globalThis.window
  try{
    globalThis.window={AudioContext:class {constructor(){throw Error('No audio')}}}
    const sound=new Sound()
    sound.unlock()
    sound.effect('horn')
    sound.togglePause(true)
    sound.mute(false)
    assert.equal(sound.ctx,null)
    saveSetting('test',true)
    assert.equal(readSetting('test',false),false)
  }finally{
    if(original===undefined)delete globalThis.window
    else globalThis.window=original
  }
})
async function request(url,method='GET',headers={}){
  const chunks=[]
  const res=new Writable({write(chunk,encoding,next){chunks.push(chunk);next()}})
  res.writeHead=(status,headers)=>Object.assign(res,{status,headers})
  await serve({url,method,headers},res)
  await finished(res)
  return {code:res.status,headers:res.headers,body:Buffer.concat(chunks).toString('utf8')}
}
test('The local server delivers the game, CSS, modules and textures, and limits the served paths',async()=>{
  const page=await request('/?offline')
  assert.equal(page.code,200)
  const deportes=await request('/docs/deporte.md')
  assert.equal(deportes.code,200)
  assert.match(deportes.body,/Climbbox/)
  assert.match(deportes.body,/CrossFit O3/)
  const roadmap=await request('/docs/hoja-de-ruta.md')
  assert.equal(roadmap.code,200)
  assert.match(roadmap.body,/npm run fluidez/)
  assert.equal((await request('/docs/privado.md')).code,404)
  assert.ok(page.body.includes('src/main.js'))
  assert.ok(page.body.includes('Copyright 2026 manusoler'))
  assert.equal((await request('/index.html','HEAD')).headers['Content-Length'],Buffer.byteLength(page.body))
  const partial=await request('/','GET',{range:'bytes=0-9'})
  assert.equal(partial.code,206)
  assert.equal(partial.body,page.body.slice(0,10))
  for(const [url,type] of [['/src/main.js','text/javascript'],['/src/style.css','text/css'],['/assets/asfalto.webp','image/webp'],['/assets/avisos.bin','application/octet-stream']]){
    const response=await request(url,'HEAD')
    assert.equal(response.code,200)
    assert.equal(response.headers['Content-Type'].split(';')[0],type)
    assert.ok(response.headers['Content-Length']>0)
    assert.equal(response.body,'')
  }
  for(const url of ['/src/../package.json','/assets/%2e%2e/tools/mapa.mjs','/tools/build.mjs','/.git/config','/src/falta.js']){
    assert.equal((await request(url)).code,404)
  }
  assert.equal((await request('/','POST')).code,405)
})

test('All destinations generate complete near and distant scenery with valid vertices',async()=>{
  const {City}=await import('../src/city.js')
  const {World}=await import('../src/world.js')
  const {fallbackMap,places}=await import('../src/almeria.js')
  const {Simulation}=await import('../src/simulation.js')
  const {M}=await import('../src/mesh.js')
  const last=Math.max(...Object.values(M))
  const renderer={
    quality:1,width:1280,height:720,profile:{near:105,far:321},
    upload(mesh){
      const {indices,vertices}=mesh.data()
      for(let i=0;i<mesh.n;i++){
        const j=i*7,f=mesh.floats
        if(!Number.isFinite(f[j]+f[j+1]+f[j+2]+f[j+5]+f[j+6]) || vertices[i*28+15]>last)
          assert.fail('Invalid vertex '+i)
      }
      for(let i=0;i<indices.length;i++)if(indices[i]>=mesh.n)assert.fail('Invalid index '+i)
      return {bytes:vertices.byteLength+indices.byteLength,count:indices.length}
    },free(){}
  }
  const city=new City(fallbackMap()),world=new World(city,renderer),sim=new Simulation(city)
  for(const place of places){
    sim.visit(place,false)
    const scene=world.visible(sim.viewpoint(.5),Infinity)
    assert.ok(scene.length>4 && scene.every(o=>o.mesh.count>0),place.name)
    assert.equal(world.pending,0)
  }
  for(const [id,room] of city.rooms){
    const entry=places[id]?{...places[id],indoor:true}:activityEntry(sim,'sala-'+id)?.start
    assert.ok(entry,room.name)
    assert.ok(sim.visit(entry,false))
    // Evitar que un fallo intente volcar las mallas completas de dos salas.
    assert.ok(sim.room===room,'Se esperaba '+room.name+' y se entró en '+sim.room?.name)
    const scene=world.visible(sim.viewpoint(.5),Infinity)
    const moving=scene.filter(piece=>piece.model)
    // Varias salas combinan suelo pulido y acristalamiento.
    // Los depósitos usan una tercera malla para el agua del segundo vaso.
    const extra=[districtRooms.museum,districtRooms.guitar,districtRooms.voz,23].includes(id)?2:room.polished||room.glazed||room.pool!=null?1:0
    assert.equal(scene.length-moving.length,2+extra)
    if(room.railway){
      // Agujas, palanca, cuatro coches, ocho ejes, enganches y bielas.
      assert.equal(moving.length,4+1+4+8+3+2)
      assert.ok(moving.every(piece=>piece.model.every(Number.isFinite)))
      assert.ok(new Set(moving.map(piece=>piece.mesh)).size<moving.length)
    }else if(room.juego){
      const escala=room.juego.modo==='escalada'
      // Tres pesas y tres barras comparten dos mallas. En la pared, el
      // aro aparece al empezar y el arnés y la cuerda solo en la vía alta.
      assert.equal(moving.length,escala?0:6)
      assert.equal(new Set(moving.map(o=>o.mesh)).size,escala?0:2)
      for(const sitio of room.juego.puestos){
        const [u,v]=sitio.acceso
        sim.placeWalker(...room.point(u,v),room.yaw+sitio.yaw)
        assert.ok(sim.interact())
        assert.ok(sim.roomState.practica?.sitio===sitio,sitio.nombre)
        if(escala)room.juego.elegir(sim.roomState.practica,['presaIzq','presaArriba','presaDer'][sitio.apoyos[2].direccion+1],sim)
        else sim.jump()
        for(let i=0;i<24;i++)sim.update(1/120,{})
        const piezas=world.visible(sim.viewpoint(.01),Infinity).filter(o=>o.model)
        assert.equal(piezas.length,escala?(sitio.s?1:3):6)
        assert.ok(piezas.every(o=>o.mesh.count>0 && o.model.every(Number.isFinite)))
        assert.ok(sim.interact())
      }
    }else if(id===districtRooms.museum){
      assert.equal(moving.length,21)
      assert.ok(moving.every(piece=>piece.model.every(Number.isFinite)))
      assert.equal(scene.filter(piece=>piece.floor).length,1)
      assert.equal(scene.filter(piece=>piece.blend && !piece.floor).length,1)
    }else if(id===districtRooms.guitar){
      // La maqueta, diez móviles y las seis cuerdas en reposo.
      assert.equal(moving.length,1+10+6)
      assert.ok(moving.every(piece=>piece.model.every(Number.isFinite)))
      assert.equal(scene.filter(piece=>piece.floor).length,1)
      assert.equal(scene.filter(piece=>piece.blend && !piece.floor).length,1)
    }else if(id===districtRooms.voz){
      assert.equal(moving.length,1)
      const piezas=()=>world.visible(sim.viewpoint(.01),Infinity).filter(o=>o.model)
      const hojas=new Set()
      sim.placeWalker(...room.point(...room.arrivals.PortadaVoz),room.yaw)
      for(let i=0;i<3;i++){
        const [hoja]=piezas()
        assert.deepEqual(hoja.model,moving[0].model)
        hojas.add(hoja.mesh)
        assert.ok(sim.interact())
      }
      assert.equal(hojas.size,3)
      sim.placeWalker(...room.point(...room.arrivals.RadioAlmeria),room.yaw)
      assert.ok(sim.interact())
      assert.equal(piezas().length,2)
      for(let i=0;i<7;i++)sim.update(1/60,{})
      const mesa=piezas()
      assert.equal(new Set(mesa.map(o=>o.mesh)).size,3)
      assert.ok(mesa.length>4 && mesa.every(o=>o.model.every(Number.isFinite)))
      assert.deepEqual(piezas(),mesa)
      assert.ok(sim.interact())
      assert.equal(piezas().length,1)
      sim.placeWalker(...room.point(...room.entry),room.yaw)
    }else if(id===districtRooms.rachid || id===districtRooms.rachidVega){
      const cocina=()=>world.visible(sim.viewpoint(.01),Infinity).filter(o=>o.model)
      const avanzar=n=>{for(let i=0;i<n;i++)sim.update(1/30,{})}
      // Al entrar solo giran los dos espetones, uno en cada sentido.
      assert.equal(moving.length,2)
      avanzar(9)
      const girando=cocina()
      assert.equal(girando.length,2)
      for(let i=0;i<2;i++)assert.notDeepEqual(girando[i].model,moving[i].model)
      const [x,z]=room.arrivals[room.vega?'KebabVega':'KebabRachid']
      sim.placeWalker(...room.point(x,z),room.yaw)
      assert.ok(sim.interact())
      assert.equal(cocina().length,2)
      assert.ok(sim.interact())
      // Se añaden la bandeja y el pan. El hilo de salsa desaparece
      // cuando el aderezo ya está sobre el pan.
      assert.equal(cocina().length,4)
      avanzar(33)
      const salsa=cocina()
      assert.equal(salsa.length,6)
      assert.ok(salsa.every(o=>o.mesh.count>0 && o.model.every(Number.isFinite)))
      assert.deepEqual(salsa,cocina())
      avanzar(43)
      const pedido=cocina()
      assert.equal(pedido.length,5)
      assert.notDeepEqual(pedido[0].model,salsa[0].model)
      assert.ok(sim.interact())
      avanzar(45)
      assert.equal(cocina().length,2)
      sim.placeWalker(...room.point(...room.entry),room.yaw)
    }else if(id===districtRooms.cupula){
      assert.equal(moving.length,2)
      const cafetera=()=>world.visible(sim.viewpoint(.01),Infinity).filter(o=>o.model)
      sim.placeWalker(...room.point(...room.arrivals.CafeAguja),room.yaw)
      assert.ok(sim.interact())
      for(let i=0;i<12;i++)sim.update(1/30,{})
      const servir=cafetera()
      assert.equal(servir.length,5)
      assert.ok(servir.every(piece=>piece.model.every(Number.isFinite)))
      for(let i=0;i<42;i++)sim.update(1/30,{})
      const mas=cafetera()
      assert.notDeepEqual(servir[0].model,mas[0].model)
      assert.ok(mas[3].model[13]>servir[3].model[13])
      assert.ok(sim.interact())
      const listo=cafetera()
      assert.equal(listo.length,4)
      assert.deepEqual(listo[0].model,mas[0].model)
      assert.deepEqual(listo,cafetera())
      sim.placeWalker(...room.point(...room.entry),room.yaw)
    }else if(id===districtRooms.pizza){
      assert.equal(moving.length,0)
      const [x,z]=room.arrivals.PizzaMitades
      sim.placeWalker(...room.point(x,z),room.yaw)
      assert.ok(sim.interact() && sim.interact())
      const cajas=()=>world.visible(sim.viewpoint(.01),Infinity).filter(o=>o.model)
      const pedido=cajas()
      // La caja, la tapa y dos copias de la misma media pizza.
      assert.equal(pedido.length,4)
      assert.equal(new Set(pedido.map(p=>p.mesh)).size,3)
      assert.ok(pedido.every(o=>o.mesh.count>0 && o.model.every(Number.isFinite)))
      for(let i=0;i<60;i++)sim.update(1/30,{})
      const lista=cajas()
      assert.notDeepEqual(lista[0].model,pedido[0].model)
      assert.ok(sim.interact())
      for(let i=0;i<12;i++)sim.update(1/30,{})
      const cerrando=cajas()
      assert.deepEqual(cerrando[0].model,lista[0].model)
      assert.notDeepEqual(cerrando[1].model,lista[1].model)
      assert.deepEqual(cajas(),cerrando)
      for(let i=0;i<45;i++)sim.update(1/30,{})
      assert.equal(cajas().length,0)
      sim.placeWalker(...room.point(...room.entry),room.yaw)
    }else if(id===districtRooms.baraka){
      assert.equal(moving.length,1)
      const [x,z]=room.arrivals.TeMoruno
      sim.placeWalker(...room.point(x,z),room.yaw)
      assert.ok(sim.interact())
      sim.update(.05,{})
      const piezas=world.visible(sim.viewpoint(.01),Infinity).filter(o=>o.model)
      assert.equal(piezas.length,3)
      assert.ok(piezas.every(o=>o.mesh.count>0 && o.model.every(Number.isFinite)))
    }else if(id===districtRooms.arte){
      // Cada vela de Tres vientos tiene su propio corte y giro alrededor del eje.
      assert.equal(moving.length,3)
      assert.equal(new Set(moving.map(piece=>piece.mesh)).size,3)
      assert.ok(moving.every(piece=>piece.model.every(Number.isFinite)))
      assert.deepEqual(world.visible(sim.viewpoint(.01),Infinity).filter(o=>o.model),moving)
    }else if(id===districtRooms.cistern){
      // El espejo reutiliza la cubierta y refleja a la altura del agua.
      assert.equal(moving.length,1)
      assert.equal(moving[0].mesh,scene[1].mesh)
      assert.equal(moving[0].model[5],-1)
      assert.ok(Math.abs(moving[0].model[13]-2*(room.y+room.pool))<.0001)
      assert.equal(scene.filter(piece=>piece.blend).length,1)
    }else if(id===districtRooms.apolo){
      assert.equal(moving.length,2)
      assert.ok(moving.every(piece=>piece.model.every(Number.isFinite)))
    }else if(id===districtRooms.theatre){
      // Dos hojas del telón, el sol, el pesquero y tres filas de olas.
      assert.equal(moving.length,2+1+1+3)
      assert.ok(moving.every(piece=>piece.model.every(Number.isFinite)))
    }else if(id===18){
      // Solo se envía la postal elegida. La siguiente reutiliza la
      // posición de la pantalla y cambia las coordenadas del atlas.
      assert.equal(moving.length,1)
      assert.ok(moving[0].model.every(Number.isFinite))
      assert.ok(sim.visit({...places[id],indoor:true,insideAt:'Postales'},false))
      const postales=new Set()
      for(let i=0;i<8;i++){
        const proyeccion=world.visible(sim.viewpoint(.5),Infinity).filter(o=>o.model)
        assert.equal(proyeccion.length,1)
        assert.deepEqual(proyeccion[0].model,moving[0].model)
        postales.add(proyeccion[0].mesh)
        assert.ok(sim.interact())
      }
      assert.equal(postales.size,8)
      sim.placeWalker(...room.point(...room.entry),room.yaw)
    }else if(room.playAt==='Piano'){
      // En reposo se envía el teclado en una pieza. Al tocar, todas las
      // blancas comparten una malla y todas las negras, otra.
      assert.equal(moving.length,1)
      assert.ok(moving[0].model.every(Number.isFinite))
      assert.ok(sim.visit({...places[id],indoor:true,insideAt:'Piano'},false))
      assert.ok(sim.roomState.playing)
      const keys=world.visible(sim.viewpoint(.5),Infinity).filter(o=>o.model)
      assert.equal(keys.length,25)
      assert.equal(new Set(keys.map(o=>o.mesh)).size,2)
      assert.ok(keys.every(o=>o.mesh.count>0 && o.model.every(Number.isFinite)))
    }else if(id===districtRooms.patioLuces){
      // En temporada giran la rueda del molino, el martillo y un pastor.
      assert.equal(moving.length,temporadaBelen()?3:0)
      assert.ok(moving.every(piece=>piece.model.every(Number.isFinite)))
    }else assert.equal(moving.length,0)
    assert.ok(scene.every(piece=>piece.mesh.count>0))
    assert.ok(scene[0].mesh.count>6000)
    assert.ok(renderer.hall===room,room.name)
    assert.equal(world.pending,0)
    sim.interact()
  }
  world.dispose()
})

test('A courtyard leaves the same open area inside the roof and the collision model',async()=>{
  const {City}=await import('../src/city.js')
  const {emptyMap}=await import('../src/geo.js')
  const map=emptyMap('osm'),m=new Mesh()
  const poly={type:'school',name:'Aula',points:[[10,10],[35,10],[35,40],[10,40]],
    holes:[[[12,14],[18,14],[18,24],[12,24]],[[26,33],[30,25],[34,33]]]}
  map.buildings.push(poly)
  const city=new City(map)
  assert.ok(city.buildingAt(20,18,.3))
  assert.equal(city.buildingAt(15,18,1),null)
  assert.equal(city.buildingAt(17,18,1),null)
  assert.ok(city.buildingAt(17,18,1.001))
  assert.equal(city.buildingAt(30,31,1),null)
  assert.ok(city.buildingAt(17.88,19,.3))
  m.polygon(poly.points,10,0xffffff,M.plaster,5,poly.holes)
  let sum=0
  for(let i=0;i<m.count;i+=3){
    const [a,b,c]=Array.from(m.indices.subarray(i,i+3),j=>[m.floats[j*7],m.floats[j*7+2]])
    const [x,z]=a
    sum+=Math.abs((b[0]-x)*(c[1]-z)-(b[1]-z)*(c[0]-x))*.5
    assert.ok(city.buildingAt((x+b[0]+c[0])/3,(z+b[1]+c[1])/3))
  }
  assert.equal(sum,25*30-60-32)
  const {drawBuilding}=await import('../src/buildings.js')
  drawBuilding(m,city.buildings[0],city,true)
  assert.ok(m.count>300)
})

test('Cube capture culls boxes behind a given face and keeps those that cross a side plane',async()=>{
  const {inReflection}=await import('../src/render.js')
  const eye=[90,7,-24]
  for(let i=0;i<3;i++)for(const s of [-1,1]){
    const dir=[0,0,0];dir[i]=s
    const box=[...eye,1,1,1]
    box[i]+=s*10
    assert.ok(inReflection(box,eye,dir))
    assert.ok(!inReflection(box,eye,dir.map(v=>-v)))
    box[(i+1)%3]+=s*12
    assert.ok(inReflection(box,eye,dir))
    box[(i+1)%3]+=s*.1
    assert.ok(!inReflection(box,eye,dir))
  }
})

import { Occlusion } from '../src/occlusion.js'

test('occlusion keeps sightlines through arcades, narrow gaps, skyline and cast shadows',()=>{
  const oc=new Occlusion({base:()=>0})
  const wall=(z0,z1,x=-10)=>({cx:x,cz:(z0+z1)/2,height:8,points:[[x-1,z0],[x+1,z0],[x+1,z1],[x-1,z1]]})
  const behind=[-120,5,0,3,7,3]
  oc.start([0,2,0])
  oc.blockers([wall(-12,-.01),wall(.01,12),{...wall(-10,10),passages:[{}]}])
  assert.equal(oc.hidden(behind),false)
  oc.blockers([wall(-10,10)])
  assert.equal(oc.hidden(behind),true) // crosses the -π / +π seam
  assert.equal(oc.hidden([-120,100,0,3,7,3]),false)
  assert.equal(oc.hidden([-8,2,0,3,7,3]),false)
  assert.equal(oc.hidden([120,3,0,3,7,3]),false)
  const list=[{box:behind,cast:true},{box:behind},{mesh:{}}]
  oc.filter(list)
  assert.deepEqual(list,[{box:behind,cast:true,hidden:true},{mesh:{}}])
  oc.start([0,10,0])
  oc.blockers([wall(-10,10)])
  assert.equal(oc.hidden(behind),false)
})

import { drawBuilding } from '../src/buildings.js'

test('El escaparate de cada paño conserva la misma textura al acercarse a una esquina',()=>{
  const city={land:{base:(x,z)=>.01*x-.005*z}}
  const b={cx:18,cz:16,x0:0,z0:0,x1:36,z1:32,height:17,type:'house',
    points:[[0,0],[36,0],[36,16],[22,16],[22,32],[0,32]]}
  const m=new Mesh(240)
  function escaparates(seed,detalle){
    m.clear()
    drawBuilding(m,{...b,seed},city,detalle)
    const puntos=[]
    for(let i=0;i<m.n;i++)if(m.bytes[i*STRIDE+15]===M.shops)
      puntos.push(m.bytes.slice(i*STRIDE,(i+1)*STRIDE))
    return puntos
  }
  for(const seed of [0,5,47,172,425,8402,-1940]){
    const lejos=escaparates(seed,false),cerca=escaparates(seed,true)
    assert.equal(lejos.length,10*4)
    assert.equal(lejos.length,cerca.length)
    for(let i=0;i<lejos.length;i++)assert.deepEqual(lejos[i],cerca[i],`Finca ${seed}, vértice ${i}`)
  }
})

test('El toldo acaba en la cafetería y el zaguán sigue a la vista al acercarse',()=>{
  const m=new Mesh(240),city={land:{base:()=>0}}
  function frente(seed,ancho,detalle,facades){
    m.clear()
    const puntos=[[1027,1320],[1027+ancho,1320],[1027+ancho,1308],[1027,1308]]
    drawBuilding(m,{cx:1027+ancho/2,cz:1314,x0:1027,x1:1027+ancho,z0:1308,z1:1320,
      height:15.9,type:'house',points:puntos,outer:puntos,seed,facades},city,detalle)
    const paños=[],toldo=[]
    let opaco=0,tienda=0
    for(let i=0;i<m.n;i++){
      const j=i*7,mat=m.bytes[i*STRIDE+15],[x,y,z]=m.floats.subarray(j,j+3)
      if(z<1319.999)continue
      if(mat===M.shops && m.bytes[i*STRIDE+14]===127)
        paños.push([m.floats[j+5],Math.floor(m.floats[j+6]*4)])
      if(mat===M.cloth && z>1321.3 && y>2 && y<3.2)toldo.push(x)
      if(mat===M.window && x>1045 && x<1049 && y<3.2)opaco++
      if(mat===M.grocers)tienda++
    }
    return {paños,toldo,opaco,tienda}
  }
  const cafe=frente(6,26,true)
  assert.equal(cafe.paños.length,8)
  assert.equal(cafe.paños[0][1],0)
  assert.equal(cafe.paños[4][1],1)
  assert.equal(cafe.opaco,0)
  assert.ok(cafe.toldo.length && Math.max(...cafe.toldo)<1040)
  const ropa=frente(8,26,true)
  assert.deepEqual(ropa.paños,frente(8,26,false).paños)
  assert.equal(ropa.paños[0][1],1)
  assert.equal(ropa.paños[4][1],3)
  for(const w of [3.5,4.2,6]){
    const {paños}=frente(8,w,false)
    assert.equal(paños.length,4)
    assert.ok(paños.every(([u,fila])=>u>.26 && u<.74 && fila===1))
  }
  const local={kind:'grocery',title:'ALIMENTACIÓN',wall:[1033,1320],dx:1,dz:0,l:1,r:11,seed:8}
  for(const cerca of [false,true]){
    const registrado=frente(8,26,cerca,new Map([[0,[local]]]))
    assert.equal(registrado.paños.length,0)
    assert.ok(registrado.tienda>0)
  }
})

test('Las instalaciones de una azotea cóncava se asientan fuera de los patios',()=>{
  const shape=[[0,0],[36,0],[36,16],[22,16],[22,32],[0,32]]
  const patio=[[5,6],[5,18],[17,18],[17,6]]
  const b={cx:18,cz:16,x0:0,z0:0,x1:36,z1:32,points:shape,holes:[patio],height:15,type:'house'}
  const m=new Mesh(220)
  let count=0
  for(let k=0;k<15;k++){
    m.clear()
    drawBuilding(m,{...b,seed:8402+k},{land:{base:()=>0}},true)
    for(let i=0;i<m.n;i++){
      const index=i*7
      const x=m.floats[index],y=m.floats[index+1],z=m.floats[index+2]
      assert.ok(Number.isFinite(x+y+z))
      if(y<=16)continue
      assert.ok(x>=0 && x<=36 && z>=0 && z<=32 && (x<=22 || z<=16))
      assert.ok(x<=5 || x>=17 || z<=6 || z>=18)
      count++
    }
  }
  assert.ok(count>250)
})

test('pitched roofs finish at the mapped ridge with finite geometry at both levels of detail',()=>{
  for(const detail of [true,false])for(const roof of ['gabled','hipped','pyramidal']){
    const b={cx:2,cz:3,x0:-1,z0:-8,x1:5,z1:14,
      points:[[-1,-8],[5,-8],[5,14],[-1,14]],height:14,rise:3,roof,type:'house',seed:424}
    const m=new Mesh(34)
    drawBuilding(m,b,{land:{base:()=>6}},detail)
    let top=-Infinity
    for(let i=0;i<m.n;i++){
      const y=m.floats[i*7+1]
      assert.ok(Number.isFinite(y))
      top=Math.max(y,top)
    }
    assert.equal(top,20)
  }
})

test('El mapa de trabajo local sirve el plan sin exponer directorios del proyecto',async()=>{
  for(const ext of ['html','md','js'])
    assert.equal((await request('/docs/capital.'+ext)).code,200)
  for(const url of ['/docs/capital.json','/docs/../AGENTS.md','/.cache/capital.md'])
    assert.equal((await request(url)).code,404)
})

test('La galería local sirve sus fotos y el navegador puede solicitar rangos de bytes',async()=>{
  const text=await request('/docs/galeria.html')
  assert.equal(text.code,200)
  assert.match(text.body,/Jugar desde Carrefour/)
  const size=Buffer.byteLength(text.body)
  const part=await request('/docs/galeria.html','GET',{range:'bytes=0-8'})
  assert.equal(part.code,206)
  assert.equal(part.body,text.body.slice(0,9))
  assert.equal(part.headers['Content-Range'],'bytes 0-8/'+size)
  const suffix=await request('/docs/galeria.html','GET',{range:'bytes=-5'})
  assert.equal(suffix.body,text.body.slice(-5))
  assert.equal((await request('/docs/galeria.html','HEAD',{range:'bytes='+size+'-'})).code,416)
  assert.equal((await request('/docs/capturas/gal54.jpg','HEAD')).headers['Content-Type'],'image/jpeg')
  assert.equal((await request('/docs/../src/main.js')).code,404)
})

test('The three rear mirrors face distinct lanes and the blind spot clears after a car passes',async()=>{
  const { mirrorViews, blindSpots }=await import('../src/mirrors.js')
  const car=newDriver()
  const views=mirrorViews(car,{eye:[-.366,1.175,.236],target:[-.366,1,-1],fov:1.09},2.63)
  const [rear,left,right]=views
  assert.ok(rear.dir[2]>.9 && !rear.side)
  assert.ok(left.dir[0]<-.28 && left.eye[0]<-1 && left.side===-1)
  assert.ok(right.dir[0]>.28 && right.eye[0]>1 && right.side===1)
  const near={...newDriver(),x:-3.67,z:2,speed:5,style:2}
  const traffic={enabled:true,cars:[near]}
  blindSpots(car,traffic)
  assert.ok(car.blindLeft && !car.blindRight)
  near.z=-6
  blindSpots(car,traffic)
  assert.ok(!car.blindLeft)
  near.x=3.55;near.z=4
  blindSpots(car,traffic)
  assert.ok(car.blindRight)
  near.yaw=Math.PI
  blindSpots(car,traffic)
  assert.ok(!car.blindRight)
})

test('El informe de software cuenta una sola vez cada malla y cada serie de texturas compartidas',()=>{
  const r=cpu(),m=new Mesh(8)
  m.floor(0,0,0,2,2,0xffffee)
  const gpu=r.upload(m)
  assert.equal(r.meshCount,1)
  assert.equal(r.meshBytes,gpu.bytes)
  assert.equal(r.groupBytes,gpu.bounds.byteLength)
  assert.equal(r.indexBytes,gpu.idx.byteLength)
  m.box(0,0,0,2,2,2,0xeeffff)
  r.update(gpu,m)
  assert.equal(r.meshBytes,gpu.bytes)
  assert.equal(r.meshCount,1)
  assert.equal(r.peakBytes,gpu.bytes)
  const bytes=r.resources().bytes
  assert.ok(bytes>=1024*1024*4)
  r.maps.push(r.maps[M.decal])
  assert.equal(r.resources().bytes,bytes)
  r.mesh=gpu
  const peak=r.peakBytes
  r.free(gpu);r.free(gpu)
  assert.equal(r.meshBytes+r.meshCount+r.groupBytes+r.indexBytes,0)
  assert.equal(r.mesh,null)
  assert.equal(gpu.c,null)
  assert.equal(r.peakBytes,peak)
})

test('Un ajuste de calidad fallido conserva el atlas anterior y descarta el candidato',()=>{
  const old={},next={},deleted=[]
  const gl={bindTexture(){},isContextLost:()=>false,deleteTexture:t=>deleted.push(t)}
  const r=Object.assign(Object.create(Renderer.prototype),{
    gl,atlas:old,layerSize:512,textureSizes:new Map([[old,1234]]),filterAtlas(){},
    checkMemory(){throw Error('Reserva rechazada')}
  })
  assert.throws(()=>r.replaceAtlas({atlas:next,size:256}),/Reserva rechazada/)
  assert.equal(r.atlas,old)
  assert.equal(r.layerSize,512)
  assert.deepEqual(deleted,[next])
  assert.equal(r.textureSizes.size,1)
  r.checkMemory=()=>{}
  const final={}
  r.replaceAtlas({atlas:final,size:256})
  assert.equal(r.atlas,final)
  assert.equal(r.layerSize,256)
  assert.deepEqual(deleted,[next,old])
  assert.equal(r.textureSizes.size,1)
  assert.ok(r.textureSizes.get(final)>0)
})

test('El desglose de WebGL comparte el total de texturas de la pantalla, la profundidad y los destinos auxiliares',()=>{
  const r=Object.assign(Object.create(Renderer.prototype),{
    textureSizes:new Map(),programs:{depth:{},scene:{}},shadows:{},buffer:{},probeTarget:{},mirrorTarget:{},backupTarget:{}
  })
  const texture=bytes=>{const t={};r.textureSizes.set(t,bytes);return t}
  const pair=bytes=>({rgb:texture(bytes),depth:texture(bytes)})
  r.atlas=texture(500)
  r.shadow=texture(100)
  r.rgb=texture(50)
  r.zbuffer=texture(50)
  r.rear=pair(7)
  r.reverseBuffer=pair(21)
  r.probe=pair(2)
  const a=r.resources()
  assert.deepEqual(a,{count:10,bytes:760,targets:5,screen:100,atlas:500,shadow:100,
    mirrors:56,depth:180,probe:4,ortho:0,multisample:0,programs:2})
  r.ortho=texture(80)
  const b=r.resources()
  assert.equal(b.ortho,80)
  assert.equal(b.bytes,840)
})

test('El software reutiliza los niveles de retrovisores, cámara de marcha atrás y navegador con los píxeles nuevos',()=>{
  const r=cpu(),car={...driver,reverse:.4},camera={...cam,inside:true}
  const items=[{...quad(r,-2,0xaa2200),ownCar:true}]
  const nav=color=>r.setNavigation({bytes:new Uint8Array(256*256*4).fill(color)})
  const draw=time=>r.render(items,camera,car,time,16,true)
  nav(0)
  draw(1)
  const maps=()=>[r.maps[M.mirror],r.backupMap,r.navMap]
  const before=maps().map(list=>list.slice())
  const expected=maps().map(list=>list[1].slice())
  for(const list of maps())for(const layer of list.slice(1))layer.fill(0x11335577)
  nav(255)
  draw(2)
  for(const [i,list] of maps().entries()){
    for(let j=1;j<list.length;j++)assert.equal(list[j],before[i][j])
  }
  assert.deepEqual(r.maps[M.mirror][1],expected[0])
  assert.deepEqual(r.backupMap[1],expected[1])
  assert.ok(r.navMap.every(layer=>layer.every(pixel=>pixel===0xffffffff)))
})

test('Al girar y cambiar de calidad se separan las texturas antes de reservar las sustitutas',()=>{
  let current=null
  const attached=new Map()
  const gl={
    FRAMEBUFFER_COMPLETE:1,bindFramebuffer(_,target){current=target},
    texStorage2D(){},texParameteri(){},bindTexture(){},drawBuffers(){},readBuffer(){},
    checkFramebufferStatus:()=>1,createTexture:()=>({}),
    createFramebuffer:()=>({}),deleteFramebuffer(target){if(current===target)current=null},
    framebufferTexture2D(_target,_attachment,_kind,texture){
      assert.ok(current)
      attached.set(texture,current)
    },
    deleteTexture(texture){
      assert.equal(attached.get(texture),current)
      attached.delete(texture)
    }
  }
  const r=Object.assign(Object.create(Renderer.prototype),{
    gl,textureSizes:new Map(),shadows:{},buffer:{},probeTarget:{},mirrorTarget:{},backupTarget:{}
  })
  for(const [w,h,q] of [[1356,627,0],[627,1356,0],[1356,627,2],[1920,1080,3],[1356,627,0]]){
    if(q!==r.quality)r.setQuality(q)
    r.resize(w,h)
    assert.equal(current,null)
    // Alto y Ultra añaden el mapa de la cascada de sombras lejanas.
    assert.equal(attached.size,q>1?10:9)
    assert.equal(!!r.farShadow,q>1)
    assert.equal(r.textureSizes.size,attached.size)
    for(const texture of r.textureSizes.keys())assert.ok(attached.has(texture))
  }
})

test('El navegador del coche conserva la misma reserva hasta cambiar de tamaño o perder el contexto',()=>{
  let creadas=0,cambios=0,borradas=0,niveles=0,actual,fallo=false
  const gl={
    createTexture(){creadas++;return fallo?null:{}},
    activeTexture(){},bindTexture(target,t){actual=t},
    texStorage2D(target,n,format,w,h){niveles=n;actual.size=[w,h]},
    texSubImage2D(...args){
      cambios++
      const dato=args.at(-1)
      if(ArrayBuffer.isView(dato))assert.deepEqual(args.slice(4,6),actual.size)
      else assert.deepEqual([dato.width,dato.height],actual.size)
    },
    deleteTexture(t){borradas++;assert.equal(t,actual)},generateMipmap(){}
  }
  const r=Object.assign(Object.create(Renderer.prototype),{gl,textureSizes:new Map()})
  for(let i=0;i<50;i++)r.setNavigation({width:256,height:256})
  assert.deepEqual([creadas,cambios,borradas,niveles],[1,50,0,9])
  assert.equal(r.textureSizes.size,1)
  assert.equal(r.textureSizes.get(actual),349524)
  r.setNavigation({width:128,height:64,bytes:new Uint8Array(128*64*4)})
  assert.deepEqual([creadas,cambios,borradas,niveles],[2,51,1,8])
  assert.equal(r.textureSizes.size,1)
  fallo=true
  r.setNavigation({width:256,height:256})
  r.setNavigation({width:256,height:256})
  assert.deepEqual([creadas,cambios,borradas],[3,51,2])
  assert.equal(r.textureSizes.size,0)
  assert.ok(!r.dash)
  r.dash=null
  fallo=false
  r.setNavigation({width:256,height:256})
  assert.deepEqual([creadas,cambios,borradas],[4,52,2])
})
