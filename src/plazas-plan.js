import { bounds, Grid, inside, offset } from './math.js'
import { villaOrigin } from './villa-plan.js'

// Recintos con plantación propia. En el plano local el eje de Cabo de Gata
// atraviesa la parcela de Naveros. La plaza se sitúa en la manzana de mar.
export const naveros={
  real:[728.07,1074.35,.526],local:[707.3,1101,.66],
  borde:[[-16.12,21.5],[49.8,26.61],[50.57,14.74],[13.31,12.58],[11.68,-24.83],[-15.72,-22.77]]
}

export const carabineros={
  real:[1227.4,1439.2,-.77],
  borde:[[-25.89,-10.65],[25.29,-12.24],[21.21,17.92],[14.12,18.64],[12.25,15.53],[-24.51,13.89]]
}

const pezzi={
  real:villaOrigin,
  borde:[[-12.6,-71.98],[15.27,-72.56],[16.21,-21.085],[-12.49,-21.085]]
}

export const oliveros={
  real:[297.43,605.14,-.211],local:[341.78,607.04,-.211],
  borde:[[-48.18,38.52],[-14.73,55.42],[-6.89,40.34],[1.39,24.22],[1.47,13.84],
    [27.17,13.31],[26.82,-21.41],[-67.28,-21.41],[-65.74,31.42],[-48.29,32.47]],
  reducido:[[-49.82,34.92],[22.71,34.92],[22.71,-19.42],[-49.82,-19.42]]
}

export const gloria={
  real:[1285.86,341.83,-.239],local:[1234.18,404.82,-.241],
  borde:[[-91,-44],[-99,32],[-42,38],[93,28],[85,-34],[30,-31],[-30,-33],[-50,-37]],
  reducido:[[-39,-13.21],[41,-13.12],[41,13.4],[-28,13.54],[-41,10.26]]
}

export const parqueGoleta={
  real:[2782,552,.217],local:[2775.5,597.5,.04],
  borde:[[-52.66,-28.43],[49.335,-26.762],[47.908,53.562],[42.28,56.105],[6.342,31.441],
    [-9.71,21.725],[-26.012,11.685],[-52.423,-1.712]],
  reducido:[[-39.235,-36.747],[42.095,-34.359],[41.772,55.326],[14.67,55.326],
    [-41.328,26.735]]
}

export const tagarete={
  real:[1254.2,610.45,-.08],local:[1250.16,618.54,-.352],
  borde:[[-8.37,-8.562],[11.795,-8.759],[11.74,8.616],[-7.441,8.441]],
  reducido:[[-3.449,-8.011],[14.28,-8.015],[13,-4.85],[-4.72,8.963],[-10.87,8.959],[-10.49,6.104]]
}

export const ramonCajal={
  real:[1586.07,578.03,-.202],local:[1583.14,578.03,-.254],
  borde:[[-38.37,-28.282],[-6.641,-28.164],[-6.75,-10.715],[19.544,-10.47],
    [25.128,-10.53],[25.69,10.578],[-6.738,10.348],[-7.026,30.22],[-37.98,30.122]],
  reducido:[[-34.619,-21.048],[29.21,-21.136],[29.18,26.431],[-11.46,26.375],[-34.143,19.756]]
}

export const vallejo={
  real:[2073.75,1419.27,-.084],local:[2131.48,1392.87,.022],
  borde:[[-60.42,-13.636],[27.308,-17.719],[20.838,30.18],[-60.524,-10.746]]
}

export const adolfo={
  real:[2397.72,1245.82,-.045],local:[2369.31,1220.47,.03],
  borde:[[-52.22,-91.287],[63.93,-82.621],[54.124,88.242],[-19.722,83.589],[-46.934,60.737]],
  reducido:[[-39.868,-34.525],[48.27,-30.221],[41.374,32.726],[-15.04,30.423],[-35.296,22.407]]
}

// La mediana entre Vega de Acá y Maestro Gaspar Vivas mide más de dos
// manzanas del plano local. En ese plano gira dentro de una sola manzana.
export const enfermeria={
  real:[2239.95,1618.71,.436],local:[2256,1613,1.59],
  borde:[[-18.84,-105.33],[8.41,-115.92],[10.14,-116.19],[12.15,-115.84],[14.03,-114.07],
    [15.02,-111.37],[14.9,105.33],[12.55,108.26],[-8.52,111.74],[-11.26,106.99],[-13.62,103.6],
    [-16.95,100.44],[-21.99,96.98],[-22.65,94.43],[-22.46,-99.46],[-21.62,-102.19]],
  reducido:[[-20.458,-55.513],[18.54,-59.155],[18.51,42.758],[-20.433,47.817]]
}

export const argentina={
  real:[2272.07,2079.69,.06],local:[2273,2014,.09],
  borde:[[-28.83,-70.8],[28.27,-59.89],[27.7,70.88],[3.9,70.86],[3.91,62.53],[-6.9,62.53],
    [-6.91,67.89],[-27.8,67.87],[-27.71,25.71]],
  reducido:[[-26.482,-47.522],[27.124,-46.739],[27.319,39.617],[-26.289,39.512]]
}

export const bendicho={
  real:[-265.69,261.64,-1.376],local:[-229.93,256.11,-1.62],
  borde:[[-7.311,6.968],[25.441,7.144],[28.266,8.843],[28.588,11.027],[16.185,33.472],[-7.369,24.644]],
  reducido:[[-2.216,.256],[9.868,1.052],[12.513,2.139],[12.513,6.927],[-2.268,7.211]]
}

const reservadas=[tagarete,ramonCajal,vallejo,adolfo,enfermeria,argentina]
const vertices=(origen,borde)=>borde.map(p=>offset(origen,...p,origen[2]))

// Las calles del plano local son distintas. Reservar cada plaza antes de
// rellenar los solares, sin cambiar el callejero ni las fincas del mapa.
export function plazasLocales(polygon){
  for(const plan of reservadas)polygon('park',vertices(plan.local,plan.reducido||plan.borde))
}

export function solaresPlazas(){
  const grid=new Grid(96)
  plazasLocales((_,puntos)=>grid.insert(puntos,bounds(puntos)))
  return grid
}

export function planoPlazas(city){
  if(!city.survey && city.map.source!=='local')return
  const grid=new Grid(64)
  for(const plan of [naveros,carabineros,oliveros,pezzi,gloria,parqueGoleta,bendicho,...reservadas]){
    const origen=city.survey?plan.real:plan.local
    if(!origen)continue
    const borde=!city.survey && plan.reducido || plan.borde
    const puntos=vertices(origen,borde)
    grid.insert(puntos,bounds(puntos))
  }
  return (x,z)=>{
    for(const puntos of grid.cell(x,z))if(inside(x,z,puntos))return true
    return false
  }
}
