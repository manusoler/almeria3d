import { offset } from './math.js'
import { contorno, frente } from './levante-arquitectura.js'
import { edificio } from './fincas.js'
import { circular } from './plaza-circular.js'
import { colegiosCentro } from './colegios-centro.js'
import { moscardo } from './moscardo.js'
import { diputacion } from './diputacion.js'
import { reyesCatolicos } from './reyes-catolicos.js'
import { motosCentro } from './motos-centro.js'
import { ramblaCentro } from './rambla-centro.js'
import { mobiliarioPaseo } from './mobiliario-paseo.js'
import { plazasPaseo } from './plazas-paseo.js'
import { amalia } from './amalia.js'
import { paseosCentro } from './paseos-centro.js'
import { frentesCentro } from './frentes-centro.js'
import { edificiosPaseo } from './edificios-paseo.js'
import { edificiosOrbera } from './edificios-orbera.js'
import { orberaNavarro } from './orbera-navarro.js'
import { orberaSanLeonardo } from './orbera-san-leonardo.js'
import { lucesGarbin } from './gonzalez-garbin.js'
import { sanLeonardo } from './san-leonardo.js'
import { casaSindical } from './casa-sindical.js'
import { tiendasJavierSanz } from './tiendas-javier-sanz.js'
import { fincasCentro } from './locales-centro.js'
import { orberaCentro } from './orbera.js'
import { ulpianoDiaz } from './ulpiano-diaz.js'
import { teatroApolo } from './apolo.js'
import { casaPuche } from './casa-puche.js'
import { plazaBendicho } from './bendicho.js'
import { fotografia } from './fotografia.js'
import { refugios } from './refugios.js'
import { santuario } from './virgen-del-mar.js'
import { escuelaArte } from './escuela-arte.js'
import { plazaVirgen } from './plaza-virgen.js'
import { sanAnton, sanJuan } from './almedina.js'
import { sebastian, sanPedro, santiago } from './templos-centro.js'

export function* centro(world){
  const {city}=world
  teatroApolo(world)
  yield
  const reloj=edificio(city,{barrio:'Centro',key:'Sebastian',nombre:'Iglesia de San Sebastián',
    real:[141.65,-238.94,0,[-13.19,21.8,-.348]],local:[135.28,-241.4,0,[-3.23,14.2,-.311]],
    ancho:21.88,alto:16.073,dibuja:sebastian,hora:16.09})
  if(reloj){
    const f=frente(contorno(reloj),0),s=f.w/21.88
    const [x,z]=offset([f.x,f.z],-7.21*s,-3.83*s,f.yaw)
    const w=6.261*s,y=city.land.base(reloj.cx,reloj.cz)+reloj.height+.196*w
    for(let i=0;i<4;i++)world.clock(x,y,z,w*.5+.115*s,f.yaw+i*Math.PI/2,w*.107)
  }
  edificio(city,{barrio:'Centro',key:'SanPedro',nombre:'Parroquia San Pedro',descripcion:'Iglesia de San Pedro · Plaza',
    real:[-54.7,27.97,25,[-7,25.22,-.325]],local:[-57.05,10.29,1,[-7.87,15.72,-.338]],
    ancho:13.33,alto:15.849,dibuja:sanPedro,hora:16.22})
  edificio(city,{barrio:'Centro',key:'Santiago',nombre:'Parroquia de Santiago Apóstol',descripcion:'Iglesia de Santiago · Calle de las Tiendas',
    real:[-99.92,-136.16,16,[-3.975,4.79,-.56]],local:[-89.56,-129.01,1,[-.1,16.86,-.339]],
    alto:city.survey?14.24:9.529,dibuja:santiago,hora:17.02})
  yield
  edificio(city,{barrio:'Casco histórico',key:'Almedina',nombre:'Iglesia San Juan Evangelista',
    descripcion:'San Juan de la Almedina',aliases:['Mezquita Mayor','San Juan Evangelista'],
    real:[-679.53,171.19,3,[17.728,7.93,-.365,11.44]],local:[-672.2,156.11,3,[.1,11.54,-.205]],
    alto:11.111,dibuja:sanJuan,hora:9.66})
  edificio(city,{barrio:'La Hoya',key:'SanAnton',nombre:'Ermita de San Antón',
    real:[-736.35,26.12,1,[-.03,7.74,-.146]],local:[-737.93,59.06,3,[-.03,9.64,-.126]],
    alto:5.72,dibuja:sanAnton,hora:14.42})
  yield
  if(casaPuche(world))plazaBendicho(world)
  yield
  fotografia(world)
  yield
  refugios(world)
  yield
  const santuarioMar=edificio(city,{barrio:'Centro',key:'VirgenMar',nombre:'Parroquia Virgen del Mar',descripcion:'Santuario de la Virgen del Mar',
    real:[-59.95,299.63,0,[-.72,11.54,-.411,1,0]],local:[-89.97,289.15,1,[.06,8.35,-.303]],
    aliases:['Santo Domingo','Patrona de Almería'],dibuja:santuario,ancho:18.75,alto:11.32,portalPropio:true,hora:13.996})
  yield
  escuelaArte(world)
  yield
  if(santuarioMar)plazaVirgen(world)
  yield
  yield* circular(world)
  // La vista de la Compañía de María llega a la acera de los pares.
  // Corregir su alineación antes de comprobar que cabe el peatón.
  if(city.survey){
    orberaNavarro(city)
    const finca=fincasCentro(city)
    const garbin=orberaSanLeonardo(city,finca)
    if(garbin)lucesGarbin(world,garbin)
    casaSindical(city,finca)
    tiendasJavierSanz(city,finca)
    yield
  }
  yield* colegiosCentro(world)
  if(city.survey)yield* moscardo(world)
  if(city.survey)yield* sanLeonardo(world)
  yield* ramblaCentro(world)
  yield* plazasPaseo(world)
  yield* amalia(world)
  yield* mobiliarioPaseo(city)
  yield* edificiosPaseo(world)
  yield* edificiosOrbera(city)
  yield* orberaCentro(world)
  yield* ulpianoDiaz(world)
  yield* diputacion(world)
  yield* reyesCatolicos(world)
  motosCentro(world)
  yield
  yield* frentesCentro(city)
  paseosCentro(city)
}
