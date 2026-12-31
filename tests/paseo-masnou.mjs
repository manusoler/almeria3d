import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',fin='Demode',ruta='PaseoPubsMasnou'
const vistas=['MasnouOeste','AmarPilates','CincoMentario','GarajeMasnou','MetalMasnou','Escondite','PersianasMasnou','Nala',fin]

export function checkMasnou(check,city,plan){
  const titulo=plan+' · Pubs de Masnou · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva el paseo junto al teatro',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoClasica') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:59,cruces:['Calle Murillo'],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'Se puede llegar desde los veladores y volver por las dos aceras',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'DesayunoLupion'),false))
    if(s.walker.bench)assert.ok(s.interact())
    for(const k of ['CincoMentario','Escondite','Nala','MetalMasnou','AmarPilates','ArcosReal']){
      s.target(districtEntry(barrio,k))
      assert.ok(s.route?.guidedWalk,k)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(k).access)<.17,k)
    }
  })
  check(titulo+'La búsqueda conserva el antiguo Demodé y distingue la entrada del estudio',()=>{
    const antes=[-181.231,244.234]
    assert.equal(savedPremise(city,{p:antes,name:'Demodé Pub'})?.access,grupo.get(fin).access)
    for(const [key,nombre,portal] of [['CincoMentario','5mentario','14'],['AmarPilates','Amar Pilates Club','12'],
      ['MetalMasnou','Metalmorfosis','12'],['Escondite','El Escondite','12'],[fin,'Demodé Pub','5'],[fin,'Nala','5']]){
      const t=addressEntry(city,nombre,antes)?.premise
      assert.equal(t?.arrival?.access,grupo.get(key).access,nombre)
      assert.equal(t.number,portal)
      assert.equal(t.kind==='door',key!=='AmarPilates')
      assert.equal(t.street,'Plaza Masnou')
      assert.equal(city.buildings.filter(b=>[...b.facades?.values()||[]].some(ts=>ts.includes(t))).length,1)
    }
  })
  check(titulo+'Los carteles se leen a corta y larga distancia',()=>{
    for(const [x,z,i] of [[-184.17,226.66,7],[-181.22,251.275,12],[-191.945,250.13,8],[-160.615,226.24,4]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.013)
      assert.equal(typeof b?.frentesCentro?.[i],'function',x+' '+i)
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        let cartel=0
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
          if(m.bytes[j*STRIDE+15]===M.decal)cartel++
        }
        assert.ok(cartel>=20 && m.count/3<14000,x+' '+m.count/3)
      }
    }
  })
}
