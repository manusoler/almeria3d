import { aMuelle as p, amarresClub, muelle, pantalanes } from './amarres-club.js'
import { forecourt } from './forecourt.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { telescope } from './prismaticos.js'
import { sedeClub } from './sede-club.js'
import { walkLevel } from './suelo.js'

const barrio='Las Almadrabillas',muros='Club de Mar',puerto='Dique del Club de Mar'

export function* clubMar(world){
  const {city}=world
  if(!city.survey)return
  const pesca=city.vistasBarrio.get(barrio)?.get('PescaClub')
  const plaza=city.entrances.get(34)?.streetWalk?.leadIn
  if(!pesca?.streetWalk || !plaza || !(yield* sedeClub(world)))return
  yield
  forecourt(world,muelle,pantalanes,154,551)
  yield* amarresClub(world)
  const zona=paseoBarrio(city,barrio,11.38)
  const [x,z]=p(-1.338,55.38)
  const m=new LandmarkMesh()
  const visor=telescope(city,m,x,walkLevel(city,x,z),z,-.149111,-.035)
  if(!visor)return
  world.attachLandmark(x,z,m,4,91)
  const jardin=[128.294,846.151],borde=[133.885,839.77],coche=plaza.points[0]
  const inicio=zona.vista('VaraderoClub','De Las Almadrabillas al varadero',p(-144,-50.5),
    p(-105,-9),-.084,[coche,...plaza.points.slice(1,-2),borde,p(-157,-52.91),p(-147,-52.91)],
    {aliases:['Varadero del Club de Mar']})
  const entrada=zona.vista('PuertaClub','El pórtico de entrada del Club de Mar',p(-30.8,-51.03),
    p(-34.27,-47.74),-.248,[p(-.2,-51.15),p(-5.3,-50.89)])
  const lateral=zona.vista('Babor','Los ojos de buey del Club de Mar',p(-4.11,-25),
    p(-6.79,-30.01),-.372,[p(-.1,-25.02)])
  const terraza=zona.vista('ClubMar','Club de Mar · Las dos terrazas',p(-33,-9.285),
    p(-48.21,-17.953),-.185,[p(-33,0)],{aliases:['Club de Mar Almería','Club náutico']})
  if(!inicio || !entrada || !lateral || !terraza)return
  const mastiles=zona.vista('Mastiles','El rótulo entre las palmeras',p(-55,-9.138),
    p(-51.77,-17.951),-.312,[p(-33,0),terraza.access,p(-45.4,-9.232)])
  if(!mastiles)return
  const paso=[p(-57,-6.113),p(-57,0),p(-57,4.812)]
  const pantalan=zona.vista('Pantalan','Los veleros del pantalán',p(-42.641,5.749),
    p(-54,24),.029,[p(-33,0),terraza.access,p(-45.4,-9.232),mastiles.access,...paso])
  const linea=pesca.streetWalk.points
  const quiebro=p(.04,53.42)
  const lejos=zona.vista(visor.key,'Prismáticos del Club de Mar',visor.access,visor.face,visor.pitch,
    [...linea.slice(0,3),quiebro],{aliases:['Mirador de los veleros']})
  if(!pantalan || !lejos)return
  const camino=walkingPath(inicio.access)
  camino.leg(muros,p(-102.12,-50.3),p(-74.22,-50.4),p(-52.3,-50.63),entrada.access,
    p(-5.3,-50.89),p(-4.3,-43),lateral.access,p(-4.337,-13.745),p(-7.78,-10.65),
    terraza.access,p(-45.4,-9.232),mastiles.access,...paso)
  camino.leg(puerto,pantalan.access,p(-23.189,5.074),p(-11.337,4.99),linea[1],linea[2],quiebro,lejos.access)
  const paseo=inicio.parkWalk=lejos.parkWalk={points:camino.points,edges:camino.edges,hour:inicio.hour,
    from:'El varadero',to:'Los prismáticos del dique',activity:'PaseoDique',
    hint:'Rodea el Club de Mar, busca los veleros y mira por los prismáticos en el dique.',
    aliases:'Club de Mar pantalanes veleros paseo varadero barcos pesca puerto deportivo'}
  yield* zona.enlazar(paseo,[paso],[
    ['Las Almadrabillas',...plaza.points.slice(-2).reverse(),jardin,borde,p(-157,-52.91),p(-147,-52.91),inicio.access],
    [puerto,...linea.slice(2)]
  ])
}
