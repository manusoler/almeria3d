import { accesosCatedral } from './accesos-catedral.js'
import { orbera, rambla } from './ejes-centro.js'
import { offset } from './math.js'
import { walkingPath } from './paseos.js'
import { paseoCatedral } from './paseo-catedral.js'
import { paseoTiendas } from './paseo-tiendas.js'
import { fuentesPaseo } from './plazas-paseo.js'

// Los extremos son las propias vistas del barrio. Así se puede pedir la
// vuelta a pie desde el mapa y retomar el mismo itinerario tras guardar.
function enlazar(inicio,fin,{points,edges},datos){
  inicio.parkWalk=fin.parkWalk={points,edges,...datos}
}

function paseoAlmeria(city,vistas){
  const nombre='Paseo de Almería',real=city.survey
  const inicio=vistas.get(real?'Canillo':'FuentePurchena'),fin=vistas.get('FuenteCircular')
  const eje=city.net.names.get(nombre)?.edges.filter(e=>e.paseo)
  if(!inicio || !fin || !eje?.length)return
  const [puerta,educador,cervantes,circulo,circular]=fuentesPaseo(city)
  const tramo=(a,b)=>eje.map(e=>e.b).filter(([,z])=>z>a && z<b)
  const ruta=walkingPath(inicio.access)
  if(real){
    // Entrar en la plaza del Educador por la parte alta y regresar
    // al Paseo por el centro de la rampa, junto a las gradas.
    ruta.leg('Puerta de Purchena',puerta)
    ruta.leg(nombre,...tramo(puerta[1],106),[45.8,113.75])
    ruta.leg('Plaza del Educador',educador,[48.79,135.941])
  }else{
    ruta.leg(nombre,...tramo(inicio.access[1],educador[1]),educador)
  }
  ruta.leg(nombre,...tramo(educador[1],cervantes[1]),cervantes,
    ...tramo(cervantes[1],circulo[1]),circulo,...tramo(circulo[1],circular[1]),circular)
  ruta.leg('Plaza Circular',fin.access)
  enlazar(inicio,fin,ruta,{activity:'PaseoAlmeria',from:'Puerta de Purchena',to:'Plaza Circular',
    hint:'Sigue el GPS por el Paseo peatonal y sus fuentes',
    aliases:'Paseo de Almería peatonal fuentes Educador Cervantes Círculo Mercantil'})
}

function paseoReyes(city,vistas){
  const real=city.survey,nombre=real?'Calle Reyes Católicos':'Calle de Reyes Católicos'
  const inicio=vistas.get('Diputacion'),fin=vistas.get(real?'SanNicolas':'ReyesCatolicos')
  const calles=city.net.names.get(nombre)?.edges,eje=calles?.filter(e=>e.plataforma)
  if(!inicio || !fin || !eje?.length)return
  const ruta=walkingPath(inicio.access),primero=eje[0]
  // En el plano aproximado hay una fila de bancos delante del palacio.
  if(!real)ruta.leg(nombre,offset(primero.a,0,-8.163,primero.yaw))
  ruta.leg(nombre,...eje.slice(0,-1).map(e=>e.b))
  if(real){
    // Cruzar Rueda López de frente. Tras el chaflán queda el pasillo
    // de los impares, entre los naranjos y los escaparates.
    const via=calles.find(e=>e.reyes && !e.road.foot)
    if(!via)return
    const p=(u,d)=>offset(via.b,u,d,via.yaw)
    ruta.leg(nombre,p(2.21,-6.217),p(2.21,3.456),p(2.917,4.125),p(3.235,5.812),
      p(3.089,8.527),p(3.066,10.12),p(3.28,44.38))
  }
  ruta.leg(nombre,fin.access)
  enlazar(inicio,fin,ruta,{activity:'PaseoReyes',from:'Diputación',to:real?'San Nicolás':'Reyes Católicos',
    hint:'Desde el palacio sigue el GPS entre los escaparates de Reyes Católicos',
    aliases:'Calle Reyes Católicos Navarro Rodrigo'+(real?' Juan Leal Méndez Núñez Rueda López':'')})
}

const acera=(e,u,v)=>offset(e.a,u,v,e.yaw-Math.PI/2)

function paseoColegios(city,vistas,altamira,oliveros){
  const inicio=vistas.get('Orbera'),fin=oliveros?.get('Jesuitinas'),salle=altamira?.get('LaSalle')
  if(!inicio || !fin || !salle)return
  const ruta=walkingPath(inicio.access),calles=city.net.names
  if(city.survey){
    const [sur,norte]=calles.get('Calle San Leonardo')?.edges||[]
    const terriza=calles.get('Calle Terriza')?.edges[0]
    const fuente=altamira.get('FuenteSalle'),centenario=altamira.get('CentenarioSalle')
    const celia=oliveros.get('CeliaRambla')
    if(!sur || !norte || !terriza || !fuente || !centenario || !celia)return
    ruta.leg('Rambla Obispo Orberá',orbera(191.93,-8.178),orbera(237,-7.412))
    ruta.leg('Calle San Leonardo',acera(sur,7.154,3.396),acera(sur,11.38,3.396),
      acera(sur,sur.len,3.396),acera(norte,norte.len-3.1,3.396))
    ruta.leg('Calle Terriza',acera(terriza,terriza.len-6,-3.18),acera(terriza,8,-3.18))
    ruta.leg('Avenida Federico García Lorca',rambla(-25.731,-23.86),rambla(-25.731,57.662),rambla(-25.732,87.431))
    // Cruzar por el paso de peatones y rodear la fuente por el norte.
    ruta.leg('Fuente de La Salle',rambla(-4.627,87.431),rambla(-3.52,79.8),centenario.access,
      fuente.access,rambla(3.127,25.928),rambla(12.481,25.814))
    ruta.leg('La Salle',rambla(12.561,47.87),salle.access,rambla(12.561,51.57),
      rambla(12.437,88.084),rambla(5.626,88.084))
    // Volver al andén por el paso de Obispo Orberá. Tras el cruce de la
    // avenida de la Estación se ve la fachada trasera del instituto.
    ruta.leg('Paseo de la Rambla',rambla(5.626,116.273),rambla(1.392,126.799),rambla(1.391,212))
    ruta.leg('Celia Viñas',rambla(1.391,234.262),celia.access)
    ruta.leg('Jesuitinas',rambla(-4.62,315.174),rambla(-3.189,323.612),rambla(2.718,327.617),
      rambla(2.718,365.713),rambla(12.454,365.713),rambla(12.48,387.38),fin.access)
  }else{
    // El plano aproximado continúa por Orberá hasta la Rambla, delante
    // de la Compañía de María. El eje peatonal está trazado de sur a norte.
    const orbe=calles.get('Rambla del Obispo Orberá')?.edges
    const eje=calles.get('Rambla de Almería')?.edges.filter(e=>e.a[1]<344 && e.b[1]>-123).reverse()
    if(!orbe?.[5] || !eje?.length)return
    const anden=eje.map(e=>e.a)
    const puntos=orbe.slice(0,5).flatMap(e=>[acera(e,3,-7.822),acera(e,e.len-3,-7.822)])
    ruta.leg('Rambla del Obispo Orberá',...puntos.slice(1),acera(orbe[5],20.72,-7.822),[445.16,-129.061])
    ruta.leg('La Salle',...anden.slice(0,3),[369.37,44.385],[375.094,55.584],salle.access)
    ruta.leg('Paseo de la Rambla',[371.187,56.732],[364.32,55.95],...anden.slice(3,-1),[217.13,313.993])
    ruta.leg('Jesuitinas',fin.access)
  }
  enlazar(inicio,fin,ruta,{activity:'PaseoColegios',from:'Obispo Orberá',to:'Jesuitinas',
    hint:city.survey?'Rodea la Compañía de María y busca La Salle y el Celia Viñas en la Rambla':
      'Pasa junto a la Compañía de María y baja por la Rambla desde La Salle',
    aliases:'colegios Compañía de María La Salle Rambla'+(city.survey?' San Leonardo Terriza Celia Viñas':'')})
}

function paseoJavierSanz(city,vistas,oliveros){
  const inicio=vistas.get('CompaniaMaria'),fin=oliveros?.get('CeliaVinas')
  if(!inicio || !fin)return
  const ruta=walkingPath(inicio.access)
  if(city.survey){
    // Tomar la acera de los pares antes de la parada de taxis y seguir
    // el quiebro del bordillo frente a la Casa Sindical.
    ruta.leg('Rambla Obispo Orberá',orbera(321.338,9.573),orbera(330.989,8.969))
    ruta.leg('Calle Javier Sanz',[295.07,39.84],[282.42,55.36],[274.37,71.4],[271.57,79.2],
      [253.8,107.02],[250.27,113.15],[235.68,140.43],[233.36,147.3],[231.92,159.84],[227.14,219.42])
  }else{
    const orbe=city.net.names.get('Rambla del Obispo Orberá')?.edges[3]
    const [a,b,c]=city.net.names.get('Calle de Javier Sanz')?.edges||[]
    if(!orbe || !a || !b || !c)return
    ruta.leg('Rambla del Obispo Orberá',[259.72,-97.864],[254.363,-97.797],acera(orbe,7.39,7.226),
      [212.526,-99.168],[202.198,-98.958])
    ruta.leg('Calle de Javier Sanz',acera(a,20.402,4.478),acera(a,32.167,5.996),acera(a,a.len-4,6.11),
      acera(b,3.43,6.114),acera(b,b.len-4,6.114),acera(c,3.439,5.987),
      acera(c,16.3,4.879),acera(c,27.452,4.879),acera(c,51.25,5.632))
  }
  ruta.leg('IES Celia Viñas',fin.access)
  enlazar(inicio,fin,ruta,{activity:'PaseoJavierSanz',from:'Compañía de María',to:'Celia Viñas',
    hint:'Baja por Javier Sanz hasta ver la escalinata del instituto',
    aliases:'colegios Javier Sanz Orberá instituto Casa Sindical'})
}

function paseoClaustro(vistas){
  const inicio=vistas.get('PabloCazard'),patio=vistas.get('Claustro'),fin=vistas.get('VirgenMar')
  const paso=patio?.pasoCazard,salida=patio?.streetWalk?.points
  if(!inicio || !paso || !salida || !fin)return
  const ruta=walkingPath(inicio.access)
  ruta.leg('Plaza de Pablo Cazard',paso.a)
  ruta.leg('Escuela de Arte',paso.b)
  // Cruzar entre las columnas y salir por el otro zaguán. La visita al
  // patio ya conoce el camino desde la plaza de la Virgen del Mar.
  ruta.leg('Claustro de Santo Domingo',[-40.371,323.5],patio.access)
  ruta.leg('Escuela de Arte',...salida.slice(1,-1).reverse())
  ruta.leg('Plaza de la Virgen del Mar',fin.access)
  enlazar(inicio,fin,ruta,{activity:'PaseoClaustro',from:'Pablo Cazard',to:'Virgen del Mar',
    hint:'Cruza la cancela de la Escuela de Arte y sigue los arcos del patio hasta salir a la plaza',
    aliases:'Escuela de Arte claustro Santo Domingo plaza Pablo Cazard Virgen del Mar Artes y Oficios'})
}

export function paseosCentro(city){
  const vistas=city.vistasBarrio?.get('Centro')
  if(!vistas)return
  paseoAlmeria(city,vistas)
  paseoReyes(city,vistas)
  paseoClaustro(vistas)
  if(city.survey){
    paseoTiendas(city,vistas)
    accesosCatedral(city,vistas)
    paseoCatedral(city,vistas)
  }
  const oliveros=city.vistasBarrio.get('Oliveros')
  paseoColegios(city,vistas,city.vistasBarrio.get('Altamira'),oliveros)
  paseoJavierSanz(city,vistas,oliveros)
}
