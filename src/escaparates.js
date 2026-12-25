import { M, tint } from './mesh.js'
import { pose, random } from './math.js'
import { letters } from './lettering.js'
import { liftDoors } from './parking-hall.js'
import { rise } from './pasarelas.js'

const ivory=0xf2eee6,iron=0x232527,bronze=0xad8a52,glass=0x4d6371,oak=0xba8552
const colors=[0xf6e6c6,0x405a74,0x99473c,0x728149,0xc0ad9a,0x374245,0xc57949,0x383c70,0xb7bca9]
// Directory names identify a selection of shop fronts. The division into
// bays, the clothes, the displays and their arrangement are illustrative.
const shops=[
  [
    ['RITUALS',2],['DÉCIMAS',1],null,['MANGO',0],['ALCAMPO',4,0xc12434],
    ['ALCAMPO',4,0xc12434],['ALCAMPO',4,0xc12434],['ALCAMPO',4,0xc12434],['ALCAMPO',4,0xc12434],['PANDORA',2],
    ['CORTEFIEL',3],['TOUS',2],['BOSTON',3],['MARYPAZ',1],['MANGO TEEN',0],['MISAKO',2]
  ],[
    ['GAME',1,0x832386],['NORMAL',2,0x258475],['MAYORAL',0],['JACK & JONES',3],['NEW ERA',1],
    ['SPRINGFIELD',3],['PARFOIS',2],['C&A',0,0x1d4271],['BLANES',1],['DESIGUAL',0],
    ['GUESS',0],['ÓPTICA 2000',2,0x1b797a],['LEVI’S',3,0xb3232f],['SILBON',3],['HALFPRICE',1,0xb42530],['BIJOU BRIGITTE',2]
  ]
]
const food=[['100 MONTADITOS',5,0x442f27],['BURGER KING',5,0xae3020],['BELROS',2,0xdf2730],['FOSTER’S HOLLYWOOD',5,0x1e2839],
  ['CAFÉ SIRUN',5,0x483a30],['DUNKIN’',5,0xd94766],['BRASAYLEÑA',5,0x572a22],['CINE',2,0x204373]]

export function dressForm(m,col,trousers){
  const bone=0xddd8cf,shoe=0x363330
  m.post(0,0,0,.066,.247,iron,M.metal,10)
  m.post(0,.067,0,.273,.022,iron,M.metal,6)
  for(const s of [-1,1]){
    const x=s*.112
    const z=s*.115
    m.tube([x,.129,z],[x,.551,z*.63],.055,.084,trousers,M.cloth,7)
    m.tube([x,.549,z*.63],[x*.735,.94,0],.089,.108,trousers,M.cloth,7)
    m.ellipsoid(x,.123,z+.064,.076,.083,.167,shoe,M.rubber,7,4)
    m.tube([s*.181,1.399,0],[s*.263,1.179,.053],.094,.068,col,M.cloth,8)
    m.tube([s*.263,1.179,.053],[s*.217,.954,.155],.064,.05,bone,M.plaster,7)
    m.ellipsoid(s*.205,.911,.158,.046,.083,.061,bone,M.plaster,8,4)
  }
  m.post(0,.965,0,.433,.168,col,M.cloth,10,.207)
  m.ellipsoid(0,1.371,0,.249,.143,.143,col,M.cloth,10,5)
  m.ellipsoid(0,.965,0,.212,.111,.134,trousers,M.cloth,8,4)
  m.post(0,1.465,0,.124,.066,bone,M.plaster,8)
  m.ellipsoid(0,1.675,.006,.097,.139,.108,bone,M.plaster,8,6)
}

function merchandise(m,i,style,rng){
  const top=style===2?bronze:style===3?0x5e4331:style===1?iron:oak
  for(const s of [-1,1]){
    const x=3.12*s
    if(style===0 || style===3){
      m.box(x,.169,-.99,2.273,.325,1.32,top,M.iroko)
      m.at(pose(x,.345,-.956,s*.347),()=>dressForm(m,colors[(i+2+s)%9],colors[(i+5)%9]))
      for(let j=0;j<7;j++){
        m.box(x+.736*s,.363+.067*j,-.806,.478+rng()*.046,.068,.604,colors[(i+j)%9],M.cloth)
      }
    }else{
      m.box(x,1.245,-1.257,2.227,2.493,.19,style===2?ivory:iron,M.plaster)
      for(let k=0;k<4;k++){
        const y=k*.479+.372
        m.box(x,y,-.985,2.217,.071,.604,top,M.metal)
        m.box(x,y-.037,-.74,2.196,.024,.044,0xffd690,M.light)
        for(let j=-2;j<=2;j++){
          const u=x+j*.403
          const color=colors[(i+j+3+k)%9]
          if(style===2){
            const h=.14+.148*rng()
            m.box(u,y+h*.5+.041,-.96,.14,h,.11,color,M.body)
            m.post(u,y+h+.035,-.96,.065,.044,bronze,M.chrome,5)
          }else{
            m.ellipsoid(u,y+.142,-.976,.181,.076,.089,color,M.cloth,6,3)
            m.box(u-.095,y+.184,-.976,.151,.117,.171,color,M.cloth)
            m.box(u,y+.065,-.976,.355,.043,.175,ivory,M.rubber)
          }
        }
      }
    }
  }
}

function counter(m,name){
  m.box(0,1.976,-4.182,9.834,4.14,.239,0x4f3932,M.brick)
  m.box(0,.546,-1.278,6.99,1.127,.918,0xc69b6b,M.iroko)
  m.box(0,1.143,-1.271,7.127,.084,1.02,iron,M.marble)
  m.box(0,.991,-.819,6.877,.035,.086,0xffbc75,M.light)
  for(let i=-2;i<=2;i++){
    const u=i*1.448
    m.box(u,2.459,-3.967,1.339,.971,.133,0x27232a,M.metal)
    for(const s of [-1,1]){
      m.ellipsoid(u-.206,2.513+s*.116,-3.816,.334,.059,.03,0xffc270,M.plaster,8,4)
    }
    m.ellipsoid(u-.202,2.513,-3.799,.328,.079,.03,0xa54a2b,M.plaster,8,4)
    letters(m,String(i+7)+',95',[u+.379,2.53,-3.779],[1,0],.411,.214,0xffcb71,null,M.backlit)
    letters(m,'MENÚ '+(i+3),[u,2.123,-3.771],[1,0],1.228,.154,ivory)
    m.post(u,1.187,-1.252,.22,.076,i===0?0xc2282b:ivory,M.plaster,7,.096)
    m.post(u,1.402,-1.252,.036,.096,ivory,M.plaster,7)
  }
  letters(m,name,[0,.582,-.777],[1,0],6.34,.674,iron)
}

function shop(m,brand,index){
  const [name,style,paint=iron]=brand
  const rng=random(index+9192),floor=index%3?0xcebc9d:0x9a8b7b
  m.box(0,3.669,-.096,9.884,.919,.296,paint,M.metal)
  m.floor(0,.037,-2.116,9.875,4.341,floor,M.iroko,[0,0,3.4,1.45])
  m.box(0,4.139,-2.149,9.941,.101,4.341,ivory,M.plaster)
  if(style!==4 || index===5){
    letters(m,name,[0,3.672,.074],[1,0],8.948,.832,ivory,null,M.backlit)
  }
  if(style===5)counter(m,name)
  else {
    const row=style===4?0:style
    const top=style===4?.011:row*.25+.003,bot=style===4?.993:row*.25+.247
    m.quad([-4.967,.018,-4.11],[4.967,.018,-4.11],[4.967,4.106,-4.11],[-4.967,4.106,-4.11],
      0xffffff,style===4?M.goods:M.retail,[index%2?0:1,top,index%2?1:0,bot])
    if(style===4){
      m.box(0,.517,-1.403,4.66,1.025,1.123,0xd42e35,M.metal)
      m.box(0,1.066,-1.406,4.764,.136,1.164,iron,M.metal)
      m.box(-1.345,1.412,-1.347,.67,.514,.074,glass,M.window)
      m.post(.78,0,-1.845,2.443,.051,iron,M.metal)
      m.box(.78,2.63,-1.845,.721,.631,.71,0xb91d27,M.metal)
      letters(m,String(index*3),[.78,2.63,-1.472],[1,0],.657,.486,ivory)
    }else merchandise(m,index,style,rng)
  }
  for(const s of [-1,1]){
    m.box(4.895*s,2.228,-2.139,.182,4.428,4.388,0xddd3c1,M.plaster)
    m.box(s*4.841,2.027,-.085,.134,4.073,.305,paint,M.metal)
    if(style<4){
      m.box(s*1.387,1.627,0,.071,3.255,.122,iron,M.metal)
      m.box(s*3.097,.157,.021,3.414,.244,.114,paint,M.metal)
      m.box(s*3.115,3.172,.057,3.52,.04,.063,0xffe6c8,M.light)
      m.box(s*3.08,1.637,.019,.023,3.228,.067,silver,M.metal)
      m.box(s*2.293,.331,.029,.422,.223,.018,ivory,M.plaster)
      letters(m,'OFERTA',[s*2.293,.341,.043],[1,0],.395,.108,0xaa3632)
    }
    for(const j of [1,2,3])m.post(s*j*1.318,3.121,-.399,.092,.084,0xffefcf,M.light,7)
  }
}

const silver=0xd6d2c8
export function vitrines(m,r){
  const stride=9.874
  for(const [row,s] of [[0,-1],[1,1]]){
    const x=s*11.286,turn=Math.PI*.5*s
    for(let i=0;i<16;i++){
      const v=79.042-(i+.5)*stride
      const shopfront=shops[row][i]
      if(!shopfront){
        for(const level of [0,1]){
          m.at(pose(x,level*rise,v,turn),()=>{
            m.box(0,2.387,-.093,9.876,4.841,.324,0x175e9f,M.plaster)
            m.at(pose(0,0,-2.636),()=>liftDoors(m,level))
            m.box(0,4.126,.064,8.781,.055,.116,0xeff4ff,M.light)
          })
        }
        r.storey=null
        r.block(13.661*s,v,5.013,stride,9.96)
        continue
      }
      m.at(pose(x,0,v,turn),()=>shop(m,shopfront,row*16+i))
      if(i>=12 || i===3 || i===4 || i===5){
        const offer=food[(i+row*4)%food.length]
        m.at(pose(x,rise,v,turn),()=>shop(m,offer,i+46+row*7))
      }else{
        m.at(pose(x,rise+2.319,v,turn),()=>{
          m.box(0,0,-.116,9.87,4.629,.26,0xe5e3d8,M.plaster)
          m.box(0,0,.033,9.705,3.621,.082,0x889c9b,M.window)
          for(let j=-3;j<=3;j++)m.box(j*1.307,0,.094,.1,3.793,.086,silver,M.metal)
          m.box(0,.594,.108,9.87,.046,.076,ivory,M.metal)
        })
      }
      r.storey=0
      r.block(s*17.96,v,4.967,stride,4.571)
      r.block(s*13.369,v+stride*.5,4.299,.181,4.41)
      if(shopfront[1]===4){
        r.block(12.721*s,v,1.24,4.791,1.146)
      }else for(const k of [-1,1]){
        r.block(s*11.957,v+k*3.15,1.596,3.621,3.157)
      }
    }
  }
  // El tabique del último local no lleva otro escaparate detrás.
  r.storey=0
  for(const s of [-1,1])r.block(s*13.425,79.042-16*stride,4.388,.27,4.45)
  r.storey=rise
  for(const s of [-1,1])r.block(s*16.51,0,10.43,158.2,5.08)
  r.storey=null
}
