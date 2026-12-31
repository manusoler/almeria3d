import { offset } from './math.js'
import { mesaCanicas } from './mesa-canicas.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { alTablero, entradaCuevas, haciaCasas, jacarandas, pasoCasas } from './porticos-avion.js'
import { calleLocal, callesPajarillos, ruiseñor } from './ruisenor.js'

const barrio='San Luis',hora=13.295
const curva=[[1346.951,-1087.823],[1345.054,-1084.424],[1343.158,-1081.026]]
const jilguero=[[1346.893,-1061.025],[1346.811,-1057.975],[1346.729,-1054.925]]
const mirlo=[[1356.469,-994.206],[1356.246,-989.651],[1356.022,-985.097]]
const cruce=[[1330.56,-1035.816],[1336.98,-1035.06],[1343.445,-1034.3]]
const travesia=[[1359.366,-1031.709],[1359.493,-1026.58],[1359.619,-1021.452]]
const cano=[[1410.558,-996.668],[1415.381,-996.421],[1421.233,-996.121]]

function asociar(t,v){
  if(!t || !v)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function* paseoMirlo(world){
  const {city}=world
  const plaza=city.districtViews?.get(barrio),zona=city.vistasBarrio?.get(barrio)
  const inicio=zona?.get('Almanzora'),bancos=plaza?.angles?.find(v=>v.key==='Capotas')
  const fin=plaza?.angles?.find(v=>v.key==='Quiosco')
  const real=city.survey,casas=zona?.get('CasasAvion'),locales={}
  if(!inicio || !fin || !bancos || real && !casas)return
  yield* callesPajarillos(city,locales)
  if(!locales.bodega || !locales.muebles)return
  const {vista,llegar,enlazar}=paseoBarrio(city,barrio,hora)
  inicio.continueOnFoot=true
  const p=real?ruiseñor:calleLocal,plano=city.birdWalk.square
  const a=(u,v)=>offset(plano,u,v,plano[2])
  const camino=walkingPath(inicio.access),ramales=[]
  const paso=real?[p(10.318,-3.123),p(10.318,0),p(10.318,3.187)]:cruce
  const fondo=real?[p(47.29,3.217),p(47.29,0),p(47.29,-3.309)]:[p(36.817,6.42),p(36.817,0),p(36.817,-6.34)]
  const ropas=real?p(62.63,-3.567):p(50.916,-6.267),muebles=real?p(27.476,-3.171):p(39.243,-6.332)
  const portal=real?[1330.601,-995.551]:[1326.243,-1041.554]
  const calle=real?[paso[1],paso[0],[1333.285,-996.574]]:[paso[1],paso[0]]
  vista('Ruisenor','Rejas y terrazas de Ruiseñor',ropas,real?p(68.352,4.158):p(42.681,7.88),-.173,
    [fondo[1],fondo[2]],{aliases:['Pajarillos','San Luis','Jilguero']})
  const tienda=vista('MueblesMirlo','El mirador y la mueblería',muebles,real?p(38.573,-5.932):p(52.927,-7.13),-.186,
    [fondo[1],fondo[2]],{aliases:['Ruiseñor 5','Ruiseñor 9']})
  const bodega=vista('Mirlo33','La esquina de Mirlo y Ruiseñor',portal,locales.bodega.wall,-.169,calle,
    {aliases:['Bodega Sánchez','Mirlo 33','Copistería']})
  asociar(locales.bodega,bodega)
  asociar(locales.copias,bodega)
  asociar(locales.muebles,tienda)
  if(real){
    camino.leg('Plaza Cuevas de Almanzora',...entradaCuevas,...haciaCasas,casas.access)
    camino.leg('Calle Avión',...pasoCasas,[1338.44,-1100.169],...curva,[1341.624,-1076.238])
    camino.leg('Calle Jilguero',[1341.847,-1067.148],[1346.714,-1066.865],[1346.73,-1063.555],...jilguero,ropas)
    camino.leg('Calle Ruiseñor',fondo[2],muebles,paso[0],[1333.285,-996.574],portal)
    camino.leg('Calle Mirlo',[1333.285,-996.574],...paso,p(7.145,3.193),[1342.91,-996.271],
      [1346.38,-995.456],[1348.17,-995.622],[1349.16,-994.738],...mirlo,[1361.018,-983.034])
    ramales.push(['Mesa de damas',entradaCuevas.at(-1),...jacarandas,alTablero,zona.get('Damas').access])
  }else{
    // Reservar los dos bordillos del paso junto a la mueblería. Hay
    // sitio para aparcar en el resto de esta calle del plano sencillo.
    city.birdWalk.accesosMirlo=[fondo[1],p(43.71,0),p(50.61,0)]
    camino.leg('Plaza Cuevas de Almanzora',[1339.587,-1130.451],[1340.252,-1129.931],[1341.718,-1129.185],p(100,-6.223))
    camino.leg('Casas de San Luis',p(83,-6.522),p(66,-6.458),p(61.178,-6.079),p(58.634,-6.079),p(56.82,-6.334),ropas,muebles,fondo[2],p(16.018,-6.416),portal)
    camino.leg('Travesía de San Luis',...paso,...travesia,[1366.78,-1021.577],[1374.179,-1020.138],[1382.743,-1021.449],
      [1386.38,-1021.974],[1401.891,-1022.189],[1411.136,-1021.391])
    camino.leg('Calle Antonio Cano',...cano)
  }
  const acceso=real?[mirlo[1],mirlo[2],[1361.018,-983.034]]:[cano[1],cano[2]]
  const entrada=[a(-42.18,1.235),bancos.access]
  const escenario=[a(-14,1),a(-6.026,.317),a(-2.187,.289),a(-.35,1.336)]
  if(!real){
    const mesa=[...a(-25.26,-5.27),plano[2]],juego=a(-25.26,-3.434)
    const giro=a(-25.26,1)
    vista('Canicas','El cajón de canicas de la Libertad',juego,mesa,.372,
      [...acceso,...entrada,giro],mesaCanicas(world,mesa))
  }
  llegar(bancos,[...acceso,entrada[0]])
  llegar(fin,[...acceso,...entrada,...escenario])
  camino.leg('Plaza de la Libertad',...entrada,...escenario,fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:camino.points,edges:camino.edges,hour:hora,
    activity:'PaseoMirlo',from:'Plaza Cuevas de Almanzora',to:'Quiosco de la Libertad',
    aliases:'San Luis Avión Pajarillos Ruiseñor Mirlo plaza de la Libertad',
    hint:'Pasa frente a las casas bajas y busca el toldo de rayas. Sigue hasta las capotas y sube al quiosco por la escalera'}
  yield* enlazar(paseo,real?[pasoCasas,curva,jilguero,fondo,paso,mirlo]:[fondo,paso,travesia,cano],ramales)
}
