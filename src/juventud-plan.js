import { offset } from './math.js'

// The west portico and the field centre fix the axis in the local plan.
// The original gate faces Avenida de Madrid. The current access shared
// with Antonio Rivera is a different street on the east side of the oval.
export const campra=[1399,1064,.207]
export const rivera=[1475,1128,.207]
export const padilla=[1518,999,-1.69]
const tr=(u,v)=>offset(campra,u,v,campra[2])
const por=(u,v)=>offset(rivera,u,v,rivera[2])
export const juventudPlaces=[
  ['Estadio de la Juventud · Emilio Campra',1399,1064,'stadium',tr(-77.8,.356),tr(-56,0),-.129,tr(-72.5,-4)],
  ['Pabellón Antonio Rivera',1475,1128,'stadium',por(-31.428,-.9),por(-22,-1.677),-.161,por(-32,8)],
  ['IES Maestro Padilla',1518,999,'plaza',offset(padilla,-.35,58.7,padilla[2]),offset(padilla,-.3,12,padilla[2]),-.063,[1590,1017]]
]
export const juventudPlots=[
  {id:'campra',x:1399,z:1064,rx:62,rz:95},
  {id:'rivera',x:1475,z:1128,rx:24,rz:20},
  {id:'padilla',x:1518,z:999,rx:52,rz:37},
  {id:'virgenMar',x:1547,z:1089,rx:30,rz:41}
]

export function ciudadJardin({way,walk,polygon,data,avenue}){
  const one={oneway:'yes',maxspeed:'30'}
  const san=tr(-72.5,-102.1),sur=tr(-72.5,102)
  way('Avenida de Madrid',[sur,tr(-72.5,63),tr(-72.5,0),tr(-72.5,-44),san,[1342,922],[1346,901],[1348,868],[1349,836],[1350,807],[1352,772],[1351,740],[1350,708],[1348,662]],7.54,{...one,lanes:2})
  way('Calle San Juan de Ávila',[[1164,954],[1241,949],san,[1418,959],[1454,960],[1523,944],avenue.familias[18]],7.023)
  way('Calle Isla de Fuerteventura',[tr(59.3,1),tr(59.3,37),tr(59.3,47),tr(59.3,69),tr(59.3,102)],6.51)
  walk('Acceso al Emilio Campra',[tr(-72.5,0),tr(-53.13,0)],3.965)
  walk('Acceso al Antonio Rivera',[tr(59.3,47),por(-24.731,0)],3.81)
  walk('Acceso al Estadio',[tr(59.3,1),tr(48.5,1)],3.987)
  polygon('plaza',[tr(-68,-96),tr(54,-96),tr(54,97),tr(-68,97)])
  polygon('pitch',[tr(-46.2,-85),tr(46.2,-85),tr(46.2,85),tr(-46.2,85)])
  polygon('plaza',[por(-32,-22),por(25,-22),por(25,21),por(-32,21)])
  polygon('plaza',[[1462,960],[1572,939],[1592,1032],[1576,1044],[1474,1035]])
  polygon('plaza',[[1502,1040],[1592,1044],[1605,1137],[1535,1148],[1504,1135]])
  polygon('park',[[1469,970],[1512,961],[1513,1032],[1465,1031]])
  way('Calle Cuenca',[[1238,1073],[1285,1090],tr(-72.5,63)],5.701)
  way('Calle Colombia',[[1042,889],[1148,912],[1221,908],[1276,901],[1346,901]],5.96)
  way('Calle Briviesca',[[1235,929],[1295,926],[1342,922]],5.71)
  way('Calle Juglar de Medinaceli',[[1342,922],[1423,916],avenue.familias[16]],6.14)
  way('Calle Jacinto Benavente',[[1172,883],[1252,878],[1348,868],[1470,849],[1566,832]],6.035)
  way('Calle Santander',[[1115,832],[1244,842],[1349,836],[1478,820]],5.843)
  way('Calle Celia Viñas',[[1068,797],[1220,805],[1350,807]],5.91)
  way('Calle Darrícal',[[1210,769],[1352,772],[1460,749]],5.671)
  way('Calle Burgos',[[1160,731],[1275,737],[1351,740],[1457,725]],6.23)
  way('Calle Ohanes',[[1286,691],[1350,708],[1375,684],[1477,681]],5.75)
  way('Calle Salamanca',[[1230,654],[1348,662],[1447,656]],6.171)
  way('Calle de Antonio Muñoz Zamora',[avenue.familias[1],[1724,903],[1854,881],[1941,874],[2072,893],[2227,895]],11.176,{lanes:4})
  way('Avenida de Adolfo Suárez',[avenue.jaul[0],[1843,1437],[2012,1436],[2495,1433],[3321,1355]],11,{lanes:4})
  data.stops.push([1326,901,'Colombia'],[1334,1046,'Estadio de la Juventud'],[1583,988,'Maestro Padilla'],[1634,1092,'Parque de las Familias'])
  return {sur,fuerte:tr(59.3,102)}
}

// El Zapillo. The north ends of Vinaroz, Tejar and Estadio meet Úbeda.
// South of the playing field the long streets fan out to Cabo de Gata.
export function zapillo({way,walk,polygon,avenue,sur,fuerte}){
  const one={oneway:'yes',maxspeed:'30'}
  const west=[1147,1118],lan=[1180,1124],gdx=[1221,1132],mot=[1264,1140]
  const vin=[1354,1159],tej=[1456,1181],abr=[1492,1188],lau=[1529,1196]
  way('Calle Úbeda',[lau,abr,tej,fuerte,vin,sur,mot,[1237,1135],gdx,lan],6.1,one)
  way('Calle Profesor Escobar Manzano',[[1083,1145],[1169,1158],[1207,1164],[1251,1172],[1295,1180],[1342,1189],[1443,1210],[1486,1219],[1521,1226],[1615,1255]],5.97)
  way('Calle Bilbao',[[1638,1314],[1588,1298],[1537,1282],[1468,1263],[1436,1253],[1381,1239],[1321,1224],[1282,1215],[1236,1204],[1194,1193],[1156,1185],[1063,1180],[959,1247]],6.01,one)
  way('Calle Félix',[[1361,1277],[1421,1297],[1455,1308]],5.826)
  way('Calle Vícar',[[1421,1297],[1444,1343],[1512,1364]],5.715)
  way('Calle Isla de Lanzarote',[[1417,1367],[1441,1355],[1518,1378]],5.19)
  way('Calle Palmera del Zapillo',[[1646,1377],[1554,1368],[1512,1364],[1437,1366]],6.17,one)
  way('Calle Alhama',[[1402,1396],[1427,1395],[1491,1405]],5.4)
  way('Calle Jaul',[[1061,1319],[1139,1293],[1181,1296],[1201,1302],[1251,1315],[1297,1329],[1347,1344],[1415,1409],[1496,1416],[1556,1427],avenue.jaul[16]],7.091)
  way('Calle Rodrigo Vivas Miras',[[1115,1359],[1190,1351],[1234,1362],[1284,1377],[1333,1392],[1409,1421],[1523,1452]],5.959)
  way('Calle Paterna del Río',[[1180,1395],[1215,1406],[1268,1421],[1318,1436],[1396,1456],[1495,1481],[1548,1495],[1608,1513]],5.75,one)
  way('Calle Manuel Sánchez',[[1227,1441],[1258,1452],[1309,1465],[1382,1483],[1457,1501],[1574,1534]],5.883)
  way('Calle Villaricos',[[1242,1452],[1295,1488],[1368,1509],[1435,1527],[1539,1551],[1667,1589]],6.27)
  way('Calle Lanjarón',[[1139,1293],[1156,1185],[1169,1158],[1179,1134],lan,[1189,1088]],5.981,one)
  way('Travesía Lanjarón',[[1147,1126],[1179,1134]],4.67)
  way('Calle Guadix',[gdx,[1207,1164],[1194,1193],[1181,1296],[1115,1359]],5.93)
  walk('Calle Patio Guadix',[[1237,1135],[1232,1169]],3.688)
  way('Calle Motril',[mot,[1251,1172],[1236,1204],[1201,1302],[1190,1351]],5.743)
  way('Calle Estadio',[sur,[1295,1180],[1282,1215],[1251,1315],[1234,1362],[1215,1406],[1203,1424]],6.432)
  way('Calle Vinaroz',[vin,[1342,1189],[1321,1224],[1297,1329],[1284,1377],[1268,1421],[1258,1452],[1242,1452],[1236,1456]],5.932,one)
  way('Calle Tejar',[[1461,1157],tej,[1443,1210],[1381,1239],[1361,1277],[1347,1344],[1333,1392],[1318,1436],[1309,1465],[1295,1488]],6)
  way('Calle Abrucena',[[1635,1156],[1552,1168],abr,[1486,1219],[1468,1263],[1455,1308],[1444,1343],[1441,1355],[1437,1366],[1427,1395],[1415,1409],[1409,1421],[1396,1456],[1382,1483],[1368,1509],[1351,1534]],5.83,one)
  way('Calle Laujar',[[1552,1168],lau,[1521,1226]],5.665)
  way('Calle Ayamonte',[[1436,1253],[1421,1297],[1417,1367],[1402,1396]],5.63)
  way('Calle Las Menas',[[1541,1232],[1537,1282],[1512,1364]],5.85)
  way('Calle La Vega',[[1597,1248],[1588,1298],[1554,1368],[1556,1427],[1495,1481],[1435,1527],[1417,1583]],5.937)
  way('Avenida Alhambra',[avenue.jaul[18],[1569,1484],[1548,1495],[1513,1544],[1468,1617]],7.954)
  way('Calle Hermano Rufino',[[1669,1517],[1608,1513],[1574,1534],[1539,1551],[1477,1621]],5.95)
  // Follow the sweep of Cabo de Gata. The short spurs on the seaward
  // side are left to the shoreline network.
  way('Calle de la Costa del Sol',[[937,1206],[1157,1345],[1234,1362]],6.39)
  way('Calle de Jaén',[[864,1164],[1086,879],[1304,558]],6.8)
  way('',[[685,1034],[911,878],[1202,695],[1511,613],[1770,627]],7)
  way('',[[1051,983],[1116,1074],west,lan],6.5)
  way('',[[1189,1088],[1238,1073],[1241,949],[1235,929],[1221,908],[1209,770],[1196,669]],6.37)
  way('',[[1241,949],[1328,1049]],5.957)
  way('',[[1241,949],[1166,996],[1116,1074],[1083,1145],[1063,1180],[998,1281]],5.82)
  polygon('plaza',[[1148,1071],[1199,1077],[1191,1113],[1145,1102]])
  walk('Plaza de Murcia',[[1116,1074],[1165,1083],[1189,1088]],3.5)
}
