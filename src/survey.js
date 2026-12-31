// Fine adjustments for the complete OSM extract. The separate, simplified
// street plan uses its own control points. Keep imported data immutable.
import { codoValente, recorteValente } from './valente-plan.js'
import { huellaHoya } from './hoya-plan.js'
import { callesSebastian } from './sebastian-plan.js'
import { northPavement } from './azana-via.js'
import { callejonSereno } from './sereno-plan.js'
import { crucesBajas } from './cruces-bajas.js'
import { callesAlmanzor } from './almanzor-plan.js'
import { calleManuelLuque, pasosBendicho } from './bendicho-plan.js'
import { beachWalk, extendPromenade } from './carmen-plan.js'
import { academicPlot, campusPaving } from './ual-plan.js'
import { generalifePlot } from './generalife-plan.js'
import { torreParcel } from './torre-plan.js'
import { hospitalPlot } from './hospital-plan.js'
import { setLake,shore,bank } from './lago-plan.js'
import { SURFACE } from './terrain.js'
import { caveTerrace } from './meson-plan.js'
import { mallPaving } from './mall-plan.js'
import { pasoPavia } from './pavia-plan.js'
import { andenCentral, calzadasVilches } from './vilches-plan.js'
import { callesChanca } from './chanca-plan.js'
import { callesJardin, pasosJardin } from './ciudad-jardin-plan.js'
import { enlaceCable, sobreCable } from './cable-plan.js'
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
  if(park && play){
    pasosJardin(city)
    return {park,play}
  }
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
  if(huellaHoya(x,z) || andenCentral(x,z))return true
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

// Desde el cierre del cruce de Ricardos con Navarro Rodrigo, la salida
// del casco cruza el Paseo por Lachambre y continúa por Rueda López.
// Invertir los tres tramos juntos, sólo en el extracto con el sentido viejo.
function salidaPorLachambre(roads){
  const sentido=(nombre,a,b)=>roads.findIndex(r=>r.name===nombre && !r.foot && r.oneway &&
    distance(r.points[0],a)<.08 && distance(r.points.at(-1),b)<.08)
  const esquina=[5.74,214.77],educador=[13.66,135],ricardos=[8.21,60.14]
  const calles=[sentido('Calle Lachambre',[60.74,219.13],esquina),
    sentido('Calle Conde Ofalia',esquina,educador),sentido('Calle Doctor Gómez Ulla',educador,ricardos)]
  const i=roads.findIndex(r=>r.name==='Calle Ricardos' && !r.foot && r.oneway &&
    r.points.length>2 && distance(r.points.at(-2),ricardos)<.08 && distance(r.points.at(-1),[25.64,62.32])<.08)
  if(i<0 || calles.some(k=>k<0))return
  for(const k of calles){
    const r=roads[k]
    roads[k]={...r,points:r.points.slice().reverse()}
  }
  // Al fondo de Ricardos se puede volver al cruce de Gómez Ulla
  // desde los portales, sin abrir la zona peatonal al tráfico.
  const r=roads[i]
  roads.splice(i,1,{...r,points:r.points.slice(0,-1)},
    {...r,points:r.points.slice(-2),oneway:false})
}

// Entre La Cueva y la antigua droguería hay 7,35 m de fachada a
// fachada. El eje del extracto dejaba sólo 2,39 m al sur y la calzada
// atravesaba esa esquina. Conservar los dos extremos y mover con el
// cruce interior el arranque peatonal de Martínez Campos.
function acerasLachambre(roads){
  const cruce=[18.33,216.29]
  const i=roads.findIndex(r=>r.name==='Calle Lachambre' && r.oneway && r.lanes===1 && r.width===6 &&
    r.points.length===4 && distance(r.points[1],[50.47,218.37])<.08 && distance(r.points[2],cruce)<.08)
  const j=roads.findIndex(r=>r.name==='Calle Martínez Campos' && r.foot && distance(r.points[0],cruce)<.08)
  if(i<0 || j<0)return
  const r=roads[i],p=roads[j],nuevo=[18.33,215.107]
  roads[i]={...r,width:3.376,kerbs:[-1,-1],points:[r.points[0],[50.47,217.531],nuevo,r.points[3]]}
  // La travesía de la plaza es peatonal y pública. La penalización
  // de los pasos privados desviaba al caminante por el Paseo y Trajano.
  roads[j]={...p,private:false,points:[nuevo,...p.points.slice(1)]}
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

// Desde Purchena las dos salidas de sentido único traían dos carriles
// de ancho. En Regocijos el eje rozaba las jambas de la antigua botica.
// Centrarlo entre fachadas hasta el primer recodo, manteniendo los
// cruces, el número de tramos y el resto de la calle intactos.
function salidasPurchena(roads){
  const tramo=(nombre,a,b,n)=>roads.findIndex(r=>r.name===nombre && r.oneway && r.width===6.68 &&
    r.points.length>n && distance(r.points[0],a)<.08 && distance(r.points[n],b)<.08)
  const i=tramo('Plaza del Carmen',[-42.25,-191.81],[-79.48,-219.08],6)
  if(i>=0 && roads[i].points.length===7)roads[i]={...roads[i],lanes:1,width:3.47,kerbs:[-1,-1]}
  const j=tramo('Calle Regocijos',[-36.11,-193.36],[-41.98,-246.6],4)
  if(j<0 || roads[j].points.length<6)return
  const r=roads[j],points=[r.points[0],[-37.652,-198.371],[-38.607,-205.113],[-40.998,-224.509],r.points[4]]
  roads.splice(j,1,{...r,points,lanes:1,width:3.325,kerbs:[-1,-1],regocijos:true,enrasada:true},
    {...r,points:r.points.slice(4)})
}

// Entre la plaza de las Flores y la torre de Santiago sólo cabe un
// carril. El ancho genérico de 6,68 m llegaba a cubrir los dos portales.
// Conservar la conexión ciclista, los cruces y el sentido hacia Tiendas.
function acerasSantiago(roads){
  const i=roads.findIndex(r=>r.name==='Calle Siloy' && r.oneway && r.width===6.68 &&
    r.points.length===14 && distance(r.points.at(-1),[-101.66,-105.72])<.1)
  const calle=roads.find(r=>r.name==='Calle de Hernán Cortés' && r.oneway &&
    r.points.length===4 && distance(r.points[0],[-101.66,-105.72])<.1)
  if(i<0 || !calle)return
  const sur=roads[i],j=sur.points.findIndex(p=>distance(p,[-103.9,-72.47])<.1)
  if(j<1)return
  const aceras={lanes:1,kerbs:[-1,-1],santiago:true}
  roads[roads.indexOf(calle)]={...calle,...aceras,width:3.076}
  roads.splice(i,1,{...sur,points:sur.points.slice(0,j+1)},
    {...sur,...aceras,width:3.877,points:sur.points.slice(j)})
  // Quedan 2,34 m desde el eje hasta el testero de Santiago. Reservar
  // 83 cm para pasar por la acera hasta la boca de Tenor Iribarne.
  const t=roads.findIndex(r=>r.name==='Calle de las Tiendas' && r.oneway && r.width===3.29 &&
    distance(r.points[0],calle.points.at(-1))<.1 && distance(r.points[1],[-94.53,-157.28])<.1)
  if(t>=0){
    const tiendas=roads[t]
    roads.splice(t,1,{...tiendas,points:tiendas.points.slice(0,2),width:3.021},
      {...tiendas,points:tiendas.points.slice(1)})
  }
  // Enfrente, al entrar por Hernán Cortés desde el noroeste, hay
  // dos metros desde el eje hasta los huecos del lado de Amorino.
  const k=roads.findIndex(r=>r.name===calle.name && r.oneway && r.points.length===4 &&
    distance(r.points.at(-1),calle.points.at(-1))<.1 && distance(r.points.at(-2),[-155.51,-155.66])<.1)
  if(k<0)return
  const oeste=roads[k]
  roads.splice(k,1,{...oeste,points:oeste.points.slice(0,-1)},
    {...oeste,...aceras,width:2.589,points:oeste.points.slice(-2)})
}

// Los seis metros de Valente incluyen las dos aceras. Centrar el
// carril entre los dos salientes sin perder el cruce de Gutiérrez de
// Cárdenas ni la continuidad de la calle al girar hacia Bailén.
function calleValente(roads){
  const calle='Calle José Angel Valente'
  const primer=roads.find(t=>t.name===calle && t.oneway && t.points.length===6 &&
    distance(t.points[0],[-408.63,68.81])<.08)
  if(!primer)return
  const inicio=primer.points[4],fin=primer.points[5]
  const ultimo=roads.find(t=>t.name===calle && t!==primer && distance(t.points[0],fin)<.02)
  if(!ultimo)return
  const cruce=[-353.044,110.493]
  const cortar=(p,d)=>along(codoValente,p,d/distance(codoValente,p))
  const antes=cortar(cruce,recorteValente[0]),despues=cortar(ultimo.points[1],recorteValente[1])
  for(const [i,t] of roads.entries()){
    if(t.name!==calle && t.name!=='Calle Gutiérrez de Cárdenas')continue
    const points=t.points.map(p=>distance(p,inicio)<.02?cruce:
      distance(p,fin)<.02?despues:p)
    if(t===primer)points.splice(-1,0,antes)
    if(t.name===calle)roads[i]={...t,points,lanes:1,kerbs:[-1,-1],enrasada:true,casco:true,
      enlosado:true,width:t===primer?2.312:2.978}
    // En el tramo que desemboca en Valente, dejar margen a la furgoneta
    // en el lado de los balcones sin mover el cruce ante el convento.
    else if(points.includes(cruce))roads[i]={...t,points,width:4.156}
  }
}

// En las calles estrechas de las Claras el ancho del extracto incluye
// las dos aceras. Corregir el eje también en la boca de cada calle lateral
// para mantener los nodos compartidos, incluido el pie de la escalera.
function juntoAlConvento(roads){
  const i=roads.findIndex(r=>r.name==='Calle Mariana' && r.oneway && r.points.length===7 &&
    distance(r.points[0],[-220.02,-54.09])<.08 && distance(r.points[6],[-289.12,18.12])<.08)
  if(i<0)return
  const calzada={lanes:1,kerbs:[-1,-1],enrasada:true,casco:true}
  roads[i]={...roads[i],...calzada,width:2.537,enlosado:true}
  const ajustes=[
    [-237.48,-28.7,-237.86,-29.06],[-246.9,-18.85,-247.39,-19.35],
    [-248.03,-17.67,-248.56,-18.17],[-253.6,-11.73,-254.33,-12.52],
    [-271.11,2.53,-271.66,1.89],[-289.12,18.12,-289.81,17.33],
    [-189.08,-30.24,-189.6,-29.54],[-181.47,-24.58,-181.944,-23.91],
    [-234.88,3.42,-235.87,4.14],[-170.1,-16.55,-171.055,-16.279],
    [-166.69,-5.87,-167.314,-5.657],[-148.16,35.92,-148.022,36.302],
    [-117.11,23.77,-116.83,24.535],
    // El giro desde Marín necesita el mismo punto de encuentro en
    // las dos calles para librar la saliente de la esquina nordeste.
    [-246.33,-115.86,-247.045,-115.36]
  ]
  const zona=new Set(['Calle Mariana','Calle Jovellanos','Plaza de la Administración Vieja','Calle Lope de Vega',
    'Calle Real','Calle Arco','Calle Emilio Ferrera','Calle Padre Tapia','Calle Floridablanca','Calle Siloy',
    'Calle Lectoral Sirvent','Calle Marín',''])
  for(const [j,r] of roads.entries()){
    if(!zona.has(r.name))continue
    if(r.name==='Calle Jovellanos' && r.oneway && !r.foot && r.points[0][0]<-179)
      roads[j]={...r,...calzada,width:3.251}
    // Lectoral Sirvent tiene 3,9 m entre fachadas en el 2 y apenas
    // 3,1 m más arriba. Los dos sentidos comparten la misma franja
    // enlosada, sin el segundo carril que cubría las dos aceras.
    if(r.name==='Calle Lectoral Sirvent' && r.points.length===3 && distance(r.points[0],[-196.6,-64.62])<.1)
      roads[j]={...r,...calzada,width:2.433,enlosado:true}
    if(r.name==='Calle Marín' && r.oneway && r.points.length===5 && distance(r.points[1],[-246.33,-115.86])<.1)
      roads[j]={...r,...calzada,width:3.102}
    if(r.name==='Calle Padre Tapia' && r.hw==='living_street')
      roads[j]={...r,...calzada,width:3.027,enlosado:true}
    // La antigua segunda fila enviaba el GPS al escaparate al doblar
    // hacia Real. La bici comparte el carril hasta Floridablanca.
    if(r.name==='Calle Real' && r.oneway && r.points.length===5 && distance(r.points[0],[-170.1,-16.55])<.1)
      roads[j]={...r,...calzada,width:3.214}
    if(r.name==='Calle Floridablanca' && r.oneway && distance(r.points[0],[-148.16,35.92])<.1)
      roads[j]={...r,...calzada,width:3.083}
    let puntos
    for(const [k,[x,z]] of r.points.entries()){
      if(x< -290 || x> -116 || z< -116 || z>36)continue
      const giro=ajustes.find(([u,v])=>Math.abs(u-x)<.012 && Math.abs(v-z)<.012)
      if(!giro)continue
      puntos??=r.points.slice()
      puntos[k]=giro.slice(2)
    }
    if(puntos)roads[j]={...roads[j],points:puntos}
  }
  // Lope de Vega se estrecha entre las dos tabernas. Mantener el
  // sentido hacia Jovellanos y la plaza con la misma entrada de garaje.
  const k=roads.findIndex(r=>r.name==='Calle Lope de Vega' && r.oneway && r.points.length===9 &&
    distance(r.points.at(-1),[-214.46,-49.1])<.08)
  if(k<0)return
  const p=roads[k]
  roads.splice(k,1,{...p,points:p.points.slice(0,-1)},
    {...p,...calzada,enlosado:true,width:2.545,points:p.points.slice(-2)})
}

// Desde Gerona la calle Real pasa entre hileras de casas que en algún
// punto distan menos de cinco metros. Una sola fila, incluida la bici,
// respeta ambas esquinas de Gravina y el quiebro del cruce con Infanta.
function calzadaReal(roads){
  const calzada={lanes:1,kerbs:[-1,-1],realSur:true}
  const giro=[-222.06,252.722]
  for(const [i,r] of roads.entries()){
    if(r.name==='Calle Gravina' && r.oneway && r.points.length===4 && distance(r.points[3],[-168.49,299.58])<.08)
      roads[i]={...r,...calzada,width:3.325}
    // La plataforma enlosada se estrecha en Braulio Moreno hasta
    // el arco de Real. El último tramo se cruza solo a pie.
    if(r.name==='Calle Braulio Moreno' && r.hw==='living_street' && distance(r.points[0],[-188.19,315.99])<.04)
      roads[i]={...r,enlosado:true,lanes:1,kerbs:[-1,-1]}
    if(!r.name && r.foot && r.layer===-1 && distance(r.points[0],[-178.44,319.17])<.04 &&
      distance(r.points.at(-1),[-188.19,315.99])<.04)roads[i]={...r,name:'Calle Braulio Moreno'}
    // El giro desde Murillo empezaba bajo la cornisa de Cisneros. Tomar
    // la curva un metro antes en las tres líneas que comparten el cruce.
    if(r.name!=='Calle Murillo' && r.name!=='Calle Cisneros' && r.name!=='Plaza Bendicho')continue
    const j=r.name==='Plaza Bendicho'?0:r.points.length-1
    if(distance(r.points[j],[-223.02,253.24])>.08)continue
    const points=r.points.slice()
    points[j]=giro
    roads[i]=r.name==='Calle Murillo' && r.oneway?{...r,...calzada,points,width:3.186}:{...r,points}
  }
  const i=roads.findIndex(r=>r.name==='Calle Real' && r.oneway && r.points.length===42 &&
    distance(r.points[7],[-212.26,375.62])<.08 && distance(r.points.at(-1),[-132.25,88.22])<.08)
  if(i<0)return
  const r=roads[i],p=r.points
  roads.splice(i,1,{...r,points:p.slice(0,8)},
    {...r,...calzada,width:2.798,points:p.slice(7,18)},
    {...r,...calzada,width:2.545,points:p.slice(17,36)},
    {...r,...calzada,width:3.397,points:p.slice(35)})
}

// En Tejar, el eje del extracto deja apenas 1,6 m hasta los pares y
// casi 8 m al otro lado. Desplazar cada cruce en las dos vías que lo
// comparten. Los tres tramos son de un carril y conservan sus sentidos.
function acerasTejar(roads){
  const una=r=>r.oneway && r.lanes===1 && r.width===6
  const sur=[1364.64,1507.11],norte=[1378.85,1462.33]
  const t=roads.find(r=>r.name==='Calle Tejar' && una(r) && r.points.length===11 &&
    distance(r.points[0],sur)<.08 && distance(r.points[1],norte)<.08)
  const m=roads.find(r=>r.name==='Calle Manuel Sánchez' && una(r) && r.points.length===2 &&
    distance(r.points[0],norte)<.08)
  const v=roads.find(r=>r.name==='Calle Villaricos' && una(r) && r.points.length===10 &&
    distance(r.points[7],sur)<.08)
  if(!t || !m || !v)return
  const a=[1362.255,1504.94],b=[1375.826,1460.755]
  const paso=(r,points,width)=>({...r,points,width,tejar:true,kerbs:[-1,-1]})
  roads[roads.indexOf(m)]=paso(m,[b,m.points[1]],3.342)
  // Los tramos consecutivos siguen en el mismo orden para mantener
  // los identificadores de los arcos que usa la partida.
  roads.splice(roads.indexOf(v),1,{...v,points:v.points.slice(0,7)},
    paso(v,[v.points[6],a,v.points[8]],3.338),{...v,points:v.points.slice(8)})
  roads.splice(roads.indexOf(t),1,paso(t,[a,b,t.points[2]],3.322),{...t,points:t.points.slice(2)})
}

// Preserve the original point IDs at both ends of each section. The two
// cycle tracks turn around the Trivium plinths, clear of the façades.
export function* surveyRoads(map){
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
  const adjust=road=>{
    // En Regiones, una sola fila de coches bordea las casas bajas.
    // Mantener la acera de Javier y la vuelta a la farmacia de Santiago.
    if(road.oneway && road.lanes===1){
      if(road.name==='San Francisco Javier' && distance(road.points[0],[1161.08,-462.35])<.1)
        return {...road,width:4.37}
      if(road.name==='Calle Dama' && distance(road.points.at(-1),[1344.4,-534.35])<.1)
        return {...road,width:4.344}
      if(road.name==='Calle Alta de la Iglesia' && distance(road.points.at(-1),[1226.05,-486.61])<.1)
        return {...road,width:4.37}
    }
    // De Jaén a Amanecer, Ferrocarril se estrecha a un solo carril.
    // Con el ancho residencial genérico se perdían las dos aceras.
    if(road.name==='Calle Ferrocarril' && road.oneway && road.lanes===1 &&
      distance(road.points[0],[1132.04,634.62])<.1 && distance(road.points.at(-1),[986.69,596.54])<.1)
      return {...road,width:4.28}
    // Frente a Play, la cebra de Lima acababa contra la pared. El tramo
    // de dos carriles empieza al otro lado de Jaén y conserva su ancho.
    if(road.name==='Calle Lima' && road.oneway && road.lanes===1 &&
      distance(road.points[0],[1057.49,580.12])<.1 && distance(road.points.at(-1),[1127.12,596.88])<.1)
      return {...road,width:4.56}
    // Bajo el arco del Diezmo sólo cabe un coche. El ancho genérico de
    // seis metros mandaba a los vehículos por las dos jambas de piedra.
    if(road.name==='Calle Padio del Diezmo')return {...road,name:'Patio del Diezmo',width:3.58}
    if(road.name==='Plaza del Diezmo')return {...road,width:3.971}
    // La pista de servicio de la finca experimental pasa bajo la
    // muralla de Jayrán. Conserva el paso privado, sin aceras ni rayas.
    if(road.private && !road.name && distance(road.points.at(-1),[-466.85,-68.79])<.1 &&
      road.points.some(p=>distance(p,[-596.66,-220.01])<.15))
      return {...road,hw:'track',width:4.142,kerbs:[-1,-1],pistaHoya:true}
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
    // Los dos cruces de las diagonales y el anillo de la Catedral se
    // comparten entre cuatro caminos. Llevarlos a los pasos libres
    // entre las cuatro filas de palmeras, sin mover las bocacalles.
    if(road.foot && (road.name==='Plaza de la Catedral' || !road.name && road.hw==='footway') &&
        distance(road.points[0],[-278,164])<35){
      const points=road.points.map(p=>distance(p,[-302.18,160.51])<.034?offset([-300.67,196.61],-13.16,-36.55,.331):
        distance(p,[-270.71,181.02])<.034?offset([-300.67,196.61],18.47,-24.48,.331):p)
      if(points.some((p,i)=>p!==road.points[i]))return {...road,points}
    }
    // El anillo de la plaza coincide con el borde de la nave y de la
    // Escuela de Arte. El eje peatonal discurre por delante de ambas
    // fachadas, enlazando Antonio Ledesma con General Tamayo y Gravina.
    if(road.name==='Plaza Virgen del Mar' && road.foot && road.points.length===40){
      return {...road,width:2.683,points:[[-74.79,338.43],[-72.62,333.68],[-68.94,319.368],
        [-78.29,317.21],[-86.448,315.055],[-84.881,307.068],[-80.3,287],[-74.192,251.81],
        [-71.75,249.61],[-81.494,251.113],[-83.075,263.714],[-93.362,294.843],
        [-101.586,297.999],[-109.728,312.759],[-119.76,316.74]]}
    }
    // La esquina del 20 de Eduardo Pérez quedaba abierta en la
    // planta baja por el eje de Conde Xiquena, pegado al chaflán.
    if(road.name==='Calle Conde Xiquena' && road.oneway && road.points.length===3 &&
      distance(road.points[1],[-232.76,138.66])<.08 && distance(road.points[2],[-234.52,173.97])<.08){
      return {...road,width:2.543,lanes:1,kerbs:[-1,-1],
        points:[road.points[0],road.points[1],[-233.475,145.741],[-235.479,168.661],road.points[2]]}
    }
    // A la salida de Real, el ancho de seis metros de Eduardo Pérez
    // se metía en el número 2. Centrar el carril entre los dos portales.
    if(road.name==='Calle Eduardo Pérez' && road.oneway && road.points.length===5 &&
      distance(road.points[0],[-138.85,200.31])<.08 && distance(road.points[1],[-198.85,184.03])<.08){
      return {...road,width:3.076,lanes:1,kerbs:[-1,-1],
        points:[road.points[0],[-144.495,199.851],...road.points.slice(1)]}
    }
    // En el quiebro de Siloy junto a la Unión quedaban 57 cm de
    // acera. Ajustar los dos carriles sin desplazar cruces ni portales.
    if(road.name==='Calle Siloy' && road.oneway && road.lanes===2 && road.points.length===8 &&
      distance(road.points[0],[-132.25,88.22])<.08 && distance(road.points[4],[-122.43,59.98])<.08)
      return {...road,width:5.624,kerbs:[-1,-1]}
    // El giro desde Séneca cortaba la esquina del número 14. Separar
    // el eje de la fachada y mantener los pasos de cebra de la plaza.
    if(road.name==='Calle Martínez Almagro' && road.oneway && road.points.length===7 &&
      distance(road.points[0],[-93.5,260.85])<.08 && distance(road.points[5],[-118.07,312.42])<.08){
      const p=road.points
      return {...road,width:3.376,kerbs:[-1,-1],enlosado:true,
        points:[p[0],[-92.439,264.063],p[1],p[2],p[3],p[5],p[6]]}
    }
    if(road.name==='Calle Séneca' && road.oneway && road.points.length===4 &&
      distance(road.points[3],[-93.5,260.85])<.08){
      // En la casa de las rejas salientes sólo quedan 4,35 m de
      // fachada a fachada. El eje pasa entre sus dos esquinas.
      return {...road,width:2.484,lanes:1,kerbs:[-1,-1],
        points:[road.points[0],[-114.884,255.593],[-112.246,255.976],road.points[3]]}
    }
    // El tramo bidireccional frente a la farmacia enlaza a la misma
    // anchura con General Tamayo, dejando libre la acera de la papelería.
    if(road.name==='Plaza Virgen del Mar' && !road.foot && !road.oneway && road.width===6.68)
      return {...road,width:5.072,kerbs:[-1,-1]}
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
    if(!road.foot && !road.oneway && road.width===6.68){
      // La calzada sigue con ese ancho al pie de la Escuela. Corregir
      // el quiebro frente al Instituto de la Juventud sin mover los
      // cruces extremos ni el arranque del carril de bicicletas.
      if(road.name==='Calle General Tamayo' &&
        (!road.cycle && road.points.some(p=>p[0]>0) || distance(road.points[0],[-26.24,352.78])<.11)){
        const points=road.points.map(p=>distance(p,[-22.52,353.92])<.11?[-22.52,353.107]:p)
        return {...road,points,width:5.072,kerbs:[-1,-1]}
      }
      if(!road.cycle && road.name==='Calle Gerona')return {...road,width:5.31,kerbs:[-1,-1]}
    }
    // La antigua fila de coches de San Leonardo es zona de estancia.
    if(road.name==='Calle San Leonardo' && road.oneway && road.width===4.7)
      return {...road,width:3.376,kerbs:[-1,-1]}
    // Un único carril entre los escaparates y los bolardos de la
    // Diputación. En García Alix la salida es de servicio sobre losas.
    if(road.width===6 && !road.foot){
      // En Ruiseñor hay poco más de ocho metros entre las casas.
      // Dejar las dos aceras sin aparcamiento hasta la esquina de Mirlo.
      if(road.name==='Calle Ruiseñor' && distance(road.points[0],[1335.89,-990.65])<.1)
        return {...road,width:4.832,kerbs:[-1,-1]}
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
    // de los escalones y un nodo de la carretera. El último punto de OSM
    // ya es la reja del fortín. El paseo al mirador se bifurca antes.
    if(road.hw==='steps' && road.points.length===27 && Math.hypot(road.points[0][0]+2579.05,road.points[0][1]-1220.6)<.04){
      return {...road,climb:true,points:[[-2599.78,1208.11],[-2599.81,1213.94],...road.points]}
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
  }
  const roads=[]
  for(let i=0;i<map.roads.length;i++){
    const r=map.roads[i]
    if(!refugios(r) && !sobreCable(r))roads.push(adjust(r))
    if(i%512===511)yield
  }
  // Algunos ajustes dividen una vía en varias. El siguiente necesita
  // ver el resultado del anterior, también al reanudar la carga.
  for(const apply of [bocacallesPaseo,acerasLachambre,acerasTejar,salidaPorLachambre,salidaDiputacion,
    salidaRueda,pasoPavia,callesChanca,calzadasVilches,callesJardin,plataformaLeonardo,salidasPurchena,
    acerasSantiago,juntoAlConvento,calleValente,calzadaReal,callesSebastian,calleManuelLuque,callesAlmanzor,crucesBajas,callejonSereno]){
    yield
    apply(roads)
  }
  yield
  // Los seis metros genéricos de Hospital llegan a cubrir el zócalo
  // del museo. Respetar su único carril y el paso por la acera de enfrente.
  for(const [i,t] of roads.entries()){
    // La última manzana de Chantre se estrecha entre las puertas.
    // Mantener los cruces y el sentido hacia la plaza. A ambos lados del
    // cruce de Clarín hay menos de cuatro metros entre las casas.
    if(t.name==='Calle Chantre' && t.oneway && t.points.length===8 &&
      distance(t.points[5],[-637.08,56.2])<.034 && distance(t.points[7],[-694.61,52.16])<.034){
      roads.splice(i,1,{...t,points:t.points.slice(0,5)},
        {...t,points:t.points.slice(4,6),width:2.678,kerbs:[-1,-1],chantre:true},
        {...t,points:t.points.slice(5),width:2.141,kerbs:[-1,-1],chantre:true})
      continue
    }
    if(t.name==='Calle Clarín' && !t.foot && !t.oneway && t.points.length===5 &&
      distance(t.points[4],[-637.59,48.54])<.034){
      roads.splice(i,1,{...t,points:t.points.slice(0,3)},
        {...t,points:t.points.slice(2,4),width:2.687,lanes:1,kerbs:[-1,-1],chantre:true},
        {...t,points:t.points.slice(3),width:2.091,lanes:1,kerbs:[-1,-1],chantre:true})
      continue
    }
    // Pedro Jover. El ancho genérico cubría los portales del 32 al 26.
    // Entre Atarazanas y San Juan el modelo deja paso a una fila de
    // coches. Se conservan el sentido, los cruces y el eje importado.
    if(t.name==='Calle Pedro Jover' && t.oneway){
      const linea={...t,kerbs:[-1,-1],jover:true}
      if(t.points.length===8 && t.lanes===2 && distance(t.points[3],[-652.02,207.69])<.034){
        roads.splice(i,1,{...linea,points:t.points.slice(0,4),width:3.176,lanes:1},
          {...linea,points:t.points.slice(3),width:5.22})
      }else if(t.points.length===2 && distance(t.points[1],[-527.56,257.68])<.034)
        roads[i]={...linea,width:3.176}
      else if(t.points.length===2 && distance(t.points[1],[-463.94,280.05])<.034)
        roads[i]={...linea,width:5.326}
    }
    // La boca de Lucero se solapaba con la acera de enfrente.
    if(t.name==='Calle Lucero' && !t.oneway && t.width===6 && t.points.length===4 &&
      distance(t.points[0],[-565.03,242.25])<.034){
      roads.splice(i,1,{...t,points:t.points.slice(0,2),width:4.628,kerbs:[-1,-1]},
        {...t,points:t.points.slice(1)})
    }
    if(t.name==='Calle Hospital' && t.oneway && t.lanes===1 && t.points.length===11 &&
      distance(t.points.at(-1),[-453.41,282.45])<.08)
      roads[i]={...t,width:3.376,kerbs:[-1,-1],hospital:true}
    // En el tramo de un solo carril de General Luque, los seis metros
    // por defecto dejaban la puerta de la Misericordia en la calzada.
    if(t.name==='Calle General Luque' && t.oneway && t.lanes===1 && t.points.length===2 &&
      distance(t.points[1],[-743.31,172.25])<.034)
      roads[i]={...t,width:3.568,kerbs:[-1,-1]}
  }
  // Al sur de Pedro Jover, la acera de poniente de la Reina baja
  // hasta el pie del paseo de San Luis. Se mantienen los dos carriles.
  const reina=roads.findIndex(t=>t.name==='Calle de la Reina' && t.oneway && t.lanes===2 &&
    t.points.length===21 && distance(t.points[9],[-453.41,282.45])<.08)
  if(reina!==-1){
    const t=roads[reina]
    roads.splice(reina,1,{...t,width:5.52,kerbs:[-1,-1],hospital:true,points:t.points.slice(0,10)},
      {...t,points:t.points.slice(9)})
  }
  // Entrada desde Gerona. El eje pasaba a 2,56 m de las viviendas.
  // Repartir el ancho libre entre las dos aceras sin mover los cruces.
  const alvarez=roads.findIndex(r=>r.name==='Calle Álvarez de Castro' && r.oneway && r.width===6 &&
    r.points.length===4 && distance(r.points[1],[-110.96,423.53])<.08 && distance(r.points[3],[-74.79,338.43])<.08)
  if(alvarez>=0){
    const r=roads[alvarez],p=r.points
    roads.splice(alvarez,1,{...r,points:p.slice(0,2)},
      {...r,points:[p[1],[-76.158,343.117],p[3]],width:3.249,kerbs:[-1,-1]})
  }
  enlaceCable(roads)
  extendPromenade(roads)
  pasosBendicho(roads)
  // El paseo de Oliveros se detenía antes de la acera, dejando la
  // zona infantil sin salida en el GPS. Cruzar el carril bici por el
  // extremo del sendero, sin prolongar la calzada dentro del jardín.
  roads.push({name:'Parque de Oliveros',hw:'footway',width:2.41,foot:true,
    points:[[323.43,596.79],[326.4,596.24],[329.31,595.79],[332.17,596.97]]})
  return {...map,roads,trackControls,cornerClearance}
}
