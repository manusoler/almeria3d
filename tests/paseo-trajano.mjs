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

const barrio='Centro',fin='EvaTrajano',ruta='PaseoTrajano'
const vistas=['EntradaTrajano','Jaatelo','Colada','Jarapa','MiradorTrajano','Carmela','DialTres',
  'RejasTrajano','Charka','PersianasTrajano','RealTrajano','Bodeguilla','Beethoven','BellaCiao','LaLupe',fin]

export function checkTrajano(check,city,plan){
  const titulo=plan+' · De Conde Ofalia a la calle Real · '
  const s=new Simulation(city)
  if(!city.survey){
    check(titulo+'El plano sencillo conserva su propia Trajano y La Clásica',()=>{
      assert.ok(activityEntry(s,'PaseoClasica') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:147,cruces:[],fin,vistas})
  check(titulo+'Desde el teatro al vinilo del Jarapa y hasta Eva sin salir a la calzada',()=>{
    assert.ok(s.visit(districtEntry(barrio,'LaClasica'),false))
    for(const key of ['Jarapa','DialTres','Charka',fin,'Jaatelo']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),points.at(-1))<.17,key)
    }
  })
  check(titulo+'Los locales conservan sus fichas y los discos tienen miradores propios',()=>{
    const vistas=city.vistasBarrio.get(barrio)
    for(const [key,nombre] of [['Colada','La Colada'],['Carmela','Carmela Trajano'],['Charka','La Charka'],
      ['Jaatelo','Jäätelö'],['Beethoven','Beethoven'],['BellaCiao','Bella Ciao Pub'],['LaLupe','La Lupe'],[fin,'Eva']]){
      const v=vistas.get(key),t=city.frontage.find(t=>t.title===nombre && t.arrival?.access===v.access)
      assert.ok(t?.modelo && t.arrival.face===t.face,nombre)
      assert.equal(savedPremise(city,{p:t.wall,name:nombre})?.access,v.access,key)
    }
    const punto=[-99.181,204.909]
    assert.equal(savedPremise(city,{p:punto,name:'La Bodeguila'})?.access,vistas.get('Bodeguilla').access)
    assert.equal(addressEntry(city,'La Bodeguilla',punto)?.premise?.street,'Calle Trajano')
    assert.ok(city.frontage.some(t=>t.title==='Déja Vu' && t.street==='Calle Sócrates'))
    assert.ok(vistas.get('Jarapa').access!==vistas.get('Colada').access)
    assert.ok(vistas.get('DialTres').access!==vistas.get('Carmela').access)
  })
  check(titulo+'Miradores, rejas y bares conservan sus huecos al perder detalle',()=>{
    for(const [x,z,i] of [[-3.4,208.1,1],[-3.4,208.1,2],[-19.27,222.28,7],[-11.4,205.7,4],
      [-28.73,217.19,10],[-24.535,204.82,4],[-32.635,204.575,0],[-35.245,202.185,7],
      [-38.45,217.18,7],[-47.91,202.055,0],[-52.615,195.765,6],[-51.935,224.105,3],
      [-103.69,198.445,0],[-112.72,219.775,8],[-129.805,214.905,10]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1)
      assert.ok(b?.frentesCentro?.[i],x+' '+i)
      let lejos
      for(const d of [false,true]){
        const m=new Mesh()
        drawBuilding(m,b,city,d)
        let hueco=false
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
          hueco||=m.bytes[j*STRIDE+15]===M.window
        }
        assert.ok(hueco && m.count/3<14000,x+' '+m.count/3)
        if(d)assert.ok(m.count>lejos,x)
        else lejos=m.count
      }
    }
  })
}
