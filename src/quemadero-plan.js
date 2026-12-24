import { bounds, nearest, offset } from './math.js'
import { reserveCrossings } from './cruces.js'
import { walkingPath } from './paseos.js'

export const marketName='Plaza de Abastos del Quemadero'
export const marketPlot=[-293,-703.1,-1.784]

// En el plano aproximado la acera de Restoy pasa al sur de la manzana.
// Reservar la explanada antes de que se generen las casas de las esquinas.
export function localMarket(data,polygon){
  const point=([u,v])=>offset(marketPlot,u,v,marketPlot[2])
  polygon('plaza',[[-22,-11],[-22,24],[23,24],[23,-11]].map(point))
  const points=[[-16.7,-5.3],[-16.7,5.3],[16.7,5.3],[16.7,-5.3]].map(point)
  data.buildings.push({name:marketName,points,height:6.227,type:'retail'})
}

const street='Calle Restoy'

// Las coordenadas de cada paso son también vértices del GPS. Reservar la
// acera antes de repartir farolas, árboles y plazas de aparcamiento.
export function marketWalkPlan(city){
  const local=city.map.source==='local'
  if(!local && (!city.survey || !city.net.names.has(street) ||
    !city.map.buildings.some(b=>b.name===marketName)))return
  const access=local?[-275.35,-702.21]:[-269.23,-676.92]
  const path=walkingPath(access),crossings=[]
  function cross(x,z){
    const p=[x,z]
    crossings.push(p)
    return p
  }
  if(local)localRoute(path.leg,cross)
  else restoy(path.leg,cross)
  const {points}=path,{x0,x1,z0,z1}=bounds(points)
  const onPavement=(x,z)=>x>x0-2 && x<x1+2 && z>z0-2 && z<z1+2 &&
    points.some((p,i)=>i && nearest(x,z,points[i-1],p).d<1.02)
  const plan={access,path,onPavement}
  reserveCrossings(plan,city.net,crossings)
  return plan
}

function localRoute(leg,cross){
  leg('Plaza de Abastos',[-272.17,-687.9],[-267.25,-679.98])
  leg(street,[-246.32,-681.28],cross(-242.27,-682.239),[-238.22,-682.1],[-236.96,-681.68],
    [-181.78,-684.77],cross(-177.702,-685.576),[-173.62,-685.26],[-107.88,-694.14],
    cross(-104.176,-695.073),[-100.47,-694.89],[-98.94,-693.79],[-54.03,-686.35],
    cross(-50.221,-686.373),[-46.41,-686.39],[22.82,-702.04],cross(26.763,-701.969),
    [30.7,-701.9],[35,-713],[38,-716])
}

function restoy(leg,cross){
  // Rodear la glorieta por el lado de Largo Caballero.
  leg('Plaza del Quemadero',[-277.44,-683.57],[-282.3,-689.5],[-284.98,-693.16])
  leg('Calle de la Fuentecica',cross(-284.814,-697.391),[-284.64,-701.62],[-282.01,-706.8],
    [-281.14,-707.28],[-280.68,-707.53],[-280.45,-708.12],[-279.71,-710.49])
  // Cruzar después del giro de los autobuses que salen de la glorieta.
  leg('Calle Largo Caballero',[-283.78,-715.03],cross(-280.84,-717.8),[-277.79,-720.68],
    [-273.61,-716.24],[-270.86,-714.61],[-264.17,-714.63])
  leg('Paseo de la Caridad',[-259.5,-716.32],cross(-255.923,-713.86),[-252.35,-711.4],[-248.33,-702.92])
  // Seguir la acera sur de Jesús de Perceval a Cucarro. Volver a la
  // norte en el paso de Villamonte para evitar la doble bifurcación.
  leg(street,[-246.17,-702.59],[-242.93,-702.61],[-202.82,-707.3],[-202.19,-707.57],
    cross(-199.212,-708.685),[-195.52,-709.16],[-194,-708.43],[-160.63,-712.17],
    cross(-156.815,-712.662),[-153,-713.16],[-114.31,-717.33],cross(-110.505,-717.83),
    [-106.7,-718.33],[-69.2,-723.37],cross(-64.676,-723.959),[-60.15,-724.55],[-56.22,-724.05],
    [-21.5,-729.62],[-20.96,-729.94],cross(-17.798,-731.252),[-13.99,-731.16],[-11.4,-731.34],
    cross(-10.864,-727.883),[-10.33,-724.21],[24.37,-728.48],cross(28.148,-728.044),[31.92,-729.46],
    [67.54,-733.51],cross(71.5,-734.07),[75.46,-734.64],[108.24,-739.16],cross(107.89,-742.85),[107.48,-746.25])
  leg('Calle Conde Villamonte',cross(111.1,-746.81),[114.98,-747.25])
  leg(street,[120.51,-747.91],[151.57,-755.17],cross(152.64,-751.06),[153.72,-747.36],[156.44,-745.48],[157.3,-742.14])
  leg('Calle Calvario',cross(161.4,-743.78),[165.5,-745.42])
}
