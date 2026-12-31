import assert from 'node:assert/strict'
import { activityEntry, beginActivity } from '../src/actividades.js'
import { carCollision } from '../src/driving.js'
import { addressEntry } from '../src/map-fronts.js'
import { along, distance, offset } from '../src/math.js'
import { drivingLane, laneCount } from '../src/network.js'
import { districtEntry } from '../src/rincones.js'
import { at, Simulation } from '../src/simulation.js'
import { follow } from './a-pie.mjs'
import { paso } from './aceras-centro.mjs'
import { paseoCapital } from './paseos-capital.mjs'

const barrio='Centro',ruta='PaseoRealSiloy',fin='HaciaLaUnion'
const vistas=['DesdeEva','BlancaReal','BarreraReal','PortonReal','EsquinaInfanta','BalconReal',
  'ArcosReal43','BosqueReal','MiradorReal41','RealLuque','EsquinaSiloy','PortalSiloy',fin]

export function checkRealSiloy(check,city,plan){
  const titulo=plan+' · De Eva a Siloy · '
  if(!city.survey){
    check(titulo+'El plano sencillo conserva la ruta de Trajano a La Clásica',()=>{
      const s=new Simulation(city)
      assert.ok(activityEntry(s,'PaseoClasica') && !activityEntry(s,ruta))
    })
    return
  }
  paseoCapital(check,city,titulo,{barrio,ruta,metros:146,cruces:[],fin,vistas})
  const grupo=city.vistasBarrio.get(barrio)
  check(titulo+'Los impares de Real conducen a la cafetería y a la Unión',()=>{
    for(const n of ['El Bosque Encantado','Bosque Encantado','Calle Real 41']){
      const t=addressEntry(city,n,[-134.18,111.132])?.premise
      assert.equal(t?.arrival?.access,grupo.get('BosqueReal').access,n)
      assert.ok(t.modelo && t.number==='41' && t.street==='Calle Real')
    }
    const s=new Simulation(city)
    assert.ok(beginActivity(s,activityEntry(s,ruta)))
    for(const key of ['PortonReal','Guarapo','EsquinaInfanta','BosqueReal','LaGuacha','EsquinaSiloy',
      'HaciaLaUnion','PlacaUnion','BarreraReal','Beethoven']){
      s.target(districtEntry(barrio,key))
      assert.ok(s.route?.guidedWalk,key)
      if(key==='Guarapo' || key==='LaGuacha')assert.ok(s.route.total<96,key+' '+s.route.total)
      const {points}=s.route
      for(let j=1;j<points.length;j++)paso(city,points[j-1],points[j],true)
      follow(s,points.slice(1))
      assert.ok(distance(at(s.player),grupo.get(key).access)<.17,key)
    }
  })
  check(titulo+'La curva hacia la Unión conserva ambos carriles y el paso por la esquina',()=>{
    const aristas=city.net.edges.filter(e=>e.road.name==='Calle Siloy' && e.a[1]>30 && e.a[1]<89)
    assert.ok(aristas.length>=5)
    for(const e of aristas){
      assert.ok(e.road.oneway && laneCount(e.road)===2)
      const n=Math.ceil(e.len/.268)
      for(const exterior of [false,true])for(let i=0;i<=n;i++){
        const p=offset(along(e.a,e.b,i/n),drivingLane(e.road,exterior),0,e.yaw)
        assert.ok(!carCollision(city,...p,e.yaw),p.join(','))
      }
    }
    const {points}=grupo.get(fin).parkWalk
    for(const p of points.slice(-5)){
      assert.ok(!city.collision(...p,.4))
      assert.ok(!city.net.surface(...p,.39,true))
    }
  })
}
