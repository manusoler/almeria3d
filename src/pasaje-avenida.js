import { linkFootpaths } from './enlaces-pie.js'
import { portadaGalerias } from './gran-avenida.js'
import { interiorAvenida } from './interior-avenida.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { along, clamp, distance, mix, offset } from './math.js'
import { tramosCerrados } from './pasajes.js'
import { walkingPath } from './paseos.js'
import { rotuloPasaje, vistaBarrio } from './vistas-barrio.js'

const nombre='Galerías Gran Avenida',radio=1.458,alto=2.738

function portada(city,t,intervalo,techo){
  const [[,l],[r]]=intervalo
  t.huecoGaleria={l,r,techo,alto:techo-city.land.base(...t.wall)}
  // La consulta del número debe dejar al peatón fuera de la galería.
  t.arrival={access:offset(t.wall,0,3.456,Math.atan2(t.dz,t.dx)),face:t.face,carAccess:t.carAccess,pitch:-.144}
}

function boca(city,punto,umbral,centro){
  const cruce=city.net.nearest(...punto,{walk:true,radius:16})
  if(!cruce)return
  const ruta=walkingPath([cruce.x,cruce.z])
  ruta.leg(cruce.e.road.name,punto,umbral)
  ruta.leg(nombre,centro)
  return ruta
}

export function* pasajeAvenida(city,b){
  const paseo=b?.facades?.get(0)?.find(t=>t.title===nombre)
  if(!paseo || b.passages || !b.frentesCentro?.[4])return
  const puntos=contorno(b),f=frente(puntos,4)
  const a=paseo.wall,c=offset([f.x,f.z],43.71-f.w/2,0,f.yaw)
  const d=distance(a,c),giro=Math.atan2(c[1]-a[1],c[0]-a[0])
  const p=(u,v=0)=>offset(a,u,v,giro)
  const pasos=[{a:p(-1.06),b:p(d+1.06),width:radio}]
  const tramos=i=>tramosCerrados({passages:pasos},puntos[i],puntos[i+1])
  const oeste=tramos(0),este=tramos(4)
  if(oeste.length!==2 || este.length!==2)return
  const reyes=alta(city,b,4,41.658,45.762,'door','','26',portadaGalerias)
  if(!reyes)return
  reyes.aliases='Salida Gran Avenida'
  reyes.carAccess=[121.18,240.1]
  paseo.aliases='Galerías Comerciales Gran Avenida'
  const ya=city.land.base(...a)+.093,yb=city.land.base(...c)+.093
  portada(city,paseo,oeste,ya+alto)
  portada(city,reyes,este,yb+alto)
  // Los bordes de la solería y las mamparas se cortan en la recta
  // de cada fachada. Los primeros y últimos metros están a nivel.
  const recorte=g=>Math.cos(g-giro)/Math.sin(g-giro)
  const inicio=recorte(frente(puntos,0).yaw),fin=recorte(f.yaw)
  const pie=u=>mix(ya,yb,clamp((u-22)/(d-30),0,1))+.084*clamp(1-Math.abs(u-56.5)/6,0,1)
  const centro=along(a,c,.5)
  b.passages=pasos
  b.clearance=alto
  b.interiorPasaje=(m,detalle)=>interiorAvenida(m,{a,d,giro,radio,pie,alto,inicio,fin},detalle)
  city.addStep(...centro,d+1.7,radio*2,giro,ya,(x,z)=>{
    const u=x+d/2
    if(u>=inicio*z-.064 && u<=d+fin*z+.064)return pie(u)-ya
  })
  const n=18
  for(let i=0;i<n;i++){
    const u=(i+.5)*d/n
    city.addCeiling(...p(u),d/n+.073,radio*2,giro,pie(u)+alto)
    if(i%2===0)city.fixture(p(u),pie(u)+alto-.099,.231)
  }
  rotuloPasaje(city,'Centro',nombre,a,c,radio)
  vistaBarrio(city,'Centro',{key:'GranAvenida',description:'Entrepitas',aliases:['Pasaje Gran Avenida','Interior de Gran Avenida'],
    access:p(d/2-1.11),face:p(d/2+1.414,.43),pitch:-.068,hour:12.44,carAccess:paseo.carAccess})
  yield
  // Ambas bocas enlazan con la red peatonal, también tras recuperar
  // una partida en mitad del corredor. No se crea una calle de tráfico.
  const calles=[boca(city,p(-1.921),a,centro),boca(city,p(d+1.327),c,centro)]
  if(calles.every(Boolean))yield* linkFootpaths(city,[],[],calles,()=>false)
}
