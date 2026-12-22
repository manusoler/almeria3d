import { inside, offset } from './math.js'
import { reserveCrossings } from './cruces.js'

// El eje U de las plazas del Zapillo sigue las fachadas. En el plano
// aproximado se conservan las vías y se reservan los solares libres.
const light=[1554,1611,.631],play=[1614.4,1662,.631]
const localLawn=[[1742,1865],[1834,1880],[1839,1934],[1821,1928],[1766,1895],[1743,1877]]
export function localCoast(polygon){
  const block=(origin,w,d)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,z])=>offset(origin,x,z,origin[2]))
  polygon('plaza',block(light,33,26))
  polygon('park',block(play,32,28))
  polygon('park',localLawn)
  polygon('plaza',[[1610,1686],[1672,1700],[1674,1719],[1637,1718],[1612,1703]])
  polygon('plaza',[[1511,1583],[1517,1575],[1531,1574],[1542,1581],[1532,1598]])
  // Los pasos de la avenida y la calle de Melilla llegan a la arena.
  polygon('plaza',[[1569,1670],[1599,1692],[1596,1766],[1553,1749]])
  polygon('plaza',[[1553,1728],[1596,1764],[1592,1808],[1547,1770]])
}

export function shorePlan(city){
  const {map,land}=city,local=map.source==='local'
  if(!city.survey && !local)return
  const site=(x,z)=>map.areas.find(a=>a.kind==='park' && a.points.some(([u,v])=>Math.abs(u-x)+Math.abs(v-z)<.27))
  const plan={fountains:[]},crossings=[]
  if(local || site(1551.44,1600) && site(1579.92,1645.5)){
    plan.light=local?light:[1565.25,1620.21,.735]
    const [x,z,a]=plan.light
    land.platform(x,z,3.8,3.8,a,4.7)
    if(!local)crossings.push([1588.49,1641.12],[1621.83,1645.02])
  }
  if(local || site(1600.97,1750.09) && site(1631.25,1716.83)){
    plan.play=local?play:[1622.1,1729.5,.724]
    const [x,z,a]=plan.play
    const centre=offset([x,z],-13.25,-14,a)
    land.platform(...centre,8.3,8.3,a,3.61)
    if(local)crossings.push([1580.34,1696.89],[1562.57,1727.05],[1542.43,1770.93],[1675.96,1715.32],[1695.87,1713.22],[1725.85,1797.71])
    else crossings.push([1573.32,1738.86],[1560.95,1749.36],[1542.05,1747.12],[1641.41,1787.1],[1686.57,1814.18],[1714.68,1826.04])
  }
  const lawn=local?localLawn:site(1738.76,1862.91)?.points
  if(lawn){
    plan.lawn=lawn
    plan.ship=local?[1790.7,1895,.261]:[1788.9,1884,-.038]
    const [x,z,a]=plan.ship
    land.platform(x,z,10.38,4.16,a,4)
    plan.bow=offset(plan.ship,-8.57,6.604,a)
    plan.garden=offset(plan.ship,7.46,13.269,a)
    plan.entrances=[plan.bow,plan.garden]
    if(local)crossings.push([1724.4,1901.47],[1753.55,1894.08],[1765.69,1859.72])
    else crossings.push([1733.21,1902.43],[1740.3,1892.02],[1744.64,1885.24],[1747.19,1849.84])
  }
  if(crossings.length)reserveCrossings(plan,city.net,crossings)
  return plan
}

// Los macizos y las filas de palmeras se plantan junto al pavimento.
// El resto del arbolado conserva su posición en la cartografía.
export function coastalGardens(plan,x,z){
  if(!plan || x<1490 || x>1850 || z<1560 || z>1940)return false
  if(plan.lawn && z>1851 && inside(x,z,plan.lawn) &&
    (Math.abs(plan.ship[1]-z)<18 || x<1771 && z>1878))return true
  const within=(o,w,d)=>{
    if(!o || Math.abs(x-o[0])>52 || Math.abs(z-o[1])>52)return false
    const [u,v]=offset([0,0],x-o[0],z-o[1],-o[2])
    return Math.abs(u)<w && Math.abs(v)<d
  }
  return within(plan.light,27.67,22.17) || within(plan.play,26.8,26.5) ||
    plan.ship && x>1714 && x<1752 && z>1738 && z<1827
}
