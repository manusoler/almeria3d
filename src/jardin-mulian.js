import { forecourtSteps } from './forecourt.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { settleGarden, walkLevel } from './suelo.js'

const crema=0xf5dfc4,barro=0xc27863
const plaza=[1271.369,-911.541,.027]

function* soleria({m,x,z,a,p,city,patch,tree,at}){
  const w=30.12,d=9.925
  patch(0,0,w,d,barro,M.tile,.033,2.38)
  for(const s of [-1,1]){
    patch(0,s*(d/2-.397),w,.589,crema,M.tile,.042,2.38)
    patch(s*(w/2-.367),0,.532,d,crema,M.tile,.047,2.38)
  }
  city.addStep(x,z,w,d,a,0,(u,v)=>city.land.base(...p(u,v))+.041)
  // Los dos alcorques del lado norte respetan los árboles del plano.
  for(const [u,v] of [[-3.59,-3.987],[.948,-2.978]]){
    patch(u,v,1.51,1.51,0x76513b,M.dirt,.062,1.37)
    at(u,v,0,()=>{
      for(const s of [-1,1]){
        m.box(0,.039,.762*s,1.663,.202,.142,crema)
        m.box(.762*s,.039,0,.142,.202,1.386,crema)
      }
    })
  }
  yield
  for(const [u,v,h] of [[-16.334,-.287,10.687],[-12.411,6.212,9.173],[15.388,3.319,9.793],[19.722,1.787,8.802]]){
    const t=tree(u,v,'tree',h)
    if(t)Object.assign(t,{copa:'ficus',poda:true,anchoCopa:3.433})
  }
}

export function* jardinMulian(world){
  const {city}=world,primero=city.streetProps.length
  yield* forecourtSteps(world,plaza,soleria,23,149)
  const banco=[1274.438,-908.461,.153], [x,z,yaw]=banco
  const seat=city.prop('bench',x,z,yaw,.463,.937)
  seat.neighbourhood='San Luis'
  seat.y=walkLevel(city,x,z)
  seat.finish={family:'forja',paint:0x255347}
  settleGarden(city,primero)
  return {seat,access:offset(banco,0,-1.137,yaw),face:[1283.593,-943.626]}
}
