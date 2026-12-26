import { along, inside, len2, offset } from './math.js'
import { reserveCrossings, reservePavement } from './cruces.js'
import { dogCourse } from './circuito-canino.js'

// Los jardines se dividen en tres manzanas. Conservar el hueco de las
// calles transversales para que los pasos lleguen a ambas aceras.
const avenue=[
  [[1832.44,1153.86],[1904.74,1144.33]],
  [[1918.19,1142.46],[2160.47,1111.78]],
  [[2174.23,1110.01],[2297.51,1094.11]]
]
export const aceraBizet=[[1827.88,739.32],[1820.47,740.09],[1794.95,742.69],[1794.75,752.2]]
const localAvenue=[
  [[1974.25,1110.83],[2080.57,1115.79]],
  [[2094.42,1116.41],[2196.54,1121.44]],
  [[2209.98,1122.1],[2320.05,1127.35]]
]

export function vegaPlan(city){
  const {land,map}=city,local=map.source==='local'
  if(!city.survey && !local)return
  const site=(a,b)=>map.areas.find(area=>area.kind==='park' &&
    [a,b].every(([x,z])=>area.points.some(p=>len2(x-p[0],z-p[1])<.26)))
  const square=local?site([1825,649],[1906,722]):site([1901.17,788.83],[2138.73,751.63])
  const strip=local?site([1979,1074],[2077,1156]):site([1835.03,1134.73],[2300.74,1112.38])
  const south=local || site([2864.48,2599.14],[3047.74,2465.11])
  const plan={},crossings=[]
  const course=(origin,long)=>{
    const c=dogCourse(origin,long)
    const [x,z,a]=origin
    land.platform(x,z,c.w+.77,c.d+2.42,a,4.78)
    return c
  }
  if(square){
    plan.square=square
    plan.play=local?[1845,684,.074]:[2058.42,693.26,.638]
    const [x,z,a]=plan.play
    land.platform(x,z,7.44,17.34,a,5.4)
    plan.bizet=course(local?[1881,683,-.096]:[2027,674,.687],false)
    if(local){
      plan.onPavement=reservePavement(aceraBizet)
      crossings.push([1827.52,735.36],[1794.75,759.2],[1792.37,783.55],[1742.03,899.98])
    }else crossings.push([1891.8,805.04],[1802.46,943.94])
  }
  if(strip){
    const blocks=plan.avenue=local?localAvenue:avenue
    const [a,b]=blocks[1]
    land.platform(...along(a,b,.505),4.77,4.35,Math.atan2(b[1]-a[1],b[0]-a[0]),6)
    for(let i=1;i<blocks.length;i++)crossings.push(along(blocks[i-1][1],blocks[i][0],.5))
  }
  if(strip && square){
    if(local)crossings.push([1910.38,716.7],[1947.35,760.86],[1940.52,874.07],[1953,1106.76],[1970.28,1109.83])
    else crossings.push([2131.34,762.22],[2138.52,847.16],[2143.11,948.5],[2097.18,1098.06])
  }
  if(crossings.length)reserveCrossings(plan,city.net,crossings)
  if(south)plan.andarax=course(local?[3054,1932,.04]:[3030.86,2499,.092],true)
  return plan
}

// Las alineaciones de los senderos se plantan a mano. Se dejan intactos
// los árboles del resto del Andarax y las fachadas de las calles vecinas.
export function gardenPlot(plan,x,z){
  if(!plan || x<1800 || z<529 || x>3100 || z>2610)return false
  if(z<800)return plan.square && inside(x,z,plan.square.points)
  if(z>1040 && z<1190 && x<2329 && plan.avenue){
    for(const [[a,b],[u,v]] of plan.avenue)if(x>a-2.1 && x<u+2.1 &&
      Math.abs(z-b-(v-b)*(x-a)/(u-a))<18.32)return true
  }
  const c=plan.andarax
  if(c && Math.abs(z-c.origin[1])<39 && Math.abs(x-c.origin[0])<21){
    const [u,v]=offset([0,0],x-c.origin[0],z-c.origin[1],-c.origin[2])
    return Math.abs(u)<c.w+3.1 && Math.abs(v)<c.d+5.73
  }
  return false
}
