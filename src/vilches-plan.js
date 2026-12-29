import { distance, offset } from './math.js'

// El eje del paseo apunta desde la Puerta Grande hacia la calle Granada.
// Conservar las dos calzadas y todos los giros de Quintana y Acosta.
export const ejeVilches=[250.191,-626.977,-.31]
export const vilches=(u,v)=>offset(ejeVilches,u,v,ejeVilches[2])
export const cruceVilches=[149,-656,.18998]
export const vilchesLocal=(u,v)=>offset(cruceVilches,u,v,cruceVilches[2])

export function andenCentral(x,z){
  if(x<222 || x>288 || z< -703 || z> -522)return false
  const [u,v]=offset([0,0],x-ejeVilches[0],z-ejeVilches[1],-ejeVilches[2])
  return Math.abs(u)<3.1 && v> -73.2 && v<107
}

export function calzadasVilches(roads){
  for(const [i,t] of roads.entries()){
    if(t.name!=='Avenida de Vilches' || !t.oneway || t.foot)continue
    const a=t.points[0],b=t.points.at(-1)
    if(distance(a,[298.55,-517.19])<.03 && distance(b,[226.68,-717.14])<.03 ||
      distance(a,[216.92,-714.04])<.03 && distance(b,[285.2,-500.89])<.03){
      // La anchura por defecto reservaba dos carriles y una fila de
      // coches sobre el andén central de la avenida en cada sentido.
      roads[i]={...t,lanes:1,width:4.372,kerbs:[-1,-1],vilches:true}
    }
  }
}
