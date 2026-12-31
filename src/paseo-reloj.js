import { paseoBarrio, proponerPaseo } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const calle='Calle Eduardo Pérez',plaza='Plaza de la Catedral'

export function* paseoReloj(city){
  if(!city.survey)return
  const barrio='Casco histórico',grupo=city.vistasBarrio
  const puerta=grupo.get('Centro')?.get('EntradaPaloSanto')
  const reloj=city.nochevieja
  if(!puerta?.parkWalk || !puerta.streetWalk || !reloj)return
  const zona=paseoBarrio(city,barrio,23.751)
  // Los pares de Eduardo Pérez se estrechan al girar hacia el hotel.
  // Cruzar antes del giro y entrar por el hueco entre las palmeras.
  const camino=[puerta.access,
    [-225.842,172.25],[-228.167,171.639],[-230.3,170.994],[-232.95,170.045],
    [-233.44,169.58],[-235.256,169.897],[-237.46,170.282],[-240.127,168.83],
    [-242.806,167.45],[-245.535,166.378],[-248.095,165.368],[-251.036,163.802],
    [-254.25,162.717],[-255.919,164.661],[-258.775,165.461],[-261.93,165.889],
    [-264.881,166.133],[-267.08,165.77],[-270.29,164.236],[-272.922,162.583],
    [-275.774,161.119],
    reloj.access]
  const cruces=[camino.slice(5,8),camino.slice(11,14)]
  // Llegar en coche por la misma puerta del club. Así se baja antes de
  // los dos cruces y se evita dejar el vehículo en la esquina del hotel.
  const desde=puerta.streetWalk.points.slice(0,-1)
  function vista(key,nombre,i,frente,pitch){
    return zona.vista(key,nombre,camino[i],frente,pitch,[...desde,...camino.slice(0,i)])
  }

  const inicio=vista('DesdePaloSanto','Del número 20 hacia la plaza',0,[-239.698,167.329],-.116)
  vista('EsquinaXiquena','La esquina del club en Conde Xiquena',7,puerta.face,-.29)
  vista('AlaHotel','El lateral del hotel en Eduardo Pérez',9,[-250.191,170.359],-.328)
  vista('VeladoresHotel','Las mesas junto al hotel',15,[-253.594,178.011],-.257)
  vista('EntrePalmeras','La portada tras las palmeras',18,[-285.56,183.978],-.407)
  const fin=vista('EsferaCatedral','El reloj de la plaza de la Catedral',camino.length-1,reloj.face,reloj.pitch)
  if(!inicio || !fin)return
  yield

  const r=walkingPath(inicio.access)
  r.leg(calle,...camino.slice(1,6))
  r.leg('Calle Conde Xiquena',...camino.slice(6,8))
  r.leg(calle,...camino.slice(8,12))
  r.leg(plaza,...camino.slice(12))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoReloj',hour:inicio.hour,
    from:'Palo Santo',to:'Reloj de la Catedral',
    aliases:'Centro Conde Xiquena Eduardo Pérez hotel palmeras torre campanario',
    hint:'Sube por la acera de la discoteca, cruza Conde Xiquena y busca la torre entre las palmeras. El 31 de diciembre, mira al reloj para tomar las uvas.'}
  proponerPaseo(city,camino[2],barrio,'EsferaCatedral','GPS al reloj de la Catedral')
  yield* zona.enlazar(paseo,cruces,[[calle,...puerta.parkWalk.points.slice(-6)]])
}
