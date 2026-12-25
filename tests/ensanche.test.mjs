import test from 'node:test'
import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { elevationUV } from '../src/balcones.js'
import { ensanche } from '../src/ensanche.js'
import { bounds, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'

const ciudad={survey:true,land:{base:()=>0}}
const tahiti=[1161.18,1448.805,.745],bealca=[807.055,1188.13,.606]
const oliveros=[501,567,-1.69],vega=[2269.86,1405.125,-1.15],loma=[1638,-1451,1.68]
const material=(m,i)=>m.bytes[i*STRIDE+15]
const materiales=m=>new Set(Array.from({length:m.n},(_,i)=>material(m,i)))

function frente([cx,cz,a],{w=18,n=7,y=3.24,h=3.12,mat=M.lime,calle=true,city=ciudad,...b}={}){
  const m=new Mesh(),p={cx,cz,type:'apartments',seed:23,...b}
  const pos=(u,y,v)=>{
    const [x,z]=offset([cx,cz],u-w*.5,v,a)
    return [x,y,z]
  }
  ensanche(m,city,p,0,w,mat,elevationUV(mat,w,n,3),pos,y+n*h,y,n,calle)
  let d=0
  for(let i=0;i<m.n;i++){
    const [x,v,z,,,s,t]=m.floats.subarray(i*7,i*7+7)
    assert.ok(Number.isFinite(x+v+z+s+t))
    const [u,q]=offset([0,0],x-cx,z-cz,-a)
    assert.ok(Math.abs(u)<w*.5)
    assert.ok(v>=y-.001 && v<=y+n*h+.001)
    assert.ok(q>=-.001 && q<1.53)
    d=Math.max(d,q)
  }
  assert.equal(m.transform,null)
  return {m,d}
}

test('El paseo de Carmen de Burgos reconoce la cara de mar incluso sobre locales sin vía contigua',()=>{
  const {m,d}=frente(tahiti,{calle:false,mat:M.veranda,n:11})
  const elementos=materiales(m)
  assert.ok(d>1.3 && elementos.has(M.cloth) && elementos.has(M.veranda))
  assert.equal(frente([tahiti[0],tahiti[1],tahiti[2]+Math.PI],{calle:false}).m.n,0)
  assert.equal(frente(tahiti,{calle:false,city:{...ciudad,survey:false}}).m.n,0)
  assert.ok(frente(bealca,{calle:false,y:3.1,minHeight:3.1,w:4.23}).m.n)
  assert.equal(frente(vega,{minHeight:3.1}).m.n,0)
  assert.ok(frente(vega,{minHeight:3.1,datum:[2269,1405]}).m.n)
})

test('Terrazas, miradores en chaflán y salientes respetan la altura y el paso de las seis fachadas',()=>{
  for(const zona of [tahiti,oliveros,vega,loma]){
    for(const mat of [M.veranda,M.lime,M.exposed,M.levante,M.vega,M.zapillo]){
      const {m}=frente(zona,{mat})
      assert.ok(m.count>0 && m.count/3<958)
      const tipo=materiales(m)
      if(zona===oliveros)assert.ok(tipo.has(M.window) && tipo.has(M.brick))
      if(zona===vega)assert.ok(tipo.has(M.briseSoleil))
      if(zona===loma)assert.ok(tipo.has(mat))
    }
  }
})

test('Se limita la profundidad en esquinas estrechas, junto a otras fincas y en desniveles',()=>{
  const cerca=delta=>({...ciudad,net:{surface:(x,z,r,coche)=>coche && {delta}}})
  const {d}=frente(tahiti,{city:cerca(1.09)})
  assert.ok(d>.64 && d<.84)
  for(const city of [cerca(.54),{...ciudad,buildingAt:()=>({})},{...ciudad,land:{base:()=>.84}}])
    assert.equal(frente(tahiti,{city}).m.n,0)
  for(const props of [{modelo:()=>{}},{party:{}},{clearance:4.3},{passages:[]},{rise:1},
    {n:1},{era:1},{type:'school'},{name:'Hotel NH Ciudad de Almería'},{type:'warehouse'}])
    assert.equal(frente(tahiti,props).m.n,0)
  assert.equal(frente([0,0,0]).m.n,0)
})

test('El portal y el comercio conservan su geometría, al alejarse no se genera detalle extra',()=>{
  const points=[[2258,1411],[2282,1411],[2282,1399],[2258,1399]]
  const filas=[
    {kind:'door',l:1,r:4,number:'15',wall:[2260.5,1411],seed:14,dx:1,dz:0},
    {kind:'cafe',l:5,r:14,title:'CAFÉ',wall:[2267.5,1411],seed:41,dx:1,dz:0}
  ]
  const b={points,...bounds(points),type:'apartments',seed:14,levels:8,height:25,facades:new Map([[0,filas]])}
  const dibujar=(paño,detalle)=>{
    const m=new Mesh()
    drawBuilding(m,paño,ciudad,detalle)
    return m
  }
  const original={...b,modelo:()=>false}
  const bytes=m=>m.bytes.subarray(0,m.n*STRIDE)
  assert.deepEqual(bytes(dibujar(b,false)),bytes(dibujar(original,false)))
  const nuevo=dibujar(b,true),previo=dibujar(original,true)
  assert.notEqual(nuevo.count,previo.count)
  function local(m){
    const vertices=[]
    for(let i=0;i<m.n;i++)if([M.chrome,M.grocers,M.decal].includes(material(m,i)))
      vertices.push(...m.bytes.subarray(i*STRIDE,(i+1)*STRIDE))
    return vertices
  }
  assert.ok(local(nuevo).length>100)
  assert.deepEqual(local(nuevo),local(previo))
  assert.deepEqual(bytes(nuevo),bytes(dibujar(b,true)))
})
