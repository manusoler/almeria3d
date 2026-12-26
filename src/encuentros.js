import { accessWalk,pathToStreet } from './acceso-pie.js'
import { alongBeach } from './carmen-plan.js'
import { forecourt } from './forecourt.js'
import { figuraFerial } from './figura-ferial.js'
import { gente,retrato } from './gente.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { along,heading,offset,pose } from './math.js'
import { M } from './mesh.js'
import { accesoEscenario } from './recinto-conciertos.js'
import { registerDeparture } from './salidas-pie.js'
import { walkLevel } from './suelo.js'

const azul=0x143649,claro=0xffeed4,laton=0xd69e55,petroleo=0x10716a
const ancho=1.056,fondo=.31,alto=2.087

// Una pequeña exposición al aire libre. Cada lámina queda fija en su
// soporte, también al cambiar de cámara y al pasar del día a la noche.
function lamina(m,persona){
  const texto=(s,y,h,c)=>letters(m,s,[0,y,.077],[1,0],.918,h,c,null,M.backlit)
  for(const s of [-1,1]){
    const x=s*.367
    m.box(x,.307,0,.064,1.08,.083,azul,M.metal)
    m.box(x,.031,0,.157,.257,fondo,azul,M.metal)
    m.box(x,.171,0,.113,.025,.146,laton,M.metal)
    m.box(s*.514,1.338,0,.031,1.454,.14,laton,M.metal)
  }
  m.box(0,1.336,0,ancho-.024,1.446,.129,azul,M.metal)
  m.box(0,2.053,0,ancho+.022,.068,.186,laton,M.metal)
  m.box(0,2.016,.087,.946,.019,.016,claro,M.lamp)
  m.box(0,.616,0,ancho,.036,.158,laton,M.metal)
  m.box(0,1.927,.067,.996,.162,.01,petroleo,M.metal)
  texto('Gente de Almería',1.923,.103,claro)
  paño(m,0,1.346,.068,.953,.953,claro)
  paño(m,0,1.346,.071,.925,.925,0xffffff,M.gente,retrato(persona.tile))
  if(persona.key==='Cantante'){
    const [primera,segunda]=persona.name.split(' ')
    texto(primera,.805,.142,claro)
    texto(segunda,.693,.133,claro)
  }else texto(persona.name,.749,.136,claro)
  m.at(pose(0,0,0,Math.PI),()=>{
    paño(m,0,1.346,.069,.936,.936,0xffffff,M.gente,retrato(7))
    texto('Gente de Almería',.753,.133,claro)
    texto('Almería',1.928,.101,laton)
  })
}

function encuentro(world,key,access,yaw,u,v,opciones={}){
  const {city}=world,person=gente.find(p=>p.key===key)
  if(city.collision(...access,.36))return
  const panel=offset(access,u,v,yaw)
  const face=offset(access,u*.28,v,yaw)
  const level=walkLevel(city,...access)
  const spot={person,access,p:access,panel,yaw,face,pitch:-.116,level,description:person.where,name:person.name,...opciones}
  city.encuentros.push(spot)
  const y=walkLevel(city,...panel)
  forecourt(world,[...panel,spot.yaw],s=>{
    s.m.at(pose(0,y-s.y,0),()=>lamina(s.m,person))
    s.rect(0,0,ancho,fondo,alto)
  },3,157)
  return spot
}

// El GPS de ida encuadra la escena entera. A la vuelta se puede estar
// leyendo pegado al panel o junto a la peana, a varios metros del encuadre.
// Prolongar el camino hasta cada uno sin cambiar el destino de ida.
function salidas(city,spot){
  const calle=accessWalk(city,{...spot,activity:spot.person.key})
  for(const origen of [spot.panel,spot.figura]){
    if(!origen)continue
    const access=offset(origen,0,1.24,spot.yaw)
    const paso=pathToStreet(city,spot.access,access)
    if(!paso)continue
    const via=calle||{points:[spot.access],edges:[]}
    const points=[...via.points,...paso.slice(1)]
    const edges=[...via.edges,...paso.slice(1).map(()=>({road:{name:spot.description}}))]
    registerDeparture(city,{access,streetWalk:{points,edges}})
  }
}

export function* encuentros(world){
  const {city}=world,real=city.survey
  if(!real && city.map.source!=='local')return
  const vista=(b,k)=>city.vistasBarrio?.get(b)?.get(k)
  city.encuentros=[]
  const pista=city.pistaFerial
  if(pista){
    const p=(u,v)=>offset(pista,u,v,pista[2])
    const spot=encuentro(world,'Cantante',p(-3.448,-23.69),pista[2],-2.612,-3.381,
      {pitch:-.091,hour:20.845,face:p(-2.695,-34.116)})
    if(spot){
      yield
      spot.figura=figuraFerial(world,pista)
      accesoEscenario(city,spot)
    }
    yield
  }
  const plaza=real?[-5.49,-158.77]:[-1.954,-164.582]
  const estatua=real?[-8.26,-159.14]:[-4.67,-165.83]
  encuentro(world,'Salmeron',plaza,heading(plaza,estatua),1.151,-2.611,{
    face:offset(plaza,-1.23,-2.61,heading(plaza,estatua)),carAccess:vista('Centro','Canillo')?.carAccess
  })
  yield
  const ie=vista('Oliveros','CeliaVinas')
  if(ie){
    // A la derecha de la escalinata. La izquierda es el aparcabicis.
    const a=real?1.67560503:Math.PI*.5
    const p=offset(ie.face,real?2.135:2.042,real?4.417:3.257,a)
    encuentro(world,'CeliaVinas',p,a,1.806,real?-1.902:-1.748)
    yield
  }
  const refugios=vista('Centro','Refugios')
  if(refugios){
    const a=heading(refugios.access,refugios.face)
    // En el plano local el paso se estrecha. Girar la lámina paralela
    // al lateral del pabellón deja libre el camino hasta la puerta.
    encuentro(world,'Langle',refugios.access,a,real?-1.137:-1.394,real?-2.601:-1.899,{
      face:offset(refugios.access,.991,-2.165,a),yaw:real?a:a-1.025
    })
    yield
  }
  // En el plano local dejar libre la bocacalle que cruza el paseo.
  const mar=real?alongBeach(201.95,3.256):along([1480,1721],[1737,1937],.434)
  const fondoMar=real?-2.181:-3.833
  encuentro(world,'Colombine',mar,Math.PI+.69,-1.176,fondoMar,{face:offset(mar,-2.793,fondoMar,Math.PI+.69)})
  yield
  const hoya=vista('La Hoya','AlbercaAlta')
  if(hoya){
    const a=heading(hoya.access,hoya.face)
    encuentro(world,'Jayran',hoya.access,a,-1.051,-1.57,{
      // En el mapa real la calzada más próxima a la alberca es privada.
      // El último tramo se hace a pie desde la calle Almanzor.
      face:offset(hoya.access,1.067,-1.831,a),streetWalk:hoya.streetWalk,
      carAccess:real?[-441.81,-2.99]:hoya.carAccess
    })
    yield
  }
  const taller=vista('La Cañada','CasaTorres')
  if(taller){
    encuentro(world,'AntonioTorres',taller.access,heading(taller.access,taller.face),1.014,-2.599,{carAccess:taller.carAccess})
    yield
  }
  for(const spot of city.encuentros){
    salidas(city,spot)
    yield
  }
}
