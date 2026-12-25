import assert from 'node:assert/strict'
import { dibujarHuertas } from '../src/huertas.js'
import { parrales } from '../src/huertas-parrales.js'
import { along, distance, inside, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { walkLevel } from '../src/suelo.js'
import { SURFACE } from '../src/terrain.js'

function paso(city,a,b){
  const n=Math.ceil(distance(a,b)/.147)
  let anterior=walkLevel(city,...a)
  for(let i=0;i<=n;i++){
    const p=along(a,b,i/n),y=walkLevel(city,...p)
    assert.ok(!city.collision(...p,.34),p.join(', '))
    assert.ok(Math.abs(y-anterior)<.22,p.join(', '))
    anterior=y
  }
}

export function checkHuertas(check,city,world,plan){
  const real=city?.survey
  if(!real && city?.map.source!=='local')return
  const prueba=(nombre,fn)=>check(plan+' · Huertas de la vega · '+nombre,fn)
  const huertas=[...world.tiles.values()].flatMap(t=>t.huertas||[])
  const bancales=huertas.filter(p=>p.tipo!=='naranjo' && p.tipo!=='balsa')
  const frutales=huertas.filter(p=>p.tipo==='naranjo')
  const balsas=huertas.filter(p=>p.tipo==='balsa')

  prueba('los senderos llegan desde la calle hasta el puesto sin saltos ni obstáculos',()=>{
    const visitas=[['La Cañada','Tomateras'],['La Cañada','CruzMartos']]
    if(real)visitas.push(['Los Molinos','HuertaBlanco'])
    for(const [barrio,key] of visitas){
      const v=city.vistasBarrio.get(barrio).get(key)
      assert.ok(v?.streetWalk,key)
      assert.ok(!city.net.surface(...v.access,.313,true),key)
      const camino=v.streetWalk.points
      assert.deepEqual(camino.at(-1),v.access)
      for(let i=1;i<camino.length;i++)paso(city,camino[i-1],camino[i])
    }
    const {x,z,d,w,a}=bancales.find(p=>p.tipo==='tomate' && p.z>500)
    const p=(u,v)=>offset([x,z],u,d*.5+v,a)
    paso(city,p(-w*.5,2.63),p(w*.5,2.78))
    const u=real?2.611:1.518
    paso(city,p(u,2.68),p(u,6.135))
    const q=p(u,6.135),y=walkLevel(city,...q)
    assert.ok(city.belowCeiling(...q,y+5,y)<y+3.06)
    assert.ok(city.collision(...p(u,7.19),.17))
  })

  prueba('el patio del cortijo tiene sombra y deja pasar entre la casa y el muro de la balsa',()=>{
    const p=(u,v)=>offset([4144.54,723.46],u,v,-.167)
    const casa=city.buildingAt(...p(1,1))
    assert.equal(casa?.name,'Cortijo de la Cruz de Martos')
    assert.equal(casa.points.length,8)
    assert.equal(typeof casa.modelo,'function')
    const vaso=balsas.find(b=>distance([b.x,b.z],[4130.17,726.67])<.2)
    assert.ok(vaso && city.buildingAt(vaso.x,vaso.z))
    for(const u of [-8.341,-7.77,-7.204])paso(city,p(u,-5.923),p(u,7.961))
    paso(city,p(1.539,9.313),p(1.539,4.919))
    const q=p(1.517,5.818),y=walkLevel(city,...q)
    assert.ok(city.belowCeiling(...q,y+5,y)<y+3.156)
    for(const s of [-1,1])assert.ok(city.collision(...p(1.526+s*4.022,6.817),.187))
  })

  prueba('las compuertas protegen el final del canal y los bancales no ocupan ningún vial',()=>{
    assert.ok(bancales.length>=(real?39:10))
    for(const tipo of ['tomate','hortalizas','melon','tierra'])assert.ok(bancales.some(p=>p.tipo===tipo))
    for(const {tipo,x,z,w,d,a} of bancales){
      const p=(u,v)=>offset([x,z],u,v,a)
      for(const u of [-.5,0,.5])for(const v of [-.5,0,.5]){
        assert.ok(!city.net.surface(...p(w*u,d*v),1.2),[tipo,x,z].join(', '))
      }
      if(tipo==='acequia' || tipo==='hortalizas' || tipo==='tomate'){
        assert.ok(city.buildingAt(...p(w*.5-1.446,d*.5-.514),.16))
        assert.ok(!city.collision(...p(0,d*.5-.514),.32))
      }
    }
  })

  prueba('cada naranjo conserva tronco y sombra en su tesela y el riego sigue la hilera',()=>{
    assert.ok(frutales.length>=(real?560:75))
    let gomas=0
    for(const {arbol,anterior} of frutales){
      const {x,z}=arbol
      assert.equal(arbol.copa,'naranjo')
      assert.ok(world.tile(x,z).props.includes(arbol))
      assert.ok(!city.net.surface(x,z,2.8))
      assert.ok(Math.abs(arbol.y-city.land.triangleHeight(x,z)+.122)<.01)
      if(!anterior)continue
      const a=[anterior.x,anterior.z],b=[x,z]
      assert.ok(distance(a,b)<11)
      assert.ok(!city.net.surface(...along(a,b,.5),1))
      gomas++
    }
    assert.ok(gomas>frutales.length*.43)
  })

  prueba('la malla detallada se reconstruye sin duplicar hojas, frutos ni objetos',()=>{
    const muestra=[bancales.find(p=>p.tipo==='tomate'),bancales.find(p=>p.tipo==='melon'),
      frutales.find(p=>p.anterior),...balsas.slice(0,1)]
    const m=new Mesh(),antes=city.streetProps.length
    const dibujar=lod=>{
      m.clear()
      dibujarHuertas(city,muestra,lod,m)
      return m.count
    }
    assert.equal(dibujar(0),0)
    const medio=dibujar(1)
    assert.ok(medio>0)
    const detalle=dibujar(2)
    assert.ok(detalle>medio*3)
    for(let i=0;i<m.n;i++)for(const j of [0,1,2,5,6]){
      if(!Number.isFinite(m.floats[i*7+j]))assert.fail('Vértice '+i)
    }
    const {vertices,indices}=m.data()
    assert.ok(indices.every(i=>i<m.n))
    const original=vertices.slice()
    assert.equal(dibujar(2),detalle)
    assert.deepEqual(m.data().vertices,original)
    assert.equal(city.streetProps.length,antes)
  })

  prueba('el agua queda a nivel dentro de cada balsa y el terreno no la repite fuera del muro',()=>{
    assert.ok(balsas.length>=(real?26:1))
    const m=new Mesh()
    for(const b of balsas){
      assert.ok(city.buildingAt(b.x,b.z))
      assert.notEqual(city.land.type(b.x,b.z),SURFACE.water)
      assert.ok(!city.net.surface(b.x,b.z,1.2))
      m.clear()
      dibujarHuertas(city,[b],2,m)
      let n=0
      for(let i=0;i<m.n;i++)if(m.bytes[i*STRIDE+15]===M.lake){
        const [x,y,z]=m.floats.subarray(i*7,i*7+3)
        assert.ok(inside(x,z,b.puntos))
        assert.ok(Math.abs(y-(b.cota-.228))<.001)
        n++
      }
      assert.ok(n>=4)
    }
  })

  prueba('todas las fincas del plano reciben cultivo, riego o invernadero con espacio para pasar',()=>{
    const fincas=city.map.areas.filter(s=>s.kind==='fields')
    const centros=huertas.map(p=>p.arbol||p).map(({x,z})=>[x,z])
    if(real)for(const [x,z,w,d,a] of parrales){
      const b=city.buildingAt(x,z)
      assert.equal(b?.type,'greenhouse',[x,z].join(', '))
      assert.ok(!b.passages)
      const finca=fincas.find(s=>inside(x,z,s.points))
      assert.ok(finca)
      centros.push([x,z])
      for(const u of [-1,0,1])for(const v of [-1,0,1]){
        if(!u && !v)continue
        const q=offset([x,z],u*(w*.5+2.55),v*(d*.5+2.55),a)
        assert.ok(inside(...q,finca.points))
        assert.ok(!city.collision(...q,.33),q.join(', '))
      }
    }
    for(const finca of fincas)assert.ok(centros.some(p=>inside(...p,finca.points)),finca.points[0].join(', '))
  })
}
