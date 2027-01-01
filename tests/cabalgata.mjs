import assert from 'node:assert/strict'
import { activities, activityEntry, beginActivity } from '../src/actividades.js'
import { accionReyes, comitiva, distanciaReyes, irTramoReyes, lugarReyes, puntoReyes, recorridoReyes, tramoReyes } from '../src/cabalgata.js'
import { stopChoices } from '../src/choices.js'
import { distance, look, offset, point } from '../src/math.js'
import { snapshot } from '../src/partida.js'
import { at, Simulation } from '../src/simulation.js'

const inicio=Date.UTC(2027,0,4,23),fin=Date.UTC(2027,0,5,23)
function elCinco(fn){
  const reloj=Date.now
  try{
    let t=inicio
    Date.now=()=>t
    fn(valor=>{t=valor})
  }finally{Date.now=reloj}
}

export function checkCabalgata(check,city,plan){
  const titulo=plan+' · Cabalgata · '
  check(titulo+'El 5 de enero se puede ir a Purchena a pie y en coche, también por GPS',()=>elCinco(fecha=>{
    const sim=new Simulation(city),item=activityEntry(sim,'Cabalgata')
    assert.ok(item && activities(sim)[0].activity===item.activity)
    assert.ok(sim.routeTo(item))
    fecha(inicio-1)
    assert.ok(!activityEntry(sim,'Cabalgata') && !beginActivity(sim,item))
    fecha(inicio)
    assert.ok(beginActivity(sim,item,true))
    assert.ok(sim.drive && !sim.cabalgata)
    assert.ok(sim.travel(...item.p,false))
    const coche=at(sim.car)
    sim.target(item)
    for(let i=0;i<8;i++)sim.update(1/30)
    assert.equal(sim.nearbyPlan,item)
    assert.ok(sim.interact() && sim.cabalgata)
    assert.deepEqual(stopChoices(sim),[])
    const antes=snapshot(sim)
    sim.jump()
    sim.update(2,{forward:1,right:1})
    assert.ok(sim.cabalgata.d>0)
    assert.deepEqual(snapshot(sim),antes)
    assert.deepEqual(at(sim.car),coche)
    accionReyes(sim,'salirReyes')
    assert.ok(!sim.cabalgata && sim.nearbyPlan===item)
    fecha(fin-1)
    assert.ok(sim.interact() && sim.cabalgata)
    fecha(fin)
    sim.update(1/60)
    assert.ok(!sim.cabalgata && !sim.nearbyPlan)
    assert.ok(!beginActivity(sim,item))
    assert.equal(activityEntry(sim,'Cabalgata'),undefined)
  }))
  check(titulo+'Las seis carrozas y sus cámaras pasan por el recorrido completo',()=>elCinco(()=>{
    const sim=new Simulation(city),item=activityEntry(sim,'cabalgata')
    assert.ok(beginActivity(sim,item))
    const j=sim.cabalgata,ruta=j.ruta
    assert.equal(ruta.real,!!city.survey)
    const margen=(comitiva.length-1)*distanciaReyes
    for(let d=-margen;d<=ruta.total+margen;d+=.62){
      const {p,yaw}=lugarReyes(ruta,d)
      for(const z of [-1.76,0,1.76]){
        const q=offset(p,0,z,yaw)
        assert.ok(!city.collision(...q,1.18),d.toFixed(1)+' m · '+q)
      }
    }
    for(const i of ruta.tramos.keys()){
      irTramoReyes(j,i)
      for(const v of [0,1,2])for(const a of [.46,2.16]){
        j.vista=v
        const camera=sim.viewpoint(.01,a,390)
        assert.equal(camera.cabalgata,j)
        assert.ok([...camera.eye,...camera.target,camera.yaw,camera.fov].every(Number.isFinite))
        const [x,y,z]=camera.eye
        assert.ok(!city.collision(x,z,.22,y-city.land.height(x,z),v===1),ruta.tramos[i].nombre)
      }
    }
    // Ver las seis a la vez, también en las curvas. Dejar libres los
    // controles inferiores y el título de la calle al girar el teléfono.
    j.vista=1
    for(let d=0;d<ruta.total;d+=3)for(const aspecto of [390/844,844/390]){
      j.d=d
      const {eye,target,fov}=sim.viewpoint(1/30,aspecto,390)
      assert.ok(!city.collision(eye[0],eye[2],.24,eye[1]-city.land.height(eye[0],eye[2]),true))
      const matriz=look(eye,target)
      for(const i of comitiva.keys()){
        const [x,z]=puntoReyes(ruta,d-i*distanciaReyes)
        const [u,v,w]=point(matriz,[x,city.land.height(x,z)+1.4,z])
        const h=-w*Math.tan(fov/2)
        assert.ok(Math.abs(u)<.92*h*aspecto && v>-.58*h && v<.73*h,'Carroza '+i+' en '+d+' m')
      }
    }
    j.d=ruta.total
    accionReyes(sim,'enter')
    assert.equal(j.d,0)
    accionReyes(sim,'map')
    accionReyes(sim,'ritmoReyes')
    accionReyes(sim,'enter')
    assert.equal(tramoReyes(j),1)
    accionReyes(sim,'siguienteReyes')
    assert.equal(tramoReyes(j),2)
    accionReyes(sim,'anteriorReyes')
    assert.equal(tramoReyes(j),1)
    accionReyes(sim,'enter')
    assert.ok(j.pausa)
    const d=j.d
    for(const i of comitiva.keys()){
      assert.equal(j.carroza,i)
      accionReyes(sim,'rey')
    }
    assert.ok(Math.abs(j.d-d)<1e-6)
    accionReyes(sim,'reset')
    assert.ok(!j.pausa && !j.d)
  }))
  check(titulo+'Bajar en cada tramo deja al jugador a pie fuera de la calzada y permite volver',()=>elCinco(()=>{
    const sim=new Simulation(city),item=activityEntry(sim,'Cabalgata'),ruta=recorridoReyes(!!city.survey)
    for(const [i,t] of ruta.tramos.entries()){
      assert.ok(beginActivity(sim,item))
      accionReyes(sim,'map')
      accionReyes(sim,'tramoReyes-'+i)
      assert.equal(tramoReyes(sim.cabalgata),i)
      accionReyes(sim,'bajarReyes')
      assert.ok(!sim.cabalgata && !sim.drive,t.nombre)
      assert.ok(distance(at(sim.player),t.p)<17,t.nombre)
      assert.ok(!city.collision(...at(sim.player),.33),t.nombre)
      assert.ok(!city.net.surface(...at(sim.player),0,true),t.nombre)
      sim.update(1/30)
    }
  }))
}
