import { offset } from './math.js'
import { walkingPath } from './paseos.js'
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

export function paseosCentro(city){
  const vistas=city.vistasBarrio?.get('Centro')
  if(!vistas)return
  paseoAlmeria(city,vistas)
  paseoReyes(city,vistas)
}
