// Ejecutar con node tools/medir-caidas.mjs. Añadir --local para el
// plano aproximado. Con --paseos se recorren plazas y paseos sin
// tráfico, con --vecinos se prueban los lugares de saludo, y con
// --fachadas las caídas junto a una pared. Se carga un mapa sin navegador.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fallbackMap } from '../src/almeria.js'
import { fitChassis } from '../src/chassis.js'
import { City } from '../src/city.js'
import { chassis,contact,radioVecino,standing,strollerParts } from '../src/contactos.js'
import { readData } from '../src/data.js'
import { carCollision } from '../src/driving.js'
import { distance,heading,offset } from '../src/math.js'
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

function ensayo({p,yaw,nombre,paseo,vecino,distancia=2.77,duracion=13,lado=0},speed,hz){
  // El coche del jugador circula sin tráfico. Se conservan las
  // plazas ocupadas, los edificios, los vecinos y el mobiliario.
  traffic.cooldown=traffic.jamCheck=80
  traffic.serial=0
  for(const grupo of [traffic.cars,traffic.peds,traffic.riders.list,traffic.strollers.list,traffic.golpes])grupo.length=0
  const [x,z]=offset(p,lado,distancia,yaw)
  const car=sim.car=Object.assign(newDriver(),{x,z,yaw,speed})
  sim.drive=true
  fitChassis(car,city)
  const caso=nombre+' · '+speed+' m/s · '+hz+' fps'
  if(vecino){
    sim.neighbours.reset()
    objetivo=vecino
  }else if(paseo){
    traffic.strollers.paths=[paseo]
    traffic.strollers.reset(car,car,traffic)
    objetivo=traffic.strollers.list[0]
  }else objetivo=traffic.walkOn(...p,yaw+Math.PI/2,2,1)
  const a=objetivo
  assert.ok(a,caso+' · no pudo entrar en la escena')
  golpes=0
  origen=null
  let enSuelo=0,altura=0,alcance=0,anda=0,antes,final
  let caidas=0,ultimo,recorrido=0,desliza=0,junto=false
  for(let i=0;i<duracion*hz;i++){
    // En la calle se frena hasta el final. En el paseo y el saludo se
    // retira el coche marcha atrás para dejar sitio a la vuelta.
    const t=i/hz
    let gas=0
    if(paseo)gas=t<.18 && !origen?1:t>3.1 && t<4.6?-1:0
    if(vecino && t>=2 && t<(speed===19?3.52:3))gas=-1
    sim.update(1/hz,{forward:gas,brake:!gas})
    const grupo=vecino?sim.neighbours.cast:paseo?traffic.strollers.list:traffic.peds
    assert.ok(grupo.includes(a),caso+' · peatón ausente')
    const pos=[a.x,a.z],g=a.golpe
    if(g && g!==ultimo)caidas++
    ultimo=g
    if(g){
      assert.ok(origen,caso+' · falta el contacto')
      altura=Math.max(altura,g.alto)
      if(g.ang>1.55 && !g.sube && !g.alto)enSuelo++
      const cuerpo=paseo?strollerParts(a)[0]:standing(a,vecino?radioVecino:undefined)
      const cruce=contact(chassis(car),cuerpo)
      assert.ok(!cruce || cruce.gap>-.02,caso+' · solapamiento')
      alcance=Math.max(alcance,distance(origen,pos))
      if(g.pared && final && junto)desliza+=distance(final,pos)
      junto=g.pared
      final=pos
    }else if(final){
      const paso=distance(antes,pos)
      if(!a.retomar)recorrido+=paso
      assert.ok(paso*hz<3,caso+' · salto al reincorporarse')
      anda=Math.max(anda,distance(final,pos))
    }
    antes=pos
  }
  // Al recular se puede oír un segundo golpe contra una pared o el mobiliario.
  // Una misma caída debe conservar su estado hasta la recuperación.
  if(!paseo && !vecino)assert.equal(golpes,1,caso+' · impactos')
  assert.equal(caidas,1,caso+' · caídas')
  assert.ok(enSuelo>=.5*hz,caso+' · caída')
  assert.ok(!a.golpe && !a.retomar && (paseo?recorrido>.4:anda>1),caso+' · no vuelve a caminar')
  if(vecino)assert.ok(!a.regreso && distance(antes,p)<.01,caso+' · no vuelve al lugar del saludo')
  return {alcance,altura,anda,recorrido,desliza}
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
      return {p,yaw,distancia:2.72,duracion:19,paseo:{...path,people:[persona]},nombre:'Paseo en '+p.map(n=>n.toFixed(1)).join(', ')}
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

// El coche necesita sitio para apartarse y dejar libre el lugar del
// saludo. Intentar primero el acceso natural y abrir el ángulo a cada lado.
function accesoAlSaludo(vecino){
  const {p,toward}=vecino.entry,frente=heading(toward,p)
  for(let i=0;i<60;i++){
    const yaw=frente+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/30
    let d=2.6
    while(d<8 && !carCollision(city,...offset(p,0,d,yaw),yaw))d+=.1
    if(d>=8)return {p,yaw,distancia:2.76,duracion:20,vecino,
      nombre:'Vecino en '+p.map(n=>n.toFixed(1)).join(', ')}
  }
}

function medirVecinos(){
  const vecinos=sim.neighbours.cast
  const lugares=vecinos.map(accesoAlSaludo).filter(Boolean)
  assert.ok(lugares.length,'Faltan vecinos con acceso')
  console.log('Plano '+(local?'aproximado':'incluido')+' · '+lugares.length+' de '+vecinos.length+' saludos accesibles en coche')
  let pruebas=0
  for(const punto of lugares)for(const hz of [15,30,60]){
    let altura=0
    for(const v of [5,10,19]){
      const r=ensayo(punto,v,hz)
      assert.ok(r.altura>altura,punto.nombre+' · altura según el impulso')
      altura=r.altura
      pruebas++
    }
  }
  console.log(pruebas+' caídas y vueltas al lugar del saludo comprobadas')
}

// A 1,3 m del muro, con la fachada a la derecha y el coche un poco
// más hacia la calzada. Se usa el contorno del edificio en el plano.
function juntoAlMuro(edificio,giros){
  const {points}=edificio
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    if(distance(a,b)<18)continue
    for(const yaw of [heading(a,b),heading(b,a)]){
      const centro=[(a[0]+b[0])*.5,(a[1]+b[1])*.5]
      const p=offset(centro,-1.3,3,yaw)
      if(city.buildingAt(...p,1.29) || city.buildingAt(...p,1.31)!==edificio)continue
      if(sim.neighbours.cast.some(a=>distance(p,[a.x,a.z])<22))continue
      let libre=true
      for(let d=-10;d<=6;d++){
        if(city.collision(...offset(p,0,d,yaw),.85) ||
          city.collision(...offset(p,.92,d,yaw),.31)){libre=false;break}
      }
      if(!libre)continue
      if(giros.some(giro=>[0,1.5,2.7].some(z=>
        carCollision(city,...offset(p,-.3,z,yaw+giro),yaw+giro))))continue
      const peaton=traffic.walkOn(...p,yaw+Math.PI/2,2,1)
      if(peaton){
        traffic.peds.pop()
        return {p,yaw,nombre:peaton.e.road.name||'Tramo en '+p.map(Math.round).join(', ')}
      }
    }
  }
}

function medirFachadas(){
  console.log('Alcance a 8 y 12 m/s en paralelo, luego a 8 y 12 m/s con 20° de entrada')
  let caidas=0,roces=0,variacion=0
  const calles=new Set(),giros=[0,Math.PI/9]
  for(const edificio of city.buildings){
    const elegido=juntoAlMuro(edificio,giros)
    if(!elegido || calles.has(elegido.nombre))continue
    const {p,yaw,nombre}=elegido
    calles.add(nombre)
    const alcances=[]
    for(const giro of giros)for(const v of [8,12]){
      const punto={p,yaw:yaw+giro,nombre,lado:-.3,distancia:2.7}
      const a15=ensayo(punto,v,15),a60=ensayo(punto,v,60)
      const diferencia=Math.abs(a15.alcance-a60.alcance)
      assert.ok(diferencia<.12,nombre+' · alcance a 15 y 60 fps')
      variacion=Math.max(variacion,diferencia)
      for(const toma of [a15,a60])if(toma.desliza>.08)roces++
      alcances.push(a60.alcance.toFixed(2))
      caidas+=2
    }
    console.log(nombre+' · '+alcances.join(' / ')+' m')
    if(calles.size>=8)break
  }
  assert.equal(calles.size,8,'fachadas accesibles')
  assert.ok(roces>=caidas/2,'deslizamientos junto al muro')
  console.log(caidas+' caídas y recuperaciones · '+roces+' deslizamientos · diferencia máxima '+
    (variacion*100).toFixed(2)+' cm')
}

if(process.argv.includes('--fachadas'))medirFachadas()
else if(process.argv.includes('--vecinos'))medirVecinos()
else if(process.argv.includes('--paseos'))medirPaseos()
else medirCalles()
