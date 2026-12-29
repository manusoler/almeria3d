import { accesosEstadio, puertaEstadio } from './accesos-estadio.js'
import { along, offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { previaEstadio } from './previa-estadio.js'
import { paseoGoleta } from './paseo-goleta.js'

const hora=17.374,barrio='La Goleta'
const paso=(a,b)=>[a,along(a,b,.5),b]

// En el mapa incluido se llega desde la marquesina de la AL-12. En
// el local la misma parada está en el vial del aparcamiento.
function enlaceNorte(real){
  const entrada=real?[2719.53,-126.451]:[2715.941,-134.121]
  const cruce=real?paso([2688.22,-127.35],[2681.271,-126.437]):
    paso([2664.24,-122.23],[2653.56,-121])
  const este=real?[[2713,-125.26],[2693.45,-126.66]]:[[2707,-134],[2669.42,-125.231]]
  const oeste=real?[[2664,-124],[2639.48,-123.056]]:[[2623.16,-119.738]]
  return {entrada,cruce,via:[...este,...cruce,...oeste],
    desde:[cruce[1],cruce[0],...este.slice().reverse()],hacia:[...cruce.slice(1),...oeste]}
}

function acceso(zona,city,i,nombre,key,camino,distancia=10.156){
  const centro=puertaEstadio(city,i),p=offset(centro,0,distancia,centro[2])
  return zona.vista(key,nombre,p,centro.slice(0,2),-.344,camino)
}

export function* paseoEstadio(world){
  const {city}=world,real=!!city.survey
  if(!real && city.map.source!=='local')return
  const parada=city.transit.find(s=>s.ref===385)
  if(!parada)return
  const {entrada,cruce,via,desde,hacia}=enlaceNorte(real)
  const {p,seat}=yield* previaEstadio(world)
  yield
  yield* accesosEstadio(world,entrada,via,cruce)
  const zona=paseoBarrio(city,barrio,hora)
  const inicio=zona.vista('BusEstadio','Parada 385 · Estadio Mediterráneo',entrada,p(11,2),-.086,
    desde,{aliases:[parada.name,'Surbus','Autobús al estadio','Llegar al campo']})
  const entradaNorte=zona.vista('ArcoNorte','Las banderas de Fondo Norte',p(31.52,1.396),
    p(9.33,.921),-.068,hacia)
  if(!entradaNorte)return
  const arco=[entradaNorte.access,p(27,.067),p(22.017,.09),p(19.177,-1.153)]
  const mesa=zona.vista('ZumoNorte','Terraza de Fondo Norte',seat.cafe.stand,p(.546,-4.331),-.054,
    [...hacia,...arco,p(3.113,-1.189)],{seat,
      activityInfo:{group:'cafe',icon:'cafe',title:'Tomar un zumo en Fondo Norte',
        venue:'Estadio de los Juegos Mediterráneos',
        aliases:'previa aficionados Almería fan zone puestos de comida terraza zumos',
        hint:'Entra bajo las banderas de Fondo Norte. Busca la mesa libre delante del puesto naranja.'}})
  if(!inicio || !mesa)return
  // Desde el coche se puede ir directo a la puerta por fuera del
  // arco. En el plano local el portón queda más cerca de las mesas.
  const borde=[...hacia,entradaNorte.access,p(24.216,5.547),p(20.013,5.779)]
  const cinco=acceso(zona,city,40,'Puerta 5 · Fondo Norte','PuertaCinco',borde,real?10.156:7.616)
  const lateral=real?[[2695.277,-10.396],[2691.14,-10.13],[2683.544,-4.389],[2664.93,-1.272]]:
    [[2670.605,-7.85],[2666.41,-7.43],[2659.46,-4.15]]
  const eje=real?[2644.165,.212]:[2641.21,-4.03]
  const central=[...lateral,eje]
  const norte=real?[2641.563,-23]:[2641.15,-29.146]
  const sur=real?[2635.313,37.64]:[2636.346,34.87]
  const siete=acceso(zona,city,31,'Puerta 7 · Preferencia','PuertaSiete',[...central,norte])
  const ocho=acceso(zona,city,16,'Puerta 8 · Preferencia','PuertaOcho',[...central,sur])
  const boca=real?[2634.821,.907]:[2634.682,-4]
  const tunel=zona.vista('BocaPreferencia','El túnel de Preferencia',real?[2609.26,-.46]:[2609.26,-4],
    [2545,-4],-.011,[...central,boca])
  if(!cinco || !siete || !ocho || !tunel)return
  const curva=real?[2614.553,94.719]:[2613.727,97.628]
  const salida=real?[[2578.581,126.275],[2563.589,129.16]]:[[2561.548,128.019]]
  const seis=acceso(zona,city,7,'Puerta 6 · Fondo Sur','PuertaSeis',[...central,sur,ocho.access,curva])
  if(!seis)return
  const fin=zona.vista('FondoGoleta','Fondo Sur desde La Goleta',real?[2540.344,132.235]:[2545.3,133.042],
    [2545,-4],-.247,[...central,sur,ocho.access,curva,seis.access,...salida])
  if(!fin)return
  yield
  const r=walkingPath(entrada)
  r.leg('Parada del estadio',...via,...arco)
  r.leg('La previa de Fondo Norte',p(3.113,-1.189),mesa.access,p(3.113,3.368),real?p(8,3.664):p(9.843,2.977),cinco.access)
  const esquina=real?[[2613.883,-107.584],[2630.13,-86.951]]:[[2606.581,-113.389],[2625.697,-91.959]]
  r.leg('Preferencia',...esquina,siete.access,norte,eje,sur,ocho.access)
  r.leg('Fondo Sur',curva,seis.access,...salida,fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoEstadio',hour:hora,
    from:'Parada del Estadio Mediterráneo',to:'Fondo Sur',aliases:'Surbus 385 La Goleta Preferencia fan zone',
    hint:'Pasa bajo las banderas de Fondo Norte y rodea el estadio por Preferencia. Entre las puertas 7 y 8 se ve el césped.'}
  const aparcamiento=[along(lateral[0],lateral[1],-1),...lateral.slice(0,2)]
  const surGoleta=yield* paseoGoleta(world,zona,fin)
  const cruces=[cruce,aparcamiento]
  if(surGoleta){
    const {ruta,cruces:pasos,enlaces}=surGoleta
    yield* zona.enlazar([paseo,ruta],[...cruces,...pasos],enlaces)
  }else yield* zona.enlazar(paseo,cruces)
}
