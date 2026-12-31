import { casaPaterna, letreroRachid } from './fachada-rachid.js'
import { contorno, frente, parcela } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { districtRooms } from './rooms.js'
import { salonRachid } from './salon-rachid.js'

const nombre='El Gran Kebab Rachid',paterna='Calle Paterna del Río',seda='Calle Árbol de la Seda'

// La entrada del Zapillo está a la izquierda de la cristalera.
// En el segundo local está en el centro, debajo de la corona.
function abrir(city,zona,b,i,l,r,vega,distancia,calzada){
  if(!b || contorno(b).length!==4 || b.facades?.size)return
  const {w,x,z,yaw}=frente(contorno(b),i)
  const titulo=vega?nombre+' 2':nombre,num=vega?'155':'47',calle=vega?seda:paterna
  const lugar=vega?'Vega de Acá':'El Zapillo'
  const clave=vega?'RachidVega':'Rachid'
  const u=l+(r-l)*(vega?.5:.289)-w/2
  const acceso=offset([x,z],u,distancia,yaw)
  const mirar=offset([x,z],(l+r-w)*.5,.075,yaw)
  if(r>w || city.collision(...acceso,.379))return
  const sala=vega?districtRooms.rachidVega:districtRooms.rachid
  const nombres=[calle+' '+num,'Kebab Rachid '+lugar,'Rachid '+(vega?'La Goleta':'Zapillo'),
    'Gran Kebab Rachid'+(vega?' 2':'')]
  const v=zona.vista(clave,titulo+' · '+calle.slice(6)+', '+num,acceso,mirar,
    vega?-.179:-.217,calzada,{roomId:sala,aliases:nombres})
  const t=alta(city,b,i,l,r,'food',titulo,num,letreroRachid,calle)
  if(!v || !t)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.aliases='Kebab dürüm '+lugar+(vega?' La Goleta':'')
  t.nombres=nombres
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  // El bajo de Paterna ya tiene puerta. Retirar la que el modelo
  // comercial situaba de oficio en la medianera de la esquina.
  if(b.comercio)delete b.comercio.entrada
  if(!vega && city.survey)(b.frentesCentro??=[])[i]=casaPaterna
  salonRachid(city,v,yaw,vega,distancia)
  return v
}

export function* paseoRachid(city){
  const real=city.survey
  if(!real && city.map.source!=='local')return
  const zapillo=paseoBarrio(city,'El Zapillo',13.702)
  const calle=real?abrir(city,zapillo,parcela(city,1443.54,1457.655,''),0,5.683,12.603,false,.854,
    [[1437.119,1467.118],[1438.592,1465.547]])
    :abrir(city,zapillo,parcela(city,1446.051,1445.543,''),1,6.042,12.962,false,2.216,
    [[1440.302,1467.187],[1441.421,1462.004]])
  yield* desdeParada(city,zapillo,calle,165)
  yield
  const vega=paseoBarrio(city,'La Goleta',16.27)
  // Los bajos y las viviendas de este lado ya están construidos.
  // El nuevo frente ocupa dos módulos sin cambiar la planta del bloque.
  const [x,z]=real?[2649.105,414.005]:[2656.727,415.194]
  const b=city.blocks.cell(x,z).find(b=>b.modelo && Math.hypot(b.cx-x,b.cz-z)<.1)
  const local=real?abrir(city,vega,b,0,49.12,57.94,true,2.503,
    [[2618.912,422.433],[2626.794,424.409],[2628.192,424.751]])
    :abrir(city,vega,b,3,4.368,13.214,true,2.637,
    [[2638.788,417.737],[2647.021,418.492],[2648.179,418.598]])
  yield* desdeParada(city,vega,local,367)
}

function* desdeParada(city,zona,fin,numero){
  const parada=city.survey && city.transit.find(s=>s.ref===numero)
  if(!fin || !parada?.post)return yield* zona.enlazar([])
  const esVega=numero===367
  const acceso=esVega?[2632.321,323.06]:[1353.192,1532.841]
  const origen=esVega?'Árbol de la Seda':'Plaza del Zapillo'
  // En Árbol de la Seda, al apearse se queda al norte del poste.
  // Se llega en coche por el paso de peatones y se remonta la acera.
  const paso=[[2628.67,334.659],[2639.01,337.209],[2649.351,339.76]]
  const acera=[[2632.102,325.818],[2630.197,331.386]]
  const inicio=zona.vista(esVega?'BusSeda':'BusZapillo','Parada '+numero+' · '+origen,
    acceso,[parada.post.x,parada.post.z],-.036,esVega?[paso[1],paso[0],...acera.slice().reverse()]:
      [[1348.907,1539.102],[1352.021,1534.563]],{aliases:['Surbus',origen,'Desde el autobús a Rachid']})
  if(!inicio)return yield* zona.enlazar([])
  const r=walkingPath(acceso)
  const cruces=esVega?desdeSeda(r,acera,paso):desdePlaza(r)
  r.leg(esVega?seda:paterna,fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:fin.hour,
    activity:esVega?'PaseoRachidVega':'PaseoRachid',from:origen+' · Parada '+numero,to:nombre+(esVega?' 2':''),
    aliases:'Autobús Surbus '+numero+(esVega?' Vega de Acá La Goleta':' Paterna del Río Abrucena'),
    hint:esVega?'Usa los dos pasos de Galán de Noche y sigue bajo los balcones hasta la R dorada.':
      'Pasa entre las mesas de la plaza y los juegos. Cruza Villaricos y sube por Abrucena hasta el 47.'}
  yield* zona.enlazar(paseo,cruces)
}

function desdePlaza(r){
  const sur=[[1379.431,1524.026],[1381.967,1521.129],[1384.555,1518.172]]
  const norte=[[1433.172,1468.778],[1435.801,1465.91],[1438.263,1463.224]]
  r.leg('Plaza del Zapillo',[1355.249,1530.669],[1357.63,1531.202],[1359.153,1527.576],
    [1365.882,1520.396],[1366.843,1518.604],[1370.634,1518.554],[1374.59,1522.234],[1376.557,1524.83])
  r.leg('Calle Villaricos',...sur)
  r.leg('Calle Abrucena',[1385.046,1517.093],[1386.3,1515.683],[1394.314,1506.75],[1407.67,1491.864],
    [1421.026,1476.977],[1429.039,1468.045],[1430.281,1466.698])
  r.leg(paterna,...norte)
  return [sur,norte]
}

function desdeSeda(r,acera,este){
  const sur=[[2652.629,347.883],[2650.999,354.421],[2649.504,360.428]]
  r.leg(seda,...acera,...este)
  r.leg('Calle Galán de Noche',...sur,[2643.263,363.213])
  r.leg(seda,[2641.886,369.42],[2637.848,385.933],[2634.048,401.475],[2630.961,414.103])
  return [este,sur]
}
