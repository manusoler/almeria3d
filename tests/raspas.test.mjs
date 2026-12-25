import test from 'node:test'
import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { along, area, bounds, distance, inside, offset, random } from '../src/math.js'
import { cortesPared, parral, plastico } from '../src/raspas.js'

const suelo=(x,z)=>24+x*.088-z*.041
const city={land:{base:suelo}}
const parcela=(points,extra={})=>({...bounds(points),points,height:4.11,seed:4373,type:'greenhouse',...extra})
const valle=[[4,7],[78,7],[78,35],[52,35],[52,19],[38,20],[35,43],[4,47]]
const p=(m,i)=>m.floats.subarray(i*7,i*7+3)

test('Las raspas cubren los entrantes de la parcela y dejan los patios al aire',()=>{
  const plantas=[parcela(valle),parcela(valle.slice().reverse()),parcela([[0,0],[24,4],[12,21]]),
    parcela(valle.map(q=>offset([5400,-762],...q,.35615))),
    parcela([[-101,54],[174,54],[157,-31],[-85,-56]],{holes:[[[9,8],[32,11],[32,-14],[12,-13]]]})]
  for(const b of plantas)for(const detalle of [true,false]){
    const m=new Mesh(),plan=parral(b,city.land,random(b.seed),detalle)
    plastico(m,plan,0xfefefa)
    const total=Math.abs(area(b.points))-(b.holes||[]).reduce((a,r)=>a+Math.abs(area(r)),0)
    let superficie=0
    const bordes=new Set()
    const clave=q=>Array.from(q,v=>Math.round(v*100)).join()
    for(let i=0;i<m.count;i+=3){
      const tri=Array.from(m.indices.subarray(i,i+3),j=>p(m,j))
      const ancho=-area(tri.map(([x,,z])=>[x,z]))
      assert.ok(ancho>=-.001)
      if(ancho>.05){
        const centro=[0,2].map(j=>(tri[0][j]+tri[1][j]+tri[2][j])/3)
        assert.ok(inside(...centro,b.points))
        assert.ok(!b.holes?.some(ring=>inside(...centro,ring)))
      }
      superficie+=ancho
      for(const punto of tri){
        bordes.add(clave(punto))
        const [x,y,z]=punto
        assert.ok(y-suelo(x,z)>=plan.cresta-plan.desnivel-.001)
        assert.ok(y-suelo(x,z)<=plan.cresta+.001)
      }
    }
    assert.ok(Math.abs(total-superficie)<.00004*total)
    for(const lado of plan.lados)for(const t of cortesPared(lado,plan)){
      const punto=plan.techo(along(lado.a,lado.f,t))
      const borde=Array.from(Float32Array.from(punto))
      assert.ok(bordes.has(clave(borde)) || Array.from({length:m.n},(_,i)=>p(m,i)).some(q=>
        Math.abs(q[1]-punto[1])<.001 && distance([q[0],q[2]],[punto[0],punto[2]])<.001))
    }
  }
})

test('El plástico y la estructura dejan paso entre los testeros y no invaden el hueco del camino',()=>{
  const b=parcela([[-36,-24],[36,-24],[36,24],[-36,24]],{
    height:6.75,clearance:4.52,passages:[{a:[0,-35],b:[0,35],width:2.713}]})
  const base=city.land.base(b.cx,b.cz),antes=structuredClone(b)
  for(const detalle of [true,false]){
    const m=new Mesh()
    drawBuilding(m,b,city,detalle)
    let bandas=0
    for(let j=0;j<m.n;j++){
      const [x,y,z]=p(m,j)
      assert.ok(Number.isFinite(x+y+z))
      if(Math.abs(x)<2.71)assert.ok(y>=base+b.clearance-.001,[x,y,z].join())
      if(m.bytes[j*STRIDE+15]===M.film)bandas++
    }
    assert.ok(bandas>130)
    assert.deepEqual(b,antes)
  }
})
