import { replantear } from './fincas.js'
import { forecourt } from './forecourt.js'
import { esquinaPizza, frenteCanada, pisosPizza, pizzeria } from './indalpizza.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { portalPicos } from './locales-picos.js'
import { bounds, offset } from './math.js'
import { M } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { solado } from './plazas.js'
import { walkingPath } from './paseos.js'

const carretera='Carretera de Níjar',molinos='Los Molinos',canada='La Cañada'

function llegada(t,v){
  if(!v || !t)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

function ficha(t,barrio,n,otros=[]){
  if(!t.street?.includes(barrio))t.detalleDireccion=barrio
  Object.assign(t,{number:n,modelo:pizzeria,
    nombres:['Indalpizza '+barrio,'Indal Pizza '+barrio,'Pizzería Indalpizza '+barrio,carretera+' '+n,...otros]})
}

function* aceraMolinos(city,finca){
  const real=city.survey
  const b=real?finca(1926.235,-647.93):finca(1958.26,-625.768)
  const i=real?13:3,k=real?14:0
  if(!b || contorno(b).length!==(real?15:4))return
  const calle=real?carretera+' - Los Molinos':carretera
  let t
  if(real){
    const fila=b.facades?.get(i)
    if(fila?.length!==1 || fila[0].title!=='Indalpizza')return
    t=fila[0]
    t.anterior={nombre:t.title,p:t.wall}
    // La esquina del piso vuela sobre la acera de Olivo. Dejar paso
    // entre el cierre y el carril sin mover el eje de la carretera.
    const c=contorno(b).slice(),g=frente(c,k)
    for(const j of [k,0])c[j]=offset(c[j],0,-.856,g.yaw)
    replantear(city,b,c)
    colocar(t,b,i,.21,frente(c,i).w-.124)
    const alto=finca(1926.02,-648.44)
    if(alto?.minHeight && contorno(alto).length===16){
      for(const j of [0,1,3,14])(alto.frentesCentro??=[])[j]=pisosPizza
    }
  }else t=alta(city,b,i,12.224,19.81,'food','Indalpizza','278',pizzeria,calle)
  if(!t)return
  ficha(t,molinos,'278',['Indalpizza Almería','Indalpizza Olivo'])
  const portal=alta(city,b,k,6.972,9.329,'door','','278',portalPicos,calle)
  ;(b.frentesCentro??=[])[i]=pisosPizza
  b.frentesCentro[k]=esquinaPizza
  yield

  const zona=paseoBarrio(city,molinos,16.76)
  const acera=real?[
    [1976.26,-669.963],[1972.75,-669.426],[1963.06,-671.61],[1958.64,-672.061],[1954.305,-671.096],
    [1950.237,-670.995],[1948.031,-670.018],[1946.472,-669.769],[1943.1,-669.035],[1939.856,-668.381],
    [1935.101,-667.486],[1932.24,-666.359],[1926.84,-662.935],[1922.001,-659.881],[1918.211,-657.606],
    [1917.621,-657.182],[1917.034,-657.013],[1916.524,-656.725],[1916.033,-656.254],[1915.737,-655.632],
    [1913.361,-654.211]
  ]:[
    [1985,-637.482],[1978.28,-637.371],[1972.104,-637.161],[1966.022,-636.388],
    [1956.368,-637.562],[1952.699,-636.865]
  ]
  const lateral=real?[
    [1910.914,-652.269],[1911.037,-651.513],[1911.996,-650.185],[1912.74,-648.878],
    [1912.751,-647.998],[1912.807,-646.389],[1914.081,-643.401]
  ]:[
    [1948.826,-636.823],[1947.726,-636.58],[1947.538,-632.807],[1947.427,-630.437],[1946.265,-626.584]
  ]
  const origen=real?'Los Díaz':'La rotonda de Instinción'
  const inicio=zona.vista('NijarMolinos',origen+' · Carretera de Níjar',acera[0],acera[2],-.119,
    real?[[1976.983,-674.786]]:[[1984,-644.28]])
  const salida=real?[1910.751,-657.606]:[1953.154,-645.797]
  const pizza=zona.vista('Indalpizza','Indalpizza en Los Molinos · Carretera de Níjar, 278',acera.at(-1),
    real?[1914.712,-653.241]:t.face,real?-.186:-.222,[salida],{aliases:t.nombres})
  llegada(t,pizza)
  zona.vista('EsquinaIndal','El letrero que dobla la esquina del 278',lateral.at(-2),
    real?[1913.797,-649.269]:[1948.568,-632.517],-.204,[salida,acera.at(-1),...lateral.slice(0,-2)])
  const fin=zona.vista('PortalNijar','Las terrazas sobre Indalpizza',lateral.at(-1),portal?.face||t.face,-.27,
    [salida,acera.at(-1),...lateral.slice(0,-1)])
  llegada(portal,fin)
  if(!inicio || !fin || !pizza)return
  const r=walkingPath(inicio.access)
  r.leg(calle,...acera.slice(1))
  r.leg(real?'Calle Olivo':calle,...lateral)
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoIndalpizza',hour:inicio.hour,
    from:origen,to:'Indalpizza de Los Molinos',
    hint:'Sigue la acera hasta el 278. Dobla la esquina de la pizzería y busca el portal bajo las terrazas.',
    aliases:'Indalpizza Almería Carretera de Níjar 278 Los Molinos Olivo'}
  // En el plano local el coche llega por la calzada del norte.
  // Marcar los pasos frente a la rotonda y a la tienda.
  const cruces=real?[]:[
    [[1984.42,-652.16],inicio.carAccess,[1983.64,-637.34]],
    [[1953.53,-653.712],salida,[1952.76,-637.568]]
  ]
  yield* zona.enlazar(ruta,cruces)
}

// El extracto conserva las casas de detrás pero no la franja de
// locales que da a la carretera, entre el restaurante y Miramar.
function localesCanada(city){
  const p=(u,v)=>offset([4423.059,-53.977],u,v,-.351)
  const points=[p(0,0),p(28.074,0),p(28.074,-2.947),p(0,-2.947)]
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    for(let k=0;k<36;k++)if(city.collision(a[0]+(b[0]-a[0])*k/36,a[1]+(b[1]-a[1])*k/36,.267))return
  }
  city.addBuilding({points,type:'retail',height:4.058,levels:1},bounds(points))
  return city.buildings.at(-1)
}

function* aceraCanada(world,finca){
  const {city}=world,real=city.survey
  const b=real?localesCanada(city):finca(4587.622,-69.715)
  if(!b || contorno(b).length!==4)return
  const i=real?0:3
  const t=alta(city,b,i,.148,7.731,'food','Indalpizza','13',pizzeria,carretera)
  if(!t)return
  ficha(t,canada,'13',[carretera+' 17','Indalpizza Cañada','Indalpizza La Cañada 17'])
  ;(b.frentesCentro??=[])[i]=frenteCanada
  if(!real){
    // La vía del plano local continúa más de 600 m sin otro cruce.
    // Pavimentar solo el retranqueo de esta manzana.
    const {x,z,w,yaw}=frente(contorno(b),i),a=w/2
    forecourt(world,[x,z,yaw],site=>{
      solado(site,[[-a,-.06],[a,-.06],[a,2.033],[-a,2.033]],0xd7bda0,M.paving,.067,3.717)
    },a+3,175)
  }
  yield

  const zona=paseoBarrio(city,canada,12.513)
  const camino=real?[[4398.191,-39.836],[4403.01,-41.895],[4420.007,-48.108],[4428.811,-51.378]]:
    [[4593.777,-57.944],[4589.266,-58.428],[4582.671,-58.775]]
  const origen=real?'El Heraldo':'Carretera de la Cañada'
  const inicio=zona.vista('NijarCanada',origen+' · Camino a Indalpizza',camino[0],camino[2],-.137,
    real?[[4399.21,-33.53]]:[[4593.66,-48.802]])
  const fin=zona.vista('IndalpizzaCanada','Indalpizza de La Cañada · Carretera de Níjar',camino.at(-1),t.face,-.184,
    real?[[4431.482,-44.724],[4429.817,-48.298]]:[[4582.63,-49.881]],{aliases:t.nombres})
  llegada(t,fin)
  if(!inicio || !fin)return
  const r=walkingPath(inicio.access)
  r.leg(real?carretera:'Carretera de la Cañada',...camino.slice(1))
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoIndalpizzaCanada',
    hour:inicio.hour,from:origen,to:'Indalpizza de La Cañada',hint:'Sigue la acera hasta la puerta del comedor.',
    aliases:'Indalpizza La Cañada carretera de Níjar 13 17'}
  yield* zona.enlazar(ruta)
}

export function* paseoIndalpizza(world){
  const {city}=world,finca=fincasCentro(city)
  yield* aceraMolinos(city,finca)
  yield
  yield* aceraCanada(world,finca)
}
