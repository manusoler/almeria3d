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

const barrio='Plaza de Toros',fin='CelosiaGarajes',ruta='PaseoSilencio'
const vistas=['CancelaSilencio','CasaSilencio','PortonSilencio','EsquinaSilencio','PersianasAcosta','BalconAcosta',
  'AcostaDoce','GeraniosAcosta','PortalAcosta','ChaflanAcosta','CasaOcre','MolduraAcosta','AzoteaAcosta',fin]
export function checkSilencio(check,city,plan){
  const titulo=plan+' · De Silencio a las casas de Acosta · '
  const s=new Simulation(city)
  if(!city.survey){
    check(titulo+'El plano sencillo conserva el campanario y el portón',()=>{
      assert.ok(activityEntry(s,'PaseoIldefonso') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:100,
    cruces:['Calle Acosta','Calle Beata Soledad Torres Acosta'],fin,vistas})
  check(titulo+'Los geranios del 14 enlazan las casas de Vilches con la salida de la Macarena',()=>{
    assert.ok(s.visit(districtEntry(barrio,'CasasVilches'),false))
    for(const key of ['GeraniosAcosta',fin,'PortonMercedes','PortonSilencio']){
      const destino=districtEntry(barrio,key)
      s.target(destino)
      assert.ok(s.route?.guidedWalk,key)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j])
      follow(s,points.slice(1))
      assert.ok(!s.goal && distance(at(s.walker),s.resolve(destino).access)<.17,key)
    }
  })
  check(titulo+'Cada portal da a su calle y se puede recuperar la partida junto al 6 y el 16',()=>{
    const numeros=[65,67,69,6,8,10,12,14,16,18,20,22,24,26]
    for(const [i,n] of numeros.entries()){
      const nombre='Calle '+(n>60?'Silencio':'Acosta')+', '+n
      const t=city.vistasBarrio.get(barrio)?.get(vistas[i])
      const a=addressEntry(city,nombre,[0,0])
      assert.ok(a && t,nombre)
      assert.equal(a.name,nombre)
      assert.equal(a.access,t.access,nombre)
      assert.ok(city.collision(...a.premise.wall,.29),nombre)
      if([6,16,20,22].includes(n)){
        const p=({6:[286.202,-616.594],16:[304.351,-643.522],20:[321.221,-661.69],22:[328.09,-669.083]})[n]
        const name=n===20?'Calle Beata Soledad Torres Acosta, 20':nombre
        assert.equal(savedPremise(city,{p,name})?.access,t.access,nombre)
        assert.ok(distance(a.premise.wall,p)>1)
      }
    }
  })
  check(titulo+'Silencio deja el paso libre y conserva los dos sentidos en un solo carril',()=>{
    const tramo=city.net.edges.find(e=>e.road.name==='Calle Silencio' && e.road.ildefonso && e.len>20)
    assert.ok(tramo)
    assert.equal(tramo.road.lanes,1)
    assert.ok(!tramo.road.oneway && !tramo.road.foot)
    for(const [x,z] of [[282.33,-604.43],[281.52,-607.85],[288.465,-618.175],[303.75,-634.625],
      [307.585,-637.115],[322.625,-660.385],[333.1,-666.625],[339.255,-675.745]]){
      const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1)
      assert.ok(b?.modelo,x)
      let n
      for(const d of [false,true]){
        const m=new Mesh(512)
        drawBuilding(m,b,city,d)
        let hojas=false
        for(let j=0;j<m.n;j++){
          const k=j*STRIDE/4,f=m.floats
          assert.ok(Number.isFinite(f[k]+f[k+1]+f[k+2]),x)
          hojas||=m.bytes[j*STRIDE+15]===M.grass
        }
        assert.ok(m.count/3<5420,x+' '+m.count/3)
        if(x===303.75)assert.equal(hojas,d)
        if(d)assert.ok(m.count>n,x)
        else n=m.count
      }
    }
  })
}
