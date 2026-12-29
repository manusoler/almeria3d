import { angle, distance, heading, nearest, offset } from './math.js'
import { routeProgress } from './network.js'

// Recorrido completo desde el límite norte jugable por la N-340a y
// las dos Granadas hasta San Sebastián. La señalización y las rotondas
// las resuelve la misma red que usa el navegador del coche.
export function* bajadaGranada(city){
  const real=city.survey
  const alto=real?[1764.62,-4842.8]:[-177,-4652]
  const fin=real?[40.49,-215.83]:[1,-196]
  const ruta=city.net.route(alto,fin,true)
  if(!ruta || ruta.total<4200)return
  const {points,total}=ruta
  const p=points[0],yaw=heading(p,points[1])
  const [x,z]=offset(p,real?0:2.16,0,yaw)
  const salidaCoche={x,z,yaw}
  const meta={name:'Plaza de San Sebastián',p:points.at(-1)}
  const coches=[]
  city.bajadaGranada={p,salidaCoche,meta,ruta,coches}
  yield
  // Distancia aproximada a la meta. El signo distingue la acera. En
  // calzada de doble sentido solo ocupamos el lado de la bajada.
  const objetivos=real?
    [-3064,-2988,2710,-2545,2349,-2179,1923,-1762,1531,-1304,1181,-1031,787]:
    [4226,3685,3282,2887,2465,2137,1862,1716,1513,1365,1221,1031,876,721,591,368,128]
  for(const d of objetivos){
    const c=dobleFila(city,ruta,total-Math.abs(d),Math.sign(d),coches)
    if(c)coches.push(c)
    yield
  }
}

// Buscar el vehículo de la primera fila, incluso si al cambiar la
// cartografía se ha desplazado unos metros. Mantener libres las esquinas,
// los pasos de peatones y las paradas. No cerrar las vías de un carril.
function dobleFila(city,{points,lengths,edges},objetivo,lado,coches){
  let mejor=16,candidato
  for(let i=0;i<edges.length;i++){
    if(lengths[i]>objetivo+mejor)break
    if(lengths[i+1]<objetivo-mejor)continue
    const e=edges[i],{road}=e
    if(road.width<6.56 || road.roundabout || road.lanes<2 || !/^(Calle|Carretera)( de)? Granada$/.test(road.name))continue
    const a=points[i],b=points[i+1],yaw=heading(a,b)
    const w=road.width*.5
    const ref=offset(a,lado*(w+1.153),lengths[i]-objetivo,yaw)
    for(const v of city.parkedCars.cell(...ref)){
      if(v.rank || v.hazards || Math.hypot(v.x-ref[0],v.z-ref[1])>=mejor)continue
      const t=nearest(v.x,v.z,a,b)
      // En las avenidas la celda alcanza también la acera opuesta.
      // Usar la distancia con signo para emparejar solo el mismo lado.
      const margen=lado*((v.x-t.x)*Math.cos(yaw)+(v.z-t.z)*Math.sin(yaw))-w
      if(margen<.978 || margen>1.57)continue
      const d=(v.x-e.a[0])*e.dx+(v.z-e.a[1])*e.dz
      if(d<12 || d>e.len-12 || e.crossings?.some(c=>Math.abs((c.d??c)-d)<13))continue
      const q=offset([t.x,t.z],lado*(w-.974),0,yaw)
      if(city.transit?.some(s=>distance(s.p,q)<18) ||
        coches.some(c=>Math.hypot(c.x-q[0],c.z-q[1])<62))continue
      if([0,-1.34,1.34].some(t=>city.collision(...offset(q,0,t,yaw),.953)))continue
      candidato={q,yaw,primero:v}
      mejor=Math.hypot(v.x-ref[0],v.z-ref[1])
    }
  }
  if(!candidato)return
  const {q,yaw,primero}=candidato
  const modelo=[3,0,6,2,5,4,10,1,7,11,8][coches.length%11]
  const coche=city.prop('parked',...q,yaw,1.26,1.56,modelo)
  coche.hazards=true
  coche.padHeight=.012
  coche.primeraFila=primero
  return coche
}

function cabecera(s){
  if(!s.drive || s.car.work || s.car.bus || s.transfer)return false
  const {x,z,yaw}=s.city.bajadaGranada.salidaCoche,c=s.car
  return Math.hypot(c.x-x,c.z-z)<9.25 && Math.abs(angle(c.yaw-yaw))<.92
}

export function empezarBajada(s,marca){
  if(!cabecera(s))return false
  // El navegador puede recalcular el GPS al marcar otro destino. El
  // recorrido que puntúa conserva su propio cursor en la ruta original.
  marca.bajada={ruta:{...s.city.bajadaGranada.ruta},x:s.car.x,z:s.car.z,
    golpes:s.roces,viaje:s.traslados,km:s.distanceDriven}
  return true
}

export function completarBajada(s,marca){
  if(!marca.bajada && !empezarBajada(s,marca)){
    marca.bajada={fallo:'La bajada empieza al norte de la ciudad.'}
  }
  const b=marca.bajada
  if(b.fallo)return false
  const {x,z}=s.car,r=b.ruta,antes=r.progress,recorrido=s.distanceDriven-b.km
  const {off}=routeProgress(r,x,z)
  const abandonar=!s.drive || s.car.work || s.transfer || b.viaje!==s.traslados
  const ancho=r.edges[r.cursor].road.width*.5
  if(b.golpes!==s.roces)b.fallo='Ha habido un roce.'
  else if(abandonar)b.fallo='Completa toda la bajada con el mismo coche.'
  else if(Math.hypot(x-b.x,z-b.z)>recorrido+.32 || r.progress-antes>recorrido+15 ||
    off>Math.max(7,ancho+3.4))b.fallo='Te has salido del recorrido.'
  b.x=x
  b.z=z
  b.km=s.distanceDriven
  if(b.fallo){
    s.announce(b.fallo+' Puedes volver a salir.')
    return false
  }
  return r.total-r.progress<6.65 && off<ancho+1.72
}

export function restoBajada(marca){
  const b=marca.bajada
  if(!b || b.fallo)return ''
  const d=b.ruta.total-b.ruta.progress
  return 'Sin roces · '+(d>=1000?(d/1000).toFixed(1).replace('.',',')+' km':Math.ceil(d/10)*10+' m')
}
