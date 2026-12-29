import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { carCollision } from '../src/driving.js'
import { along, distance, heading, offset } from '../src/math.js'
import { at, Simulation } from '../src/simulation.js'
import { advance } from './a-pie.mjs'

const entrada=s=>beginActivity(s,activityEntry(s,'BajadaGranada'))

function repetir(s,d){
  assert.ok(d.activa && !d.agenda.completa)
  assert.equal(d.accion,'Reintentar bajada')
  assert.ok(!s.destinoDiario)
  assert.ok(d.resolver('descenso'))
  advance(s,.31)
  assert.ok(!d.accion && d.activa && d.indice===1)
  assert.ok(d.espera.startsWith('Sin roces') && s.route?.total>4200)
}

export function bajarGranada(s,d){
  const {ruta,coches,meta}=s.city.bajadaGranada
  assert.ok(d.indice===1 && d.espera.includes('km'))
  assert.ok(s.route && distance(s.route.points.at(-1),meta.p)<1)
  assert.ok(Math.abs(s.route.total-ruta.total)<8)
  // Ni el GPS ni un viaje rápido puntúan por llegar desde otro sitio.
  s.travel(...meta.p,true)
  advance(s,.177)
  repetir(s,d)
  // Tocar un coche de la segunda fila a muy baja velocidad. No depende
  // de que los altavoces emitan el efecto sonoro de los golpes fuertes.
  const v=coches[Math.floor(coches.length/2)]
  const [x,z]=offset(at(v),0,5.975,v.yaw)
  const {car}=s
  Object.assign(car,{x,z,yaw:v.yaw,travel:v.yaw})
  s.fitCar()
  const b=d.marca.bajada
  b.x=x
  b.z=z
  for(let i=0;i<ruta.points.length;i++){
    if(distance(ruta.points[i],at(v))<ruta.lengths[i+1]-ruta.lengths[i]+7){
      b.ruta.cursor=i
      b.ruta.progress=ruta.lengths[i]+distance(ruta.points[i],at(car))
      break
    }
  }
  advance(s,2.4,{forward:.072})
  assert.match(d.marca.bajada.fallo,/roce/)
  repetir(s,d)
  s.recover()
  advance(s,.211)
  repetir(s,d)
  const original=ruta.progress
  // Reproducir la polilínea entera. Se conserva un cursor independiente
  // del que mueve el mapa. Avanzar con el kilometraje de cada muestra.
  const {points,lengths}=ruta
  for(let i=1;i<points.length && d.activa;i++){
    const a=points[i-1],p=points[i],n=Math.ceil((lengths[i]-lengths[i-1])/3)
    const yaw=heading(a,p)
    for(let k=1;k<=n;k++){
      const q=along(a,p,k/n)
      s.distanceDriven+=distance(at(car),q)
      s.time+=.133
      Object.assign(car,{x:q[0],z:q[1],yaw})
      d.actualizar()
      assert.ok(!d.marca.bajada.fallo,d.marca.bajada.fallo)
    }
  }
  assert.equal(ruta.progress,original)
  assert.ok(d.agenda.completa)
}

export function checkBajadaGranada(check,city,plan){
  const nombre=plan+' · Carretera de Granada · '
  check(nombre+'Se puede empezar en la calzada mirando hacia el centro',()=>{
    const s=new Simulation(city)
    assert.ok(entrada(s) && s.drive)
    const {ruta}=city.bajadaGranada
    assert.ok(Math.abs(ruta.total-(city.survey?5442:4561))<2)
    assert.ok(!carCollision(city,...at(s.car),s.car.yaw))
    assert.ok(Math.cos(s.car.yaw-heading(...ruta.points.slice(0,2)))>.98)
    advance(s,1.77,{forward:.67})
    assert.ok(s.distanceDriven>5 && !s.roces)
  })
  check(nombre+'Los coches de la doble fila no dependen de la misión ni del tráfico',()=>{
    const {coches}=city.bajadaGranada
    assert.ok(coches.length>=9)
    for(const [i,v] of coches.entries()){
      assert.equal(v.type,'parked')
      assert.ok(v.hazards && !v.departed)
      assert.ok(city.objectAt(v.x,v.z,.162)===v)
      const u=v.primeraFila
      assert.ok(u.type==='parked' && !u.hazards && !u.rank && !u.departed)
      assert.ok(distance(at(v),at(u))>1.92 && distance(at(v),at(u))<2.71)
      assert.ok(!i || distance(at(v),at(coches[i-1]))>62)
      assert.ok(carCollision(city,...at(v),v.yaw))
      assert.ok(!city.transit?.some(s=>distance(s.p,at(v))<18))
    }
  })
}
