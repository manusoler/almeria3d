import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { enSilva as k, quioscoSilva } from './quiosco-urrutia.js'

export const giroUrrutia=Math.atan2(4.898,20.87)
export const enUrrutia=(u,v)=>offset([-78.897,66.36],u,v,giroUrrutia)
const p=enUrrutia

// Rodear la marquesina del Silva desde el paso de Ricardos. Los
// destinos de las Esclavas comparten este lado del quiosco con la plaza.
export function porUrrutia(){
  return [k(.261,-2.373),k(1.916,-2.421),k(2.943,-1.695),k(3.624,.872),k(2.867,3.717),
    p(-1.18,-15.253),p(-.889,-8.417),p(0,0)]
}

export function* paseoSilva(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',14.169)
  const cruz=city.vistasBarrio.get('Centro')?.get('DesdeSanPedro')?.parkWalk
  if(!cruz)return
  yield* quioscoSilva(world)
  const este=porUrrutia()
  const calle='Calle Ricardos',plaza='Plaza de Urrutia'
  const cruce=[[-78.203,30.828],[-78.047,34.96],[-78.85,39.319]]
  const oeste=[cruce[2],k(-1.638,-2.324),k(-1.781,.756),k(-1.467,2.669),k(.321,3.713),este[4]]
  const desde=n=>[cruce[1],cruce[2],...este.slice(0,n)]
  const inicio=zona.vista('RicardosSilva','Desde San Pedro hacia el quiosco',cruce[0],k(0,-1.72),-.062,[cruce[1]])
  zona.vista('AzulejosSilva','El mosaico de la repisa curva',oeste[4],k(.094,1.687),.341,
    [cruce[1],...oeste.slice(0,4)])
  zona.vista('AlaSilva','La marquesina que mira a Urrutia',este[3],k(.872,-.364),-.173,desde(3))
  const fin=zona.vista('Silva','El Kiosco Silva de la plaza de Urrutia',este[4],k(.644,.159),-.115,desde(4),
    {nombres:['Quiosco Silva','Kiosco Silva','Quiosco de Urrutia','Quiosco de los Refugios de Urrutia']})
  zona.vista('Urrutia','Plaza de Urrutia desde la Unión',este[6],k(.99,1.337),-.084,desde(6),
    {nombres:['Plaza Urrutia','Plaza de Urrutia']})
  if(!inicio || !fin)return
  yield
  const r=walkingPath(inicio.access)
  r.leg(calle,cruce[1],cruce[2])
  r.leg(plaza,...oeste.slice(1))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoSilva',hour:inicio.hour,
    from:'Ricardos',to:'Kiosco Silva',aliases:'Centro quiosco Langle refugios plaza Urrutia',
    hint:'Cruza frente a San Pedro. Sigue por el lado estrecho y rodea los azulejos hasta el letrero del Silva.'}
  paseo.ramales=[[plaza,cruce[2],...este],['Calle San Pedro',...cruz.points]]
  yield* zona.enlazar(paseo,[cruce],paseo.ramales)
}
