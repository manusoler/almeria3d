import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { boardBus, leavePassenger } from '../src/passenger.js'
import { boardingPlaces } from '../src/platforms.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { Traffic } from '../src/traffic.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='El Zapillo',ruta='PaseoIsla',avenida='Avenida Cabo de Gata'

export function checkIsla(check,city,plan){
  const titulo=plan+' · Plaza del Zapillo y La Guinda · '
  if(!city.survey){
    check(titulo+'El plano aproximado mantiene la salida al mar entre las torres',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoZapillo') && !activityEntry(s,ruta))
      assert.ok(city.vistasBarrio.get(barrio).has('TresTorres'))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:172,fin:'Playmar',
    cruces:[avenida,'Calle Costa del Sol'],vistas:['BuzonZapillo','LaGuinda','EscaparateGuinda','IslaCristina','Playmar']})
  check(titulo+'Desde la parada 165 se llega a la pasarela y al escaparate',()=>{
    for(const k of ['EscaparateGuinda','Playmar']){
      const s=new Simulation(city,{traffic:new Traffic(city)})
      const stop=city.transit.find(p=>p.ref===165)
      const lugar=boardingPlaces(city).find(v=>v.platform===stop)
      const departure=stop.departures.find(d=>d.line===18)
      assert.ok(departure && s.visit({...lugar,departure},false))
      const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
      assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}) && leavePassenger(s))
      s.target(districtEntry(barrio,k))
      assert.ok(s.route?.guidedWalk,k)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),city.vistasBarrio.get(barrio).get(k).access)<.17,k)
    }
  })
  check(titulo+'Las dos aceras quedan libres y las direcciones guardadas siguen en su portal',()=>{
    const s=new Simulation(city)
    for(const n of [157,168,170,172,174]){
      const t=city.frontage.find(t=>t.number===String(n) && t.street===avenida)
      assert.ok(t?.arrival && t.anterior,n)
      const a=savedPremise(city,{name:t.anterior.nombre,p:t.anterior.p})
      assert.ok(a && distance(a.access,t.arrival.access)<.01,n)
      assert.ok(!city.collision(...t.arrival.access,.38) && !city.net.surface(...t.arrival.access,.34,true),n)
      assert.ok(city.buildingAt(...t.wall,.04),n)
      const consulta=addressEntry(city,avenida+' '+n,[1353,1532])
      assert.ok(consulta && s.visit(consulta,false),n)
      assert.ok(distance(at(s.walker),t.arrival.access)<.17,n)
    }
    const local=addressEntry(city,'La Guinda',[0,0])
    assert.ok(local && s.visit(local,false) && distance(at(s.walker),city.vistasBarrio.get(barrio).get('EscaparateGuinda').access)<.17)
    const p=(u,v)=>offset([1363.37,1544.1],u,v,.72453248)
    paso(city,p(.7,-1.272),p(66.87,-1.272),true)
    paso(city,p(5.261,14.064),p(65.491,14.064),true)
  })
  check(titulo+'Las seis casas comparten parcela y reducen el detalle a distancia',()=>{
    const t=city.frontage.find(t=>t.title==='Pastelería La Guinda')
    const b=city.buildingAt(...t.wall,.078)
    assert.ok(b.modelo)
    for(const detalle of [false,true]){
      const m=new Mesh()
      drawBuilding(m,b,city,detalle)
      const materiales=new Set()
      assert.ok(m.count>0 && m.count/3<(detalle?5100:350))
      for(let j=0;j<m.n;j++){
        const i=j*STRIDE/4,f=m.floats
        assert.ok(Number.isFinite(f[i]+f[i+1]+f[i+2]+f[i+5]+f[i+6]))
        materiales.add(m.bytes[j*STRIDE+15])
      }
      assert.ok(materiales.has(M.decal) && materiales.has(M.tile))
      assert.equal(materiales.has(M.porcelain),detalle)
    }
  })
}
