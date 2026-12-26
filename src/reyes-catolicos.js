import { almericentro } from './almericentro.js'
import { bancoRueda } from './banco-rueda.js'
import { cafeSantaella } from './cafe-santaella.js'
import { heladeriaRueda } from './fantasia-italiana.js'
import { imparesNavarro } from './impares-navarro.js'
import { imparesRueda } from './impares-rueda.js'
import { juanLeal } from './juan-leal.js'
import { picasso } from './librerias.js'
import { fincasCentro } from './locales-centro.js'
import { comerciosMendez, mendezNunez } from './mendez-nunez.js'
import { calleMinero } from './minero.js'
import { navarroRodrigo } from './navarro-rodrigo.js'
import { padreSantaella } from './reyes-28.js'
import { reyesOcho } from './reyes-8.js'
import { reyes25 } from './reyes-25.js'
import { mobiliarioReyes } from './mobiliario-reyes.js'
import { sedeOnce } from './once-almeria.js'
import { sanNicolas } from './san-nicolas.js'
import { tamayoOcho } from './tamayo-8.js'
import { tamayoReyes } from './tamayo-reyes.js'
import { ceremoniaRueda } from './rueda-lopez.js'
import { paresRueda } from './pares-rueda.js'
import { pasajeAvenida } from './pasaje-avenida.js'
import { paseo49 } from './paseo-49.js'
import { vistaBarrio } from './vistas-barrio.js'
import { zaragoza } from './reyes-12.js'

function* comercios(world){
  const {city}=world
  // Sólo en las parcelas del levantamiento. El plano aproximado utiliza
  // los alzados de las fincas que realmente bordean su eje peatonal.
  const finca=fincasCentro(city)
  juanLeal(city,finca)
  reyesOcho(city,finca)
  sedeOnce(city,finca)
  imparesNavarro(city,finca)
  yield* navarroRodrigo(world,finca)
  mendezNunez(finca)
  yield* calleMinero(world,finca)
  padreSantaella(city,finca)
  reyes25(city,finca)
  zaragoza(city,finca)
  cafeSantaella(world,finca)
  bancoRueda(city,finca)
  yield
  yield* paresRueda(city,finca)
  const esquina=imparesRueda(city,finca)
  yield
  paseo49(city,esquina,finca)
  yield* pasajeAvenida(city,esquina)
  ceremoniaRueda(city,finca)
  heladeriaRueda(world,finca)
  yield
  almericentro(world,finca)
  yield
  sanNicolas(city,finca)
  tamayoReyes(city,finca)
  tamayoOcho(city,finca)
  const libreros=finca(117.54,122.79)
  for(const t of libreros?.facades?.get(6)||[])if(t.title==='Librería Picasso' && t.r-t.l>5.85)t.modelo=picasso
  yield* comerciosMendez(world,finca,esquina)
}

export function* reyesCatolicos(world){
  const {city}=world,real=city.survey
  if(real)yield* comercios(world)
  yield* mobiliarioReyes(world)
  yield
  const vista=(key,description,access,face,pitch,hour)=>vistaBarrio(city,'Centro',{
    key,description,access,face,pitch,hour,
    carAccess:real?[121.18,240.1]:[131.02,258.31]
  })
  vista('ReyesCatolicos','Calle Reyes Católicos',real?[144.71,153.63]:[129.17,178.32],
    real?[140.22,114.69]:[128.24,150.67],-.146,13.52)
  if(real)vista('MendezNunez','Reyes Católicos con Méndez Núñez',[147.825,152.221],[138.417,147.037],-.255,11.31)
}
