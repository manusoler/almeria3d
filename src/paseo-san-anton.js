import { cancelaAnton } from './cancela-anton.js'
import { edificio, replantear } from './fincas.js'
import { forecourtSteps } from './forecourt.js'
import { contorno, frente } from './levante-arquitectura.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { paseoMisericordia, pasoPlazaAnton } from './paseo-misericordia.js'
import { walkingPath } from './paseos.js'
import { sanAnton } from './almedina.js'

const nombre='Ermita de San Antón',barrio='La Hoya',hour=14.42

function parcela(city){
  const b=edificio(city,{barrio,nombre,real:[-736.35,26.12,1],local:[-737.93,59.06,1],
    alto:5.72,dibuja:sanAnton})
  if(!b)return
  if(!city.survey){
    // En el plano local el atrio se abre dentro de la finca. Dejar
    // intactos los otros tres linderos y la acera de las Conchas.
    const c=contorno(b),{x,z,yaw}=frente(c,3)
    const p=(u,v)=>offset([x,z],u,v,yaw)
    replantear(city,b,[p(-2.409,0),p(-2.409,-5.517),p(2.409,-5.517),...c])
  }
  const {x,z,yaw}=frente(contorno(b),1)
  return [x,z,yaw]
}

export function* paseoSanAnton(world){
  const {city}=world,real=city.survey,origen=parcela(city)
  if(!origen)return
  const u=real?.683:0,v=real?9.154:5.517
  const {p}=yield* forecourtSteps(world,origen,s=>cancelaAnton(s,u,v),19,216)
  const zona=paseoBarrio(city,barrio,hour)
  const cruce=real?[p(2.738,17.277),p(1.672,12.994),p(.692,9.022)]:
    [p(-1.661,15.534),p(-1.661,11.522),p(-1.661,7.387)]
  const calle=real?[p(-8.183,22.298),p(-7.914,22.047),p(-4.419,20.294),p(-1.204,19.423)]:
    [p(-9.445,15.58),p(-4.313,15.44)]
  const paso=real?[cruce[2]]:[cruce[2],p(0,6.998),p(0,5.519)]
  const patron=p(0,0),acceso=p(u,v)
  // Dejar el coche al otro lado de la placeta para no cortar la salida
  // del arco. A la ermita se llega por el lado de la propia cancela.
  const exterior=real?[[-728.95,47.95],[-728.964,51.926],...pasoPlazaAnton.slice().reverse()]:[cruce[1]]
  const inicio=zona.vista('PlazaAnton','La placeta de San Antón',calle[0],acceso,-.157,
    [...exterior,cruce[0],...calle.slice(1).reverse()],{aliases:['Plaza de San Antón']})
  zona.vista('ArcoAnton','El arco de la ermita de San Antón',cruce[0],acceso,-.177,exterior)
  const entrada=zona.vista('SanAnton',nombre,real?p(.479,7.639):p(0,4.099),patron,real?-.187:-.32,
    [cruce[1],...paso],{aliases:['Patio de San Antón','Ermita de San Antonio Abad']})
  if(!inicio || !entrada)return
  const salida=[cruce[1],...paso,entrada.access]
  const patio=real?p(.128,4.569):p(-.947,3.271)
  zona.vista('GeraniosAnton','La hornacina de los geranios',patio,real?p(2.94,5.183):p(2.401,2.469),
    -.013,salida)
  const fin=zona.vista('PortadaAnton','La puerta de madera de San Antón',
    real?p(.071,1.976):p(.038,1.352),patron,-.371,[...salida,patio])
  if(!fin)return
  const r=walkingPath(inicio.access)
  r.leg(real?'Plaza de San Antón':'Calle de las Conchas',...calle.slice(1),cruce[0],cruce[1])
  r.leg('Patio de San Antón',...paso,entrada.access,patio,fin.access)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour,activity:'PaseoSanAnton',
    from:real?'Plaza de San Antón':'Calle de las Conchas',to:nombre,
    hint:'Pasa bajo las letras del arco y sigue entre la reja y las macetas hasta la portada.',
    aliases:'Placeta San Antón ermita patio La Hoya San Antonio Abad geranios'}
  const cruces=[cruce]
  const paseo=paseoMisericordia(city,zona,entrada,salida,cruces)
  yield* zona.enlazar(paseo?[ruta,paseo]:ruta,cruces)
}
