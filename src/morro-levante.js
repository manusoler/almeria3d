import { capitania, ejeCapitania, portada } from './capitania.js'
import { forecourt } from './forecourt.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { pretil } from './pretil-levante.js'
import { vistaBarrio } from './vistas-barrio.js'

const sillar=0xc4ad8b,remate=0xefe1c2,acero=0xd2d5cf

function luminaria({m,city,p,y,prop}){
  const real=city.survey
  const x=real?38.61:46.72,z=real?21.61:19.58
  m.post(x,-.139,z,.684,.762,sillar,M.ashlar,10,.693)
  m.post(x,.517,z,1.165,.254,acero,M.metal,9,.208)
  m.post(x,1.568,z,17.33,.166,acero,M.metal,8,.103)
  m.box(x,18.717,z,2.281,.104,.133,acero,M.metal)
  for(const s of [-1,1]){
    m.box(x+s*.842,18.657,z,.656,.283,.81,0x64686a,M.metal)
    m.box(x+s*.842,18.501,z,.584,.065,.768,0xffefcc,M.lamp)
  }
  prop(x,z,.763,18.96)
  city.fixture(p(x,z),y+18.47,.72)
}

// La cámara puede pasar bajo la chapa sin saltar al tejado al
// acercarse a los pilares. Se toma la altura libre del alero más bajo.
function marquesina({m,prop,soffit,city,p,a},cx,cz){
  const rojo=0x9e3529,giro=-.014,libre=2.473
  m.at(pose(cx,2.92,cz,giro,-.072),()=>{
    m.box(0,0,0,9.34,.138,6.17,rojo,M.metal)
    for(let i=0;i<18;i++)m.box((i-8.5)*.527,.081,0,.063,.078,6.176,0xc05845,M.metal)
    for(const z of [-2.676,2.676]){
      m.box(0,-.139,z,9.32,.219,.156,rojo,M.metal)
      m.box(0,-.258,z,1.09,.043,.144,0xffe6bc,M.lamp)
    }
  })
  for(const u of [-4.45,4.45])for(const v of [-2.676,2.676]){
    const [x,z]=offset([cx,cz],u,v,giro),h=v<0?2.667:3.076
    m.box(x,h*.5-.124,z,.167,h+.16,.167,rojo,M.metal,false)
    m.box(x,.082,z,.304,.287,.304,sillar,M.plaster,false)
    prop(x,z,.174,h)
  }
  soffit(cx,cz,9.34,6.17,libre,giro)
  const [x,z]=p(cx,cz)
  city.canopies.push({x,z,c:Math.cos(a+giro),s:Math.sin(a+giro),w:4.67,d:3.085,h:libre,rise:0})
}

// Las islas del aparcamiento encajan entre las calles transversales.
// La calzada local es única y deja sitio para una fila al otro lado.
function explanada(site){
  const {m,bays,city}=site
  // Tres plazas al pie de la torre. La cubierta del otro extremo
  // queda libre para quien viene andando desde la sede del puerto.
  bays(5.96,2.77,Math.PI,3,2.86,.36)
  marquesina(site,5.96,2.77)
  marquesina(site,-69.72,6.44)
  if(city.survey){
    for(const x of [-67.58,-51.99,-36.64,-21.2,-5.56,9.83]){
      for(const s of [-1,1])bays(x+s*2.503,23.41,s*Math.PI/2,5,2.558,.078)
    }
    m.floor(-34.87,-.042,39.61,98.42,2.362,0x689ec3,M.stripe,[0,0,13,.3])
    for(const s of [-1,1])m.floor(-34.87,-.027,39.61+s*1.14,98.42,.09,remate,M.stripe)
  }else{
    m.floor(-27.77,-.052,32.62,87.44,9.85,0xcac7c1,M.road,[0,0,11,1.21])
    for(const x of [-58,-27,4])bays(x,31.42,0,10,2.57,.156)
  }
}

function vistas({city,p},curva){
  const real=city.survey,q=(u,v)=>p(...portada(u,v))
  const morro={key:'Capitania',description:'Capitanía Marítima · Torre de Salvamento',
    aliases:['Capitanía Marítima de Almería','Torre de control del puerto','Salvamento Marítimo'],
    access:real?p(33.8,37.88):p(44.83,33.73),face:p(-16.38,0),pitch:real?-.424:-.398,hour:17.1,
    carAccess:real?p(17.57,28.35):p(27,21.25),continueOnFoot:true}
  const mirador={key:'PretilLevante',description:'Morro de Levante · Mirador de la escollera',
    aliases:['Pretil de Levante','Mirador de Capitanía'],
    access:curva[4],face:p(8,-14),pitch:-.158,hour:17.1,carAccess:morro.carAccess,continueOnFoot:true}
  const portal={key:'PortalCapitania',description:'Escalera de Capitanía · Marina Mercante',
    aliases:['Portal de Capitanía','Escalera del muelle de Levante'],
    access:q(12.1,1.04),face:q(27.5,2.76),pitch:-.14,hour:17.1,
    carAccess:p(-36.27,real?12.9:21.25),continueOnFoot:true}
  const pie=p(-36.24,9.36)
  // En el plano local se sale por la acera de la izquierda y se bordea
  // el fondo de saco sin tener que subir primero a la escollera.
  const salida=real?[p(22.28,28.36)]:[p(27,16.3),p(35.78,16.3)]
  connectStreet(city,morro,morro.carAccess,...salida)
  connectStreet(city,mirador,morro.carAccess,...salida,morro.access,...curva.slice(0,4))
  connectStreet(city,portal,portal.carAccess,pie,q(2.31,1.032),q(4.09,1.032))
  for(const vista of [morro,mirador,portal])vistaBarrio(city,'Puerto de Almería',vista)
  const puerto=city.vistasBarrio.get('Puerto de Almería')
  const sede=puerto?.get('AutoridadPortuaria')
  if(!sede || !puerto.has(morro.key) || !puerto.has(portal.key))return
  const entrada=real?[p(-292,20.56),p(-290,6.75),p(-266,6.93),p(-97,6.66)]:
    [p(-318,-34),p(-314,-12),p(-309,3),p(-287,5),p(-254,12.36),p(-208,12.36),p(-100,5)]
  return {
    calles:[morro,portal],
    cruces:[[morro.carAccess,salida[0]],[portal.carAccess,pie]],
    enlaces:[
      ['Muelle de Levante',sede.access,...entrada,p(-84,6.13),p(-46,6.08),p(-38.95,9.4),pie],
      ['Morro de Levante',morro.access,...curva,real?p(21.86,9.12):p(29.79,9.12),p(3,8.8),p(-13,9.28),pie]
    ]
  }
}

export function* morroLevante(world){
  const zona=yield* capitania(world)
  if(!zona)return
  yield
  const eje=ejeCapitania(world.city)
  let curva
  forecourt(world,eje,site=>{
    curva=pretil(site)
    luminaria(site)
  },65,913)
  yield
  forecourt(world,eje,explanada,95,394)
  return vistas(zona,curva)
}
