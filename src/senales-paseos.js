import { forecourt } from './forecourt.js'
import { paw } from './pista-canina.js'
import { songbird } from './laminas.js'
import { letters } from './lettering.js'
import { along, angle, distance, heading, nearest, pose } from './math.js'
import { M } from './mesh.js'
import { walkLevel } from './suelo.js'

const iron=0x184044,gold=0xe6a13d,cream=0xffefc6

// Un brazo por destino. Cada nombre se lee por las dos caras y la
// punta de la flecha se alinea con el siguiente tramo del recorrido.
function arrow(m,title,angle,y,paint){
  m.at(pose(0,y,0,angle-Math.PI/2),()=>{
    m.box(.173,0,0,1.671,.414,.075,paint,M.metal)
    for(const s of [-1,1]){
      const z=s*.038
      m.tri([1,-.207,z],[1,.207,z],[1.281,0,z],paint,M.plaster,[0,0,s])
      const a=[1.007,s*.196,0]
      m.box(.173,s*.198,0,1.671,.021,.081,cream,M.metal)
      m.tube(a,[1.281,0,0],.021,.021,cream,M.metal,6)
      letters(m,title,[.211,0,z*1.033],[s,0],1.29,.274,cream)
      m.post(-.557,-.024,z,.048,.024,gold,M.metal,7)
    }
  })
}

function marker(world,[x,z],back,next,{from,to,icon}){
  const {city}=world
  const post=city.prop('wall',x,z,0,.112,3.319)
  post.y=walkLevel(city,x,z)
  forecourt(world,[x,z,0],({m,y})=>m.at(pose(0,post.y-y,0),()=>{
    m.post(0,-.214,0,3.316,.055,iron,M.metal,9)
    m.post(0,-.177,0,.473,.139,iron,M.metal,9,.096)
    for(const h of [.319,2.067,3.029])m.post(0,h,0,.061,.092,gold,M.metal,9)
    arrow(m,from,back,2.331,0x066264)
    arrow(m,to,next,2.802,0x993819)
    if(icon==='agua'){
      m.at(pose(0,3.122,0,next-Math.PI/2),()=>{
        m.post(0,0,0,.097,.077,0x3784a2,M.porcelain,10,.281)
        for(const s of [-1,0,1]){
          const end=[s*.17,s?.329:.431,0]
          m.tube([0,.058,0],end,.028,.022,cream,M.porcelain,6)
          m.ellipsoid(...end,.049,.059,.046,0x60ceeb,M.porcelain,6,4)
        }
      })
    }else if(icon==='clock'){
      m.at(pose(0,3.319,0,next-Math.PI/2),()=>{
        m.tube([0,0,-.055],[0,0,.055],.251,.251,gold,M.metal,20)
        m.tube([0,0,-.064],[0,0,.064],.209,.209,cream,M.porcelain,20)
        for(const s of [-1,1]){
          const v=s*.078
          m.tube([-.092*s,.062,v],[0,0,v],.021,.021,iron,M.metal,5)
          m.tube([0,0,v],[.115*s,.122,v],.02,.02,iron,M.metal,5)
        }
      })
    }else if(icon==='bridge'){
      m.at(pose(0,3.126,0,next-Math.PI/2),()=>{
        for(const x of [-.244,.244])m.box(x,.146,0,.097,.325,.174,gold,M.metal)
        m.box(0,.224,0,.483,.162,.133,0x497e7f,M.glass)
        for(const h of [.147,.322])m.box(0,h,0,.659,.044,.218,cream,M.metal)
        for(const x of [-.093,.093])m.box(x,.223,0,.026,.173,.166,cream,M.metal)
      })
    }else if(icon==='market'){
      m.at(pose(0,3.126,0,next-Math.PI/2),()=>{
        for(let i=-2;i<=2;i++){
          const c=i%2?cream:0x338879
          m.box(i*.122,.19,0,.123,.064,.412,c,M.cloth)
          m.box(i*.122,.142,.197,.123,.09,.028,c,M.cloth)
        }
        for(const s of [-1,1])m.post(s*.245,-.02,0,.211,.021,gold,M.metal,6)
        m.box(0,0,0,.555,.108,.274,gold,M.iroko)
      })
    }else if(icon==='skate'){
      m.at(pose(0,3.263,0,next-Math.PI/2,0,.242),()=>{
        m.box(0,0,0,.49,.063,.17,gold,M.iroko)
        for(const s of [-1,1]){
          m.tube([s*.236,0,0],[s*.337,.053,0],.04,.034,gold,M.iroko,7)
          m.tube([s*.158,-.079,-.096],[s*.158,-.079,.096],.057,.057,cream,M.rubber,9)
        }
      })
    }else if(icon==='music'){
      m.at(pose(0,3.235,0,next-Math.PI/2),()=>{
        for(const s of [-1,1]){
          m.ellipsoid(s*.138,-.036+s*.038,0,.107,.079,.054,cream,M.porcelain,9,6)
          m.box(s*.138+.081,.112+s*.038,0,.046,.314,.048,gold,M.metal)
        }
        m.tube([-.064,.235,0],[.231,.311,0],.047,.048,gold,M.metal,6)
      })
    }else if(icon==='flower'){
      m.at(pose(0,3.257,0,next),()=>{
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4
          m.ellipsoid(.129*Math.sin(a),.129*Math.cos(a),0,.072,.072,.045,cream,M.porcelain,7,5)
        }
        m.ellipsoid(0,0,0,.097,.097,.064,gold,M.metal,9,6)
      })
    }else if(icon==='sail'){
      m.at(pose(0,3.126,0,next-Math.PI/2),()=>{
        for(const s of [-1,1]){
          const z=s*.015
          m.quad([-.272,.037,z],[.274,.037,z],[.194,-.078,z],[-.196,-.078,z],gold,M.metal,undefined,[0,0,s])
          m.tri([-.215,.071,z],[-.021,.071,z],[-.021,.379,z],cream,M.cloth,[0,0,s])
          m.tri([.188,.071,z],[.021,.071,z],[.021,.296,z],cream,M.cloth,[0,0,s])
        }
      })
    }else if(icon==='paw'){
      m.at(pose(0,3.248,0,next,Math.PI/2),()=>{
        m.post(0,-.041,0,.082,.226,iron,M.metal,16)
        for(const s of [-1,1])paw(m,0,s*.044,0,.348,cream)
      })
    }else m.at(pose(0,3.091,0,next-Math.PI/2),()=>songbird(m,true))
  }),4,85)
  return post
}

// En las esquinas el poste queda en la bisectriz, fuera del paso de
// peatones. En el sendero largo se intercalan también señales de continuidad.
function* signRoute(world,plan,labels=plan){
  if(!plan?.points)return
  const {city}=world,{points,onCrossing}=plan,signs=plan.signs=[]
  const paths=labels.group|| (labels.icon==='sail'?[city.litoral.walk,city.litoral.coast,city.litoral.patio,city.litoral.doors]:
    [plan,city.vega?.walk,...(city.courses||[]).map(c=>c.walk)])
  const bird=labels.icon==='bird'
  function place(p,back,next,spacing){
    if(labels.icon==='market' && distance(p,points.at(-1))<52)return
    if(signs.some(s=>distance([s.x,s.z],p)<spacing))return
    if(labels.group?.some(w=>w!==plan && w.signs?.some(s=>distance([s.x,s.z],p)<10.5)))return
    const a=next+angle(back-next)/2
    for(const side of [-2.26,2.26,-3.39,3.39]){
      const x=p[0]+side*Math.sin(a),z=p[1]-side*Math.cos(a)
      if(onCrossing?.(x,z) || city.net.surface(x,z,.634) || city.collision(x,z,.946))continue
      if(paths.some(w=>w?.points?.some((q,j)=>j && nearest(x,z,w.points[j-1],q).d<1.17)))continue
      signs.push(marker(world,[x,z],back,next,labels))
      return true
    }
  }
  for(let i=1;i<points.length-1;i++){
    const p=points[i],back=heading(p,points[i-1]),next=heading(p,points[i+1])
    if(Math.cos(back-next)<(bird?-.385:-.69))continue
    if(labels.icon==='flower' && (distance(points[0],p)<18 || distance(points.at(-1),p)<16))continue
    if(place(p,back,next,25))yield
  }
  if(bird)return
  let next=58
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],d=distance(a,b)
    while(next<d){
      if(place(along(a,b,next/d),heading(b,a),heading(a,b),54))yield
      next+=64
    }
    next-=d
  }
}

export function* walkingSigns(world){
  const group=Object.values(world.city.nueva?.walks||{})
  for(const plan of group){
    const {from,to,icon}=plan
    yield* signRoute(world,plan,{from,to,icon,group})
  }
  yield* signRoute(world,world.city.birdWalk,{from:'San Luis',to:'La Loma',icon:'bird'})
  yield* signRoute(world,world.city.quemadero?.walk)
  for(const course of world.city.courses||[]){
    yield* signRoute(world,course.walk,{from:course.dog,to:course.long?'Lago':'Cine',icon:'paw'})
  }
  yield* signRoute(world,world.city.vega?.walk,{from:'Bizet',to:'Jardines',icon:'flower'})
  yield* signRoute(world,world.city.litoral?.walk,{from:'La Luz',to:'Faluca',icon:'sail'})
  yield* signRoute(world,world.city.litoral?.patio,{from:'Madres',to:'Auditorio',icon:'sail'})
  yield* signRoute(world,world.city.litoral?.doors,{from:'Faluca',to:'Auditorio',icon:'sail'})
}
