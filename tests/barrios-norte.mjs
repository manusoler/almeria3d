import assert from 'node:assert/strict'
import { district } from '../src/almeria.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { restorable, snapshot } from '../src/partida.js'
import { districtEntry, districtOptions } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'

const ambos=[['Torrecárdenas','Atalaya'],['Piedras Redondas','AntoniaMerce'],['Araceli','Villamaria'],
  ['Araceli','Romero'],['Araceli','Chimenea'],['Torrecárdenas','Bernardino'],
  ['Los Ángeles','Esmeralda'],['El Quemadero','AveMaria'],['Barrio Alto','Amatisteros'],
  ['Los Ángeles','Caravaca'],['Plaza de Toros','DerechosHumanos'],['Los Ángeles','TresArcos'],
  ['Los Ángeles','Campita'],['El Quemadero','Fuentecica']]
const plano=[['Plaza de Toros','VillaCecilia'],['Los Ángeles','MercadoAngeles'],['Barrio Alto','SanJose'],
  ['Plaza de Toros','Franciscanos'],['Barrio Alto','Palomas'],['Piedras Redondas','LosAlmendros'],
  ['Torrecárdenas','JardinDelgado']]

export function checkNorte(check,plan,city,world){
  check(plan+' · Los rincones del norte conservan su llegada y permiten volver en coche',()=>{
    const sim=new Simulation(city)
    for(const [name,key] of (city.survey?ambos.concat(plano):ambos)){
      const punto=city.vistasBarrio.get(name)?.get(key)
      assert.ok(punto,key)
      const opciones=districtOptions(districtEntry(name),city)
      const visita=opciones.find(o=>o.place.corner===key)
      assert.equal(visita?.name,punto.description,key)
      assert.ok(!city.collision(...punto.access,.351),key)
      assert.ok(!city.net.surface(...punto.access,.313,true),key)
      assert.ok(sim.visit(visita.place,false),key)
      assert.ok(distance(at(sim.player),punto.access)<.012,key)
      assert.equal(sim.camera.pitch,punto.pitch,key)
      const estado=restorable(snapshot(sim),city.map)
      assert.ok(estado,key)
      assert.ok(sim.visit(visita.place,true),key)
      const {x,z,yaw}=sim.car
      assert.ok(!carCollision(city,x,z,yaw),key)
      sim.resumeFrom(estado)
      assert.ok(!sim.drive && distance(at(sim.player),punto.access)<.052,key)
    }
  })
  for(const [barrio,parque] of [['Barrio Alto','Amatisteros'],['Torrecárdenas','Bernardino Delgado']]){
    check(plan+' · El columpio de '+parque+' admite ambos asientos',()=>{
      const asientos=city.swings.filter(o=>o.swingPark===parque)
      assert.equal(asientos.length,2)
      assert.ok(asientos.every(o=>o.swingHeight>.359 && o.swingHeight<.703))
      assert.ok(asientos.includes(city.swingStops.get(barrio)?.seat))
      const sim=new Simulation(city)
      assert.ok(sim.visit(districtEntry(barrio,'Columpio'),false))
      assert.ok(asientos.includes(sim.walker.bench?.seat))
      for(const asiento of asientos)assert.ok(world.movingParts.some(part=>part.motions.some(f=>{
        const pose=f(0)
        return Math.hypot(pose[12]-asiento.x,pose[14]-asiento.z)<.001
      })))
    })
  }
  check(plan+' · La antigua refinería y los jardines de Bernardino Delgado se visitan desde sus barrios',()=>{
    const sim=new Simulation(city)
    const ubicaciones=[['Araceli','Romero'],['Araceli','Chimenea'],['Torrecárdenas','Bernardino']]
    if(city.survey)ubicaciones.push(['Torrecárdenas','JardinDelgado'])
    for(const [zona,clave] of ubicaciones){
      for(const conducir of [false,true]){
        assert.ok(sim.visit(districtEntry(zona,clave),conducir))
        assert.equal(district(...at(sim.player)),zona,clave)
      }
    }
    const tiro=city.survey?[1314.39,-1600.34]:[1278.93,-1591.8]
    assert.ok(city.collision(...tiro,.333))
    for(let i=0;i<16;i++)assert.ok(!city.collision(...offset(tiro,0,3.151,i*Math.PI/8),.333))
  })
  check(plan+' · Bernardino Delgado mantiene libre el paso entre parterres y juegos',()=>{
    const sim=new Simulation(city)
    if(city.survey){
      const p=v=>offset([1744.3,-2297.4],2.641,v,.645776)
      sim.travel(...p(-60.164),false)
      follow(sim,[p(-8.491)])
      sim.travel(...p(8.693),false)
      follow(sim,[p(43.741)])
    }else{
      const vista=sim.resolve(districtEntry('Torrecárdenas','Bernardino'))
      const puntos=vista.streetWalk?.points
      assert.ok(puntos && distance(puntos[0],[1752.57,-2313.69])<.06)
      assert.ok(sim.visit(vista,false))
      follow(sim,puntos.slice(0,-1).reverse())
      follow(sim,puntos.slice(1))
    }
  })
  if(!city.survey)check(plan+' · Los dos senderos de La Molineta se recorren desde la carretera de Granada',()=>{
    const sim=new Simulation(city)
    for(const key of ['TresArcos','Campita']){
      const destino=sim.resolve(districtEntry('Los Ángeles',key))
      const puntos=destino.streetWalk?.points
      assert.ok(puntos,key)
      assert.ok(distance(puntos[0],[70,-2026])<.1,key)
      assert.ok(sim.visit(destino,false),key)
      follow(sim,puntos.slice(0,-1).reverse())
      const ruta=sim.routeTo(destino)
      assert.ok(ruta && distance(ruta.points.at(-1),destino.access)<.01,key)
      follow(sim,ruta.points)
    }
  })
  check(plan+' · Se atraviesan los tres arcos de La Molineta entre las pilas de piedra',()=>{
    const sim=new Simulation(city)
    const p=(u,v)=>offset([-127.45,-2207.89],u,v,Math.atan2(-35.18,16.9))
    for(const s of [-1,1])assert.ok(city.collision(...p(s*2.301,0),.35))
    for(const u of [-4.418,0,4.418]){
      sim.travel(...p(u,2.52),false)
      follow(sim,[p(u,0)])
      const base=sim.groundY(...at(sim.player))
      const techo=city.belowCeiling(...at(sim.player),base+6,base)
      assert.ok(techo>base+1.8 && techo<base+4.4)
      follow(sim,[p(u,-2.52)])
    }
  })
  if(city.survey)check(plan+' · Villa Cecilia y Llano Amarillo se suben a pie desde la plaza',()=>{
    const sim=new Simulation(city)
    for(const lado of [-1,1]){
      const p=(u,v)=>offset([-53.23,-1011.9],u*lado,v,.478)
      sim.travel(...p(3.627,5.489),false)
      follow(sim,[p(3.627,1.816),p(.41,1.816),p(.41,.563)])
      assert.ok(sim.groundY(...at(sim.player))-city.land.base(-53.23,-1011.9)>2)
      follow(sim,[p(.41,1.816),p(3.627,1.816),p(3.627,5.489)])
    }
    const p=(u,v)=>offset([366.525,-889.935],u,v,.734)
    for(const u of [-9.752,5.819]){
      sim.travel(...p(u,11.233),false)
      follow(sim,[p(u,.894)])
      assert.ok(sim.groundY(...at(sim.player))-city.land.base(366.525,-889.935)>.71)
      follow(sim,[p(u,11.233)])
    }
  })
  check(plan+' · Las fachadas del norte se reconstruyen en ambos niveles sin duplicar colisiones',()=>{
    const count=city.streetProps.length
    const sitios=city.survey?[[1602.9,-2880],[-51.31,-1023.64],[386.47,-906.17],[629.73,-538.85],
      [634,-562.74],[-315.44,-610.71],[-278.7,-598.7],[31.715,-527.855],[1117.35,-2380.52],
      [1269.5,-1569.9],[1318.7,-1583.7],[1270.7,-1523.5],[1320.2,-1551.3],[1348.1,-1577.8],
      [1737.8,-2319.5],[1803.1,-2325.4],[1751.2,-2277.2],[1709.3,-2303.6]]:
      [[1269.46,-1564.78],[1284.52,-1569.93],[1765.06,-2238.21],[1781.76,-2240.24]]
    for(const [x,z] of sitios){
      const b=city.blocks.cell(x,z).find(o=>Math.hypot(o.cx-x,o.cz-z)<.02 && o.modelo)
      assert.ok(b,[x,z].join())
      const vertices=[]
      for(const detalle of [false,true]){
        const m=new Mesh(512)
        drawBuilding(m,b,city,detalle)
        assert.ok(m.n>0 && m.count%3===0)
        for(let i=0;i<m.n;i++)assert.ok(Number.isFinite(m.floats[i*7]+m.floats[i*7+1]+m.floats[i*7+2]))
        vertices.push(m.n)
      }
      assert.ok(vertices[0]<vertices[1])
    }
    assert.equal(city.streetProps.length,count)
  })
}
