import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { frontage } from './facade.js'
import { letters } from './lettering.js'
import { promenade } from './paseantes.js'
import { broadleaf } from './forecourt.js'
import { outsideMall, atriumIsland } from './torre-plan.js'

const white=0xf5f2e7,cream=0xefe9e2,steel=0xc6c7bf,iron=0x303439,glass=0x526576
const red=0xad2428,gold=0xd6ac60
const offers=['UDON','BURGER KING','100 MONTADITOS','DUNKIN’','FOSTER’S HOLLYWOOD','KFC','LA TAGLIATELLA','CINE YELMO']
const colors={'H&M':red,'LEFTIES':0x202126,'MERCADONA':0x137643,'PRIMARK':0x237783,'JOMA':0x214da1,'JUGUETTOS':0xe3672e,
  'MEDIA MARKT':0xc22022,'KIWOKO':0xd54423,'ORANGE':0xde551c,'LEGO':red,'MOVISTAR':0x126b99,'FOTOPRIX':0xecc63a}

// A shop window is a shallow recess. The thin mullions, two doors, ledges
// and glazed label sit in front of the stocked shelves.
export function shoppingBay(m,w,y,h,name,i){
  const paint=colors[name]??(i%5===4?0x573d34:iron)
  const supermarket=name==='MERCADONA'
  const material=supermarket?M.goods:M.retail
  const bottom=y+.075,top=y+h-1.144,band=i%4
  const span=w*.5-.19
  m.box(0,y+h-.637,.132,w-.104,1.151,.276,paint,M.metal)
  letters(m,name,[0,y+h-.622,.304],[1,0],w-.873,1.059,white,null,M.backlit)
  m.quad([-span,bottom,.089],[span,bottom,.089],[span,top,.089],[-span,top,.089],0xdde1d6,material,
    supermarket?[0,0,1,1]:[i%2,band*.25+.003,1-i%2,band*.25+.247])
  m.box(0,top-.16,.215,w-.16,.063,.133,0xffefd7,M.light)
  m.box(0,bottom+.121,.214,w-.12,.235,.277,steel,M.metal)
  for(const s of [-1,1]){
    for(const k of [.336,.688,1]){
      const x=span*k*s
      m.box(x,(bottom+top)*.5,.276,k===1?.193:.061,top-bottom,.129,k===1?white:iron,M.metal)
    }
    const u=s*.332*span
    m.box(u*.5,y+1.794,.231,Math.abs(u)-.075,3.376,.053,glass,M.window)
    m.box(u*.5,y+1.147,.319,Math.abs(u)-.075,.064,.067,white,M.plaster)
    m.box(s*.232,y+1.279,.339,.056,.62,.077,steel,M.metal)
    m.box(s*span*.632,y+1.53,.237,1.319,.093,.047,cream,M.plaster)
  }
  m.box(0,y+3.377,.288,.674*span,.133,.27,iron,M.metal)
}

function avenue(m,from,to,names,index){
  frontage(m,from,to,w=>{
    const n=names.length
    const span=w/n
    for(let i=0;i<n;i++){
      const u=span*(i+.5-n*.5)
      m.at(pose(u,0,0),()=>{
        shoppingBay(m,span,0,5.318,names[i],index+i)
        shoppingBay(m,span,6.324,5.687,offers[(index+i)%offers.length],index+i+2)
        m.box(0,5.825,1.507,span,.872,3.289,white,M.plaster)
        m.box(0,5.751,3.183,span,.329,.112,cream,M.plaster)
        m.box(0,5.532,3.24,span,.054,.096,0xffefcd,M.light)
        m.box(0,6.811,3.071,span,1.134,.043,0x829394,M.window)
        m.box(0,7.378,3.071,span,.084,.093,steel,M.metal)
        for(let j=0;j<6;j++){
          m.box(span*(j/6-.5),6.821,3.103,.04,1.181,.097,steel,M.metal)
          m.post(span*((j+.5)/6-.5),5.341,1.536,.075,.069,white,M.light,6)
        }
        m.box(0,13.55,.078,span,3.095,.197,white,M.plaster)
        m.box(0,12.232,.189,span,.072,.089,white,M.light)
        m.box(span*.495,5.634,.213,.231,12.773,.423,white,M.plaster)
      })
    }
    m.floor(0,.026,1.44,w,2.947,0xcac3b6,M.marble)
    m.floor(0,.032,2.873,w,.146,iron,M.marble)
    m.floor(0,.031,3.105,w,.047,gold,M.metal)
  })
}

function roof(site){
  const {m}=site
  const outline=[[17.58,39.382],[27.49,-65.7],[153.224,-21.421],[145.467,37.884]]
  const apertures=[
    [[26.66,22.352],[36.685,-40.11],[40.17,-40.349],[30.345,22.419]],
    [[49.066,-45.311],[50.007,-48.19],[123.374,-20.873],[122.304,-17.29]],
    [[40.42,26.171],[115.946,24.078],[115.497,27.463],[40.437,29.571]]
  ]
  m.polygon(outline,14.883,cream,M.plaster,4,apertures)
  m.polygon(outline,16.297,white,M.plaster,4,apertures)
  for(const ring of [outline,...apertures])for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
    m.quad([x,14.88,z],[u,14.88,v],[u,16.301,v],[x,16.301,z],white,M.plaster)
    m.tube([x,14.849,z],[u,14.849,v],.067,.067,white,M.light,5,false)
  }
  for(const hole of apertures){
    const [[a,b],[c,d],[e,f],[g,h]]=hole
    for(let i=0;i<=22;i++){
      const n=i/22
      m.tube([a+(c-a)*n,15.647,b+(d-b)*n],[g+(e-g)*n,15.647,h+(f-h)*n],.082,.082,steel,M.metal,6,false)
    }
  }
  // Diffused lamps hung at staggered heights in the three galleries.
  for(const [x,z,d,angle] of [[31,-9,58,-1.426],[88,-32,69,.38],[79,26.773,72,-.028]]){
    for(let j=0;j<9;j++){
      const [u,v]=offset([x,z],d*(j/8-.5),0,angle)
      const h=10.098+1.782*Math.sin(j*1.76)
      m.post(u,h,v,15.671-h,.024,iron,M.metal,5)
      m.ellipsoid(u,h,v,.673,.681,.672,0xffedc9,M.light,10,5)
      m.post(u,h+.405,v,.33,.173,steel,M.metal,8)
    }
  }
}

function entrance(site,x,z,a,span){
  const {m,prop,soffit}=site
  m.at(pose(x,0,z,a),()=>{
    for(const s of [-1,1]){
      const u=s*(span*.5+1.21)
      m.post(u,-.28,0,16.622,.313,white,M.metal,12)
      m.post(u,-.193,0,.643,.478,iron,M.metal,10)
      m.box(s*span*.362,3.242,0,span*.274,6.683,.187,glass,M.window)
      for(let j=0;j<4;j++)m.box(s*span*(.21+j*.095),3.264,.132,.093,6.611,.137,white,M.metal)
      m.box(s*span*.342,1.22,.169,span*.298,.109,.114,steel,M.metal)
      const [l,v]=offset([x,z],u,0,a)
      prop(l,v,.389,15.948)
      site.rect(...offset([x,z],s*span*.362,0,a),span*.272,.206,6.61,a)
    }
    m.box(0,10.247,0,span+2.344,7.821,.244,glass,M.window)
    for(let i=0;i<11;i++)m.box((i-5)*span/10,10.494,.154,.101,8.122,.141,white,M.metal)
    for(let i=0;i<4;i++)m.box(0,7.613+i*1.961,.133,span+2.479,.093,.17,white,M.metal)
    m.box(0,5.846,.703,span+2.714,1.035,2.82,iron,M.metal)
    letters(m,'TORRECÁRDENAS',[0,5.917,2.167],[1,0],span,1.02,white,null,M.signLED)
    letters(m,'SALIDA',[0,5.844,-.759],[-1,0],span*.52,.913,white,null,M.backlit)
    for(let j=-2;j<=2;j++)m.box(j*1.991,5.311,.791,.499,.061,.142,white,M.light)
  })
  soffit(x,z,span+2.714,4.228,5.187,a)
}

export function coveredWalk(site){
  const {m,p,city,y,a,prop}=site
  const q=atriumIsland,f=outsideMall
  site.volume(q,-3,14.885,cream,M.plaster,0xc1bcb7)
  const edges=[
    [f[24],f[23],['H&M']],
    [f[23],f[22],['RKS','JOMA','LEFTIES','ZARA','PARFOIS','MANGO','MÓVIL','SPRINTER','BERSHKA','SILBON']],
    [f[22],f[21],['CINE YELMO','TAQUILLAS','BELROS','KFC','MERCADONA']],
    [f[21],f[20],['MERCADONA','JUGUETTOS','MOVISTAR','PRIMOR','FOTOPRIX','ENCUENTRO','H&M','SFERA','PRIMARK']],
    [f[20],f[19],['PRIMARK','PRIMARK']],
    [q[1],q[0],['MANGO','BASE','MOVISTAR','YOIGO','VODAFONE','LEFTIES','ZARA']],
    [q[2],q[1],['MCDONALD’S','UDON']],
    [q[3],q[2],['DÉCIMAS','SPRINGFIELD','MI STORE','ORANGE','JD SPORTS','ADIDAS','BURGER KING']],
    [q[0],q[3],['SFERA','PANDORA','TOUS','GAME','SEPHORA']],
    [[19.4,25.909],[31.052,-44.086],['SPRINTER','DRUNI','PARFOIS','ZARA','RITUALS','MANGO']]
  ]
  for(let i=0;i<edges.length;i++)avenue(m,...edges[i],i)
  city.addStep(...p(70,-7.07),146.47,101.445,a,y-.025)
  m.floor(70,-.027,-7.07,146.47,101.445,0xe6e1d8,M.tile,[0,0,35,25])
  const [x,z]=p(76.205,-7.806)
  city.halls.push({name:'Torrecárdenas',x,z,y,w:67,d:47.385,h:15.237,cos:Math.cos(a),sin:Math.sin(a)})
  roof(site)
  entrance(site,22.914,-57.198,2.246,14.369)
  entrance(site,11.616,35.583,1.235,15.419)
  for(let i=0;i<9;i++){
    const [u,v]=[[28.684,-9.438],[29.481,-15.091],[100.144,-19.192],[116.753,-14.111],
      [123.485,17.711],[92.72,22.724],[73.243,33.913],[49.309,34.678],[64.518,-31.454]][i]
    m.at(pose(u,0,v),()=>broadleaf(m,i+75,2.185,0x545450))
    prop(u,v,.596,2.192)
  }
  // Give shoppers their own promenades away from the vehicle lanes.
  const path=(u,v,angle,length,start)=>{
    const [x,z]=p(u,v)
    const people=Array.from({length:5},(_,i)=>[start+i*22.3307,(i+start)%7+1,1.057+(i%3)*.153,i===3&&start===1])
    promenade(city,x,y,z,a+angle,length,1.21,people)
  }
  path(33.212,-8.544,-1.417,47.02,1)
  path(84.658,-30.925,.371,61.76,3)
  path(80.917,27.167,-.037,70.29,5)
}
