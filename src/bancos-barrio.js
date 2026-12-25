import { offset } from './math.js'

// Asientos con vistas en el plano incluido y en el aproximado. Dos coordenadas
// identifican un banco ya construido en la plaza. Si también se indica el giro
// se coloca uno en ese punto, siempre fuera de la calzada y las entradas.
const sites=[
  ['Centro',[34.12,54.31,-2.447],[19.76,70.76],[-116.51,28.41]],
  ['Casco histórico',[-285.23,-38.71,-1.951],[-277.15,-19.38,-1.249]],
  ['La Chanca',[-1123.58,-61.04,-.432],[-913.25,119.33,-2.041]],
  ['Pescadería',[-1709.95,509.9,-2.567],[-1463.78,222.36,0.91]],
  ['El Quemadero',[-273.85,-682.58,-2.384],[-346.49,-950.37,0.253]],
  ['Plaza de Toros',[211.55,-706.74,-0.083],[99.56,-638.33,-0.059]],
  ['Barrio Alto',[762.04,-736.72,-2.275],[727.57,-699.08,1.877]],
  ['Los Ángeles',[422.67,-1359.89,-.432],[183.78,-1560.54,-2.275]],
  ['Piedras Redondas',[1120.22,-2055.18,.009],[1210.39,-2083.55,0.257]],
  ['Torrecárdenas',[1630.71,-2382.89,0.699],[1651.55,-2365.56,0.064]],
  ['San Luis',[1132.86,-892.54],[1118.24,-852.92,-0.151]],
  ['Regiones Devastadas',[1160.79,-416.99,-1.716],[1164.96,-412.48,-1.618]],
  ['Nueva Andalucía',[996.64,49.1,-0.192],[1006.28,49,0.019],[999.1,43.55],[1003.6,42]],
  ['Los Molinos',[2218.11,-571.78,-2.719],[2224.97,-571.8]],
  ['El Diezmo',[1652.29,-587.87,-3.112],[1690.02,-524.6,-1.632]],
  ['La Goleta',[2258.72,369.9,0.456],[2211.13,285.32,-0.525]],
  ['Vega de Acá',[2987.8,1507.89],[3110.97,1649.83,-1.387]],
  ['Cortijo Grande',[1701.8,1103.57],[1676.55,1093.37,0.242]],
  ['Ciudad Jardín',[1312.94,1040.02,1.915],[1320.23,1056.11,1.421]],
  ['El Zapillo',[1516.1,1742.02,-2.387],[1469.12,1720.61]],
  ['Nueva Almería',[1768.74,1836.16,-0.176],[1762.1,1835.3,-0.071]],
  ['Oliveros',[675.68,566.83,2.448],[694.64,574.99,2.894]],
  ['Puerto de Almería',[-323.86,801.77,-2.083],[-819.84,696.89,2.315]],
  ['Las Almadrabillas',[125.21,847.15,-1.726],[123.67,856.42,-1.203]],
  ['San Miguel',[943.38,1298.23,-2.597],[1001.02,1285.91,-2.63]],
  ['La Cañada',[4981.44,-70.04,.438],[4989.3,-56,-0.206]],
  ['Universidad',[5464.56,1255.09,-0.654],[5452.6,1264.74]],
  ['Costacabana',[6994.2,575.75],[7160.51,1035.3,-2.253]],
  ['Barranco Caballar',[-2503.84,1256.42,1.711],[-2502.62,1260.02,1.71]],
  ['El Puche',[2660.62,-399.66,-.194],[2666.02,-403.07]],
  ['Araceli',[1109.21,-1796.2],[895.66,-1714.82,-0.41]],
  ['Altamira',[706.9,133.35,1.617],[572,39.88,1.242]],
  ['La Hoya',[-489.28,-172.68,-1.965],[-507.18,-189.58,-2.333]],
  ['La Loma',[2578.12,-2423.59,1.611],[2609.84,-2413.94,-0.084]]
]

export function* reserveBenches(city){
  const stops=city.restStops=new Map()
  const local=city.map.source==='local'
  if(!city.survey && !local)return
  let count=0
  for(const [name,included,approx,parking,localParking] of sites){
    if(++count%12===0)yield
    const [x,z,yaw]=local?approx:included
    const existing=city.districtViews?.get(name)?.bench ||
      city.obstacles.cell(x,z).find(o=>o.type==='bench' && Math.hypot(o.x-x,o.z-z)<.03)
    if(!existing && (yaw==null || city.collision(x,z,1.14) || !city.site(x,z,2.4,.967,yaw,0)))continue
    const seat=existing||city.prop('bench',x,z,yaw,.469,.948)
    const at=v=>offset([seat.x,seat.z],0,v,seat.yaw)
    const access=at(-1.114)
    if(city.collision(...access,.341))continue
    seat.neighbourhood=name
    stops.set(name,{seat,p:access,access,face:at(-15),pitch:.035,description:'Banco con vistas',
      carAccess:local?localParking:parking})
  }
}
