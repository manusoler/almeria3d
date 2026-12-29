import { maquinaChicles } from './chicles.js'
import { linkFootpaths } from './enlaces-pie.js'
import { quince, viviendas, dieciocho, diecinueve, veintiuno, oficinasMendez } from './fachadas-mendez.js'
import { forecourt } from './forecourt.js'
import { contorno, frente } from './levante-arquitectura.js'
import { localesMendez } from './locales-mendez.js'
import { nearest, offset } from './math.js'
import { M } from './mesh.js'
import { connectStreet, walkingPath } from './paseos.js'
import { encuadrar } from './portales-tiendas.js'
import { mesaCalle } from './terrazas-centro.js'
import { vistaBarrio } from './vistas-barrio.js'

const calle='Calle Méndez Núñez',sanz='Calle Javier Sanz'
const barrio='Centro'

// El paso central queda entre las dos hileras de árboles. Las sillas se
// orientan en paralelo a los escaparates y se ocupan desde la calle.
function* terrazas(world,casas){
  const {city}=world
  for(const [x,z] of [[180,144.56],[178.92,150.91],[205.85,141.77],[204.77,148.12]]){
    const arbol=city.obstacles.cell(x,z).find(t=>t.type==='tree' && Math.hypot(t.x-x,t.z-z)<.1)
    if(arbol)Object.assign(arbol,{copa:'estrecha',alcorque:true,height:7.672})
  }
  let silla
  for(const [b,i,mesas] of [[casas.veinte,7,[18.419,21.344]],[casas.diecinueve,1,[4.38,9.21]],
    [casas.veintiuno,1,[1.844,4.631,7.143]]]){
    const {x,z,w,yaw}=frente(contorno(b),i)
    forecourt(world,[x,z,yaw],site=>{
      for(const [k,d] of mesas.entries()){
        const u=d-w/2
        const libre=mesaCalle(site,u,1.321,-Math.PI/2,k,null,0xeedbc1,.067)
        // El terreno baja hacia los impares. Prolongar la tarima de
        // Impasto con una huella intermedia para llegar a las sillas.
        if(b===casas.veinte){
          const v=2.281,y=site.h(u,1.321)-.067
          site.m.box(u,y-.122,v,2.214,.244,.453,0xc0ad98,M.tile)
          city.addStep(...site.p(u,v),2.214,.453,site.a,site.y+y)
        }
        if(b===casas.diecinueve && !k)silla=libre
      }
      const luz=site.p(mesas[0]-w/2,.83)
      city.fixture(luz,city.land.base(...luz)+2.919,.571)
    },w/2+3,144)
    yield
  }
  return silla
}

function llegadas(city,casas){
  for(const b of Object.values(casas))for(const fila of b.facades?.values()||[]){
    for(const t of fila)if(t.street===calle && t.kind==='door')encuadrar(city,t,t.u+.938,4.146,t.u,-.183)
  }
  const frente=(b,i,n,u,v,d,pitch=-.191)=>{
    const t=b.facades?.get(i)?.[n]
    if(t)encuadrar(city,t,u,v,d??t.u,pitch)
  }
  frente(casas.quince,0,1,20.391,4.387)
  frente(casas.diecisiete,0,1,3.669,4.489)
  frente(casas.dieciocho,4,0,3.033,4.418)
  frente(casas.diecinueve,1,1,2.733,4.269,6.177,-.249)
  frente(casas.veinte,7,0,11.169,4.417)
  frente(casas.veinte,7,1,23.787,4.719)
  frente(casas.veintiuno,1,0,8.678,4.359,4.173,-.206)
  frente(casas.esquina,0,0,6.781,4.679)
  frente(casas.esquina,0,1,4.171,4.761)
  frente(casas.esquina,1,0,3.951,4.049)
  frente(casas.esquina,1,1,7.018,3.804)
  frente(casas.esquina,1,2,7.718,3.531)
}

// Conservar el acceso de cada escaparate al abandonar el coche. La
// calle peatonal acaba en la calzada, varios metros después del giro.
function accesoLocales(casas,carAccess,acera,esquina,callePeatonal){
  const vuelta=[...callePeatonal].reverse()
  const rincon=vuelta[0],senda=[rincon,[233.849,140.611],[238.16,135.84],[240.91,129.6],[244.08,124.44]]
  for(const b of Object.values(casas))for(const fila of b.facades?.values()||[]){
    for(const t of fila){
      if(!t.arrival || t.street!==calle && t.street!==sanz)continue
      const {arrival}=t,p=arrival.access,lateral=t.street===sanz
      const puntos=lateral?senda:vuelta
      const camino=walkingPath(carAccess)
      camino.leg(sanz,acera,esquina,rincon)
      let mejor
      for(let j=1;j<puntos.length;j++){
        const q=nearest(...p,puntos[j-1],puntos[j])
        if(!mejor || q.d<mejor.d)mejor={...q,j}
      }
      camino.leg(t.street,...puntos.slice(1,mejor.j),[mejor.x,mejor.z],p)
      Object.assign(arrival,{carAccess,streetWalk:camino,continueOnFoot:true})
    }
  }
  return [sanz,...senda]
}

// El desembarco del 14 es un lugar distinto de la panorámica de la
// Casa Sindical, que permanece al otro lado de Javier Sanz.
function* itinerario(city,portal,silla,casas,chicles){
  const vistas=city.vistasBarrio.get(barrio),inicio=vistas?.get('MendezNunez')
  if(!inicio?.streetWalk || !portal || !silla)return
  const p=(u,v)=>offset(portal.wall,u,v,Math.atan2(portal.dz,portal.dx))
  const carAccess=[237.68,161.01],acera=p(11.917,4.157),pie=p(0,4.157),paso=p(0,.499)
  const final={key:'EscalinataSindical',description:'Escalinata de la Casa Sindical · Javier Sanz 14',
    access:paso,face:p(0,-1),pitch:-.373,hour:11.572,carAccess,continueOnFoot:true,
    aliases:'Puerta de Sindicatos, junto a Méndez Núñez'}
  connectStreet(city,final,carAccess,acera,pie)
  if(!final.streetWalk || !vistaBarrio(city,barrio,final))return
  const fin=vistas.get(final.key)
  portal.arrival={access:pie,face:portal.face,pitch:-.456,carAccess,continueOnFoot:true}
  connectStreet(city,portal.arrival,carAccess,acera)
  const cafe={key:'CafeMendez',access:silla.cafe.stand,face:[202.877,140.918],
    description:'Un café en la terraza de Chi·tón',hour:18.763,pitch:-.162,seat:silla,
    carAccess,continueOnFoot:true,activityInfo:{group:'cafe',icon:'cafe',
      title:'Un café en Méndez Núñez',venue:'Chi·tón · Centro',
      hint:'Toma asiento en la terraza del 19, frente a los escaparates de la acera de los pares.',
      aliases:'Cafe Chitón terraza Chi Ton junto a Javier Sanz'}}
  const ruta=walkingPath(inicio.access),esquina=[233.34,146.88],cruce=[199.64,144.976]
  const tiendas=[[214.83,143.795],[226.66,142.704],[230.648,143.33]]
  ruta.leg(calle,[157.18,150.51],[171.9,148.4],[189.1,146.47],cruce,...tiendas)
  const lateral=accesoLocales(casas,carAccess,acera,esquina,ruta.points)
  ruta.leg(sanz,esquina,acera,pie)
  ruta.leg('Escalinata del 14',paso)
  const paseo=inicio.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,activity:'PaseoMendez',
    from:'Reyes Católicos',to:'Casa Sindical',hour:11.782,
    hint:'Sigue Méndez Núñez entre los escaparates. Gira a la derecha tras la panadería y sube los cuatro escalones del 14',
    aliases:'Méndez Núñez Gredecor Mamuhi Anglophone Chi Ton Impasto Trote Hortensia XAXO Sindicatos Javier Sanz'}
  Object.assign(chicles,{carAccess,continueOnFoot:true})
  connectStreet(city,chicles,carAccess,acera,esquina,tiendas[2],tiendas[1])
  vistaBarrio(city,barrio,chicles)
  connectStreet(city,cafe,carAccess,acera,esquina,...tiendas.slice().reverse(),[204.1,144.908])
  vistaBarrio(city,barrio,cafe)
  const panoramica=vistas.get('CasaSindical'),pasos=[[carAccess,acera]]
  const cruzar=(x,z)=>pasos.some(([a,b])=>nearest(x,z,a,b).d<1.32)
  const accesos=[inicio.streetWalk,fin.streetWalk]
  const ramas=[[calle,[204.1,144.908],cafe.access],[calle,tiendas[1],chicles.access],lateral]
  if(panoramica){
    // La parada de la puerta ocupa el eje de la calle. Cruzar por
    // detrás del coche y dejar la llegada de la otra acera en Eguilior.
    const eguilior=[249.437,154.728],pares=[232.664,165.49],impares=[242.54,165.718]
    Object.assign(panoramica,{carAccess:eguilior,continueOnFoot:true})
    connectStreet(city,panoramica,eguilior)
    accesos.push(panoramica.streetWalk)
    ramas.push([sanz,pie,pares,impares,panoramica.access])
    pasos.push([pares,impares],[eguilior,panoramica.access])
    city.net.assignCrossings([[237.28,165.59]])
  }
  const celia=city.vistasBarrio.get('Oliveros')?.get('CeliaVinas')
  if(celia)ramas.push([sanz,pie,[227.14,219.42],celia.access])
  yield* linkFootpaths(city,[paseo],ramas,accesos,cruzar)
}

export function* paseoMendez(world,finca){
  const {city}=world
  const casas={quince:finca(176.51,130.37),dieciseis:finca(164.26,165.21),
    diecisiete:finca(190.76,128.74),dieciocho:finca(177.53,163.38),diecinueve:finca(203.91,133.14),
    veinte:finca(201.09,160.24),veintiuno:finca(215.45,133.16),esquina:finca(229.84,127.18)}
  if(Object.values(casas).some(b=>!b) || !casas.veinte.frentesCentro?.[7] ||
    !casas.esquina.facades?.get(0)?.[0] || !localesMendez(city,casas))return
  casas.quince.frentesCentro=[quince]
  casas.dieciseis.frentesCentro=[,,,viviendas]
  casas.diecisiete.frentesCentro=[viviendas]
  casas.dieciocho.frentesCentro=[,,,,dieciocho]
  casas.diecinueve.frentesCentro=[,diecinueve]
  casas.veintiuno.frentesCentro=[,veintiuno]
  const alto=finca(199.88,160.32)
  if(alto?.minHeight)alto.frentesCentro=[,,,,,,,,({m,w,base,top,detalle})=>oficinasMendez(m,w,base,top,detalle,2,1)]
  yield
  const silla=yield* terrazas(world,casas)
  const chicles=maquinaChicles(world,casas.esquina.facades.get(0)[0])
  llegadas(city,casas)
  const portal=city.frontage.find(t=>t.street===sanz && t.number==='14' && t.kind==='door')
  yield* itinerario(city,portal,silla,casas,chicles)
}
