import { isPaseo } from './paseo.js'

// El pavimento, los pasos a pie y las plantas comparten un mismo borde
// exterior. Junto al césped el último tramo baja hasta el terreno.
export const bisel=.448

export function sidewalk(road){
  if(isPaseo(road))return Math.max(3,12-road.width*.5)
  if(road.foot && road.name==='Calle de Reyes Católicos')return 2.45
  return road.foot || road.parking?0:road.major?4.1:road.width>5?2.45:1.55
}

export function outerKerb(edge,side){
  const i=side<0?0:1,{road}=edge
  return road.width*.5+Math.max(sidewalk(road),edge.pavement?.[i]||0,
    (edge.walkEdge?.[i]||0)+.558,road.cycle?.[i]?4.1:0)
}
