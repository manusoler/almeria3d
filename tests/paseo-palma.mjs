import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { along, distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoPalma',fin='Granada56'
const vistas=['Farmaherbo','Diligencia','BazarCentro','Antique','Palma','MiradorGranada','Salvauto','RejasGranada','Fabiola',fin]
export function checkPaseoPalma(check,city,plan){
  const titulo=plan+' · Del anticuario de Granada al paseo de Vilches · '
  const t=city.vistasBarrio.get(barrio)
  const s=new Simulation(city)
  if(!city.survey){
    check(titulo+'El paseo del bulevar se mantiene en el plano aproximado',()=>{
      assert.ok(city.vistasBarrio.get('Plaza de Toros').get('GranadaVilches'))
      assert.ok(activityEntry(s,'PaseoCruz') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:211,
    cruces:['Calle Menguez','Calle Palma','Calle Granada',
      'Calle Huérfanas','Calle Hermanos Oliveros','Calle María Guerrero'],fin,vistas})
  check(titulo+'Se puede llegar a Vilches y bajar por los pares hasta la casa amarilla',()=>{
    assert.ok(s.visit(districtEntry(barrio,'FlorValencia'),false))
    for(const key of ['Antique','GranadaVilches','Salvauto','RejasGranada','Fabiola',fin]){
      const destino=districtEntry(key==='GranadaVilches'?'Plaza de Toros':barrio,key)
      s.target(destino)
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j]
        paso(city,a,b)
        const n=Math.ceil(distance(a,b)/.147)
        for(let i=0;i<=n;i++){
          const r=city.net.surface(...along(a,b,i/n),.334,true)
          if(r?.e.road.name==='Avenida de Vilches')assert.ok(r.e.crossings?.some(d=>Math.abs(d-r.e.len*r.t)<1.55))
        }
      }
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),s.resolve(destino).access)<.17,key)
    }
  })
  check(titulo+'Cada rótulo y el antiguo portal del 72 conducen a su propio hueco',()=>{
    for(const [key,nombre] of [['Diligencia','La Diligencia'],['BazarCentro','Bazar Centro'],['Antique','Antique'],
      ['Salvauto','Salvauto'],['RejasGranada','Calle Granada, 72'],['Fabiola','Fabiola']]){
      const v=t.get(key),a=addressEntry(city,nombre,[0,0])
      assert.equal(a?.name,nombre,key)
      assert.equal(a.access,v.access,key)
      assert.equal(savedPremise(city,{p:a.premise.wall,name:a.name})?.access,v.access,key)
      if(key==='RejasGranada'){
        assert.equal(a.premise.id,3779)
        assert.equal(savedPremise(city,{p:[267.762,-458.891],name:nombre})?.access,v.access)
      }
      assert.ok(a.streetWalk && a.continueOnFoot && city.collision(...a.premise.wall,.29),key)
      const {wall,face,dx,dz,l,r}=a.premise
      assert.ok(distance(wall,face)<.16,key)
      assert.equal(a.face,v.face,key)
      const x=v.face[0]-face[0],z=v.face[1]-face[1]
      assert.ok(Math.abs(dx*z-dz*x)<.001,key)
      const objetivo=key==='Antique'?-.696:key==='Salvauto'?-.642:0
      assert.ok(Math.abs(dx*x+dz*z-objetivo)<.001 && Math.abs(objetivo)<(r-l)/2,key)
    }
  })
  check(titulo+'La gramola, el reloj, las rejas y la moto se simplifican al alejarse',()=>{
    for(const [x,z] of [[244.2,-467.75],[228.21,-446.145],[234.9,-464.59],
      [283.135,-470.24],[272.76,-462.755],[250.435,-477.945],[244.965,-424.535]]){
      const b=city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.11)
      assert.ok(b?.frentesCentro?.some(t=>typeof t==='function'),String(x))
      let lejos
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        let ventana=false
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),b.cx)
          ventana||=[M.window,M.showcase,M.rail].includes(m.bytes[j*STRIDE+15])
        }
        assert.ok(ventana && m.count/3<14000,b.cx+' '+m.count/3)
        if(d)assert.ok(m.count>lejos,b.cx)
        else lejos=m.count
      }
    }
  })
}
