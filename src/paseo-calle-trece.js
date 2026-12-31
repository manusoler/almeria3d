import { cruceEgea } from './cruce-egea.js'
import { along, offset } from './math.js'
import { salaCalleTrece } from './sala-calle-trece.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p } from './paseo-silva.js'
import { walkingPath } from './paseos.js'
import { ventanasCalleTrece } from './ventanas-calle-trece.js'

const san='Calle San Pedro',egea='Calle Antonio González Egea'

export function* paseoCalleTrece(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',17.71),grupo=city.vistasBarrio.get('Centro')
  const anterior=grupo?.get('FrenteAPiripi'),ruta=anterior?.parkWalk,atrio=grupo?.get('PuertaEsclavas')?.parkWalk
  if(!ruta || !anterior.streetWalk || !atrio)return
  const local=yield* ventanasCalleTrece(city)
  if(!local)return
  yield* cruceEgea(world)
  yield
  const desde=[anterior.carAccess,...anterior.streetWalk.points.slice(1)]
  const angulo=Math.atan2(local.t.dz,local.t.dx)
  const umbral=offset(local.t.wall,3.325,1.146,angulo)
  // Al salir del billar, el GPS puede retomar el paseo en ambos sentidos
  // desde la puerta de cristal, sin cortar por el atrio de las Esclavas.
  const escaparate=along(atrio.points.at(-2),umbral,.38)
  const eje=[p(30.88,54.541),p(30.114,57.199),p(30.713,60.229),atrio.points.at(-4),
    p(30.887,65.427),p(30.144,69.385),p(29.832,72.514),escaparate,p(29.427,78.053),
    p(29.106,80.34),p(29.303,83.37),p(28.894,85.661),p(27.452,87.337),p(25.29,88.466),
    p(22.347,88.239),p(19.282,88.206),p(16.273,88.725)]
  const vista=(key,nombre,i,face,pitch,t)=>{
    const v=zona.vista(key,nombre,eje[i],face,pitch,[...desde,...eje.slice(0,i)])
    if(t && v){
      const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=v
      t.arrival={access,streetWalk,face,pitch,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=vista('BancosSanPedro','A la sombra entre los dos pubs',0,p(27.159,63.684),-.112)
  vista('PortonTrece','El 6 de San Pedro',4,p(23.691,71.34),-.165)
  vista('VueltaSanPedro','Las terrazas frente a las Esclavas',5,p(24.895,78.121),-.747)
  vista('EntradaTrece','La puerta frente al atrio',6,p(24.413,76.286),-.118)
  vista('CalleTrece','Calle 13, junto al cruce de González Egea',8,local.t.face,-.107,local.t)
  vista('VinilosTrece','Las pegatinas en los cristales de Calle 13',9,p(25.057,81.652),-.073)
  vista('CruceGuzman','El giro hacia la calle Guzmán',10,p(31.209,87.631),.174)
  vista('AleroEgea','La esquina de los balcones',12,p(24.68,84.177),-.792)
  const fin=vista('PortalEgea','La persiana de Calle 13',16,local.lateral.face,-.172)
  if(!inicio || !fin)return
  const puerta=zona.vista('PuertaTrece','La puerta de cristal de Calle 13',umbral,
    offset(local.t.wall,3.325,.136,angulo),-.129,[...desde,...eje.slice(0,7)])
  if(puerta)salaCalleTrece(city,local.t,puerta)
  yield

  const r=walkingPath(inicio.access)
  r.leg(san,...eje.slice(1,12))
  r.leg(egea,...eje.slice(12))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoCalleTrece',hour:inicio.hour,
    from:'San Pedro entre Piripi y Maracas',to:'Calle 13 por las Esclavas',
    aliases:'Centro pubs Calle 13 Campanilla San Pedro Antonio González Egea Las Esclavas',
    hint:'Pasa entre el portal de las Esclavas y las ventanas de pegatinas. Gira a la derecha debajo de los balcones y sigue hasta la persiana oscura.'}
  paseo.ramales=[[san,eje[6],umbral,escaparate],[san,inicio.access,...ruta.points.slice(0,8)],['Calle Padre Luque',...ruta.points.slice(7)],
    [san,...atrio.points.slice(-4)],...ruta.ramales]
  return {paseo,calles:zona.calles}
}
