import { esclavas, jardinerasEsclavas } from './esclavas.js'
import { edificio } from './fincas.js'
import { forecourtSteps } from './forecourt.js'
import { contorno, frente } from './levante-arquitectura.js'
import { paseoBarrio } from './paseo-barrio.js'
import { porUrrutia } from './paseo-silva.js'
import { walkingPath } from './paseos.js'

const barrio='Centro',hour=16.78
const nombre='Iglesia de las Esclavas del Santísimo Sacramento'
const titulo='Iglesia del Sagrado Corazón de Jesús'

function desdeRicardos(){
  const plaza=[[-98.88,21.636],[-86.59,26.542],[-82.995,27.319],[-81.09,27.05],
    [-79.051,27.524],[-78.926,29.338],[-78.397,30.171]]
  const cruce=[[-78.203,30.828],[-78.047,34.96],[-78.85,39.319]]
  const union=[...porUrrutia(),[-69.56,68.73],[-51.33,73.28]]
  const calle=[[-61.58,112.95],[-62.2,116.75],[-62.661,134.371]]
  return {plaza,cruces:[cruce],union,calle,desde:[cruce[1],cruce[2],...union,...calle]}
}

function desdeTrajano(){
  const plaza=[[-74.81,10.36],[-66.44,15.77],[-58.845,19.53],[-49.011,24.817]]
  const trajano=[[-47.75,35.374],[-44.57,34.715],[-41.432,34.175]]
  const estacion=[[-34.34,81.876],[-34.219,86.061],[-33.719,90.01]]
  const union=[[-38.982,51.326],[-36.918,65.572],[-39.167,82.34]]
  const calle=[[-40.617,91.284],[-40.723,92.9],[-45.26,130.23],[-46.738,147.516]]
  return {plaza,cruces:[trajano,estacion],union,calle,desde:[estacion[1],estacion[2],...calle]}
}

export function* paseoEsclavas(world){
  const {city}=world,real=city.survey
  const b=edificio(city,{barrio,nombre,real:[-42.835,148.68,9],local:[-35.813,157.984,0],
    alto:14.357,ancho:13.25,dibuja:esclavas})
  if(!b)return
  const {x,z,w,yaw}=frente(contorno(b),real?9:0)
  const {p}=yield* forecourtSteps(world,[x,z,yaw],s=>jardinerasEsclavas(s,w/13.25),9,159)
  const zona=paseoBarrio(city,barrio,hour)
  const {plaza,cruces,union,calle,desde}=real?desdeRicardos():desdeTrajano()
  const [a,c]=cruces
  const inicio=zona.vista('DesdeSanPedro',real?'Salida de la plaza hacia Ricardos':'Salida de la plaza hacia Trajano',
    plaza[0],plaza[1],.035,[a[1],a[0],...plaza.slice(1).reverse()])
  const esquina=real?p(-7.175,3.994):p(-3.643,5.866)
  zona.vista('CalleEsclavas',real?'Calle San Pedro con Guzmán':'Esquina de las Esclavas',esquina,p(0,0),-.315,desde)
  const atrio=p(.293,real?6.911:6.482)
  zona.vista('Esclavas',titulo,atrio,p(0,0),-.463,[...desde,esquina],
    {nombres:[nombre,'Sagrado Corazón de Jesús','San Pedro Viejo','Las Esclavas','Iglesia de las Esclavas']})
  const fin=zona.vista('PuertaEsclavas','El portal de las Esclavas',p(0,2.104),p(0,0),-.293,[...desde,esquina,atrio])
  if(!inicio || !fin)return
  const r=walkingPath(inicio.access)
  r.leg('Plaza de San Pedro',...plaza.slice(1),a[0])
  r.leg(real?'Calle Ricardos':'Calle Trajano',a[1],a[2])
  r.leg(real?'Calle la Unión':'Calle Trajano',...union)
  if(c)r.leg('Calle de la Estación',...c)
  r.leg(real?'Gabriel Callejón y Padre Luque':'Acera de Trajano',...calle)
  r.leg(real?'Calle San Pedro':'Las Esclavas',esquina,atrio,fin.access)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour,activity:'PaseoEsclavas',
    from:'Plaza de San Pedro',to:'Las Esclavas',aliases:'Sagrado Corazón de Jesús iglesia San Pedro Viejo',
    hint:real?'Cruza Ricardos, baja por Gabriel Callejón y busca el doble ventanal en la calle San Pedro.':
      'Cruza Trajano, sigue la acera y busca el portal entre las dos jardineras.'}
  const pedro=city.vistasBarrio.get(barrio)?.get('SanPedro')
  if(pedro)pedro.nombres=[...pedro.aliases,'Parroquia San Pedro']
  yield* zona.enlazar(ruta,cruces,pedro?[['Plaza de San Pedro',pedro.access,inicio.access]]:[])
}
