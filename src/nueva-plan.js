import { nearest, offset } from './math.js'
import { rotary } from './east-plan.js'
import { reserveCrossings } from './cruces.js'
import { skatingRink } from './pista-ocho.js'

export const parishName='Parroquia Nuestra Señora de Montserrat'
export const courtName='Ciudad de la Justicia de Almería'
export const cooperativeName='Colegio Ciudad de Almería'

// El Ocho queda entre la tapia del colegio y el paseo. En el plano local
// el vial intermedio separa la pista y el jardín de juegos.
export function nuevaPlan(city){
  const {map,survey,net}=city,local=map.source==='local'
  if(!local && !survey)return
  const plan={fountains:[],angles:[]}
  // El eje de la linterna es el centro común de los cuatro faldones.
  // Los planos importados sin esta huella conservan su edificio original.
  if(local || map.buildings.some(b=>b.name===parishName && b.points.some(([x,z])=>Math.hypot(x-956.58,z-66.72)<.2)))
    plan.parish=local?[946,78,Math.PI-.083]:[967.28,79.33,Math.PI-.1353]
  if(local || map.buildings.some(b=>b.name===courtName && b.points.some(([x,z])=>Math.hypot(x-891.02,z+10.08)<.2)))
    plan.justice=local?[937,6,.25,.58]:[919.82,-1.16,-.1459,1]
  // El aulario de Primaria y su pista están al oeste de El Alcázar.
  // Conservar la planta independiente de Infantil al otro lado de la calle.
  if(local || map.buildings.some(b=>b.type==='school' && b.points.some(([x,z])=>Math.hypot(x-1083.87,z-64.26)<.12)))
    plan.cooperative=local?[1118.5,70.5,Math.PI-.041]:[1097.41,70.77,Math.PI-.1002]
  const garden=(x,z)=>map.areas.some(a=>a.kind==='park' && a.points.some(([u,v])=>Math.abs(u-x)+Math.abs(v-z)<.26))
  if(local || garden(1187.81,-119.57)){
    plan.rink=skatingRink(local?[1086,-92,-.038]:[1070,-69.58,-.124])
    plan.play=local?[1145,-93,-.068]:[1101.3,-73.758,-.12]
    plan.basin=local?[1223.53,-113.85,-.062]:[1218.12,-108.8,-.128]
    plan.west=local?[984,-89,-.157]:[929.71,-69.74,-.129]
  }
  if(local || garden(1427.06,-146.69)){
    plan.plaza=local?[1280,-164,-.14]:[1321.85,-135.46,.016]
    plan.extra=local?[1217,-145,-.102]:[1390.61,-134.883,-.141]
    plan.kiosk=local?[1270.71,-133.7,-.116]:[1289.81,-133.41,-.13]
    if(!local)plan.round=[1265.48,-137.687,-.142]
    plan.hub=local?[1439,-132.3,-.03]:[1449.46,-138.62,.025]
  }
  if(local || garden(1152.4,97.48)){
    plan.padre=local?[1177,75,1.49]:[1177.08,75.44,-.058]
    plan.tower=local?[1185.61,93,.04]:[1244.46,73.438,-.059]
  }
  if(plan.rink && plan.plaza && plan.padre){
    // Solo el plano aproximado necesita este tramo de acera junto a la
    // vía de enlace. En el mapa real hay un paseo peatonal independiente.
    if(local)plan.sidewalk=[[1169.386,-58],[1156.414,29.073]]
    reserveCrossings(plan,net,local?[
      [1413.53,-147.1],[1357,-146.8],[1319.46,-143.6],
      [1021.28,-94.79],[1061.58,-104],[1119.08,-106],[1176.78,-104],
      [1175.58,-78.59],[1164.8,-67.01],[1160.66,29.8],[1131,-68],
      [1083.45,51.25],[1131,41],[1154.59,50.928],[1171,41],
      [943.61,42.402],[975,51.292],[1009,42],[1008.46,-67.45],[957.738,31.4]
    ]:[
      [1255.03,-122],[1281.35,-125.76],[1137.18,43.97],[1118.37,54.09],[1247.93,43.26],
      [1070.58,51.326],[1005.24,54.097],[1003.66,60.25],[1123.09,36.14],
      ...(plan.parish?[[994.15,43.514]]:[]),...(plan.justice?[[959.12,37.74]]:[])
    ])
  }
  return plan
}

// La esquina occidental del parque está al otro lado de la bisectriz
// entre barrios. El nombre del paseo ha de seguir al jardín completo.
export function nuevaLocation(plan,x,z){
  if(!plan || x<860 || x>1469 || z< -194 || z>154)return
  const inside=(spot,w,h)=>{
    if(!spot)return false
    const [u,v]=offset([0,0],x-spot[0],z-spot[1],-spot[2])
    return Math.abs(u)<=w && Math.abs(v)<=h
  }
  if(inside(plan.hub,20,19))return 'Plaza de Nueva Andalucía'
  if(inside(plan.kiosk,15,7))return 'Quiosco Luis Marín · Santiago'
  if(inside(plan.play,13,10))return 'Juegos de San Isidro'
  if(inside(plan.west,11,11))return 'La esfera · Parque de San Isidro'
  if(inside(plan.basin,13,7))return 'Estanque de San Isidro'
  if(plan.justice){
    const [cx,cz,a,s]=plan.justice
    const [u,v]=offset([0,0],x-cx,z-cz,-a)
    if(u>=-36*s && u<=25*s && v>=-29*s && v<=33*s)return courtName
    if(plan.court && Math.hypot(x-plan.court.access[0],z-plan.court.access[1])<3.51)return courtName
  }
  if(inside(plan.parish,17.7,21.6) || inside(plan.parish,5,28.28))return parishName
  if(plan.cooperative){
    const [cx,cz,a]=plan.cooperative,[u,v]=offset([0,0],x-cx,z-cz,-a)
    if(Math.abs(u)<15.59 && v>=-33.63 && (v<14.77 || v<=21.22 && Math.abs(u)<4.5))return cooperativeName
  }
  if(plan.arcas && x>982 && x<1051 && z>55){
    const {p,a}=plan.arcas,[cx,cz]=p(0,0)
    const [u,v]=offset([0,0],x-cx,z-cz,-a)
    if(u>=-12.72 && u<=11.61 && v>=-48 && v<=46)
      return v>-36.5?'Patio del Conservatorio Julián Arcas':'Conservatorio Julián Arcas'
  }
  const school=plan.school
  if(school && x<1060 && z<39){
    const [cx,cz]=school.p(0,0),[u,v]=offset([0,0],x-cx,z-cz,-school.a)
    if(Math.abs(u-school.axis)<4.535 && v>school.front && v<52.22)return 'CEPR Padre Méndez'
    if(u>=school.west && u<=school.east && v>=school.north(u) && v<=school.front)
      return v<0 && u< -8?'E.I. Mar de Alborán':v<0?'Pistas de Padre Méndez':'CEPR Padre Méndez'
  }
  if(plan.tower && (inside(plan.tower,14,13) || inside(plan.padre,24,16)))return 'Jardines de Padre Méndez'
  if(plan.rink && x>plan.west[0] && x<plan.basin[0]+22 && z< -58){
    const width=plan.basin[0]-plan.west[0]
    const axis=plan.west[1]+(x-plan.west[0])*(plan.basin[1]-plan.west[1])/width
    if(Math.abs(z-axis)<21)return 'Parque de San Isidro'
  }
}

export function nuevaGarden(plan,x,z){
  if(!plan || x<913 || x>1467 || z< -201 || z>124)return false
  if(plan.parish && Math.abs(x-plan.parish[0])<20.5 && Math.abs(z-plan.parish[1])<23.5)return true
  if(plan.sidewalk && z> -60 && z<31 && x>1152 && x<1173 && nearest(x,z,...plan.sidewalk).d<1.36)return true
  if(plan.padre && z>55 && z<97 && x>1149 && x<1292)return true
  if(plan.round && x>1256 && x<1275 && z> -157 && z< -117)return true
  if(plan.hub && x>1420 && z> -160 && z< -116)return true
  if(plan.plaza && x>1283 && x<1427 && z> -150 && z< -119)return true
  if(plan.plaza && !plan.round && x>1187 && x<1315 && z> -191 && z< -78)return true
  return !!plan.rink && x>916 && x<1250 && z> -116 && z< -58
}

// Los perfiles de la calle ya existen. Solo se nivela el suelo bajo los
// vasos de agua y los juegos, con transición a los caminos colindantes.
export function prepareGardens(city,plan){
  for(const [spot,w,d,margin] of [
    [plan.tower,4.59,4.491,2.23],[plan.plaza,10.69,5.483,2.94],[plan.extra,5.47,5.482,2.91],
    [plan.play,11.38,7.44,2.1],[plan.west,4.29,4.29,3.8],[plan.basin,8.589,2.518,2.73],
    [plan.padre,3.32,3.32,3.63],[plan.kiosk,5.27,5.35,4.132],[plan.round,3.72,12.58,3.98]
  ])if(spot)city.land.platform(spot[0],spot[1],w,d,spot[2],margin)
}

// Local plan. The schools occupy long blocks on both sides of Padre Méndez.
// The centres of the two fountains and the conservatory tie the west end to
// the roundabout and the station. Imported road data replaces this entire plan.
export const azcona=[1371,-17,.012]
export const padremendez=[1009,-16,-.008]
export const adela=[1094,-16,-.008]
export const conservatorio=[1019,105,-.017]
export const nuevaPlaces=[
  ['IES Azcona',1369,-14,'plaza',[1370,46],[1371,17],-.007,[1364,39]],
  ['Avenida Padre Méndez',1051,42,'pin',[1011,49],[1007,12],-.029,[1014.5,42]],
  ['Plaza de Nueva Andalucía',1435,-130,'palm',[1442,-145],[1435,-130],.009,[1465,-140]],
  ['Real Conservatorio Profesional de Música',1019,105,'plaza',[1021,34],[1012,80],-.143,[1041,42]]
]

export const nuevaPlots=[
  {id:'azcona',x:1371,z:-17,rx:41,rz:54},
  {id:'padremendez',x:1009,z:-16,rx:45,rz:54},
  {id:'adela',x:1094,z:-16,rx:43,rz:55},
  {id:'conservatorio',x:1019,z:105,rx:35,rz:54},
  {id:'ciudad',x:1103,z:92,rx:51,rz:42},
  {id:'padreParque',x:1177,z:84,rx:25,rz:35},
  {id:'santiago',x:1289,z:-145,rx:37,rz:44},
  {id:'vecinal',x:1451,z:-129,rx:22,rz:29},
  {id:'salud',x:1445,z:-30,rx:26,rz:64},
  {id:'sanIsidroSur',x:1218,z:-109,rx:36,rz:33}
]

export function nuevaAndalucia({way,walk,polygon,round,data,minerals,barcelona,avenue}){
  way('Carretera de Ronda',[barcelona[6],[797,231],[842,154],[897,43],[916,-18],[932,-68],[943,-102],
    [964,-174],[984,-236],[1007,-307],[1027,-387],[1040,-455],[1052,-512],[1083,-604],[1104,-702]],12.52,{lanes:4})
  const montserrat=rotary(way,round,[1006,325],19.22,8.25)
  way('Avenida de la Estación',[[793,356],[904,310],montserrat[16]],10.63)
  way('Avenida de Nuestra Señora de Montserrat',[montserrat[1],[1112,309],[1197,300],[1270,291],[1368,269],[1490,214],[1629,149],[1776,60],[1876,22],minerals[14]],10.22,{lanes:2})
  way('Calle Calzada de Castro',[[797,231],[905,222],[977,217],[1035,213],[1080,210],[1127,208],[1165,206],[1210,204],[1253,202],[1309,199],[1364,195],[1421,191],[1467,185],avenue.middle[0][4]],7.3)
  way('Avenida Padre Méndez',[[897,43],[975,42],[1009,42],[1017,42],[1084,41],[1159,41],[1196,41],[1240,41],[1327,39]],9.88,{lanes:2,'cycleway:left':'track'})
  way('Avenida Padre Méndez',[[1327,39],[1362,39],[1371,39],[1415,40],avenue.florido[15]],9.88,{lanes:2})
  way('Carrera de los Limoneros',[[975,42],[975,112],[977,217]],5.96,{oneway:'yes'})
  way('Calle del Azahar',[[1035,213],[1034,168]],5.6)
  way('Calle Guadarrama',[[1079,317],[1080,210],[1079,143],[1084,41]],5.48)
  way('Calle Bidasoa',[[1127,208],[1128,145]],5.39)
  way('Calle El Alcázar',[[1165,206],[1165,139],[1159,125],[1154,41]],5.96)
  way('Calle Catedrático Ignacio Cubillas',[[1196,41],[1198,116],[1210,204]],5.77)
  way('Calle Rafael Calatrava',[[905,222],[916,121],[975,112]],5.78)
  way('',[[916,121],[919,44]],5.63)
  way('Calle Juan Valverde Domínguez',[[1203,156],[1210,204],[1200,259]],5.65,{oneway:'yes'})
  way('Calle Antonio González Vizcaíno',[[1242,254],[1253,202],[1252,152]],5.75,{oneway:'yes'})
  way('Calle Lope de Rueda',[[1362,39],[1365,97],[1364,195],[1368,269]],5.84)
  way('Calle Cristóbal López Lupiañez',[[1309,199],[1312,244],[1366,230]],5.47)
  way('Calle Laudelino Gil Andrés',[[1200,259],[1242,254],[1312,244],[1367,250],[1417,241]],5.12)
  way('Calle Torres Naharro',[[1419,92],[1420,143],[1421,191]],5.39)
  way('Calle Juan de la Encina',[[1419,92],[1487,89]],5.76)
  way('Calle Santiago',[[1328,110],[1327,39],[1327,-67],[1326,-104],[1305,-230],[1281,-314],[1253,-370]],6.68)
  way('',[[1198,116],[1252,135],[1328,110]],4.96)
  way('',[[1328,110],[1309,199]],5.28)
  way('Calle Francisco García Góngora',[[1203,156],[1252,152],[1320,148],[1366,144],[1420,143],[1494,139]],5.78)
  way('Calle Gil Vicente',[[1419,92],[1365,97],[1328,110]],5.64)
  way('',[[974,166],[1034,168],[1079,143],[1128,145],[1165,139],[1203,156]],5.32)
  way('',[[1242,254],[1232,297]],5.93)
  way('',[[977,217],[958,263],[925,312]],6)
  way('',[[958,263],[1080,261],[1200,259]],5.95)
  // The gates and the two small parks have their own pedestrian links.
  walk('Parque de Padre Méndez',[[1172,41],[1174,67],[1170,87],[1182,101],[1180,124],[1159,125]],3.136)
  walk('',[[1156,69],[1174,67],[1197,73]],2.97)
  polygon('park',[[1158,51],[1191,51],[1193,113],[1163,118]])
  polygon('plaza',[[982,52],[1147,51],[1149,132],[1053,136],[1049,155],[982,155]])
  polygon('plaza',[[924,51],[969,51],[969,106],[922,111]])
  polygon('plaza',[[913,32],[929,-23],[958,-22],[955,35],[922,36]])
  polygon('plaza',[[963,-58],[1136,-59],[1133,31],[966,32]])
  polygon('park',[[953,-100],[1019,-111],[1083,-114],[1170,-122],[1167,-73],[950,-75]])
  polygon('plaza',[[1420,-156],[1457,-157],[1458,-112],[1421,-112]])
  polygon('plaza',[[1334,-60],[1408,-60],[1408,30],[1334,30]])
  for(const [x,z,z1] of [[1009,42,18],[1095,41,20],[1371,39,12]])walk('',[[x,z],[x,z1]],3.17)
  walk('',[[1017,42],[1014.43,58],[1014.37,81]],3.06)
  way('Calle Policía José Rueda Alcaraz',[[1415,40],[1415,-22],[1415,-66],[1416,-106]],6.14)
  way('Calle Arcipreste de Hita',[[1211,-65],[1260,-66],[1327,-67],[1415,-66]],5.96)
  way('Calle de Blasco Ibáñez',[[1416,-106],[1411,-189],[1398,-276],[1380,-376]],6.49)
  way('Calle Arenys de Munt',[[1432,-378],[1436,-293],[1411,-189]],5.31)
  way('Calle de la Merced',[[1342,-375],[1357,-299],[1398,-276]],6.17,{oneway:'yes'})
  way('Calle de Valle-Inclán',[[1295,-373],[1313,-309],[1327,-253]],6.14)
  way('Calle Pérez Galdós',[[1281,-314],[1313,-309],[1357,-299],[1400,-295],[1489,-296]],5.65)
  way('Calle Pío Baroja',[[1194,-234],[1258,-234],[1305,-230],[1327,-253],[1398,-276]],5.78)
  way('Carrera del Perú',[[1491,-379],[1465,-380],[1432,-378],[1380,-376],[1342,-375],[1295,-373],
    [1253,-370],[1202,-360],[1150,-351],[1107,-337],[1056,-326],[1007,-307]],7.61,{lanes:2,oneway:'yes'})
  way('Calle Arquitecto Guillermo Langle',[[1056,-326],[1045,-241],[1031,-176]],6.07)
  way('Calle del Poeta Infante Juan Manuel',[[1150,-351],[1139,-243],[1125,-181]],5.74)
  way('Calle Doctor Martínez Oña',[[964,-174],[1031,-176],[1125,-181],[1214,-190],[1260,-194]],5.62)
  way('',[[1107,-337],[1095,-236],[1071,-178],[1057,-68]],5.73)
  way('',[[1202,-360],[1194,-234],[1182,-186],[1178,-130],[1175,-66],[1159,41]],6.04)
  way('',[[1260,-194],[1258,-234],[1245,-297]],5.67)
  way('',[[1258,-234],[1248,-295],[1202,-360]],5.34)
  way('',[[984,-236],[1045,-241],[1095,-236],[1139,-243],[1194,-234]],6.12)
  way('',[[932,-68],[969,-67],[1057,-68],[1142,-68],[1211,-65]],6.34)
  way('',[[969,-67],[961,-11],[957,41]],5.86)
  way('',[[1142,-68],[1140,-7],[1139,42]],5.57)
  way('',[[1211,-65],[1240,41]],5.84)
  way('',[[1260,-66],[1281,40]],5.98)
  way('',[[943,-102],[1024,-117],[1083,-120],[1178,-130]],5.71)
  way('',[[1031,-176],[1024,-117],[1018,-68]],5.74)
  way('',[[1125,-181],[1116,-67]],5.76)
  walk('Parque de San Isidro',[[1214,-190],[1255,-170],[1260,-102],[1260,-66]],3.82)
  way('',[[1260,-102],[1326,-104],[1416,-106]],6)
  way('',[[1320,-153],[1413,-161],[1486,-163]],5.87)
  way('',[[1305,-230],[1348,-216],[1409,-221],[1466,-231]],5.7)
  way('',[[1348,-216],[1354,-155],[1359,-106],[1360,-67]],5.2)
  way('',[[1415,-22],[1468,-24]],5.39)
  polygon('park',[[1186,-178],[1249,-188],[1302,-201],[1317,-110],[1267,-94],[1253,-72],[1184,-73]])
  polygon('plaza',[[1261,-174],[1308,-185],[1321,-109],[1266,-107]])
  walk('Parque de San Isidro',[[1178,-130],[1198,-121],[1210,-109],[1227,-97],[1260,-102]],3.28)
  walk('Plaza de Nueva Andalucía',[[1260,-102],[1286,-117],[1296,-146],[1310,-199]],3.02)
  walk('',[[1257,-145],[1281,-141],[1296,-146],[1320,-153]],2.69)
  data.stops.push([1019,49,'Conservatorio de Música'],[1031,35,'Padre Méndez'],[1379,31,'Azcona'],
    [1424,194,'Calzada de Castro'],[1156,297,'Montserrat'],[1141,-343,'Carrera del Perú'])
}
