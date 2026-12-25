import assert from 'node:assert/strict'
import { district } from '../src/almeria.js'
import { drawBuilding } from '../src/buildings.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { offset } from '../src/math.js'
import { portalComercial } from '../src/edificios-comerciales-portales.js'
import { granHotel } from '../src/edificios-comerciales-gran.js'
import { shop } from '../src/tiendas.js'

function buscar(city,x,z){
  const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.03)
  assert.ok(b,[x,z].join(', '))
  return b
}

function niveles(city,b){
  const m=new Mesh()
  const materiales=new Set(),h=b.height,puntos=b.points.map(p=>p.slice())
  const nombre=b.comercio.nombre||b.cx
  let previo=0
  for(const detalle of [false,true]){
    m.clear()
    drawBuilding(m,b,city,detalle)
    assert.ok(m.count>previo && m.count/3<(detalle?6600:460),String(nombre))
    previo=m.count
    for(let i=0;i<m.n;i++){
      const k=i*7
      for(const j of [0,1,2,5,6])assert.ok(Number.isFinite(m.floats[k+j]),String(nombre))
      if(detalle)materiales.add(m.bytes[i*STRIDE+15])
    }
    assert.equal(b.height,h)
    assert.deepEqual(b.points,puntos)
  }
  return materiales
}

export function checkEdificiosComerciales(check,city,world,plan){
  const edificios=city.buildings.filter(b=>b.comercio)
  const real=city.survey
  check(plan+' · Los hoteles conservan las entradas, los pasos cubiertos y las fachadas propias',()=>{
    const sol=buscar(city,...(real?[1016.17,-431.31]:[1013.4,-416.03]))
    assert.ok(sol.modelo&&!sol.comercio)
    assert.ok(edificios.length>=(real?625:18))
    assert.ok(new Set(edificios.map(b=>district(b.cx,b.cz))).size>=(real?25:11))
    for(const b of edificios){
      assert.ok(!b.modelled && (!b.modelo||b.modelo===granHotel))
      assert.notEqual(district(b.cx,b.cz),'Centro')
      if(b.minHeight||b.passages||b.facades?.size)assert.equal(b.comercio.entrada,undefined)
    }
    const hoteles=real?[[763.78,409.08],[1656.2,-1710.29],[1517.94,-1090.45],[1532.09,-1322.38],
      [1538.42,-1322.94],[1496.49,1079.55],[778.89,266.24],[-246.24,191.72],[989.48,207.08]]:
      [[767.64,410.73],[1622.74,-1695.11],[1520.3,-1095.94],[1527.91,-1329.06],[988.25,191.31]]
    for(const p of hoteles){
      const b=buscar(city,...p)
      assert.equal(b.comercio.tipo,'hotel')
      assert.ok(niveles(city,b).has(M.window),b.comercio.nombre)
    }
    if(!real)return
    const gran=buscar(city,20.86,605.75)
    assert.equal(gran.modelo,granHotel)
    assert.ok(niveles(city,gran).has(M.rail))
    assert.ok(buscar(city,1656.2,-1710.29).passages.length>0)
    assert.equal(buscar(city,47.07,412.92).comercio,undefined)
    assert.equal(buscar(city,1852.32,467.64).comercio,undefined)
    const anonimo={...buscar(city,1517.94,-1090.45),name:''}
    anonimo.comercio={...anonimo.comercio,tono:undefined,nombre:''}
    assert.ok(niveles(city,anonimo).has(M.window))
  })
  check(plan+' · El aparcamiento y los carteles siguen la huella de cada establecimiento',()=>{
    const sedes=real?[[1759.92,-3061.93],[1365.14,-3740.89],[1447.04,441.34],[5443.24,-8.87],[273.32,516.44]]:
      [[1475.54,440.7],[212.33,-1030.15],[5430.14,-36.53],[1697.88,-3005.43],[271.51,504.7]]
    for(const p of sedes){
      const b=buscar(city,...p),mat=niveles(city,b)
      if(b.comercio.recinto==='olula')assert.ok(mat.has(M.photovoltaic))
      if(b.comercio.nombre)assert.ok(mat.has(M.decal))
    }
    if(!real)return
    assert.ok(edificios.filter(b=>b.comercio.plazas>0).length>=5)
    assert.ok(edificios.reduce((n,b)=>n+(b.comercio.plazas||0),0)>400)
    const aparcados=edificios.flatMap(b=>b.comercio.vehiculos||[])
    assert.ok(aparcados.length>=16)
    for(const coche of aparcados){
      assert.equal(city.objectAt(coche.x,coche.z,.281),coche)
      for(const u of [-.94,0,.94])for(const v of [-2.15,0,2.15]){
        const q=offset([coche.x,coche.z],u,v,coche.yaw)
        assert.ok(!city.net.surface(...q,.611))
      }
    }
    const cemar=buscar(city,1759.92,-3061.93)
    assert.ok(cemar.height>7 && cemar.height<10 && cemar.comercio.plazas>120)
    assert.deepEqual(cemar.facades.get(4).map(t=>t.title),['TEDi','base','Decathlon'])
    const m=new Mesh()
    let tiendas=0
    for(const b of city.buildings)for(const fila of b.facades?.values()||[])for(const t of fila){
      if(t.modelo!==portalComercial)continue
      assert.notEqual(t.street,'Paseo de Almería')
      tiendas++
      const ancho=t.r-t.l
      m.clear()
      shop(m,t,ancho,3.124,true)
      assert.ok(m.n>20,t.title)
      for(let i=0;i<m.n;i++){
        const [x,y,z]=m.floats.subarray(i*7,i*7+3)
        assert.ok(Number.isFinite(x+y+z),t.title)
        if(y<1.975)assert.ok(z<.557,t.title)
      }
    }
    assert.ok(tiendas>=82)
  })
}
