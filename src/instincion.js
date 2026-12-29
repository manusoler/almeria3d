import { recolocar } from './callejas-plaza-vieja.js'
import { contorno, frente } from './levante-arquitectura.js'
import { plant } from './landscape.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { bloqueAbadia, ejePuerta, portalesInstincion } from './pub-abadia.js'
import { terrazaAbadia } from './terraza-abadia.js'

const calle='Calle Instinción',titulo='La Abadía'
const nombres=['Pub La Abadía','Cafetería La Abadía','Cafetería Pub La Abadía','La Abadía de Los Molinos']

function ficha(city,b,i,w){
  if(!city.survey)return alta(city,b,i,0,w,'pub',titulo,'28',null,calle)
  const fila=b.facades?.get(i)
  if(fila?.length!==1 || fila[0].title!==titulo)return
  const t=fila[0]
  t.anterior={nombre:t.title,p:t.wall}
  return colocar(t,b,i,0,w)
}

function salida(city,p){
  const eje=city.net.nearest(...p,{drive:true,radius:34,filter:e=>e.road.name===calle})
  if(eje)return [eje.x,eje.z]
}

function llegada(t,vista){
  if(!t || !vista)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=vista
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

function portales(city,b,zona,calle28,lateral){
  const q=contorno(b),{yaw}=frente(q,1),p=(u,v)=>offset(q[1],u,v,yaw)
  for(const [d,t,h] of [[10.633,3.051,4.676],[20.226,2.788,4.225],[31.112,3.355,4.823],[44.17,4.583,4.011]])
    plant(city,...p(d,t),'tree',h,yaw)
  let norte
  for(const [d,n] of portalesInstincion){
    const t=alta(city,b,1,d-1.438,d+1.438,'door','',n,null,calle)
    if(!t)continue
    t.nombres=['Instinción '+n,calle+' '+n]
    if(n==='28')llegada(t,calle28)
    else{
      norte=p(d,1.692)
      const puerta={access:norte,face:t.face,pitch:-.168,description:calle+', '+n}
      llegada(t,zona.llegar(puerta,[lateral,calle28.access]))
    }
  }
  return norte
}

export function* instincion(world){
  const {city}=world,real=city.survey,finca=fincasCentro(city)
  const b=real?finca(2009.8,-400.9):finca(1999.652,-378.283)
  if(!b || b.minHeight || b.plinth || b.holes)return
  const i=real?2:3,lado=frente(contorno(b),i)
  const {x,z,w,yaw}=lado,p=(u,v)=>offset([x,z],u,v,yaw)
  const plaza=real?p(-1.688,6.044):p(.262,4.927)
  const portal=real?[1998.178,-392.1]:[2006.737,-385.196]
  const coche=salida(city,plaza),lateral=salida(city,portal)
  if(!coche || !lateral)return
  const t=ficha(city,b,i,w)
  if(!t)return
  Object.assign(t,{number:'28',nombres,aliases:'terraza cafetería pub Los Molinos rotonda Manuel Azaña'})
  bloqueAbadia(city,b,i)
  yield
  if(!real){
    // Mantener el ceda el paso antes de la rotonda y la luz junto al
    // cruce, sin tapar las letras de los toldos en el frente más corto.
    recolocar(city,'sign',2008.651,-376.202,p(-4.913,4.984))
    recolocar(city,'lamp',2008.852,-380.848,p(4.752,5.128))
  }
  const seat=terrazaAbadia(world,lado)
  const zona=paseoBarrio(city,'Los Molinos',16.714)
  const entrada=p(ejePuerta,1.576),paso=p(.262,1.576),centro=p(.262,real?3.244:2.732)
  // En el plano local el coche llega por el carril opuesto. Se cruza
  // una vez, antes de la farola, y se rodea la terraza por la fachada.
  const cruce=[p(6.217,17.1),p(6.217,10.659),p(6.217,2.489)]
  const esquina=p(4.84,1.576)
  const borde=real?[lateral]:[lateral,...cruce.slice(1)]
  const acceso=real?[coche,plaza,p(.262,6.044),centro,paso]:[...borde,esquina]
  zona.vista('LaAbadia','La Abadía desde la rotonda de Manuel Azaña',plaza,p(.181,.587),-.237,
    real?[coche]:[...acceso,entrada,paso,centro],
    {aliases:['Glorieta de Manuel Azaña','Terraza de La Abadía']})
  const puerta=zona.vista('PubAbadia','Entrada de La Abadía',entrada,p(.547,.093),-.206,
    acceso,{aliases:nombres})
  llegada(t,puerta)
  // Para llegar a la silla se pasa entre las dos hileras de mesas y
  // luego junto al rótulo, sin cruzar los respaldos ni las mamparas.
  const letras=p(real?-2.493:-3.418,1.576)
  zona.vista('CafeAbadia','La terraza de La Abadía',seat.cafe.stand,p(real?-3.103:-3.855,.139),.056,
    [...acceso,letras],{seat,activityInfo:{group:'cafe',icon:'cafe',
      title:'Un café en La Abadía',venue:'Los Molinos · Instinción, 28',
      hint:'Toma asiento bajo el toldo de La Abadía.',aliases:'terraza cafetería pub Manuel Azaña'}})
  const calle28=zona.vista('Instincion','La esquina de la calle Instinción',portal,real?p(-6.533,-5.474):p(0,0),
    real?-.317:-.149,borde)
  const ladoCalle=real?[portal,[1997.384,-382.821],[1998.204,-380.577],p(-4.549,1.576),letras]:
    [portal,cruce[2],esquina,entrada]
  if(real && calle28){
    const norte=portales(city,b,zona,calle28,lateral)
    if(norte)ladoCalle.unshift(norte)
  }
  yield* zona.enlazar([],real?[]:[cruce],[[calle,...ladoCalle]])
}
