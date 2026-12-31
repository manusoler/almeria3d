import { aulaMarbe } from './aula-marbe.js'
import { districtRooms } from './rooms.js'
import { marbe } from './marbe.js'
import { offset } from './math.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

function llegada(t,v){
  if(!v)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

function estacionados(city){
  // Conservar los dos accesos al bordillo y el hueco delante de Marbe.
  for(const [x,z,a,modelo] of [[1907.198,-1629.971,.094,0],[1906.498,-1624.853,.135,4],
      [1904.858,-1613.83,.136,7],[1903.41,-1608.741,.288,1]]){
    const cabe=[-1.42,0,1.42].every(d=>{
      const q=offset([x,z],0,d,a)
      return !city.collision(...q,1.073) && !city.net.surface(...q,1.18,true)
    })
    if(cabe)city.prop('parked',x,z,a+Math.PI,1.26,1.53,modelo)
  }
}

export function* paseoMarbe(world){
  const {city}=world
  if(!city.survey)return
  const b=marbe(city)
  if(!b)return
  const hora=11.095,barrio='La Loma',calle='Calle Costa de la Luz'
  const zona=paseoBarrio(city,barrio,hora)
  const inicio=city.vistasBarrio.get(barrio)?.get('Villablanca')
  const curva=[1905.89,-1635.425],acceso=[1899.987,-1602.377],vecinos=[1896.409,-1593.193]
  estacionados(city)
  // Al salir por la izquierda, seguir el bordillo hasta la puerta del
  // conductor antes de atravesar la franja de aparcamiento.
  const fin=zona.vista('Marbe','Academia de Inglés Marbe · Costa de la Luz, 92',acceso,b.local.face,-.179,
    [[1907.402,-1603.382],[1907.097,-1602.34],[1901.12,-1602.115]],{roomId:districtRooms.marbe,aliases:'Villablanca academia Marbe idioma inglés English'})
  const portal=zona.vista('PortalLuz','El portal de Costa de la Luz, 94',vecinos,b.entrada.face,-.137,
    [[1904.18,-1592.6],[1903.759,-1591.598]])
  if(fin)aulaMarbe(city,b.local,fin)
  llegada(b.local,fin)
  llegada(b.entrada,portal)
  zona.vista('CostaLuz','La curva de Costa de la Luz',curva,[1898,-1618],-.221,
    [[1912.63,-1635.46],[1912.536,-1634.378]],{aliases:'Calle Costa de la Luz Villablanca'})
  if(!inicio || !fin)return
  yield
  const camino=[[2024.63,-1686.855],[2019.93,-1692.18],[2016.82,-1694.68],[2013.83,-1700.16]]
  zona.llegar(inicio,[[2024.45,-1719.56],[2018.87,-1710.9],...camino.slice().reverse()])
  const luz=[[1918.826,-1680.188],[1914.202,-1679.254],[1909.58,-1678.319]]
  const entrada=[[1906.601,-1655.33],[1906.614,-1652.4],[1906.621,-1649.533]]
  const r=walkingPath(inicio.access)
  r.leg('Parque de las Tormentas',...camino,[2001.27,-1697.66],[1993.01,-1695.51],
    [1990.86,-1693.97],[1989.31,-1690.63],[1974,-1686.94],[1963.94,-1682.65],
    [1955.81,-1678.13],[1941.04,-1673.56],[1928.11,-1672],[1921.45,-1671.43],[1920.56,-1680.06])
  r.leg(calle,...luz,[1907.82,-1676.37],[1906.86,-1659.22],[1906.12,-1656.899],...entrada,curva,
    [1902.63,-1621.12],[1901.25,-1612.01],[1899.75,-1605.69],acceso)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoMarbe',hour:hora,
    from:'Parque de las Tormentas',to:'Academia de Inglés Marbe',
    hint:'Bordea el parque por los senderos altos y baja por la acera de los portales hasta los vinilos del 92. Entra y pasa por la izquierda del mostrador para llegar al aula.',
    aliases:'Villablanca inglés Marbe calle Costa de la Luz'}
  yield* zona.enlazar(paseo,[luz,entrada],[[calle,acceso,[1897.64,-1598.49],vecinos]])
}
