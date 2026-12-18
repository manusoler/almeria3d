import { TAU } from './math.js'

// Positions for the ten blocks between the shopping centre, the stadium
// approach and the east side of Avenida del Mediterráneo. A metric local
// reconstruction keeps the entrances, pedestrian lanes and buildings aligned.
export const trivium1=[2037,-137,.087]
export const trivium2=[1947,-113,.059]
export const bahia=[1726,-289,.063]
export const florido=[1569,-41,1.591]
export const azana=[2014,-348]
export const minerals=[1968,46]
export const eastPlaces=[
  ['Torres Trivium I',2037,-137,'plaza',[1995,-23],[2025,-106],-.154,[1982,-36]],
  ['Torres Trivium II',1947,-113,'plaza',[1911,-3],[1947,-52],-.216,[1906,-22]],
  ['IES Bahía de Almería',1726,-289,'plaza',[1665,-267],[1690,-265],-.064,[1668,-266]],
  ['Calle Manuel Azaña',1657,-367,'pin',[1647,-363.7],[1875,-345],.027,[1647,-366]],
  ['Complejo Deportivo Rafael Florido',1588,-39,'stadium',[1516,-44],[1570,-41],.012,[1487,-52]],
  ['Parque del Diezmo',1545,-176,'palm',[1536,-126],[1552,-142],.02,[1487,-115]]
]
export const eastPlots=[
  {id:'trivium1',x:2037,z:-137,rx:41,rz:62},
  {id:'trivium2',x:1947,z:-113,rx:24,rz:76},
  {id:'bahia',x:1726,z:-289,rx:48,rz:62},
  {id:'florido',x:1588,z:-39,rx:72,rz:54},
  {id:'diezmo',x:1552,z:-145,rx:49,rz:40}
]

export function rotary(way,round,pos,radius,w,name=''){
  const [x,z]=pos
  const p=Array.from({length:33},(_,i)=>[x+radius*Math.cos(i*TAU/32),z-radius*Math.sin(i*TAU/32)])
  p[32]=p[0]
  way(name,p,w,{junction:'roundabout',lanes:2,highway:'secondary'})
  round(x,z,radius-w*.5-.414,'park')
  return p
}

// The old railway flyover has been replaced by a level avenue. The side
// roads end before Montserrat. The north side of the new roundabout has
// separate entries for Elio Antonio de Nebrija and the two main carriageways.
export function mediterraneoAxis({way,walk,polygon,round,sirena}){
  const florido=rotary(way,round,[1476,46],18.719,8.802)
  const sierra=rotary(way,round,[1494,324],25.491,9.102)
  const lentisco=rotary(way,round,[1523,561],11.5,9)
  const familias=rotary(way,round,[1587,918],24.35,9.34)
  const jaul=rotary(way,round,[1656,1436],24.81,9.677)
  const names='Avenida del Mediterráneo'
  const main={highway:'primary',lanes:2,oneway:'yes','parking:both':'no',maxspeed:'50'}
  const service={highway:'service',lanes:1,oneway:'yes','parking:both':'no',maxspeed:'30'}
  const bike={'cycleway:right':'track'}
  // Measure the split from the centre of each island. Always enter from
  // the right so a GPS turn follows the one-way arc between the two mouths.
  const link=(points,south,north,track=false)=>{
    const lanes=[-1,1].map(s=>points.map(([x,z,w=10],i)=>{
      if(south && !i)return south[8-s*(south===lentisco?4:2)]
      if(north && i===points.length-1)return north[24+s*(north===lentisco?4:2)]
      const a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)]
      const d=Math.hypot(a[0]-b[0],a[1]-b[1])
      return [x+s*(a[1]-b[1])*w/d,z+s*(b[0]-a[0])*w/d]
    }))
    way(names,lanes[0].slice().reverse(),8.722,track?{...main,...bike}:main)
    way(names,lanes[1],8.722,main)
    polygon('park',lanes[0].concat(lanes[1].slice().reverse()))
    return lanes
  }
  link([[1699,1853],[1690,1755],[1673,1591],[1656,1436]],sirena,jaul,true)
  link([[1656,1436],[1638,1272],[1616,1114],[1602,1005],[1587,918]],jaul,familias,true)
  link([[1587,918],[1575,860],[1557,757],[1532,614],[1523,561]],familias,lentisco,true)
  const low=link([[1523,561],[1519,526,7.978],[1505,409,7.978],[1497,365,7.978],[1494,324]],lentisco,sierra)
  const middle=link([[1494,324],[1489.5,277,7.978],[1487.5,251,7.978],[1485,214,7.978],[1483,186,7.978],[1478.5,108,7.978],[1477,82,7.978],[1476,46]],sierra,florido)
  link([[1476,46],[1476,6],[1475,-196],[1479,-379],[1493,-635],[1512,-882],[1550,-1103],[1600,-1374],[1597,-1667],[1572,-1994],[1734,-2361],[1780,-2519],[1783,-2964]],florido,null,true)

  // Service lanes and the level access to the shops south of the railway.
  way(names,[sierra[21],[1480,370],[1485,410],[1494,467],[1498,501],low[0][1]],4.63,{...service,...bike})
  way(names,[low[1][1],[1536,513],[1530,458],[1526,424],[1519,380],sierra[27]],4.68,service)
  way(names,[florido[19],[1460,87],[1463,140],[1466,177],middle[0][4]],4.54,{...service,...bike})
  way(names,[middle[1][4],[1500,154],[1496,87],florido[29]],4.56,service)
  way('Calle Juan Company',[[1494,467],[1458,473],[1409,478],[1343,491]],6.29)
  way('Calle Benitagla',[[1526,424],[1580,408],[1629,394],[1684,386],[1738,374]],6)
  way('Calle Castro de Filabres',[[1610,541],[1580,408],[1552,354],sierra[30]],7.38,{oneway:'yes',lanes:2})
  way('Calle Lentisco',[lentisco[0],[1610,541],[1664,529],[1719,516],[1782,503],[1867,474]],7.59)
  way('Calle de las Alpujarras',[[1252,636],[1373,591],[1435,575],lentisco[16]],7.321)
  way('',[[1496.4,7],[1496.85,-61.1],[1497.78,-105.9],[1499.36,-145],[1500,-162.34],[1506.11,-345.8]],2.28,{highway:'cycleway'})
  way('',[[1466,177],[1467,185],[1468,199],[1470,221],[1472,258],[1474,296]],2.348,{highway:'cycleway'})
  walk('',[[1384,336],[1377,370],[1391,387]],3.192)
  return {florido,sierra,lentisco,middle,familias,jaul}
}

export function mediterraneo({way,polygon,round,walk,aisle,data,minerals,avenue}){
  const central=rotary(way,round,azana,20.54,8.704)
  way('Calle Manuel Azaña',[[1465,-380],[1546,-374],[1618,-370],[1678,-366],[1789,-359],[1886,-354],[1943,-351],central[16]],7.67,{lanes:2})
  way('Carrera de los Minerales',[central[24],[2003,-252],[1996,-185],[1984,-48],minerals[9]],9.67)
  way('Carrera de las Piedras',[[1776,60],[1876,22],[1909,-27],[1915,-117],[1921,-202],[1934,-275],[1943,-351]],6.8)
  way('Calle del Automotor',[[2003,-252],[2103,-230],[2281,-197],[2324,-152]],7.33)
  way('',[[2103,-230],[2093,-149],[2074,-53],[2073,-15]],6.1)
  way('Travesía del Callejón del Niño Hermoso',[[1678,-366],[1675,-320],[1668,-266],[1666,-236],[1640,-215],[1640,-153],[1640,-89]],6.3)
  way('Calle de Gustavo Villapalos',[[1789,-359],[1782,-298],[1776,-224],[1727,-229],[1666,-236],[1614,-239],[1486,-243]],6.46)
  way('Calle de Luis Vives',[[1618,-370],[1617,-309],[1614,-239],[1615,-163],[1612,-101]],6.91)
  way('Calle Emilio Campra Bonillo',[[1416,-106],[1487,-106],[1550,-104],[1612,-101],[1626,-91],[1640,-89],[1650,-79]],8.75)
  walk('Parque del Diezmo',[[1474,-166],[1548,-159],[1615,-163]],3.97)
  way('Carrera del Doctoral',[avenue.florido[1],[1506,41],[1558,49],[1629,79],[1681,108],[1688,113]],7.01)
  way('',[[1650,-79],[1669,-39],[1662,33],[1629,79]],6.12)
  polygon('park',[[1496,-365],[1606,-359],[1601,-247],[1496,-244]])
  polygon('park',[[1494,-237],[1605,-228],[1604,-95],[1497,-91]])
  polygon('park',[[1786,-288],[1809,-285],[1810,-248],[1784,-246]])
  polygon('plaza',[[1496,-88],[1602,-85],[1640,-73],[1659,-28],[1651,28],[1496,32]])
  polygon('park',[[1674,-241],[1686,-354],[1781,-348],[1766,-233]])
  polygon('pitch',[[1695,-320],[1760,-315],[1756,-274],[1693,-278]])
  polygon('plaza',[[1870,4],[1904,-79],[2089,-93],[2070,-42],[1965,9],[1910,12]])
  polygon('plaza',[[1920,-27],[1931,-183],[1982,-182],[1970,-25]])
  polygon('plaza',[[1995,-77],[2009,-211],[2077,-201],[2063,-72]])
  polygon('park',[[1991,-36],[2009,-54],[2022,-56],[2046,-42],[2052,-14],[2011,7],[1987,12]])
  polygon('park',[[1918,-21],[1931,-31],[1958,-27],[1964,4],[1952,12],[1916,5]])
  polygon('parking',[[1622,-225],[1768,-216],[1785,-242],[1906,-253],[1903,-36],[1778,-29],[1654,-73],[1624,-89]])
  walk('Residencial Trivium I',[[1984,-48],[2002,-53],[2023,-68],[2033,-84]],3.1)
  walk('Residencial Trivium II',[[1909,-27],[1935,-33],[1943,-44]],3.1)
  walk('Acceso al Bahía',[[1668,-266],[1682,-265.67],[1696,-262]],3.06)
  walk('Parque del Diezmo',[[1474,-119],[1511,-121],[1536,-126],[1552,-133],[1583,-136],[1615,-163]],3.441)
  walk('',[[1552,-133],[1546,-135],[1544,-142],[1545,-149],[1548,-159],[1545,-203],[1545,-233]],3.13)
  walk('',[[1477,-41],[1516,-47],[1542,-42]],3.28)
  aisle([[1615,-163],[1640,-153],[1742,-153]])
  aisle([[1640,-215],[1742,-215],[1742,-153],[1742,-51],[1888,-51],[1909,-27]])
  aisle([[1652,-80],[1682,-74],[1742,-73],[1742,-51]])
  for(const x of [1661,1682,1703,1724])aisle([[x,-215],[x,-153],[x,x<1666?-89:-74]])
  aisle([[1776,-224],[1824,-229],[1887,-234],[1924,-234]])
  aisle([[1892,-51],[1892,-211],[1871,-214],[1871,-234]])
  round(1765,-150,22)
  data.stops.push([1492,-146,'Parque Carrefour','56'])
  data.stops.push([1604,-379,'Manuel Azaña'],[1838,-350,'Manuel Azaña'],[1496,-46,'Rafael Florido'],[1489,-327,'Generalife'],[1931,-357,'Los Molinos'])
  return {pilones:central[0],instincion:central[8]}
}
