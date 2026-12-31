import { parqueLocal } from './andarax-plan.js'
import { along, distance, offset } from './math.js'
import { districtEntry } from './rincones.js'
import { aceraBizet } from './vega-plan.js'
import { canApproach, connectStreet, faceWalk, walkingPath } from './paseos.js'

// Los tramos entre cruces discurren por las aceras. Las calzadas se
// cruzan por los pasos existentes o los reservados en vega-plan.
function toCinema({leg,trails},local,end){
  if(local){
    leg('Plaza de Bizet',[1877.97,707.45],[1860.88,707.73],[1864.29,725.95],[1835.44,727.32],[1826.91,730.17])
    leg('Cortijo Grande',...aceraBizet,[1794.75,767.93],[1794.61,776.51])
    leg('Camino del Jaúl',[1790.67,788.78])
    const path=[[1795.53,800.38],[1790.6,823.52],[1768.56,859.74],[1740.37,888.87]]
    trails.push(path)
    leg('Paseo de Cortijo Grande',...path)
    const entrance=[[1743.48,909.74],[1738.32,939.18],[1736,960]]
    trails.push(entrance)
    leg('Calle de Antonio Muñoz Zamora',entrance[0])
    leg('Parque de las Familias',...entrance.slice(1),[1723,1090],[1708.25,1090],end)
  }else{
    leg('Plaza de Bizet',[2006,693.4],[2020.51,699.45],[2033.3,701.15],[2046.58,696.54],[2048.29,706.92],
      [2031.33,721.63],[2012.1,733.34],[1989.87,743.35],[1933.96,761.4],[1934.84,781.88])
    leg('Calle Ángel Gómez Fuentes',[1936.35,794.82],[1903.72,798.64],[1898.34,800.16],[1897.96,806.48])
    leg('Calle Ravel',[1886.21,803.66],[1881.57,816.91],[1872.32,856.39],[1868.54,872.1])
    leg('Calle Antonio Muñoz Zamora',[1864.75,872.76],[1852.66,874.87],[1851.97,877.21],[1849.31,877.62],
      [1845.41,878.27],[1843.4,878.43],[1841.85,878.31],[1837.42,877.88],[1839.91,894.62],[1828.16,895.62],
      [1821.69,900.25],[1818.25,911.44],[1811.86,919.77])
    leg('Calle Argentinita',[1803.27,927.62],[1802.58,937.16],[1802.15,949.87],[1789.42,951.86],[1782.91,955.35])
    leg('Parque de las Familias',[1779.16,966.25],[1774.9,978.05],[1767.29,990.55],[1761.42,1001.56],
      [1749.21,1004.55],end)
  }
  return true
}

function toLake({leg,trails,points},city,temple,end){
  if(city.map.source==='local'){
    const gate=[points[0],[3046.59,1979]]
    trails.push(gate)
    // La entrada sur enlaza también aquí. Mantener un punto intermedio
    // en las dos rectas de más de cien metros hasta las buganvillas.
    const [a,b,c,d,e]=parqueLocal
    leg('Parque del Andarax',gate[1],a,along(a,b,.5),b,along(b,c,.5),c)
    leg('Orilla sur',d,e,end)
    return true
  }
  if(!temple)return false
  // Aprovechar la red de senderos del parque. El ramal de tierra une
  // los caminos junto al recinto sur sin seguir el carril bici.
  const path=[[2999.25,2471.94],[2995.31,2466.5],[2987.33,2458.35],[2980.36,2451.84],[2979.79,2450.2]]
  const section=(start,finish,name)=>{
    const part=city.net.route(start,finish,false)
    if(!part || part.edges.some(e=>!e.road.foot || e.road.hw==='cycleway'))return false
    leg(name,...part.points)
    return true
  }
  if(!section(points[0],path[0],'Parque del Andarax'))return false
  trails.push(path)
  leg('Sendero del Andarax',...path.slice(1,-1))
  const via=[path.at(-1),[3044.89,2369.27],[3034.53,2054.7],[2990.43,2018.54],temple.access]
  for(let i=1;i<via.length;i++){
    if(!section(via[i-1],via[i],i===via.length-1?'Templete de Música':'Sendero del Andarax'))return false
  }
  leg('Templete de Música',temple.access,[3028.38,1670.41],[3029.96,1663.83],[3029.76,1656.38],[3024.78,1650.28],[3019.64,1643.31])
  leg('Orilla sur',[3020.71,1620.09],[3020.04,1610.39],[3019.87,1607.89],[3026.06,1595.01],[3019.65,1577.64],end)
  return true
}

// Desde la plaza se atraviesan las dos puertas del recinto bajo los
// toldos. En los jardines ambos itinerarios rodean el arriate central.
function toGardens(city,start,end){
  const {play,avenue}=city.vega
  const p=(u,v)=>offset(play,u,v,play[2])
  const [a,b]=avenue[1],centre=along(a,b,.5),yaw=Math.atan2(b[1]-a[1],b[0]-a[0])
  const g=(u,v)=>offset(centre,u,v,yaw)
  const {points,edges,leg}=walkingPath(start)
  leg('Plaza de Bizet',p(-7,-6),p(-3,-6),p(3,-6),p(6.81,-6),p(6.74,-4.36))
  if(city.map.source==='local'){
    leg('Plaza de Bizet',[1860,679.1],[1860.88,707.73],[1877.97,707.45],[1903.89,706.94],[1906.34,716.61])
    leg('Cortijo Grande',[1915.36,716.79],[1915.09,731.92],[1936.53,732.68],[1952.76,731.64])
    leg('Avenida de la Vega de Acá',[1951.5,746.21],[1947.37,752.39],[1947.34,769.34],[1948.1,789.3],
      [1947.58,818.91],[1946.68,823.92],[1945.53,850.35],[1944.92,862.15],[1939.85,865.71])
    leg('Calle de Antonio Muñoz Zamora',[1941.33,884.28],[1943.89,886.51])
    leg('Avenida de la Vega de Acá',[1943.89,1097],[1944.5,1105.68],[1963.24,1108.03])
    leg('Jardines de la Legión Española',...avenue[0],a,g(-7,0),g(-4.64,4),end)
  }else{
    leg('Plaza de Bizet',[2121.96,742.9],[2129,751],[2130.59,756.61])
    leg('Calle Ángel Gómez Fuentes',[2132.12,768.11],[2136.84,768.49])
    leg('Calle Miguel de Molina',[2136.72,789.31],[2139.87,818.76],[2141.37,836.11],[2137.21,837.53])
    leg('Calle Antonio Muñoz Zamora',[2139.83,856.81],[2140.41,863.43],[2142.37,867.16])
    leg('Calle Miguel de Molina',[2145.52,910.28],[2148.24,940.06],[2142.23,941.64])
    leg('Calle Francisco Rabal',[2144.11,956.64],[2149.58,957.56])
    leg('Calle Miguel de Molina',[2151.23,983.83],[2155.18,1033.5],[2158.63,1084.67])
    leg('Calle Adolfo Marsillach',[2109.58,1091.22],[2096.44,1092.87],[2098.11,1104.47])
    leg('Jardines de la Legión Española',g(.248*distance(a,b),0),g(8,0),g(5.58,3.8),g(2.4,6),end)
  }
  return {points,edges,onCrossing:city.vega.onCrossing}
}

export function* connectVega(city){
  if(!city.vega)return
  const links=city.vega.links=[]
  const local=city.map.source==='local'
  const start=city.districtViews?.get('Cortijo Grande'),end=city.districtViews?.get('Vega de Acá')
  if(start && end){
    const walk=toGardens(city,start.access,end.access)
    city.vega.walk=start.parkWalk=end.parkWalk=walk
    if(local){
      connectStreet(city,start)
      connectStreet(city,end,[2145.8,1147])
    }else{
      const {play}=city.vega
      connectStreet(city,start,[2034.44,635.84],[2039.29,642.7],offset(play,-6.721,-15.86,play[2]))
      connectStreet(city,end)
    }
    links.push({access:start.access,goal:districtEntry('Vega de Acá'),label:'GPS a los jardines'},
      {access:end.access,goal:districtEntry('Cortijo Grande'),label:'GPS a la plaza de Bizet'})
    yield
  }
  for(const course of city.courses||[]){
    const district=course.long?'Vega de Acá':'Cortijo Grande'
    const views=city.districtViews.get(district)?.angles
    const end=views?.find(v=>v.key===(course.long?'Orilla':'Cine'))
    if(!end)continue
    const path={...walkingPath(course.access),trails:[]}
    const ok=course.long?toLake(path,city,views.find(v=>v.key==='Templete'),end.access):
      toCinema(path,local,end.access)
    if(!ok)continue
    const {points,edges,trails}=path
    const walk=course.walk={points,edges,trails,from:districtEntry(district,'Canino'),
      to:districtEntry(district,end.key),onCrossing:city.vega.onCrossing}
    links.push({access:end.access,goal:walk.from,label:'GPS hasta '+course.dog})
    const gate=views.find(v=>v.key==='Canino')
    if(course.long)connectStreet(city,gate)
    else if(local)connectStreet(city,gate,[1864.29,725.95],[1860.88,707.73],[1877.97,707.45])
    else connectStreet(city,gate,[1996.4,686.5],[2006,693.4])
    connectStreet(city,end)
    end.parkWalk=gate.parkWalk=walk
    const game=views.find(v=>v.key==='Agility')
    game.parkWalk=walk
    game.streetWalk=gate.streetWalk
    const bars=views.find(v=>v.key==='Dominadas')
    if(bars)bars.streetGate=gate.streetWalk?.points[0]
    yield
  }
}

export function nearbyWalk(sim){
  if(sim.weighing?.finished)return sim.weighing.scale.salida || sim.city.quemadero?.links?.[0]
  if(sim.goal || !canApproach(sim))return
  const p=[sim.walker.x,sim.walker.z]
  const close=link=>distance(p,link.access)<2.2
  return sim.city.vega?.links?.find(close) || sim.city.litoral?.links?.find(close) ||
    sim.city.nueva?.links?.find(close) || sim.city.quemadero?.links?.find(close) ||
    sim.city.enlacesBarrio?.find(close)
}

export function followPark(sim){
  const goal=sim.agility?.course.walk?.to || sim.nearbyWalk?.goal
  if(!goal)return false
  sim.target(goal)
  faceWalk(sim)
  return true
}
