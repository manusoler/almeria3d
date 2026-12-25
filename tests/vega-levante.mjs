import assert from 'node:assert/strict'
import { along, distance, offset } from '../src/math.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { walkLevel } from '../src/suelo.js'

function ejes(x,z,a){
  return (u,v)=>offset([x,z],u,v,a)
}

function edificio(city,x,z){
  const b=city.blocks.cell(x,z).find(o=>Math.hypot(o.cx-x,o.cz-z)<.1)
  assert.equal(typeof b?.modelo,'function',[x,z].join(', '))
  return b
}

function paso(city,a,b){
  const n=Math.ceil(distance(a,b)/.132)
  let anterior=walkLevel(city,...a)
  for(let i=0;i<=n;i++){
    const q=along(a,b,i/n),y=walkLevel(city,...q)
    assert.ok(!city.collision(...q,.34),q.join(', '))
    assert.ok(Math.abs(y-anterior)<.22,q.join(', '))
    anterior=y
  }
}

export function checkVegaLevante(check,city,world,plan){
  const real=city.survey
  if(!real && city.map.source!=='local')return
  const prueba=(nombre,fn)=>check(plan+' · Vega del Levante · '+nombre,fn)
  prueba('el paseo desde cada calle llega al rincón peatonal sin obstáculos',()=>{
    const keys=['Guillen','Mami']
    if(real)keys.push('Gaspar','Indalarco','Cortijillos','ColegioFerr','BoticarioCentro')
    for(const key of keys){
      const v=city.vistasBarrio.get('La Cañada').get(key)
      assert.ok(v?.streetWalk,key)
      const camino=v.streetWalk.points
      assert.deepEqual(camino.at(-1),v.access)
      assert.ok(!city.net.surface(...v.access,.313,true),key)
      for(let i=1;i<camino.length;i++)paso(city,camino[i-1],camino[i])
    }
  })

  prueba('las dos puertas de la placita de Guillén quedan abiertas entre los burladeros',()=>{
    const p=ejes(real?5549.92:5590.94,-638.02,-2.403)
    edificio(city,real?5548.94:5589.96,-664.18)
    paso(city,p(0,-17.811),p(0,18.436))
    for(const s of [-1,1]){
      for(const q of [p(1.787,s*16.172),p(s*16.241,0),p(s*14.926,0)])assert.ok(city.collision(...q,.225))
      const [x,z]=p(0,16.161*s),y=walkLevel(city,x,z)
      assert.ok(city.belowCeiling(x,z,y+6,y)<y+3.1)
    }
  })
  prueba('la marquesina del Mamí se puede cruzar y la planta alta mantiene su cota',()=>{
    const partes=city.blocks.cell(4135,real?-1795:-1859).filter(o=>o.name==='Hospital Vithas Virgen del Mar')
    const baja=partes.find(o=>o.plinth),alta=partes.find(o=>o.minHeight)
    assert.ok(baja?.modelo && alta?.modelo)
    assert.deepEqual(alta.datum,[baja.cx,baja.cz])
    assert.equal(baja.height,alta.minHeight)
    if(real){
      assert.equal(baja.points.length,22)
      assert.deepEqual(baja.points,baja.outer)
      assert.equal(edificio(city,4170.28,-1809).passages.length,3)
    }
    const {x,z,yaw}=frente(contorno(baja),5),p=ejes(x,z,yaw)
    paso(city,p(0,.852),p(0,7.814))
    for(const u of [-3.202,3.202])assert.ok(city.collision(...p(u,1.933),.236))
    const q=p(0,4),y=walkLevel(city,...q)
    assert.ok(city.belowCeiling(...q,y+8,y)<y+3.537)
  })

  if(!real)return

  prueba('la antigua huella de Indalarco deja libre la explanada, la cubierta y el pasillo de las dianas',()=>{
    const p=ejes(7095.26,-730.14,-.4277)
    assert.ok(city.solarIndalarco?.length)
    assert.ok(!city.buildingAt(...p(6,23)))
    paso(city,p(9.593,-30.817),p(9.593,-20.264))
    paso(city,p(8.422,-17.724),p(8.422,67.178))
    for(const [i,d] of [18,30,50,70,70,50,30,18].entries()){
      assert.ok(city.collision(...p(-2.759+3.179*i,d-17.72),.21))
    }
    assert.equal(city.buildings.filter(b=>b.type==='clubhouse' && b.modelo && b.cx>7041 && b.cx<7105).length,5)
  })

  prueba('los cinco grupos de asientos de Venta Gaspar dejan libre el eje de la plaza',()=>{
    const p=ejes(6937.12,-3046.17,.304)
    edificio(city,6954,-3029.8)
    const plaza=[...city.obstacles.rect(6918,-3063,6959,-3027)]
    assert.equal(plaza.filter(o=>o.type==='bench' && o.finish?.family==='forja').length,17)
    assert.equal(plaza.filter(o=>o.copa==='ficus').length,8)
    paso(city,p(3.616,-14.116),p(3.616,12.844))
  })

  prueba('las tres pistas del Ferrer Guardia se pueden recorrer bajo la pasarela y alrededor de las canastas',()=>{
    const p=ejes(6436.6,-1719.83,-.219)
    for(const q of [[6436.6,-1719.83],[6383.22,-1724.72],[6396.64,-1729.85]])edificio(city,...q)
    const pistas=city.courts.filter(c=>c.kind==='school' && Math.hypot(6436.6-c.x,-1719.83-c.z)<77)
    assert.equal(pistas.length,3)
    for(const c of pistas){
      const q=ejes(c.x,c.z,c.yaw)
      for(const s of [-1,1])for(const t of [-1,1]){
        const punto=q(s*(c.w-.412),t*(c.d-.2))
        assert.ok(!city.collision(...punto,.34))
        assert.equal(city.stepAt(...punto),c.y)
      }
    }
    const q=p(-28.763,-8.21),y=walkLevel(city,...q)
    assert.ok(city.belowCeiling(...q,y+7,y)<y+4.14)
    paso(city,p(-28.763,-14),p(-28.763,4))
  })

  prueba('las casas escalonadas de Los Cortijillos conservan las entradas y la plaza con naranjos',()=>{
    for(const q of [[6654.43,-1363.09],[6674.78,-1378.15],[6699.97,-1396.56],[6723.76,-1411.87]])edificio(city,...q)
    const p=ejes(6722,-1382,-.64)
    paso(city,p(-5.677,5.934),p(6.571,5.934))
    const arboles=[...city.obstacles.rect(6705,-1392,6740,-1363)].filter(o=>o.copa==='naranjo')
    assert.equal(arboles.length,5)
  })

  prueba('la escuela de Los Llanos tiene tres escalones transitables y acceso desde el consultorio',()=>{
    edificio(city,6665.25,-2297.43)
    edificio(city,6639.03,-2268.94)
    const b=edificio(city,6675.31,-2261.92)
    const {x,z,yaw}=frente(contorno(b),0),p=ejes(x,z,yaw)
    paso(city,p(0,.61),p(0,3.447))
    const altura=d=>walkLevel(city,...p(0,d))
    for(const d of [1.694,2.025,2.356]){
      const salto=altura(d)-altura(d+.331)
      assert.ok(Math.abs(salto-.154)<.001,d+' m → '+salto)
    }
    const q=ejes(6665.25,-2297.43,-.179)
    paso(city,q(13.587,-2.713),q(13.587,32.717))
  })
}
