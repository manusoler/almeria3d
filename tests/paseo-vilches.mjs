import assert from 'node:assert/strict'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, offset } from '../src/math.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { vilches } from '../src/vilches-plan.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Plaza de Toros',avenida='Avenida de Vilches'
export function checkVilches(check,city,plan){
  const titulo=plan+' · Avenida de Vilches · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio)
  const vistas=['GranadaVilches','BancoVilches','ArcosVilches','HaciaToros']
  if(real)vistas.push('TorreQuintana','BalconesVilches','CasasVilches')
  const cruces=real?[avenida,'Calle Quintana']:[avenida]
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoVilches',metros:real?211:70,cruces,fin:'HaciaToros',vistas})

  check(titulo+'El buscador lleva al escaparate y al lado de cada portal que da a la avenida',()=>{
    const s=new Simulation(city),desde=zona.get('ArcosVilches').access
    const numeros=real?[1,3,11,13,14,15,17,19,20,22,23,24,26,28,30,32,34,36]:[3,17,19]
    const direcciones=numeros.map(n=>['Portal Vilches '+n,n])
    direcciones.push(['Stylo Motos',17],['Huevería y frutería de Vilches',19])
    for(const [nombre,n] of direcciones){
      const lugar=addressEntry(city,nombre,desde),t=lugar?.premise
      assert.equal(t?.number,String(n),nombre)
      assert.equal(t.street,avenida,nombre)
      const b=city.buildingAt(...t.wall,.085)
      assert.ok(b?.modelo && [...b.facades.values()].some(f=>f.includes(t)),nombre)
      const pie=offset(t.wall,0,.549,Math.atan2(t.dz,t.dx))
      for(const q of [pie,lugar.access])assert.ok(!city.collision(...q,.328) && !city.net.surface(...q,.334,true),nombre)
      assert.ok(s.visit(lugar,false) && distance(at(s.player),lugar.access)<.057,nombre)
      assert.ok(s.visit(lugar,true) && !carCollision(city,...at(s.car),s.car.yaw),nombre)
    }
  })

  if(!real)return
  check(titulo+'El centro queda libre entre los setos y las tres salidas del aparcamiento',()=>{
    const ejes=city.net.edges.filter(e=>e.road.vilches)
    assert.equal(new Set(ejes.map(e=>e.road)).size,2)
    for(const e of ejes){
      assert.ok(e.road.oneway && e.road.lanes===1)
      for(let j=0;j<=e.len;j+=.25)assert.ok(!city.collision(...along(e.a,e.b,j/e.len),1.074))
    }
    const a=vilches(0,104.52),b=vilches(0,-72.6)
    paso(city,a,vilches(0,55),true)
    paso(city,vilches(0,47.52),b,true)
    assert.ok(city.net.surface(...vilches(0,51.207),0,true))
    for(const v of [-32,25,67])assert.ok(city.collision(...vilches(-1.851,v),.328))
    const s=new Simulation(city)
    s.placeWalker(...a,0)
    follow(s,[b,a])
  })
  check(titulo+'La acera de los arcos enlaza la heladería con la otra fila de casas',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'HaciaToros'),false))
    for(const key of ['CafeJijona','CasasVilches','BancoVilches']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.player),zona.get(key).access)<.17,key)
    }
  })
}
