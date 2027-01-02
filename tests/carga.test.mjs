import test from 'node:test'
import assert from 'node:assert/strict'
import { coastZ, shore } from '../src/almeria.js'
import { Grid, bounds, mix, nearest } from '../src/math.js'
import { StreetGrades } from '../src/grading.js'
import { EXTENT } from '../src/geo.js'
import { Terrain, SURFACE } from '../src/terrain.js'
import { Network } from '../src/network.js'
import { base64Bytes, bytesFromBase64 } from '../src/pack.js'
import { layerWriter, opaqueWebP } from '../src/render.js'
import { adelantar } from '../src/adelanto.js'

test('La copia portátil recupera cada byte, también al cruzar el límite de un bloque',()=>{
  const data=Uint8Array.from({length:49153},(_,i)=>i&255)
  for(const size of [0,1,2,3,24575,24576,24577,data.length]){
    const bytes=data.subarray(0,size)
    assert.deepEqual(bytesFromBase64(base64Bytes(bytes)),bytes)
  }
  assert.throws(()=>bytesFromBase64('a%'))
})

test('Solo el contenedor WebP simple garantiza que la imagen no tiene transparencias',()=>{
  const header=s=>new TextEncoder().encode(s)
  assert.ok(opaqueWebP(header('RIFF1234WEBPVP8 ')))
  for(const s of ['RIFF1234WEBPVP8X','RIFF1234WEBPVP8L','RIFF','abcd1234WEBPVP8 ']){
    assert.ok(!opaqueWebP(header(s)))
  }
})

function atlas(){
  const uploads=[],draws=[],data=new Uint8ClampedArray(16)
  const g={canvas:{},clearRect(){},drawImage(img){draws.push(img)},getImageData(){return {data}}}
  const gl={NO_ERROR:0,INVALID_OPERATION:1,OUT_OF_MEMORY:2,checks:0,
    texSubImage3D(...args){uploads.push([args[4],args.at(-1)])},
    getError(){this.checks++;return this.NO_ERROR}}
  return {gl,g,uploads,draws,data}
}

test('WebGL recibe las imágenes opacas directamente y usa el lienzo al reducir o filtrar hojas',()=>{
  const {gl,g,uploads,draws}=atlas(),write=layerWriter(gl,g,2)
  const image={width:2,height:2},large={width:4,height:4}
  write(0,image,true)
  write(1,large,true)
  write(2,image,false)
  write(3,image,true)
  assert.deepEqual(draws,[large,image])
  assert.deepEqual(uploads,[[0,image],[1,g.canvas],[2,g.canvas],[3,image]])
  assert.equal(gl.checks,2)
})

test('Si la gráfica rechaza una fuente se reintenta esa capa y se recuerda la limitación',()=>{
  const {gl,g,uploads,data}=atlas(),write=layerWriter(gl,g,2)
  const original=gl.texSubImage3D,image={width:2,height:2}
  let attempts=0
  gl.texSubImage3D=(...args)=>{
    if(args.at(-1)===image){attempts++;throw new TypeError()}
    original(...args)
  }
  gl.getError=()=>gl.INVALID_OPERATION
  write(2,image,true)
  write(0,image,true)
  assert.equal(attempts,1)
  assert.deepEqual(uploads,[[2,g.canvas],[2,data],[0,data]])
  assert.equal(layerWriter(null,g,2)(1,image,true),data)
  gl.getError=()=>gl.OUT_OF_MEMORY
  assert.throws(()=>layerWriter(gl,g,2)(1,image,false),/memoria gráfica/)
})

test('El perfil de costa interpola entre vértices y prolonga los tramos de los extremos',()=>{
  for(let i=1;i<shore.length;i++){
    const [x,z]=shore[i-1],[u,v]=shore[i]
    assert.ok(x<u)
    for(const t of [0,.25,.5,.75,1]){
      assert.equal(coastZ(mix(x,u,t)),mix(z,v,t))
    }
  }
  for(const i of [1,shore.length-1]){
    const [x,z]=shore[i-1],[u,v]=shore[i],t=i===1?-1:2
    assert.equal(coastZ(mix(x,u,t)),mix(z,v,t))
  }
})

test('Al norte de z=550 la altura aproximada siempre supera el recorte del modelo de terreno',()=>{
  const land=new Terrain()
  for(const z of [-6400,-3100,-930,-88,0,390,500,550]){
    for(let x=-5400;x<9500;x+=23)assert.ok(land.approximate(x,z)>=1.53)
  }
  assert.ok(land.approximate(0,600)<1.53)
})

const road=(name,points,attrs={})=>({name,points,hw:'residential',lanes:2,width:6,...attrs})

test('La orilla respeta el ancho de las vías y los huecos de los polígonos cóncavos',()=>{
  // Cada punto está en el borde de una celda de 3 m, junto al límite
  // noroeste del mapa. El canal y el mar ocupan zonas contiguas.
  const punto=(x,z)=>[EXTENT[0]+x*3,EXTENT[1]+z*3]
  const zona=(kind,pts)=>({kind,points:pts.map(([x,z])=>punto(x,z))})
  const areas=[
    zona('water',[[0,16],[32,16],[32,48],[20,48],[20,24],[12,24],[12,48],[0,48]]),
    zona('sea',[[32,16],[32,48],[64,48],[64,16]]),
    zona('park',[[36,18],[40,18],[40,22],[36,22]])
  ]
  const roads=[
    road('Tangente',[punto(-4,15.5),punto(68,15.5)],{width:2}),
    road('Diagonal',[punto(-3.5,50.5),punto(64.5,16.5)]),
    road('Borde exterior',[punto(-1.5,25),punto(-1.5,38)]),
    road('Ancha',[punto(67.5,43.5),punto(67.5,49.5)],{width:20})
  ]
  const land=new Terrain({source:'osm',coast:[],areas,roads})
  const tipo=(x,z)=>land.type(...punto(x+.5,z+.5))
  assert.equal(tipo(10,16),SURFACE.town)
  assert.equal(tipo(10,17),SURFACE.water)
  assert.equal(tipo(35,16),SURFACE.quay)
  assert.equal(tipo(47,17),SURFACE.sea)
  assert.equal(tipo(16,25),SURFACE.town)
  assert.equal(tipo(11,25),SURFACE.water)
  assert.equal(tipo(0,30),SURFACE.town)
  assert.equal(tipo(1,30),SURFACE.water)
  assert.equal(tipo(30,33),SURFACE.town)
  assert.equal(tipo(50,23),SURFACE.quay)
  assert.equal(tipo(63,45),SURFACE.quay)
  assert.equal(tipo(62,45),SURFACE.sea)
  assert.equal(tipo(37,20),SURFACE.park)
  const plaza=zona('plaza',[[24,24],[28,24],[28,28],[24,28]])
  land.paint(plaza.points,SURFACE.plaza)
  assert.equal(tipo(25,25),SURFACE.plaza)
  assert.equal(tipo(29,25),SURFACE.water)
  assert.deepEqual(land.parcelas,[{points:plaza.points,type:SURFACE.plaza}])
})

test('La calle más cercana conserva los empates, el radio estricto y el orden del filtro',()=>{
  const net=new Network({source:'osm',roads:[
    road('Sur',[[-14,2],[14,2]]),road('Norte',[[-14,-2],[14,-2]]),
    road('Paso',[[-14,0],[14,0]],{foot:true}),
    road('',[[-14,9],[14,9]]),
    road('Ronda',[[4,20],[13,26]],{hw:'motorway'}),
    road('Lejos',[[84,71],[90,71]])
  ]})
  const [sur,norte,paso,sinNombre,ronda,lejos]=net.edges
  assert.equal(net.nearest(0,0).e,paso)
  assert.equal(net.nearest(0,0,{drive:true,radius:2}),null)
  assert.deepEqual(net.nearest(0,0,{drive:true,radius:2+1e-10}),{x:0,z:2,t:.5,d:2,e:sur})
  assert.equal(net.nearest(0,9).e,sinNombre)
  assert.equal(net.nearest(0,9,{named:true}).e,sur)
  const vistos=[]
  const q=net.nearest(0,0,{drive:true,radius:8,filter:e=>{vistos.push(e);return e!==sur}})
  assert.equal(q.e,norte)
  assert.deepEqual(vistos,net.grid.cell(0,0).filter(e=>!e.road.foot))
  assert.equal(net.nearest(4,20,{walk:true,filter:e=>e===ronda}),null)
  const esperado=nearest(76,53,lejos.a,lejos.b)
  assert.deepEqual(net.nearest(76,53,{radius:32}),{...esperado,e:lejos})
})

test('El borde de la calzada respeta el ancho, los empates y la exclusión de calles peatonales',()=>{
  const net=new Network({source:'osm',roads:[
    road('Oeste',[[-20,0],[20,0]]),
    road('Este',[[-20,4],[20,4]],{width:8}),
    road('Pasaje',[[-15,1],[9,1]],{width:10,foot:true}),
    road('Diagonal',[[8,7],[20,-2]],{width:4.7})
  ]})
  assert.equal(net.surface(0,1.5,0,true).e,net.edges[0])
  assert.equal(net.surface(0,1.5).e,net.edges[2])
  assert.equal(net.surface(0,-3,0,true),null)
  for(const [x,z] of [[0,1.5],[0,-3],[-23,0],[8,7],[13.2,3.7],[17,0],[22,4],[28,4]]){
    for(const drive of [false,true])for(const margin of [-2,-.01,0,1e-10,1,6,Infinity]){
      let ref=null
      for(const e of net.grid.cell(x,z)){
        if(drive && e.road.foot)continue
        const p=nearest(x,z,e.a,e.b),delta=p.d-e.road.width/2
        if(delta<margin && (!ref || delta<ref.delta))ref={...p,delta,e}
      }
      assert.deepEqual(net.surface(x,z,margin,drive),ref)
    }
  }
})

test('El índice conserva el orden al ampliar una celda, vaciarla y volver a llenarla',()=>{
  const grid=new Grid(10),caja=bounds([[-1,-1],[1,1]])
  const uno={},dos={},tres={}
  grid.insert(uno,caja)
  const celda=grid.cell(-.5,-.5)
  grid.insert(dos,caja)
  grid.insert(tres,caja)
  assert.equal(grid.scan(-.7,-.7,-.2,-.2),celda)
  assert.equal(celda[0],uno)
  assert.equal(celda[1],dos)
  assert.equal(celda[2],tres)
  grid.remove(dos,caja)
  assert.equal(celda[1],tres)
  grid.remove(uno,caja)
  grid.remove(tres,caja)
  assert.equal(grid.near(0,0,1).size,0)
  grid.insert(dos,caja)
  assert.equal(grid.cell(.5,.5)[0],dos)
  assert.equal(grid.near(0,0,1).size,1)
})

test('La rasante nivela la acera en ladera y comparte cota en la unión de dos tramos',()=>{
  const net=new Network({source:'osm',roads:[
    road('Subida',[[-45,0],[0,0],[37,0]],{major:true})
  ]})
  const land={
    heights:{mdt:true},pads:new Grid(83),
    base:(x,z)=>15+x*.02+z*.5,
    padAt:(x,z,h)=>h+2
  }
  land.pads.insert({},bounds([[-46,0],[38,0]]))
  const grades=new StreetGrades(net.edges,land)
  const comprobar=altura=>{
    // La calle mide seis metros y la acera mayor añade otros 4,1.
    for(const x of [-45,-27,-19,0,19,26,37])for(const z of [-7.1,0,7.1]){
      const real=grades.height(x,z,land.base(x,z))
      assert.ok(Math.abs(real-(altura+x*.02))<1e-10,`(${x}, ${z}) a ${real} m`)
    }
    assert.equal(grades.height(0,18,42),42)
  }
  comprobar(15)
  grades.finish(land)
  comprobar(17)
  grades.finish(land)
  comprobar(17)
})

test('Tres calzadas vecinas conservan el orden del ajuste y solo nivelan una vez cada unión',()=>{
  const net=new Network({source:'osm',roads:[1,4,7].map(z=>
    road('Vía '+z,[[1,z],[9,z],[24,z]]))})
  const muestras=new Set()
  let suma=0
  const land={
    heights:{mdt:true},pads:new Grid(83),
    base:(x,z)=>10+.04*x+.9*z,
    padAt(x,z,h){
      const key=x+','+z
      assert.ok(!muestras.has(key),key)
      muestras.add(key)
      const nivel=h+(z===4?.65:0)
      suma+=nivel
      return nivel
    }
  }
  land.pads.insert({},bounds([[0,0],[25,8]]))
  const grades=new StreetGrades(net.edges,land)
  grades.finish(land)
  const puntos=new Set(grades.lines.flatMap(line=>line.profile))
  assert.equal(muestras.size,12)
  assert.equal(puntos.size,12)
  for(const p of puntos)suma-=p.h
  assert.ok(Math.abs(suma)<1e-10)
  // En la primera celda hay seis muestras. Si se recorren al revés
  // cambian las cotas de los tres enlaces y de los puntos interiores.
  const referencia=[[14.587119213,14.655914171],[14.555063594,14.538300701],[14.223146558,14.199036421]]
  for(const [i,[enlace,interior]] of referencia.entries()){
    const perfil=grades.lines[2*i+1].profile
    assert.equal(perfil[0],grades.lines[2*i].profile.at(-1))
    assert.ok(Math.abs(perfil[0].h-enlace)<1e-8)
    assert.ok(Math.abs(perfil[1].h-interior)<1e-8)
  }
})

test('El enlosado se comparte entre tramos de una vía sin tocar la importación ni las calles homónimas',()=>{
  const original=Object.freeze(road('Calle del Sol',[[0,0],[20,0],[48,-1]],{oneway:true}))
  const otra=road(original.name,[[50,0],[60,0]])
  const mapa={source:'osm',roads:[original,otra]}
  const net=new Network(mapa),[a,b,c]=net.edges
  net.enlosar(a.road)
  const piso=a.road
  assert.equal(piso,b.road)
  assert.deepEqual(piso,{...original,enlosado:true})
  net.enlosar(b.road)
  assert.equal(piso,b.road)
  net.enlosar(b.road,true)
  assert.deepEqual(a.road,{...original,enlosado:true,enrasada:true})
  assert.equal(a.road,b.road)
  assert.equal(a.road.points,original.points)
  assert.equal(c.road,otra)
  assert.equal(otra.enlosado,undefined)
  assert.equal(original.enlosado,undefined)
  assert.equal(new Network(mapa).edges[0].road,original)
})

test('La red principal cuenta metros sin duplicar cruces y respeta los accesos a pie y en coche',()=>{
  const net=new Network({source:'osm',roads:[
    road('Plaza',[[0,0],[4,0],[4,3],[0,3],[0,0]]),
    road('Rambla',[[0,0],[-8,0]],{foot:true}),
    road('Autovía',[[0,3],[0,13]],{hw:'motorway_link'}),
    road('Avenida',[[30,0],[52,0]]),
    road('Ronda',[[60,0],[83,0]])
  ]})
  const pie=net.mainComponent(false),coche=net.mainComponent(true)
  assert.deepEqual([...pie],[0,0,0,0,0,0,0,1])
  assert.deepEqual([...coche],[1,1,1,1,0,1,0,0])
  assert.equal(net.mainComponent(false),pie)
  assert.equal(net.mainComponent(true),coche)
  // Ambos recorridos miden 22 metros. Gana el primero aunque tenga menos tramos.
  const empate=new Network({source:'osm',roads:[
    road('Primera',[[0,0],[22,0]]),
    road('Segunda',[[0,10],[3,10],[10,10],[22,10]])
  ]})
  assert.deepEqual([...empate.mainComponent(false)],[1,0,0,0])
})

test('Un paseo largo reparte la búsqueda en varios turnos y no deja rutas a medio calcular',()=>{
  const puntos=Array.from({length:6300},(_,i)=>[i*.5,0])
  const net=new Network({source:'osm',roads:[road('Paseo',puntos,{foot:true})]})
  const otro=net.prepareComponent(false)
  assert.equal(otro.next().done,false)
  let pausas=0
  for(const _ of net.prepareComponent(false)){
    assert.equal(net.components.has(false),false)
    pausas++
  }
  assert.ok(pausas>0)
  const pie=net.mainComponent(false)
  assert.ok(pie.every(v=>v===1))
  // Retomar una búsqueda suspendida mantiene la referencia que ya usa el GPS.
  for(const _ of otro){}
  assert.equal(net.mainComponent(false),pie)
  assert.ok(net.mainComponent(true).every(v=>v===0))
  assert.ok(net.prepareComponent(false).next().done)
})

test('La última calle puede cortar la primera tras ceder el hilo al calcular los cruces',()=>{
  const roads=[road('Primera',[[-20,0],[20,0]],{major:true})]
  for(let i=1;i<400;i++)roads.push(road('',[[80,i*5],[90,i*5]]))
  roads.push(road('Última',[[0,-20],[0,20]]))
  const net=new Network(),steps=net.prepare({source:'local',roads})
  assert.ok(!steps.next().done)
  assert.equal(net.edges.length,0)
  for(const _ of steps){}
  const middle=net.nodes.find(n=>n.p[0]===0 && n.p[1]===0)
  assert.equal(middle.edges.length,4)
  assert.equal(middle.axis,net.edges[0])
  assert.ok(middle.junction && middle.signal)
})

test('Las vías peatonales no gobiernan el cruce y una rotonda impide el semáforo automático',()=>{
  const p=[0,0]
  const roads=[
    road('Andén',[p,[20,0]],{foot:true,width:12,major:true}),
    road('Calle',[p,[0,-20]],{width:7}),
    road('Avenida',[p,[-20,0]],{major:true,width:9})
  ]
  const first=()=>new Network({source:'osm',roads}).nodes[0]
  const n=first()
  assert.equal(n.axis.road,roads[2])
  assert.ok(n.junction && n.signal)
  roads[2].roundabout=true
  assert.ok(!first().signal)
  roads.pop()
  const end=first()
  assert.equal(end.axis.road,roads[1])
  assert.ok(!end.junction && !end.roundabout && !end.signal)
})

// Arranque simulado con el mismo orden que `start` en `src/main.js`: la
// ciudad avanza durante la espera de las texturas y se termina en su sitio.
function arranque({capas,ciudad=6,falla=0,trozo=20}={}){
  const log=[],bar=[]
  let clock=0,parada=false
  const loading=(percent,message)=>{bar.push(percent);log.push('barra '+percent+(message?' '+message:''))}
  const tick=()=>new Promise(resolve=>setTimeout(resolve,0))
  function* stages(){
    for(let i=0;i<ciudad;i++){
      if(i===falla-1)throw new Error('plano roto')
      clock+=trozo
      log.push('ciudad '+i)
      yield i%2?[54+i,'Etapa '+i]:undefined
    }
  }
  const early=adelantar(Promise.resolve().then(stages),{fondo:tick,pause:tick,parada:()=>parada,now:()=>clock})
  async function start(){
    loading(13)
    let surfaces
    try{surfaces=await capas(loading,log)}
    finally{early.esperar()}
    log.push('renderer '+surfaces)
    await tick();await tick();await tick()
    loading(40)
    log.push('coche')
    await tick();await tick()
    loading(45)
    log.push('peatones')
    await tick()
    loading(51)
    await early.unir(loading)
    log.push('mundo')
    loading(62)
  }
  return {log,bar,early,start,stop(){parada=true;early.soltar()}}
}
const lentas=pasos=>async(loading,log)=>{
  for(let i=1;i<=pasos;i++){
    await new Promise(resolve=>setTimeout(resolve,0))
    loading(13+18*i/pasos)
  }
  log.push('texturas')
  loading(33)
  return 'atlas'
}
const creciente=bar=>bar.every((p,i)=>!i || p>=bar[i-1])

test('La ciudad avanza mientras bajan las texturas, en su orden y sin mover la barra',async()=>{
  const {log,bar,start}=arranque({capas:lentas(3)})
  await start()
  const etapas=log.filter(l=>l.startsWith('ciudad'))
  assert.deepEqual(etapas,[0,1,2,3,4,5].map(i=>'ciudad '+i))
  // Parte del montaje ocurre antes de que llegue el atlas y el resto,
  // tras los peatones: mientras se prepara el dibujo no avanza.
  const at=name=>log.indexOf(name)
  assert.ok(at('ciudad 0')<at('texturas'))
  const entre=log.slice(at('texturas'),at('peatones')).filter(l=>l.startsWith('ciudad'))
  assert.deepEqual(entre,[])
  assert.ok(at('ciudad 5')>at('peatones') && at('ciudad 5')<at('mundo'))
  // Las etapas adelantadas no se dibujan: la barra sigue la descarga.
  assert.ok(creciente(bar),bar.join(' '))
  assert.ok(bar.slice(0,bar.indexOf(51)).every(p=>p<54))
  assert.equal(bar.at(-1),62)
})

test('Con una descarga larga la ciudad llega terminada y la barra recoge su último aviso',async()=>{
  const {log,bar,start}=arranque({capas:lentas(12)})
  await start()
  assert.ok(log.indexOf('ciudad 5')<log.indexOf('texturas'))
  assert.ok(creciente(bar),bar.join(' '))
  assert.deepEqual(bar.slice(bar.indexOf(51)),[51,59,62])
})

test('Si las texturas llegan antes que el plano, la ciudad se monta entera en su sitio',async()=>{
  const {log,bar,start}=arranque({capas:async(loading,log)=>{log.push('texturas');return 'atlas'}})
  await start()
  assert.ok(log.indexOf('ciudad 0')>log.indexOf('peatones'))
  assert.equal(log.filter(l=>l.startsWith('ciudad')).length,6)
  assert.deepEqual(bar.slice(bar.indexOf(51)),[51,55,57,59,62])
})

test('Un fallo de las texturas se muestra tal cual y detiene la ciudad sin rechazos pendientes',async()=>{
  const sueltos=[]
  const unhandled=error=>sueltos.push(error)
  process.on('unhandledRejection',unhandled)
  try{
    const error=new Error('sin red')
    const run=arranque({ciudad:40,capas:async()=>{
      await new Promise(resolve=>setTimeout(resolve,2))
      throw error
    }})
    await assert.rejects(run.start(),e=>e===error)
    // `fail` suelta el adelanto. No se monta ninguna etapa más.
    run.stop()
    const hechas=run.log.length
    await new Promise(resolve=>setTimeout(resolve,10))
    assert.equal(run.log.length,hechas)
    assert.ok(!run.log.includes('mundo'))
    await assert.rejects(run.early.unir(()=>{}),/Carga interrumpida/)
    assert.deepEqual(sueltos,[])
  }finally{process.off('unhandledRejection',unhandled)}
})

test('Un fallo del plano espera a las texturas y llega a quien se une a la ciudad',async()=>{
  const sueltos=[]
  const unhandled=error=>sueltos.push(error)
  process.on('unhandledRejection',unhandled)
  try{
    const run=arranque({falla:3,capas:lentas(8)})
    await assert.rejects(run.start(),/plano roto/)
    // El dibujo, el coche y los peatones se preparan igual: el fallo
    // aparece donde se montaba la ciudad, para poder abrir otro plano.
    assert.ok(run.log.includes('texturas') && run.log.includes('peatones'))
    assert.ok(!run.log.includes('mundo'))
    assert.ok(creciente(run.bar))
    await new Promise(resolve=>setTimeout(resolve,5))
    assert.deepEqual(sueltos,[])
  }finally{process.off('unhandledRejection',unhandled)}
})

test('Si fallan el plano y las texturas se muestra el de las texturas y ninguno queda suelto',async()=>{
  const sueltos=[]
  const unhandled=error=>sueltos.push(error)
  process.on('unhandledRejection',unhandled)
  try{
    const run=arranque({falla:1,capas:async()=>{
      await new Promise(resolve=>setTimeout(resolve,3))
      throw new Error('sin red')
    }})
    await assert.rejects(run.start(),/sin red/)
    run.stop()
    await new Promise(resolve=>setTimeout(resolve,5))
    assert.deepEqual(sueltos,[])
  }finally{process.off('unhandledRejection',unhandled)}
})

// Con WebGL el adelanto monta también el mundo durante la espera de las
// texturas. Mismo esquema que `etapas` y `descartarMundo` en `src/main.js`.
function conMundo({capas,fallaMotor=false}){
  const log=[]
  let clock=0,motor='motor',previo=null,ciudades=0
  const tick=()=>new Promise(resolve=>setTimeout(resolve,0))
  const plano=Promise.resolve({city:'ciudad 1'})
  function* etapas(p){
    const city=p.city
    for(let i=0;i<3;i++){clock+=20;log.push(city+' etapa '+i);yield}
    if(!motor)return
    previo={city,listo:false,suelto:false}
    for(let i=0;i<4;i++){
      clock+=20
      log.push('mundo '+i+' de '+city)
      yield i===1?[62,'Barrios']:undefined
    }
    previo.listo=true
  }
  const opciones={fondo:tick,pause:tick,parada:()=>false,now:()=>clock}
  let early=adelantar(plano.then(etapas),opciones)
  async function start(){
    try{
      try{await capas()}
      finally{early.esperar()}
      if(fallaMotor)throw new Error('sin programas')
      log.push('motor listo')
    }catch{
      early.soltar()
      if(previo)previo.suelto=true
      const descartado=previo
      motor=previo=null
      early=adelantar(plano.then(p=>{
        p.city='ciudad '+(++ciudades+1)
        return etapas(p)
      }),opciones)
      log.push('software')
      await tick();await tick()
      await early.unir(()=>{})
      return {descartado,previo,ciudad:(await plano).city}
    }
    await tick();await tick()
    await early.unir((percent,message)=>log.push('barra '+percent+' '+message))
    return {previo,ciudad:(await plano).city}
  }
  return {log,start}
}
const espera=turnos=>async()=>{for(let i=0;i<turnos;i++)await new Promise(resolve=>setTimeout(resolve,0))}

test('Con WebGL el mundo se monta durante la descarga y llega entero a quien se une',async()=>{
  const run=conMundo({capas:espera(30)})
  const {previo,ciudad}=await run.start()
  assert.ok(previo.listo && previo.city==='ciudad 1' && ciudad==='ciudad 1')
  // Todo el mundo se montó antes de que el motor tuviera sus texturas.
  assert.ok(run.log.indexOf('mundo 3 de ciudad 1')<run.log.indexOf('motor listo'))
  // La barra recoge al unirse el último aviso que dejó el adelanto.
  assert.equal(run.log.at(-1),'barra 62 Barrios')
})

test('Si las texturas llegan pronto el mundo adelantado se termina al unirse, en su orden',async()=>{
  const run=conMundo({capas:espera(2)})
  const {previo}=await run.start()
  assert.ok(previo.listo)
  const orden=run.log.filter(l=>/etapa|mundo/.test(l))
  assert.deepEqual(orden,['ciudad 1 etapa 0','ciudad 1 etapa 1','ciudad 1 etapa 2',
    'mundo 0 de ciudad 1','mundo 1 de ciudad 1','mundo 2 de ciudad 1','mundo 3 de ciudad 1'])
  assert.ok(run.log.indexOf('motor listo')<run.log.indexOf('mundo 3 de ciudad 1'))
})

test('Si WebGL no arranca se descarta el mundo adelantado y la ciudad se monta de nuevo, sin mundo',async()=>{
  const sueltos=[]
  const unhandled=error=>sueltos.push(error)
  process.on('unhandledRejection',unhandled)
  try{
    const run=conMundo({capas:espera(30),fallaMotor:true})
    const {descartado,previo,ciudad}=await run.start()
    // El mundo ya montado pertenecía a la primera ciudad: se suelta entero.
    assert.ok(descartado.listo && descartado.suelto && descartado.city==='ciudad 1')
    assert.equal(previo,null)
    assert.equal(ciudad,'ciudad 2')
    const tras=run.log.slice(run.log.indexOf('software')+1)
    assert.deepEqual(tras,['ciudad 2 etapa 0','ciudad 2 etapa 1','ciudad 2 etapa 2'])
    await new Promise(resolve=>setTimeout(resolve,5))
    assert.deepEqual(sueltos,[])
  }finally{process.off('unhandledRejection',unhandled)}
})
