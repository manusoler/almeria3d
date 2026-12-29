import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { distance, offset } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { facadeOutline } from './portales.js'
import { vistaBarrio } from './vistas-barrio.js'
import { altosEncuentro, bajoEncuentro, casaEncuentro, fincaQuince, puertaReja } from './casa-encuentro.js'
import { bloqueFerrocarril, goloso, marChica, portal65, travesuras } from './travesuras.js'

const calle='Calle Ferrocarril'

// Los vuelos que delimitan el bloque en el plano llegaban a invadir
// el carril. Ajustar los bajos después de repartir las fichas conserva
// el orden del directorio. La referencia de cada parcela y sus altos
// no se mueven. Los dos locales de las esquinas acaban en el nuevo borde.
function acerasFerrocarril(finca){
  const esquinas=[
    [987.83,599.31,[987.47,600.81]],[1004.52,603.3,[1004.11,605.06]],
    [1021.22,607.3,[1020.79,609.35]],[1042.77,613.32,[1042.2,615.11]],
    [1005.36,597.96,[1005.61,597]],[1014.13,600.18,[1014.38,599.2]],
    [1024.84,602.6,[1025.02,601.87]],[1136.75,630.09,[1136.64,628.49]]
  ]
  for(const [x,z] of [[995.29,604.97],[1010.85,614.17],[1030.12,618.97],
    [1011.96,590.4],[1023.16,586.33],[1038.42,592.61],[1185.48,612.42]]){
    const b=finca(x,z)
    if(!b)continue
    const ajustar=p=>esquinas.find(a=>distance(p,a)<.035)?.[2]||p
    b.points=b.points.map(ajustar)
    if(b.outer)b.outer=b.outer.map(ajustar)
    for(const [i,fila] of b.facades||[]){
      const {w}=frente(contorno(b),i)
      for(const t of fila)colocar(t,b,i,t.l,Math.min(w-.053,t.r))
    }
  }
}

function luz(city,t,u,v,h){
  const p=offset(t.wall,u,v,Math.atan2(t.dz,t.dx))
  city.fixture(p,city.land.base(...p)+h,.39)
}

// Sacar la ficha del frente antiguo sin borrar su entrada del mapa.
function retirar(b,i,t){
  const resto=b.facades.get(i).filter(q=>q!==t)
  if(resto.length)b.facades.set(i,resto)
  else b.facades.delete(i)
}

function encuentro(city,finca){
  const bajo=finca(1011.96,590.4),alto=finca(1010.83,594.73),vecino=finca(1023.16,586.33)
  const esquina=finca(999.975,590.365)
  const trece=esquina?.facades?.get(1)?.find(t=>t.number==='13' && t.street===calle)
  const quince=vecino?.facades?.get(3)?.find(t=>t.number==='15' && t.street===calle)
  const casa=vecino?.facades?.get(3)?.find(t=>t.title==='Baterías Cazorla')
  if(!trece || !quince || !casa || !bajo || bajo.facades?.has(2) || !alto?.minHeight)return
  // El bajo no tenía fichas. Unir las tres aristas de la medianera
  // igual que al proyectar una puerta procedente de la cartografía.
  bajo.outer=facadeOutline(bajo)
  if(bajo.outer.length!==4)return
  // El 13 se proyectaba sobre la medianera de Amanecer. En el 15
  // permanece la puerta de vecinos, pero el taller ha cerrado.
  retirar(esquina,1,trece)
  retirar(vecino,3,casa)
  colocar(trece,bajo,2,7.143,8.94).modelo=puertaReja
  colocar(quince,vecino,3,4.647,6.994).modelo=puertaReja
  Object.assign(colocar(casa,bajo,2,2.788,6.569),{kind:'office',title:'Casa Hermandad del Encuentro',
    street:calle,number:'13',modelo:casaEncuentro})
  ;(bajo.facades??=new Map()).set(2,[casa,trece])
  trece.anterior={nombre:calle+', 13',p:[1004.8,595.46]}
  quince.anterior={nombre:'Baterías Cazorla',p:[1015.87,600.57]}
  casa.nombres=['Casa de Hermandad del Encuentro','Hermandad del Encuentro']
  casa.aliases='cofradía Semana Santa'
  ;(bajo.frentesCentro??=[])[2]=bajoEncuentro
  ;(alto.frentesCentro??=[])[2]=altosEncuentro
  ;(vecino.frentesCentro??=[])[3]=fincaQuince
  for(const s of [-1,1])luz(city,casa,s*1.637,.391,2.363)
  return {casa,trece,quince}
}

function locales(city,finca){
  const b=finca(1185.48,612.42),antes=finca(1114.8,643.4)
  const fila=b?.facades?.get(0)
  const dulce=fila?.find(t=>t.title==='Dulce Mar' || t.title==='Dulces Travesuras')
  const rincon=antes?.facades?.get(3)?.find(t=>t.title==='El Rincón Goloso')
  if(!dulce || !rincon)return
  retirar(antes,3,rincon)
  Object.assign(colocar(dulce,b,0,7.26,15.67),{title:'Dulces Travesuras',modelo:travesuras,number:'65',
    aliases:'Dulce Mar pastelería cafetería tapas copas',nombres:['Travesuras','Dulce Mar']})
  Object.assign(colocar(rincon,b,0,22.11,26.73),{modelo:goloso,street:calle,number:'65',aliases:'golosinas chuches'})
  fila.push(rincon)
  const portal=alta(city,b,0,15.67,18.72,'door','','65',portal65,calle)
  const pescado=alta(city,b,0,18.72,22.11,'fresh','Pescadería La Mar Chica','65',marChica,calle)
  if(!portal || !pescado)return
  dulce.anterior={nombre:'Dulce Mar',p:[1148.49,628.99]}
  rincon.anterior={nombre:rincon.title,p:[1114.62,634.46]}
  pescado.nombres=['La Mar Chica']
  ;(b.frentesCentro??=[])[0]=bloqueFerrocarril
  for(const s of [-1,1])luz(city,dulce,s*3.247,.725,3.54)
  luz(city,portal,0,.382,2.648)
  luz(city,pescado,0,.516,2.581)
  luz(city,rincon,0,.736,2.636)
  return {dulce,portal,pescado,rincon}
}

export function* calleFerrocarril(city){
  const finca=fincasCentro(city)
  acerasFerrocarril(finca)
  const inicio=encuentro(city,finca)
  yield
  const fin=locales(city,finca)
  yield
  if(inicio && fin)return paseo(city,inicio,fin)
}

function llegada(city,t,u,v,inicio,pie){
  const access=offset(t.wall,u,v,Math.atan2(t.dz,t.dx))
  if(t.kind==='door')t.nombres=[calle+' '+t.number,'Ferrocarril '+t.number]
  const tramo={access,description:t.title||calle+', '+t.number}
  connectStreet(city,tramo,inicio,pie)
  t.arrival={access,face:t.face,pitch:t.kind==='door'?-.083:-.178,streetWalk:tramo.streetWalk,
    carAccess:inicio,continueOnFoot:true}
  return access
}

// Los dos tramos de los impares cambian de dirección en Jaén.
// Las visitas al mismo portal comparten el camino desde el coche.
function paseo(city,{casa,trece,quince},{dulce,portal,pescado,rincon}){
  const barrio='Ciudad Jardín'
  const primero=[1003.924,598.831],ultimo=[1140.963,629.594]
  const eje=p=>{
    const {x,z}=city.net.nearest(...p,{drive:true,filter:e=>e.road.name===calle})
    return [x,z]
  }
  const oeste=eje(primero),este=eje(ultimo)
  const desde=(t,u,v)=>llegada(city,t,u,v,oeste,primero)
  const hasta=(t,u,v)=>llegada(city,t,u,v,este,ultimo)
  const inicio=desde(casa,-1.882,1.839)
  const n13=desde(trece,-1.061,1.748)
  const n15=desde(quince,-1.152,1.776)
  const pasteleria=hasta(dulce,-1.997,1.951)
  const n65=hasta(portal,-1.041,1.884)
  const pesca=hasta(pescado,-1.694,1.927)
  const fin=hasta(rincon,1.156,1.879)
  const vista=(t,key,hour)=>{
    const sitio='Ferrocarril, '+t.number
    const description=t.title?t.title+' · '+sitio:sitio+' · Portal'
    if(vistaBarrio(city,barrio,{...t.arrival,key,description,hour}))
      return city.vistasBarrio.get(barrio).get(key)
  }
  const a=vista(casa,'CasaEncuentro',14.673)
  vista(dulce,'DulcesTravesuras',14.46)
  vista(portal,'PortalFerrocarril',14.46)
  vista(pescado,'MarChica',14.46)
  const b=vista(rincon,'RinconGoloso',16.382)
  if(!a || !b)return
  const andalucia=[[1044.76,608.193],[1052.754,610.298]]
  const jaen=[[1127.274,629.962],[1135.41,628.901]]
  city.net.assignCrossings([[1048.81,608.275],[1131.36,629.403]])
  const ruta=walkingPath(inicio)
  ruta.leg(calle,n13,n15,[1025.073,603.235],andalucia[0])
  ruta.leg('Paso de peatones de Andalucía',andalucia[1])
  ruta.leg(calle,[1055.176,610.622],[1093.108,621.034],[1124.49,628.754],jaen[0])
  ruta.leg('Paso de peatones de Jaén',jaen[1])
  ruta.leg(calle,ultimo,pasteleria,n65,pesca,fin)
  const camino=a.parkWalk=b.parkWalk={points:ruta.points,edges:ruta.edges,hour:a.hour,
    activity:'PaseoFerrocarril',from:casa.title,to:rincon.title,
    aliases:'Calle Ferrocarril Dulces Travesuras Pescadería La Mar Chica',
    hint:'Sigue por la acera de los impares. Tras cruzar Andalucía y Jaén verás Travesuras y el toldo de La Mar Chica'}
  const pasos=[andalucia,jaen,[oeste,primero],[este,ultimo]]
  const accesos=[casa,trece,quince,dulce,portal,pescado,rincon].map(t=>t.arrival.streetWalk)
  return {camino,pasos,accesos,esquina:jaen[1],este,ultimo}
}
