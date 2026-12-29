// Ejecutar con node tools/medir-caidas.mjs. Añadir --local para el
// plano aproximado y --paseos para plazas y paseos sin carriles de
// tráfico. Se carga un solo mapa sin abrir el navegador.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fallbackMap } from '../src/almeria.js'
import { fitChassis } from '../src/chassis.js'
import { City } from '../src/city.js'
import { chassis,contact,standing,strollerParts } from '../src/contactos.js'
import { readData } from '../src/data.js'
import { carCollision } from '../src/driving.js'
import { distance,offset } from '../src/math.js'
import { sidewalkPose } from '../src/paseantes.js'
import { newDriver,Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { World } from '../src/world.js'

const local=process.argv.includes('--local')
const city=new City(local?fallbackMap():await readData(await readFile(new URL('../assets/almeria.json.gz',import.meta.url))))
new World(city,{upload:()=>0,free(){}})
const traffic=new Traffic(city)
let golpes,origen,objetivo
const sim=new Simulation(city,{traffic,event:n=>{
  if(n!=='bump')return
  const a=objetivo
  if(!a?.golpe)return
  // El peatón puede haber empezado a apartarse antes de recibir
  // el golpe. Medir a partir del contacto, antes del primer subpaso.
  origen??=[a.x,a.z]
  golpes++
}})

// En cada plano, escoger tramos con espacio para el coche y una acera
// a la que se pueda volver caminando. Evitar los puntos de saludo.
function lugar(nombre){
  const candidatos=city.net.edges.filter(e=>e.road.name?.includes(nombre) && !e.road.foot &&
    e.len>20 && e.road.width>5.5).sort((a,b)=>b.len-a.len)
  for(const {a,dx,dz,len,yaw,road} of candidatos){
    const p=[a[0]+dx*len*.47,a[1]+dz*len*.47]
    if([-5,-3,-1,0,1.3,2.7,4,5,7,9,10].some(d=>carCollision(city,...offset(p,0,d,yaw),yaw)))continue
    if(sim.neighbours.cast.some(a=>distance(p,[a.x,a.z])<23))continue
    if(traffic.walkOn(...p,yaw+Math.PI/2,2,1))return {p,yaw,nombre:road.name}
  }
}

function ensayo({p,yaw,nombre,paseo},speed,hz){
  // Sólo la persona que cruza y el coche del jugador. Se conservan las
  // plazas ocupadas, los edificios, los vecinos y el mobiliario.
  traffic.cooldown=traffic.jamCheck=80
  traffic.serial=0
  for(const grupo of [traffic.cars,traffic.peds,traffic.riders.list,traffic.strollers.list,traffic.golpes])grupo.length=0
  const [x,z]=offset(p,0,paseo?2.72:2.77,yaw)
  const car=sim.car=Object.assign(newDriver(),{x,z,yaw,speed})
  sim.drive=true
  fitChassis(car,city)
  const caso=nombre+' · '+speed+' m/s · '+hz+' fps'
  if(paseo){
    traffic.strollers.paths=[paseo]
    traffic.strollers.reset(car,car,traffic)
    objetivo=traffic.strollers.list[0]
  }else objetivo=traffic.walkOn(...p,yaw+Math.PI/2,2,1)
  const a=objetivo
  assert.ok(a,caso+' · no pudo entrar en la escena')
  golpes=0
  origen=null
  let enSuelo=0,altura=0,alcance=0,anda=0,antes,final
  let caidas=0,ultimo,recorrido=0
  for(let i=0;i<(paseo?19:13)*hz;i++){
    // En el paseo se entra de lado y se retira el coche marcha atrás
    // para dejar libre el camino. Conservar la frenada en la calle.
    const t=i/hz
    const gas=paseo?(t<.18 && !origen?1:t>3.1 && t<4.6?-1:0):0
    sim.update(1/hz,{forward:gas,brake:!gas})
    assert.ok((paseo?traffic.strollers.list:traffic.peds).includes(a),caso+' · peatón ausente')
    const pos=[a.x,a.z],g=a.golpe
    if(g && g!==ultimo)caidas++
    ultimo=g
    if(g){
      assert.ok(origen,caso+' · falta el contacto')
      altura=Math.max(altura,g.alto)
      if(g.ang>1.55 && !g.sube && !g.alto)enSuelo++
      const cruce=contact(chassis(car),paseo?strollerParts(a)[0]:standing(a))
      assert.ok(!cruce || cruce.gap>-.02,caso+' · solapamiento')
      alcance=Math.max(alcance,distance(origen,pos))
      final=pos
    }else if(final){
      const paso=distance(antes,pos)
      if(!a.retomar)recorrido+=paso
      assert.ok(paso*hz<3,caso+' · salto al reincorporarse')
      anda=Math.max(anda,distance(final,pos))
    }
    antes=pos
  }
  // Al recular se puede oír un segundo golpe contra el mobiliario.
  // Una misma caída debe conservar su estado hasta la recuperación.
  if(!paseo)assert.equal(golpes,1,caso+' · impactos')
  assert.equal(caidas,1,caso+' · caídas')
  assert.ok(enSuelo>=.5*hz,caso+' · caída')
  assert.ok(!a.golpe && !a.retomar && (paseo?recorrido>.4:anda>1),caso+' · no vuelve a caminar')
  return {alcance,altura,anda,recorrido}
}

function medirCalles(){
  const velocidades=[4,8,14,24],tasas=[15,30,60]
  let calles=0,pruebas=0
  console.log('Plano '+(local?'aproximado':'incluido')+' · Alcance en metros a 15, 30 y 60 fps')
  for(const via of ['Cabo de Gata','Mediterráneo','Manuel Azaña','García Lorca','Madre María Aznar','Padre Méndez','Estación']){
    const punto=lugar(via)
    if(!punto)continue
    let anterior=0
    for(const v of velocidades){
      const resultados=tasas.map(hz=>ensayo(punto,v,hz))
      const alcance=resultados.map(r=>r.alcance)
      assert.ok(Math.max(...alcance)-Math.min(...alcance)<.1,punto.nombre+' · alcance a distintas tasas '+alcance)
      const altura=Math.min(...resultados.map(r=>r.altura))
      assert.ok(altura>anterior,punto.nombre+' · altura según el impulso')
      anterior=altura
      const minimo=Math.min(...resultados.map(r=>r.anda))
      console.log(punto.nombre,v+' m/s',alcance.map(d=>d.toFixed(2)).join(' / '),'· vuelve a andar al menos '+minimo.toFixed(2)+' m')
      pruebas+=tasas.length
    }
    if(++calles===5)break
  }
  assert.equal(calles,5,'Faltan tramos despejados')
  console.log(pruebas+' caídas y recuperaciones comprobadas')
}

// Un paseante de cada circuito al que se pueda llegar en coche.
// Se mantienen la posición inicial, el suelo y los giros del trazado.
function acceso(path){
  for(const persona of path.people){
    if(persona[3])continue
    const inicio=sidewalkPose(path,persona[0]),p=[inicio.x,inicio.z]
    if(city.collision(...p,.25) || sim.neighbours.cast.some(a=>distance(p,[a.x,a.z])<23))continue
    for(const giro of [Math.PI/2,-Math.PI/2,.85,-.85,Math.PI]){
      const yaw=inicio.yaw+giro
      if([1,1.8,2.77,3.8,4.7,6].some(d=>carCollision(city,...offset(p,0,d,yaw),yaw)))continue
      return {p,yaw,paseo:{...path,people:[persona]},nombre:'Paseo en '+p.map(n=>n.toFixed(1)).join(', ')}
    }
  }
}

function medirPaseos(){
  const lugares=city.promenades.map(acceso).filter(Boolean)
  assert.ok(lugares.length,'Faltan paseos con acceso')
  console.log('Plano '+(local?'aproximado':'incluido')+' · '+lugares.length+' de '+city.promenades.length+' circuitos accesibles')
  for(const v of [8,14]){
    const resultados=lugares.map(l=>ensayo(l,v,30))
    const minimo=Math.min(...resultados.map(r=>r.recorrido))
    console.log(v+' m/s · '+lugares.length+' caídas a 30 fps · al menos '+minimo.toFixed(2)+' m al retomar el paseo')
  }
}

if(process.argv.includes('--paseos'))medirPaseos()
else medirCalles()
