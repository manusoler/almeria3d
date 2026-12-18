import { villaHomes } from './villa-plan.js'
import { beachStructures } from './carmen-plan.js'
import { academicPlot } from './ual-plan.js'
import { generalifePlot } from './generalife-plan.js'
import { torreParcel } from './torre-plan.js'
import { hospitalPlot } from './hospital-plan.js'
import { blocks } from './manzanas-plan.js'
import { bounds, inside, random, seedAt } from './math.js'

// The building layer consists of game-scale volumes on a 20 cm grid.
// Streets and hand-made interiors take priority even with a newer extract.
function createBlock([floors,style,x,z,...deltas]){
  const points=[[x*.2,z*.2]]
  for(let i=0;i<deltas.length;i+=2){
    x+=deltas[i];z+=deltas[i+1]
    points.push([x*.2,z*.2])
  }
  const box=bounds(points),r=random(seedAt(box.cx,box.cz))
  const type=style===1?'warehouse':style===2?'public':style===3?'commercial':
    floors>2?'apartments':style===5?'terrace':'house'
  const floorH=style===4?3.649:style===5?3.145:style===1?4.897:3.021
  const height=floors*floorH+.559+.365*r()+(floors>3?.46:0)
  return {box,b:{points,type,height,style}}
}

function preserve(x,z){
  // The Molinos school and the neighbouring chapel have hand-drawn roofs.
  return (x>1392 && x<1569 && z> -1687 && z< -1436) || Math.hypot(x-3021.63,z-1659.76)<6.249 || Math.hypot(x-2188,z+536)<10.3 || Math.hypot(x-2208,z+552)<6.207 ||
    (x>1498 && x<1655 && z> -103 && z<14) || (x>1657 && x<1786 && z> -349 && z< -232) ||
    (x>1673 && x<1875 && z> -228 && z< -82) || (x>1791 && x<1929 && z> -288 && z< -197) ||
    (x> -877 && x< -489 && z> -186 && z< -7) ||
    (x>2180 && x<2691 && z> -138 && z<256) ||
    (x> -328 && x< -264 && z> -63 && z<4) ||
    (x> -340 && x< -255 && z>131 && z<214) ||
    (x> -855 && x< -355 && z> -289 && z< -131)
}

export function* fillBlocks(city,special){
  city.infill=[]
  let count=0
  for(const record of blocks){
    if(++count%512===0)yield
    const model=createBlock(record)
    const {box,b}=model,{cx,cz}=box
    if(villaHomes(cx,cz) || generalifePlot(cx,cz) || academicPlot(cx,cz) || beachStructures(cx,cz) || torreParcel(cx,cz) || hospitalPlot(cx,cz) || preserve(cx,cz))continue
    if(special(cx,cz,7) || Math.hypot(cx-1650,cz+528)<46){
      city.infill.push(model)
      continue
    }
    if(city.available(b.points,box,true))city.addBuilding(b,box)
  }
}

export function finishBlocks(city){
  if(!city.infill)return
  for(const {box,b} of city.infill){
    const {x0,x1,z0,z1}=box
    if(!city.available(b.points,box,true))continue
    let occupied=false
    for(const obj of city.obstacles.rect(x0,z0,x1,z1)){
      if(inside(obj.x,obj.z,b.points)){occupied=true;break}
    }
    if(occupied)continue
    for(const spot of city.entrances.values()){
      if(spot.access && inside(...spot.access,b.points)){occupied=true;break}
    }
    if(!occupied)city.addBuilding(b,box)
  }
  city.infill=null
}
