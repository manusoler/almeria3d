import { ballenaMar } from './ballena-mar.js'
import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { connectStreet } from './paseos.js'
import { walkLevel } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const azul=0x185882,rojo=0xf05229,marfil=0xfff3ca,metal=0xaac6ca,goma=0x243b4c

function aparejos({city,m,rect,p,y}){
  // En la playa la arena baja hasta el agua varios metros por debajo
  // de la rasante de las calles. Usar la cota que pisan los personajes.
  const at=(u,v,a,fn)=>m.at(pose(u,walkLevel(city,...p(u,v))-y,v,a),fn)
  // Caja de aparejos, flotadores y asa plegada. Se deja el centro de
  // la escena despejado para que el jugador se acerque por ambos lados.
  at(-1.28,.6,-.24,()=>{
    m.box(0,.162,0,.643,.349,.391,azul,M.plain)
    m.box(0,.351,0,.666,.156,.421,marfil,M.plain)
    for(const a of [-1,1]){
      m.box(a*.196,.307,.214,.067,.124,.036,goma,M.rubber)
      m.box(a*.143,.476,0,.031,.102,.049,azul)
    }
    m.box(0,.526,0,.313,.039,.049,azul)
    m.box(0,.216,.204,.228,.029,.018,rojo)
  })
  rect(-1.28,.6,.647,.419,.53,-.24)
  at(-1.15,-.125,0,()=>{
    m.post(0,-.013,0,.336,.121,marfil,M.plain,12,.163)
    m.post(0,.296,0,.03,.175,azul,M.plain,12)
    m.post(0,.329,0,.01,.15,goma,M.plain,12)
    for(const i of [-1,1]){
      m.post(i*.072,.297,.018,.215,.013,rojo)
      m.ellipsoid(i*.072,.384,.018,.031,.06,.031,marfil)
    }
  })
  rect(-1.15,-.125,.324,.325,.51)
  // Portacañas de horquilla. La caña se monta solo al acercarse.
  at(.456,-.314,0,()=>{
    m.post(0,-.093,0,.963,.022,metal,M.metal)
    for(const i of [-1,1]){
      m.tube([0,.828,0],[i*.075,.954,0],.017,.015,goma,M.rubber)
      m.tube([0,.388,0],[i*.186,0,.09],.016,.016,metal,M.metal,6)
    }
    m.post(0,.688,0,.08,.033,rojo)
    m.tube([0,.388,0],[0,0,-.195],.016,.016,metal,M.metal,6)
  })
}

function puesto(world,barrio,clave,nombre,coord,agua,camino,carAccess){
  const {city}=world,[x,z,yaw]=coord
  const [min,max,cerca,zona,peces]=agua,p=v=>offset(coord,0,v,yaw)
  const titulo=nombre.replace(/^[a-zá]/,c=>c.toUpperCase())
  const pesca={x,y:walkLevel(city,x,z),z,yaw,titulo,min,max,cerca,zona,peces}
  const vista={key:'Pesca'+clave,description:'Pescar · '+titulo,
    face:p(-14),access:p(1.34),carAccess,continueOnFoot:true,pitch:.106,hour:clave==='Costa'?17.37:11.32,
    activityInfo:{group:'sea',title:'Pescar en '+nombre,venue:barrio,icon:'fish',
      aliases:'pesca caña playa anzuelo sedal mar boya peces '+nombre,
      hint:'Lanza en la franja dorada. Tira al hundirse la boya y recoge sin romper el sedal.'}}
  connectStreet(city,vista,...camino)
  if(!vistaBarrio(city,barrio,vista))return
  city.pesqueros.push(pesca)
  forecourt(world,coord,aparejos,2.4,86)
}

export function* puestosMar(world){
  const {city}=world,real=city.survey
  const {acceso,origen}=ballenaMar(world)
  yield
  const p=(u,v)=>offset(origen,u,v,origen[2])
  city.pesqueros=[]
  const parque='Las Almadrabillas'
  puesto(world,parque,'Ballena','La Ballena',
    real?[-6.532,858.917,-2.084]:[.3,834.19,-2.221],[8.6,19.4,5.3,.32,[0,1,2]],
    [...acceso,...(real?[p(-6.42,-12),p(-5.41,3)]:[p(6.42,-8),p(6.42,8)])],[161,799])
  yield
  // El coche se queda en el arranque del dique. Seguir el borde de
  // poniente sin caminar por el eje de la vía de servicio.
  const dique=[[255.32,952.1],[253.142,956.377],[240.17,984.35],[230.81,1004.34],
    [211.11,1046.19],[200.947,1068.422],[198.072,1075.35],[199.93,1079.5],[203.71,1085.15]]
  puesto(world,parque,'Club','el Club de Mar',
    real?[206.94,1094.164,2.452]:[208.55,900.918,2.732],[10.2,24.3,real?6.1:8.42,.715,[0,2,3]],
    real?dique:[[155,848],[182,882]],real?[254,952]:[164,800])
  yield
  puesto(world,'Universidad','Costa','la costa de la UAL a Costacabana',
    real?[6031.202,1130.32,2.742]:[6031.202,1312.13,2.887],[12.4,26.8,7.3,.495,[1,0,3,2]],
    real?[[6026.97,1113.19]]:[[6031.1,1201.56]],real?[6025.17,1107.52]:[6031,1189])
  yield
}
