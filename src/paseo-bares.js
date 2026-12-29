import { barBarro } from './bar-barro.js'
import { cafeAngelo } from './cafe-angelo.js'
import { recolocar } from './callejas-plaza-vieja.js'
import { parcela } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { mesasZapillo } from './mesas-zapillo.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

// La calle Bilbao tiene menos de dos metros de acera junto a los bajos
// de Vinaroz. Se mantiene el arbolado y se deja el paso por dentro.
function acera(city){
  recolocar(city,'lamp',1327.884,1245.55,[1324.694,1245.41])
  recolocar(city,'palm',1332.626,1246.172,[1331.781,1246.832])
  recolocar(city,'sign',1345.236,1248.867,[1345.863,1246.69])
  recolocar(city,'tree',1423.74,1264.765,[1423.611,1265.56])
  recolocar(city,'sign',1439.281,1267.895,[1439.888,1266.453])
}

function acceso(t,visita){
  if(!visita)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=visita
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function* paseoBares(world){
  const {city}=world
  const real=city.survey
  const bLocal=!real && parcela(city,1320.641,1022.46,'')
  const bar=real?city.frontage.find(t=>t.modelo===barBarro):
    bLocal && alta(city,bLocal,1,4.075,9.858,'cafe','Bar Barro','1',barBarro,'Avenida de Madrid')
  if(!bar)return
  const cafe=cafeAngelo(city)
  if(!cafe)return
  bar.number='1'
  bar.aliases='Barro tapas Ciudad Jardín El Zapillo chérigan'
  if(real)acera(city)
  const {p:b,seat:tapa}=mesasZapillo(world,bar,true)
  yield
  const {p:a,seat:taza}=mesasZapillo(world,cafe,false)
  const hour=12.388,zona=paseoBarrio(city,'El Zapillo',hour)
  const madrid=real?[[1336.19,1008.29],[1342.01,1008.17],[1346.83,1008.2]]:
    [b(0,8.35),[1335.726,1012.561],[1341.81,1013.84]]
  const toldo=b(0,8.35),pasillo=b(0,4.76),entrada=b(0,2.4)
  const avenida=real?[madrid[1],madrid[0],toldo,pasillo]:[madrid[1],toldo,pasillo]
  const inicio=zona.vista('BarBarro','Bar Barro · Avenida de Madrid, 1',entrada,bar.face,-.061,avenida,
    {aliases:bar.aliases})
  acceso(bar,inicio)
  zona.vista('CheriganBarro','Las mesas rojas de Bar Barro',tapa.cafe.stand,b(.206,1.202),.103,avenida,
    {seat:tapa,activityInfo:{group:'cafe',icon:'cafe',title:'Un chérigan en Bar Barro',venue:'Avenida de Madrid, 1',
      hint:'Siéntate en la mesa de la terraza y prueba la tosta con alioli.',aliases:'chérigan cherigán El Zapillo Ciudad Jardín'}})
  const peldaños=a(-6.436,5.83),puerta=a(-6.436,1.82)
  const bilbao=[real?[1483.23,1280.78]:[1476.52,1242.16],peldaños,a(-6.436,3.911)]
  const fin=zona.vista('Angelo','Café Bar Angelo · Bilbao, 95',puerta,a(-6.521,.047),-.132,bilbao,
    {aliases:cafe.nombres})
  acceso(cafe,fin)
  zona.vista('CafeAngelo','La terraza de Angelo',taza.cafe.stand,a(-3.079,1.852),.084,bilbao,
    {seat:taza,activityInfo:{group:'cafe',icon:'cafe',title:'Un café en Angelo',venue:'El Zapillo · Bilbao, 95',
      hint:'Sube los dos peldaños y toma asiento entre las sombrillas.',aliases:'Café Bar Angelo desayunos El Zapillo'}})
  if(!inicio || !fin)return
  const r=walkingPath(entrada)
  r.leg('Avenida de Madrid',pasillo,toldo)
  const cruces=real?porEstadio(r,madrid):porUbeda(r,madrid)
  r.leg(real?'Calle Bilbao':'Calle Abrucena',peldaños,bilbao[2],puerta)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoBares',
    from:'Bar Barro',to:'Café Bar Angelo',hour,
    hint:real?'Bordea el Estadio de la Juventud y sigue por Bilbao hasta la terraza del número 95.':
      'Bordea el Estadio por Úbeda y baja por Abrucena hacia la esquina de Bilbao.',
    aliases:'El Zapillo Ciudad Jardín Avenida de Madrid Estadio de la Juventud tapas chérigan Angelo'}
  yield* zona.enlazar(paseo,cruces)
}

function porEstadio(r,madrid){
  const ubeda=[[1321.7,1142.4],[1320.43,1147.90],[1319.27,1153.2]]
  const profesor=[[1312.6,1183.21],[1311.37,1188.9],[1309.63,1194.72]]
  const vinaroz=[[1335.87,1246.87],[1340.66,1247.84],[1345.48,1248.79]]
  const tejar=[[1429.12,1265.92],[1434.326,1266.48],[1439.21,1268.08]]
  const ayamonte=[[1465.29,1273.295],[1471.2,1273.433],[1476.48,1274.51]]
  r.leg('Avenida de Madrid',...madrid,[1345.01,1023],[1343.19,1031],[1339.86,1042.65])
  r.leg('Calle Estadio',[1336.9,1048.7],[1335.68,1067],[1333.68,1084],[1321.31,1138.58],...ubeda,...profesor)
  r.leg('Calle Bilbao',[1299.93,1238.97],[1325.3,1244.46],...vinaroz,[1350.75,1247.96],
    [1391.47,1256.15],[1396.73,1259.81],[1405.86,1261.23],[1418.6,1263.84],[1423.46,1264.05],
    ...tejar,[1441.92,1268.819],...ayamonte,[1479.47,1274.61])
  return [madrid,ubeda,profesor,vinaroz,tejar,ayamonte]
}

function porUbeda(r,madrid){
  const ubeda=[[1418.65,1165.5],[1417.272,1172.114],[1416.073,1177.93]]
  const tejar=[[1444.828,1184.224],[1453.903,1185.704],[1461.244,1186.759]]
  const abrucena=[[1484.668,1191.676],[1491.06,1192.724],[1497.164,1194.034]]
  const profesor=[[1492.178,1214.451],[1490.143,1219.868],[1488.872,1224.98]]
  r.leg('Avenida de Madrid',madrid[1],madrid[2],[1335.032,1050.335],[1322.419,1111.556],[1316.23,1142.971])
  r.leg('Calle Úbeda',[1317.43,1144.56],...ubeda,...tejar,...abrucena)
  r.leg('Calle Abrucena',...profesor,[1485.321,1233.271],[1482.843,1239.66])
  return [madrid,ubeda,tejar,abrucena,profesor]
}
