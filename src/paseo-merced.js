import { bloquesMerced } from './bloques-merced.js'
import { nombresEmpleo } from './merced-empleo.js'
import { walkingPath } from './paseos.js'

function aceras(real,p,parque,cruces,ramales){
  const calle='Calle de la Merced'
  if(real){
    const desde=cruces.at(-1),inicio=[1333.059,-558.606]
    ramales.push([calle,parque.access,inicio])
    const carcel=[[1363.76,-526.87],[1366.517,-522.18],[1368.294,-518.364]]
    cruces.push(carcel)
    return {inicio,desde:[...desde.slice(1),parque.access],
      camino:[[1343.006,-546.781],[1348.917,-538.426],[1353.686,-534.201],...carcel],
      cruce:carcel.slice(1),portal:[1369.528,-512.12],balcones:[1374.944,-498.337],
      patio:[[1370.061,-503.164],[1370.026,-484.182],[1370.024,-481.365],[1369.956,-476.829]],dentro:[1397.04,-476.81],
      esquina:[[1369.886,-472.647],[1370.079,-453.764]],
      eje:[1363.623,-453.66],frente:[1374.9,-440.982],
      puerta:[[1370.801,-438.715],[1371.282,-432.964],[1373.072,-427.452],p(0,5.84)]}
  }
  // En el plano local la pista está al otro lado de la manzana.
  // El paso coincide con el de la llegada del paseo desde el mercado.
  const llegada=cruces.at(-1)
  const pista=[[1356.784,-562.477],[1351.506,-561.552],[1346.394,-560.049]]
  const paso=[[1307.342,-502.4],[1308.019,-494.93],[1309.346,-490.73]]
  cruces.push(pista,paso)
  return {inicio:llegada[0],desde:[llegada[1]],
    camino:[[1380,-566.858],[1371,-565.275],[1363,-563.784],...pista,
      [1344.264,-559.354],[1304.953,-558.044],[1300.542,-557.16],[1302.177,-539.844]],
    cruce:[paso[1],paso[0]],portal:[1304.043,-527.027],balcones:[1315,-513.52],
    patio:paso,dentro:[1323.15,-487.48],esquina:[[1311.214,-482.95],[1313.432,-465.412]],
    eje:[1308.55,-465.31],frente:p(0,0),puerta:[[1315.825,-461.398],[1320.772,-455.29],p(0,5.84)]}
}

export function* paseoMerced(world,zona,hour,parque,cruces,ramales){
  const f=yield* bloquesMerced(world)
  if(!f)return
  const {p,t}=f,real=world.city.survey
  const q=aceras(real,p,parque,cruces,ramales)
  const {inicio,portal,camino,cruce,patio,esquina,puerta}=q
  const a=zona.vista('MercedParque','La salida del Parque Infantil de Tráfico',inicio,camino[1],-.159,q.desde)
  zona.vista('BalconesMerced','Las terrazas de la calle de la Merced',portal,q.balcones,-.412,cruce)
  const llegar=real?[...cruce,portal,...patio.slice(0,-1)]:patio.slice(1,-1)
  zona.vista('PatiosMerced',real?'Los patios de Antonio Gaudí':'Entre los bloques de la Merced',
    patio.at(-1),q.dentro,-.172,llegar,{aliases:['Calle Antonio Gaudí']})
  const lado=[q.eje,esquina.at(-1)]
  const giro=real?2:0
  zona.vista('EsquinaMerced','La esquina del antiguo INEM',puerta[giro],q.frente,real?-.365:-.346,
    [...lado,...puerta.slice(0,giro)])
  const b=zona.vista('OficinaMerced','La oficina de empleo de la Merced',p(0,1.854),t.wall,-.266,
    [...lado,...puerta],{aliases:nombresEmpleo})
  if(!a || !b)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=b
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  const r=walkingPath(inicio)
  r.leg(real?'Calle Cárcel Vieja':'Hacia la Merced',...camino,portal)
  r.leg('Calle de la Merced',...patio,...esquina)
  r.leg('Oficina de Empleo',...puerta,b.access)
  return a.parkWalk=b.parkWalk={points:r.points,edges:r.edges,hour,activity:'PaseoMerced',
    from:'Parque Infantil de Tráfico',to:'La Merced, 1',aliases:'INEM SAE Periferia calle de la Merced empleo Antonio Gaudí',
    hint:'Pasa por las dos manzanas de balcones y dobla la esquina. La entrada a la oficina de empleo queda entre los pasamanos.'}
}
