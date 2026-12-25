import assert from 'node:assert/strict'
import { accessWalk } from '../src/acceso-pie.js'
import { district } from '../src/almeria.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { footAccess } from '../src/enlaces-pie.js'
import { along, distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { districtCorners, districtEntry } from '../src/rincones.js'
import { availableBench, rise, sitDown } from '../src/sentarse.js'
import { at, Simulation } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { advance, follow } from './a-pie.mjs'

// Al visitar un rincón a pie el vehículo se sitúa junto a la entrada.
// Reservar la salida, incluso cuando el aparcamiento cae en el centro de
// la calle que usa el GPS para enlazar con el último tramo del paseo.
export function accesoNorte(sim,vista){
  const {city}=sim,{key}=vista
  assert.ok(sim.visit(vista,true),key)
  const {x,z,yaw}=sim.car
  assert.ok(!carCollision(city,x,z,yaw),key)
  assert.equal(district(x,z),vista.name,key)
  assert.ok(sim.visit(vista,false),key)
  if(vista.rincon){
    const {eye,hideActor}=sim.viewpoint(1/30,16/9,864)
    assert.ok(!hideActor && distance([eye[0],eye[2]],vista.access)>=3,key)
  }
  const ruta=footAccess(city,vista)||accessWalk(city,vista)
  assert.ok(ruta && distance(ruta.points.at(-1),vista.access)<.012,key)
  for(let j=1;j<ruta.points.length;j++){
    const a=ruta.points[j-1],b=ruta.points[j],n=Math.ceil(distance(a,b)/.094)
    for(let i=0;i<=n;i++)assert.ok(!city.collision(...along(a,b,i/n),.331),key)
  }
  follow(sim,ruta.points.slice(0,-1).reverse())
  follow(sim,ruta.points.slice(1))
}

export function checkNorteEquipamientos(check,city,world,plan){
  check(plan+' · El aparcamiento de cada visita deja salir a pie hasta la calle y volver',()=>{
    const sim=new Simulation(city)
    const zonas=['Chocillas','SanGabriel','PlazaNinos','Amatisteros','Chimenea','Beltraneja']
    if(city.survey)zonas.push('Palomas','SierraValenzuela','PaseoIngenio',
      'TresArcos','VillaCecilia','Almanzora','Atalaya','Bernardino','SanJose','LosAlmendros')
    const vistas=districtCorners(city)
    for(const key of zonas){
      const vista=vistas.find(v=>v.key===key)
      assert.ok(vista,key)
      accesoNorte(sim,vista)
    }
  })
  check(plan+' · El GPS llega a ambos patios, la Rambla, Bomberos y las plazas del norte',()=>{
    const sim=new Simulation(city),vistas=districtCorners(city)
    const barrios={'Barrio Alto':['RamblaEscena','IndaloColegio'],'San Luis':['Bomberos','TitoPedro'],
      'Piedras Redondas':['BuenAmigo','PistaAlmendros','SantaFe']}
    for(const [barrio,claves] of Object.entries(barrios))for(const key of claves){
      const vista=vistas.find(v=>v.key===key && v.name===barrio)
      assert.ok(vista,key)
      assert.equal(district(...vista.access),barrio,key)
      assert.ok(!city.net.surface(...vista.access,.313,true),key)
      accesoNorte(sim,vista)
    }
  })
  check(plan+' · Se sube y baja por los peldaños intermedios del anfiteatro de la Rambla',()=>{
    const sim=new Simulation(city),real=city.survey
    assert.ok(sim.visit(districtEntry('Barrio Alto','RamblaEscena'),false))
    const inicio=at(sim.player),a=real?.506:.39,t=real?-.081:-.1415
    const centro=real?[539.09,-393.71]:offset([560.46,-394.15],-1.11,2.073,a)
    const punto=d=>offset(centro,0,-d,a+t)
    const [pie,fondo,alto,n]=real?[20.13,.763,.305,7]:[4.553,.719,.288,5]
    const base=walkLevel(city,...punto(pie-.026))
    for(let i=0;i<2*n;i++){
      const p=punto(pie+(i+.5)*fondo/2)
      assert.ok(Math.abs(walkLevel(city,...p)-base-(i+1)*alto/2)<.01)
    }
    const pasos=[punto(pie-.863),punto(pie+fondo*n-.631)]
    follow(sim,pasos)
    assert.ok(walkLevel(city,...at(sim.player))>base+alto*(n-1.2))
    follow(sim,[pasos[0],inicio])
    assert.ok(city.collision(...punto(pie+fondo*n),.326))
    if(real)assert.ok(city.collision(...punto(8.27),.323))
  })
  check(plan+' · Las porterías de Tito Pedro y de Los Almendros coinciden con el plano deportivo',()=>{
    const sim=new Simulation(city)
    const [x,z]=city.survey?[1432.45,-1221.22]:[1444.3,-1229.96]
    const campo=city.pitches.find(f=>f.x===x && f.z===z)
    assert.ok(campo && city.courts.includes(campo))
    const p=(u,v)=>offset([x,z],u,v,campo.yaw)
    assert.ok(Math.abs(walkLevel(city,x,z)-campo.y)<.008)
    for(const s of [-1,1]){
      for(const t of [-1,1])assert.ok(city.objectAt(...p(s*3.66,t*campo.d),.119))
      const gol=p(0,s*campo.d)
      assert.ok(!city.collision(...gol,.351))
      assert.ok(city.collision(...p(0,s*(campo.d+2)),.351))
      const q=p(-campo.w-3.177,s*8.637+1.294)
      const asiento=city.streetProps.find(o=>o.type==='bench' && distance(at(o),q)<.021)
      assert.ok(asiento)
      const pie=offset(q,0,-.851,asiento.yaw)
      sim.travel(...pie,false)
      const oferta=availableBench(sim)
      assert.equal(oferta?.seat,asiento)
      assert.ok(sitDown(sim,oferta))
      advance(sim,1.56)
      rise(sim.walker)
      advance(sim,1.36)
      assert.ok(!sim.walker.bench && distance(at(sim.player),pie)<.022)
    }
    const cancha=city.courts.find(c=>c.x===(city.survey?1240.47:1272.5) && c.kind==='school')
    assert.ok(cancha)
    for(const s of [-1,1])for(const t of [-1,1]){
      const poste=offset(at(cancha),s*cancha.w,t*1.501,cancha.yaw)
      assert.ok(city.objectAt(...poste,.117))
    }
  })
  check(plan+' · El doble columpio de Buen Amigo preserva el acceso anterior de San Ignacio',()=>{
    const asientos=city.swings.filter(o=>district(o.x,o.z)==='Piedras Redondas')
    const nuevos=asientos.filter(o=>o.z< -2400)
    assert.equal(nuevos.length,2)
    assert.ok(nuevos.every(o=>o.swingHeight>.39 && o.swingHeight<.68))
    const anterior=asientos.filter(o=>o.z> -2200)
    assert.equal(anterior.length,city.survey?2:0)
    assert.ok((city.survey?anterior:nuevos).includes(city.swingStops.get('Piedras Redondas').seat))
  })
  check(plan+' · Indalo y Bomberos conservan su huella en los dos niveles de detalle',()=>{
    const centros=city.survey?[[755.06,-1060.62],[1056.18,-1037.65],[1381.9,-1193.5],[1253.19,-2413.19]]:
      [[755.78,-1061.21],[1058.46,-1022.14],[1236.74,-2400.57]]
    for(const [x,z] of centros){
      const b=city.blocks.cell(x,z).find(o=>Math.hypot(o.cx-x,o.cz-z)<.029 && o.modelo)
      assert.ok(b,[x,z].join())
      const pts=structuredClone(b.points)
      let anterior=0
      for(const detalle of [false,true]){
        const m=new Mesh(512)
        drawBuilding(m,b,city,detalle)
        assert.ok(m.n>anterior && m.count%3===0)
        for(let i=0;i<m.n;i++)assert.ok(Number.isFinite(m.floats[i*7]+m.floats[i*7+1]+m.floats[i*7+2]))
        anterior=m.n
      }
      assert.deepEqual(b.points,pts)
    }
  })
}
