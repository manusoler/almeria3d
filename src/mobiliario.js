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

export function papelera(m,verde=0x256450,metal=0x314849){
  m.post(0,-.183,0,.541,.067,metal,M.metal,7)
  m.post(0,.239,0,.654,.222,verde,M.metal,10,.281)
  m.post(0,.86,0,.064,.305,metal,M.metal,10)
  m.post(0,.923,0,.019,.24,0x20271e,M.rubber,10)
  m.post(0,.722,0,.037,.281,0xddcfa0,M.plaster,10)
}

// Mismos postes y banco que la marquesina normal, con un lateral
// para el plano de líneas y un cerramiento de vidrio de canto oscuro.
export function marquesinaCentro(m,obj){
  const acero=0x303a38
  for(const z of [1,3.12]){
    m.box(1.28,1.174,z,.096,2.638,.114,acero,M.metal)
    m.box(1.28,.071,z,.197,.159,.211,acero,M.metal)
    m.box(1.019,.41,z,.599,.084,.085,acero,M.metal)
  }
  m.box(1.285,1.394,2.065,.044,1.768,2.011,0x5a6869,M.glass)
  for(const h of [.523,1.19,2.314])m.box(1.27,h,2.061,.076,.057,2.114,acero,M.metal)
  m.box(.94,2.534,2.04,1.511,.094,3.534,acero,M.metal)
  m.box(.203,2.461,2.04,.081,.196,3.542,acero,M.metal)
  m.box(.207,2.354,2.04,.093,.028,3.552,0x78a9ad,M.metal)
  letters(m,obj.stopName,[.148,2.458,2.04],[0,1],2.996,.197,cream)
  m.box(.946,.493,2.046,.587,.114,2.287,acero,M.metal)
  m.box(.915,1.307,3.486,1.019,2.242,.119,acero,M.metal)
  for(const s of [-1,1]){
    m.box(.914,1.384,3.486+s*.072,.861,1.786,.029,cream,M.metal)
    letters(m,'SURBUS',[.913,2.108,3.486+s*.102],[s,0],.766,.157,acero)
    for(let i=0;i<5;i++){
      const x=.618+i*.149,y=1.327+i*.108
      m.box(x,y,3.486+s*.092,.022,.89+i*.098,.013,i%2?0x397d83:0xad2924,M.metal)
      for(let j=0;j<4;j++)m.box(x,y-.371+j*.234,3.486+s*.106,.061,.061,.018,acero,M.metal)
    }
  }
}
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
  if(family==='oliveros'){
    // Un asiento de chapa plegada en el centro del banco corrido.
    m.box(0,.134,0,1.917,.553,.52,0x292a2c,M.metal)
    m.box(0,h-.23,0,1.978,.441,.567,0x333237,M.metal)
    m.box(0,h-.015,-.014,.836,.034,.588,paint,M.metal)
    m.box(0,h-.132,-.302,.836,.267,.026,paint,M.metal)
    m.at(pose(0,h,.226,0,.19),()=>m.box(0,.192,0,.78,.418,.034,paint,M.metal))
    if(detail)for(const s of [-1,1]){
      const x=.375*s
      m.box(x,h+.197,-.012,.025,.025,.532,0x874936,M.metal)
      m.box(x,h+.104,-.256,.026,.207,.026,0x874936,M.metal)
    }
    return
  }
  if(family==='prefabricado'){
    m.box(0,h-.084,0,1.976,.169,.579,cream,M.marble)
    m.box(0,h*.5-.174,0,1.82,h+.017,.483,paint,M.ashlar)
    if(detail)for(const y of [.054,h-.175])m.box(0,y,0,1.853,.021,.5,0x89796d,M.marble)
    return
  }
  if(family==='reyes'){
    m.box(0,h-.049,0,1.922,.098,.512,paint,M.metal)
    if(detail){
      for(let i=0;i<5;i++)m.box(0,h-.015,(i-2)*.098,1.904,.055,.089,0x965237,M.iroko)
    }else m.box(0,h-.011,0,1.902,.044,.48,wood,M.iroko)
    for(const s of [-1,1])m.box(.694*s,.184,0,.074,.474,.432,paint,M.metal)
    for(const x of [-.817,-.136])
      m.tube([x,h-.092,.176],[x,h+.29,.252],.03,.03,paint,M.metal,6)
    m.tube([-.879,h+.28,.249],[-.074,h+.28,.249],.069,.069,paint,M.chrome,9)
    return
  }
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
  if(family==='rambla'){
    m.box(0,h-.151,0,1.64,.077,.092,paint,M.metal)
    for(const s of [-1,1]){
      m.post(.796*s,h-.254,0,.187,.395,paint,M.metal,10,.21)
      m.post(.796*s,h-.319,0,.078,.335,0xffefd7,M.lamp,10,.382)
    }
  }else if(family==='forja' || family==='azulejo'){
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
  if(family==='rambla'){
    tube([h-.634,0],[h+.436,-1.582])
    m.post(0,h-.12,0,1.161,.046,paint,M.metal,6,.034)
    m.post(0,h+.277,-1.61,.193,.431,paint,M.metal,10,.204)
    m.post(0,h+.216,-1.61,.073,.308,0xffefd7,M.lamp,9,.351)
    return
  }
  if(family==='leonardo'){
    // Pescante corto de la plataforma de San Leonardo.
    tube([h-.268,0],[h-.116,-1.486],.075)
    tube([h-.614,0],[h-.116,-1.157],.033)
    tube([h-.119,-1.442],[h-.415,-1.442],.043)
    m.post(0,h-.471,-1.442,.159,.418,paint,M.metal,detail?14:7,.156)
    m.post(0,h-.502,-1.442,.044,.348,0xffefd7,M.lamp,detail?14:7,.417)
    return
  }
  if(family==='orbera'){
    for(const s of [-1,1]){
      tube([h-.038,0],[h+.218,1.595*s])
      m.ellipsoid(0,h+.264,1.61*s,.293,.123,.458,paint,M.metal,detail?9:5,3)
      m.ellipsoid(0,h+.172,1.61*s,.254,.067,.381,0xffefd7,M.lamp,detail?8:5,3)
    }
    return
  }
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
