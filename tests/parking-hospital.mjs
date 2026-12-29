import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { anchoPlaza, encaje, fondoPlaza, pistaHospital } from '../src/aparcar-hospital.js'
import { catalogue, roadBody } from '../src/body-spec.js'
import { carCollision } from '../src/driving.js'
import { distance, offset } from '../src/math.js'
import { restorable, snapshot } from '../src/partida.js'
import { at, Simulation } from '../src/simulation.js'
import { advance } from './a-pie.mjs'

const entrada=s=>beginActivity(s,activityEntry(s,'ParkingHospital'))

function situar(s,q,d=0,reves=false){
  const [x,z]=offset(q.p,0,d,q.yaw)
  const yaw=q.yaw+(reves?Math.PI:0)
  Object.assign(s.car,{x,z,yaw,travel:yaw,speed:0})
  s.fitCar()
}

// Maniobra final desde la calle de servicio, solo con los mandos.
function entrar(s,q,hz,reves){
  situar(s,q,6.6,reves)
  const dt=1/hz
  for(let i=0;i<5*hz;i++){
    const d=distance(at(s.car),q.p)
    const v=Math.abs(s.car.speed)
    if(d<=v*v/19+.165 || d<.248){
      for(let j=0;j<hz*.746;j++)s.update(dt,{brake:true})
      break
    }
    s.update(dt,{forward:v>3.32?0:reves?-.884:.48})
  }
  assert.equal(encaje(s.car,q),'',q.fila+q.numero+' · '+distance(at(s.car),q.p))
}

export function aparcarEnConsultas(s,d){
  const {libres}=s.city.parkingHospital,q=libres[0]
  assert.ok(s.drive && d.indice===0)
  for(let i=0;i<224 && !d.indice;i++)s.update(1/30,{forward:.46})
  assert.equal(d.indice,1)
  assert.ok(!s.goal)
  d.aplazar()
  assert.ok(d.iniciar(true))
  assert.equal(s.city.parkingHospital.libres,libres)
  situar(s,q,1.016)
  advance(s,1.329)
  assert.match(d.espera,/fondo/)
  assert.equal(d.indice,1)
  entrar(s,q,30,false)
  assert.ok(!d.agenda.completa)
  advance(s,1.04,{brake:true})
  assert.ok(d.agenda.completa)
}

export function checkParkingHospital(check,city,plan){
  const nombre=plan+' · Torrecárdenas · ',aparcamiento=city.parkingHospital
  check(nombre+'Solo quedan una o dos plazas y los demás coches son obstáculos fijos',()=>{
    const {filas,libres,dentro}=aparcamiento
    assert.ok([1,2].includes(libres.length))
    assert.equal(filas.flat().length,city.survey?128:89)
    for(const f of filas)for(const plaza of f){
      const {p,yaw,coche}=plaza
      for(const u of [-.5,.5])for(const v of [-.5,.5])
        assert.ok(dentro(...offset(p,u*anchoPlaza,v*fondoPlaza,yaw)),plaza.fila+plaza.numero)
      assert.equal(!!coche,!libres.includes(plaza))
      assert.equal(!!carCollision(city,...p,yaw),!!coche)
    }
    const s=new Simulation(city)
    assert.ok(entrada(s))
    assert.ok(!dentro(...at(s.car)))
    assert.ok(!carCollision(city,...at(s.car),s.car.yaw))
    assert.match(pistaHospital(s,{buscaDesde:s.time-39}),/fila/)
    assert.match(pistaHospital(s,{buscaDesde:s.time-71}),/plaza/)
  })
  check(nombre+'Los huecos que entran en el sorteo dejan espacio para la maniobra',()=>{
    for(const f of aparcamiento.filas)for(const q of f.slice(1,-1)){
      if(!q.apta)continue
      if(q.coche)q.coche.departed=true
      try{
        for(let i=0;i<=8;i++)
          assert.ok(!carCollision(city,...offset(q.p,0,i*.878,q.yaw),q.yaw),q.fila+q.numero+' · '+i)
      }finally{if(q.coche)delete q.coche.departed}
    }
    for(const q of aparcamiento.libres){
      for(const {id:garage} of catalogue)for(const giro of [0,Math.PI])
        assert.ok(!carCollision(city,...q.p,q.yaw+giro,null,roadBody({garage})))
    }
  })
  check(nombre+'Aparcar de frente o de espaldas, conservar el hueco y recuperar el coche',()=>{
    const {libres,filas}=aparcamiento
    for(const [hz,reves] of [[20,false],[60,true],[120,false]]){
      const s=new Simulation(city)
      assert.ok(entrada(s))
      entrar(s,libres[0],hz,reves)
      const t=new Simulation(city)
      t.resumeFrom(restorable(snapshot(s),city.map))
      assert.ok(distance(at(s.car),at(t.car))<.035)
      t.recover()
      assert.ok(!carCollision(city,...at(t.car),t.car.yaw))
      assert.equal(city.parkingHospital.libres,libres)
    }
    // Al volver otro día el antiguo hueco puede haber cambiado de dueño.
    const s=new Simulation(city),t=new Simulation(city)
    assert.ok(entrada(s))
    situar(s,filas[0][0])
    t.resumeFrom(restorable(snapshot(s),city.map))
    assert.ok(!carCollision(city,...at(t.car),t.car.yaw))
  })
}
