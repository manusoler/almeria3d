import { casasCruz } from './granada-cruz.js'
import { laCupula } from './la-cupula.js'
import { offset } from './math.js'
import { walkingPath } from './paseos.js'

function aceras(real){
  if(!real){
    const paso=[[92.52,-340.09],[99.949,-339.386],[107.171,-338.715]]
    return {hotel:[87.858,-293.382],frente:[82.124,-298.824],
      portal:[89.998,-307.322],foto:[92.398,-333.211],
      comercio:[90.365,-320.998],subida:[[92.487,-346.223],[92.714,-350.606]],
      izquierda:[[88.629,-301.594]],paso,pares:[[106.371,-317.959],[104.978,-306.011]],derecha:[]}
  }
  // Las dos bocacalles no comparten anchura. Dejar libre la salida
  // de la calle Carmelo y seguir por la de Cruz frente al hotel.
  const cruz=[[123.655,-300.423],[126.198,-303.195],[128.296,-305.8]]
  const carmelo=[[132.116,-302.502],[130.185,-299.739],[127.475,-297.125]]
  const paso=[[157.675,-339.833],[159.702,-338.083],[161.495,-336.535]]
  return {hotel:[120.643,-296.934],frente:[116.88,-301.213],portal:[132.517,-310.69],
    foto:[142.685,-322.468],comercio:[149.245,-330.068],
    subida:[[162.085,-344.943],[165.957,-349.113]],
    izquierda:cruz,paso,pares:[[146.505,-319.17],[136.338,-307.392]],derecha:carmelo}
}

export function* paseoCruz(city,zona,hora,hotel,cruces,ramales){
  const casa=yield* casasCruz(city)
  if(!casa)return
  const {t,pared,yaw}=casa
  const q=aceras(city.survey),paso=q.paso,calle=city.survey?'Calle Granada':'Calle de Granada'
  const cafeteria=offset(pared,0,city.survey?1.084:1.817,yaw)
  const desde=[hotel[1],hotel[0]]
  const inicio=zona.vista('CruzGranada',city.survey?'El Hotel Sevilla y la calle Cruz':'De los balcones de Granada a la cafetería',
    q.hotel,q.frente,-.289,desde)
  const oeste=[...desde,q.hotel,...q.izquierda]
  zona.vista('PortalCruz','Los balcones de la calle Granada',q.portal,city.survey?[135.35,-315.994]:[87,-318],-.388,oeste)
  const norte=[paso[1],paso[0]]
  zona.vista('VenturaGranada','Los escaparates del estudio de fotografía',q.foto,
    city.survey?[146.91,-329.876]:[88.16,-336],-.192,city.survey?[...norte,q.comercio]:norte)
  zona.vista('ParesGranada','La acera de los pares de Granada',q.pares[0],
    city.survey?[140.28,-309.35]:[112,-333],-.261,[paso[1],paso[2]])
  const fin=zona.vista('LaCupula','La Cúpula · Granada, 41',cafeteria,pared,-.294,[...norte,...q.subida],
    {aliases:['Cafetería La Cúpula','Pastelería Granada 41']})
  if(!inicio || !fin)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=fin
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
  laCupula(city,casa,fin)
  const r=walkingPath(q.hotel)
  if(city.survey){
    r.leg('Calle Cruz',...q.izquierda)
    r.leg('El estudio de fotografía',q.portal,q.foto,q.comercio)
  }else r.leg('El estudio de fotografía',...q.izquierda,q.portal,q.comercio,[90.869,-325.237],q.foto)
  r.leg('La Cúpula',paso[0],...q.subida,cafeteria)
  cruces.push(paso)
  ramales.push([calle,...paso,...q.pares,...q.derecha,hotel[2]])
  return inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoCruz',hour:hora,
    from:city.survey?'Hotel Sevilla':'Los balcones de Granada',to:'La Cúpula',
    aliases:'calle Granada Cruz Carmelo cafetería La Cúpula pastelería',
    hint:'Sube por la acera de los impares, pasa el estudio de fotografía y busca el letrero azul bajo los cuatro balcones del 41.'}
}
