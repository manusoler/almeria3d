import { forecourt } from './forecourt.js'
import { casasGaleno } from './galeno-casas.js'
import { calleDemostenes } from './galeno-demostenes.js'
import { jardinGaleno } from './galeno-jardin.js'
import { desfaseGaleno } from './galeno-plan.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// El coche se queda en la Almedina. En el plano local esa misma calle
// pasa por delante de la plaza y se sigue su acera hasta la entrada.
function paseo(site,portales){
  const {city,p}=site
  const real=!!city.survey
  const carAccess=real?[-587.989,146.759]:[-579.473,148.429]
  // Desde la acera de enfrente se ven la esquina azul y el arranque
  // de la cuesta también en primera persona, sin pegarse a la reja del 38.
  const inicio={key:'Demostenes',description:real?'Calle Demóstenes · La Almedina':'La Almedina · Camino de la plaza Galeno',
    nombres:['Demóstenes','Calle Demóstenes'],access:real?p(9.29,32.207):p(9.43,33),
    face:real?p(5.63,25.89):p(11.84,4.2),pitch:real?-.229:-.116,hour:12.15,carAccess,continueOnFoot:true}
  const plaza={key:'Galeno',description:'Plaza Galeno',
    nombres:['Galeno','Plaza de Galeno'],aliases:['Almedina','Demóstenes'],
    access:p(3.805,1.337),face:p(-3.88,-1.152),pitch:-.074,hour:12.315,carAccess,continueOnFoot:true}
  const {points,edges,leg}=walkingPath(inicio.access)
  if(real)leg('Calle Demóstenes',p(6.76,27.277),p(7.379,14.31),p(8.147,2.185))
  else leg('Calle de la Almedina',p(10.958,15.175),p(11.914,2.185))
  const llegada=points.slice()
  if(real){
    // Al aparcar ya se está junto al 38. Para ir a la plaza o a un
    // portal se sigue esta acera sin cruzar dos veces la Almedina.
    llegada[0]=p(3.046,26.933)
    calleDemostenes(site,inicio,llegada)
    connectStreet(city,inicio,carAccess)
  }else connectStreet(city,inicio)
  const norte=[p(6.719,-.627),p(3.629,-2.172)],sur=[p(5.248,1.99),p(3.627,1.966)]
  const fondo=p(-3.961,2.433)
  leg('Plaza Galeno',...norte,p(-3.917,-2.326),fondo,p(3.284,2.121),plaza.access)
  plaza.parkWalk=inicio.parkWalk={points,edges,activity:'PaseoGaleno',hour:12.311,
    from:'La Almedina',to:'Plaza Galeno',
    hint:real?'Sube por Demóstenes y rodea el parterre de la plaza':'Sigue la acera de la Almedina y rodea el parterre de la plaza',
    aliases:'Almedina Demóstenes Galeno'}
  connectStreet(city,plaza,...llegada,sur[0])
  vistaBarrio(city,'Casco histórico',inicio)
  vistaBarrio(city,'Casco histórico',plaza)
  // Los números 6 y 7 comparten finca. Ambos se ven desde la boca
  // de la plaza sin tener que quedarse de pie en el giro de la calle.
  const entradas=[
    [-1.144,2.604],[-4.063,1.177],[-3.997,-1.544],[-1.411,-2.429],
    [.226,-2.389],[3.282,-1.675],[3.853,-2.431]
  ]
  for(const t of portales){
    const n=Number(t.number),access=p(...entradas[n-1])
    const pasos=n===1?sur:n<=3?[...sur,fondo]:n<=5?norte:[norte[0]]
    t.arrival={access,face:t.face,description:'Plaza Galeno, '+n,pitch:-.119,carAccess,continueOnFoot:true}
    connectStreet(city,t.arrival,...llegada,...pasos)
  }
}

export function* plazaGaleno(world){
  const {city}=world,dx=city.survey?0:desfaseGaleno
  if(city.survey)for(const e of city.net.grid.rect(-592,113,-584,146)){
    if(e.road.name==='Calle Demóstenes')city.net.enlosar(e.road,true)
  }
  const portales=casasGaleno(city,dx)
  yield
  const site=forecourt(world,[-596.75-dx,119.085,-.231],jardinGaleno,18,162)
  paseo(site,portales)
}
