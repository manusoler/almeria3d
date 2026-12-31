import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { busContact } from '../src/bus-control.js'
import { busPath } from '../src/bus-trip.js'
import { carCollision } from '../src/driving.js'
import { along, distance } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { Simulation } from '../src/simulation.js'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Casco histórico',ruta='PaseoCruces',fin='PasoSantaMaria'
const vistas=['SobreClarin','FarolCruces','EntreCalles','ProaSantaMaria','RejaCruces',
  'CasaArena','BajoLaMuralla','EsquinaDelFarol','HaciaSereno',fin]

export function checkCruces(check,city,plan){
  const titulo=plan+' · Desde Clarín a la casa entre dos calles · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva la iglesia de San Juan',()=>{
      assert.ok(city.vistasBarrio.get(barrio).get('Almedina'))
      assert.ok(!activityEntry(new Simulation(city),ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:76,cruces:['Calle de Santa María'],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'La ruta enlaza con Chantre y se conservan los accesos a los pares',()=>{
    assert.ok(distance(grupo.get(vistas[0]).access,grupo.get('CimaClarin').access)<.001)
    const puertas=[['FarolCruces',22,[-652.67,16.73]],['RejaCruces',24,[-656.79,14.15]],
      ['CasaArena',26,[-660.72,11.86]],['BajoLaMuralla',30,[-670.1,7.27]]]
    for(const [key,n,umbral] of puertas){
      const portal=city.frontage.find(t=>t.number===String(n)&&t.street==='Calle Cruces Bajas'&&t.arrival)
      assert.equal(portal?.arrival.access,grupo.get(key).access,key)
      assert.ok(distance(portal.wall,umbral)<.025,n)
      // El 22 se mira desde enfrente, antes de cruzar Santa María.
      assert.ok(distance(portal.wall,grupo.get(key).access)<(n===22?6.91:6.31),n)
    }
  })
  check(titulo+'El paso entre las casas sigue abierto al coche y respeta los sentidos',()=>{
    let calles=0,giros=0
    for(const e of city.net.edges){
      if(e.road.name!=='Calle Cruces Bajas' || !e.road.crucesBajas)continue
      assert.equal(e.road.lanes,1)
      if(e.road.oneway)giros++
      else calles++
      for(let d=0;d<e.len;d+=.244)
        assert.ok(!carCollision(city,...along(e.a,e.b,d/e.len),e.yaw),e.a+' hacia '+e.b)
    }
    assert.ok(giros>4 && calles===1)
  })
  check(titulo+'La L1 pasa entre las dos hileras de casas desde Alcazaba hasta Reducto',()=>{
    const parada=city.transit.find(s=>s.ref===409)
    const salida=parada.departures.find(d=>d.line===1)
    assert.equal(salida.next.ref,410)
    const calles=new Set()
    for(let q=salida.link;q;q=q.next){
      calles.add(q.e.road.name)
      if(q.calls.includes(salida.next))break
    }
    assert.deepEqual([...calles],['Calle Joaquín Santiesteban','Calle Cruces Bajas','Calle Reducto'])
    const path=busPath(city,salida),bus={bus:true,line:1,articulated:false}
    const n=Math.ceil(path.total/.15)
    for(let i=0;i<=n;i++){
      Object.assign(bus,path.frame(i*path.total/n))
      assert.ok(!busContact(city,null,bus),[bus.x,bus.z].join(', '))
    }
  })
  check(titulo+'La puerta entre las calles, las rejas y los faroles conservan ambos niveles de detalle',()=>{
    for(const [x,z] of [[-665.045,15.95],[-649.415,14.48],[-653.36,9.835],[-672.5,14.715],
      [-678.365,13.605],[-667.76,4.515],[-688.5,9.6],[-694.4,8.5]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1)
      assert.ok(b?.modelo && city.collision(x,z,.174),x)
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        assert.ok(m.count/3>80 && m.count/3<14000,x)
        for(let i=0;i<m.n;i++){
          const k=i*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
        }
      }
    }
  })
}
