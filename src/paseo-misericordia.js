import { walkingPath } from './paseos.js'

export const pasoPlazaAnton=[[-732.538,43.523],[-732.471,48.002],[-732.404,52.482]]

// La acera oeste de San Juan llega hasta la explanada de la iglesia.
// Tras pasar frente a su puerta se sigue por la acera alta de General Luque.
function almedina(r,zona,fin,cruces){
  const plaza=pasoPlazaAnton
  const portal=[[-733.288,171.009],[-734.212,168.665],[-735.136,166.32]]
  cruces.push(plaza,portal)
  r.leg('Plaza de San Antón',...plaza,[-727.45,54.031],[-719.068,53.877],[-698.554,57.836])
  r.leg('Calle San Juan',[-695.075,57.24],[-677.187,100.621],[-668.839,123.308],[-661.07,139.688])
  // Bordear el último árbol de la explanada y la boca de Chafarinas.
  r.leg('Calle General Luque',[-677.165,144.184],[-699.512,152.667],[-704.293,153.705],
    [-709.151,154.77],[-712.758,157.467],portal[2],fin.access)
  zona.llegar(fin,portal.slice(1))
}

// En el plano local el portón da a la calle de la Unión. Usar los
// pasos de la Estación y la Rambla para rodear la manzana triangular.
function manzana(r,zona,fin,cruces){
  const estacion=[[-750.386,77.745],[-748.475,81.236],[-746.563,84.727]]
  const rambla=[[-745.847,91.108],[-748.579,94.772],[-751.311,98.435]]
  const union=[[-745.378,149.346],[-746.497,145.839],[-747.616,142.332]]
  cruces.push(estacion,rambla,union)
  r.leg('Calle de la Estación',...estacion)
  r.leg('Calle de la Rambla',...rambla)
  r.leg('Calle de la Estación',[-754.002,101.12],[-752.897,137.374],[-752.007,140.543])
  r.leg('Calle de la Unión',[-750.903,141.608],fin.access)
  zona.llegar(fin,union.slice(1))
}

export function paseoMisericordia(city,zona,inicio,salida,cruces){
  const fin=city.vistasBarrio.get('Casco histórico')?.get('PortalDefensa')
  if(!fin)return
  const r=walkingPath(inicio.access)
  r.leg('Ermita de San Antón',...salida.slice(0,-1).reverse(),cruces[0][0])
  if(city.survey)almedina(r,zona,fin,cruces)
  else manzana(r,zona,fin,cruces)
  const {carAccess,streetWalk,continueOnFoot}=fin
  Object.assign(city.rooms.get(fin.roomId),{carAccess,streetWalk,continueOnFoot})
  return inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoMisericordia',
    hour:11.697,from:'Ermita de San Antón',to:'Patio de los Naranjos',
    hint:'Sal por la cancela de la ermita y baja hasta el portón de Defensa. Entra para ver los naranjos.',
    aliases:'Misericordia La Hoya San Juan General Luque Almedina Defensa'}
}
