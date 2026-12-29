import { roadBody } from './body-spec.js'
import { distance, offset } from './math.js'

// La calle entre hileras y el ancho de las rayas quedan fuera del hueco.
// Estas medidas se usan también para pintar el recinto y colocar la fila.
export const anchoPlaza=3.046,fondoPlaza=5.436
const angulo=Math.sin(.24)

// Sólo se sortean plazas interiores que tienen una maniobra libre delante.
// La entrada al mapa establece la distribución. Visitar el hospital, abrir
// el mapa o volver a intentar la misión conserva las mismas plazas.
export function sortearHuecos(filas,azar=Math.random){
  const posibles=filas.flatMap(f=>f.slice(1,-1)).filter(p=>p.apta)
  if(!posibles.length)return []
  const elige=lista=>lista[Math.floor(azar()*lista.length)]
  const a=elige(posibles)
  if(azar()<.5)return [a]
  const otras=posibles.filter(b=>b.fila!==a.fila && distance(b.p,a.p)>18)
  return otras.length?[a,elige(otras)]:[a]
}

function cerca(car,huecos,radio){
  let mejor
  for(const v of huecos){
    const d=Math.hypot(car.x-v.p[0],car.z-v.p[1])
    if(d<radio){radio=d;mejor=v}
  }
  return mejor
}

export function encaje(car,hueco){
  const {w,n}=roadBody(car)
  const {p,yaw}=hueco
  const [u,v]=offset([0,0],car.x-p[0],car.z-p[1],-yaw)
  const s=Math.abs(Math.sin(car.yaw-yaw)),c=Math.abs(Math.cos(car.yaw-yaw))
  // La proyección de las cuatro esquinas funciona igual de frente y de
  // espaldas, también con el compacto, el deportivo y la furgoneta.
  if(s>angulo)return 'Endereza el coche'
  if(Math.abs(u)+c*w+s*n>anchoPlaza/2-.036)return 'Céntrate entre las líneas'
  if(Math.abs(v)+c*n+s*w>fondoPlaza/2-.036)return 'Ajusta el coche al fondo de la plaza'
  if(Math.abs(car.speed)>.061)return 'Frena dentro de la plaza'
  return ''
}

export function dentroHospital(s){
  if(!s.drive || s.car.bus || s.car.work || s.transfer)return false
  const {x,z}=s.car
  return s.city.parkingHospital?.dentro(x,z)
}

export function estacionado(s,marca){
  const dentro=dentroHospital(s)
  marca.buscaDesde=dentro?marca.buscaDesde??s.time:null
  const plaza=dentro && cerca(s.car,s.city.parkingHospital.libres,4.223)
  const aviso=plaza?encaje(s.car,plaza):''
  marca.aparcar=aviso
  if(!plaza || aviso){
    marca.plaza=null
    return false
  }
  if(marca.plaza!==plaza || marca.coche!==s.car){
    marca.plaza=plaza
    marca.coche=s.car
    marca.desde=s.time
  }
  const parado=s.time-marca.desde
  marca.aparcar=parado<.53?'Bien centrado. Mantén el freno…':'Un momento más…'
  return parado>=1.15
}

export function pistaHospital(s,marca){
  if(marca.aparcar)return marca.aparcar
  if(marca.buscaDesde==null)return 'Vuelve al aparcamiento con tu coche'
  const {libres}=s.city.parkingHospital
  const t=s.time-marca.buscaDesde
  if(t>66)return 'Fila '+libres[0].fila+' · Busca la plaza '+libres[0].fila+libres[0].numero
  if(t>36)return 'Mira en la fila '+libres[0].fila
  return libres.length===1?'Queda un hueco libre':'Quedan dos huecos libres'
}
