import { juventudPlaces, ciudadJardin, zapillo } from './juventud-plan.js'
import { localCoast } from './litoral-plan.js'
import { localMarket } from './quemadero-plan.js'
import { goletaPlaces } from './goleta-plan.js'
import { plazasLocales } from './plazas-plan.js'
import { galenoLocal } from './galeno-plan.js'
import { molinosPlaces, losMolinos } from './molinos-plan.js'
import { regionesPlaces, regiones, sanLuis } from './regiones-plan.js'
import { nuevaPlaces, nuevaAndalucia } from './nueva-plan.js'
import { eastPlaces, mediterraneo, mediterraneoAxis, rotary, minerals } from './east-plan.js'
import { sportsPlaces, sportsDistrict } from './sports-plan.js'
import { along, clamp, distance, mix, offset, random, TAU } from './math.js'
import { emptyMap, roadFromTags } from './geo.js'
import { localStreets } from './barrios.js'

// The rail deck is also the walkable surface of the Cable Inglés viewpoint.
export const cablePath=[[390,725,1.58],[305,745,5.65],[245,762,8.68],[177,787,12.25],[126,812,14.8],[76,850,16.36],[54,880,17],[-39,1014,17]]
export const cableWidth=i=>i===cablePath.length-1?15:4.733

// Geographic reference points, kept separate from the independent fallback road layout.
// A destination is snapped onto a street in the active network when used.
export const places = [
  ['Alcazaba',-615,-41,'fort',[-570,24.38],[-618,-19],-.348],
  ['Cable Inglés',390,725,'pier',[390,725],[305,745],.055,[400,709]],
  ['Puerta de Purchena',0,-193,'plaza',[1,-171],[2,-214],-.198],
  ['Catedral de la Encarnación',-299,149,'church',[-297,136],[-299,177],-.191,[-302,87]],
  ['Playa del Zapillo',1460,1670,'beach',[1458,1716],[1300,1600],.033],
  ['Rambla de Almería',356,75,'palm',null,[453,-147],.034],
  ['Paseo de Almería',32,158,'palm',[33,138],[15,-53],.05,[66,155]],
  ['Plaza Vieja',-294,-28,'plaza',[-278,-13],[-321,-34],-.183,[-307,11]],
  ['Estación de ferrocarril',704,600,'train',[691,578],[704,612],-.109],
  ['Estadio de los Juegos Mediterráneos',2545,-4,'stadium',[2407,-4],[2545,-4],-.024,[2423.7,11]],
  ['Cerro de San Cristóbal',-395,-263,'fort',[-396,-236],[-610,163],.017],
  ['Plaza de Toros',95,-716,'stadium',[95,-649],[95,-716],-.136],
  ['Parque de las Familias',1708,1090,'palm',[1673,1088],[1689,1043],-.056],
  ['Parque Nicolás Salmerón',-465,410,'palm',[-462,409],[-357,457],.012,[-462,386]],
  ['Mercado Central',122,-38,'plaza',[127,-81],[122,-38],-.124,[133,-130]],
  ['Auditorio Maestro Padilla',1769,1778,'plaza',[1755,1837],[1758,1778],-.097],
  ['Plaza de las Velas',92,610,'plaza',[89,628],[110,581],-.137],
  ['Faro de San Telmo',-2515,1282,'pier',[-2505,1266],[-2515,1282],-.18,[-2464,1171]],
  ['Casa del Cine',2063,-1310,'plaza',[2067,-1278],[2067,-1308],-.103,[2047,-1261]],
  ['Universidad de Almería',5432,1215,'plaza',[5433,1263],[5432,1216],-.061,[5435,1314]],
  ['La Chanca',-1124,118,'plaza',[-1152,116],[-1040,52],-.088],
  ['Parque del Andarax',3014,1979,'palm',[3112,1640],[3058,1640],.038,[3012,2043]],
  ['La Cañada de San Urbano',4982,-69,'church',[4982,-56],[4982,-91],-.129,[4986,-52]],
  ['Centro Comercial Mediterráneo',1482,-1521,'plaza',[1581,-1512],[1552,-1517],-.156,[1573,-1476]],
  ['Hospital Universitario Torrecárdenas',2048,-2490,'plaza',[2048,-2414],[2048,-2488],-.103],
  ['Centro Comercial Torrecárdenas',2601,-2519,'plaza',[2600,-2413],[2601,-2519],-.103],
  ['Estadio Juan Rojas',1657,-2451,'stadium',[1657,-2364],[1657,-2451],-.101],
  ['Plaza de Barcelona',693,373,'palm',[709,392],[682,344],-.029,[710,380]],
  ['Plaza de Pavía',-896,122,'plaza',[-896,141],[-896,112],-.07,[-896,146]],
  ['Jardines de la Hoya',-489,-183,'palm',[-484,-169],[-551,-147],-.103,[-480,-178]],
  ['Carrefour Almería',1759,-153,'plaza',[1721.8,-137],[1756,-149.56],.03,[1724,-134.56]],
  ['Mirador del Muro de la Vela',-641,-76,'fort',[-644,-78],[-575,-46],-.064,[-566,28]],
  ['Fuente de los Peces',-270,476,'palm',[-267,463],[-270,476],-.16,[-267,448]],
  ['Mirador del Cable Inglés',-34,1007,'pier',[-32,1004],[-66,1047],.033,[400,709]],
  ['Parque de las Almadrabillas',107,851,'palm',[125,851],[107,850],-.031,[161,799]],
  ['Cuevas del Pecho',-875,-95,'plaza',[-889,-97],[-873,-92],-.02,[-986,13]],
  ...sportsPlaces,
  ...eastPlaces,
  ...nuevaPlaces,
  ...regionesPlaces,
  ...molinosPlaces,...goletaPlaces,
  ['Fuente del Rafael Florido',1476,46,'plaza',[1474,20],[1477,46],.012,[1466,-3]],
  ['Glorieta de Sierra Alhamilla',1494,324,'pin',[1516,349],[1493,324],.017,[1481,267]],
  ['Glorieta de Lentisco',1523,561,'palm',[1516,546],[1525,561],.05,[1507,494]],
  ...juventudPlaces,
  ['Surbus · Parque Carrefour',1497,-146,'bus',[1502.33,-149.5],[1495.5,-141.7],-.052,[1494,-105]],
  ['Surbus · Estadio Mediterráneo',2718,-128,'bus',[2721.89,-126.44],[2714,-130],-.055,[2781,-127]],
  ['Parada de taxis · La Intermodal',715,577,'car',[714.968,569.783],[712.82,579.624],-.108,[680,586]],
  ['Patinete · Avenida del Mediterráneo',1500,-168,'scooter',[1500.486,-162.34],[1502.25,-215.1],.112,[1495,-196]],
  ['Gasolinera Carrefour',1882,-229,'car',[1899,-252],[1887,-234],-.057,[1872,-264]],
  ['Llama y planta al viento',2204,273,'pin',[2204.7,285.671],[2204,273],-.202,[2222.4,283.31]],
  ['Compañía de María',295.35,-9.72,'church',[261.619,15.979],[282.125,6.975],-.294,[261.818,4.107]]
].map(([name,x,z,icon,access,face,pitch,carAccess],id)=>({name,p:[x,z],icon,id,access,face,pitch,carAccess}))

// A public entrance on the road and a point of interest inside a park may
// be hundreds of metres apart. The GPS and fast travel share both endpoints.
export function destination(place,drive){
  return drive && place?.carAccess || place?.access || place?.p
}

// Framing from the kerb, where the view often differs from the pedestrian entrance.
const roadside=new Map([
  [0,[-619,-21,-.202]],[1,[385,727,.012]],[33,[385,727,.012]],[2,[6,-221,-.077]],[3,[-300,177,-.036]],
  [7,[-307,-28,-.026]],[9,[2461,-4,-.107]],[40,[2033,-100,-.158]],[41,[1946,-67,-.161]],[11,[95,-710,-.038]],
  [14,[123,-45,-.023]],[15,[1759,1778,-.028]],[30,[1761,-145,.015]],[31,[-619,-21,-.202]]
])
export const arrivalView=place=>place.roadside || roadside.get(place.id) || (place.face && [...place.face,clamp((place.pitch||0)*.28,-.067,.095)])

export const districts = [
  ['Centro',27,47], ['Casco histórico',-318,75], ['La Chanca',-1100,96],
  ['Pescadería',-1470,235], ['El Quemadero',-370,-827],['Plaza de Toros',100,-760],
  ['Barrio Alto',760,-570], ['Los Ángeles',350,-1570], ['Piedras Redondas',1236,-2137],
  ['Torrecárdenas',1550,-2570], ['San Luis',1335,-905],['Regiones Devastadas',1200,-446],
  ['Nueva Andalucía',1327,16], ['Los Molinos',2261,-886],['El Diezmo',1661,-481],
  ['La Goleta',2500,350], ['Vega de Acá',2440,1190],['Cortijo Grande',1680,651],
  ['Ciudad Jardín',1120,939],['El Zapillo',1275,1447],['Nueva Almería',2060,1825],
  ['Oliveros',437,412],['Puerto de Almería',-550,904],['Las Almadrabillas',380,936],
  ['San Miguel',851,1360],['La Cañada',5068,110],['Universidad',5310,1240],
  ['Costacabana',7050,1000],['Barranco Caballar',-2490,680],['El Puche',2960,-795],
  ['Araceli',1013,-1578],['Altamira',601,42],['La Hoya',-489,-183],['La Loma',1804,-948]
]
export function district(x,z) {
  let nearest=Infinity, name='Almería'
  for (const [n,a,b] of districts) {
    const d=(x-a)**2+(z-b)**2
    if (d<nearest) {nearest=d; name=n}
  }
  return name
}

// The coastal profile is also used to place the distant sea if a street extract lacks a coastline.
export const shore = [
  [-5200,2180],[-3500,1540],[-2810,1200],[-2590,1360],[-2511,1326],[-2484,1299],[-2476,1241],[-2380,1150],[-2020,925],
  [-1880,695],[-1750,565],[-1520,483],[-1220,390],[-925,398],[-624,467],
  [-390,541],[-91,747],[82,870],[159,894],[208,905],[409,961],[601,1070],[755,1176],
  [925,1328],[1180,1540],[1460,1790],[1710,1988],[1820,2094],[2050,2174],
  [2380,2224],[2770,2212],[3180,2157],[3540,2072],[4100,1802],[4850,1526],
  [5220,1440],[6200,1290],[7060,1200],[7850,1120],[9700,1051]
]
export function coastZ(x) {
  // La costa está ordenada de oeste a este. Cada punto de relieve
  // busca su tramo, incluidos los que quedan fuera de los extremos.
  let i=1,last=shore.length-1
  while(i<last){
    const mid=(i+last)>>1
    if(shore[mid][0]<x)i=mid+1
    else last=mid
  }
  const a=shore[i-1], b=shore[i]
  return mix(a[1],b[1],(x-a[0])/(b[0]-a[0]))
}
export const quays = [
  [[-1950,568],[-1600,406],[-1250,350],[-958,309],[-928,577],[-1371,583],[-1362,655],[-1742,672],[-1666,894],[-1724,909]],
  [[-1680,810],[-996,774],[-980,840],[-1650,875]],
  [[-938,321],[-496,430],[-27,684],[105,815],[78,862],[-122,799],[-236,1139],[-289,1112],[-190,845],[-218,823],[-316,1016],[-482,933],[-365,730],[-614,612],[-734,828],[-883,798]],
  [[-1803,791],[-1381,1342],[-135,1540],[4,1579],[8,1543],[-131,1505],[-1364,1305],[-1778,760]],
  [[528,985],[802,1122],[970,1339],[917,1361],[780,1195],[716,1217],[665,1142],[514,1074]],
  [[553,1083],[468,1308],[774,1438],[784,1419],[505,1294],[580,1093]]
]

// A playable, self-contained interpretation with measured landmarks and schematic side streets.
// Never merged into downloaded OSM data.
export function fallbackMap() {
  const data=emptyMap('local')
  let rng=random(4023)
  function way(name,points,width=6,opts={}) {
    const highway=opts.highway || (width>=9?'secondary':'residential')
    const r=roadFromTags({highway,name,width,...opts},points)
    if (r) data.roads.push(r)
    return points
  }
  const walk=(name,p,w=4)=>way(name,p,w,{highway:'pedestrian'})
  function polygon(kind,points) { data.areas.push({kind,points}) }
  function round(x,z,r,kind='plaza') {
    polygon(kind,Array.from({length:18},(_,i)=>[x+r*Math.cos(i*TAU/18),z+r*Math.sin(i*TAU/18)]))
  }
  function pair(name,points,sep,w,green=true) {
    const sides=[-1,1].map(s=>points.map((p,i)=>{
      const a=points[Math.max(0,i-1)], b=points[Math.min(i+1,points.length-1)]
      const d=distance(a,b)
      return [p[0]+s*(a[1]-b[1])*sep/d,p[1]+s*(b[0]-a[0])*sep/d]
    }))
    way(name,sides[0].slice().reverse(),w,{oneway:'yes',highway:'primary',lanes:2})
    way(name,sides[1],w,{oneway:'yes',highway:'primary',lanes:2})
    if (green) polygon('park',sides[0].concat(sides[1].slice().reverse()))
    return sides
  }
  // Each quarter has its own orientation. Only the main axes and selected streets are labelled.
  function quarter(a,b,c,d,cols,rows,drift=0,style=0,adjust,names={}) {
    const pts=Array.from({length:rows+1},(_,j)=>{
      const f=j/rows, u=along(a,d,f),v=along(b,c,f)
      return Array.from({length:cols+1},(_,i)=>{
        const p=along(u,v,i/cols)
        if (j && i && i<cols && j<rows) {
          p[0]+=(rng()-.5)*drift
          p[1]+=(rng()-.5)*drift
        }
        return p
      })
    })
    adjust?.(pts)
    for (let j=0; j<=rows; j++) way(names[j]||'',pts[j],style===1?4.1:style===2?7.2:5.8)
    for (let i=0; i<=cols; i++) {
      const row=pts.map(r=>r[i])
      if (style===1 && i%4===2) walk('',row,3.8)
      else way('',row,style===1?4.5:style===2?7:5.6)
    }
  }

  // Mar y puerto
  const fish=Array.from({length:33},(_,i)=>[-270+Math.cos(i*TAU/32)*18,476-Math.sin(i*TAU/32)*18])
  way('',fish,8.48,{junction:'roundabout',lanes:2,highway:'secondary'})
  way('Carretera de Málaga',[[-3400,1380],[-2920,1140],[-2650,1110],[-2464,1171],[-2196,927],[-2004,755],[-1892,530],[-1743,422],[-1480,359],[-1170,304],[-902,265],[-693,294],[-522,358],fish[14]],13,{lanes:4})
  walk('Acceso al faro de San Telmo',[[-2464,1171],[-2514,1193],[-2493,1225],[-2531,1235],[-2528,1257],[-2517,1258],[-2515,1270],[-2505,1270]],2.5)
  round(-2515,1265,12,'plaza')
  way('Avenida del Parque',[[-1170,304],[-903,317],[-680,344],[-522,404],[-293,514],[-106,643],[55,756],[254,836],[360,880]],13.6,{lanes:4})
  way('Parque de Nicolás Salmerón',[[-951,226],[-812,233],[-660,281],[-471,354],[-270,448],[-147,521],[40,660],[98,703]],8)
  polygon('park',[[-1170,257],[-941,222],[-796,223],[-514,333],[-300,411],[-150,493],[112,683],[92,790],[-311,531],[-671,361],[-962,325],[-1170,310]])
  round(-270,476,13.89,'plaza')
  walk('Paseo del Parque Viejo',[[-880,281],[-694,316],[-525,381],[-462,409],[-376,448],[-308,481],fish[17]],4.86)
  walk('',[[-452,390],[-462,409],[-472,431]],3)
  way('Avenida de la Reina Regente',[fish[29],[-142,554],[62,691],[235,790],[360,880]],13,{lanes:4})
  way('Paseo de San Luis', [[-1312,299],[-1248,487],[-1115,517],[-954,508]],8)
  way('Muelle de Levante',[fish[22],[-332,609],[-124,760],[-161,833],[-259,1098]],8)
  way('Muelle de Poniente',[[-805,304],[-810,618],[-849,781]],7)
  const cape=[[360,880],[512,923],[685,1034],[898,1200],[1174,1402],[1449,1601],[1638,1739],[1673,1796],[1675,1853]]
  way('Avenida de Cabo de Gata',cape,13.4,{lanes:4})
  const circle=Array.from({length:33},(_,i)=>[1699+Math.cos(i*TAU/32)*24,1853-Math.sin(i*TAU/32)*24])
  way('',circle,8.5,{junction:'roundabout',lanes:2,highway:'secondary'})
  round(1699,1853,19.5,'park')
  way('Avenida de Cabo de Gata',[[1723,1853],[1831,1870],[2071,1905]],10.4)
  polygon('plaza',[[1717,1726],[1827,1729],[1829,1856],[1725,1840]])
  walk('Plaza de Alfredo Kraus',[[1723,1853],[1759,1826],[1797,1829],[1849,1836]],3.23)
  for(const [segment,t,name] of [[0,.5,'Club Náutico'],[1,.76,'Almadrabillas'],[2,.51,'San Miguel'],
    [3,.65,'Villa García'],[4,.35,'California'],[4,.83,'Cabo de Gata'],[5,.36,'Zapillo'],[6,.64,'El Palmeral']]){
    const [a,b]=cape.slice(segment,segment+2)
    const yaw=Math.atan2(b[0]-a[0],a[1]-b[1])
    for (const side of [-1,1])data.stops.push([...offset(along(a,b,t),8.65*side,side*12,yaw),name])
  }
  const paseo=[[795,1157],[931,1277],[1206,1496],[1480,1721],[1737,1937],[1854,2028],[2052,2108],[2391,2150],[2800,2143],[3205,2085]]
  walk('Paseo Marítimo Carmen de Burgos',paseo,10)
  way('Avenida de Nueva Almería',[circle[28],[1870,1968],[2043,2043],[2395,2075],[2870,2061],[3205,2020]],10.4)
  way('Carretera de Cabo de Gata',[[3205,2020],[3640,1925],[4130,1720]],10.4)
  data.river.push([[3948,-2652],[3859,-2191],[3659,-1690],[3528,-1091],[3480,-432],[3496,16],[3539,675],[3518,991],[3438,1572],[3357,1987],[3306,2141]])
  way('Carretera de la Universidad',[[4130,1720],[4758,1460],[5264,1350],[6320,1129],[7610,995]],8)
  polygon('sand',paseo.concat(shore.filter(p=>p[0]>=755 && p[0]<=3540).reverse()))
  polygon('plaza',[[77,816],[166,821],[231,883],[213,894],[154,883],[87,865]])
  walk('Parque de las Almadrabillas',[[164,799.8],[160,825],[155,848],[135,851],[123,851]],3.06)
  polygon('park',[[360,836],[712,998],[855,1217],[518,1058],[341,965]])
  polygon('park',[[162,762],[506,648],[576,659],[506,743],[311,825],[167,875]])
  polygon('park',[[2850,1212],[3311,1258],[3220,2019],[2870,2061],[2822,1775]])
  polygon('park',[[1552,814],[1850,882],[1890,1302],[1615,1328]])
  polygon('park',[[1820,1830],[2032,1802],[2134,1998],[1873,1958]])

  // Casco histórico
  walk('Paseo de Almería',[[0,-193],[15,-53],[26,77],[46,267],[70,467],[82,552]],4.345)
  walk('Calle de las Tiendas',[[0,-193],[-81,-130],[-107,-79],[-105,-25],[-94,4],[-107,97]])
  walk('Calle Real',[[-107,97],[-144,170],[-171,236],[-208,329],fish[6]])
  way('Calle de la Reina',[[-309,11],[-329,78],[-396,241],[-485,368]],5.1)
  way('Calle de la Almedina',[[-471,354],[-514,248],[-578,158],[-594,54]],5.2)
  galenoLocal(data)
  way('Calle Almanzor',[[-309,11],[-385,4],[-478,11],[-530,21],[-566,28],[-594,54],[-635,25],[-685,21]],4.6)
  way('Calle de la Unión',[[-845,234],[-794,161],[-700,131],[-578,158],[-421,202],[-305,242],[-171,236],[-62,233],[46,267]],4.9)
  way('Calle General Tamayo',[[-241,321],[-138,341],[-19,353],[57,355],[227,348]],5.7)
  way('Calle de la Infanta',[[-274,393],[-124,428],[-28,459],[70,467],[188,452]],5.6)
  way('Calle de la Rambla',[[-1170,304],[-1092,197],[-960,152],[-922,147],[-872,145],[-865,118],[-759,87],[-700,131]],6.5)
  way('Calle Pedro Jover',[[-948,290],[-823,199],[-682,201],[-514,248],[-396,241],[-225,295],[-124,307]],5.4)
  way('Calle de la Estación',[[-752,266],[-759,87],[-675,41],[-594,54],[-490,59],[-329,78],[-241,104],[-107,97],[26,77]],5.2)
  walk('Calle de Lope de Vega',[[-388,151],[-338,149],[-265,149],[-200,135],[-118,140],[35,158]])
  walk('',[[-302,85],[-301,106],[-301,134],[-299,149]],4.1)
  polygon('plaza',[[-310,78],[-292,83],[-292,140],[-309,140]])
  way('Calle de las Cruces Bajas',[[-458,110],[-490,59],[-462,-20],[-405,-84],[-346,-105],[-270,-139],[-117,-171],[0,-193]],5.1)
  walk('Calle Jovellanos',[[-282,-28],[-196,-31],[-105,-25],[17,-26]])
  walk('Plaza de la Constitución',[[-309,11],[-302,-13],[-282,-13],[-282,-28],[-282,-48],[-308,-48],[-308,-13],[-302,-13]],3.42)
  way('Calle de Mariana',[[-202,-154],[-196,-31],[-197,45],[-200,135],[-231,231],[-241,321],[-274,393],[-319,455]],4.7)
  way('Calle Trajano',[[-63,-91],[-40,65],[-62,233],[-65,317],[-89,439],[-91,531]],4.6)
  way('Calle de la Palma',[[-421,-64],[-406,47],[-434,153],[-448,256],[-522,358]],4.5)
  way('Calle de las Conchas',[[-1272,275],[-1192,137],[-1110,92],[-948,78],[-809,21],[-740,71]])
  way('Calle de la Hoya',[[-594,54],[-530,2],[-458,-65],[-412,-149],[-488,-182],[-553,-190]],4.4)
  walk('Acceso a la Alcazaba',[[-566,28],[-618,-19],[-575,-46],[-647,-79],[-755,-118],[-797,-109],[-808,-145]],3)
  walk('Muralla de Jayrán',[[-578,-92],[-497,-130],[-471,-188],[-395,-263]])
  way('Camino de San Cristóbal',[[0,-193],[-76,-274],[-141,-307],[-196,-364],[-300,-349],[-375,-303],[-395,-263]],5.3)
  way('Calle de la Alfarería',[[-1459,358],[-1440,83],[-1247,-53],[-988,11],[-922,94],[-922,147],[-903,317]],6)
  polygon('plaza',[[-922,90],[-868,90],[-871,145],[-922,147]])
  walk('Plaza de Pavía',[[-922,94],[-896,92],[-896,146]],4.3)
  walk('',[[-922,136],[-896,136],[-868,136]],3.4)
  quarter([-1743,422],[-1300,335],[-1230,-80],[-1488,27],6,6,36,1)
  quarter([-1264,327],[-921,272],[-945,2],[-1212,-90],6,6,27,1)
  polygon('rock',[[-1012,-31],[-998,-178],[-868,-243],[-813,-173],[-855,-45],[-911,-22]])
  walk('Cuevas del Pecho',[[-988,11],[-942,-14],[-910,-37],[-889,-57],[-885,-77],[-884,-98],[-885,-118],[-907,-140]],2.83)
  walk('',[[-945,2],[-942,-14],[-944,-42],[-926,-64],[-920,-77],[-923,-98],[-932,-116],[-907,-140]],2.63)
  walk('',[[-920,-77],[-906,-73],[-885,-77]],2.5)
  polygon('rock',[[-853,-165],[-697,-255],[-485,-319],[-335,-255],[-468,-112],[-545,-41],[-628,33],[-740,6]])
  polygon('park',[[-637,-126],[-575,-116],[-550,-63],[-558,-37],[-598,-34],[-637,-47]])
  polygon('plaza',[[-823,-166],[-784,-182],[-768,-165],[-766,-89],[-791,-104],[-836,-120]])
  for (const [x,z,r] of [[-294,-28,39],[-299,149,32],[0,-193,27],[-94,4,27],[-896,122,28],[90,-232,26],[82,552,39]]) round(x,z,r)

  // Rambla, Ensanche y estación
  const rambla=[[43,787],[92,610],[176,399],[265,215],[356,75],[453,-147],[558,-420],[613,-702],[621,-1010],[616,-1500],[698,-1988],[793,-2620],[950,-3250]]
  pair('Avenida Federico García Lorca',rambla,22,9)
  walk('Rambla de Almería',[rambla[0],[74,677],[90,657],[91,640],rambla[1],[111.11,562],...rambla.slice(2)],8)
  polygon('plaza',[[94,557],[126,568],[90,679],[57,670]])
  way('Rambla del Obispo Orberá',[[0,-193],[82,-146],[208,-109],[334,-101],[480,-130],[535,-146]],10)
  walk('Mercado Central',[[134,-144],[127,-82],[122,-38],[116,15]],2.95)
  polygon('plaza',[[124,-141],[143,-135],[135,-66],[118,-66]])
  way('Calle de Javier Sanz',[[208,-109],[186,8],[182,166],[176,277],[176,399]],7)
  walk('Calle de Reyes Católicos',[[15,-53],[111,43],[127,149],[134,258]],5.2)
  way('Calle de Reyes Católicos',[[134,258],[174,341]],5.2)
  way('Calle de Navarro Rodrigo',[[20,18],[186,8],[273,13],[423,25]],6.2)
  way('Calle de las Méndez Núñez',[[35,158],[127,149],[182,166],[298,172],[382,192]],5.8)
  way('Calle de Rueda López',[[46,267],[134,258],[176,277],[294,295]],6.1)
  way('Calle de San Leonardo',[[90,-232],[228,-197],[381,-210],[514,-245]],6.5)
  way('Calle de Murcia',[[90,-232],[161,-316],[262,-384],[422,-451],[600,-491]],7.3)
  way('Calle de Granada',[[0,-193],[90,-232],[109,-437],[132,-582],[180,-795],[200,-1110],[153,-1456],[231,-1809],[315,-2114],[346,-2740]],9.4)
  way('Avenida de Pablo Iglesias',[[90,-232],[212,-302],[285,-444],[346,-672],[370,-864],[373,-1229],[460,-1600]],8)
  way('Avenida de Vilches',[[-216,-552],[24,-621],[64,-644],[95,-645],[149,-656],[331,-621],[649,-636]],8)
  polygon('plaza',[[36,-765],[95,-782],[146,-749],[147,-692],[137,-659],[43,-649]])
  walk('Acceso a la Plaza de Toros',[[95,-645],[95,-665],[95,-690]],2.72)
  way('Avenida del Mar',[[-1323,-241],[-928,-487],[-642,-550],[-216,-552],[0,-193]],8.2)
  way('Calle del Calvario',[[-1440,83],[-1365,-153],[-1323,-241],[-810,-393],[-474,-493],[-216,-552]],7)
  way('Calle de la Estrella',[[-455,-543],[-351,-954],[-254,-1290],[-197,-1651]],6)
  const barcelona=Array.from({length:33},(_,i)=>[693+Math.cos(i*TAU/32)*17.2,373-Math.sin(i*TAU/32)*17.2])
  way('Plaza de Barcelona',barcelona,8.5,{junction:'roundabout',lanes:2,highway:'secondary'})
  way('Avenida de la Estación',[[82,552],[177,495],[353,474],[485,455],barcelona[18]],12.8,{lanes:4})
  way('Avenida de la Estación',[barcelona[1],[793,356]],12.8,{lanes:4})
  way('Calle de Altamira',[[718,-385],[608,-155],[538,9],[485,184],[485,455],[540,652],[587,649],[647,623]],8.4)
  walk('Acceso al Cable Inglés',[[563,647],[554,672],[426,717],[390,725]],3.8)
  walk('',[[390,725],[390,706]],3.3)
  way('Calle del Doctor Gregorio Marañón',[[430,271],[537,222],[570,198],[638,183],[732,159],[842,154]],7)
  way('Calle de los Hermanos Machado',[[114,661],[218,694],[314,702],[390,706],[419,715],[443,736],[597,802],[877,843]],8)
  way('Calle de la Reina Regente',[[82,552],[40,660],[55,756]])
  way('Calle de Gerona',[[147,-36],[82,145],[-9,283],[-145,428],[-216,514]],4.8)
  way('Calle de la Merced',[[150,-537],[225,-554],[262,-384],[228,-197],[208,-109]])
  way('Carretera de Ronda',[[486,977],[546,816],[624,658],[639.08,596.36],[649.95,552],barcelona[23]],12.8,{lanes:4})
  way('Acceso a la Estación',[[639.08,596.36],[685.78,584.09],[710.55,575.04],[732.65,564.12],[757.3,546.61],[748,522],[671,546],[649.95,552]],4.1,{highway:'service',oneway:'yes'})
  way('Calle de Marqués de Comillas',[[243,296],[461,325],[717,298]],6.6)
  const mineralRing=rotary(way,round,minerals,21.373,9.23)
  const avenue=mediterraneoAxis({way,walk,round,polygon,sirena:circle})
  sportsDistrict({way,walk,polygon,round,data,mineralRing,avenue})
  nuevaAndalucia({way,walk,polygon,round,data,minerals:mineralRing,barcelona,avenue})
  round(693,373,12.9,'park')
  polygon('plaza',[[624,372],[621,298],[716,298],[696,352],[675,373],[654,380]])
  polygon('plaza',[[624,534],[894,425],[994,524],[725,673]])
  // The cut-and-cover section of the rail approach is not a surface track.
  const approach=[[-25,17.42],[33,17.42],[72,16.27],[143,11.315]]
    .map(([u,v])=>offset([704,612],u,v,-.371))
  data.rail.push([...approach,[985,494],[1168,426],[1267,385]],[[2859,-454],[3216,-836],[3420,-1595],[3388,-3072]])

  // Barrios al norte y al este
  const aisle=p=>way('',p,6.8,{highway:'service',service:'parking_aisle'})
  const azana=mediterraneo({way,avenue,polygon,round,walk,aisle,data,minerals:mineralRing})
  way('Avenida de la Cruz de Caravaca',[[-524,-1155],[116,-1104],[490,-1251],[839,-1245],[1614,-1320]],9.8)
  way('Avenida de la Constitución',[[-310,-1703],[231,-1809],[693,-2029],[1082,-2095],[1626,-2076]],9.4)
  way('Carretera de Granada',[[153,-1456],[70,-2026],[112,-2680],[51,-3550],[-181,-4671]],10.2)
  regiones({way,walk,polygon,round,data})
  sanLuis({way,walk,polygon,round,data,aisle})
  way('Calle Doctor Ferrán',[[674,93],[718,134],[857,131]],6.12)
  way('Calle del Doctor Barraquer',[[696,-154],[802,-108],[943,-102]],6.38)
  way('Carrera del Duende',[[453,-147],[623,-172],[696,-154]],6.5)
  losMolinos({way,walk,polygon,round,data,aisle,azana})
  way('Avenida del Médico Francisco Pérez Company',[[1253,-2718],[1540,-2634],[1746,-2567],[1799,-2443],[1926,-2241],[2110,-1908],[2542,-1303]],11)
  way('Ronda Este',[[1635,-3017],[2385,-2614],[2875,-2088],[3201,-1711],[3331,-921],[3325,21],[3407,791],[3340,1587],[3205,2020]],14,{lanes:4})
  way('Autovía del Mediterráneo',[[-3314,-1945],[-2265,-2170],[-981,-2965],[49,-3431],[1413,-3735],[3090,-3626],[4290,-3154],[5597,-2864],[7560,-2921]],17,{highway:'motorway',lanes:4,oneway:'no'})
  quarter([-303,-595],[25,-602],[35,-1169],[-386,-1050],5,6,22,0,null,{1:'Calle Restoy'})
  localMarket(data,polygon)
  quarter([209,-473],[534,-429],[568,-1168],[254,-1088],4,7,18)
  quarter([-344,-1186],[550,-1240],[554,-2041],[-213,-1884],10,10,25)
  quarter([296,-2055],[749,-2076],[745,-2810],[327,-2613],5,6,14)
  quarter([766,-1240],[1400,-1284],[1373,-1867],[738,-1653],8,6,18)
  polygon('plaza',[[1402,-1632],[1583,-1632],[1583,-1420],[1402,-1420]])
  polygon('parking',[[1405,-1420],[1582,-1420],[1582,-1337],[1405,-1337]])
  aisle([[1411,-1311],[1411,-1410],[1573,-1410],[1573,-1632],[1594,-1641]])
  aisle([[1573,-1410],[1573,-1310]])
  for(let i=0;i<3;i++)aisle([[1411,-1389+21*i],[1573,-1389+21*i]])
  walk('',[[1592,-1517],[1573,-1517],[1562,-1517]],3.35)
  polygon('park',[[2046,-1303],[2087,-1303],[2086,-1252],[2050,-1252]])
  // Independent seeds keep the side streets next to the named garden paths
  // stable when blocks in the centre are replaced with surveyed streets.
  rng=random(-1459736411)
  quarter([1696,-1160],[2544,-1303],[2320,-1772],[1687,-1512],7,6,24,0,p=>{
    p[1][3]=[2040,-1258]
    p[1][4]=[2170,-1264]
    p[2][3]=[2035,-1347]
  })
  walk('Jardín del Cortijo Romero',[[2040,-1258],[2067,-1261],[2067,-1298]],3.93)
  rng=random(924571275)
  quarter([1999,797],[2804,850],[2778,1453],[1941,1429],7,7,6,2)
  quarter([1937,1500],[2810,1476],[2788,2014],[2032,1934],7,5,4,2)
  way('Calle de la Térmica',[[1782,1628],[1982,1630],[2398,1650],[2374,2099]],8)
  const junctions=ciudadJardin({way,walk,polygon,data,avenue})
  zapillo({way,walk,polygon,avenue,...junctions})
  localCoast(polygon)
  quarter([744,974],[990,700],[1406,547],[1472,915],6,5,11)
  quarter([940,1182],[1051,983],[1166,996],[1083,1145],3,3,5)
  for (let i=0;i<16;i++) {
    const t=i/15
    way('',[along([846,1156],[1726,1787],t),along([814,1181],[1724,1926],t)],4.7)
  }
  way('Calle de Melilla',[[829,1154],[968,1268],[1208,1451],[1497,1671],[1731,1871]],5.6)
  way('Carretera de la Cañada',[[4561,-52],[5194,10],[6080,-88],[7588,-231]],10.6)
  way('Camino de la Universidad',[[4973,-543],[5076,89],[5103,483],[5093,910]],8.2)
  way('Carretera Sacramento',[[5093,910],[4987,984],[4998,1161],[5002,1418]],8.2)
  way('Camino del Bobar',[[3795,21],[3728,534],[3684,980],[4205,966],[4987,984],[5093,910],[5601,866],[6526,853],[6800,250]],7.2)
  way('Camino de la Vega de Allá',[[3684,980],[3738,1493],[3795,1860]],5.8)
  way('Camino de la Juaida',[[4888,365],[4917,-246],[4973,-543],[5072,-1320],[5410,-2678],[5900,-3868]],9)
  rng=random(-1369735517)
  quarter([4525,-267],[5681,-386],[5705,353],[4547,414],12,8,13)
  polygon('plaza',[[4964,-85],[5001,-85],[5003,-54],[4962,-54]])
  walk('Plaza de Antonio de Torres',[[4982,-46],[4982,-56],[4976.4,-66],[4977,-72],[4982,-84.13]],2.63)
  polygon('plaza',[[4995,985],[5600,876],[5706,1239],[5016,1391]])
  polygon('fields',[[3582,-2069],[4739,-2113],[6140,-2561],[7675,-2584],[7675,-386],[4678,-389],[3629,-516]])
  polygon('fields',[[3629,-516],[4476,-443],[4490,478],[4922,485],[4922,1396],[4179,1676],[3652,1881],[3659,1487],[3609,1077]])
  polygon('fields',[[5841,-432],[7675,-382],[7675,397],[6460,512],[6399,1029],[5790,1051]])
  polygon('park',[[5109,1171],[5164,1169],[5188,1263],[5138,1272]])
  polygon('park',[[5293,1032],[5461,1006],[5480,1074],[5371,1082],[5367,1059],[5290,1079]])
  polygon('parking',[[5061,993],[5467,913],[5491,1007],[5175,1031]])
  walk('Paseo de la Universidad',[[4996,1161],[5150,1151],[5291,1147],[5431,1144],[5511,1157],[5660,1148]],6)
  walk('Patio de los Naranjos',[[5374,1243],[5433,1254],[5486,1244],[5497,1208],[5497,1122]],3.2)
  walk('',[[5291,1147],[5291,1244],[5374,1243],[5379,1327]],3.4)
  walk('',[[4999,1254],[5160,1241],[5198,1222],[5190,1117],[5205,982]],3.35)
  walk('',[[5000,1355],[5157,1332],[5173,1307],[5198,1222],[5278,1213],[5291,1212]],3.36)
  walk('',[[5431,1144],[5469,1165],[5486,1244],[5433,1254],[5435,1321]],4.87)
  walk('',[[5179,1286],[5234,1282],[5378,1265],[5433,1266],[5620,1225],[5650,1282]],3.2)
  aisle([[5088,905],[5141,978],[5367,948],[5626,933],[5664,1171],[5680,1270]])
  aisle([[5141,978],[5149,1005],[5371,983],[5626,933]])
  quarter([6374,577],[7593,443],[7557,947],[6452,1077],12,5,8)
  for(let i=0;i<7;i++) way('',[[3596+506*i,-1475],[3657+488*i,-39],[3665+506*i,i===3 || i===4?923:1119]],4.3,{highway:'track'})
  // Local park paths also form part of the pedestrian network.
  walk('Parque de las Familias',[[1587,1092],[1651,1090],[1723,1090],[1805,1090],[1861,1094],[1962,1107]],3.4)
  walk('',[[1651,1090],[1651,977],[1701,954],[1774,966],[1811,1016],[1805,1090],[1802,1176],[1750,1220],[1664,1171],[1651,1090]],3.2)
  walk('',[[1736,960],[1723,1090],[1724,1211]],3.1)
  walk('Sendero del Andarax',[[3010,2061],[3014,1979],[2990,1858],[2959,1757],[2965,1640],[2942,1497],[2991,1326],[3098,1339],[3165,1449],[3177,1557],[3157,1640],[3161,1789],[3096,1979],[3014,1979]],3.1)
  walk('Pasarela del lago',[[2965,1640],[3058,1640],[3157,1640]],3.2)
  walk('',[[2959,1757],[3021,1720],[3052,1712],[3117,1718],[3161,1789]],3)
  for(const s of [-1,1]){
    const bank=Array.from({length:36},(_,i)=>{
      const t=i*Math.PI/35
      return [3058+52*Math.cos(t),1640+s*(3.52+43*Math.sin(t))]
    })
    polygon('water',bank)
  }
  rng=random(1006995869)
  localStreets({way,walk,polygon,round,quarter,avenue})
  data.stops.push([2041.15,-2399.436,'Hospital Universitario Torrecárdenas',22])
  data.stops.push([5437.7,1308.39,'Universidad',144])
  plazasLocales(polygon)
  return data
}
