import { frentesCuatroCalles } from './frentes-cuatro-calles.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p } from './paseo-silva.js'
import { walkingPath } from './paseos.js'

const san='Calle San Pedro',tr='Calle Trajano'

export function* paseoCuatroCalles(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',21.262),grupo=city.vistasBarrio.get('Centro')
  const anterior=grupo?.get('CruceGuzman'),ruta=grupo?.get('PortalEgea')?.parkWalk
  const plaza=grupo?.get('EntradaEgea')?.parkWalk,trajano=grupo?.get('EntradaTrajano')?.parkWalk
  if(!ruta || !plaza || !anterior?.streetWalk || !trajano)return
  const t=yield* frentesCuatroCalles(city)
  if(!t)return
  yield
  const desde=[anterior.carAccess,...anterior.streetWalk.points.slice(1)]
  const eje=[ruta.points[10],ruta.points[11],p(32.163,86.739),p(35.121,88.165),p(36.448,90.243),
    p(37.329,93.515),p(37.827,96.142),p(38.475,98.918),p(39.382,101.256),p(39.455,104.122),
    p(38.971,106.654),p(39.349,109.326),p(39.99,111.422),p(40.957,114.916),p(42.254,117.733),
    p(43.245,120.369),p(43.613,123.118),p(43.218,125.539),p(43.574,128.411),p(44.026,131.447),
    p(44.846,134.076),p(45.286,136.72),trajano.points[18]]
  const vista=(key,nombre,i,face,pitch)=>{
    const via=i?desde.concat(eje.slice(1,i)):desde.slice(0,-1)
    return zona.vista(key,nombre,eje[i],face,pitch,via)
  }
  const inicio=vista('HaciaCuatro','Por San Pedro hasta las Cuatro Calles',0,p(36.632,91.283),-.084)
  vista('MiradorGuzman','El mirador que dobla hacia Guzmán',2,p(40.31,92.983),-.42)
  vista('CasaSanPedro','El balcón blanco de San Pedro',5,p(41.47,101.44),-.425)
  vista('OnceSanPedro','La puerta del once de San Pedro',8,p(41.538,102.433),-.162)
  vista('VolutasCuatro','El farol sobre la celosía',10,p(43.71,114.372),-.523)
  const pub=vista('PubCuatro','Las dos puertas del pub 4 Calles',12,t.face,-.138)
  vista('VentanaCuatro','Las luces junto a la puerta',13,p(43.942,115.217),-.081)
  vista('EntrePubs','Los balcones en el último tramo de San Pedro',16,p(46.049,126.223),-.491)
  vista('EsquinaDalia','El desembarco de San Pedro frente a la calle Dalia',19,p(47.627,140.954),-.071)
  const fin=vista('HastaTrajano','De la esquina de San Pedro a Trajano',22,p(69.241,131.896),-.082)
  if(!inicio || !fin || !pub)return
  const {access,streetWalk,face,pitch,carAccess,continueOnFoot}=pub
  t.arrival={access,streetWalk,face,pitch,carAccess,continueOnFoot}
  yield

  const r=walkingPath(inicio.access)
  r.leg(san,...eje.slice(1,-1))
  r.leg(tr,eje.at(-1))
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoPubCuatro',hour:inicio.hour,
    from:'Cruce de González Egea',to:'Trajano por el pub 4 Calles',
    aliases:'Centro pubs Cuatro Calles San Pedro Guzmán Dalia disco',
    hint:'Pasa bajo los tres balcones blancos. El pub tiene dos puertas bajo un farol. Sigue hasta que veas la calle Dalia al otro lado de Trajano.'}
  paseo.ramales=[[san,...ruta.points.slice(0,12)],['Calle Antonio González Egea',...plaza.points],
    [tr,...trajano.points.slice(1)],['Calle Conde Ofalia',...trajano.points.slice(0,2)],
    ...plaza.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
