import test from 'node:test'
import assert from 'node:assert/strict'
import { City } from '../src/city.js'
import { Grid,bounds } from '../src/math.js'
import { M,Mesh,UP } from '../src/mesh.js'
import { clipKerbs } from '../src/kerb.js'
import { roadMesh,roadSections,terrainMesh } from '../src/ground.js'
import { SURFACE } from '../src/terrain.js'
import { asfaltada,isletas } from '../src/isletas.js'
import { pathLevel } from '../src/cycleways.js'
import { forecourt } from '../src/forecourt.js'

const via=(id,a,b,road)=>{
  const len=Math.hypot(b[0]-a[0],b[1]-a[1])
  const e={id,a,b,len,dx:(b[0]-a[0])/len,dz:(b[1]-a[1])/len,road:{hw:'primary',name:'',...road}}
  e.from={p:a,edges:[e],radius:road.width/2}
  e.to={p:b,edges:[e],radius:road.width/2}
  return e
}
const ciudad=(vias,base)=>{
  const net={grid:new Grid(40)}
  for(const e of vias)net.grid.insert(e,bounds([e.a,e.b]),e.road.width/2+6)
  return {net,parking:new Map(),map:{source:'osm',crossings:[[0,0]]},
    land:{base,height:base,type:()=>SURFACE.town}}
}
const triangulos=function*(m,filtro=()=>true){
  for(let i=0;i<m.count;i+=3){
    const k=[...m.indices.subarray(i,i+3)]
    if(filtro(m.bytes[k[0]*28+15]))yield k.map(j=>[...m.floats.subarray(j*7,j*7+3)])
  }
}
const cota=(tris,x,z)=>{
  let y=-Infinity
  for(const [a,b,c] of tris){
    const d=(b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2])
    const u=((x-a[0])*(c[2]-a[2])-(c[0]-a[0])*(z-a[2]))/d,v=((b[0]-a[0])*(z-a[2])-(x-a[0])*(b[2]-a[2]))/d
    if(u>=-1e-6 && v>=-1e-6 && u+v<=1+1e-6)y=Math.max(y,a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]))
  }
  return y
}

test('El terreno no asoma por la calzada en una ladera y las teselas siguen unidas',()=>{
  const base=(x,z)=>.09*Math.max(0,x-46)**2+.02*z
  const city=ciudad([via(0,[45,-40],[45,140],{width:7})],base)
  const m=new Mesh(),n=new Mesh()
  terrainMesh(city,0,0,96,true,m)
  terrainMesh(city,0,96,96,true,n)
  const suelo=[...triangulos(m)],vecino=[...triangulos(n)]
  for(let x=42;x<48.4;x+=.37)for(let z=1.1;z<94;z+=7.3)
    assert.ok(cota(suelo,x,z)<base(x,z)-.02,`${x},${z}`)
  for(let x=36.2;x<60;x+=.4)
    assert.ok(Math.abs(cota(suelo,x,96)-cota(vecino,x,96))<1e-3,`junta ${x}`)
  // Lejos de la vía se conserva la malla de tres metros.
  assert.equal(suelo.filter(t=>t.every(p=>p[0]>=72)).length,8*32*2)
})

test('La acera de una vía se corta en la calzada de un puente a la misma cota',()=>{
  const e=via(0,[0,0],[0,-20],{width:8}),puente=via(1,[-15,-10],[15,-10],{width:6,bridge:true})
  for(const [vía,otra,vertical] of [[e,puente,true],[puente,e,false]]){
    const mesh=new Mesh(),{net}=ciudad([e,puente],()=>0)
    const clip=clipKerbs(mesh,net,vía,0,vía.len,8)
    const p=vertical?[[4,.09,0],[7,.09,0],[7,.09,-20],[4,.09,-20]]:[[-15,.09,-7],[15,.09,-7],[15,.09,-4],[-15,.09,-4]]
    assert.ok(clip?.(...p,0xffffff,M.tile,null,UP))
    for(const [a,b,c] of triangulos(mesh)){
      const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3
      assert.ok(vertical?Math.abs(z+10)>otra.road.width/2:Math.abs(x)>otra.road.width/2)
    }
  }
  // El vado que pasa por debajo tiene su propia rasante.
  const vado=via(2,[0,0],[0,-20],{width:4})
  vado.vado=true
  assert.equal(clipKerbs(new Mesh(),ciudad([puente,vado],()=>0).net,puente,0,30,8),null)
})

test('Una avenida larga da tiempo a dibujar entre tramos sin cambiar las marcas del suelo',()=>{
  const e=via(0,[0,0],[0,-96],{width:12,major:true,lanes:4})
  const city=ciudad([e],(x,z)=>.01*x-.03*z)
  const parts=[{e,start:0,end:e.len}],whole=new Mesh(),partial=new Mesh()
  e.crossings=[42]
  roadMesh(city,parts,true,whole)
  const work=roadSections(city,parts,true,partial)
  assert.equal(work.next().done,false)
  assert.ok(partial.n>0 && partial.n<whole.n)
  for(const _ of work){}
  assert.deepEqual(partial.data(),whole.data())
})

test('Dos calles en pendiente conservan sus esquinas y sus UV al alternar los tramos',()=>{
  const trabajos=[-1,1].map(s=>{
    const e=via(0,[-50,0],[-50+s*12,-32],{width:7,major:true})
    const city=ciudad([e],(x,z)=>s*Math.sin(x*.48)*Math.cos(z*.52))
    e.crossings=[14]
    const parts=[{e,start:0,end:e.len}],entera=new Mesh(),parcial=new Mesh()
    roadMesh(city,parts,true,entera)
    return {entera,parcial,it:roadSections(city,parts,true,parcial)}
  })
  let quedan=true
  while(quedan){
    quedan=false
    for(const t of trabajos)if(!t.it.next().done)quedan=true
  }
  for(const {entera,parcial} of trabajos){
    assert.ok(parcial.n>1000)
    assert.deepEqual(parcial.data(),entera.data())
  }
})

test('Las líneas de carril se interrumpen en los pasos de peatones y en la calzada que cruza',()=>{
  const e=via(0,[0,0],[0,-80],{width:12,major:true,lanes:4}),cruce=via(1,[-20,-60],[20,-60],{width:6})
  e.crossings=[25]
  const m=new Mesh()
  roadMesh(ciudad([e,cruce],()=>0),[{e,start:0,end:40},{e,start:40,end:80}],true,m)
  let lineas=0
  for(const t of triangulos(m,k=>k===M.stripe)){
    const xs=t.map(p=>p[0]),zs=t.map(p=>-p[2])
    if(Math.max(...xs)-Math.min(...xs)>.2)continue
    lineas++
    const lo=Math.min(...zs),hi=Math.max(...zs)
    assert.ok(hi<=23.01 || lo>=26.99,`cebra ${lo}-${hi}`)
    assert.ok(hi<=57.01 || lo>=62.99,`cruce ${lo}-${hi}`)
  }
  assert.ok(lineas>40)
})

test('Dos aceras de losa que se solapan no se dibujan una sobre otra',()=>{
  const ancha=via(0,[0,0],[0,-40],{width:9,major:true}),calle=via(1,[-30,-20],[-2,-20],{width:6})
  const {net,parking}=ciudad([ancha,calle],()=>0),mesh=new Mesh()
  const clip=clipKerbs(mesh,net,calle,0,28,6,parking)
  const losa=[[-20,.09,-17],[-2,.09,-17],[-2,.09,-14.6],[-20,.09,-14.6]]
  assert.ok(clip(...losa,0xffffff,M.paving,[0,0,1,1],UP,undefined,1))
  for(const t of triangulos(mesh))for(const p of t)assert.ok(p[0]<=-4.5-4.1+.02)
})

test('Hundir el terreno bajo un recinto no cambia el acabado de alrededor',()=>{
  const dentro=(x,z)=>x>40 && x<60 && z>40 && z<60,base=(x,z)=>x*.13
  const city=ciudad([],base)
  Object.assign(city.land,{solados:{cells:new Map([[0,1]])},bajoSolado:dentro,
    cubierto:(x,z,r)=>dentro(x-r,z-r) && dentro(x+r,z+r)})
  const m=new Mesh()
  terrainMesh(city,0,0,96,true,m)
  assert.equal([...triangulos(m,mat=>mat===M.rock)].length,0)
  assert.ok(cota([...triangulos(m)],50,50)<base(50,50)-.55)
  assert.ok(Math.abs(cota([...triangulos(m)],30,30)-base(30,30)+.135)<1e-3)
})

// Tres vías que se cruzan de dos en dos y encierran un triángulo.
const triangulo=(lado,objeto=null)=>{
  const h=lado*Math.sqrt(3)/2,pts=[[0,0],[lado,0],[lado/2,h]]
  const vias=pts.map((a,i)=>via(i,a,pts[(i+1)%3],{width:4}))
  const nodos=pts.map(p=>({p,junction:true,radius:2,edges:[]}))
  vias.forEach((e,i)=>{
    e.from=nodos[i];e.to=nodos[(i+1)%3]
    e.from.edges.push(e);e.to.edges.push(e)
  })
  const city=ciudad(vias,()=>0)
  city.objectAt=()=>objeto
  city.net.asfaltada=(x,z)=>asfaltada(city,x,z)
  return {city,nodos,centro:[lado/2,h/3]}
}

test('Un resto de acera encerrado en un cruce se asfalta y se pisa a ras de calzada',()=>{
  const {city,nodos,centro}=triangulo(8.6)
  const lista=isletas(city,nodos[0])
  assert.equal(lista.length,1)
  assert.ok(lista[0].area<2.5)
  assert.equal(pathLevel(city.net,...centro),.013)
  const m=new Mesh()
  roadMesh(city,[...city.net.grid.rect(-9,-9,18,18)].map(e=>({e,start:0,end:e.len})),true,m)
  assert.ok(cota([...triangulos(m)],...centro)<.02)
})

test('Se conservan las isletas mayores y las que sostienen un objeto',()=>{
  const grande=triangulo(13)
  assert.equal(isletas(grande.city,grande.nodos[0]).length,0)
  assert.ok(pathLevel(grande.city.net,6.5,2.6)>.1)
  const farola=triangulo(8.6,{type:'lamp'})
  assert.equal(isletas(farola.city,farola.nodos[0]).length,0)
})

test('El umbral de 2,5 m² respeta el paso de peatones incluso en una isleta de 27 celdas',()=>{
  const pequena=triangulo(9.25),mayor=triangulo(9.28)
  const [resto]=isletas(pequena.city,pequena.nodos[0])
  assert.ok(Math.abs(resto.area-2.43)<1e-8)
  assert.deepEqual(isletas(mayor.city,mayor.nodos[0]),[])
  const {city,nodos,centro:[x,z]}=triangulo(9.25)
  const paso=via(7,[x,z-4],[x,z+4],{width:1.75,foot:true,hw:'footway'})
  city.net.grid.insert(paso,bounds([paso.a,paso.b]),1)
  assert.deepEqual(isletas(city,nodos[0]),[])
})

test('La base de la acera no cruza una pista de tierra en los nudos',()=>{
  const e=via(0,[0,0],[0,-30],{width:4,hw:'track'}),m=new Mesh()
  roadMesh(ciudad([e],()=>0),[{e,start:0,end:30}],true,m)
  const losa=[...triangulos(m,k=>k===M.tile || k===M.paving || k===M.plaster)],tierra=[...triangulos(m,k=>k===M.dirt)]
  for(const z of [-.3,-1,-2,-29,-29.7])assert.ok(cota(tierra,.7,z)>cota(losa,.7,z)+.03)
})

test('El pavimento de un recinto espera a la cota definitiva de la calle',()=>{
  let sube=0
  const base=(x,z)=>Math.max(0,x-4)*sube,mallas=[]
  const land={base,solado(){},grades:{height:(x,z,h)=>h+Math.max(0,x-4)*.2}}
  const world={city:{land},aplazados:[],attachLandmark:(x,z,m)=>mallas.push(m)}
  forecourt(world,[0,0,0],site=>{
    site.patch(-8,0,10,10,0xffffff,M.tile)
    site.patch(8,0,10,10,0xffffff,M.tile)
  },30)
  const pendientes=world.aplazados
  assert.equal(pendientes.length,1)
  world.aplazados=null
  sube=.2
  for(const dibuja of pendientes)dibuja()
  assert.equal(mallas.length,2)
  for(const {raw} of mallas){
    // 5 × 5 baldosas. Cada esquina común ocupa un solo vértice.
    assert.equal(raw.n,36)
    assert.equal(raw.count,150)
    assert.deepEqual([...raw.indices.subarray(0,6)],[1,7,6,1,6,0])
    for(let i=0;i<raw.n;i++){
      assert.equal(raw.floats[i*7+5],Math.floor(i/6)*.5)
      assert.equal(raw.floats[i*7+6],(i%6)*.5)
    }
  }
  const [antes,despues]=mallas.map(m=>[...triangulos(m.raw)])
  assert.equal(cota(antes,8,1),-Infinity)
  for(const x of [3.4,4.5,8,12.6]){
    const d=cota(despues,x,1)-base(x,1)
    assert.ok(d>-.11 && d<.08,`${x}: ${d}`)
  }
})

test('La base de un nudo en ladera no asoma sobre la calzada',()=>{
  // Plataforma llana bajo la calzada y talud fuerte a un lado.
  const base=(x,z)=>1.6*Math.max(0,Math.abs(x)-4.4)
  const e=via(0,[0,0],[0,-40],{width:7}),m=new Mesh()
  roadMesh(ciudad([e],base),[{e,start:0,end:40}],true,m)
  const losa=[...triangulos(m,k=>k===M.tile || k===M.paving || k===M.plaster)]
  for(let x=-3.2;x<=3.2;x+=.4)for(const z of [.6,-.6,-1.7,-2.9])
    assert.ok(!(cota(losa,x,z)>.004),`${x},${z}: ${cota(losa,x,z)}`)
  // La acera del extremo sigue apoyada en la base.
  assert.ok(cota(losa,0,4.3)>-.2)
})

test('Las salas giradas conservan el orden del plano al caminar y al ampliar la búsqueda de la cámara',()=>{
  const city=new City()
  const primera={x:-128,z:128,cos:.8,sin:.6,w:12,d:3}
  const sala=x=>({x,z:128,cos:1,sin:0,w:4,d:6})
  city.halls=[primera,sala(-128),sala(260),sala(480)]
  // El borde largo de la sala cruza los dos ejes de la cuadrícula.
  for(const u of [-11,0,11])assert.equal(city.hallAt(-128+u*.8,128+u*.6),primera)
  assert.equal(city.hallAt(0,0),undefined)
  const ultima=sala(640)
  city.halls.push(ultima)
  assert.equal(city.hallAt(640,128),ultima)
  assert.equal(city.hallAt(644,128),undefined)
  assert.equal(city.hallAt(686,128,43),ultima)
  assert.equal(city.hallAt(700,128,57),ultima)
  city.halls=[sala(-320),...city.halls.slice(1)]
  assert.equal(city.hallAt(-320,128),city.halls[0])
  assert.equal(city.hallAt(-128,128),city.halls[1])
  // Con la esquina sobre el eje, ambas celdas deben dejar que el
  // contorno decida. La resta de la posición puede redondear a cada lado.
  const cos=.8,sin=.6,w=4,d=1.5
  const salaGirada={x:w*cos+d*sin,z:w*sin-d*cos,w,d,cos,sin}
  city.halls=[salaGirada]
  for(const x of [-Number.EPSILON,0,Number.EPSILON]){
    const u=x-salaGirada.x,v=-salaGirada.z
    const dentro=Math.abs(u*cos+v*sin)<w && Math.abs(v*cos-u*sin)<d
    assert.equal(city.hallAt(x,0),dentro?salaGirada:undefined)
  }
})

test('Al pisar una calzada se respetan el carril bici, la bocacalle y la plataforma que se cruzan',()=>{
  const calle=via(1,[-18,0],[18,0],{width:7})
  const acera=via(2,[-18,4],[18,4],{width:5})
  const senda=via(3,[0,-15],[0,15],{width:2,hw:'footway',foot:true})
  const bici=via(4,[0,-8],[0,8],{width:2,hw:'cycleway',foot:true})
  bici.from.bikeY=bici.to.bikeY=.129
  const entrada={...senda,anden:2,bocacalleReyes:true}
  const paseo={...senda,plataforma:6}
  for(const [cruce,altura] of [[senda,.013],[bici,.135],[entrada,.016],[paseo,.058]]){
    const tramos=[calle,acera,cruce]
    const normal=ciudad(tramos,()=>0),inverso=ciudad(tramos.reverse(),()=>0)
    for(const {net} of [normal,inverso]){
      assert.equal(pathLevel(net,0,0),altura)
      assert.equal(pathLevel(net,5,0),cruce===paseo ? .058 : .013)
    }
  }
})
