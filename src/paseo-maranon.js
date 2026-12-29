import { frenteGaleria } from './escaparates-maranon.js'
import { forecourt } from './forecourt.js'
import { fincasCentro } from './locales-centro.js'
import { maranon35 } from './maranon-35.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { paresMaranon } from './pares-maranon.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const barrio='Altamira',calle='Calle Doctor Gregorio Marañón',hour=14.038
const eje=[636.55,229.81,.51126939]
const p=(u,v)=>offset(eje,u,v,eje[2])

function visitaPortal(zona,casa,desde){
  return zona.vista('PortalMaranon','El patio del 35 de Gregorio Marañón',casa.portal,casa.face,-.331,
    [...desde,casa.acceso,casa.entrada],{aliases:['Cancela de Gregorio Marañón','Doctor Gregorio Marañón 35']})
}

// El bordillo de la parada queda entre los dos pasos. Mantener el
// zigzag dentro del carril y a la misma cota que las demás marcas.
function parada(world){
  const origen=[...p(64.912,0),eje[2]]
  forecourt(world,origen,({patch})=>{
    const d=1.723,w=1.842
    for(let i=0;i<8;i++){
      patch((i-3.5)*d,-2.116,Math.hypot(w,d)+.039,.109,0xffcb37,M.stripe,.032,1,
        (i%2?1:-1)*Math.atan2(w,d))
    }
    for(const s of [-1,1])patch(s*4*d,-2.116,.104,w+.046,0xffcb37,M.stripe,.032)
  },12,142)
}

function vuelta(world,zona,casa,finca,salida){
  const {city}=world,galeria=frenteGaleria(city),pares=paresMaranon(finca)
  const pinzon=[p(0,-5.73),eje.slice(0,2),p(0,4.458)]
  const ronda=[p(88.712,4.011),[714.04,273],p(88.812,-5.613)]
  const poste=p(71.34,-6.152),esquina=p(74,-5.987)
  const norte=[poste,p(55,-6.33),p(24,-6.25),p(12,-5.7),casa.acceso,pinzon[0]]
  const sur=[pinzon[2],p(13.385,4.401),p(31,4.21),p(58,4.141),p(64.2,4.105),p(74.1,4.231)]
  const salidaEste=[sur.at(-1),p(76,4.189),p(81.236,3.825),ronda[0]]
  const desdeEste=[ronda[1],...salidaEste.slice().reverse().slice(0,-1)]
  const desdeGaleria=[salida.carAccess,salida.access,esquina]
  const inicio=zona.vista('AndenMaranon','Parada 32 · Gregorio Marañón 45',poste,p(58.384,-7.647),-.083,
    desdeGaleria,{aliases:['Autobús del Centro Comercial Altamira','Surbus Altamira']})
  const fin=zona.vista('ParesMaranon','Desde el 42 hacia el pasaje de Altamira',sur.at(-1),
    p(70.915,-8.267),-.22,desdeEste,{aliases:['Clínica Dr. Escámez','Gregorio Marañón 42']})
  if(!inicio || !fin)return
  const acceso=[pinzon[1],pinzon[0]]
  visitaPortal(zona,casa,acceso)
  zona.vista('HermanosPinzon','Marañón y Hermanos Pinzón',pinzon[2],p(6.96,-8.582),-.346,
    [pinzon[1]],{aliases:['Cruce de Altamira']})
  const llegada=(t,access,face,pitch,desde)=>{
    if(!t)return
    const v=zona.llegar({description:t.title || t.street+', '+t.number,access,face,pitch},desde)
    t.arrival={access,face,pitch,carAccess:v.carAccess,continueOnFoot:true,streetWalk:v.streetWalk}
  }
  if(galeria){
    const {muebles,botica}=galeria
    llegada(botica,poste,botica.face,-.121,desdeGaleria)
    llegada(muebles,norte[2],muebles.face,-.158,[...acceso,casa.acceso,norte[3]])
  }
  if(pares){
    const {local,tienda,clinica}=pares
    llegada(tienda,p(-3.223,4.881),tienda.face,-.163,[pinzon[1],pinzon[2]])
    llegada(local,sur[1],local.face,-.197,[pinzon[1],pinzon[2]])
    if(clinica)llegada(clinica,fin.access,clinica.face,-.133,desdeEste)
  }
  parada(world)
  const r=walkingPath(inicio.access)
  r.leg('Centro Comercial Altamira',...norte.slice(1))
  r.leg('Paso de Hermanos Pinzón',...pinzon)
  r.leg(calle,...sur)
  const ramales=[[calle,...salidaEste],['Paso hacia Ronda',...ronda],[calle,ronda[2],p(77,-6.115),salida.access]]
  return {r,inicio,fin,cruces:[pinzon,ronda],ramales,desde:'Gregorio Marañón 45',hasta:'Acera de los pares',
    hint:'Desde la parada 32, pasa por el 35, cruza junto a Hermanos Pinzón y vuelve por la otra acera.'}
}

// El plano esquemático dibuja Gregorio Marañón al norte del pasaje.
// Se llega por Villaespesa, cruzando Juan de la Cosa y Artés de Arcos.
function vueltaLocal(zona,casa,salida){
  const juan=[[645.831,269.67],[644.899,264.921],[644.181,260.073]]
  const artes=[[658.813,220.114],[658.813,215],[658.813,209.266]]
  const dr=[[673.786,179.1],[672.91,174.176],[671.71,169.283]]
  const primerTramo=[[689,264.534],[688.318,263.584],[668,266.515],[666.441,267.696],
    [654.421,269.34],[653.288,268.946],[650.78,269.22],juan[0]]
  const villaespesa=[[645.38,257.661],[652.916,232.176],[656.83,220.288],...artes,[661.871,201.811],[664.066,184.831]]
  const esquina=[[664.465,181.772],[667.672,180.819],casa.acceso]
  const inicio=zona.vista('CosaAltamira','Los portales de Juan de la Cosa',primerTramo[0],primerTramo[6],-.087,
    [juan[1],...primerTramo.slice(1).reverse()])
  const fin=zona.vista('ParesMaranon','Frente a la cancela de Gregorio Marañón',dr[2],casa.entrada,-.344,[dr[1]])
  if(!inicio || !fin)return
  visitaPortal(zona,casa,[dr[1],dr[0]])
  const r=walkingPath(inicio.access),doctor='Calle del Doctor Antonio Villaespesa'
  r.leg('Calle de Juan de la Cosa',...primerTramo,...juan)
  r.leg(doctor,...villaespesa)
  r.leg('Calle del Doctor Gregorio Marañón',...esquina,...dr)
  const ramales=[['Calle de Juan de la Cosa',salida.access,[713.424,261.135],inicio.access]]
  return {r,inicio,fin,cruces:[juan,artes,dr],ramales,desde:'Juan de la Cosa',hasta:'Gregorio Marañón',
    hint:'Desde la salida del centro comercial, sigue por Villaespesa hasta los balcones del 35.'}
}

export function* paseoMaranon(world,salida){
  const {city}=world,finca=fincasCentro(city),casa=maranon35(city,finca)
  if(!casa)return
  yield
  const zona=paseoBarrio(city,barrio,hour)
  const camino=city.survey?vuelta(world,zona,casa,finca,salida):vueltaLocal(zona,casa,salida)
  if(!camino)return
  const {r,inicio,fin,cruces,ramales,desde,hasta,hint}=camino
  const ruta=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour,activity:'PaseoMaranon',
    from:desde,to:hasta,hint,aliases:'Gregorio Marañón Altamira '+(city.survey?'Hermanos Pinzón autobús parada 32':'Artés de Arcos')}
  city.net.assignCrossings(cruces.map(t=>t[1]))
  return {ruta,cruces,ramales,calles:zona.calles}
}
