import { district } from './almeria.js'
import { letters } from './lettering.js'
import { M, tint } from './mesh.js'
import { pose } from './math.js'

// Familias de mobiliario y carpintería del juego. Cada barrio combina
// un perfil de fundición, piedra, madera o chapa con su propio esmalte.
const finishes=new Map()
for(const [family,colors] of Object.entries({
  forja:{'Centro':0x29413f,'Casco histórico':0x2d3539,'La Hoya':0x584737,'Plaza de Toros':0x66383a},
  azulejo:{'La Chanca':0x287fa3,'Pescadería':0x235b81,'El Quemadero':0x328c84,
    'Barrio Alto':0x93603d,'Los Ángeles':0x33684c,'Piedras Redondas':0x57736a,
    'Regiones Devastadas':0x315a49,'Los Molinos':0x576b45,'El Diezmo':0x934831,
    'Ciudad Jardín':0x277865,'La Cañada':0x328371,'Araceli':0x925439},
  costa:{'El Zapillo':0x27738d,'Nueva Almería':0x4b8c91,'Puerto de Almería':0x224968,
    'Las Almadrabillas':0x99492e,'San Miguel':0x356fa2,'Costacabana':0x228d97,
    'Barranco Caballar':0x426781},
  acero:{'Torrecárdenas':0x55646b,'San Luis':0x445667,'Nueva Andalucía':0x38666b,
    'La Goleta':0x96383a,'Vega de Acá':0x566c53,'Cortijo Grande':0x556f62,
    'Oliveros':0x436575,'Universidad':0x235483,'El Puche':0x6a614d,
    'Altamira':0x474e59,'La Loma':0x574b47}
})){
  for(const [name,paint] of Object.entries(colors))finishes.set(name,{family,paint})
}
export const streetFinish=(x,z)=>finishes.get(district(x,z))

const cream=0xf5ebd7
export const seatHeight=.46
// Distancias desde el pedestal. La taza se apoya en el plato de su lado.
export const cafeTable=Object.freeze({chair:.758,x:.159,z:.192,surface:.766,plate:.023,
  width:.807,depth:.832,thickness:.084,sole:-.414})
function nameplate(m,name,y,z,paint){
  const w=Math.min(1.326,.296+.064*name.length)
  m.box(0,y,z,w,.186,.021,cream,M.metal)
  m.box(0,y,z+.012,w-.026,.16,.008,paint,M.plain)
  for(const s of [-1,1])m.box(s*(w/2-.055),y,z+.017,.019,.019,.006,0xeccd80,M.metal)
  letters(m,name,[0,y,z+.021],[1,0],w-.157,.133,0xfffcf4)
}

export function bench(m,finish,detail,name){
  const {family,paint}=finish,tiles=family==='azulejo',sea=family==='costa',old=family==='forja'
  const wood=old?0x95562e:sea?0xc19764:0xaf7246
  const h=seatHeight
  if(!detail){
    m.box(0,h-.05,0,1.9,.1,.51,tiles?cream:wood)
    m.box(0,.745,.268,1.9,.379,.073,tiles?paint:wood)
    for(const s of [-1,1])m.box(.68*s,.19,0,.105,.405,.41,paint)
    return
  }
  if(tiles){
    m.box(0,h-.077,0,1.89,.154,.55,cream,M.marble)
    m.box(0,.685,.24,1.89,.471,.112,cream,M.marble)
    for(const s of [-1,1])m.box(.729*s,.137,0,.212,.431,.474,cream,M.plaster)
    for(const y of [.404,.51,.857])m.box(0,y,y<h?-.278:.18,1.88,.037,.014,paint,M.porcelain)
    for(const y of [.495,.872])m.box(0,y,.296,1.88,.044,.016,paint,M.porcelain)
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.181
      m.quad([x-.088,.684,.178],[x,.551,.178],[x+.088,.684,.178],[x,.817,.178],paint,M.porcelain)
      m.quad([x-.046,.684,.174],[x,.637,.174],[x+.046,.684,.174],[x,.731,.174],i%2?cream:0xe9a332)
      m.quad([x-.088,.684,.302],[x,.818,.302],[x+.088,.684,.302],[x,.55,.302],paint,M.porcelain)
      m.quad([x-.044,.684,.305],[x,.742,.305],[x+.044,.684,.305],[x,.626,.305],i%2?cream:0xe9a332,M.porcelain)
    }
    if(name)nameplate(m,name,.684,.316,paint)
    return
  }
  for(let i=0;i<4;i++)m.box(0,h-.029,-.189+.124*i,1.885,.058,.111,tint(wood,1-.06*(i%3)),M.iroko)
  m.at(pose(0,h,.199,0,.17),()=>{
    for(let j=0;j<3;j++)m.box(0,.136+j*.137,0,1.885,.111,.048,sea&&j===1?cream:wood,M.iroko)
    if(name)nameplate(m,name,.273,.035,paint)
  })
  for(const s of [-1,1]){
    const x=s*.712
    const rail=(a,b,r=.037)=>m.tube([x,...a],[x,...b],r,r,paint,M.metal,6,false)
    rail([.368,.218],[.875,.304])
    m.box(x,.381,0,.076,.061,.498,paint,M.metal)
    if(old){
      for(const end of [-1,1]){
        rail([-.077,.228*end],[.373,.105*end])
        m.box(x,.018,.217*end,.112,.053,.138,paint,M.metal)
      }
      rail([.388,-.186],[.643,-.172],.027)
      rail([.643,-.172],[.668,.257],.027)
    }else if(sea){
      m.box(x,.159,0,.149,.46,.434,cream,M.marble)
      m.box(x,.235,0,.158,.058,.442,paint,M.metal)
    }else{
      rail([-.082,-.093],[.37,.092],.063)
      m.box(x,.013,0,.172,.037,.457,paint,M.metal)
    }
  }
}

export function lantern(m,h,{family,paint}){
  if(family==='forja' || family==='azulejo'){
    m.post(0,h-.692,0,.223,.171,paint,M.metal,8,.096)
    m.post(0,h-.488,0,.073,.181,paint,M.metal,8,.231)
    m.post(0,h-.415,0,.513,.186,0xffe6b3,M.lamp,6,.274)
    m.post(0,h+.094,0,.224,.375,paint,M.metal,6,.071)
    m.post(0,h+.314,0,.143,.075,paint,M.metal,6,.018)
    for(let i=0;i<6;i++)m.at(pose(0,h,0,i*Math.PI/3),()=>{
      m.tube([0,-.427,.19],[0,.105,.28],.022,.026,paint,M.metal,4,false)
    })
  }else if(family==='costa'){
    m.post(0,h-.48,0,.382,.161,0xffefcd,M.lamp,10,.309)
    m.post(0,h-.106,0,.141,.434,cream,M.metal,12,.23)
    m.post(0,h+.025,0,.077,.264,paint,M.metal,12,.103)
    for(const s of [-1,1])m.tube([0,h-.75,0],[.348*s,h-.093,0],.033,.019,paint,M.metal,5)
  }else{
    m.post(0,h-.315,0,.189,.154,paint,M.metal,6,.321)
    m.post(0,h-.134,0,.084,.359,0xffefdc,M.lamp,8,.432)
    m.post(0,h-.054,0,.107,.452,paint,M.metal,8,.327)
  }
}

// Mantener el foco a 1,61 m del poste, en la posición que ilumina la calzada.
export function avenueLight(m,h,{family,paint},detail){
  const tube=(a,b,r=.049)=>m.tube([0,...a],[0,...b],r,r,paint,M.metal,5,false)
  if(detail && family==='forja'){
    tube([h+.12,0],[h+.681,-.831])
    tube([h+.681,-.831],[h+.616,-1.61])
    tube([h-.64,0],[h+.632,-1.111],.035)
    m.post(0,h+.153,-1.61,.304,.154,0xffe6b3,M.lamp,7,.241)
    m.post(0,h+.443,-1.61,.193,.321,paint,M.metal,7,.096)
    m.post(0,h+.622,-1.61,.167,.081,paint,M.metal,6,.019)
    m.post(0,.691,0,.137,.166,paint,M.metal,7,.115)
    return
  }
  if(detail && family==='costa'){
    tube([h-.55,0],[h+.18,-.512],.066)
    tube([h+.18,-.512],[h+.393,-1.485])
    m.post(0,h+.24,-1.61,.129,.288,0xffefcd,M.lamp,8,.443)
    m.post(0,h+.362,-1.61,.164,.475,paint,M.metal,8,.173)
    return
  }
  tube([h,0],[h+.38,-1.48],.059)
  m.box(0,h+.349,-1.61,.39,.135,.89,paint,M.metal)
  m.box(0,h+.26,-1.61,.344,.073,.701,0xffebbe,M.lamp)
  if(!detail)return
  if(family==='azulejo'){
    tube([h-.762,0],[h+.293,-1.11],.036)
    m.post(0,.694,0,.131,.149,cream,M.porcelain,7)
    m.post(0,.822,0,.074,.145,paint,M.metal,7,.114)
  }else{
    m.box(0,h+.482,-1.362,.309,.116,.658,0x596567,M.metal)
    m.post(0,h-.23,0,.416,.083,0x8c9798,M.metal,6)
  }
}
