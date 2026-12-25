import { bounds, inside, offset } from './math.js'
import { libre } from './levante-arquitectura.js'
import { SURFACE } from './terrain.js'

// Algunos recintos etiquetados como greenhouse_horticulture llegan sólo
// como suelo de cultivo. Son cuerpos separados según la ortofoto, con
// retranqueos para las calles de servicio y la entrada a cada cubierta.
// La forma de la cubierta y el portón son los de los demás invernaderos.
export const parrales=[
  // Camino de la Juaida.
  [4838.13,-2068.28,57.66,49.67,-.174],
  [4833.5,-2136.36,67,39,-.173],
  // Por debajo de la carretera de Níjar.
  [6691.4,-674.3,61.11,30.75,-.484],
  [6761.03,-708.4,79,35,-.517],
  [6833.6,-750.3,47,37,-.517],
  // Al sur de La Cañada, junto al campo del aeropuerto.
  [6159.25,68.81,91,61,-.172],
  [6301.62,341.12,51,161,-.126],
  [6347.25,459.21,26.9,74.13,-.013],
  [6449.47,480.29,66.05,39.94,-.088],
  [6500.23,217.78,65.48,63.58,-.386],
  [6599.37,479.91,38,88,-.318],
  // Entre Venta Gaspar y el borde norte.
  [5333.66,-3467.82,79,88,-.316],
  [5521.83,-3376.78,40.67,76.1,-.081],
  [5681.06,-2904.3,40.68,61.31,-.075],
  [5688.64,-3127.63,62,94,-.097],
  [4985.38,-3736.63,75,79,-.373],
  [5090.99,-3794.13,43,78,-.443],
  [5471.09,-3687.52,59.84,59.12,-.685],
  [5650.88,-3657.93,29.22,56.73,-.421],
  // Cortijillos y carretera de Venta Cabrera.
  [6932.57,-1430.41,61.79,38.41,-.299],
  [6947.39,-1546.21,93,42,-.211],
  [6972.77,-1245.15,81,56,-.24],
  [7058.49,-1256.62,42.4,49.85,-.279],
  [7067.87,-1117.45,34.51,24.79,-.272],
  [7129.12,-1196.92,37.01,69.28,-.193],
  [6529.03,-923.23,64.53,100.59,-.317],
  [6610.59,-942.89,50.3,87.31,-.119],
  [6678.03,-943.48,43.55,61.88,-.078],
  [6751.99,-962.56,41.47,78.34,-.017],
  [6832.07,-972.45,47.9,104.67,-.031],
  [6833.66,-1058.42,39,54,-.055],
  // Bancales del extremo norte del plano.
  [4706.84,-4673.53,63,131,-.407],
  [4775.84,-4559.25,91,34,.137],
  [4987.16,-4226.11,64,76,-.27],
  [5062.83,-4234.3,71,57,-.192],
  [5163.37,-4264.95,104,27,-.298],
  [5050.18,-4110.72,78.77,97.75,-.425],
  [5165.11,-4148.94,91,111,-.388],
  [5269.59,-4178.27,66,81,-.44],
  [4817.89,-4232.58,84,62,-.542],
  [4954.03,-4345.4,81,62,.091],
  [5044,-4322.89,55,47,-.101],
  [5002.15,-4496.09,52.33,34.59,.415],
  [4956.97,-4717.73,94,77,-.472],
  [5035.19,-4658.91,78,87,-.439],
  [5142.27,-4396.22,102.49,48.4,-.047],
  [5173.44,-4344.46,103,35,-.077]
]

function completar(city,parcelas,[x,z,w,d,a]){
  if(!libre(city,x,z,w+6.78,d+6.78,a))return
  const recinto=parcelas.find(s=>inside(x,z,s.points))
  if(!recinto)return
  const p=(u,v)=>offset([x,z],u,v,a)
  const esquinas=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const puntos=esquinas.map(([u,v])=>p(u*w*.5,v*d*.5))
  for(const [u,v] of esquinas){
    if(!inside(...p(u*(w*.5+3.46),v*(d*.5+3.46)),recinto.points))return
  }
  const nx=Math.ceil(w/7),nz=Math.ceil(d/7)
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
    const [u,v]=p((i/nx-.5)*w,(j/nz-.5)*d)
    if(city.land.type(u,v)!==SURFACE.fields || city.stepAt(u,v)!=null)return
  }
  city.addBuilding({points:puntos,type:'greenhouse'},bounds(puntos))
}

export function* cubrirParrales(city){
  const parcelas=city.map.areas.filter(s=>s.kind==='fields')
  for(const [i,datos] of parrales.entries()){
    completar(city,parcelas,datos)
    if(i%5===4)yield
  }
}
