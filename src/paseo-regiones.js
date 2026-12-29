import { along, offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { paseoMerced } from './paseo-merced.js'
import { walkingPath } from './paseos.js'
import { plazaBurlo } from './plaza-burlo.js'
import { fachadasRegiones } from './regiones-fachadas.js'
import { mercadoRegiones } from './regiones-plan.js'

const barrio='Regiones Devastadas',hour=14.32
const paso=(a,b)=>[a,along(a,b,.5),b]

function mercado(zona,real,acera){
  const origen=real?[1132.608,-410.567,-1.7058]:mercadoRegiones
  const p=(u,v)=>offset(origen,u,v,origen[2])
  // Salir por el arco abierto, rodeando el pedestal por el norte.
  const camino=[p(2.1,2.4),p(0,7),p(0,20.72),...acera]
  const inicio=zona.vista('PatioRegiones','Patio del mercado de Regiones',p(1.97,-8),p(0,13),-.067,
    camino.slice().reverse(),{aliases:['Centro Vecinal de Regiones','Mercado de Abastos de Regiones']})
  return {inicio,camino}
}

function bulevar(zona,{p,seat,access,face},baja,camino){
  const entrada=[...baja.slice(1),...camino]
  const banco=zona.vista('BancoBurlo','Banco de la plaza del Padre Burló',access,face,-.208,entrada,
    {seat,aliases:['Plaza de la Iglesia','San Isidro Labrador']})
  const casas=zona.vista('BajaIglesia','Las casas de la calle Baja de la Iglesia',
    p(-3.139,1.129),p(-1.928,13.07),-.149,entrada)
  return {banco,casas}
}

function regiones(zona,jardin,botica,fin){
  const {p}=jardin
  const javier=paso([1162.95,-418.035],[1170.262,-418.794])
  const mar=paso([1169.835,-427.227],[1168.95,-433.868])
  const baja=paso([1167.353,-459.32],[1166.257,-467.238])
  const alta=paso([1218.135,-481.099],[1216.979,-489.709])
  const santiago=paso([1220.945,-493.622],[1229.387,-494.628])
  const dama=paso([1228.474,-514.066],[1227.312,-522.221])
  const merced=paso([1321.678,-553.127],[1329.126,-559.422])
  const {inicio,camino}=mercado(zona,true,[[1154.108,-416.253],[1159.461,-418.506],[1161.334,-419.058],...javier.slice(0,2)])
  const entrada=[p(-19.388,.294),p(-7.17,.179)]
  const {banco,casas}=bulevar(zona,jardin,baja,entrada)
  const bot=zona.vista('BoticaRegiones','La farmacia de Santiago y Alta de la Iglesia',
    [1221.281,-492.031],botica.wall,-.19,[santiago[1],santiago[0]])
  zona.llegar(fin,merced.slice(1))
  if(!inicio || !banco || !casas || !bot)return
  const r=walkingPath(inicio.access)
  r.leg('Patio del mercado',...camino,javier[2])
  r.leg('San Francisco Javier',[1169.273,-425.867],...mar,[1167.382,-435.829],[1164.52,-457.669],[1164.462,-458.94],...baja)
  r.leg('Plaza del Padre Burló',...entrada,casas.access,banco.access,
    p(6.11,.189),p(28.883,0),...alta)
  r.leg('Calle Santiago',bot.access,...santiago,[1228.47,-498.66],[1227.035,-512.58],...dama)
  const acera=u=>offset([1218.07,-548.97],u,5.689,-.13513)
  r.leg('Calle San Isidro',[1226.46,-526.731],[1225.556,-541.512],acera(7.21),acera(45),acera(92.669),
    [1314.517,-556.411],...merced,fin.access)
  return {r,inicio,bot,casas,cruces:[javier,mar,baja,alta,santiago,dama,merced]}
}

// El plano aproximado deja el surtidor dentro de una plaza peatonal.
// Pasar al norte de San Isidro para alcanzar la verja de la pista.
function local(zona,jardin,botica,fin){
  const {p}=jardin
  const baja=paso([1178.94,-442.83],[1178.418,-451.161])
  const alta=paso([1216.431,-476.118],[1215.557,-485.291])
  const santiago=paso([1222.786,-492],[1232.861,-494.161])
  const dama=paso([1229.926,-519.191],[1229.719,-527.563])
  const isidro=paso([1234.566,-546.563],[1232.943,-554.631])
  const merced=paso([1286.833,-568.991],[1294.988,-570.291])
  const llegada=paso([1394.016,-569.169],[1392.52,-578.531])
  const pista=paso([1347.077,-575.76],[1357.4,-572.5])
  const {inicio,camino}=mercado(zona,false,[[1144.385,-421.884],[1147.648,-429.958],[1151,-432.942],[1154.55,-432.293],
    [1161.894,-431.665],[1176.857,-437.108],...baja.slice(0,2)])
  const entrada=[p(-4.351,2.4)]
  const {banco,casas}=bulevar(zona,jardin,baja,entrada)
  const bot=zona.vista('BoticaRegiones','La farmacia de Santiago y Alta de la Iglesia',
    [1221.923,-491.099],botica.wall,-.163,[santiago[1],santiago[0]])
  zona.llegar(fin,llegada.slice(1))
  if(!inicio || !banco || !casas || !bot)return
  const r=walkingPath(inicio.access)
  r.leg('Plaza de San Isidro',...camino,baja[2])
  r.leg('Plaza del Padre Burló',...entrada,casas.access,banco.access,p(6.11,.189),p(27.159,0),...alta)
  r.leg('Calle Santiago',bot.access,...santiago,[1231.171,-497.428],[1228.7,-507.5],...dama,[1227.129,-528.04],[1225.844,-539.514],[1227.341,-541.094],...isidro)
  r.leg('Calle San Isidro',[1284.321,-565.769],...merced,[1295.116,-568.186],
    [1335.061,-570.047],[1344.965,-569.472],...pista,[1376.24,-576.155],llegada[2],fin.access)
  return {r,inicio,bot,casas,cruces:[baja,alta,santiago,dama,isidro,merced,pista,llegada]}
}

export function* paseoRegiones(world){
  const {city}=world
  if(!city.survey && city.map.source!=='local')return
  const botica=yield* fachadasRegiones(city)
  yield
  const jardin=plazaBurlo(world)
  yield
  const zona=paseoBarrio(city,barrio,hour),fin=city.vistasBarrio.get(barrio)?.get('ParqueTrafico')
  if(!botica || !fin)return
  const plan=(city.survey?regiones:local)(zona,jardin,botica,fin)
  if(!plan)return
  const {inicio,r,bot,casas,cruces}=plan
  const {access,face,pitch,carAccess,streetWalk}=bot
  botica.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot:true}
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour,activity:'PaseoRegiones',
    from:'Patio del mercado de Regiones',to:'Parque Infantil de Tráfico',
    aliases:'Plaza del Padre Burló Baja de la Iglesia Santiago San Isidro Labrador',
    hint:'Sal por el arco del mercado. Busca las casas rojas frente al banco de la plaza y gira por Santiago hacia la pista de tráfico.'}
  // Desde las dos puertas rojas se puede dejar el paseo, cruzar al
  // atrio por delante de la iglesia y regresar al mismo banco.
  const atrio=city.survey?paso([1184.893,-475.911],[1183.503,-484.857]):
    paso([1179.817,-472.956],[1178.32,-481.193])
  const puerta=city.survey?[1183.32,-486.416]:[1178.32,-481.218]
  const ramal=['Atrio de San Isidro',casas.access,...atrio,puerta]
  zona.vista('AtrioBurlo','La plaza desde San Isidro Labrador',puerta,jardin.p(.532,2.4),-.021,atrio.slice(1))
  const ramales=[ramal]
  if(city.bodaBurlo){
    const {centro,torre,giro}=city.bodaBurlo
    // Compensar el hombro de la cámara para que, al llegar, el
    // personaje quede entre los novios sin taparles las caras.
    const llegada=city.survey?offset(centro,.132,1.874,giro):offset(centro,.372,1.458,giro)
    const saludo=offset(centro,city.survey?.431:.312,0,giro)
    zona.vista('BodaBurlo','La boda a la puerta de San Isidro Labrador',llegada,saludo,.073,atrio.slice(1),
      {aliases:['Boda en Regiones','Novios y arroz','Iglesia de Regiones'],
        activityInfo:{group:'culture',title:'Ver la salida de los novios',venue:'San Isidro Labrador',icon:'photo',
          aliases:'Boda en Regiones fotos',hint:'Mira hacia la puerta y espera a que lancen el arroz.'}})
    ramales.push(['Puerta de la parroquia',llegada,puerta])
    const acera=city.survey?jardin.p(-7.17,.179):jardin.p(-21,0)
    const hasta=casas.streetWalk.points.slice(0,-2)
    if(!city.survey){
      hasta.push(jardin.p(-4.351,2.4),jardin.p(-7,0))
      ramales.push(['Paseo del campanario',casas.access,jardin.p(-7,0),acera])
    }
    zona.vista('TorreBurlo','La torre de San Isidro Labrador',acera,torre,city.survey?-.526:-.374,hasta,
      {aliases:['Campanario de Regiones','Alta de la Iglesia'],activityInfo:{
        group:'culture',title:'Encuadrar el campanario de San Isidro',venue:'Plaza del Padre Burló',icon:'photo',
        hint:'Mira hacia la esquina y sube la cámara para ver la torre de la iglesia.'}})
  }
  const coche=city.vistasBarrio.get(barrio).get('KartTrafico')
  if(coche && fin.streetWalk){
    const pista=city.parqueTrafico
    zona.llegar(coche,[...fin.streetWalk.points,...pista.hastaKart])
    ramales.push(['Pista de tráfico',fin.access,...pista.hastaKart,coche.access])
  }
  const merced=yield* paseoMerced(world,zona,hour,fin,cruces,ramales)
  yield* zona.enlazar(merced?[ruta,merced]:ruta,[...cruces,atrio],ramales)
}
