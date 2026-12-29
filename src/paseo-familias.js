import { parkView } from './arrivals.js'
import { mixedSwings } from './columpios.js'
import { footAccess, linkedWalk } from './enlaces-pie.js'
import { familiasMar } from './familias-mar.js'
import { forecourt } from './forecourt.js'
import { paseoArgentinita } from './paseo-argentinita.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { connectStreet, streetRoute, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'
import { jardinesFamilias } from './jardin-familias.js'

const barrio='Cortijo Grande',parque='Parque de las Familias'

// La vista Columpio del barrio sigue en Bizet. Los dos asientos de
// cadena del parque tienen la misma animación e interacción al acercarse.
function columpios(world,real){
  const base=real?[1747.032,980.363,1.52]:[1668.161,1131.325,-1.685]
  let seat
  forecourt(world,base,site=>{
    site.patch(0,0,9.522,7.648,0xc17a54,M.rubber,.045)
    site.city.addStep(...site.p(0,0),9.521,7.647,site.a,site.y+.045,(u,v)=>site.h(u,v))
    seat=mixedSwings(site,0,0,0xc74438,0xc1ccce,.045)
  },10,191)
  const {x,z,yaw}=seat,access=offset([x,z],0,-1.152,yaw)
  return {key:'ColumpioFamilias',description:'Columpios del Parque de las Familias',seat,
    access,face:offset(access,-8.314,8.314,yaw),pitch:.13,activityInfo:{
      id:'ColumpioFamilias',group:'games',title:'Columpiarse junto al rollo de cine',venue:parque,icon:'swing',
      hint:'Súbete al columpio junto a la película de colores y mira alrededor.',aliases:'cadenas Cortijo Grande'}}
}

function recorrido(real,entrada){
  const {Colina,Cine,Reciclaje,Faro,Agua}=entrada.views
  const inicio=real?[1629.331,1125.7]:[1634.94,1090]
  const puerta=real?[1646.97,1125.17]:[1647,1090]
  const nudo=real?[1665.423,1123.47]:[1662,1090]
  const plaza=real?[1677,1009.381]:[1708.25,1090]
  const mirador=offset(Colina.face,0,2.822,-.119)
  const senda=walkingPath(inicio)
  const {leg,points}=senda
  leg(parque,...(real?[[1637.21,1126.733]]:[]),puerta,nudo)
  if(real){
    leg('Reciclaje',[1668.631,1114.51],[1677.47,1101.739],Reciclaje.access)
    leg('Parque Natural',[1664.25,1064.25],[1662.614,1051.32],[1664.035,1028.15],Faro.access)
    leg('Plaza de la fuente',[1673.135,1013.34],plaza,[1677.5,1004.838],[1694.66,1004.037])
    leg('Almería Tierra de Cine',[1716.132,1001.28],Cine.access)
    leg('Alcazaba',[1730.193,1007.293],[1725.465,1021.668],[1729,1031.13],[1732,1054.1],
      [1721.8,1060.789],[1719.3,1077.219],[1726.4,1092.692])
  }else{
    leg('Almería Tierra de Cine',entrada.access,[1688,1090],Cine.access)
    leg('Reciclaje',[1732,1112],[1749.821,1121.14],Reciclaje.access)
    leg('Parque Natural',[1775.88,1112],[1770.03,1090],Faro.access)
    leg('Fuente iluminada',[1751,1048.867],[1742.56,1041.76],[1729.413,1046.369],Agua.access)
    leg('Alcazaba',[1709.68,1050.27],[1708.967,1058.148],[1704.123,1065.225])
  }
  leg('Red de la Alcazaba',Colina.access,mirador)
  const parkWalk={points,edges:senda.edges,activity:'PaseoFamilias',from:parque,to:'Alcazaba de los toboganes',
    hint:'Pasa por los cuatro juegos y sube por la red roja hasta el mirador',aliases:'Almería tierra de cine faro barco reciclaje'}
  const salida={key:'PuertaFamilias',description:'Parque de las Familias · Avenida del Mediterráneo',
    access:inicio,face:puerta,pitch:-.119,parkWalk,aliases:'antiguo ferial entrada'}
  const cima={key:'AlcazabaFamilias',description:'Parque de las Familias · Entre las torres',
    access:mirador,face:Colina.access,pitch:.321,parkWalk,aliases:'mirador trepa colina toboganes'}
  return {salida,cima,nudo,plaza}
}

function enlaces(real,entrada,plaza,nudo,asiento,roca){
  const {Colina,Cine,Reciclaje,Agua,Faro}=entrada.views
  if(real){
    const sur=[1704.788,1117.324]
    const cine=['Calle Argentinita',Cine.access,[1749.21,1004.55],[1761.42,1001.56],[1767.29,990.55],[1774.9,978.05]]
    const terraza=['Calle Argentinita',[1793.02,1024.66],[1775.54,1026.64],[1753.24,1028.33],[1728.6,1029.48],[1729,1031.13]]
    const ramales=[
      [parque,nudo,[1667.42,1120.11],sur,entrada.access,[1698.8,1072.848],Agua.access],
      ['Fuente iluminada',Agua.access,[1707.27,1071.2],[1715.1,1071.9],[1721.6,1085.15],Colina.access],
      ['Alcazaba',Colina.access,[1745.44,1115.7],sur],
      ['Antonio Muñoz Zamora',[1670.11,921.412],[1672,936.048],[1675.827,953.333],[1677.21,981.216],plaza],
      ['Parque Natural',Faro.access,[1672,1011.572],[1671.14,990.72],[1656.33,978.46],[1643,965.9],[1616.77,970.75]],
      cine,terraza,
      ['Columpios',Cine.access,[1747.677,990.67],[1750.764,987.216],[1750.524,977.355],[1747.32,969.6],roca.access],
      ['Columpios',[1750.524,977.355],asiento.access],
      ['Reciclaje',Reciclaje.access,[1688.508,1070.668],Agua.access]]
    return {ramales,este:{cine,terraza},puertas:[ramales[3][1],ramales[4].at(-1),cine.at(-1),terraza[1]]}
  }
  const ramales=[[parque,entrada.access,[1688,1090],plaza,[1723,1090],[1770.03,1090],[1805,1090]],
    ['Alcazaba',entrada.access,Colina.access],['Columpios',Cine.access,[1675,1115],[1673,1124],[1664.883,1124.775],[1664.679,1134.807],asiento.access],
    ['Rocódromo',Reciclaje.access,roca.access],['Cortijo Grande',[1736,960],[1723,1090],[1723,1197]],
    ['Cine',plaza,Cine.access],['Fuente iluminada',[1723,1090],[1729.413,1046.369]]]
  return {ramales,puertas:[ramales[0].at(-1),ramales[4][1],ramales[4].at(-1)]}
}

// Al salir del coche en la avenida del Mediterráneo se entra por la
// puerta sur. La entrada más cercana al faro está al norte y la red
// viaria trata de llegar a ella atravesando el murete de la puerta sur.
function* desdeMediterraneo(city,entrada,puerta,vistas){
  const parada=city.survey?entrada.carAccess:[1605.27,1091.43]
  const acera=streetRoute(city,parada,puerta.streetWalk)
  if(!acera)return
  for(const vista of vistas){
    const calle=vista.streetWalk||footAccess(city,{access:vista.access,district:true})
    const tramo=linkedWalk(city,puerta.access,vista.access,true)
    if(!calle || !tramo)continue
    const points=[...acera.points,...tramo.points.slice(1)]
    const edges=[...acera.edges,...tramo.edges]
    vista.streetWalk={...calle,leadIn:{points,edges}}
    vista.continueOnFoot=true
    yield
  }
}

// Estas dos vistas están fuera del recinto. Se aparca junto a la acera
// de Juglar de Medinaceli o en Antonio Muñoz Zamora, al norte del parque.
function vistasExteriores(city,entrada){
  for(const [key,carAccess,acera] of [
    ['GlorietaFamilias',[1542.14,922.45],[1542.47,917]],
    ['MunozZamora',[1622.657,916.35],[1622.58,912.1]]
  ]){
    const vista=parkView(key,false)
    connectStreet(city,vista)
    if(!vista.streetWalk)continue
    const llegada=walkingPath(carAccess)
    llegada.leg(vista.description,acera,vista.access)
    vista.streetWalk.leadIn=llegada
    entrada.views[key]={...vista,carAccess,continueOnFoot:true}
  }
}

export function* paseoFamilias(world){
  const {city}=world,real=!!city.survey
  const entrada=city.entrances.get(12)
  if(!entrada)return
  const asiento=columpios(world,real)
  const roca={key:'RocaFamilias',description:'Rocódromo del Parque de las Familias',pitch:-.087,
    access:real?[1732.34,970.5]:[1752.444,1126.84],face:real?[1730.672,959.3]:[1751,1138],aliases:'cine escalada paso'}
  const {salida,cima,nudo,plaza}=recorrido(real,entrada)
  const {parkWalk}=salida
  const {ramales,puertas,este}=enlaces(real,entrada,plaza,nudo,asiento,roca)
  const vistas=[salida,cima,asiento,roca]
  yield
  yield* jardinesFamilias(world,real,parkWalk,ramales)
  connectStreet(city,salida)
  const calles=[salida.streetWalk].filter(Boolean)
  for(const access of puertas){
    const boca={access,description:parque}
    connectStreet(city,boca)
    if(boca.streetWalk)calles.push(boca.streetWalk)
  }
  yield* paseoArgentinita(world,parkWalk,ramales,calles,este)
  for(const vista of vistas){
    vista.streetWalk??=footAccess(city,{access:vista.access,district:true})
    vista.carAccess=entrada.carAccess
    vista.continueOnFoot=true
    vistaBarrio(city,barrio,vista)
  }
  yield
  familiasMar(city,entrada)
  const rincones=city.vistasBarrio.get(barrio)
  const llegadas=[entrada,...Object.values(entrada.views),...vistas.map(v=>rincones.get(v.key)),rincones.get('SalidaFamilias')]
  yield* desdeMediterraneo(city,entrada,salida,llegadas.filter(Boolean))
  if(real)vistasExteriores(city,entrada)
  yield
}
