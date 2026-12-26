import { along } from './math.js'
import { accesoLocal, climb, juntoVela, planoJardin } from './fortress-plan.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'

// Los dos planos comparten la escalera y las fuentes. En el plano
// aproximado la calle discurre por una de las dos mitades de la escalera.
export function vistasAlcazaba(city){
  const real=!!city.land.ascent
  if(!real && city.map.source!=='local')return
  const {p,inicio,fin,culebra,estrella}=planoJardin(real)
  function visita(key,nombre,access,face,pitch,hour,...camino){
    const vista={key,description:'Alcazaba · '+nombre,access,face,pitch,hour}
    if(real)vista.carAccess=[-581.82,6.53]
    connectStreet(city,vista,...camino)
    vistaBarrio(city,'Casco histórico',vista)
  }
  const puerta=t=>real?along(climb[14],climb[16],t):along(accesoLocal[1],accesoLocal[2],t)
  visita('Justicia','Puerta de la Justicia',puerta(real?0:.136),puerta(real?.5:.278),-.361,14.18,
    real?along(climb[13],climb[14],.74):puerta(.092))
  visita('Culebra','Fuente de la Culebra',p(-1.85,culebra-2.4),p(0,inicio+2),-.116,13.418,
    ...(real?[p(-1.85,1.08),p(-1.85,4.2)]:[p(-3.07,culebra-2.4)]))
  visita('Estrella','Fuente de la Estrella',p(real?2.42:-2.42,estrella+1.01),p(0,fin-1.6),.289,16.762,
    real?p(5.612,estrella):p(-3.07,estrella+1.01))
  if(!real){
    visita('Aljibe','Aljibe del primer recinto',p(8.562,culebra-2.28),p(15.779,culebra+1.34),.135,14.213,
      p(-3.07,9.826),p(2.33,9.826))
    return
  }
  visita('Aljibe','Aljibe del primer recinto',p(5.412,13.237),p(9.177,19.5),.073,14.213,
    p(1.72,.34),p(1.72,13.237))
  visita('Espejos','Torre de los Espejos',[-581.56,-39.55],[-581.72,-25.94],-.391,17.334)
  visita('Saliente','Baluarte del Saliente',[-496.81,-53.22],[-481.96,-49.43],-.091,17.917,
    [-495.84,-43.68],[-493.21,-45.14],[-493.21,-51.8])
  visita('Vela','Espadaña de la Vela',juntoVela(15.287,23.7),juntoVela(24.87,4.74),-.324,11.601,
    juntoVela(14.913,6.931))
}
