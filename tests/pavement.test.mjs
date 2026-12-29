import test from 'node:test'
import assert from 'node:assert/strict'
import { Grid,bounds } from '../src/math.js'
import { M, Mesh, UP } from '../src/mesh.js'
import { clipKerbs } from '../src/kerb.js'
import { bisel, outerKerb, sidewalk } from '../src/aceras.js'
import { cyclePaint } from '../src/pavement.js'
import { pathLevel } from '../src/cycleways.js'
import { ribbon } from '../src/suelo.js'
import { tapiz } from '../src/comercios-norte-juegos.js'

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

test('Dos cruces en pendiente conservan las tres piezas de acera con sus cotas y sus juntas',()=>{
  const mesh=new Mesh(),net={grid:new Grid(8)}
  const e={a:[0,0],b:[0,-30],dx:0,dz:-1,road:{width:8}}
  for(const z of [-8,-18]){
    const q={a:[-15,z],b:[15,z],dx:1,dz:0,road:{width:4}}
    net.grid.insert(q,bounds([q.a,q.b]),10)
  }
  const clip=clipKerbs(mesh,net,e,0,30,7)
  const p=(x,z)=>[x,x*.03+z*.01,z]
  assert.ok(clip(p(4,-2),p(6,-2),p(6,-26),p(4,-26),0xeeeeee,M.paving,[2,-13,3,-1]))
  assert.equal(mesh.count,18)
  const spans=new Set()
  for(let i=0;i<mesh.n;i++){
    const [x,y,z,,,u,v]=mesh.floats.subarray(i*7,i*7+7)
    assert.ok(Math.abs(y-(x*.03+z*.01))<1e-6)
    assert.equal(u,x/2)
    assert.equal(v,z/2)
    assert.ok(Math.abs(z+8)>2 && Math.abs(z+18)>2)
    spans.add(z>-8?0:z>-18?1:2)
  }
  assert.equal(spans.size,3)
})

test('El enlosado de la Rambla llega sin solapes al cruce y deja sitio a la calle transversal',()=>{
  const mesh=new Mesh(),net={grid:new Grid(8)}
  const from={junction:true,radius:3.34},to={junction:false}
  const e={a:[0,0],b:[0,-20],from,to:{},dx:0,dz:-1,len:20,road:{width:6}}
  const q={a:[0,0],b:[20,0],from,to,dx:1,dz:0,len:20,rambla:true,pavement:[6.51,4.1],road:{width:6.68}}
  for(const seg of [e,q])net.grid.insert(seg,bounds([seg.a,seg.b]),12)
  const clip=clipKerbs(mesh,net,e,0,20,7)
  const corta=(x,u,a,b)=>clip([x,.091,a],[u,.091,a],[u,.091,b],[x,.091,b],
    0xffffff,M.tile,[0,b/2,1,a/2],UP)
  assert.equal(corta(4.5,7,-4.5,-8),true)
  assert.equal(mesh.count,0)
  assert.equal(corta(3.57,4.2,-4.5,-8),false)
  assert.equal(corta(4.5,7,-8,-14),true)
  assert.equal(mesh.count,6)
  for(let i=0;i<mesh.n;i++){
    const z=mesh.floats[i*7+2]
    assert.ok(z<=-9.849 && Math.abs(z/2-mesh.floats[i*7+6])<.001)
  }
})

test('El suelo de cada parada queda a ras de calzada solo en su lado y hasta el fondo de la plaza',()=>{
  const net={grid:new Grid(8)}
  const e={a:[0,0],b:[0,-20],len:20,dx:0,dz:-1,road:{width:6},
    reservas:[{s:1,start:4,end:10,taxi:2},{s:-1,start:8,end:16,depth:1.5}]}
  net.grid.insert(e,bounds([e.a,e.b]),12)
  for(const [x,z] of [[5,-4],[5,-10],[-4.5,-8],[-4.5,-16]])assert.equal(pathLevel(net,x,z),.013)
  for(const [x,z] of [[5.01,-8],[4,-10.01],[-4.51,-12],[-4,-7.99]])assert.equal(pathLevel(net,x,z),.102)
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

test('La ciclocalle lleva una sola bicicleta en la calzada y omite la marca sobre un paso de cebra',()=>{
  const m=new Mesh(),e={road:{hw:'secondary'},len:16,ciclocalle:true,from:{},to:{}}
  const p=(d,u,h)=>[u,h,-d]
  const dibuja=()=>cyclePaint(m,e,p,()=>assert.fail('Pintura de carril separado'),0,e.len,0,2,0,true)
  dibuja()
  assert.ok(m.n>0)
  for(let i=0;i<m.n;i++)assert.ok(Math.abs(m.floats[i*7])<.6)
  e.crossings=[5]
  m.clear()
  dibuja()
  assert.equal(m.n,0)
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

test('Las bandas anchas siguen el relieve y dejan visibles los adornos',()=>{
  const m=new Mesh(),h=(x,z)=>.03*Math.sin(x*.9)+.002*z*z
  const site={m,h,on:(x,z,t=0)=>[x,h(x,z)+t,z]}
  const path=Array.from({length:20},(_,i)=>[i*.5,0])
  const lados=ribbon(site,path,6.72,0xffffff,M.tile,.1)
  assert.equal(lados.length,path.length)
  // La superficie dibujada coincide con el terreno a menos de un centímetro.
  let max=0
  for(let i=0;i<m.count;i+=3){
    const p=[0,1,2].map(k=>m.indices[i+k]*7).map(a=>[...m.floats.subarray(a,a+7)])
    const [x,y,z]=[0,1,2].map(k=>(p[0][k]+p[1][k]+p[2][k])/3)
    max=Math.max(max,Math.abs(y-h(x,z)-.1))
    for(const q of p)assert.ok(q[6]>=-.0001 && q[6]<=2.2401)
  }
  assert.ok(max<.01,String(max))
  const antes=m.n
  ribbon(site,path,.46,0xffffff,M.tile,.112)
  assert.equal(m.n-antes,19*4)
})

test('El césped de los columpios queda fuera de las rayas del campo de fútbol',()=>{
  const m=new Mesh(),h=()=>0
  const site={m,h,p:(x,z)=>[x,z],on:(x,z,t=0)=>[x,t,z],a:0,y:0,city:{addStep(){}}}
  tapiz(site,[[-5,-4],[5,-4],[5,4],[-5,4]],0x71ae3d,[[0,0,2,0x1f8fd0]])
  let turf=0
  for(let i=0;i<m.n;i++){
    if(m.bytes[i*28+15]!==M.turf)continue
    turf++
    assert.deepEqual([...m.floats.subarray(i*7+5,i*7+7)],[12,20])
  }
  assert.ok(turf>72)
})
