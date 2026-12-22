import { along, heading, nearest, offset } from './math.js'
import { makeRoute } from './network.js'
import { districtEntry } from './rincones.js'

// Los tramos se guardan en sentido San Luis → La Loma. Al dar la vuelta
// se invierten tanto las coordenadas como los nombres de las maniobras.
export function connectParks(city){
  const plan=city.birdWalk
  if(!plan?.crossings)return
  const stop=name=>city.districtViews?.get(name)?.angles.find(v=>v.seat?.bars)
  const metal=stop('San Luis'),wood=stop('La Loma')
  if(!metal||!wood)return
  const local=city.map.source==='local'
  const {square,garden:{origin}}=plan
  const a=(u,v)=>offset(square,u,v,square[2])
  const b=(u,v)=>offset(origin,u,v,origin[2])
  const points=[metal.access],edges=[]
  const leg=(name,...path)=>{
    const road={name}
    for(const p of path){
      points.push(p)
      edges.push({road})
    }
  }
  if(local){
    leg('Plaza de la Libertad',a(6,0),a(24.11,.1),a(24.38,14.4),[1508.23,-966.4],[1510,-961])
    leg('Avenida del Mediterráneo',[1525,-958.64],[1530,-956.3],[1542,-954.2])
    leg('Calle Perdiz',[1550,-953.42],[1562.76,-953.92],[1563.7,-952.58],[1575,-952.97],
      [1589.21,-954.17],[1597,-955.53],[1614.14,-956.23],[1614.63,-944.88])
    leg('Travesía de San Luis',[1628.7,-945.7])
    leg('Calle Perdiz',[1635.12,-945.34],[1641,-945.1],[1658.2,-944.28],[1661,-943.08],
      [1681,-941.91],[1699.33,-941.25])
    leg('Parque de la calle Grecia',[1700.6,-931.28],b(-16.62,0),b(-8,0),b(7,0),b(11,0),b(14,.29),wood.access)
  }else{
    leg('Plaza de la Libertad',a(6.39,0),a(25.72,.14),[1438.1,-976.72])
    leg('Calle Mirlo',[1439.2,-989.14],[1454.03,-988.26],[1517.24,-982.98],[1528.89,-982.63])
    leg('Avenida del Mediterráneo',[1531.7,-995.7],[1565.91,-992.46],[1564.97,-984.65])
    leg('Calle Perdiz',[1568.24,-981.91],[1589.83,-982.75],[1612.57,-983.19],[1626.44,-983.54],
      [1634.8,-984.51],[1644.8,-985.34],[1698.2,-977.55],[1703.96,-977.17],[1714.11,-976.09],[1758.91,-974.24])
    leg('Calle Grecia',[1759.84,-987.75],[1772.88,-987.22],[1772,-969.17])
    leg('Parque de la calle Grecia',b(-17.18,-34.9),b(-16.4,11.44),b(-15.56,37.88),
      b(-12.36,37.88),b(-3.1,32.46),wood.access)
  }
  Object.assign(plan,{points,edges,metal,wood})
}

// Una partida recuperada puede empezar en medio del paseo. Enganchar
// la acera solo si se puede llegar a pie desde la posición guardada.
export function birdRoute(city,start,place){
  const walk=city.birdWalk
  if(!walk?.points || !place?.seat?.bars)return
  const reverse=place.seat===walk.metal.seat
  if(!reverse && place.seat!==walk.wood.seat)return
  const points=reverse?[...walk.points].reverse():walk.points
  const edges=reverse?[...walk.edges].reverse():walk.edges
  let best=4.2,join,index
  for(let i=0;i<edges.length;i++){
    const {x,z,d}=nearest(...start,points[i],points[i+1])
    if(d>=best)continue
    best=d
    join=[x,z]
    index=i
  }
  if(!join)return
  for(let d=.15;d<best;d+=.15)if(city.collision(...along(start,join,d/best),.32))return
  const route=makeRoute([start,join,...points.slice(index+1)],false,[edges[index],...edges.slice(index)])
  route.birdWalk=true
  return route
}

export function followMusic(sim){
  if(!sim.music || !sim.city.birdWalk?.points)return
  const toPark=sim.music.tone==='metal'
  const goal=toPark?districtEntry('La Loma','Xilofono'):districtEntry('San Luis','Metalofono')
  sim.interact()
  sim.target(goal)
  if(sim.route?.birdWalk){
    const [a,b]=sim.route.points
    sim.camera.yaw=heading(a,b)
    sim.camera.pitch=.124
  }
  return true
}
