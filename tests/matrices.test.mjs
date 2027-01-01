import test from 'node:test'
import assert from 'node:assert/strict'
import { abrirMatrices,basis,basisF,cerrarMatrices,mul,mulF,mulLocal,pose,poseF,random,reservaMatrices,serieMatrices } from '../src/math.js'
import { People } from '../src/people.js'
import { rollingWheels } from '../src/auto-parts.js'
import { STRIDE } from '../src/mesh.js'

// Igualdad de los 16 números con su signo: -0 y 0 no son lo mismo.
const bits=m=>Array.from(new Uint32Array(new Float32Array(m).buffer))
const iguales=(a,b)=>assert.deepEqual(bits(a),bits(b))
// Cada prueba deja la reserva cerrada, como la encuentra el resto.
const tramo=fn=>{
  abrirMatrices()
  try{return fn()}finally{cerrarMatrices()}
}

test('Las matrices del fotograma coinciden bit a bit con pose, mul y basis',()=>{
  const r=random(235),n=()=>(r()-.5)*400,a=()=>(r()-.5)*7
  const casos=Array.from({length:200},()=>[n(),n(),n(),a(),a(),a()])
  casos.push([0,0,0],[1,2,3,Math.PI],[-0,-0,-0,-0,-0,-0],[5,6,7,0,Math.PI/2,-Math.PI/2])
  // Dos fotogramas: el segundo escribe sobre las vistas del primero.
  for(let vuelta=0;vuelta<2;vuelta++)tramo(()=>{
    let previa=pose(1,2,3,.4,.5,.6)
    for(const c of casos){
      const vieja=pose(...c),nueva=poseF(...c)
      iguales(nueva,vieja)
      iguales(mulF(previa,nueva),mul(previa,vieja))
      iguales(mulLocal(previa,poseF(...c)),mulLocal(previa,pose(...c)))
      const x=[c[0],c[1],c[2]],y=[c[3],c[4],c[5]],z=[c[1],c[3],c[5]]
      iguales(basisF(x,y,z,x),basis(x,y,z,x))
      previa=vieja
    }
  })
})

test('El cursor vuelve a cero al abrir y la lista de un fotograma no se pisa hasta el siguiente',()=>{
  const primeras=tramo(()=>{
    assert.equal(reservaMatrices().usadas,0)
    const lista=[]
    for(let i=0;i<40;i++)lista.push(poseF(i,2*i,3*i,.1*i))
    assert.equal(reservaMatrices().usadas,40)
    assert.equal(new Set(lista).size,40)
    assert.equal(new Set(lista.map(m=>m.byteOffset)).size,40)
    return lista
  })
  // Con el tramo cerrado (sombras, reflejos, espejos y garaje dibujan
  // después) nada toma vistas de la reserva ni altera las repartidas.
  assert.equal(serieMatrices(),0)
  const fuera=[poseF(9,9,9),mulF(primeras[1],primeras[2]),basisF([1,0,0],[0,1,0],[0,0,1],[4,5,6])]
  for(const m of fuera){
    assert.equal(m.byteOffset,0)
    assert.equal(m.buffer.byteLength,64)
    assert.ok(!primeras.includes(m))
  }
  assert.equal(reservaMatrices().usadas,40)
  for(let i=0;i<40;i++)iguales(primeras[i],pose(i,2*i,3*i,.1*i))
  tramo(()=>{
    assert.equal(reservaMatrices().usadas,0)
    // Las mismas vistas, en el mismo orden, sin reservar otras.
    for(let i=0;i<40;i++)assert.equal(poseF(0,0,0),primeras[i])
    assert.equal(reservaMatrices().usadas,40)
  })
})

test('Al agotarse la reserva se entregan matrices propias y crece en el fotograma siguiente',()=>{
  const {total}=tramo(reservaMatrices)
  assert.ok(total>0)
  const pedidas=total+37
  const lista=tramo(()=>{
    const lista=[]
    for(let i=0;i<pedidas;i++)lista.push(poseF(i,-i,.5*i,.01*i,.02*i,.03*i))
    const estado=reservaMatrices()
    assert.equal(estado.usadas,total)
    assert.equal(estado.falta,37)
    return lista
  })
  // Ninguna comparte memoria con otra y todas conservan su contenido.
  assert.equal(new Set(lista).size,pedidas)
  for(const m of lista.slice(total))assert.equal(m.buffer.byteLength,64)
  for(let i=0;i<pedidas;i++)iguales(lista[i],pose(i,-i,.5*i,.01*i,.02*i,.03*i))
  tramo(()=>{
    const estado=reservaMatrices()
    assert.ok(estado.total>=pedidas)
    assert.equal(estado.falta,0)
    // Las vistas antiguas siguen en su sitio tras crecer.
    assert.equal(poseF(0,0,0),lista[0])
    for(let i=1;i<pedidas;i++)poseF(0,0,0)
    assert.equal(reservaMatrices().falta,0)
  })
  // Hay un tope: por encima se sigue reservando aparte, sin corromper.
  let tope
  for(let vuelta=0;vuelta<40;vuelta++){
    const antes=tramo(reservaMatrices).total
    tramo(()=>{for(let i=0;i<antes+5000;i++)poseF(i,0,0)})
    tope=tramo(reservaMatrices).total
    if(tope===antes)break
  }
  assert.ok(tope<=8192)
  tramo(()=>{
    const a=[]
    for(let i=0;i<tope+3;i++)a.push(poseF(i,1,2))
    assert.equal(reservaMatrices().falta,3)
    assert.equal(new Set(a).size,tope+3)
    for(let i=0;i<tope+3;i++)iguales(a[i],pose(i,1,2))
  })
})

function gente(flexible){
  const renderer=flexible?{
    upload:m=>m.floats.slice(0,m.n*STRIDE/4),
    update:(gpu,m)=>gpu.set(m.floats.subarray(0,gpu.length))
  }:{upload:m=>m}
  const people=new People(renderer,true)
  for(const _ of people.build())if(people.rigs[5])break
  return people
}
const figuras=[
  [{x:3,y:1,z:-7,yaw:.8,speed:1.4,gait:1,phase:1.3},0,2.5],
  [{x:-40,y:12,z:90,yaw:-2.1,speed:0,gait:0,phase:0,size:.82,headScale:1.1},2,7.25],
  [{x:12,y:0,z:5,yaw:3,speed:4.6,gait:1,phase:4.4,style:3},3,.75],
  [{x:1,y:2,z:3,yaw:.2,speed:1,gait:1,phase:2,pushing:true},4,1.5],
  [{x:-5,y:.5,z:8,yaw:1.1,speed:0,gait:0,phase:0,gesture:1,elapsed:1.2},5,3],
  [{x:7,y:0,z:-2,yaw:-.4,speed:0},1,4,false,true],
  [{x:7,y:0,z:-2,yaw:-.4,speed:1.1,gait:1,phase:.6},0,4,true,false,null,true]
]
function dibujar(people){
  const items=[]
  for(const [p,style,time,...resto] of figuras)people.draw(items,{...p},style,time,...resto)
  return items
}
function mismaLista(nueva,vieja){
  assert.equal(nueva.length,vieja.length)
  for(let i=0;i<vieja.length;i++){
    const a=nueva[i],b=vieja[i]
    assert.equal(a.mesh,b.mesh)
    // El dibujo solo distingue verdadero de falso en estos campos.
    for(const k of ['cast','hidden','blend'])assert.equal(!!a[k],!!b[k],k+' '+i)
    iguales(a.model,b.model)
  }
}

for(const flexible of [false,true])test('Las figuras dan las mismas piezas con la reserva'+(flexible?' y las prendas flexibles':''),()=>{
  const people=gente(flexible)
  const vieja=dibujar(people)
  assert.ok(vieja.length>90)
  assert.ok(vieja.every(o=>o.model.buffer.byteLength===64))
  let anterior
  for(let vuelta=0;vuelta<3;vuelta++){
    const nueva=tramo(()=>dibujar(people))
    // Todas las matrices salen de la reserva. Solo comparten matriz las
    // piezas que ya la compartían, como el gorro y la cara.
    assert.ok(nueva.every(o=>o.model.buffer.byteLength>64))
    const primera=lista=>lista.map(o=>lista.findIndex(q=>q.model===o.model))
    assert.deepEqual(primera(nueva),primera(vieja))
    assert.equal(new Set(nueva).size,nueva.length)
    mismaLista(nueva,vieja)
    // Los objetos de pieza se reutilizan de un fotograma al siguiente.
    if(anterior)for(let i=0;i<nueva.length;i++)assert.equal(nueva[i],anterior[i])
    anterior=nueva.slice()
  }
  // Un fotograma con menos figuras suelta las piezas que sobran.
  tramo(()=>{
    const items=[]
    people.draw(items,{...figuras[0][0]},0,2.5)
    assert.ok(items.length<anterior.length)
    assert.equal(items[0],anterior[0])
  })
  tramo(()=>{
    people.draw([],{...figuras[0][0]},0,2.5)
    assert.ok(people.piezas.length<anterior.length)
  })
  // Fuera del tramo vuelven los literales y las matrices propias.
  const fuera=dibujar(people)
  assert.ok(fuera.every(o=>o.model.buffer.byteLength===64 && !anterior.includes(o)))
  assert.deepEqual(fuera.map(o=>Object.keys(o)),vieja.map(o=>Object.keys(o)))
  mismaLista(fuera,vieja)
})

test('Las ruedas en marcha usan la reserva y las de los aparcados conservan matrices propias',()=>{
  const v={steer:.21,odometer:37.4,chassis:{offsets:[.01,-.02,.03,0]}}
  const base=pose(10,1,-20,.7,.02,-.03),mesh={}
  const ruedas=flags=>{
    const items=[]
    rollingWheels(items,v,base,mesh,[-1.3,1.4],.78,.31,flags)
    return items
  }
  const vieja=ruedas({vehicle:v,cast:true})
  assert.equal(vieja.length,4)
  tramo(()=>{
    const nueva=ruedas({vehicle:v,cast:true})
    assert.equal(reservaMatrices().usadas,4)
    for(let i=0;i<4;i++){
      iguales(nueva[i].model,vieja[i].model)
      assert.deepEqual(Object.keys(nueva[i]),Object.keys(vieja[i]))
    }
    const aparcado=ruedas({parked:true,cast:true})
    assert.equal(reservaMatrices().usadas,4)
    for(let i=0;i<4;i++){
      assert.equal(aparcado[i].model.buffer.byteLength,64)
      iguales(aparcado[i].model,vieja[i].model)
    }
  })
})
