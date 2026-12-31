import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { contorno } from '../src/levante-arquitectura.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { boardingPlaces } from '../src/platforms.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Altamira',ruta='PaseoSanidad',fin='RondaSanidad'
const vistas=['BusSanidad','DelegacionSalud','FachadaSanidad','Freinet','Ronda110',fin]
const lugar=k=>districtEntry(barrio,k)

export function checkSanidad(check,city,plan){
  const titulo=plan+' · Altamira frente a Sanidad · '
  const t=city.vistasBarrio.get(barrio)
  if(!city.survey){
    check(titulo+'El plano aproximado conserva la plaza sin duplicar Ronda',()=>{
      assert.ok(t.has('PlazaMuseo') && vistas.every(k=>!t.has(k)))
      assert.ok(!activityEntry(new Simulation(city),ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:122,cruces:['Carretera de Ronda'],fin,vistas})
  check(titulo+'De la cancela al Museo sin cruzar Ronda ni pasar por el patio',()=>{
    for(const [key,nombre] of [['DelegacionSalud','Instituto Provincial de Higiene'],['Freinet','CEIP Freinet']])
      assert.equal(addressEntry(city,nombre,[0,0])?.corner,key,nombre)
    const s=new Simulation(city),v=t.get('Freinet')
    assert.ok(city.collision(...along(v.access,v.face,.32),.326))
    assert.ok(s.visit(lugar('Freinet'),false))
    for(const k of ['RondaMuseo','Freinet']){
      s.target(lugar(k))
      const r=s.route
      assert.ok(r?.guidedWalk && r.total<53,k)
      for(let j=1;j<r.points.length;j++)paso(city,r.points[j-1],r.points[j],true)
      follow(s,r.points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),t.get(k).access)<.17,k)
    }
  })
  check(titulo+'Desde las paradas 31 y 9 hasta el colegio',()=>{
    for(const ref of [31,9]){
      const s=new Simulation(city,{traffic:new Traffic(city)})
      const stop=city.transit.find(p=>p.ref===ref),v=boardingPlaces(city).find(p=>p.platform===stop)
      const departure=stop.departures.find(d=>d.line===2)
      assert.ok(departure && s.visit({...v,departure},false),ref)
      const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
      assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}) && leavePassenger(s),ref)
      s.target(lugar('Freinet'))
      assert.ok(s.route?.guidedWalk,ref)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),t.get('Freinet').access)<.17,ref)
    }
  })
  check(titulo+'Se conservan los huecos del colegio, Sanidad y Ronda 110 al alejar la cámara',()=>{
    for(const [x,z,i,tipo] of [[787.41,103.72,6,M.decal],[795.345,82.48,6,M.window],
      [845.285,121.415,35,M.rail],[846,82.61,9,M.rail],[858.29,81.38,0,M.decal]]){
      const b=city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.15)
      assert.equal(typeof b?.frentesCentro?.[i],'function',x)
      if(x===858.29){
        const [a,c]=contorno(b)
        const base=(city.land.base(...a)+city.land.base(...c))/2
        const piso=city.blocks.cell(846,82.61).find(v=>Math.hypot(v.cx-846,v.cz-82.61)<.15)
        assert.equal(piso.minHeight,b.height)
        assert.ok(city.land.base(...piso.datum)+piso.minHeight>base+3.4)
      }
      let lejos
      for(const detalle of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>0 && m.count/3<14000,x)
        const materiales=new Set()
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
          materiales.add(m.bytes[j*STRIDE+15])
        }
        assert.ok(materiales.has(tipo),x)
        if(detalle)assert.ok(m.count>lejos,x)
        else lejos=m.count
      }
    }
  })
}
