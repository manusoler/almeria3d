import assert from 'node:assert/strict'
import test from 'node:test'
import { arbol, porte } from '../src/arbolado.js'
import { casetaDeParque } from '../src/casetas.js'
import { terrainMesh } from '../src/ground.js'
import { arriates } from '../src/jardineria.js'
import { area, inside, random, seedAt } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { acabado, parcelasVerdes } from '../src/parterres.js'
import { drawProp } from '../src/props.js'
import { SURFACE, Terrain } from '../src/terrain.js'

const park=[[.23,.52],[11.75,.63],[10.27,8.52],[7.38,7.47],[6,9],[7.28,11],[1.35,11.67]]
const square=[[4.1,3],[7.25,2.52],[7.25,4.76],[4.1,5.51]]
const pitch=[[5,3.2],[6.76,3.2],[6.76,4.55],[5,4.55]]
function garden(){
  const areas=[{kind:'park',points:park},{kind:'plaza',points:square},{kind:'pitch',points:pitch}]
  const height=(x,z)=>24+x*.03+z*.092
  const type=(x,z)=>SURFACE[areas.findLast(a=>inside(x,z,a.points))?.kind]??SURFACE.town
  const city={map:{source:'local',areas},land:{height,type,triangleHeight:height},
    net:{grid:{cell:()=>[]}},buildingAt:()=>null,objectAt:()=>null,stepAt:()=>null}
  for(const _ of parcelasVerdes(city,6)){}
  return city
}

test('El jardín cruza cuatro teselas en pendiente y conserva su plaza, su pista y su superficie',()=>{
  const city=garden(),totals=new Map()
  for(const x of [0,6])for(const z of [0,6]){
    const m=new Mesh()
    terrainMesh(city,x,z,6,true,m)
    for(let i=0;i<m.count;i+=3){
      const indices=m.indices.subarray(i,i+3)
      const mat=m.bytes[indices[0]*STRIDE+15]
      const points=Array.from(indices,j=>{
        const [u,h,v]=m.floats.subarray(j*7,j*7+3)
        assert.ok(Math.abs(city.land.height(u,v)-.135-h)<.00001)
        return [u,v]
      })
      const size=-area(points)
      assert.ok(size>=0)
      const color=m.bytes[indices[0]*STRIDE+16]
      const id=mat===M.grass?(color===0x69?'pitch':'park'):(color===0xe8?'plaza':'town')
      totals.set(id,(totals.get(id)||0)+size)
    }
  }
  const check=(id,want)=>assert.ok(Math.abs(totals.get(id)-want)<.00002,id+' '+totals.get(id)+' frente a '+want)
  check('town',144-area(park))
  check('plaza',area(square)-area(pitch))
  check('park',area(park)-area(square))
  check('pitch',area(pitch))
})

test('Los arriates ceden el sitio a caminos, bancos y plataformas y se pueden volver a dibujar',()=>{
  const city=garden()
  const draw=()=>{
    const m=new Mesh(),shade=new Mesh()
    for(const x of [0,6])for(const z of [0,6])arriates(city,m,shade,x,z,6)
    return [m.data(),shade.data()]
  }
  const initial=draw()
  assert.ok(initial.every(v=>v.indices.length))
  for(const [obj,key] of [[city,'stepAt'],[city,'objectAt'],[city,'buildingAt']]){
    obj[key]=()=>key==='stepAt'?0:{}
    assert.ok(draw().every(v=>v.indices.length===0))
    obj[key]=()=>null
  }
  assert.deepEqual(draw(),initial)
  // El césped de la cartografía se mete en una acera ancha.
  city.net.grid.cell=()=>[{a:[-3,0],b:[-3,12],dx:0,dz:1,road:{width:4},pavement:[16,0]}]
  assert.ok(draw().every(v=>v.indices.length===0))
})

test('El aparcamiento y la jardinera añadidos por un modelo recortan la parcela en orden',()=>{
  const city=garden()
  const original=structuredClone(city.map.areas)
  const land=city.land=new Terrain({...city.map,coast:[],roads:[]})
  const aparcamiento=[[2,2],[9,2],[7,6],[1,6]]
  land.paint(aparcamiento,SURFACE.parking)
  land.paint(pitch,SURFACE.park)
  for(const _ of parcelasVerdes(city,6)){}
  for(const [x,z,esperado] of [[5,2.4,'parking'],[6,4.2,'park'],[8.91,2.33,'park'],[4,5.3,'parking']]){
    const parcelas=city.parterres.cell(x,z)
    assert.equal(acabado(parcelas,x,z,SURFACE.town),SURFACE[esperado])
  }
  assert.deepEqual(city.map.areas,original)
})

test('Las casetas se ajustan solo dentro de un parque y respetan nombres, alturas y accesos',()=>{
  const city=garden()
  city.land.base=city.land.height
  const casa={cx:4,cz:6,points:[[1,3],[7,3],[7,9],[1,9]],type:'yes',height:22,seed:4}
  const lote={...casa,points:[[1,6],[7,6],[7,9],[1,9]],type:'service'}
  for(const [spec,h] of [[casa,3.638],[lote,3.064]]){
    const b={...spec}
    city.land.type=()=>SURFACE.park
    casetaDeParque(city,b)
    assert.equal(b.height,h)
    const render=detail=>{
      const m=new Mesh()
      assert.equal(b.modelo(m,b,city,detail),true)
      assert.ok(m.count>0 && m.count<4200)
      for(let j=0;j<m.n;j++){
        assert.ok(Number.isFinite(m.floats[j*7]+m.floats[j*7+1]+m.floats[j*7+2]))
        assert.ok(m.floats[j*7+1]<city.land.base(b.cx,b.cz)+h+.012)
      }
      return m.data()
    }
    const simple=render(false)
    assert.ok(render(true).indices.length>simple.indices.length)
    assert.deepEqual(render(false),simple)
    assert.equal(b.modelo(new Mesh(),{...b,facades:[{}]},city,true),false)
  }
  for(const datos of [{name:'Casa'},{type:'house'},{levels:2},{minHeight:4},{holes:[square]},{roof:'gabled'},
    {passages:[{}]},{points:[[1,1],[17,1],[17,12],[1,12]]}]){
    const b={...casa,...datos}
    casetaDeParque(city,b)
    assert.equal(b.height,22)
    assert.equal(b.modelo,undefined)
  }
  for(const type of [()=>SURFACE.plaza,x=>x<6?SURFACE.park:SURFACE.town]){
    city.land.type=type
    const b={...casa}
    casetaDeParque(city,b)
    assert.equal(b.height,22)
  }
})

test('Los ficus de la calle conservan la poda y la corteza al cambiar de distancia',()=>{
  const obj={x:34,z:104,height:7.18,copa:'ficus',poda:true,garland:true}
  const perfiles=[]
  for(const detalle of [false,true]){
    const m=new Mesh(),hojas=new Set(),mats=new Set()
    arbol(m,obj,random(76598),detalle)
    for(let i=0;i<m.n;i++){
      const mat=m.bytes[i*STRIDE+15]
      mats.add(mat)
      if(mat===M.tree)hojas.add(m.floats.subarray(i*7,i*7+3).join())
    }
    assert.ok(mats.has(M.smoothBark) && !mats.has(M.bark))
    assert.equal(mats.has(M.lamp),detalle)
    perfiles.push(hojas)
  }
  assert.equal(perfiles[0].size,8*5)
  assert.ok(perfiles[1].size>perfiles[0].size)
  for(const p of perfiles[0])assert.ok(perfiles[1].has(p))
})

test('El arbolado conserva el pie, las copas principales y el color al pasar a primer plano',()=>{
  const plot={x:34,z:104,height:8,seed:seedAt(34,104)}
  const crowns=new Set()
  for(const copa of ['estrecha','naranjo','extendida','redonda','jacaranda','hibisco','bola']){
    const obj=copa==='hibisco'?{...plot,copa,height:4.103,anchoCopa:1.04}:
      copa==='bola'?{...plot,copa,height:3.084,anchoCopa:.588}:{...plot,copa}
    assert.equal(porte(obj),copa)
    const samples=[]
    for(const detail of [false,true]){
      const m=new Mesh(),leaves=[]
      arbol(m,obj,random(obj.seed),detail)
      for(let j=0;j<m.n;j++){
        const offset=j*STRIDE
        if(m.bytes[offset+15]===M.tree)leaves.push(m.bytes.slice(offset,offset+STRIDE))
        assert.ok(m.floats[j*7+1]<=obj.height+.001)
      }
      assert.ok(m.floats[1]<0)
      assert.ok(m.count<900)
      samples.push(leaves)
    }
    const principales=copa==='hibisco'?12:8
    assert.equal(samples[0].length,principales)
    assert.ok(samples[1].length>samples[0].length)
    assert.deepEqual(samples[1].slice(0,principales),samples[0])
    crowns.add(samples[0][0].join())
  }
  assert.ok(crowns.size>=3)
})

test('Palmeras · las once hojas lejanas coinciden con la copa de primer plano',()=>{
  const city={land:{height:()=>0},net:{surface:()=>false}}
  for(const seed of [0,19,seedAt(48,108),seedAt(-333,712)]){
    const palma={type:'palm',height:11,yaw:1.75,seed,x:48,z:-12}
    function cortes(detalle){
      const m=new Mesh(),puntos=[]
      drawProp(m,new Mesh(),city,palma,detalle)
      // Los bordes se ensanchan de lejos. Entre ambos se conserva el eje
      // de la hoja, su inclinación y la posición en la textura.
      for(let i=0;i<m.n;i++)if(m.bytes[i*STRIDE+15]===M.frond){
        const k=i*7
        const eje=[0,1,2].map(j=>(m.floats[k+j]+m.floats[k+j+7])*.5)
        const tono=m.bytes.slice(i*STRIDE+12,i*STRIDE+20)
        const u=m.floats[k+5]
        puntos.push({eje,tono,u})
        i++
      }
      if(!detalle)assert.ok(m.n<=98 && m.count<=216)
      return puntos
    }
    const cerca=cortes(true),lejos=cortes(false)
    assert.equal(cerca.length,26*6)
    assert.equal(lejos.length,11*3)
    const elegidos=new Set()
    for(const {eje,tono,u} of lejos){
      const punto=cerca.find(p=>p.u===u && p.eje.every((v,i)=>Math.abs(eje[i]-v)<.00001) &&
        p.tono.every((v,i)=>v===tono[i]))
      assert.ok(punto,'Ha cambiado una hoja al acercarse')
      elegidos.add(punto)
    }
    assert.equal(elegidos.size,lejos.length)
  }
})

test('Palmitos · cada abanico comparte un arranque y conserva el color de lejos',()=>{
  const obj={height:3.71,copa:'palmito',x:10,z:1}
  function abanicos(detalle){
    const m=new Mesh()
    arbol(m,obj,random(435),detalle)
    const usos=new Uint16Array(m.n),hojas=new Set()
    for(const i of m.data().indices)usos[i]++
    for(let i=0;i<m.n;i++){
      const k=i*STRIDE
      if(m.bytes[k+15]===M.plaster && usos[i]===(detalle?11:6))
        hojas.add(m.bytes.subarray(k,k+STRIDE).join())
    }
    assert.equal(hojas.size,detalle?36:20)
    assert.ok(m.n<=(detalle?2014:534))
    return hojas
  }
  const cerca=abanicos(true)
  for(const punto of abanicos(false))assert.ok(cerca.has(punto))
})

test('Cipreses · el núcleo lleva hoja recortada y no añade vértices a ninguna distancia',()=>{
  const city={land:{height:()=>0},net:{surface:()=>false}}
  for(const [detalle,vertices,indices] of [[false,154,468],[true,266,744]]){
    const m=new Mesh()
    drawProp(m,new Mesh(),city,{type:'cypress',height:8,yaw:0,seed:seedAt(3,4),x:3,z:4},detalle)
    assert.equal(m.n,vertices)
    assert.equal(m.count,indices)
    let nucleo=0
    for(let i=0;i<m.n;i++){
      const mat=m.bytes[i*STRIDE+15],u=m.floats[i*7+5],v=m.floats[i*7+6]
      assert.ok(mat===M.tree || mat===M.bark,'Queda una pieza lisa en la copa')
      // Los paños usan la copa entera. El núcleo solo su interior opaco,
      // lejos del tronco y del borde transparente de la textura.
      if(mat!==M.tree || u===0 || u===1)continue
      nucleo++
      assert.ok(u>.199 && u<.781 && v>.169 && v<.551)
    }
    assert.ok(nucleo>=(detalle?6:4)*16)
  }
})

test('Jacarandas · los racimos son pequeños, de dos tonos y miran hacia lados distintos',()=>{
  const obj={x:34,z:104,height:8,copa:'jacaranda',seed:seedAt(34,104)}
  const lejos=new Mesh(),m=new Mesh()
  arbol(lejos,obj,random(obj.seed),false)
  arbol(m,obj,random(obj.seed),true)
  for(let i=0;i<lejos.n;i++)assert.notEqual(lejos.bytes[i*STRIDE+15],M.plaster)
  const flores=[],usos=new Uint8Array(m.n)
  for(const i of m.data().indices)usos[i]++
  for(let i=0;i<m.n;i++)if(m.bytes[i*STRIDE+15]===M.plaster)flores.push(i)
  // Antes eran 504 vértices en triángulos sueltos de hasta medio metro.
  assert.equal(flores.length,4*17*4)
  assert.ok(m.n<=360 && m.count<=810)
  const tonos=new Set(),normales=new Set()
  let arriba=0
  for(let k=0;k<flores.length;k+=4){
    const [a,b,c,punta]=flores.slice(k,k+4)
    assert.deepEqual([usos[a],usos[b],usos[c],usos[punta]],[2,2,2,3])
    const color=i=>m.bytes.slice(i*STRIDE+16,i*STRIDE+19).join()
    assert.equal(color(a),color(b))
    assert.notEqual(color(a),color(punta))
    tonos.add(color(a)).add(color(punta))
    const p=i=>m.floats.subarray(i*7,i*7+3)
    for(const i of [a,b,c]){
      assert.ok(Math.hypot(...p(i).map((v,j)=>v-p(punta)[j]))<.4)
      // La base es más oscura que la punta.
      assert.ok(m.bytes[i*STRIDE+17]<m.bytes[punta*STRIDE+17])
    }
    for(const i of [a,b,c,punta]){
      normales.add(m.bytes.slice(i*STRIDE+12,i*STRIDE+15).join())
      if(m.bytes[i*STRIDE+13]<<24>>24>120)arriba++
    }
  }
  assert.equal(tonos.size,8)
  assert.ok(normales.size>flores.length*.8)
  assert.ok(arriba<flores.length*.1)
})
