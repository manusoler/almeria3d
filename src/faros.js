import { bodySpec, personal, trafficSpec } from './body-spec.js'
import { articulated, design, mini, pivot, tow, trailer } from './bus-types.js'
import { trailerPose } from './surbus.js'

// Separación y altura de los faros y de los pilotos, medidas en las ópticas
// de cada carrocería. El orden es el de las formas de body-spec.js.
const optics=[
  [.68,.6,.68,.87],[.63,.6,.63,.82],[.59,.57,.59,.69],[.62,.6,.62,.87],
  [.62,.6,.62,.85],[.66,.69,.64,.92],[.56,.577,.52,.59],[.58,.57,.6,.68],
  [.66,.71,.76,1.27],[.67,.61,.68,.885],[.63,.65,.62,.75],[.63,.6,.63,.855]
]
const pair=(d,[u,y,v,h],end=d)=>({front:{d,side:u,y},rear:{d:end,side:v,y:h}})
const cars=optics.map((row,type)=>{
  const {n}=[0,1,2,3,4,5,6,7,8,9,10,11,12,13].map(bodySpec).find(b=>b.type===type)
  return pair(n+.045,row)
})
const coupe=pair(2.36,[.699,.665,.699,.82])
const bus=(b,back,row)=>pair(-b.start+(b===mini?.065:.2),row,back.end+.1)
const buses=new Map([
  [mini,bus(mini,mini,[.744,.746,.9,1])],
  [articulated,bus(articulated,trailer,[.951,.649,1.106,1.29])]
])

// El coche del tráfico se distingue por su estilo. El del jugador puede ser
// el cupé, uno del garaje, un taxi o un autobús.
export function lampSpots(v,own=true){
  if(v.bus){
    const b=design(v)
    if(!buses.has(b))buses.set(b,bus(b,b,[.951,.649,1.106,1.29]))
    return buses.get(b)
  }
  if(!own)return cars[trafficSpec(v).type]
  const chosen=personal(v)
  return chosen?cars[chosen.b.type]:v.work?.kind==='taxi'?cars[bodySpec(9).type]:coupe
}
// Los pilotos de un articulado van en el remolque.
export const lampPose=(v,front)=>!front && v.bus && v.articulated?
  {...trailerPose(v),y:v.trailerY??v.y,pitch:v.trailerPitch??v.pitch}:v
// Lo que necesita el suelo iluminado, medido desde el centro del vehículo.
export function lampReach(v){
  const {front,rear}=lampSpots(v)
  return [front.d,front.side,rear.d+(v.bus && v.articulated?pivot+tow:0)]
}
