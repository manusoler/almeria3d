import { frentesAlondra } from './frentes-alondra.js'
import { jardinMulian } from './jardin-mulian.js'
import { mesaCanicas } from './mesa-canicas.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const mirlo=[[1328.085,-995.388],[1327.912,-990.964],[1327.759,-986.577]]
const cruce=[[1309.592,-984.62],[1305.906,-983.336],[1301.553,-982.242]]
const mulian=[[1299.555,-927.152],[1299.378,-923.048],[1299.166,-918.704]]
const zurgena=[[1275.668,-855.929],[1278.012,-852.155],[1280.231,-848.536]]
const haza=[[1283.385,-835.382],[1278.512,-832.692],[1273.676,-829.785]]
const calle='Calle Profesor Mulián'

function asociar(t,v){
  if(!t || !v)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function* paseoAlondra(world){
  const {city}=world
  if(!city.survey)return
  const barrio='San Luis',vistas=city.vistasBarrio.get(barrio)
  const inicio=vistas?.get('Mirlo33'),fin=vistas?.get('Gonzaga')
  if(!inicio || !fin)return
  const locales={}
  yield* frentesAlondra(city,locales)
  const banco=yield* jardinMulian(world)
  const zona=paseoBarrio(city,barrio,11.967)
  const torre=[1299.742,-980.436],tienda=[1317.75,-956.787]
  const curva=[cruce[1],cruce[2],torre,[1299.811,-976.72],[1301.523,-968.967],[1305.617,-963.016],[1309.77,-958.777],[1314.248,-957.082]]
  const portal=zona.vista('JavierVerdejo','El bloque de once plantas de Javier Verdejo',torre,
    [1288.4,-973.34],-.764,curva.slice(0,2),{aliases:['Javier Verdejo 2']})
  const esquina=zona.vista('Satelco','La esquina de Satelco en la curva de Alondra',tienda,
    [1318.18,-955.328],-.343,curva,{aliases:['Edificio Ronda VIII']})
  const fila=[[1301.572,-927.106],[1304.925,-926.521],[1314.964,-925.667]]
  const bar=zona.vista('BarToni','El rótulo de la cafetería del 19',fila[1],
    [1305.729,-928.537],-.206,[mulian[1],mulian[0],fila[0]])
  const pares=zona.vista('BolaAzul','Ortopedia en la esquina de Margarita',[1303.138,-917.939],
    [1305.278,-916.358],-.137,[mulian[1],mulian[2]])
  const plaza=[[1296.806,-917.781],[1290.447,-914.734],[1283.194,-914.523],[1275.366,-911.883]]
  const asiento=zona.vista('BancoMulian','Bajo los árboles del Profesor Mulián',banco.access,banco.face,
    -.262,[mulian[1],mulian[2],...plaza],{seat:banco.seat})
  const mesa=[1267.468,-911.231,-.158]
  const juego=offset(mesa,0,1.836,mesa[2])
  zona.vista('Canicas','El cajón de canicas del jardín',juego,mesa,.372,
    [mulian[1],mulian[2],...plaza,[1270.776,-910.338]],mesaCanicas(world,mesa))
  asociar(locales.satelco,esquina)
  asociar(locales.toni,bar)
  asociar(locales.bola,pares)
  if(!portal || !esquina || !bar || !pares || !asiento)return
  const templo=[[1274.327,-825.19],[1275.261,-822.918],[1279.054,-815.071]]
  zona.llegar(fin,[haza[1],haza[2],...templo])
  yield
  const r=walkingPath(inicio.access)
  r.leg('Calle Mirlo',...mirlo,[1320.508,-985.397],[1314.841,-985.626],[1312.127,-985.34])
  r.leg('Calle Alondra',cruce[0],...curva,tienda)
  r.leg('Pasaje de Alondra',[1313.017,-951.953],[1308.115,-942.903],[1304.116,-936],[1300.25,-928.406])
  r.leg(calle,...mulian,pares.access,...plaza,banco.access,[1278.472,-908.984],[1283.681,-906.886])
  r.leg('Calle Zurgena',[1288.472,-901.794],[1291.273,-895.065],[1292.117,-889.152],[1296.704,-884.396],
    [1302.416,-876.4],[1303.279,-871.132],[1298.461,-868.417],[1293.347,-867.712],[1286.097,-863.623],
    [1280.35,-860.114],...zurgena)
  r.leg('Calle Haza de Acosta',...haza,...templo,fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:esquina.hour,
    activity:'PaseoAlondra',from:'La bodega de Mirlo',to:'San Luis Gonzaga',
    aliases:'San Luis Mirlo Satelco Alondra De Toñi Profesor Mulián Bola Azul Zurgena Haza de Acosta Gonzaga',
    hint:'Cruza Mirlo y rodea el bloque de Javier Verdejo. Baja por la esquina roja de Alondra al jardín y sigue por Zurgena.'}

  // La acera entre la mueblería y la bodega ya forma parte del paseo
  // que conduce al quiosco. Conservar su trazado y sus destinos.
  const antiguo=vistas.get('Almanzora')?.parkWalk?.points
  const muebles=vistas.get('MueblesMirlo')
  const ramales=[[calle,mulian[0],...fila]]
  if(antiguo && muebles){
    const a=antiguo.indexOf(muebles.access),b=antiguo.indexOf(inicio.access)
    if(a>=0 && b>a)ramales.push(['Calle Ruiseñor',...antiguo.slice(a,b+1)])
  }
  yield* zona.enlazar(paseo,[mirlo,cruce,mulian,zurgena,haza],ramales)
}
