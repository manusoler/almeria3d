import test from 'node:test'
import assert from 'node:assert/strict'
import { Grid,bounds } from '../src/math.js'
import { M,Mesh,UP } from '../src/mesh.js'
import { clipKerbs } from '../src/kerb.js'
import { roadMesh,terrainMesh } from '../src/ground.js'
import { SURFACE } from '../src/terrain.js'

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
