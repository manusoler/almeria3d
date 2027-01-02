import { miradoresCable } from './cable-plan.js'
import { vistasBarcelona } from './barcelona-plan.js'
import { places } from './almeria.js'
import { distanciaEmbarque } from './goleta-plan.js'
import { nearestBike } from './bicicleta.js'
import { districtEntry, districtOptions } from './rincones.js'

// The gallery can point to an additional view in a square or a sports hall.
// Each one is tied to a known destination. Cars still use the public road.
export const views={
  Faro:[12,[1775.084,1053.459],[1760,1031.94],-.132],
  Ruedo:[11,[92,-697.34],[95,-750],-.057],
  Articulado:[73,[1506.11,-149.328],[1496.8,-140.15],-.03],
  CentroBus:[74,[2681,-169],[2691,-160],-.055],
  Campra:[70,[1354.461,1086.323],[1365.961,1012.102],0.03],
  Rivera:[71,[1462.58,1132.779],[1487.112,1129.522],-0.163],
  Instituto:[72,[1556.243,998.76],[1529.97,998.03],-0.092],
  Surtidores:[67,[1474,20],[1477,46],.012],
  Montserrat:[68,[1462,217],[1481,212],.061],
  Anillo:[69,[1520,542],[1523,561],.02],
  Anexo:[36,[2308.51,22.17],[2340,-25],.006],
  Cesped:[9,[2504,-4],[2545,-2],.062],
  Central:[37,[2275.1,181.6],[2270,163],.028],
  Natacion:[44,[1599,-44],[1625.22,-51.8],.057],
  Patio: [50,[1126,-414.4],[1104,-418],-.039],
  Volley:[51,[1071.2,-650.9],[1058,-654],-.024],
  Escuela:[53,[2218,-560],[2246,-554],-.093],
  Futbol:[61,[1873,-1021],[1825,-1061],.026],
  Pista:[62,[2037,-511],[2067,-483],.066],
  Feria:[63,[2869.6,233.5],[2897,236],-.284],
  Piscina:[65,[2897.4,978.1],[2910,958.56],.045]
}
const closeViews={
  Faro:'Ver el faro y el barco',
  Ruedo:'Salir al ruedo',
  Articulado:'Ver la L11 articulada',CentroBus:'Ver la L30 hacia el centro',
  Campra:'Ir a la recta del estadio',Rivera:'Bajar a la pista',Instituto:'Entrar en el patio',
  Surtidores:'Ver la fuente de noche',Montserrat:'Ir al cruce de Montserrat',Anillo:'Ver las luces del anillo',
  Anexo:'Entrar en la pista de atletismo',
  Cesped:'Salir al césped',Central:'Entrar en la pista central',Patio:'Visitar el patio del mercado',
  Natacion:'Visitar la piscina de 25 m',
  Volley:'Entrar en la pista de voleibol',Escuela:'Ver la antigua escuela',
  Futbol:'Salir al campo',Pista:'Ir a las pistas de tenis',
  Feria:'Ver la Feria de noche',Piscina:'Entrar en la piscina cubierta'
}
// En coche se llega por Reyes Católicos y González Garbín. Conde Ofalia
// ya tiene salida por Lachambre. Sigue sin tenerla la antigua llegada de Orberá.
// Conservar la puerta para poder seguir a pie desde cada esquina.
export function centreEntrances(city){
  for(const [id,carAccess,roadside] of [
    [6,[121.18,240.1],[115,229,-.025]],
    [14,[211.14,-104.54],[174.3,-60.3,.055]]
  ]){
    const place=city.entrances.get(id)||places[id]
    city.entrances.set(id,{...place,carAccess,roadside,continueOnFoot:true,previousParking:id===14?place.carAccess:undefined})
  }
}

export function stopEntrances(city){
  const plaza=city.nueva?.main
  if(plaza)city.entrances.set(48,{...places[48],...plaza,p:plaza.face,roadside:[...plaza.face,-.064]})
  if(city.survey){
    if(plaza)return
    const access=[1310.17,-115.496],face=[1311,-135]
    city.entrances.set(48,{...places[48],p:face,access,face,pitch:-.044,carAccess:[1290,-89],roadside:[1310,-122,-.048]})
    return
  }
  if(city.map.source!=='local')return
  // The directions use opposite platforms on the airport dual carriageway.
  // On the compact schematic map they share a two-way access road.
  const arrival=(id,dx,dz)=>{
    const place=places[id]
    const transform=([u,v],key)=>key==='CentroBus'?[u+7.82,v+20]:[u+dx,v+dz]
    city.entrances.set(id,{...place,transform,access:transform(place.access),face:transform(place.face)})
  }
  arrival(73,-8.756,0)
  arrival(74,-1.64,-6)
}

export function otherView(item,city) {
  const id=item?.id
  if(id==null)return null
  if(id===64 && city.wheel)return {name:'Subir a la noria',place:cabin()}
  const room=city.rooms?.get(id)
  if(room)return {name:'Entrar · '+room.title,place:{...places[id],indoor:true}}
  const angle=Object.keys(views).find(key=>views[key][0]===id)
  if(!angle)return null
  if(id!==73 && id!==74 && city.map.source!=='local' && !city.entrances.has(id))return null
  return {name:closeViews[angle],place:galleryEntry(new URLSearchParams({lugar:id,vista:angle}))}
}
const cabin=()=>{
  const place=places[64],[x,z]=place.p
  return {...place,access:[x-distanciaEmbarque,z],pitch:-.22,variant:'Cabina'}
}
const nuevaCorners=['Bicicleta','Vida','Quiosco','Churros','Estanque','Esfera','Juegos','Ocho','Monopatin','Padre','Conservatorio','Columpio']
const galeriaMediterraneo={
  Hipermercado:'Entrar en Alcampo',Frescos:'Alcampo · Mercado de frescos',Cajas:'Alcampo · Cajas',
  Cines:'Taquillas de Kinépolis',Tiendas:'Paseo por las tiendas',PlantaAlta:'Planta de restauración'
}
// Las fichas del litoral comparten con su barrio el embarque y la salida.
const coast={
  4:{district:'El Zapillo',pier:'Palmeral'},
  15:{district:'Nueva Almería',pier:'Faluca'}
}

// En estos lugares cada vista conserva su propia llegada a pie aunque
// la visita comience con el coche en la parada común.
const accesoPorVista=new Set([12,21,27])

export function galleryEntry(options){
  const n=options.get('lugar')
  if(!/^\d+$/.test(n))return null
  const p=places[Number(n)]
  const name=options.get('vista')
  if(!p)return null
  // Estas fotos tienen tramo a pie propio desde la parada del coche.
  if(p.id===79 && name==='PuertaCompania')return {...p,variant:name}
  if(p.id===8 && (name==='Reloj' || name==='Anden'))return {...p,variant:name}
  if(p.id===23 && (name==='PalmerasSur' || name==='Cristaleras') ||
    p.id===25 && (name==='MarquesinaSur' || name==='MarquesinaPlaza'))return {...p,variant:name}
  if(p.id===17 && ['Subida','Reja','Bahia','Prismaticos'].includes(name))return districtEntry('Barranco Caballar',name)
  if(p.id===11 && (name==='Sol' || name==='Sombra' || name==='Ruedo' && options.has('coche')))
    return districtEntry('Plaza de Toros',name==='Sombra'?undefined:name)
  if(p.id===33 && Object.hasOwn(miradoresCable,name))return {...p,...miradoresCable[name],variant:name}
  const campus=p.id===19 && (name==='Biblioteca' || name==='Aulario')
  if(options.has('coche') && !accesoPorVista.has(p.id) && !campus &&
    !(p.id===9 && ['Barrera','ParkingEstadio'].includes(name)))return p
  if((p.id===36 || p.id===70) && (name==='Cien' || name==='Vuelta'))return {...p,trial:name==='Vuelta'?400:100}
  if(name==='Bicicleta' && [4,8,15,19,27,30,49].includes(p.id))return {...p,variant:name}
  if(p.id===23 && name==='Alcampo')return {...p,variant:name}
  if(p.id===30 && name==='Recogida')return {...p,variant:name}
  if(p.id===9 && name==='Penaltis')return {...p,variant:name}
  if(p.id===64 && name==='Noria')return {...p,variant:name}
  if(p.id===64 && name==='Cabina')return cabin()
  if(name==='Interior' && [3,8,15,18,23,30,49].includes(p.id))return {...p,indoor:true}
  if(p.id===18 && ['Postales','ChimeneaCine','MiradorCine'].includes(name))return {...p,indoor:true,insideAt:name}
  if(p.id===8 && name==='Maqueta' || p.id===15 && name==='Piano' || p.id===49 && (name==='Batuta' || name==='Ensayo'))return {...p,indoor:true,insideAt:name}
  if(p.id===48 && nuevaCorners.includes(name))return districtEntry('Nueva Andalucía',name)
  const shore=coast[p.id]
  if(shore && (name===shore.pier || name==='Travesia'))return districtEntry(shore.district,name)
  if(p.id===23 && Object.hasOwn(galeriaMediterraneo,name))return {...p,indoor:true,insideAt:name}
  if(Object.hasOwn(angles,name)){
    const [where,,access,face,pitch,survey]=angles[name]
    // Las visitas a los dos parques y la Plaza de Barcelona comparten
    // el GPS con las entradas que se construyen en cada plano.
    const surveyView=!!survey && !accesoPorVista.has(where)
    return p.id===where?{...p,access,face,pitch,variant:name,surveyView}:p
  }
  if(!Object.hasOwn(views,name))return quickEntry(p.id,name)||p
  const [id,access,face,pitch]=views[name]
  return p.id===id?{...p,access,face,pitch,variant:name}:p
}

// Further viewpoints use the same calibration as the primary entrance.
// Where a view is specific to the surveyed city, don't offer it in a
// smaller custom extract or on the separate schematic plan.
const angles={
  Mariposas:[2,'Casa de las Mariposas · Cúpula',[9.184,-178.172],[19.771,-189.82],-.562,true],
  Claustro:[3,'Visitar el claustro',[-329.684,244.245],[-313.475,229.681],-.178,true],
  PatineteEstadio:[30,'Patinete al Estadio por Manuel Azaña · 2,3 km',[1500.486,-162.34],[1502.25,-215.1],.083,true],
  PatineteAzana:[43,'Patinete al Estadio · 2,1 km',[1514.511,-357.999],[1570.409,-354.451],0.046,true],
  PatineteGeneralife:[43,'Patinete al Rafael Florido · 790 m',[1931.96,-334.12],[1863.053,-338.075],0.054,true],
  Escaparates:[43,'Tiendas y cafetería Hazaña',[1553.042,-380.707],[1545.073,-386.178],-.056,true],
  Terraza:[43,'Terraza · Manuel Azaña 119',[1546.951,-383.042],[1543.34,-379.93],.024,true],
  Diagonal:[43,'Aparcamiento en diagonal',[1527.331,-382.454],[1543.765,-376.288],-.059,true],
  Farmacia:[43,'Farmacia López Ordoño',[1789.63,-364.867],[1795.323,-367.276],.028,true],
  Panaderia:[43,'Panadería del Rosal',[1709.128,-368.42],[1712.447,-372.292],-.034,true],
  Generalife:[43,'Pasaje al parque del Generalife',[1574.878,-354.344],[1572.611,-315.139],-0.061,true],
  Oficina:[43,'Seguridad Social · Manuel Azaña 14',[1620.205,-350.991],[1613.263,-347.846],-0.076,true],
  Garajes:[43,'Entrada a los garajes D y E',[1639.688,-350.473],[1634.316,-346.659],-0.138,true],
  Soportales:[58,'Fachada desde el parque',[1597.556,-308.688],[1576.574,-326.93],-0.224,true],
  SolUAL:[19,'Escudo del campus',[5314.476,1201.88],[5306.471,1187.731],0.178,true],
  PaseoUAL:[19,'Paseo de la Universidad',[5348.461,1293.268],[5307.42,1191.189],-0.031,true],
  GlorietaUAL:[19,'Rotonda junto al mar',[5362.173,1374.627],[5356.784,1365.182],0.128,true],
  FuenteUAL:[19,'Fuente del acceso sur',[5355.78,1295.302],[5361.307,1314.062],0.047,true],
  PatineteUAL:[19,'Patinete hacia Almería',[5398.61,1376.601],[5377.634,1390.124],0.093,true],
  NorteUAL:[19,'Acceso norte',[5215.224,942.736],[5229.846,981.04],-0.028,true],
  LetrasUAL:[19,'Humanidades',[5418.096,1149.574],[5403.432,1138.472],-0.128,true],
  Juridicas:[19,'Ciencias Jurídicas',[5362.614,1067.49],[5375.36,1065.9],-0.136,true],
  Economicas:[19,'Ciencias Económicas',[5333.777,1132.307],[5348.535,1137.467],-0.149,true],
  Aulario:[19,'Aulario III',[5256.265,1217.037],[5250.323,1195.761],-0.146],
  AularioI:[19,'Aulario I',[5271.383,1265.85],[5280.429,1284.878],-0.173,true],
  SaludUAL:[19,'Ciencias de la Salud',[5590.676,1083.599],[5587.053,1057.163],-0.104,true],
  SolarUAL:[19,'Cubiertas solares',[5522.366,947.549],[5511.533,922.183],-0.05,true],
  Biblioteca:[19,'Biblioteca Nicolás Salmerón',[5334.878,1040.139],[5328.517,1023.725],-0.19],
  VestibuloUAL:[19,'Vestíbulo de la biblioteca',[5324.553,1012.559],[5317.85,1002.12],0.061,true],
  PatioUAL:[19,'Patio de la biblioteca',[5315.983,993.819],[5311.008,982.25],-0.106,true],
  CentralUAL:[19,'Acceso del Edificio Central',[5443.97,1222.73],[5444.011,1220.148],-0.416,true],
  CafeUAL:[19,'Café Central',[5453.226,1218.499],[5456.626,1208.739],-0.116,true],
  Estudiante:[19,'Centro de Atención al Estudiante',[5106.698,1294.891],[5092.711,1300.309],-0.147,true],
  TerrazaUAL:[19,'Plaza del Estudiante',[5088.191,1272.033],[5077.036,1290.296],-0.115,true],
  Gobierno:[19,'Gobierno y Paraninfo',[5592.516,1164.79],[5615.147,1112.868],-0.126,true],
  MuroUAL:[19,'Escudo de la Universidad',[5539.982,1149.75],[5558.612,1139.265],-0.103,true],
  Paraninfo:[19,'Entrada del Paraninfo',[5608.64,1120.841],[5624.952,1113.791],-0.135,true],
  PatineteMar:[4,'Patinete hacia El Palmeral',[1231.134,1522.452],[1427.299,1675.511],0.041,true],
  PatineteOeste:[4,'Patinete hacia San Miguel',[1414.671,1664.33],[1216.983,1510.058],0.047,true],
  PatineteLuz:[4,'Patinete de noche · Carril asistido',[1414.671,1664.33],[1216.983,1510.058],.047,true],
  PatineteKraus:[4,'Patinete junto al Auditorio',[1464.036,1697.965],[1533.879,1752.336],0.035,true],
  Carril:[4,'A pie junto al carril bici',[1225.119,1513.72],[1220.377,1513.344],.142,true],
  Arena:[4,'Pasarela a la arena',[1508.944,1743.444],[1481.498,1778.808],0.106,true],
  Voley:[4,'Vóley playa',[1498.007,1758.621],[1474.215,1757.333],-0.001,true],
  Salvamento:[4,'Socorrismo del Palmeral',[1456.924,1700.769],[1448.519,1706.357],-0.075,true],
  SanMiguel:[4,'Socorrismo de San Miguel',[946.58,1310.27],[934.83,1312.361],-0.118,true],
  Vigilancia:[4,'Torre de vigilancia',[1453.622,1735.247],[1451.659,1726.098],-0.169,true],
  Chiringuito:[4,'Merendero El Palmeral',[1764.312,1952.884],[1765.978,1965.417],-0.138,true],
  Sevillano:[4,'El Sevillano',[2100.431,2274.862],[2106.512,2263.86],-0.119,true],
  Ipanema:[4,'Ipanema',[1906.326,2107.52],[1909.804,2122.612],-0.076,true],
  TioPepe:[4,'Tío Pepe',[2299.207,2428.222],[2308.844,2438.638],-0.046,true],
  PaseoPadilla:[4,'Paseo a la altura del Auditorio',[1674.194,1878.744],[1726.577,1923.217],-0.027,true],
  Atardecer:[4,'Atardecer en la playa',[1340.435,1619.962],[1362.67,1649.572],-0.029,true],
  Sirena:[15,'Fuente de la Sirena',[1713.737,1850.701],[1699.55,1850.47],-.128,true],
  SirenaLuz:[15,'La Sirena de noche',[1704.25,1844.74],[1699.55,1850.47],-.132,true],
  AlfredoKraus:[15,'Vista desde la avenida de Cabo de Gata',[1681.612,1862.089],[1699.55,1850.47],-.123,true],
  GlorietaFamilias:[12,'Fuentes de la avenida del Mediterráneo',[1547.723,912.223],[1575.726,918.313],-.049,true],
  MunozZamora:[12,'Desde Antonio Muñoz Zamora',[1620.171,912.32],[1598.767,915.644],-.083,true],
  AdolfoSuarez:[4,'Glorieta de Adolfo Suárez',[1628.076,1432.474],[1641.879,1435.957],-.058,true],
  PaseoCine:[25,'Entrada desde la plaza',[2595.737,-2439.829],[2625.744,-2443.103],-.173,true],
  CinePlaza:[25,'De noche junto a las fuentes',[2568.513,-2432.757],[2607.169,-2424.5],-.185,true],
  CineEscalera:[25,'Escalera exterior',[2593.359,-2464.69],[2608.122,-2445.832],-.217,true],
  CineMirador:[25,'Vista desde el descansillo',[2607.413,-2446.149],[2579.307,-2433.378],.177,true],
  CineTiendas:[25,'Pasaje de las tiendas',[2648.463,-2446.667],[2709.885,-2465.543],-.196,true],
  CineSur:[25,'Puerta sur',[2661.489,-2348.916],[2671.527,-2363.125],-.232,true],
  MediaMarkt:[25,'MediaMarkt',[2593.972,-2307.49],[2617.362,-2296.591],-.246,true],
  LeroyMerlin:[25,'Leroy Merlin',[2502.59,-2313.42],[2467.462,-2299.89],-.146,true],
  Materno:[24,'Materno Infantil Princesa Leonor',[1945.871,-2421.523],[1951.489,-2450.616],-.37,true],
  Ambulancias:[24,'Ambulancias del 061',[2084.083,-2455.541],[2078.923,-2456.886],.034,true],
  Urgencias:[24,'Marquesina de Urgencias',[2054.51,-2432.175],[2061.82,-2454.496],-.198,true],
  General:[24,'Hospital General',[2057.062,-2573.407],[2055.51,-2541.985],-.376,true],
  Diagnostico:[24,'Edificio Bahía de Almería',[1878.329,-2558.838],[1909.78,-2533.904],-.274,true],
  Pediatria:[24,'Urgencias de Pediatría',[1910.098,-2503.974],[1915.329,-2500.977],.074,true],
  Helipuerto:[24,'Helipuerto',[1961.215,-2384.598],[1951.31,-2432.597],-.27,true],
  Rugby:[26,'Césped del Juan Rojas',[1642.869,-2441.348],[1700.143,-2442.218],-.085,true],
  GradaRojas:[26,'Vista desde Preferencia',[1703.365,-2453.164],[1637.216,-2469.862],.176,true],
  TunelRojas:[26,'Túnel desde la avenida',[1712.147,-2438.923],[1689.535,-2445.13],-.074,true],
  EscaleraRojas:[26,'Subir a la grada',[1679.648,-2420.443],[1693.148,-2416.737],-.278,true],
  PaseoComercial:[23,'Paseo de palmeras',[1563,-1489.755],[1566.484,-1601.065],-.148,true],
  Ascensor:[23,'Ascensores del aparcamiento',[1517.619,-1460.321],[1518.376,-1467.039],.036,true],
  PaseoNorte:[23,'Puerta norte',[1568.728,-1587.931],[1571.051,-1602.563],-.13,true],
  ...vistasBarcelona,
  PistaGrada:[36,'Entrar a la grada del Anexo',[2346.329,129.493],[2331.822,134.817],-0.116,true],
  AnexoGrada:[36,'Vista del Estadio desde la grada',[2334.551,133.815],[2385.138,109.926],0.083,true],
  Saltos:[36,'Zona de saltos frente al Estadio',[2368.15,51.681],[2387.662,40.637],-0.082,true],
  Lanzamientos:[36,'Círculo de lanzamientos y vallas',[2431.054,176.475],[2424.886,154.489],-0.046,true],
  Vestuario:[36,'Vestuarios junto al foso de longitud',[2329.728,93.55],[2327.248,113.916],-0.076,true],
  RectaGrada:[36,'Recta junto a las gradas',[2334.134,94.732],[2358.678,161.615],-0.112,true],
  Voleibol:[37,'A pie de pista',[2279.989,189.028],[2267.82,157.495],-0.123,true],
  EscalerasPalacio:[37,'Subir a la grada A5',[2287.777,176.268],[2307.499,168.657],-0.252,true],
  PalcoJuegos:[37,'Vista desde la grada superior',[2237.28,168.53],[2272.86,170.556],0.246,true],
  PaseoGrada:[37,'Recorrer el pasillo de la grada A',[2288.957,118.832],[2312.525,179.902],0.041,true],
  RedPalacio:[37,'Red y cubierta del Palacio',[2277.753,180.458],[2265.609,171.21],-0.374,true],
  Barrera:[9,'Acceso en coche · Barrera de Tribuna',[2376.982,-26.48],[2453.139,-9.057],-0.076,true],
  TiendaEstadio:[9,'Entrar a la tienda del Estadio',[2425.051,-31.32],[2426.014,-48.829],-0.027,true],
  Taquillas:[9,'Taquillas del Estadio',[2403.471,-49.569],[2425.987,-48.329],-0.09,true],
  Marcador:[9,'Pantalla de Tribuna de noche',[2397.004,-8.142],[2461.182,-9.616],-0.159,true],
  PreferenteEste:[9,'Aparcamiento de Preferencia',[2661.493,8.423],[2618.888,0.068],-0.154,true],
  ParkingEstadio:[9,'En coche por el aparcamiento de Calle Acebo',[2727.821,185.079],[2716.478,47.064],-0.052,true],
  Filas:[9,'A pie entre las filas de coches',[2719.24,80.55],[2716.046,41.681],-0.082,true],
  Tribuna:[9,'Túnel de Tribuna',[2477,-4],[2545,-4],.032],
  Preferencia:[9,'Puerta de Preferencia',[2667,-4],[2545,-4],-.085],
  Norte:[9,'Fondo norte',[2545,-148],[2545,-4],-.082],
  Sur:[9,'Fondo sur',[2545,140],[2545,-4],-.077],
  Templete:[21,'Templete de Música',[3030.343,1674.853],[3021.63,1659.76],-.102],
  Isla:[21,'En la isla del lago',[3024.658,1485.66],[2992.52,1482.4],.078,true],
  Patos:[21,'Patos y surtidores',[3023.597,1487.198],[3018.9,1498.14],.398,true],
  Orilla:[21,'Mirador de la orilla sur',[3010,1556],[3014.9,1483.63],.036],
  Colina:[12,'Subir a la Alcazaba',[1745.063,1097.366],[1742.174,1073.283],-.138],
  Cine:[12,'Almería Tierra de Cine',[1736.61,1002.17],[1731.861,979.242],-.078],
  Reciclaje:[12,'Zona de reciclaje',[1678.391,1079.44],[1676.28,1063.84],.025],
  Agua:[12,'Fuente iluminada',[1700.179,1072.848],[1695.38,995.6],.023],
  Siete:[61,'Campo de fútbol 7',[1794.5,-985.63],[1800.9,-1027],.047,true],
  Escalera:[61,'Acceso a las pistas',[1836.119,-1015.839],[1825.315,-1013.83],-.033,true]
}

// The departure menu is also used for one-click rides. The stop and taxi
// actions go through boarding and booking, like pressing F in the street.
const connections={
  19:[['Surbus19',19,'Subir a la L19 · Universidad Norte','',true],['Surbus11',19,'Subir a la L11 · Universidad','',true]],
  23:[['Parking',23,'Entrar al aparcamiento en coche','',false,true]],
  0:[['Surbus1',0,'Subir al microbús de la L1','',true]],
  30:[['Patinete',76,'Salir en patinete'],['Surbus3',73,'Subir a la L3','',true],['Surbus11',73,'Subir a la L11 articulada','Articulado',true],['Lavado',77,'Ir al túnel de lavado en coche','',false,true]],
  9:[['Anexa',36,'Anexo de atletismo'],['Palacio',37,'Palacio de los Juegos'],['Surbus19',74,'Subir a la L19','',true]],
  73:[['Surbus3',73,'Subir a la L3','',true],['Surbus11',73,'Subir a la L11 articulada','Articulado',true]],
  74:[['Surbus19',74,'Subir a la L19','',true],['Surbus30',74,'Subir a la L30','CentroBus',true]],
  75:[['Taxista',75,'Conducir el taxi','',false,false,null,'taxi'],['TaxiCarrefour',75,'Taxi a Carrefour','',true,false,30],['TaxiEstadio',75,'Taxi al Estadio','',true,false,9],['TaxiCatedral',75,'Taxi a la Catedral','',true,false,3]],
  77:[['Lavado',77,'Ir al túnel de lavado en coche','',false,true]]
}
const vehicles={0:[1],19:[19,11],30:[3,11],73:[3,11],74:[19,30]}
function quickEntry(id,key){
  if((id===73 || id===30) && key==='Cabina11')return {...places[73],driver:11,fromCab:true}
  const line=vehicles[id]?.find(v=>key==='Conducir'+v)
  if(id===19 && (line || key==='Surbus19' || key==='Surbus11')){
    const bus=line||(key==='Surbus19'?19:11)
    return {...places[19],ref:bus===19?482:144,line:bus,quickRide:!line,driver:line}
  }
  if(line===1 || id===0 && key==='Surbus1')return {...places[0],driver:line,quickRide:!line,ref:409,line:1}
  if(line)return {...places[id===74?74:73],driver:line}
  const row=connections[id]?.find(v=>v[0]===key)
  if(!row)return null
  const [,where,,variant,ride,drive,goal,driver]=row
  const item=variant?galleryEntry(new URLSearchParams({lugar:where,vista:variant})):places[where]
  return {...item,quickRide:!!ride,quickDrive:!!drive,taxiTo:goal,driver}
}
// Los barrios y los lugares 12 y 21 comparten el encuadre en el mapa
// incluido. En el plano aproximado los dos parques cambian de posición.
export function parkView(key,local){
  const [,description,access,face,pitch]=angles[key]
  if(local && key==='Colina')return {key,description,access:[1688.889,1068.083],face:[1686,1044],pitch}
  if(local && key==='Agua')return {key,description,access:[1713.992,1047.26],face:[1717.26,972.32],pitch}
  if(local && key==='Reciclaje')return {key,description,access:[1764.93,1124.51],face:[1763,1109],pitch}
  if(local && key==='Cine')return {key,description,access:[1694,1112],face:[1691,1133],pitch}
  if(local && key==='Orilla')return {key,description,access:[3054.58,1693],face:[3058,1640],pitch}
  return {key,description,access,face,pitch}
}

export function otherViews(item,city,traffic){
  if(item?.district)return districtOptions(item,city)
  const id=item?.id
  if(!Number.isInteger(id))return []
  const primary=otherView(item,city),choices=primary?[primary]:[]
  const pick=key=>galleryEntry(new URLSearchParams({lugar:id,vista:key}))
  if(id===9 && city.penaltySpots?.length)
    choices.push({name:'Cinco penaltis en el Mediterráneo',place:pick('Penaltis')})
  if(id===36 && city.track || id===70 && city.campra){
    if(city.survey || city.map.source==='local')choices.push(
      {name:'100 m · Recta con cronómetro',place:pick('Cien')},
      {name:'400 m · Vuelta con cronómetro',place:pick('Vuelta')})
  }
  if([4,8,15,19,27,30,49].includes(id) && city.bicycles?.length){
    const site=city.entrances?.get(id)||item
    const place=nearestBike(city,site.access||site.p)
    if(place)choices.push({name:'Coger una bicicleta',place})
  }
  if(id===30 && city.survey && city.docks?.length)choices.push({name:'Coger patinete junto a los carros',place:pick('Recogida')})
  if(id===11 && city.districtViews?.get('Plaza de Toros')?.angles.some(v=>v.key==='Sol'))
    for(const key of ['Sombra','Sol'])choices.push({name:'Puerta de '+key,place:pick(key)})
  if(id===33)for(const [key,view] of Object.entries(miradoresCable))
    choices.push({name:view.description,place:pick(key)})
  if(id===12)for(const view of city.vistasBarrio?.get('Cortijo Grande')?.values()||[]){
    if(view.key.endsWith('Familias'))choices.push({name:view.description,place:districtEntry('Cortijo Grande',view.key)})
  }
  if(id===17)for(const view of city.districtViews?.get('Barranco Caballar')?.angles||[])
    choices.push({name:view.description,place:pick(view.key)})
  if(id===8 || id===23 || id===25 || id===79)for(const [key,view] of Object.entries(city.entrances?.get(id)?.views||{}))
    choices.push({name:view.description,place:pick(key)})
  if(id===8 && city.rooms?.has(8))choices.push({name:'Tren en miniatura',place:pick('Maqueta')})
  if(id===15 && city.rooms?.get(15)?.arrivals?.Piano)choices.push({name:'Tocar el piano de cola',place:pick('Piano')})
  if(id===18 && city.rooms?.has(18))for(const [key,name] of [
    ['ChimeneaCine','Chimenea y fotografías'],['MiradorCine','Mirador del Cortijo Romero'],['Postales','Proyectar postales de Almería']
  ])choices.push({name,place:pick(key)})
  if(id===49 && city.rooms?.get(49)?.arrivals?.Ensayo)choices.push({name:'Ver el ensayo del cuarteto',place:pick('Ensayo')})
  if(id===49 && city.rooms?.get(49)?.arrivals?.Batuta)choices.push({name:'Dirigir el cuarteto',place:pick('Batuta')})
  if(id===48 && city.nueva?.main){
    const options=districtOptions(districtEntry('Nueva Andalucía'),city)
    choices.push(...options.filter(v=>nuevaCorners.includes(v.place.corner)))
  }
  const shore=coast[id]
  if(shore)for(const {key,description} of city.districtViews?.get(shore.district)?.angles||[]){
    if(key===shore.pier || key==='Travesia')choices.push({name:description,place:pick(key)})
  }
  if(id===23)for(const [key,name] of Object.entries(galeriaMediterraneo))
    if(city.rooms?.get(23)?.arrivals?.[key])choices.push({name,place:pick(key)})
  for(const [key,[where,name,,,,survey]] of Object.entries(angles)){
    if(where!==id || survey && !city.survey || city.map.source!=='local'&&!city.entrances.has(id))continue
    choices.push({name,place:pick(key)})
  }
  for(const [key,,name,,ride] of connections[id]||[]){
    if(ride && !traffic?.enabled || key==='Parking' && !city.mallParking)continue
    if(id===19){
      const {line,ref}=pick(key)
      if(!city.transit?.some(s=>s.ref===ref && s.departures?.some(d=>d.line===line)))continue
    }
    if(key==='Surbus1' && !city.transit?.some(s=>s.ref===409 && s.departures?.length))continue
    if(key==='Taxista' && !city.taxiRanks?.some(r=>r.cars.length))continue
    choices.push({name,place:pick(key)})
  }
  for(const driver of vehicles[id]||[]){
    const ref=id===19?(driver===19?482:144):driver===1?409:driver===30?388:driver===19?385:56
    if(!city.transit?.some(s=>s.ref===ref && s.departures?.some(d=>d.line===driver)))continue
    choices.push({name:driver===1?'Conducir el microbús de la L1':'Conducir la L'+driver+([11,19].includes(driver)?' articulada':''),place:pick('Conducir'+driver)})
  }
  return choices
}
