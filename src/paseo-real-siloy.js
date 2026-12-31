import { casasRealSiloy } from './casas-real-siloy.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const real='Calle Real',siloy='Calle Siloy'

export function* paseoRealSiloy(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',17.062),g=city.vistasBarrio.get('Centro')
  const eva=g?.get('EvaTrajano'),union=g?.get('DesdeSiloy'),ofalia=g?.get('HaciaOfalia')?.parkWalk
  const egea=g?.get('EntradaEgea')?.parkWalk,luque=g?.get('LaGuacha')
  if(!eva || !union || !ofalia || !egea || !luque)return
  const local=yield* casasRealSiloy(city)
  if(!local)return
  yield

  // Seguir los impares, por fuera del árbol de González Egea.
  // El chaflán a la entrada de la Unión es el paso más estrecho.
  const eje=[eva.access,
    [-135.031,199.568],[-136.126,197.751],[-137.43,196.84],[-137.594,194.952],[-138.113,191.05],
    [-138.46,187.129],[-138.67,184.04],[-138.849,180.918],[-139.086,176.001],[-139.367,170.255],
    [-139.453,165.887],[-139.479,160.422],[-139.508,155.893],[-139.25,153.99],[-138.76,151.537],
    [-138.771,148.518],[-138.431,145.718],[-139.022,143.932],[-140.727,141.55],[-140.214,138.21],
    [-139.567,134.062],[-138.755,130.75],[-137.813,126.416],[-136.882,122.439],[-135.836,117.693],
    [-134.589,113.176],[-133.614,109.478],[-132.557,105.084],[-131.666,101.827],[-130.563,97.344],
    [-129.643,93.466],[-128.618,90.701],[-127.742,88.233],[-127.018,85.035],[-126.34,81.97],
    [-125.341,78.111],[-124.347,74.816],[-123.103,71.588],[-121.865,68.169],[-120.88,65.811],
    [-119.88,63.121],[-119.482,61.798],[-119.208,61.206],union.access]
  const vista=(key,nombre,i,frente,pitch,nombres)=>{
    const via=i<21?[eva.carAccess,...eje.slice(0,i)]:[union.carAccess,...eje.slice(i+1).reverse()]
    return zona.vista(key,nombre,eje[i],frente,pitch,via,{nombres})
  }
  const inicio=vista('DesdeEva','La subida de Real desde Eva',0,[-137.59,192.34],-.189)
  vista('BlancaReal','La casa blanca de la esquina de Eduardo Pérez',4,[-142.022,191.315],-.421)
  vista('BarreraReal','Las barreras del aparcamiento de Real',10,[-138.5,171.895],-.081,
    ['Parking Calle Real','Aparcamiento de la calle Real','Real 53-55'])
  vista('PortonReal','Las rejas y el portón del 44',11,[-144.111,160.473],-.397)
  vista('EsquinaInfanta','El cruce de Infanta y González Egea',15,[-142.115,147.216],-.236)
  vista('BalconReal','Los balcones del 43 al salir de la curva',20,[-137.217,127.613],-.24)
  vista('ArcosReal43','La piedra de la casa del 43',24,[-135.88,122.928],-.426)
  const bosque=vista('BosqueReal','La cafetería El Bosque Encantado',27,[-132.634,109.155],-.452)
  if(bosque){
    const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=bosque
    local.arrival={access,streetWalk,face,pitch,carAccess,continueOnFoot}
  }
  vista('MiradorReal41','Las terrazas a los lados del 41',29,[-133.419,111.421],-.718)
  vista('RealLuque','Del balcón amarillo a Padre Luque',31,[-130.261,97.876],-.531)
  vista('EsquinaSiloy','La curva de Real hacia Siloy',33,[-126.47,86.055],-.253)
  vista('PortalSiloy','La hilera de persianas al llegar a la Unión',37,[-121.824,71.956],-.18)
  const fin=vista('HaciaLaUnion','La esquina de Siloy y la Unión',44,[-112.17,61.182],-.116)
  if(!inicio || !fin)return
  yield

  const r=walkingPath(inicio.access)
  r.leg(real,...eje.slice(1,34))
  r.leg(siloy,...eje.slice(34))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoRealSiloy',hour:inicio.hour,
    from:'Eva en Trajano',to:'Real y Siloy hasta la Unión',
    aliases:'Centro calle Real aparcamiento El Bosque Encantado calle Siloy',
    hint:'Pasa por la acera de las barreras. Deja atrás González Egea y Padre Luque y rodea la punta de la manzana para salir a la Unión.'}
  paseo.ramales=[['Calle Antonio González Egea',eje[15],[-135.47,150.262],[-130.862,150.461],[-123.957,150.985],[-117.161,151.746],[-110.681,152.871],[-105.467,153.09],egea.points[7]],
    ['Calle Padre Luque',eje[33],[-124.419,89.954],[-120.805,91.275],[-115.64,93.01],[-112.46,95.06],[-107.364,96.728],[-101.214,98.78],[-96.141,100.789],[-93.459,102.295],luque.access],
    ['Calle Conde Ofalia',...ofalia.points],...ofalia.ramales]
  return {paseo,calles:zona.calles}
}
