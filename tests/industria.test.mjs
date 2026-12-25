import test from 'node:test'
import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { naveComun } from '../src/industria.js'
import { area, bounds, inside } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { Occlusion } from '../src/occlusion.js'

const ciudad={land:{base:()=>0}}
const recta=(x,z)=>[[-x,z],[x,z],[x,-z],[-x,-z]]
const nave=(points=recta(18,7),props={})=>({
  points,...bounds(points),type:'industrial',height:6.4,seed:1,...props
})
function dibujar(b,detalle,city=ciudad){
  const m=new Mesh()
  drawBuilding(m,b,city,detalle)
  return m
}
const material=(m,i)=>m.bytes[i*STRIDE+15]
const punto=(m,i)=>m.floats.subarray(i*7,i*7+3)

test('Sólo se personalizan naves sin modelo, cubierta, comercio ni paso propios',()=>{
  const b=nave()
  for(const type of ['industrial','warehouse','garage','shed','factory','barn','hangar'])
    assert.ok(naveComun({...b,type}))
  for(const type of ['yes','house','retail','apartments','greenhouse'])
    assert.ok(!naveComun({...b,type}))
  for(const key of ['modelo','modelled','minHeight','clearance','passages','holes','facades','plinth','roof','datum','rise','party'])
    assert.ok(!naveComun({...b,[key]:true}),key)
  const paso=nave(recta(8,6),{clearance:4.5,passages:[{a:[0,-9],b:[0,9],width:2.7}]})
  for(const detalle of [false,true]){
    const m=dibujar(paso,detalle)
    assert.equal(paso.alero,undefined)
    let techo=0
    for(let i=0;i<m.count;i+=3){
      const [a,c,d]=Array.from(m.indices.subarray(i,i+3),j=>punto(m,j))
      if([a,c,d].every(p=>p[1]===paso.clearance))techo+=Math.abs(area([a,c,d].map(([x,,z])=>[x,z])))
      if(Math.max(a[1],c[1],d[1])<4.4)assert.ok(Math.abs((a[0]+c[0]+d[0])/3)>2.57)
    }
    assert.equal(techo,16*12)
  }
})

test('Los faldones cubren la huella exacta y dejan libres las entradas en L y en U a ambas distancias',()=>{
  const casos=[
    nave(),nave(recta(4,2),{type:'garage',height:3.1}),
    nave(recta(17,9),{type:'barn',seed:9}),
    nave(recta(14,9),{type:'hangar'}),
    nave([[0,0],[33,1],[32,19],[3,17]],{type:'warehouse',seed:4}),
    nave([[0,0],[26,0],[26,11],[17,11],[17,23],[0,23]],{seed:3}),
    nave([[0,0],[44,0],[44,33],[33,33],[33,9],[9,9],[9,33],[0,33]],{seed:8}),
    nave([[4,0],[1,1],[0,6],[9,4],[9,0]],{type:'shed',height:2.358})
  ]
  for(const b of casos)for(const detalle of [false,true]){
    const m=dibujar(b,detalle)
    let superficie=0,cima=-Infinity
    for(let i=0;i<m.n;i++){
      const [x,y,z,,,u,v]=m.floats.subarray(i*7,i*7+7)
      assert.ok(Number.isFinite(x+y+z+u+v))
      assert.ok(x>=b.x0-.30 && x<=b.x1+.30 && z>=b.z0-.30 && z<=b.z1+.30)
      cima=Math.max(cima,y)
    }
    assert.ok(Math.abs(cima-b.height)<.04)
    for(let i=0;i<m.count;i+=3){
      const j=m.indices[i]
      if(!m.bytes[j*STRIDE+13] || ![M.siding,M.window,M.rooftop].includes(material(m,j)))continue
      const p=Array.from(m.indices.subarray(i,i+3),k=>punto(m,k))
      const [[x,,z],[u,,v],[r,,s]]=p
      assert.ok(inside((x+u+r)/3,(z+v+s)/3,b.points))
      superficie+=Math.abs(area([[x,z],[u,v],[r,s]]))
    }
    assert.ok(Math.abs(superficie-Math.abs(area(b.points)))<.003)
  }
})

test('Los dientes de sierra orientan el vidrio al norte y los paneles al sur al invertir el lado largo',()=>{
  const puntos=recta(21,11)
  for(const planta of [puntos,[...puntos.slice(2),...puntos.slice(0,2)]]){
    const b=nave(planta,{type:'warehouse',seed:3})
    for(const detalle of [true,false]){
      const m=dibujar(b,detalle)
      let vidrio=0,solar=0
      const bytes=new Int8Array(m.bytes.buffer)
      for(let j=0;j<m.n;j++){
        if(bytes[j*STRIDE+13]<=0)continue
        const az=bytes[j*STRIDE+14]
        if(material(m,j)===M.window){assert.ok(az<0);vidrio++}
        if(material(m,j)===M.photovoltaic){assert.ok(az>0);solar++}
      }
      assert.ok(vidrio>0)
      assert.equal(solar>0,detalle)
    }
  }
})

test('Los muelles miran a la calle y apoyan en su acera cuando hay desnivel',()=>{
  const b=nave(recta(18,7),{type:'warehouse',name:'Almacén'})
  const city={land:{base:x=>.046*x},net:{surface:(x,z)=>z>11}}
  const m=dibujar(b,true,city)
  const muelles=[]
  let letras=0
  for(let i=0;i<m.n;i++){
    if(material(m,i)===M.backlit)letras++
    if(material(m,i)!==M.shutter)continue
    const [x,y,z]=punto(m,i)
    assert.ok(z>7 && z<7.25)
    const [u]=punto(m,i+1)
    muelles.push(y-city.land.base((x+u)/2,z))
    i+=3
  }
  assert.ok(letras>0)
  assert.equal(muelles.length,2)
  assert.ok(Math.abs(muelles[0]-muelles[1])<.001)
})

test('La oclusión de una nave termina en el alero y deja ver por encima de los testeros',()=>{
  const b=nave(),oc=new Occlusion(ciudad.land)
  for(const detalle of [false,true]){
    dibujar(b,detalle)
    assert.ok(b.alero<b.height-.6)
    oc.start([0,2,-23])
    oc.blockers([b])
    assert.equal(oc.hidden([0,2,43,.4,.3,.4]),true)
    oc.start([0,b.alero+.03,-23])
    oc.blockers([b])
    assert.equal(oc.active,false)
    assert.equal(oc.hidden([0,b.alero+.03,43,.4,.3,.4]),false)
  }
})
