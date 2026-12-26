import { esquinaDrop, impares, pisosTres, remateDrop } from './alzados-rueda.js'
import { parrillaPasaje } from './cafes-paseo.js'
import { pisosSobre, replantear } from './fincas.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { along, offset } from './math.js'
import { dropCeremonia, estanco21, portalLangle, rosaClara, sastreriaMarin } from './sastrerias-rueda.js'
import { vistaBarrio } from './vistas-barrio.js'

const calle='Calle Rueda López'

// El edificio base agrupa las lonjas de las dos calles. Mantener el
// arranque del frente de Reyes y prolongar sólo el tramo de la esquina.
// El saliente de la torre termina donde empieza la finca de Marín.
function alinear(city,b,torre){
  const p=contorno(b).slice(),inicio=p[1],giro=frente(p,1).yaw
  const q=(u,v)=>offset(inicio,u,v,giro)
  p[1]=q(.201,.718)
  p[2]=q(41.691,3.519)
  p[3]=along(p[4],p[5],-.07447)
  replantear(city,b,p)
  const nivel=Math.min(city.land.base(...p[1]),city.land.base(...p[2]))+4.157
  ;(b.dintelesCentro??=[])[1]=nivel
  for(const i of [2,3])b.dintelesCentro[i]=nivel
  b.frentesCentro[1]=impares
  b.frentesCentro[2]=b.frentesCentro[3]=esquinaDrop
  const arriba=pisosSobre(city,b,[p[2],p[3],q(47.52,-8.1),q(42.19,-8.738)],2,6.573)
  arriba.frentesCentro=[remateDrop,remateDrop]
  const atico=pisosSobre(city,b,[q(27.79,.477),q(31.04,.584),q(31.45,-10.226),q(28.183,-10.733)],1,2.966)
  atico.frentesCentro=['balcones']
  const planta=contorno(torre).slice()
  planta[9]=q(4.291,-.372)
  planta[10]=q(15.624,.39)
  replantear(city,torre,planta)
  torre.frentesCentro??=[]
  for(const i of [8,9,10])torre.frentesCentro[i]=pisosTres
}

function llegada(city,t,u,v,pitch=-.138){
  const yaw=Math.atan2(t.dz,t.dx)
  const access=offset(t.wall,u,v,yaw)
  const coche=city.net.nearest(...t.wall,{drive:true,radius:21,filter:e=>e.road.name===calle})
  if(coche)t.arrival={access,face:t.face,carAccess:[coche.x,coche.z],pitch}
}

export function imparesRueda(city,finca){
  const b=finca(102.36,189.89),torre=finca(82.62,208.88)
  const fila=b?.facades?.get(1),reyes=b?.facades?.get(4)
  const drop=reyes?.find(t=>t.title==='DROP ceremonia')
  if(!drop || fila?.length!==3 || fila[0].title!=='Parrilla Pasaje' || fila[1].title!=='Marín' ||
    fila[2].title!=='Rosa Clara' || b.facades.has(2) || b.facades.has(3) || !b.frentesCentro?.[4] ||
    contorno(b).length!==10 || torre?.datum?.[0]!==b.cx || contorno(torre).length!==12)return
  alinear(city,b,torre)
  const [bar,marin,rosa]=fila
  colocar(bar,b,1,7.931,15.193)
  Object.assign(bar,{number:'1',aliases:'Parrilla Pasaje chérigan churros'})
  parrillaPasaje(city,bar)
  llegada(city,bar,-.414,2.612)
  colocar(marin,b,1,15.287,19.386)
  Object.assign(marin,{number:'5',modelo:sastreriaMarin,aliases:'Sastrería Marín Confecciones'})
  llegada(city,marin,.832,2.212)
  colocar(rosa,b,1,31.254,frente(contorno(b),1).w-.013)
  Object.assign(rosa,{title:'Rosa Clará',number:'7',modelo:rosaClara,aliases:'Vestidos de novia'})
  llegada(city,rosa,-.254,2.183)
  const tres=alta(city,b,1,5.576,7.852,'door','','3',portalRambla,calle)
  const cinco=alta(city,b,1,19.41,20.821,'door','','5',portalRambla,calle)
  const estanco=alta(city,b,1,23.993,27.715,'store','Estanco 21','7',estanco21,calle)
  estanco.aliases='Expendeduría 21 Tabacos Rueda López'
  const siete=alta(city,b,1,27.762,31.219,'door','','7',portalLangle,calle)
  llegada(city,tres,-1.784,2.634)
  llegada(city,cinco,1.256,2.552)
  llegada(city,estanco,-.695,2.382)
  llegada(city,siete,-.272,2.368)
  // El acceso de Drop Ceremonia está en la vuelta de Rueda López.
  b.facades.set(4,reyes.filter(t=>t!==drop))
  b.facades.set(2,[drop])
  colocar(drop,b,2,.026,frente(contorno(b),2).w-.027)
  Object.assign(drop,{street:calle,number:'7',modelo:dropCeremonia,aliases:'Reyes Católicos Drop Ceremonias'})
  llegada(city,drop,1.536,2.071)
  const f=frente(contorno(b),1),p=(u,v)=>offset([f.x,f.z],u-f.w/2,v,f.yaw)
  vistaBarrio(city,'Centro',{key:'CasaLangle',description:'Casa de Guillermo Langle',
    aliases:['Viviendas de Guillermo Langle','Casa Langle Rubio','Rueda López 7'],hour:12.48,
    access:p(43.194,8.247),face:p(34.718,0),pitch:-.285,carAccess:rosa.arrival?.carAccess})
  return b
}
