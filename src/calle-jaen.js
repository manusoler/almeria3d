import { bloqueJaen, estancoJaen, lateralPatron, patronDelSur } from './bajos-jaen.js'
import { linkFootpaths } from './enlaces-pie.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { along, nearest, offset } from './math.js'
import { connectStreet } from './paseos.js'
import { edificioRestoy, salonPlay } from './salon-play.js'
import { vistaBarrio } from './vistas-barrio.js'

const calle='Calle Jaén'

// Se reutilizan las dos fichas del extracto. La partida anterior guarda
// el nombre y la posición del rótulo, incluso si se ha ampliado el local.
function bajos(finca){
  const b=finca(1185.48,612.42),fila=b?.facades?.get(5)
  if(fila?.length!==2 || !b.frentesCentro?.[0])return
  const [bar,estanco]=fila
  if(bar.title!=='De par en par' || estanco.title!=='Cajamar')return
  for(const t of fila)t.anterior={nombre:t.title,p:t.wall}
  Object.assign(colocar(bar,b,5,0,14.692),{title:'El Patrón del Sur',kind:'pub',number:'74',
    modelo:patronDelSur,nombres:['De par en par','Par en Par','Bar El Patrón del Sur'],aliases:'café bar tapas'})
  const ancho=frente(contorno(b),5).w
  Object.assign(colocar(estanco,b,5,17.725,ancho),{title:'Estanco Ciudad Jardín',kind:'store',number:'74',
    modelo:estancoJaen,detalleDireccion:'esquina con Ferrocarril, 61',
    nombres:['Estanco Jaén','Estanco Ferrocarril','Estanco 31','Tabacos Jaén','Ferrocarril 61','Cajamar Jaén'],
    aliases:'PuntosLoti expendeduría 31 Calle Ferrocarril 61'})
  delete estanco.sello
  delete estanco.marquesina
  if(!b.facades.has(4))b.frentesCentro[4]=lateralPatron
  b.frentesCentro[5]=bloqueJaen
  return {bar,estanco}
}

// El acceso del salón da a la esquina de Lima. El portal del edificio
// queda detrás del saliente, a la derecha del letrero blanco de Play.
function restoy(city,finca){
  const b=finca(1106.55,575.2)
  const portal=b?.facades?.get(5)?.find(t=>t.street===calle && t.number==='63')
  if(!portal || contorno(b).length!==16 || b.facades.has(10))return
  const play=alta(city,b,8,0,frente(contorno(b),8).w,'cafe','Salón de Juego Play','63',salonPlay,calle)
  if(!play)return
  play.nombres=['Saloon Play Café','Salón de Juegos Play','Salón Play','Play Jaén','Salón de Juego Jaén']
  play.aliases='Lima edificio Restoy'
  portal.anterior={nombre:calle+', 63',p:portal.wall}
  portal.nombres=['Jaén 63','Calle Jaén 63']
  const otras=b.facades.get(5).filter(t=>t!==portal)
  if(otras.length)b.facades.set(5,otras)
  else b.facades.delete(5)
  b.facades.set(10,[colocar(portal,b,10,.055,2.117)])
  for(const i of [7,8,9,10])(b.frentesCentro??=[])[i]=edificioRestoy
  return {play,portal}
}

export function* enlazarJaen(city,{camino,pasos,accesos,esquina,este,ultimo}){
  const finca=fincasCentro(city),locales=bajos(finca),salon=restoy(city,finca)
  yield
  const enlaces=[],marcas=[]
  const eje=(name,p)=>{
    const {x,z}=city.net.nearest(...p,{drive:true,filter:e=>e.road.name===name})
    return [x,z]
  }
  const puerta=(t,key,access,face,pitch,hour,carAccess,...puntos)=>{
    const description=t.title?t.title+' · Jaén, '+t.number:'Jaén, '+t.number
    const tramo={access,description}
    connectStreet(city,tramo,carAccess,...puntos)
    t.arrival={access,face,pitch,carAccess,continueOnFoot:true,streetWalk:tramo.streetWalk}
    accesos.push(tramo.streetWalk)
    if(key)vistaBarrio(city,'Ciudad Jardín',{...t.arrival,key,hour,description})
    if(t.title){
      const p=offset(t.wall,0,.69,Math.atan2(t.dz,t.dx))
      city.fixture(p,city.land.base(...p)+3.217,.39)
    }
  }
  // La acera gira justo al terminar el paso del paseo de Ferrocarril.
  // El GPS del paseo sigue de frente. Las tres tiendas son desvíos.
  const tabacos=[1134.937,626.863],patron=[1132.568,605.931]
  const cafe=[1121.37,588.548]
  if(locales){
    const {estanco,bar}=locales
    puerta(estanco,'EstancoJaen',tabacos,estanco.face,-.168,16.84,este,ultimo,esquina)
    const bordillo=[1133.608,612.271],coche=eje(calle,bordillo)
    puerta(bar,'PatronSur',patron,bar.face,-.158,16.84,coche,bordillo)
    enlaces.push([calle,tabacos,bordillo])
    pasos.push([coche,bordillo])
  }
  if(salon){
    const {play,portal}=salon
    const lateral=[[1120.078,591.739],[1118.635,597.733]]
    marcas.push(lateral)
    enlaces.push(['Calle Lima',cafe,lateral[0]],['Paso de Lima',...lateral])
    const bordillo=[1114.869,589.157],coche=eje('Calle Lima',bordillo)
    const puertaPlay=offset(play.wall,-2.16,.136,Math.atan2(play.dz,play.dx))
    puerta(play,'SalonPlay',cafe,puertaPlay,-.157,11.38,coche,bordillo)
    puerta(portal,null,[1120.564,578.45],portal.face,-.082,11.38,coche,bordillo,cafe,
      [1121.102,583.21],[1121.236,580.67],[1121.161,580.191],[1120.756,579.696])
    pasos.push([coche,bordillo])
  }
  if(locales && salon){
    const lima=[[1134.782,599.106],[1131.769,590.584]],jaen=[[1130.446,587.34],cafe]
    marcas.push(lima,jaen)
    enlaces.push([calle,patron,[1132.114,602.116],lima[0]],['Paso de Lima',...lima],
      [calle,lima[1],[1131.666,588.636],jaen[0]],['Paso de Jaén',...jaen])
  }
  city.net.assignCrossings(marcas.map(([a,b])=>along(a,b,.5)))
  pasos.push(...marcas)
  const cruce=(x,z)=>pasos.some(([a,b])=>nearest(x,z,a,b).d<1.261)
  yield* linkFootpaths(city,[camino],enlaces,accesos,cruce)
}
