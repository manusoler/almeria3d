import test from 'node:test'
import assert from 'node:assert/strict'
import { Grid,bounds } from '../src/math.js'
import { M, Mesh, UP } from '../src/mesh.js'
import { clipKerbs } from '../src/kerb.js'
import { bisel, outerKerb, sidewalk } from '../src/aceras.js'
import { pathLevel } from '../src/cycleways.js'

test('Los bordillos se cortan en la calzada que cruza y la textura conserva la escala',()=>{
  const mesh=new Mesh(),net={grid:new Grid(8)}
  const e={a:[0,0],b:[0,-20],dx:0,dz:-1,road:{width:8}}
  const cross={a:[-8,-10],b:[12,-10],dx:1,dz:0,road:{width:6}}
  const walk={a:[-6,-3],b:[15,-3],dx:1,dz:0,road:{width:2,foot:true}}
  for(const q of [e,cross,walk])net.grid.insert(q,bounds([q.a,q.b]),10)
  const clip=clipKerbs(mesh,net,e,0,20,7)
  const cut=(s,t)=>clip([4,.09,s],[7,.09,s],[7,.09,t],[4,.09,t],0xefe9db,M.paving,[0,t/2,1,s/2],UP)
  assert.ok(cut(0,-20))
  assert.equal(mesh.count,12)
  for(let i=0;i<mesh.n;i++){
    const a=mesh.floats.subarray(i*7,i*7+7)
    assert.ok(a[2]<-13 || a[2]>-7)
    assert.ok(Math.abs(a[6]-a[2]*.5)<.0001)
  }
  assert.equal(cut(-1,-5),false)
  assert.equal(cut(-8,-11),true)
  assert.equal(mesh.count,12)
})

test('El talón de la acera baja hasta el parque y respeta el ancho de cada lado',()=>{
  const net={grid:new Grid(8)}
  const road={width:6},e={a:[0,0],b:[0,-20],dx:0,dz:-1,road}
  net.grid.insert(e,bounds([e.a,e.b]),16)
  const y=x=>pathLevel(net,x,-8)
  for(const [ancho,principal,acera] of [[4,false,1.55],[6,false,2.45],[9,true,4.1]]){
    road.width=ancho
    road.major=principal
    assert.equal(sidewalk(road),acera)
    for(const lado of [-1,1]){
      const limite=ancho/2+acera
      assert.equal(outerKerb(e,lado),limite)
      assert.equal(y(lado*(ancho/2-.01)),.013)
      assert.equal(y(lado*(limite-.001)),.102)
      assert.ok(Math.abs(y(lado*(limite+bisel/2))-.001)<1e-8)
      assert.equal(y(lado*(limite+bisel+.001)),null)
    }
  }
  road.width=6
  road.major=false
  e.walkEdge=[3.56,0]
  e.pavement=[0,3.55]
  assert.equal(y(-7.1),.102)
  assert.equal(y(7.1),null)
  assert.equal(y(6.54),.102)
  road.cycle=[false,true]
  assert.equal(y(7.1),.102)
  const trail={a:[-11,-8],b:[11,-8],dx:1,dz:0,road:{width:2,hw:'path',foot:true}}
  net.grid.insert(trail,bounds([trail.a,trail.b]),2)
  assert.equal(y(7.1),.102)
  assert.equal(y(7.1+bisel),-.058)
  assert.equal(y(0),.013)
})

test('La orilla de un carril bici elevado enlaza con la tierra sin perder altura en los cruces',()=>{
  const net={grid:new Grid(8)}
  const e={a:[0,0],b:[0,-20],from:{bikeY:.129},to:{bikeY:.012},road:{width:2.2,hw:'cycleway',foot:true}}
  net.grid.insert(e,bounds([e.a,e.b]),6)
  for(const z of [0,-5,-16,-20])for(const s of [-1,1]){
    const h=.135+(.129-.012)*z/20
    const y=d=>pathLevel(net,s*(1.1+d),z)
    assert.ok(Math.abs(y(-.01)-h)<1e-8)
    assert.ok(Math.abs(y(bisel/2)-(h-.1)/2)<1e-8)
    assert.equal(y(bisel+.001),null)
  }
  const cruce={a:[-6,0],b:[6,0],dx:1,dz:0,road:{width:3}}
  net.grid.insert(cruce,bounds([cruce.a,cruce.b]),6)
  assert.equal(pathLevel(net,1,0),.135)
  assert.equal(pathLevel(net,1.54,0),.013)
})
