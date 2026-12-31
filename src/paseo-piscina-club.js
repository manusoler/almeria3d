import { aMuelle as p, muelle } from './amarres-club.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { patioClub } from './patio-club.js'
import { walkLevel } from './suelo.js'

const barrio='Las Almadrabillas',club='Club de Mar',patio='Patio de las pistas'
export function* paseoPiscinaClub(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,barrio,10.82)
  const frente=city.vistasBarrio.get(barrio)?.get('VaraderoClub')?.parkWalk
  if(!frente || !(yield* patioClub(world)))return
  yield
  const calle=p(-.184,-49.187),este=p(3.703,-49.187),inicio=p(-5.3,-50.89)
  const a=p(-3.594,-49.187),b=p(8.17,-49.187)
  const paso=[a,calle,este,b]
  const patioNorte=[b,p(11.562,-52.186),p(22.724,-52.978),p(30.464,-53.182),p(30.482,-45.041)]
  const acceso=zona.vista('PistasClub','Del Club de Mar a la piscina exterior',inicio,
    p(25.456,-47.067),-.064,[calle,a],{aliases:['Pistas del Club de Mar','Ángel Jover']})
  const pistas=zona.vista('PadelClub','Las dos pistas de pádel junto al puerto',p(30.32,-38.06),
    p(24.77,-29.52),-.105,[este,...patioNorte])
  if(!acceso || !pistas)return
  const padel=[...patioNorte,pistas.access,p(30.488,-31.68)]
  const cristal=zona.vista('CristalClub','La galería entre las pistas del Club',p(30.784,-23.277),
    p(38.56,-31.197),-.099,[este,...padel])
  if(!cristal)return
  const finPatio=[...padel,cristal.access,p(30.845,-18.454),p(44.747,-18.501)]
  const sala=zona.vista('GimnasioClub','El gimnasio del Club de Mar',p(48.047,-16.986),
    p(38.71,-15.31),-.191,[este,...finPatio])
  if(!sala)return
  const esquina=[...finPatio,sala.access,p(49.564,-28.415)]
  const tenis=zona.vista('TenisClub','La pista de tenis que mira al mar',p(55.48,-30.268),
    p(66.11,-42.262),.059,[este,...esquina])
  if(!tenis)return
  const agua=[...esquina,tenis.access,p(63.712,-29.812)]
  const piscina=zona.vista('PiscinaClub','La piscina exterior del Club de Mar',p(71.329,-28.413),
    p(71.632,-11.649),.257,[este,...agua],{aliases:['Piscina de veinticinco metros','Piscina club']})
  if(!piscina)return
  const flanco=[...agua,piscina.access,p(80.808,-28.14),p(83.127,-25.239)]
  const sol=zona.vista('SombrillasClub','Las corcheras y las sombrillas',p(83.376,-13.75),
    p(59.464,-10.33),.161,[este,...flanco])
  if(!sol)return
  const banco=p(75.516,3.75),yaw=muelle[2]+Math.PI
  const seat=city.prop('bench',...banco,yaw,.463,.937)
  seat.neighbourhood=barrio
  seat.y=walkLevel(city,...banco)
  seat.finish={family:'forja',paint:0x225779}
  const pie=offset(banco,0,-1.137,yaw)
  const destino=[...flanco,sol.access,p(82.31,-3.02),p(81.071,4.27)]
  const bancoMar=zona.vista('BancoClub','Un banco frente al mar tras las piscinas',pie,p(73.176,56.914),.119,
    [este,...destino],{seat})
  if(!bancoMar)return
  const camino=walkingPath(acceso.access)
  camino.leg(club,...paso)
  camino.leg(patio,...destino.slice(1,finPatio.length))
  camino.leg(club,...destino.slice(finPatio.length),pie)
  const paseo=acceso.parkWalk=bancoMar.parkWalk={points:camino.points,edges:camino.edges,hour:acceso.hour,
    from:'Las pistas del Club de Mar',to:'Banco del Club de Mar',activity:'PaseoPiscinaClub',
    hint:'Pasa entre las pistas de pádel y sigue la piscina hasta el banco junto al mar.',
    aliases:'Club de Mar pistas pádel tenis piscina exterior gimnasio banco sombrillas'}
  yield* zona.enlazar(paseo,[[a,calle,b],[a,este,b]],[[club,...frente.points]])
}
