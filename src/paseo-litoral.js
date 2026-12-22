import { offset, along } from './math.js'
import { alongBeach } from './carmen-plan.js'
import { palmeral } from './paseo-mar.js'
import { districtEntry } from './rincones.js'
import { connectStreet, faceWalk, walkingPath } from './paseos.js'

const west='El Zapillo',east='Nueva Almería'
const frame=o=>(u,v)=>offset(o,u,v,o[2])
const boardwalk=u=>along([1480,1721],[1737,1937],u)
const name='Paseo Marítimo Carmen de Burgos'

// Al definir cada tramo de jardín, conservar sus vértices para
// pavimentarlo. Las aceras existentes y las calzadas se dejan libres.
function shorePath(plan,start){
  const path=walkingPath(start)
  const trail=(width,road,...points)=>{
    const start=path.points.at(-1)
    const previous=plan.trails.find(t=>t.width===width && t.points.at(-1)===start)
    if(previous)previous.points.push(...points)
    else plan.trails.push({width,points:[start,...points]})
    path.leg(road,...points)
  }
  return {...path,trail}
}

function toBeach({leg,trail},plan,local){
  const p=frame(plan.light),q=frame(plan.play)
  leg('Plaza Nuestra Señora de la Luz',p(-4,0),p(-2.66,-2.55),p(0,-3.66),p(2.64,-2.53),p(4,0),p(25,0))
  if(local){
    trail(3.38,'El Zapillo',q(-27,0))
  }else{
    leg('Plaza Nuestra Señora de la Luz',[1588.49,1641.12],p(36,0),[1601.13,1636.23],[1613.4,1645.64],[1617.34,1641.09])
    leg('Calle Hermano Rufino',[1621.83,1645.02],[1625.09,1648.12],[1636.44,1658.78])
    trail(1.92,'Plaza de las Madres de la Plaza de Mayo',q(0,-24.5))
    leg('Plaza de las Madres de la Plaza de Mayo',q(0,-14))
  }
  leg('Plaza de las Madres de la Plaza de Mayo',q(0,0),q(0,26.8))
  if(local){
    trail(2.84,'El Palmeral',q(-6.92,36))
    leg('Avenida de Cabo de Gata',[1580.34,1696.89],[1574.22,1705.17])
    trail(3.19,'Calle de Melilla',[1566.41,1722.39])
    leg('Calle de Melilla',[1562.57,1727.05],[1558.79,1731.53])
    trail(3.19,'El Palmeral',[1556.829,1753.28],[1546.32,1770.97])
    leg('El Palmeral',[1542.43,1770.93])
  }else{
    trail(2.616,'Plaza de las Madres de la Plaza de Mayo',q(-11,28.59),q(-26.9,27.61),[1579.26,1732.2])
    leg('Avenida de Cabo de Gata',[1573.32,1738.86],[1568.44,1746.66])
    leg('El Palmeral',[1563.44,1746.36],[1560.95,1749.36],[1558.36,1752.51],[1549.27,1744.93],[1542.73,1746.99],[1535.99,1753.3],alongBeach(85.26,3.546))
  }
}

function toGarden({leg,trail},plan,local){
  const g=frame(plan.ship)
  if(local){
    leg(name,boardwalk(.474),boardwalk(.711),boardwalk(.927))
    leg('Nueva Almería',[1720.46,1907.11],[1720.67,1901.38],[1724.4,1901.47],[1728.83,1901.5],
      [1728.85,1886.37],[1748.24,1900.58],[1753.55,1894.08],[1758.77,1887.62])
  }else{
    leg(name,...[121,169.592,201.95,225,237,257.52,291.91,324.889,330.67].map(u=>alongBeach(u,u===225 || u===237?2.846:3.546)))
    leg('Playa del Zapillo',[1725.01,1910.02],[1733.21,1902.43],[1736.61,1898.09])
    leg('Avenida de Cabo de Gata',[1740.3,1892.02],[1744.64,1885.24],[1748.618,1880.3])
  }
  trail(2.53,'Jardín de la faluca Almariya',g(-13.938,1.871),g(-10.931,6.278),plan.bow)
}

// Por el interior, desde las plazas circulares hasta el patio de
// palmeras. La avenida del Mediterráneo tiene dos calzadas separadas.
function toPatio(city,garden,patio){
  const q=frame(city.litoral.play),room=city.rooms.get(15)
  const {leg,trail,points,edges}=shorePath(city.litoral,garden.access)
  if(city.survey){
    trail(2.35,garden.description,q(20.64,27.283),q(35.81,27.94),[1635.87,1781.94])
    leg(garden.description,[1641.41,1787.1],[1644.78,1790.24])
    leg('Avenida de Cabo de Gata',[1663.37,1807.36],[1666.19,1805.63],[1671.72,1806.3],[1676.9,1806.27],[1680.53,1810.61])
    leg('Avenida del Mediterráneo',[1686.57,1814.18],[1691.4,1817.04],[1701.25,1820.26],
      [1709.89,1825.45],[1714.68,1826.04],[1720.37,1826.74])
    leg('Plaza de Alfredo Kraus',[1722.71,1836.73],[1727.83,1845.89],[1745.29,1835.24],[1769.66,1833.59],
      room.point(-1.3,40.5),room.point(-25.78,36.27),room.point(-36.891,35.87))
  }else{
    trail(2.82,garden.description,q(13.71,26.67),[1617.85,1696.5])
    trail(2.82,'El Zapillo',[1639.18,1708.72],[1668.7,1715.99])
    leg('Avenida del Mediterráneo',[1675.96,1715.32],[1686.18,1716.187],[1695.87,1713.22],[1703.2,1712.42])
    leg('Nueva Almería',[1707.23,1753.25],[1718.52,1797.6],[1725.85,1797.71],[1734.63,1797.81])
  }
  leg(patio.description,patio.access)
  return {points,edges,onCrossing:city.litoral.onCrossing}
}

function toDoors(city,stern,plaza){
  const plan=city.litoral,g=frame(plan.ship)
  const {leg,trail,points,edges}=shorePath(plan,stern.access)
  const garden='Jardín de la faluca Almariya'
  if(city.survey)trail(2.53,garden,g(-11.154,-12.78),[1764.3,1868.9],[1754.41,1861.02],[1748.59,1859.59])
  else trail(2.53,garden,g(-10,-12.783),[1764.25,1869.64])
  const cross=points.length
  if(city.survey)leg(plaza.description,[1747.19,1849.84],[1745.29,1835.24],[1769.66,1833.59])
  else leg('Avenida de Cabo de Gata',[1765.69,1859.72],[1767.47,1848.27])
  leg(plaza.description,plaza.access)
  connectStreet(city,stern,...points.slice(1,cross+1).reverse())
  connectStreet(city,plaza,...points.slice(cross,-1))
  return {points,edges,onCrossing:plan.onCrossing}
}

export function* connectShore(city){
  const plan=city.litoral
  if(!plan?.harbours || !plan.play)return
  const local=!city.survey
  const start=city.districtViews.get(west),end=city.districtViews.get(east)
  plan.trails=[]
  const path=shorePath(plan,start.access)
  toBeach(path,plan,local)
  const ramp=local?boardwalk(.229):alongBeach(palmeral,3.546)
  path.leg(name,ramp)
  const i=path.points.length-1
  toGarden(path,plan,local)
  const [a]=plan.harbours
  const access=walkingPath(a.access)
  if(local)access.leg('Pasarela de El Palmeral',alongBeach(palmeral,4.1))
  access.leg(name,ramp)
  const coast=plan.coast={points:[...access.points,...path.points.slice(i+1)],
    edges:[...access.edges,...path.edges.slice(i)],onCrossing:plan.onCrossing}
  const g=frame(plan.ship)
  path.trail(2.53,'Jardín de la faluca Almariya',g(3,8.69),end.access)
  const {points,edges}=path
  const walk=plan.walk={points,edges,onCrossing:plan.onCrossing}
  start.parkWalk=end.parkWalk=walk
  connectStreet(city,start)
  connectStreet(city,end)
  for(const view of [...start.angles,...end.angles]){
    if(view.harbour || view.key==='Palmeral' || view.key==='Faluca'){
      view.parkWalk=coast
      if(local && view.access!==a.access)connectStreet(city,view,[1753.55,1894.08],...coast.points.slice(-4,-1))
      else connectStreet(city,view)
    }
  }
  plan.links=[{access:start.access,goal:districtEntry(east),label:'GPS al jardín de la faluca'},
    {access:end.access,goal:districtEntry(west),label:'GPS a la plaza de la Luz'}]
  yield
  const park=start.angles.find(v=>v.key==='Madres'),patio=end.angles.find(v=>v.key==='Patio')
  if(!park || !patio)return
  const inner=plan.patio=toPatio(city,park,patio)
  park.parkWalk=patio.parkWalk=inner
  plan.links.push({access:park.access,goal:districtEntry(east,'Patio'),label:'GPS al patio del Auditorio'},
    {access:patio.access,goal:districtEntry(west,'Madres'),label:'GPS al parque de las Madres'})
  if(local)connectStreet(city,park,[1580.34,1696.89],frame(plan.play)(-6.92,36))
  else connectStreet(city,park)
  if(local)connectStreet(city,patio,[1725.85,1797.71],[1734.63,1797.81])
  else connectStreet(city,patio,[1720.37,1826.74],[1737.36,1820.17])
  yield
  const stern=end.angles.find(v=>v.key==='Popa'),plaza=end.angles.find(v=>v.key==='Plaza')
  if(!stern || !plaza)return
  // Cerrar la vuelta a la nave con una sola banda continua de losas.
  const pathEnd=plan.trails.find(t=>t.points.at(-1)===end.access)
  pathEnd.points.push(g(10.98,7.23),g(12.16,1.32),g(10.44,-3.49),stern.access)
  const doors=plan.doors=toDoors(city,stern,plaza)
  stern.parkWalk=plaza.parkWalk=doors
  plan.links.push({access:stern.access,goal:districtEntry(east,'Plaza'),label:'GPS a la plaza de Alfredo Kraus'},
    {access:plaza.access,goal:districtEntry(east,'Popa'),label:'GPS a la popa de la faluca'})
  yield
}

// El paseo entre los dos embarques comparte el tramo de costa del GPS
// largo. El regreso empieza al desembarcar y termina al pie del otro timón.
export function walkAshore(sim){
  const trip=sim.voyage
  if(!trip?.finish)return false
  sim.interact()
  // Si el mapa importado carece del paseo, el GPS usará el callejero.
  sim.target(districtEntry(trip.from.index?east:west,trip.from.key))
  faceWalk(sim)
  return true
}
