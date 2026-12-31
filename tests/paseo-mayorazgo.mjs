import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { carCollision } from '../src/driving.js'
import { addressEntry, savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { ejeEduardo, enEduardo as p } from '../src/paseo-eduardo.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',fin='EntradaPaloSanto',ruta='PaseoPaloSanto'
const vistas=['HaciaMayorazgo','AntiguoDuende','Oraculo','Independencia','GarajeEduardo',
  'Mayorazgo','PaloSanto','Bibelot',fin]

export function checkMayorazgo(check,city,plan){
  const titulo=plan+' · Del Vértice a la puerta de Palo Santo · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva las actividades de la plaza de los Burros',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoClasica') && !activityEntry(s,ruta))
      assert.ok(!city.vistasBarrio.get(barrio)?.has('PaloSanto'))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:74,cruces:['Calle Eduardo Pérez'],fin,vistas})
  check(titulo+'Los desvíos y los dos pasos unen el tramo nuevo y el antiguo',()=>{
    const s=new Simulation(city)
    assert.ok(s.visit(districtEntry(barrio,'Vertice'),false))
    for(const key of ['Independencia','Oraculo','Mayorazgo',fin,'PubParada']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),points.at(-1))<.17,key)
    }
  })
  check(titulo+'Los rótulos desaparecidos se recuerdan en su número actual',()=>{
    const v=city.vistasBarrio.get(barrio)
    for(const [key,nombre,calle,antes,p,otros] of [
      ['Oraculo','El Oráculo','13','El rincón del Vago',[-196.095,189.595],['Rincón del Vago']],
      ['AntiguoDuende','El Duende','','El Duende',[-184.55,192.58],[]],
      ['PaloSanto','Palo Santo Club','20','Bibelot',[-196.555,179.26],['Bombo Club','Palo Santo']]
    ]){
      const t=addressEntry(city,nombre,p)?.premise
      assert.equal(t?.arrival?.access,v.get(key).access,nombre)
      assert.equal(t.number,calle)
      assert.equal(savedPremise(city,{p,name:antes})?.access,t.arrival.access,antes)
      for(const q of [antes,...otros])assert.equal(addressEntry(city,q,p)?.premise,t,q)
    }
    const casa=addressEntry(city,'Casa del Mayorazgo',[-211,183])
    assert.equal(casa?.access,v.get('Mayorazgo').access)
    assert.equal(casa?.premise.number,'14')
  })
  check(titulo+'La puerta de la antigua sede y el giro de entrada al aparcamiento',()=>{
    const libre=(u,v,a)=>assert.ok(!carCollision(city,...p(u,v),ejeEduardo+a),[u,v,a].join(','))
    const giro=(u,v,r,a)=>{
      for(let i=0;i<=70;i++){
        const yaw=a+i*Math.PI/140
        libre(u-r*Math.cos(yaw),v-r*Math.sin(yaw),yaw)
      }
    }
    giro(51.858,4.981,5.08,Math.PI/2)
    for(let i=5;i<=8.65;i+=.1)libre(56.938,i,Math.PI)
    giro(51.858,8.67,5.08,Math.PI)
    for(let i=51.858;i>38.794;i-=.1)libre(i,13.75,Math.PI*1.5)
    assert.ok(city.collision(...p(45.181,4.841),.35))
    assert.ok(carCollision(city,...p(38.816,16.615),ejeEduardo+Math.PI/2))
    assert.ok(!carCollision(city,...p(46.731,23.04),ejeEduardo))
  })
  check(titulo+'La piedra, los rótulos y los balcones se conservan al alejarse',()=>{
    for(const [x,z,i,luz] of [[-178.5,206.555,10,true],[-198.98,198.8,2,true],
      [-200.775,161.69,2,false],[-222.235,159.195,1,true]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.013)
      assert.equal(typeof b?.frentesCentro?.[i],'function',x+' '+i)
      let lejos
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        let cartel=false
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
          cartel||=m.bytes[j*STRIDE+15]===M.backlit
        }
        assert.ok((!luz || cartel) && m.count/3<14000,x+' '+m.count/3)
        if(d)assert.ok(m.count>lejos,x)
        else lejos=m.count
      }
    }
  })
}
