import { forecourt } from './forecourt.js'
import { songbird } from './laminas.js'
import { letters } from './lettering.js'
import { distance, heading, nearest, pose } from './math.js'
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

function marker(world,[x,z],back,next){
  const {city}=world
  const post=city.prop('wall',x,z,0,.112,3.319)
  post.y=walkLevel(city,x,z)
  forecourt(world,[x,z,0],({m,y})=>m.at(pose(0,post.y-y,0),()=>{
    m.post(0,-.214,0,3.316,.055,iron,M.metal,9)
    m.post(0,-.177,0,.473,.139,iron,M.metal,9,.096)
    for(const h of [.319,2.067,3.029])m.post(0,h,0,.061,.092,gold,M.metal,9)
    arrow(m,'San Luis',back,2.331,0x066264)
    arrow(m,'La Loma',next,2.802,0x993819)
    m.at(pose(0,3.091,0,next-Math.PI/2),()=>songbird(m,true))
  }),4,85)
  return post
}

// Solo se señalizan giros pronunciados con un rincón libre fuera de la
// acera de paso. Se respetan los rebajes, el carril bici y las paradas.
export function* birdSigns(world){
  const {city}=world,plan=city.birdWalk
  if(!plan?.points)return
  const {points,onCrossing}=plan,signs=plan.signs=[]
  for(let i=1;i<points.length-1;i++){
    const p=points[i],back=heading(p,points[i-1]),next=heading(p,points[i+1])
    if(Math.abs(Math.cos(back-next))>.385 || signs.some(s=>distance([s.x,s.z],p)<25))continue
    for(const side of [-1.62,1.62,-2.36,2.36]){
      const x=p[0]+side*(Math.sin(next)+Math.sin(back)),z=p[1]-side*(Math.cos(next)+Math.cos(back))
      if(onCrossing(x,z) || city.net.surface(x,z,.634) || city.collision(x,z,.946))continue
      if(points.some((q,j)=>j && nearest(x,z,points[j-1],q).d<1.17))continue
      signs.push(marker(world,[x,z],back,next))
      yield
      break
    }
  }
}
