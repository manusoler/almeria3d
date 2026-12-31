import assert from 'node:assert/strict'
import { activityEntry } from '../src/actividades.js'
import { drawBuilding } from '../src/buildings.js'
import { savedPremise } from '../src/map-fronts.js'
import { distance } from '../src/math.js'
import { M, Mesh, STRIDE } from '../src/mesh.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Casco histórico',ruta='PaseoJover',fin='JoverDefensa'
const vistas=['Balcazar','CasaGrande','EsquinaReina','CuatroJover','HaciaSanJuan',
  'SienaPoniente','NewSiena','VeintiochoJover','HuertaJuan',fin]
const cruces=['Calle Atarazanas','Calle Alborán','Calle San Juan','Calle Pedro Jover','Calle Chafrinas','Calle General Luque']

export function checkJover(check,city,plan){
  const titulo=plan+' · Desde la esquina de la Reina hasta la Misericordia · '
  const s=new Simulation(city)
  if(!city.survey){
    check(titulo+'El plano sencillo conserva los accesos del Hospital y de Defensa',()=>{
      assert.ok(!activityEntry(s,ruta) && activityEntry(s,'PaseoHospital') && activityEntry(s,'PaseoMisericordia'))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:332,cruces,fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'Desde el museo a la farmacia, al bar y al portón sin salir del recorrido',()=>{
    assert.ok(s.visit(districtEntry(barrio,'Murec'),false))
    for(const key of ['Balcazar','NewSiena','PortalDefensa']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      for(let j=1;j<s.route.points.length;j++)paso(city,s.route.points[j-1],s.route.points[j])
      follow(s,s.route.points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(key).access)<.17,key)
    }
  })
  check(titulo+'De la ermita de San Antón al patio del MUREC por el cuartel y vuelta',()=>{
    const ermita=districtEntry('La Hoya','SanAnton')
    const patio=districtEntry(barrio,'PatioHospital')
    assert.ok(s.visit(ermita,false))
    for(const [sitio,punto] of [[patio,grupo.get('PatioHospital')],[ermita,city.vistasBarrio.get('La Hoya').get('SanAnton')]]){
      s.target(sitio)
      const r=s.route
      assert.ok(r?.guidedWalk)
      // Al seguir de largo no se hace el desvío de cinco metros hasta
      // el umbral. Los dos paseos se juntan frente al portón del cuartel.
      const frente=grupo.get('PortalDefensa').parkWalk.points.at(-2)
      assert.ok(r.points.some(p=>distance(p,frente)<.17))
      for(const key of ['NewSiena','Balcazar']){
        const entrada=grupo.get(key)
        assert.ok(r.points.some(p=>distance(p,entrada.access)<.17),key)
      }
      for(let j=1;j<r.points.length;j++)paso(city,r.points[j-1],r.points[j])
      follow(s,r.points.slice(1))
      assert.ok(distance(at(s.player),punto.access)<.17)
    }
  })
  check(titulo+'El buscador y la partida guardada apuntan a la puerta del local',()=>{
    for(const [key,nombre,calle] of [['Balcazar','Farmacia Balcázar García','Calle de la Reina'],['NewSiena','Bar New Siena','Calle Pedro Jover']]){
      const t=city.frontage.find(t=>t.title===nombre && t.arrival?.access===grupo.get(key).access)
      assert.ok(t?.modelo && t.street===calle && t.arrival.face===t.face,nombre)
      assert.equal(savedPremise(city,{p:t.wall,name:nombre})?.access,t.arrival.access,key)
    }
  })
  check(titulo+'Los cinco frentes y sus esquinas conservan los vanos de cerca y de lejos',()=>{
    for(const [x,z,...lados] of [[-476.695,290.505,4,5],[-456.38,268.58,0,1],[-472.245,267.645,0],
      [-598.965,215.68,3,4],[-610.735,215.635,2]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1)
      for(const i of lados)assert.ok(b?.frentesCentro?.[i],x+' '+i)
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
