import assert from 'node:assert/strict'
import test from 'node:test'
import { City, consultaDePortales, inPassage } from '../src/city.js'
import { orientarPortales } from '../src/portales-calle.js'
import { along, bounds, distance, Grid, inside, nearest, random } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { lateralesPaso, paredesPaso, tramosCerrados } from '../src/pasajes.js'

const points=[[0,0],[0,29],[30,29],[30,0]]
const patio=[[6,7],[20,7],[20,18],[6,18]]
const paso=(a,b,width=.95)=>({a,b,width})
const galeria={points,...bounds(points),holes:[patio],pasajeComercial:true,
  passages:[paso([9,-2],[9,9]),paso([9,9],[17,9]),paso([17,9],[17,30]),paso([17,24.5],[35,24.5],1.85)]}

test('Los frentes cubiertos mantienen las jambas junto al paso real, también en chaflanes y bifurcaciones',()=>{
  assert.deepEqual(tramosCerrados(galeria,[0,0],[30,0]),[[0,8.05],[9.95,30]])
  assert.deepEqual(tramosCerrados(galeria,[9,0],[9,6]),[])
  const rng=random(675)
  const p=()=>[38*rng()-3,35*rng()-2]
  for(let i=0;i<320;i++){
    const a=p(),f=p()
    const b={passages:[paso(p(),p(),.92),paso(p(),p(),2.73),paso(p(),p(),4.813)]}
    const tramos=tramosCerrados(b,a,f)
    const d=distance(a,f)
    for(let k=0;k<65;k++){
      const u=(k+.5)/65
      assert.equal(tramos.some(([l,r])=>u*d>=l && u*d<=r),!inPassage(b,...along(a,f,u)))
    }
  }
})

test('El radio de paso se respeta en los patios y las esquinas de una fachada',()=>{
  const city=new City()
  city.blocks=new Grid(40)
  const b={...galeria,height:8,clearance:3.1}
  city.blocks.insert(b,b,4)
  assert.equal(city.buildingAt(9,1,.95),null)
  assert.equal(city.buildingAt(9,1,.951),b)
  assert.equal(city.buildingAt(9,1,.3,3),b)
  assert.equal(city.buildingAt(1,1,.3,9),null)
  assert.equal(city.buildingAt(7,14,1),null)
  assert.equal(city.buildingAt(7,14,1.00001),b)
  assert.equal(city.buildingAt(-.75,-1,1.25),null)
  assert.equal(city.buildingAt(-.75,-1,1.25001),b)
})

test('Al situar portales se conservan el orden de los edificios, los patios y las galerías',()=>{
  const city=new City()
  city.blocks=new Grid(40)
  const insertar=b=>city.blocks.insert(b,b,4)
  const primero={...galeria,height:9,clearance:3.1}
  insertar({...primero,holes:null,passages:null,walkableRoof:true})
  insertar({...primero,holes:null,passages:null,minHeight:2.4})
  insertar(primero)
  const otro={...primero,holes:null,passages:null}
  insertar(otro)
  for(let i=1;i<=12;i++){
    const p=points.map(([x,z])=>[x-i*40,z+i*40])
    for(let n=0;n<i;n++)insertar({...bounds(p),points:p,height:5,minHeight:n===i-1?0:4})
  }
  const edificio=consultaDePortales(city.blocks)
  assert.equal(edificio(3,5),primero)
  assert.equal(edificio(9,3),otro)
  assert.equal(edificio(9,3,.951),primero)
  assert.equal(edificio(7,14,.9),otro)
  assert.equal(edificio(7,14,1.001),primero)
  assert.equal(edificio(304,-711,.32),null)
  for(const i of [1,2,1,3,7,9,10,3,0,9,1,11,0,12,8,7,4,0]){
    const x=-40*i,z=40*i
    for(const [u,v] of [[9,3],[7,14],[1,1],[29,27],[-.75,-1],[30.13,27],[11,7]]){
      for(const r of [0,.068,.322,.357,.95,1,1.25,1.25001]){
        assert.equal(edificio(x+u,z+v,r),city.buildingAt(x+u,z+v,r))
      }
    }
  }
})

test('La búsqueda lateral de cada puerta parte de cero y respeta los pasos intermedios',()=>{
  const revisados=[],cerradas=[],groups=new Map()
  // Cuatro puertas sin una vía justo enfrente. La primera sale a una
  // calle pública y la segunda queda encerrada antes de alcanzarla.
  for(const x of [0,100,200,300]){
    const b={cx:x,cz:0,height:8}
    const f={a:[x,-1.14],dx:1,dz:0,points:[],b,items:[{x,z:0,u:0,kind:'door',street:''}]}
    groups.set(b,new Map([[0,f]]))
  }
  const ciudad={
    land:{base(x){cerradas.push(x);return 0}},
    net:{
      nearest:()=>null,
      surface(x,z){
        assert.equal(z,0)
        revisados.push(x)
        if(x===1 || x===101 || x===201)return {e:{road:{private:true}}}
        if(x===2 || x===102)return {e:{road:{private:false}}}
      }
    }
  }
  const muro=(x,z)=>{
    if(z!==0)return true
    if(x<200)return x<0 || x>2 && x<100 || x===101.5 || x>102
    // En el tercer pasillo la salida está a 45 m, en el cuarto se
    // cierra al llegar a 44 m de la puerta, hacia el lado contrario.
    return x>245 && x<256 || x>300
  }
  for(const _ of orientarPortales(ciudad,groups,muro)){}
  assert.deepEqual(revisados.slice(0,5),[0,1,2,100,101])
  assert.deepEqual(cerradas,[100,300])
  assert.ok(revisados.includes(244) && revisados.includes(256))
})

test('Un retranqueo conserva la misma distancia que la proyección sobre sus lados',()=>{
  const city=new City()
  city.blocks=new Grid(40)
  const points=[[5.3,0],[.31,0],[.31,2],[-1.2,2],[-1.2,4],[5.3,4]]
  const b={...bounds(points),points,height:8}
  city.blocks.insert(b,b,4)
  const cerca=(x,z,r)=>points.some((p,i)=>nearest(x,z,p,points[(i+1)%points.length]).d<r)
  for(const x of [.01-Number.EPSILON,.01,.01+Number.EPSILON,-1.27]){
    for(const z of [-.01,0,1.5,1.701,1.9]){
      assert.equal(city.buildingAt(x,z,.3),cerca(x,z,.3)?b:null)
    }
  }
})

test('Los revestimientos de los pasajes miran hacia el interior y dejan libre el patio',()=>{
  let total=0
  lateralesPaso(galeria,(a,b)=>{
    const w=distance(a,b)
    total+=w
    for(const t of [.1,.5,.9]){
      const p=along(a,b,t)
      assert.ok(inside(...p,points) && !inside(...p,patio))
      const d=Math.min(...galeria.passages.map(o=>nearest(...p,o.a,o.b).d-o.width))
      assert.ok(Math.abs(d)<.009)
      const x=(a[1]-b[1])/w*.017,z=(b[0]-a[0])/w*.017
      assert.ok(inPassage(galeria,p[0]+x,p[1]+z))
      assert.ok(!inPassage(galeria,p[0]-x,p[1]-z))
    }
  })
  assert.ok(total>52 && total<64)
  const city={land:{base:(x,z)=>8+z*.016+x*.004}}
  for(const detail of [false,true]){
    const m=new Mesh(),materiales=new Set()
    paredesPaso(m,galeria,city,11.38,0xb7b8ac,detail)
    assert.ok(m.n>0)
    for(let j=0;j<m.n;j++){
      const [x,y,z]=m.floats.subarray(j*7,j*7+3)
      assert.ok(y>=7.529 && y<11.381)
      assert.ok(x>=0 && x<=30 && z>=0 && z<=29)
      materiales.add(m.bytes[j*STRIDE+15])
    }
    assert.equal(materiales.has(M.showcase),detail)
    assert.equal(materiales.has(M.lamp),detail)
  }
})
