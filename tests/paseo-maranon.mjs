import assert from 'node:assert/strict'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { Mesh } from '../src/mesh.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { boardingPlaces } from '../src/platforms.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Altamira',fin='ParesMaranon'
const visita=k=>districtEntry(barrio,k)
const seguir=(s,meta)=>{
  s.target(meta)
  assert.ok(s.route?.guidedWalk,meta.name)
  const {points}=s.route
  for(let i=1;i<points.length;i++)paso(s.city,points[i-1],points[i])
  follow(s,points.slice(1))
  assert.ok(!s.goal && distance(at(s.player),s.resolve(meta).access)<.18,meta.name)
}

export function checkMaranon(check,city,plan){
  const titulo=plan+' · Altamira por Gregorio Marañón · ',real=city.survey
  const zona=city.vistasBarrio.get(barrio)
  const vistas=real?['AndenMaranon','HermanosPinzon']:['CosaAltamira']
  vistas.push('PortalMaranon',fin)
  const cruces=real?['Calle Doctor Gregorio Marañón']:
    ['Calle de Juan de la Cosa','Calle de Artés de Arcos','Calle del Doctor Gregorio Marañón']
  paseoCapital(check,city,titulo,{barrio,ruta:'PaseoMaranon',metros:real?156:157,cruces,fin,vistas})

  check(titulo+'Desde el pasaje se llega al 35 y se vuelve por las dos aceras',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(visita('Pasaje'),false))
    for(const k of ['PortalMaranon',fin,'PatioAltamira',real?'PlazaMuseo':'RondaAltamira'])seguir(s,visita(k))
    const {streetWalk}=zona.get('PortalMaranon'),umbral=streetWalk.points.at(-2)
    const giro=real?.493:-.251
    for(const k of [-1,1])assert.ok(city.collision(...offset(umbral,1.207*k,0,giro),.293))
    assert.ok(!city.collision(...umbral,.494))
  })

  check(titulo+'Los balcones, la cancela y los bajos conservan su posición al cambiar de detalle',()=>{
    const fincas=real?[[648.7,221.5],[636.07,258.2],[636.8,259.24],[681.88,277.275],[682.33,279.14]]:
      [[672.78,186.76]]
    for(const [x,z] of fincas){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1)
      assert.ok(b?.modelo || b?.frentesCentro?.some(fn=>typeof fn==='function'),[x,z].join())
      const numero=[]
      for(const cerca of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,cerca)
        for(let i=0;i<m.n;i++)for(let j=0;j<3;j++)assert.ok(Number.isFinite(m.floats[i*7+j]))
        numero.push(m.count)
      }
      assert.ok(numero[0]>0 && numero[1]>numero[0])
    }
  })

  if(!real)return
  check(titulo+'La antigua LaMarca y el restaurante comparten destino y conservan la partida anterior',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(visita('PatioAltamira'),false))
    const buscar=q=>addressEntry(city,q,at(s.player))
    for(const [nombre,num] of [['Farmacia Jiménez','43'],['Gayva','37'],['La Bellota y el Buey','32']]){
      const t=buscar(nombre)
      assert.equal(t.premise?.number,num,nombre)
      assert.ok(t.premise.modelo && t.streetWalk,nombre)
      seguir(s,t)
    }
    const local=buscar('LaMarca')
    assert.equal(local.name,'La Bellota y el Buey')
    assert.equal(savedPremise(city,{name:'De la bellota y el buey',p:[645.081,242.003]}).premise,local.premise)
    const esquina=savedPremise(city,{name:'LaMarca',p:[627.985,234.67]})
    assert.equal(esquina.premise.number,'32')
    seguir(s,esquina)
  })

  check(titulo+'Al bajar del autobús en la parada 32 se cruza por Ronda y se vuelve al pasaje',()=>{
    const s=new Simulation(city,{traffic:new Traffic(city)})
    const lugar=boardingPlaces(city).find(v=>v.platform.ref===32)
    const stop=lugar.platform,departure=stop.departures.find(d=>d.line===6)
    assert.ok(departure && s.visit({...lugar,departure},false))
    const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
    assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}) && leavePassenger(s))
    seguir(s,visita(fin))
    seguir(s,visita('Pasaje'))
  })
}
