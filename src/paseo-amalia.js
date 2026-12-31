import { frentesAmalia } from './frentes-amalia.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const granada='Calle Granada'
const paso=[[221.929,-419.88],[224.337,-418.125],[227.185,-416.049]]
const amalia=[[214.291,-398.19],[212.73,-395.499],[210.356,-393.074]]
const relampago=[[169.709,-344.859],[167.89,-341.78],[165.087,-339.861]]

function destino(t,v){
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function* paseoAmalia(city){
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',12.551)
  const pares=city.vistasBarrio.get('Centro')?.get('ParesGranada')?.streetWalk?.points
  const subida=city.vistasBarrio.get('Centro')?.get('LaCupula')?.streetWalk?.points
  if(!pares || !subida)return
  const cruz=[subida[1],pares[0],pares[1]]
  const locales={}
  yield* frentesAmalia(city,locales)
  const {tress,bici,herbolario,aranda}=locales
  if(!tress || !bici || !herbolario || !aranda)return

  const inicio=zona.vista('FlorValencia','Los balcones de La Flor de Valencia',[188.841,-374.515],
    [187.145,-374.522],-.366,[[190.651,-373.228]],{aliases:['Heladería La Flor de Valencia','Granada 45']})
  const balcones=zona.vista('BalconesFlor','El frente de La Flor visto desde los pares',[196.981,-377.225],
    [187.014,-374.288],-.392,[[195.447,-378.341]])
  const estudio=zona.vista('Tress','Tress Diseño en el 49 de Granada',[198.297,-387.175],
    tress.face,-.139,[[200.432,-385.608]],{aliases:['Tr3ss Dis3ño']})
  // Al bajar del coche, dejar atrás el alcance de la puerta antes del 59.
  const persiana=zona.vista('Modesto','El rótulo de Modesto y la puerta del 59',[214.622,-409.286],
    bici.face,-.219,[[213.033,-402.319],[210.776,-403.957]],{aliases:['Ciclos López Mateos']})
  const optica=zona.vista('Farmaherbo','El toldo azul de Farmaherbo',[221.241,-418.83],
    herbolario.face,-.177,[[223.602,-417.116]])
  const amarillo=zona.vista('Granada56','La casa amarilla entre los balcones del 54 y del 58',
    [224.761,-412.511],[227.333,-412.73],-.522,[[221.838,-414.647]])
  const esquina=zona.vista('EsquinaAmalia','La esquina de Amalia y la calle Granada',[217.866,-402.27],
    [218.032,-400.674],-.307,[[214.668,-404.608]])
  const fin=zona.vista('Aranda','Las lámparas de Electricidad Aranda',[191.698,-370.745],
    aranda.face,-.211,[[189.752,-372.21]],{aliases:['Aranda Iluminación']})
  if(!inicio || !balcones || !estudio || !persiana || !optica || !amarillo || !esquina || !fin)return
  destino(tress,estudio)
  destino(bici,persiana)
  city.recuerdo59={x:bici.x,y:city.land.base(bici.x,bici.z),z:bici.z,giro:Math.atan2(bici.dz,bici.dx)}
  persiana.activityInfo={id:'Ciclos59',group:'culture',title:'La bici del escaparate',icon:'bike',
    venue:'Granada, 59 · El antiguo taller',aliases:'Modesto escaparate Ciclos López Mateos bici dinamo timbre',
    hint:'Levanta la persiana. Dale a los pedales y toca el timbre mientras brilla el faro.'}
  destino(herbolario,optica)
  destino(aranda,fin)
  const r=walkingPath(inicio.access)
  r.leg(granada,[194.152,-381.504],estudio.access,[201.334,-391.027],[206.184,-397.675],
    [209.265,-401.849],persiana.access,optica.access,...paso,amarillo.access,esquina.access,[215.477,-399.612])
  r.leg('Calle Amalia',...amalia)
  r.leg(granada,[207.756,-390.169],[204.025,-385.752],[200.484,-381.482],balcones.access,[193.932,-373.467],fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,activity:'PaseoGranada59',
    from:'La Flor de Valencia',to:'Electricidad Aranda',
    aliases:'Granada Amalia 49 Tress 59 Ciclos López Mateos Modesto Farmaherbo lámparas Aranda',
    hint:'Sigue por los impares, cruza junto a la casa amarilla y vuelve hasta las lámparas.'}
  // El paso de Relámpago permite continuar por la acera de los pares
  // y llegar al paso del paseo de Cruz, sin atajar por San Eugenio.
  yield* zona.enlazar(paseo,[paso,amalia,relampago,cruz],[
    [granada,fin.access,[189.453,-368.256],[185.295,-363.516],[182.356,-360.073],[180.816,-357.996],
      [180.134,-356.22],[177.678,-352.821],[174.987,-351.05],[170.615,-345.914],...relampago,
      [164.699,-339.391],...pares.slice(1)],
    [granada,pares[1],...subida]
  ])
}
