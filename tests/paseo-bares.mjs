import assert from 'node:assert/strict'
import { posture } from '../src/marcha.js'
import { distance, mul, offset, pose } from '../src/math.js'
import { benchActor, sitPosture } from '../src/sentarse.js'
import { Simulation, at } from '../src/simulation.js'
import { walkLevel } from '../src/suelo.js'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='El Zapillo',vistas=['BarBarro','CheriganBarro','Angelo','CafeAngelo']
const gap=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))

export function checkBares(check,city,plan){
  const titulo=plan+' · Bares del Zapillo · '
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoBares',metros:city.survey?453:408,fin:'Angelo',vistas,
    cruces:city.survey?['Avenida de Madrid','Calle Úbeda','Calle Profesor Escobar Manzano','Calle Vinaroz','Calle Tejar','Ayamonte']:
      ['Avenida de Madrid','Calle Úbeda','Calle Tejar','Calle Abrucena','Calle Profesor Escobar Manzano']})
  check(titulo+'Cada rótulo conduce a su puerta y los dos peldaños de Angelo se suben a pie',()=>{
    for(const [name,key,numero] of [['Bar Barro','BarBarro','1'],['Café Bar Angelo','Angelo','95']]){
      const locales=city.frontage.filter(t=>t.title===name)
      assert.equal(locales.length,1)
      const [t]=locales
      assert.equal(t.number,numero)
      assert.equal(t.arrival.access,city.vistasBarrio.get(barrio).get(key).access)
      assert.ok(city.buildingAt(...t.wall,.159))
      if(key!=='Angelo')continue
      const p=v=>offset(t.wall,-6.436,v,Math.atan2(t.dz,t.dx))
      const [a,b,c]=[5.736,5.298,4.846].map(v=>walkLevel(city,...p(v)))
      assert.ok(a+.06<b && b+.06<c,[a,b,c].join(' '))
      paso(city,p(5.995),t.arrival.access,true)
    }
  })
  check(titulo+'El chérigan se recoge con la mano libre y vuelve al plato al levantarse',()=>{
    const s=new Simulation(city)
    const sillas=city.cafeSeats.filter(seat=>seat.cafe.cherigan)
    assert.equal(sillas.length,2)
    for(const [i,seat] of sillas.entries()){
      const {stand,cup,cherigan}=seat.cafe,hz=i?20:60
      const tick=t=>{for(let k=0;k<Math.round(t*hz);k++)s.update(1/hz)}
      const actor=()=>{
        const p=benchActor(s.walker)
        return sitPosture(posture(p,s.time),p,s.time)
      }
      assert.ok(s.travel(...stand,false) && s.nearbyBench?.seat===seat && s.interact())
      tick(3)
      const frame=pose(seat.x,seat.y,seat.z,seat.yaw),rest=actor()
      assert.ok(!rest.churro && gap(mul(frame,rest.cherigan),cherigan)<.0001)
      tick(7.8)
      const bite=actor()
      assert.ok(bite.cherigan[13]>1.03 && gap(mul(frame,bite.cup),cup)<.0001)
      assert.ok(s.interact())
      tick(.6)
      assert.ok(gap(actor().cherigan,rest.cherigan)<gap(bite.cherigan,rest.cherigan)*.25)
      tick(2)
      assert.ok(!s.walker.bench && distance(at(s.walker),stand)<.01)
    }
  })
}
