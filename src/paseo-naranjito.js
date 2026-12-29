import { forecourt } from './forecourt.js'
import { fruitStall } from './fruteria.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { offset } from './math.js'
import { gemelo, fruteria } from './naranjito.js'
import { apoyar } from './pares-altamira.js'
import { walkingPath } from './paseos.js'
import { facadeLabel } from './portales.js'
import { districtEntry } from './rincones.js'

const barrio='Altamira'
function locales(city){
  const real=city.survey,finca=fincasCentro(city)
  const b=real?finca(620.09,-7.065):finca(573.984,-30.331)
  if(!b || b.minHeight)return
  const i=real?4:0,{w,x,z,yaw}=frente(contorno(b),i)
  const p=(u,v)=>offset([x,z],u-w/2,v,yaw)
  const calle=real?'Calle Doctor Giménez Canga-Argüelles':'Calle de Tirso de Molina'
  const local=real?b.facades?.get(i)?.[0]:alta(city,b,i,.053,9.418,'fresh','Naranjito','',fruteria,calle)
  if(local?.title!=='Naranjito')return
  Object.assign(local,{modelo:fruteria,nombres:['Frutería Naranjito'],aliases:'frutas y verduras Altamira'})
  let portal,veinte
  if(real){
    // El portal 40 está al norte del escaparate lateral. El 20, al otro
    // lado de Canga Argüelles. Se conservan las dos fichas del extracto.
    portal=b.facades.get(3)?.find(t=>t.number==='40')
    if(portal){
      portal.anterior={p:portal.wall,nombre:facadeLabel(portal)}
      colocar(portal,b,3,6.664,9.718)
    }
    const otro=finca(602.485,24.565),fila=otro?.facades?.get(1)
    if(fila?.length===1 && fila[0].number==='20' && !otro.facades.has(0)){
      veinte=fila[0]
      veinte.anterior={p:veinte.wall,nombre:facadeLabel(veinte)}
      otro.facades.delete(1)
      colocar(veinte,otro,0,4.566,7.618)
      otro.facades.set(0,[veinte])
    }
    const h=city.land.base(...p(6.571,.728))-city.land.base(b.cx,b.cz)+3.447
    const piso=apoyar(city,b,h)
    piso(619.74,-7.535,[18,20,22,24,25,27,31,33,35],gemelo)
  }else{
    portal=alta(city,b,3,4.421,7.481,'door','','40',null,'Calle de Altamira')
    b.levels=3
  }
  const caras=b.frentesCentro??=[]
  caras[i]=caras[3]=gemelo
  return {p,yaw,local,portal,veinte,calle}
}

function mostrador(world,p,yaw){
  const puesto={}
  forecourt(world,[...p(0,0),yaw],({m,city,h,y})=>{
    fruitStall({m,city,level:h,point:p,yaw,base:y},6.571,puesto)
    for(const u of [1.476,8.059])city.fixture(p(u,.563),y+2.821,.305)
  },11,137)
  return puesto.scale
}

function puerta(t,d){
  if(!t || !d)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=d
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function paseoNaranjito(world,zona,inicio,hour){
  const {city}=world,real=city.survey
  if(!inicio)return
  const casa=locales(city)
  if(!casa)return
  const {p,yaw,local,portal,veinte,calle}=casa
  const scale=mostrador(world,p,yaw)
  const paso=real?[p(-13.49,12.312),p(-8.816,12.312),p(-3.18,12.312)]:
    [p(-14.466,29.612),p(-8.459,29.612),p(-2.527,29.612)]
  const sur=real?[p(5.641,14.145)]:[p(-2.137,24.6),p(-2.826,22.764)]
  // Tirso corta en diagonal la manzana local. Llevar el paso a la
  // perpendicular de la calzada, entre la señal y el primer alcorque.
  const norte=real?[p(8.93,11.743),p(8.934,7.52),p(8.934,2.597)]:
    [p(.732,20.36),p(-.35,16.512),p(-1.435,12.652)]
  if(veinte)puerta(veinte,zona.llegar({description:calle+', 20',access:sur[0],face:veinte.face,pitch:-.162},
    [norte[1],norte[0]]))
  const desde=[norte[1],norte[2]]
  if(!real)desde.push(p(.331,8.269),p(2.546,2.627))
  const balanza=zona.vista('BalanzaAltamira','Pesar fruta en Naranjito',scale.access,scale.face,.093,desde,
    {scale,activityInfo:{group:'games',icon:'scale',venue:'Altamira · Naranjito',
      hint:'Prepara tres pedidos en la balanza del puesto. Al terminar puedes volver al Mesón.',
      aliases:'Frutería Naranjito El peso justo Altamira'}})
  if(!balanza)return
  const puertaLocal=p(2.056,2.49),lateral=[p(-1.498,1.741),p(-2.146,-2.899),p(-2.129,-9.873)]
  const acceso=[...desde,scale.access]
  const tienda=zona.vista('Naranjito','La frutería Naranjito de Altamira',puertaLocal,p(4.752,.28),-.143,
    acceso,{aliases:local.nombres})
  puerta(local,tienda)
  if(portal){
    const t=zona.vista('Altamira40','El portal del 40 de Altamira',real?p(-2.037,-15.019):p(-2.036,-12.05),portal.face,-.181,
      [...acceso,puertaLocal,...lateral],{aliases:['Calle Altamira 40']})
    puerta(portal,t)
  }
  const r=walkingPath(inicio.access)
  if(!real)r.leg('Tirso de Molina',p(-18.341,27.353))
  r.leg('Calle Altamira',...paso)
  r.leg(calle,...sur,...norte,...desde.slice(2))
  r.leg('Naranjito',scale.access)
  const ruta=inicio.parkWalk=balanza.parkWalk={points:r.points,edges:r.edges,hour,activity:'PaseoNaranjito',
    from:'El Mesón',to:'Naranjito',aliases:'Altamira frutería balanza',
    hint:'Cruza Altamira desde la esquina del Mesón. Sigue hasta el toldo de Naranjito y busca la balanza.'}
  scale.salida={goal:districtEntry(barrio,inicio.key),label:'Al Mesón'}
  return {ruta,cruces:[paso,norte]}
}
