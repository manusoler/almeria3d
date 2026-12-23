import { bikeRack } from './bicycle.js'
import { rackModel } from './aparcabicis.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { pose, TAU } from './math.js'
import { M, UP } from './mesh.js'
import { paving, ribbon, surface } from './suelo.js'
import { crown } from './landscape.js'

const albero=0xf5b639,ocre=0xc67c2b,cal=0xfff4da,barro=0xaa4926
const tabaco=0x6a2b1f,pizarra=0x233d44,aluminio=0xcacbcc,suelo=.029

function grille(m,x,y,z,w,h,door=false){
  m.box(x,y,z,w+.152,h+.143,.127,ocre,M.plaster)
  m.box(x,y,z+.04,w,h,.119,door?tabaco:0xd9c8a9,M.plaster)
  m.box(x,y,z+.109,w-.106,h-.124,.033,door?0x31464b:0x758289,M.glass)
  const n=Math.ceil(w/.121)
  for(let i=0;i<=n;i++)m.box(x+w*(i/n-.5),y,z+.14,.023,h,.039,tabaco,M.metal)
  for(const s of [-1,1])m.box(x,y+s*(h/2-.138),z+.138,w+.035,.042,.053,tabaco,M.metal)
  if(door){
    m.box(x,y,z+.147,.084,h,.052,tabaco,M.metal)
    for(const s of [-1,1])m.box(x+s*.128,y-.172,z+.188,.027,.441,.048,aluminio,M.chrome)
  }else m.box(x,y-h/2,z+.065,w+.087,.059,.287,cal,M.marble)
}

function vine(m,x,z,a,seed){
  m.at(pose(x,0,z,a),()=>{
    for(let i=0;i<5;i++){
      const dx=(i-2)*.753,h=2.406+.69*Math.cos(i*2.761+seed)
      const trunk=[dx*.39,1.628,.134],end=[dx,h+.49,.28]
      m.tube([0,-.183,.269],trunk,.063,.048,0x714423,M.bark,5)
      m.tube(trunk,end,.048,.019,0x684528,M.bark,5)
      crown(m,dx,h,.348,.826,.914,.607,seed+i,0xa0bf6b)
      for(let j=0;j<7;j++){
        const t=i*1.6+j*2.41
        m.ellipsoid(dx+.631*Math.sin(t),h+.517*Math.cos(t),.824-.22*Math.sin(t*2),
          .131,.111+j*.012,.16,j%2?0xd62768:0xcc356e,M.plain,6,3)
      }
    }
  })
}

// Dos cuerpos de una planta y portal retranqueado. El testero semicircular
// se abre al paseo, mientras que el ala oblicua sigue el límite de la plaza.
function civicHouse({m,rect,volume}){
  const front=5.478,centre=-7.971,r=3.246
  const curve=t=>[centre+r*Math.cos(t),front-r*Math.sin(t)]
  const outer=Array.from({length:22},(_,i)=>curve(Math.PI*i/21))
  const shape=[[-.823,0],[7.087,0],[17.064,15.038],[12.443,19.178],[2.819,11.878],
    [centre-r,11.878],...outer.reverse(),[-.823,front]]
  volume(shape,-1,3.966,albero,M.plaster,0xc89055)
  m.box(-7.321,5.037,8.1,7.127,2.184,6.273,albero,M.plaster)
  m.box(-7.321,6.141,8.1,7.186,.066,6.341,0xe8a753,M.plaster)
  m.box(-5.4,6.571,8.73,2.665,.812,1.518,cal,M.metal)
  for(let i=0;i<6;i++)m.box(-5.4,6.347+i*.092,7.951,2.37,.034,.05,pizarra,M.metal)
  m.at(pose(-7.313,0,4.963,Math.PI),()=>{
    grille(m,.059,5.059,0,.68,1.437,true)
    m.box(-2.162,5.617,.073,1.887,.49,.108,cal,M.metal)
    letters(m,'NUEVA ANDALUCÍA',[-2.162,5.618,.139],[1,0],1.698,.195,tabaco)
  })
  // Las letras son visibles desde la parada de la avenida y la estatua.
  m.at(pose(-4.628,0,1.632,Math.PI),()=>{
    m.box(-.764,3.044,-1.534,5.738,.18,2.988,ocre,M.plaster)
    m.box(0,3.21,0,7.592,.555,.33,albero,M.plaster)
    letters(m,'A.V.V. NUEVA ANDALUCÍA',[0,3.204,.191],[1,0],7.22,.49,cal,null,M.backlit)
    for(const i of [-1,1])m.box(1.005*i,2.955,-1.212,.644,.043,.194,cal,M.lamp)
  })
  m.at(pose(-2.737,0,front,Math.PI),()=>{
    grille(m,.028,1.302,0,2.311,2.49,true)
    for(const s of [-1,1]){
      m.post(1.387*s,-.106,.324,2.771,.073,barro,M.metal,9)
      m.ellipsoid(s*1.438,2.518,.149,.143,.143,.159,cal,M.lamp,8,5)
    }
  })
  m.at(pose(-.819,0,2.647,Math.PI/2),()=>{
    grille(m,-.918,1.25,0,1.431,2.401,true)
    m.box(1.105,1.748,.066,1.01,1.234,.105,cal,M.porcelain)
    for(let j=0;j<6;j++)m.box(1.113,2.15-.142*j,.128,.817,.042,.022,j?tabaco:barro)
  })
  m.at(pose(3.127,0,0,Math.PI),()=>{
    for(const x of [-1.903,1.932])grille(m,x,1.857,0,2.946,1.147)
  })
  const a=Math.atan2(15.038,17.064-7.087)
  m.at(pose(12.075,0,7.519,a+Math.PI),()=>{
    for(let i=-2;i<=2;i++)grille(m,i*3.139,1.873,0,1.965,1.522)
  })
  m.at(pose(14.754,0,17.108,-.731),()=>{
    m.box(0,2.41,.054,3.645,.812,.127,barro,M.plaster)
    letters(m,'CENTRO VECINAL',[0,2.586,.129],[1,0],3.462,.296)
    letters(m,'NUEVA ANDALUCÍA',[0,2.255,.129],[1,0],3.475,.302)
  })
  m.at(pose(-11.217,0,8.657,Math.PI/2),()=>{
    grille(m,-1.233,1.746,0,1.51,2.712)
    grille(m,1.61,1.796,0,1.433,1.963)
    grille(m,-.552,5.125,-.324,.586,.797)
  })
  // Banco corrido de ladrillo alrededor del cilindro.
  for(let i=0;i<18;i++){
    const p=(j,d,y)=>{
      const t=.29+(j/18)*(Math.PI-.29)
      return [centre+(r+d)*Math.cos(t),y,front-(r+d)*Math.sin(t)]
    }
    m.quad(p(i,.557,-.076),p(i+1,.557,-.076),p(i+1,.557,.438),p(i,.557,.438),0xb95938,M.brick)
    m.quad(p(i,.58,.45),p(i+1,.58,.45),p(i+1,-.04,.45),p(i,-.04,.45),cal,M.marble,undefined,UP)
    const [x,,z]=p(i+.5,.246,0)
    rect(x,z,.633,.614,.467,-.29-(i+.5)*(Math.PI-.29)/18)
  }
  vine(m,6.971,-.295,Math.PI,4)
  vine(m,13.104,7.986,a+Math.PI,7)
  vine(m,-11.552,10.651,Math.PI/2,1)
  m.post(-4.937,.027,.953,.994,.213,0x355653,M.metal,12)
  m.post(-4.937,1.012,.953,.106,.23,0x133244,M.metal,12)
  rect(-4.937,.953,.48,.48,1.15)
}

export function civicCentre(world,plan){
  const [x,z,a]=plan.hub,{land}=world.city
  land.platform(x,z,12.77,12.76,a,5.18,land.base(x,z-5.73))
  forecourt(world,plan.hub,civicHouse,31,502)
}

// Interpretación del homenaje a las madres. Un solo grupo de bronce
// sobre un banco de piedra con la luz del paseo a su lado.
function vida(m){
  const bronze=0x5b483a,patina=0x4b5149
  const limb=(from,to,r,d=r,c=bronze)=>m.tube(from,to,r,d,c,M.metal,10)
  const head=(x,y,z,s,a)=>{
    m.at(pose(x,y,z,a),()=>{
      m.ellipsoid(0,0,0,.104*s,.139*s,.119*s,bronze,M.metal,17,10)
      m.ellipsoid(0,.058*s,.024*s,.116*s,.107*s,.131*s,patina,M.metal,15,8)
      m.ellipsoid(0,-.021*s,-.112*s,.022*s,.033*s,.024*s,bronze,M.metal,8,5)
      for(const i of [-1,1])m.ellipsoid(i*.096*s,-.012*s,0,.022*s,.035*s,.031*s,bronze,M.metal,8,5)
    })
  }
  m.box(0,.276,0,1.617,.574,.874,0xcbac83,M.marble)
  m.box(0,.543,0,1.659,.057,.917,0xeed6aa,M.marble)
  m.at(pose(-.443,.313,-.448,Math.PI),()=>{
    m.box(0,0,0,.491,.24,.029,patina,M.metal)
    letters(m,'VIDA',[0,0,.023],[1,0],.367,.122,cal)
  })
  m.at(pose(.113,0,-.217,-.251),()=>{
    m.loft([[.554,.235,.192],[.644,.25,.226],[.861,.147,.129,0,-.025],
      [1.029,.208,.126,0,-.048],[1.146,.21,.091,0,-.067],[1.194,.072,.076,0,-.079]],patina,M.metal,18)
    limb([0,1.117,-.061],[0,1.287,-.109],.071)
    head(-.026,1.364,-.102,1,-.46)
    m.ellipsoid(.016,1.401,.037,.075,.082,.07,patina,M.metal,10,7)
    for(const k of [-1,1]){
      const knee=[k*.074,.596,-.426],ankle=[k*.073,.093,-.378]
      limb([k*.107,.676,.01],knee,.139,.108,patina)
      limb(knee,ankle,.079,.045)
      m.ellipsoid(knee[0],.629,-.402,.096,.096,.118,patina,M.metal,12,6)
      m.ellipsoid(ankle[0],.057,-.437,.061,.061,.116,bronze,M.metal,9,6)
      const shoulder=[k*.183,1.093,-.066],elbow=[k*.246,.839,-.179]
      const palm=k<0?[-.349,.786,-.443]:[.077,.735,-.392]
      m.ellipsoid(...shoulder,.083,.086,.091,patina,M.metal,9,6)
      limb(shoulder,elbow,.073,.055)
      limb(elbow,palm,.056,.037)
      m.ellipsoid(...palm,.057,.038,.071,bronze,M.metal,9,6)
    }
  })
  m.at(pose(-.435,.005,-.677,2.184),()=>{
    for(const k of [-1,1]){
      limb([k*.072,.064,0],[k*.051,.403,.016],.035,.059)
      m.ellipsoid(k*.072,.044,-.039,.044,.048,.095,bronze,M.metal,10,6)
      limb([k*.108,.633,0],[k*.142,.644,-.19],.047,.031)
      limb([k*.142,.644,-.19],[k*.095,.717,-.293],.035,.027)
    }
    m.loft([[.339,.127,.097],[.488,.118,.089],[.664,.153,.102],[.721,.041,.045]],patina,M.metal,14)
    head(0,.823,.019,.88,0)
  })
}

function plaza(site){
  const {m,city,on,at,prop,rect,tree,p}=site
  const edge=[[-19,-16.8],[13,-20.4],[18.68,-17],[18.68,16],[-19,15.2]]
  paving(site,edge,0xe7d2b5,M.paving,suelo,3.98,[],1.32)
  surface(site,edge,suelo)
  for(const [x,z,r] of [[-2.408,-5.75,3.26],[-1.383,-5.721,6.17],[-1.014,-4.31,7.853]]){
    const band=Array.from({length:62},(_,i)=>[x+r*Math.cos(i*TAU/62),z+r*Math.sin(i*TAU/62)])
    ribbon(site,band,.24,0x966652,M.paving,suelo+.023,true)
  }
  at(-2.408,-5.75,.763,()=>m.at(pose(0,suelo+.02,0),()=>vida(m)))
  rect(-2.408,-5.75,1.741,1.012,1.534,.763)
  prop(-2.289,-6.59,.297,.849)
  // Una luminaria de fuste cónico, dos aros y difusor de cristal.
  at(-4.364,-6.41,0,()=>{
    m.loft([[-.12,.315,.315],[.161,.314,.314],[.218,.218,.218],[.661,.166,.166],
      [.765,.086,.086],[4.574,.053,.053],[4.745,.182,.182]],pizarra,M.metal,12)
    m.post(0,4.729,0,.47,.241,0xffe6aa,M.lamp,12,.426)
    m.post(0,5.193,0,.154,.516,pizarra,M.metal,16,.21)
    for(let i=0;i<5;i++){
      const c=Math.cos(TAU*i/5),s=Math.sin(TAU*i/5)
      m.tube([.243*c,4.671,.243*s],[.44*c,5.224,.44*s],.021,.022,pizarra,M.metal,6)
    }
  })
  prop(-4.364,-6.41,.231,5.34)
  for(const [u,v] of [[-17,-12.591],[-15.483,-4.31],[-16.44,10.367],[11.643,-14.53],[14.58,-7.53],[8.216,12.673],[-11.3,-13.31]]){
    const o=tree(u,v,'tree',7.2+site.rng()*2.68)
    if(!o)continue
    at(u,v,0,()=>{
      m.floor(0,suelo+.022,0,2.321,2.321,0x907359,M.dirt)
      for(const z of [-1,1])m.box(0,suelo+.024,z*1.14,2.343,.087,.107,cal,M.marble)
      for(const x of [-1,1])m.box(x*1.14,suelo+.024,0,.107,.087,2.343,cal,M.marble)
    })
  }
  for(const [u,v,a] of [[-13.715,-4.16,-Math.PI/2],[-13.715,-1.379,-Math.PI/2],[8.57,-13.742,0],
    [12.634,-7.795,Math.PI/2],[12.634,-5.186,Math.PI/2]])tree(u,v,'bench',1.8,a)
  m.at(pose(...on(-9.861,-9.6),.559),()=>{
    m.box(0,.57,0,4.592,1.151,.253,0x225d6e,M.porcelain)
    m.box(0,1.147,0,4.684,.069,.294,cal,M.marble)
    for(const s of [-1,1]){
      letters(m,'PLAZA DE NUEVA ANDALUCÍA',[0,.701,s*.136],[s,0],4.342,.337,cal)
      letters(m,'ALMERÍA',[0,.308,s*.136],[s,0],2.373,.245,0xffd385)
    }
  })
  rect(-9.861,-9.6,4.592,.29,1.16,.559)
  if(!city.survey){
    const add=bikeRack(city,'Plaza de Nueva Andalucía')
    for(let i=0;i<4;i++){
      const spot=p(i*.942+.742,-1.174)
      const prop=city.prop('bikeStand',...spot,site.a,.122,.847,i%3===0?1:0)
      prop.y=city.stepAt(...spot)??city.land.base(...spot)
      if(prop.variant===1)rackModel(add,prop)
    }
  }
}

export function civicSquare(world,plan){
  const {p}=forecourt(world,plan.hub,plaza,34,354)
  const carAccess=world.city.survey?[1477.85,-139.31]:[1465.29,-140.41]
  const access=p(4.761,-11.694),face=p(-4.128,2.23)
  plan.main={access,face,pitch:.009,carAccess}
  plan.angles.push({key:'Vida',description:'Homenaje a las madres · Vida',
    access:p(-1.087,-7.442),face:p(-1.688,-5.561),pitch:.137,carAccess})
}
