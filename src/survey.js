// Fine adjustments for the complete OSM extract. The separate, simplified
// street plan uses its own control points. Keep imported data immutable.
import { northPavement } from './azana-via.js'
import { beachWalk, extendPromenade } from './carmen-plan.js'
import { academicPlot, campusPaving } from './ual-plan.js'
import { generalifePlot } from './generalife-plan.js'
import { torreParcel } from './torre-plan.js'
import { hospitalPlot } from './hospital-plan.js'
import { setLake,shore,bank } from './lago-plan.js'
import { SURFACE } from './terrain.js'
import { caveTerrace } from './meson-plan.js'
import { mallPaving } from './mall-plan.js'
import { along, distance, len2, offset, nearest, smooth } from './math.js'

export const inAlmeria=map=>map.source==='osm' && map.roads.length>2000 &&
  map.buildings.some(b=>b.name==='Carrefour' && b.points.some(([x,z])=>len2(x-1757,z+165)<3.5))

// El extracto clasifica también el recinto infantil como parque. Reconocer
// ambos contornos antes de sembrar evita árboles en los pasos y el tobogán.
export function plazaEspanaPlan(city){
  const church=city.buildingAt(947,871)
  const near=(points,x,z)=>points.some(([u,v])=>len2(u-x,v-z)<.31)
  if(church?.name!=='Iglesia de San Antonio de Padua' ||
    !near(church.points,933.03,871.98) || !near(church.points,961.01,879.81))return
  const site=(count,ends)=>city.map.areas.find(a=>a.kind==='park' && a.points.length===count &&
    ends.every(p=>near(a.points,...p)))
  const park=site(4,[[822.91,855.16],[813.47,876.97],[953.19,917.95],[959.89,894.36]])
  const play=site(10,[[912.43,892.42],[933,898.73],[921.99,891.11],[924.15,899.69]])
  if(park && play)return {park,play}
}

export function precinctSurfaces(land){
  const plaza=p=>land.paint(p,SURFACE.plaza)
  const park=p=>land.paint(p,SURFACE.park)
  plaza([[4963,-57],[4973,-83],[4999,-85],[4996,-61],[4981,-55]])
  plaza([[-304,-697],[-280,-694],[-257,-674],[-282,-650],[-298,-676]])
  plaza([[677,134],[693,107],[735,130],[722,162],[705,153]])
  plaza([[-1781,535],[-1688,477],[-1666,513],[-1744,565]])
  park([[396,-1414],[448,-1420],[443,-1360],[398,-1356]])
  park([[1081,-2063],[1101,-2084],[1118,-2062],[1131,-2059],[1124,-2028],[1092,-2037]])
  plaza([[1109,-2060],[1114,-2070],[1130,-2075],[1137,-2062],[1127,-2041],[1122,-2040]])
  // El límite sur coincide con el perfil vectorial, incluidos los tres
  // espigones de Costacabana. La avenida queda al otro lado del paseo.
  const coast=land.coast.points.filter(([x])=>x>=6690 && x<=7320)
  if(coast.length>15)land.paint(coast.concat([[7318,398],[7164,472],[7106,509],[7086,536],
    [7041,558],[7034,555],[6908,625],[6869,651],[6838,672],[6766,728],[6750,734],[6704,769]]),SURFACE.sand)
  caveTerrace(land)
  setLake(land)
  campusPaving(land,park,plaza)
  const mall=(u,v)=>offset([1485.7,-1562.87],u,v,.1122)
  plaza([mall(48,-61),mall(95,-61),mall(96,117),mall(77,136),mall(13,136),mall(13,-32)])
  land.paint([mall(-18,131),mall(27,131),mall(27,140),mall(78,141),mall(77,201),mall(-18,202)],SURFACE.parking)
  park([mall(88,-39),mall(95,-39),mall(96,72),mall(88,72)])
  park([mall(77,148),mall(91,147),mall(96,151),mall(96,202),mall(77,202)])
  mallPaving(land)
  land.platform(3021.63,1659.76,19.016,18.994,0,9.3)
  plaza(bank(shore,-6.84))
  // Connect the forecourts between the bus stop, Tribuna, the Anexo and
  // the south portico. The outline follows the paths along the dual carriageway.
  plaza([[2204,126],[2291,86],[2359,31],[2413,-32],[2446,-83],
    [2471,-114],[2524,-144],[2566,-144],[2627,-113],[2668,-60],
    [2678,23],[2670,86],[2607,132],[2537,146],[2473,152],
    [2492,179],[2421,214],[2326,252],[2250,282]])
  park([[2417,-77],[2457,-113],[2493,-124],[2460,-92],[2442,-58]])
  park([[2404,8],[2418,12],[2453,61],[2471,106],[2479,139],[2453,126],[2425,56]])
  park([[2484,144],[2536,146],[2555,128],[2504,127]])
  park([[2452,66],[2471,106],[2485,119],[2476,88]])
  park([[2247,252],[2264,247],[2288,263],[2261,273]])
  park([[2312,235],[2357,207],[2379,219],[2323,248]])
  plaza([[-822,-175],[-776,-188],[-667,-153],[-611,-117],[-482,-60],[-495,-45],[-570,-29],[-592,-50],[-631,-47],[-691,-79],[-804,-126]])
  plaza([[-939,108],[-863,90],[-851,139],[-929,157]])
  plaza([[-338,-54],[-279,-75],[-248,-37],[-321,15]])
  plaza([[-300,135],[-252,151],[-266,192],[-316,173]])
  // The actual parking aisles and pedestrian shortcuts are drawn by the
  // road renderer above these surfaces, including their lane markings.
  land.paint([[1665,-230],[1780,-225],[1784,-221],[1715,-114],
    [1671,-115],[1662,-131]],SURFACE.parking)
  land.paint([[1810,-263],[1827,-289],[1926,-262],[1911,-234],[1891,-201]],SURFACE.parking)
  plaza([[1017,-693],[1091,-707],[1112,-609],[1047,-598],[1035,-609],[1022,-639]])
  land.paint([[1091,-707],[1172,-728],[1188,-629],[1112,-615]],SURFACE.parking)
  plaza([[1018,-337],[1049,-341],[1052,-336],[1033,-331],[1012,-325]])
  plaza([[1159,-509],[1219,-516],[1219,-492],[1161,-482]])
  park([[1044,-454],[1220,-478],[1220,-472],[1044,-447]])
  plaza([[1089,-419],[1168,-430],[1172,-404],[1094,-393]])
  const clinic=(u,v)=>offset([1110.34,-918.98],u,v,-.318)
  plaza([clinic(-54.736,-58),clinic(53,-58),clinic(53,45),clinic(-54,45)])
  park([clinic(-57,-43),clinic(-30,-43),clinic(-30,-11),clinic(-57,-11)])
  park([clinic(31,-48),clinic(53,-48),clinic(53,-12),clinic(31,-12)])
  park([clinic(-36,46),clinic(35,46),clinic(30,60),clinic(-30,60)])
  land.paint([[1594,-543],[1588,-571],[1614,-594],[1644,-609],[1713,-607],[1715,-549],[1706,-521],[1691,-529],[1655,-562],[1608,-518]],SURFACE.rock)
  plaza([[1500,-149],[1587,-145],[1588,-129],[1577,-124],[1505,-126],[1500,-130]])
  plaza([[1505,-321],[1519,-322],[1519,-279],[1506,-278]])
  plaza([[1592,-311],[1604,-310],[1605,-277],[1592,-279]])
  plaza([[1497,-104],[1621,-98],[1657,-94],[1660,-62],[1653,-28],[1644,23],[1504,28],[1495,25]])
  land.paint([[1580,-35],[1605,-33],[1602,27],[1578,26]],SURFACE.parking)
  park([[1607,-32],[1640,-31],[1635,13],[1621,12],[1620,25],[1603,25]])
  plaza([[1671,-343],[1779,-339],[1777,-296],[1746,-236],[1667,-241]])
}

// Trees near custom structures have to respect both the outline and any
// unobstructed approach. The hand-placed trees are added with the models.
export function medianPools(x,z){
  if(x>47 && x<77 && z>669 && z<690){
    const [u,v]=offset([0,0],x-62.03,z-680.16,-Math.atan(.514))
    return Math.abs(u)<13.935 && Math.abs(v)<2.646
  }
  if(x<1550 || x>1735 || z<890 || z>1877)return false
  if(len2(x-1584.7,z-917.1)<23.672 || len2(x-1651.8,z-1434.7)<23.47)return true
  if(z<1827)return false
  const [u,v]=offset([0,0],x-1699.55,z-1850.47,-.687)
  return (u+.52)**2/29.42**2 + (v+1.286)**2/12.26**2<1
}

export function customGardens(x,z){
  // La terraza de Chamberí ocupa el arranque de Méndez Núñez.
  if(x>150.461 && x<159.585 && z>152.081 && z<155.489)return true
  if(Math.abs(x-1328)<4.39 && Math.abs(z+133.5)<3.57)return true
  if(x>4972 && x<4997 && z> -89 && z< -60)return true
  if(medianPools(x,z) || beachWalk(x,z) || northPavement(x,z))return true
  if(generalifePlot(x,z)||academicPlot(x,z)||torreParcel(x,z)||hospitalPlot(x,z)||len2(x-1957.43,z+2392.86)<17.81)return true
  if(x>1576 && x<1737 && z> -2536 && z< -2353){
    const [u,v]=offset([0,0],x-1656.748,z+2454.13,-.2679)
    if(Math.abs(u)<53 && v>=-66 && v<90)return true
  }
  if(x>1457 && x<1587 && z> -1621 && z< -1422 && x<1403-(z+18)*.1127)return true
  if(x>2970 && x<3065 && z>1422 && z<1557)return true
  if(len2(x-3021.63,z-1659.76)<19.728)return true
  if(x>1627 && x<1776 && z>927 && z<1123){
    if(len2(x-1741,z-1073)<22.852 || len2(x-1656,z-1008)<19.728 ||
      len2(x-1675,z-1062)<13.854 || len2(x-1730,z-978)<25.693)return true
    if(Math.abs(x-1694.15-(z-1008.28)*.142)<6.473 || len2(x-1695.38,z-995.62)<8.184)return true
  }
  if(len2(x-1879.62,z+992.77)<8.143 || len2(x-1342.43,z-1052.31)<11.82)return true
  if(x>1783 && x<1824 && z> -1099 && z< -980)return true
  if(len2(x-206.95,z+761.91)<40.81)return true
  if(len2(x-2190,z+554)<7.69 || len2(x-2190,z+543)<6.04)return true
  if(len2(x-1476.63,z-45.46)<16.73 || len2(x-1482.16,z-348.44)<27.24 || len2(x-1522.75,z-561.53)<8.412)return true
  if(x>1501 && x<1589 && z> -149 && z< -123)return true
  if(x>1590 && x<1604 && z> -310 && z< -279)return true
  if(x>1496 && x<1653 && z> -103 && z<26)return true
  if(len2(x-1576,z+1242)<3.1)return true
  if(len2(x-1185,z+478)<10.3 || len2(x-1031,z+338)<12.358)return true
  if(x>1094 && x<1168 && z> -428 && z< -397)return true
  if(len2(x-1134.66,z+868.31)<4.616)return true
  if(x>1016 && x<1119 && z> -709 && z< -595){
    const [u,v]=offset([0,0],x-1065.2,z+653.727,.18)
    if(u> -42 && u<39 && v> -30 && v<55)return true
  }
  if(len2(x-2264.347,z-358.424)<22.57)return true
  if(x>2140 && x<2680 && z> -200 && z<290){
    if(len2(x-2426.0,z+48.3)<14.6 || (Math.abs(x-2429)<29 && Math.abs(z+10)<16) ||
      len2(x-2520,z-184)<15.8 || (x>2263 && x<2325 && z>208 && z<267))return true
    if((x-2545)**2/101**2+(z+4)**2/125**2<1)return true
    if(x>2627 && Math.abs(z-2)<12.5 || Math.abs(x-2545)<10 && z<147)return true
    const [u,v]=offset([0,0],x-2386.86,z-114.62,.3517)
    if(u> -69 && u<72 && Math.abs(v)<98)return true
    const [east,south]=offset([0,0],x-2272.14,z-168.69,.3683)
    if(east> -59.61 && east<58.11 && south> -95.11 && south<117.5)return true
  }
  if(x> -336 && x< -255 && z> -74 && z<14)return true
  if(x> -323 && x< -254 && z>133 && z<191)return true
  if(x> -613 && x< -552 && z> -53 && z<0)return true
  if(x>951 && x<1125 && z> -64 && z<32 || x>1368 && x<1438 && z> -37 && z<35)return true
  if(x>989 && x<1022 && z>42 && z<150)return true
  return x>1657 && x<1776 && z>-345 && z< -238
}

// The nominal 2.2 m ribbon and the centrelines inferred from lane counts
// just touch some projecting building corners. Measurements here refer to
// the finished ribbon, after the separation pass. Feather small offsets on
// both approaches. Do not edit the GPS nodes of the original map.
const bikeCorners=[
  [[624.34,235.19],[579.74,320.83],7.28,-.488,-.261],
  [[1040.01,1140.78],[1017.32,1180.25],7.69,-.585,-.317],
  [[-127.46,90.12],[-115.99,93.47],5.78,.217,-.709],
  [[2660.43,-246.8],[2652.83,-248.23],11.874,.124,-.486],
  [[1389.48,922.08],[1378.66,922.38],14.61,-.025,-.49],
  [[1408.36,266.61],[1410.72,265.46],5.127,-.265,-.576],
  [[1448.72,55.97],[1445.882,53.629],4.642,.352,-.395],
  [[1461.63,82.59],[1460.36,76.89],4.302,.355,-.081],
  [[1422.01,261.19],[1426.59,259.53],8.64,-.144,-.407],
  [[669.77,408.22],[672.55,410.75],8.5,.331,-.395],
  [[1974.92,-256.31],[1983.66,-266.2],5.46,-.337,-.287],
  [[-948.54,245.42],[-954.10,246.8],4.995,-.08,-.315],
  [[1472.84,922.46],[1463.33,923.02],6.572,.03,.183],
  [[761.94,445.65],[761.38,451.22],4.657,.137,.017],
  [[2312.72,1244.9],[2313.48,1250.23],4.931,.138,-.019],
  [[1479.60,-2065.94],[1479.22,-2064.65],4.826,.316,.114]
]
function cornerClearance(p){
  const [x,z]=p
  for(const [a,b,r,dx,dz] of bikeCorners){
    if(x<Math.min(a[0],b[0])-r || x>Math.max(a[0],b[0])+r ||
       z<Math.min(a[1],b[1])-r || z>Math.max(a[1],b[1])+r)continue
    const d=nearest(x,z,a,b).d
    if(d>=r)continue
    const amount=1-smooth(.61,r,d)
    return [x+amount*dx,z+amount*dz]
  }
  return p
}

// El corte provisional por las obras ya no une Ricardos con Navarro
// Rodrigo. En las dos bocacalles sólo los peatones continúan desde la
// línea de fachadas hasta el eje. Reutilizar el último tramo recto sin
// alterar los cruces anteriores ni los puntos guardados en el extracto.
function bocacallesPaseo(roads){
  // El tramo peatonal de Marqués de Comillas empieza en General
  // Tamayo. Se mantienen los nodos y el sentido de llegada desde
  // General Segura, con salida por la calzada transversal de Tamayo.
  const j=roads.findIndex(r=>r.name==='Calle Marqués de Comillas' && !r.foot && r.points.length===4 &&
    distance(r.points[1],[167.06,329.74])<.1 && distance(r.points[3],[158.09,243.07])<.1)
  if(j>=0){
    const r=roads[j]
    roads.splice(j,1,{...r,points:r.points.slice(0,2)},
      {...r,points:r.points.slice(1),foot:true,major:false,oneway:false,hw:'pedestrian',width:5})
  }
  for(const [name,eje] of [['Calle Ricardos',[41.2,64.27]],['Calle Navarro Rodrigo',[39.56,51.29]]]){
    const i=roads.findIndex(r=>r.name===name && !r.foot && distance(r.points.at(-1),eje)<.12)
    if(i<0)continue
    const r=roads[i],a=r.points.at(-3),b=r.points.at(-1)
    if(!a || distance(a,b)<20 || nearest(...r.points.at(-2),a,b).d>.08)continue
    const borde=along(b,a,15.683/distance(a,b))
    roads.splice(i,1,{...r,points:[...r.points.slice(0,-2),borde]},
      {...r,points:[borde,b],foot:true,major:false,oneway:false,hw:'pedestrian'})
  }
}

// Con el cruce del Paseo cerrado, los vados de Navarro Rodrigo tienen
// que poder volver por delante de la Diputación y salir por García Alix.
// En la explanada del mercado faltan los últimos metros de la servidumbre.
function salidaDiputacion(roads){
  const salida=roads.find(r=>r.name==='Calle García Alix' && distance(r.points.at(-1),[169.48,-38.85])<.1)
  const lirola=roads.find(r=>r.name==='Calle Juan Lirola' && distance(r.points[0],[173.19,-59.78])<.1)
  if(!salida || !lirola || !lirola.points[2] || distance(lirola.points[1],[211.48,-104.12])>.1)return
  for(let i=0;i<roads.length;i++){
    const r=roads[i]
    if(r.name==='Calle Navarro Rodrigo' && !r.foot && r.points[0][0]<184)
      roads[i]={...r,oneway:false}
  }
  // El carril de Orberá termina en la entrada al aparcamiento. Evitar
  // enviar al conductor hasta Purchena. La salida de servicio enlaza
  // con González Garbín sin abrir al tráfico el resto de Juan Lirola.
  const servicio={hw:'service',foot:false,private:true,oneway:true,lanes:1,width:3.49,kerbs:[-1,-1],enlosado:true}
  const points=[...salida.points,[166.587,-50.126],lirola.points[0]]
  roads[roads.indexOf(salida)]={...salida,...servicio,points}
  roads.splice(roads.indexOf(lirola),1,{...lirola,...servicio,points:lirola.points.slice(0,2)},
    {...lirola,points:lirola.points.slice(1)})
  // El eje del extracto deja apenas medio metro en la acera de los
  // pares. Desplazar juntos los cruces y sus ramales, conservando el
  // tramo peatonal ya separado junto al Paseo y la salida de servicio.
  const calles=new Set(['Calle Navarro Rodrigo','Calle Juan Leal','Calle Reyes Católicos','Calle García Alix'])
  for(const [i,r] of roads.entries())if(calles.has(r.name)){
    const points=r.points.map(p=>distance(p,[130.56,39.82])<.08?[130.41,38.68]:
      distance(p,[183.42,32.29])<.08?[183.219,31.196]:p)
    if(points.some((p,j)=>p!==r.points[j]))roads[i]={...r,points}
  }
}

// Desde mayo de 2026 se sale a la Rambla sin rodear el Celia Viñas.
// El antiguo eje de entrada rozaba el chaflán de la heladería. Centrar
// el carril entre los dos portales moviendo el cruce en las tres ramas.
function salidaRueda(roads){
  const cruce=[226.92,264.41],rueda='Calle Rueda López'
  const salida=roads.find(r=>r.name===rueda && r.oneway && r.points.length===2 &&
    distance(r.points[0],[252.62,278.9])<.1 && distance(r.points[1],cruce)<.1)
  if(!salida)return
  const nuevo=[227.634,263.144]
  for(const [i,r] of roads.entries()){
    if(r===salida){
      roads[i]={...r,points:[nuevo,r.points[0]],width:3.376,kerbs:[-1,-1],salidaRambla:true}
    }else if(r.name===rueda || r.name==='Calle Javier Sanz'){
      const points=r.points.map(p=>distance(p,cruce)<.1?nuevo:p)
      if(points.some((p,j)=>p!==r.points[j]))roads[i]={...r,points}
    }
  }
}

// Entre Orberá y Santos Zárate la franja de estancia está a la
// derecha al subir. Mover cada cruce con sus ramales transversales
// para mantener los giros hacia el Mercado y la Rambla.
function plataformaLeonardo(roads){
  const nombre='Calle San Leonardo'
  const cruces=[
    [[230.35,-18.58],[230.092,-18.765]],
    [[263.44,-64.6],[262.169,-65.514]],
    [[303.27,-120.1],[302.28,-120.812]],
    [[336.91,-166.27],[336.136,-166.826]]
  ]
  const via=roads.filter(r=>r.name===nombre && r.oneway && r.width===3.376)
  if(!cruces.every(([q])=>via.some(r=>r.points.some(p=>distance(p,q)<.08))))return
  const calles=new Set([nombre,'Calle Rambla Obispo Orberá','Calle González Garbín','Calle Terriza','Calle Dolores Rodríguez Sopeña'])
  for(const [i,r] of roads.entries())if(calles.has(r.name)){
    const points=r.points.map(p=>cruces.find(([q])=>distance(p,q)<.08)?.[1]||p)
    if(points.some((p,j)=>p!==r.points[j]))roads[i]={...r,points}
  }
  // El último tramo de González Garbín se estrecha entre las dos
  // manzanas. Conservar el ancho de la calzada que llega al Mercado.
  const i=roads.findIndex(r=>r.name==='Calle González Garbín' && r.oneway && r.points.length===3 &&
    r.points[2]===cruces[1][1] && distance(r.points[1],[211.48,-104.12])<.08)
  if(i>=0){
    const r=roads[i]
    roads.splice(i,1,{...r,points:r.points.slice(0,2)},
      {...r,points:r.points.slice(1),width:3.376,kerbs:[-1,-1],garbin:true})
  }
}

// Preserve the original point IDs at both ends of each section. The two
// cycle tracks turn around the Trivium plinths, clear of the façades.
export function surveyRoads(map){
  const align=(p)=>{
    const [x,z]=p
    // The path leaving the student centre skirts the west corner of
    // the sports hall. Keep a clear footway before it turns south.
    if(x>5087.8 && x<5088.48 && z>1333.84 && z<1334.4)return [5083.841,1335.312]
    if(x>5085.7 && x<5086.48 && z>1349.43 && z<1349.99)return [5083.207,1349.472]
    // The car park shares two nodes with the ornamental pool outline.
    // Follow the service lane immediately east of the end stone instead.
    if(x>1585 && x<1587 && z>=-145.7 && z<=-128.51)return [x+5.888,z+.208]
    // The survey line runs along the shopfront. Use the clear part of the
    // same pavement between the bollards and the racks by the doors.
    if(x>1719 && x<1810 && z> -250 && z< -108){
      const yaw=2.12523
      const [u,v]=offset([0,0],x-1797.93,z+136.397,-yaw)
      if(u> -98 && u<62 && v>50.29 && v<51.34)return offset([1797.93,-136.397],u,51.824,yaw)
    }
    if(x>2079 && x<2086 && z> -276 && z< -249){
      return [Math.max(x,2083.38+(z+276)*.205),z]
    }
    if(x>1987 && x<2001.4 && z< -270 && z> -276){
      return [x,z-1.785*Math.max(0,1-Math.abs(x-1993)/6.7)]
    }
    if(z< -284 && z> -319 && x>2040 && x<2061){
      const curb=[[2040,-284],[2048,-295],[2053,-305],[2059,-319]]
      for(let j=1;j<curb.length;j++){
        const [u,v]=curb[j-1],[a,b]=curb[j]
        if(z<=v && z>=b)return [Math.min(x,u+(a-u)*(z-v)/(b-v)),z]
      }
    }
    if(x>1972 && x<1988 && z> -271 && z< -251){
      const gap=(x-1974.9)*.906
      return [x,Math.min(z,-256.29-gap)]
    }
    return p
  }
  const trackControls=new WeakSet()
  // Las galerías bajo el Paseo se visitan desde el pabellón. Dibujar
  // sus ejes a ras de calle abría pasos falsos en las plantas bajas.
  const refugios=r=>r.foot && r.layer<0 && (r.name==='Galería principal' || r.name==='Salida del refugio' ||
    !r.name && (r.layer===-3 && r.points.some(([x,z])=>len2(x+5,z-346.84)<.1) ||
      r.points.some(([x,z])=>len2(x+7.2,z-332.11)<.1)))
  const roads=map.roads.filter(r=>!refugios(r)).map(road=>{
    // La antigua vuelta de coches rodeaba la zona de aparcamiento
    // en Oliveros. Conservar los dos extremos en Artés y hacer pasar
    // el GPS entre la terraza, los árboles y las manos de mármol.
    if(road.name==='Plaza Vicario Andrés Pérez Molina' && road.points.length===7 &&
      distance(road.points[0],[445.26,455.62])<.12 && distance(road.points[6],[442.75,439.57])<.12){
      return {...road,foot:true,oneway:false,hw:'pedestrian',width:3.214,
        points:[road.points[0],[453.114,454.056],[468.316,450.643],[467.821,443.373],
          [466.744,434.477],[454.052,435.521],road.points[6]]}
    }
    // El contorno de Manuel Pérez García pisa los escaparates. Por el
    // callejón entre las terrazas y el pabellón sólo cabe el paseo.
    if(road.name==='plaza Manuel Pérez García' && road.foot && road.points.length===8){
      const esquina=[-64.72,-162.65]
      return {...road,width:2.17,points:[esquina,[-31.53,-184.04],...road.points.slice(2,-1),esquina]}
    }
    // El anillo de la plaza coincide con el borde de la nave y de la
    // Escuela de Arte. El eje peatonal discurre por delante de ambas
    // fachadas, enlazando Antonio Ledesma con General Tamayo y Gravina.
    if(road.name==='Plaza Virgen del Mar' && road.foot && road.points.length===40){
      return {...road,width:2.683,points:[[-74.79,338.43],[-72.62,333.68],[-68.94,319.368],
        [-78.29,317.21],[-86.448,315.055],[-84.881,307.068],[-80.3,287],[-74.192,251.81],
        [-71.75,249.61],[-81.494,251.113],[-83.075,263.714],[-91.474,285.023],
        [-102.111,299.831],[-109.728,312.759],[-119.76,316.74]]}
    }
    // El ancho genérico de la vía ocupa la acera de Restoy. Conservar
    // ambos carriles de sentido único entre las fachadas y los pasos.
    if(road.name==='Calle Restoy' && road.oneway && road.width===6.68)
      return {...road,width:5.6,kerbs:[-1,-1]}
    // Aquí los dos carriles inferidos a partir de la categoría de vía
    // desbordaban la distancia entre fachadas. Conservamos el sentido,
    // el eje y todos los cruces, con un solo carril y aceras a los lados.
    if(road.oneway && road.width===6.68 && (road.name==='Calle San Juan' ||
      road.name==='Calle de la Almedina' || road.name==='Calle de las Tiendas'))
      return {...road,lanes:1,width:road.name==='Calle de las Tiendas'?3.29:3.47,kerbs:[-1,-1]}
    // Recuperar las dos aceras y las reservas de taxis y motos junto al
    // Paseo. La calle se estrecha entre las esquinas de los edificios.
    if(!road.foot && !road.oneway && road.width===6.68 && !road.cycle){
      if(road.name==='Calle General Tamayo' && road.points.some(p=>p[0]>0))
        return {...road,width:5.072,kerbs:[-1,-1]}
      if(road.name==='Calle Gerona')return {...road,width:5.31,kerbs:[-1,-1]}
    }
    // La antigua fila de coches de San Leonardo es zona de estancia.
    if(road.name==='Calle San Leonardo' && road.oneway && road.width===4.7)
      return {...road,width:3.376,kerbs:[-1,-1]}
    // Un único carril entre los escaparates y los bolardos de la
    // Diputación. En García Alix la salida es de servicio sobre losas.
    if(road.width===6 && !road.foot){
      // Entre Samfer y San Miguel hay sólo 4,25 m de fachada a
      // fachada. El acceso a los garajes comparte un único carril
      // hasta el fondo de saco anterior al tramo peatonal.
      if(road.name==='Calle Salitre' && road.points[2] && distance(road.points[2],[466.84,-417.49])<.1){
        const points=road.points.slice()
        points[2]=[467.275,-417.588]
        return {...road,points,lanes:1,width:2.484,kerbs:[-1,-1]}
      }
      // El eje de Javier Sanz pasa a siete metros de la puerta del
      // instituto. Dejar acera entre las plazas de bici y el carril.
      if(road.name==='Calle Javier Sanz' && road.oneway && road.points[0][1]>220)
        return {...road,width:4.418,kerbs:road.kerbs||[0,0]}
      // Desde el paso transversal de Lachambre hay un solo carril.
      // Los seis metros del extracto se comían la acera de los pares.
      const rueda=road.name==='Calle Rueda López' && road.lanes===1
      const terriza=road.name==='Calle Terriza' && road.points[0][0]>420
      if(road.oneway && (rueda || terriza || road.name==='Calle Valero Rivera' ||
        road.name==='Calle Navarro Rodrigo' || road.name==='Calle Reyes Católicos' ||
        road.name==='Calle General Tamayo'))
        return {...road,lanes:1,width:3.376,kerbs:[-1,-1]}
      if(road.name==='Calle Juan Leal')
        return {...road,width:4.832,kerbs:[-1,-1],enlosado:true}
    }
    // Los seis metros incluían la fila de aparcamiento de la plaza y
    // tapaban las aceras de los Olmos y de la Casa de los Puche.
    if(road.oneway && road.lanes===1 && road.width===6 &&
      (road.name==='Plaza Bendicho' || road.name==='Calle los Olmos'))
      return {...road,width:3.21,kerbs:[-1,-1]}
    // Los primeros metros de la subida a San Telmo quedan entre el pie
    // de los escalones y un nodo de la carretera. Completar solo a pie.
    if(road.hw==='steps' && road.points.length===27 && Math.hypot(road.points[0][0]+2579.05,road.points[0][1]-1220.6)<.04){
      return {...road,climb:true,points:[[-2599.78,1208.11],[-2599.81,1213.94],...road.points,
        [-2510.96,1274.904],[-2495.237,1274.904],[-2495.237,1282.382]]}
    }
    // The paths within the Andarax enclosure are promenades. Keep cars
    // and taxi drop-offs at the public entrances on the outer streets.
    if(road.hw==='track' && road.points.every(([x,z])=>x>2843 && x<3182 && z>1381 &&
      (z<2046 || !road.name && z<2603))){
      return {...road,foot:true}
    }
    if(road.hw==='service' && road.points.every(([x,z])=>x>=1379 && x<1579 && z> -1517 && z< -1354)){
      return {...road,parking:true}
    }
    if(road.hw==='service' && road.points.every(([x,z])=>x>=1809 && z>=-289 && x<1924 && z< -201)){
      return {...road,parking:true}
    }
    const service=road.hw==='service'
    if(!service && road.hw!=='cycleway'&&road.hw!=='footway')return road
    const points=road.points.map(p=>service && (p[0]<1585||p[0]>1587)?p:align(p))
    if(road.hw==='cycleway')points.forEach((p,i)=>{
      // Keep the full hairpin by Calle Villa de Artés. Offsetting each
      // side away from the adjacent streets collapses the inside radius.
      const bend=p[0]>1614 && p[0]<1627 && p[1]>-489 && p[1]<-479
      if(p!==road.points[i] || bend)trackControls.add(p)
    })
    return points.some((p,i)=>p!==road.points[i])?{...road,points}:road
  })
  bocacallesPaseo(roads)
  salidaDiputacion(roads)
  salidaRueda(roads)
  plataformaLeonardo(roads)
  extendPromenade(roads)
  // El paseo de Oliveros se detenía antes de la acera, dejando la
  // zona infantil sin salida en el GPS. Cruzar el carril bici por el
  // extremo del sendero, sin prolongar la calzada dentro del jardín.
  roads.push({name:'Parque de Oliveros',hw:'footway',width:2.41,foot:true,
    points:[[323.43,596.79],[326.4,596.24],[329.31,595.79],[332.17,596.97]]})
  return {...map,roads,trackControls,cornerClearance}
}
