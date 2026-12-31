import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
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

const barrio='Nueva Andalucía',ruta='PaseoAzcona',fin='Zeus'
const vistas=['BusAzcona','ArcoAzcona','PatioAzcona','Bachillerato','BusHita','SalvadorRueda','SantiagoHita','FarmaciaHita','AutoHita']
const lugar=k=>districtEntry(barrio,k)

export function checkAzcona(check,city,plan){
  const titulo=plan+' · Del Azcona al Roypa · ',t=city.vistasBarrio.get(barrio)
  if(!city.survey){
    check(titulo+'El plano aproximado conserva los patios de Cubillas',()=>{
      assert.ok(t.has('ChurrosRoypa') && vistas.every(k=>!t.has(k)))
      assert.ok(!activityEntry(new Simulation(city),ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:485,cruces:[''],fin,vistas})
  check(titulo+'Dos cancelas, dos alas del instituto y el acceso original de Padre Méndez',()=>{
    for(const nombre of ['Policía José Rueda Alcaraz 1','Poeta Fernando Herrera'])
      assert.equal(addressEntry(city,nombre,[0,0])?.corner,'PatioAzcona',nombre)
    const v=t.get('PatioAzcona'),anexo=t.get('Bachillerato')
    assert.deepEqual(t.get('ArcoAzcona').access,city.entrances.get(46).access)
    assert.ok(city.collision(...v.face,.32) && city.collision(...along(anexo.access,anexo.face,.106),.32))
    for(const q of [[1416,-50],[1413,-11]])assert.ok(city.collision(...q,.33),q)
    const s=new Simulation(city)
    assert.ok(s.visit(lugar(fin),false))
    s.target(lugar('ChurrosRoypa'))
    const r=s.route
    assert.ok(r?.guidedWalk && r.total<19)
    for(let j=1;j<r.points.length;j++)paso(city,r.points[j-1],r.points[j],true)
    follow(s,r.points.slice(1))
    assert.ok(!s.goal && distance(at(s.walker),t.get('ChurrosRoypa').access)<.17)
  })
  check(titulo+'Desde las paradas 55 y 72 hasta la tapia roja',()=>{
    for(const ref of [55,72]){
      const s=new Simulation(city,{traffic:new Traffic(city)})
      const stop=city.transit.find(p=>p.ref===ref),v=boardingPlaces(city).find(p=>p.platform===stop)
      const departure=stop.departures.find(d=>d.line===5)
      assert.ok(departure && s.visit({...v,departure},false),ref)
      const vehicle=s.traffic.cars.find(o=>o.bus && o.invited && o.lastStop===stop)
      assert.ok(vehicle && boardBus(s,{stop,departure,vehicle}) && leavePassenger(s),ref)
      s.traffic.enabled=false
      s.target(lugar('PatioAzcona'))
      assert.ok(s.route?.guidedWalk,ref)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),t.get('PatioAzcona').access)<.17,ref)
    }
  })
  check(titulo+'La fachada conserva las ventanas, los rótulos y la numeración de Arcipreste',()=>{
    for(const [x,z,i,nombre,n] of [[1302.87,-73.075,0,'BBVA',2],[1327.96,-76.825,3,'Bogas Garrido',16],
      [1353.835,-80.875,3,'Los Ángeles',20],[1402.67,-84.51,2]]){
      const b=city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.15)
      assert.equal(typeof b?.frentesCentro?.[i],'function',x)
      if(nombre){
        const t=b.facades.get(i)?.find(t=>t.title===nombre)
        assert.ok(t?.modelo && t.street==='Calle Arcipreste de Hita' && t.number===String(n),nombre)
        const ficha=addressEntry(city,'Arcipreste de Hita '+n,[1300,-108])
        assert.equal(ficha?.premise?.id,t.id,nombre)
        assert.ok(ficha.streetWalk && ficha.continueOnFoot && !city.net.surface(...ficha.access,.34,true),nombre)
        assert.equal(savedPremise(city,{p:t.wall,name:ficha.name})?.premise?.id,t.id,nombre)
      }
      let lejos
      for(const detalle of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,detalle)
        assert.ok(m.count>0 && m.count/3<7600,x)
        const materiales=new Set()
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
          materiales.add(m.bytes[j*STRIDE+15])
        }
        assert.ok(materiales.has(M.window) && materiales.has(nombre?M.backlit:M.rail),x)
        if(detalle)assert.ok(m.count>lejos,x)
        else lejos=m.count
      }
    }
  })
}
