import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { contorno, frente } from '../src/levante-arquitectura.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance, offset } from '../src/math.js'
import { Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { shop } from '../src/tiendas.js'
import { walkLevel } from '../src/suelo.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Ciudad Jardín',ruta='PaseoResidencial',fin='Ferrocarril54',calle='Calle Ferrocarril'
export function checkResidencial(check,city,plan){
  const titulo=plan+' · Del 65 al 54 de Ferrocarril · '
  if(!city.survey){
    check(titulo+'El plano aproximado conserva la ruta de la plaza del Tagarete',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoTagarete') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:195,fin,cruces:['Leandro Fernández de Moratín',calle],
    vistas:['Portal67Ferrocarril','Portal69Ferrocarril','ArbolFerrocarril','Residencial',fin]})
  check(titulo+'Los portales se ordenan de oeste a este y se conserva la ficha del supermercado',()=>{
    const s=new Simulation(city)
    const tiendas=[65,67,69,71].map(n=>addressEntry(city,calle+' '+n,[1195,631]))
    for(const [i,t] of tiendas.entries()){
      assert.equal(t?.premise?.number,String(65+2*i))
      assert.ok(!i || tiendas[i-1].access[0]<t.access[0])
      assert.ok(s.visit(t,false) && distance(at(s.walker),t.access)<.15)
    }
    const a=tiendas.at(-1)
    assert.equal(a.premise.title,'El Árbol')
    // Un segundo rótulo genérico asomaría por encima de la banda verde.
    const t=a.premise,w=t.r-t.l
    for(const detalle of [true,false]){
      const propio=new Mesh(),completo=new Mesh()
      t.modelo(propio,t,w,3.8,detalle)
      shop(completo,t,w,3.8,detalle)
      assert.ok(propio.count && completo.count===propio.count)
    }
    assert.equal(savedPremise(city,{p:[1230.085,621.228],name:'El Árbol'}).premise.id,a.premise.id)
    assert.equal(addressEntry(city,calle+' 54',[0,0])?.corner,fin)
    const p=(u,v)=>offset([1136.64,628.49],u,v,Math.atan2(-7.72,99.34))
    paso(city,p(18,.904),p(99.438,.904),true)
  })
  check(titulo+'Los dos paseos anteriores enlazan por Moratín sin perder su propia salida',()=>{
    const s=new Simulation(city)
    assert.ok(activityEntry(s,'PaseoTagarete') && activityEntry(s,'PaseoFerrocarril'))
    assert.ok(s.visit(districtEntry(barrio,'RinconGoloso'),false))
    for(const key of ['TallerVargas','PortalFerrocarril',fin,'PortalTagarete']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      follow(s,s.route.points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),city.vistasBarrio.get(barrio).get(key).access)<.17,key)
    }
  })
  check(titulo+'Los cuatro portales tienen tres peldaños y descansillo, con barandilla a cada lado',()=>{
    const bloques=city.buildings.filter(b=>b.ferrocarril)
    assert.deepEqual(bloques.map(b=>b.ferrocarril.puertas.length),[1,1,2])
    for(const b of bloques){
      const {x,z,yaw}=frente(contorno(b),0)
      for(const u of b.ferrocarril.puertas){
        const p=(v,i=0)=>offset([x,z],u+i,v,yaw)
        paso(city,p(2.746),p(.817),true)
        const alturas=[2.114,1.816,1.512,1.123].map(v=>walkLevel(city,...p(v)))
        for(let i=1;i<alturas.length;i++)assert.ok(Math.abs(alturas[i]-alturas[i-1]-.1215)<.004)
        for(const lado of [-1.619,1.619])assert.ok(city.collision(...p(1,lado),.224))
      }
      const malla=d=>{
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        for(let k=0;k<m.n;k++){
          const i=k*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[i]+f[i+1]+f[i+2]+f[i+5]+f[i+6]))
        }
        return m.count
      }
      assert.ok(malla(false)<malla(true)/2)
    }
  })
}
