import { frentesSocrates } from './frentes-socrates.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p } from './paseo-silva.js'
import { walkingPath } from './paseos.js'

const calle='Calle Sócrates'

export function* paseoSocrates(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',16.274),grupo=city.vistasBarrio.get('Centro')
  const anterior=grupo?.get('VueltaPostigo'),ruta=anterior?.parkWalk,trajano=grupo?.get('EntradaTrajano')?.parkWalk
  if(!ruta || !anterior.streetWalk || !trajano)return
  yield* frentesSocrates(city)
  yield
  const desde=[anterior.carAccess,...anterior.streetWalk.points.slice(1)]
  const eje=[anterior.access,p(85.524,82.08),p(85.793,84.909),p(86.113,87.695),p(86.287,90.507),
    p(87.078,93.345),p(87.51,96.027),p(87.631,98.353),p(87.649,101.218),p(88.133,104.451),
    p(88.126,106.994),p(89.191,109.567),p(89.487,112.207),p(89.821,115.063),p(90.564,117.391),
    p(91.091,119.694),p(91.528,122.611),p(91.837,125.902),trajano.points[7]]
  const vista=(key,nombre,i,face,pitch)=>{
    const via=i?desde.concat(eje.slice(1,i)):desde.slice(0,-1)
    return zona.vista(key,nombre,eje[i],face,pitch,via)
  }
  const inicio=vista('BocaSocrates','El atajo entre Guzmán y Trajano',0,p(86.28,92.481),-.105)
  vista('EsquinaSocrates','La placa de la esquina de Sócrates',3,p(85.216,90.881),-.458)
  vista('DiezSocrates','Los balcones del diez',4,p(85.785,96.246),-.652)
  vista('LateralOfalia','La espalda de Conde Ofalia',6,p(88.358,91.433),-.573)
  vista('SillarSocrates','La piedra de la casa del doce',8,p(87.25,106.818),-.645)
  vista('GatoSocrates','El gato de la ventana del doce',9,p(87.29,103.838),.475)
  vista('RejaDoce','El balcón sobre el geranio',10,p(86.981,102.331),-.754)
  vista('VentanaBaja','El farol sobre la ventana baja',12,p(89.512,108.516),-.251)
  vista('CatorceSocrates','Los arcos del catorce',14,p(89.702,123.993),-.484)
  vista('FondoSocrates','Ya se ve el mirador de madera',16,p(93.033,131.437),-.331)
  const fin=vista('LlegadaTrajano','De la sombra de Sócrates al mirador',18,p(90.259,120.338),-.141)
  if(!inicio || !fin)return
  yield

  const r=walkingPath(inicio.access)
  r.leg(calle,...eje.slice(1))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoSocrates',hour:inicio.hour,
    from:'Esquina de El Postigo',to:'Trajano por el callejón de Sócrates',
    aliases:'Centro gato ventana Sócrates Trajano Guzmán',
    hint:'Pasa por las tres casas de la derecha. Hay un gato en la ventana del doce. Al fondo se ve el mirador de Trajano.'}
  paseo.ramales=[['Calle Guzmán',...ruta.points],...ruta.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
