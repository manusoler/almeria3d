import { offset } from './math.js'

// La carretera de Ronda llega más al sur en el plano aproximado.
export const barrasMarPlan={real:[498.984,973.41,.42],local:[465.582,997.413,.46]}

// Evitar los troncos sobre el césped y en la entrada a las paralelas.
// Se conservan las dos palmeras de los extremos del lado de tierra.
export function pistaBarras(real,x,z){
  const [a,b,giro]=real?barrasMarPlan.real:barrasMarPlan.local
  if(Math.abs(x-a)>18 || Math.abs(z-b)>16)return false
  const [u,v]=offset([0,0],x-a,z-b,-giro)
  return Math.abs(u)<14.37 && Math.abs(v)<3.54 ||
    Math.abs(Math.abs(u)-8.1)<2.497 && v<0 && v> -8.696
}
