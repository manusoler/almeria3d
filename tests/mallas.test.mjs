import test from 'node:test'
import assert from 'node:assert/strict'
import { TAU, point, pose, unit } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'

function vertice(m,i,p,n,u,v){
  const k=7*i,bytes=new Int8Array(m.bytes.buffer,i*STRIDE+12,3)
  for(let j=0;j<3;j++){
    assert.ok(m.floats[k+j]===Math.fround(p[j]),`Posición del vértice ${i}, eje ${j}`)
    assert.ok(bytes[j]===Math.round(n[j]*127),`Normal del vértice ${i}, eje ${j}`)
  }
  assert.equal(m.floats[k+5],Math.fround(u))
  assert.equal(m.floats[k+6],Math.fround(v))
}

test('El poste mantiene la costura, las dos tapas y sus normales al cambiar de detalle',()=>{
  const m=new Mesh(2)
  for(const lados of [5,14,65,14,5]){
    m.clear()
    m.tube([0,0,0],[0,2,0],.25,.125,0xabcdef,0,lados,true,3)
    const base=2*(lados+1)
    assert.equal(m.n,base+2*lados)
    for(let i=0;i<=lados;i++){
      const a=TAU*i/lados,c=Math.cos(a),s=Math.sin(a),n=[-s,0,-c]
      const b=[-s*.25,0,-c*.25],t=[-s*.125,2,-c*.125]
      vertice(m,i*2,b,n,i/lados,3)
      vertice(m,i*2+1,t,n,i/lados,0)
      if(i===lados)continue
      vertice(m,base+i,b,[0,-1,0],.5+c*.5,.5+s*.5)
      vertice(m,base+lados+i,t,[0,1,0],.5+c*.5,.5+s*.5)
    }
  }
})

test('Un elipsoide y una sección del cuerpo con los mismos lados conservan sus perfiles y sus UV',()=>{
  const m=new Mesh(3),lados=9
  m.ellipsoid(0,0,0,3,2,1,0xffeeee,0,lados,4)
  const base=m.n
  m.loft([[0,2,1],[1,2,1]],0x818181,0,lados)
  for(let i=0;i<=lados;i++){
    const a=TAU*i/lados,c=Math.cos(a),s=Math.sin(a)
    vertice(m,2*(lados+1)+i,[3*c,0,s],unit([c/3,0,s]),i/lados,.5)
    for(let j=0;j<=1;j++)vertice(m,base+j*(lados+1)+i,[2*c,j,s],unit([c/2,0,s]),i/lados,j)
  }
})

test('Las caras de una caja conservan la transformación cuando se añade otra sin base',()=>{
  const m=new Mesh(4),mat=pose(3,4,-3,.5,.1,-.3)
  m.at(mat,()=>m.box(0,0,0,2,4,6,0xaabbee))
  m.box(5,3,-2,4,2,8,0xeeeeee,0,false)
  assert.equal(m.n,44)
  assert.equal(m.count,66)
  vertice(m,0,point(mat,[-1,-2,3]),[mat[8],mat[9],mat[10]],0,1)
  vertice(m,24,[3,2,2],[0,0,1],0,1)
  vertice(m,43,[3,4,-6],[0,1,0],0,0)
})
