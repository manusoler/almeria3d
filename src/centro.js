import { edificio } from './fincas.js'
import { circular } from './plaza-circular.js'
import { colegiosCentro } from './colegios-centro.js'
import { moscardo } from './moscardo.js'
import { paseoArtes } from './paseo-artes.js'
import { artesRonda } from './artes-ronda.js'
import { diputacion } from './diputacion.js'
import { reyesCatolicos } from './reyes-catolicos.js'
import { motosCentro } from './motos-centro.js'
import { ramblaCentro } from './rambla-centro.js'
import { mobiliarioPaseo } from './mobiliario-paseo.js'
import { plazasPaseo } from './plazas-paseo.js'
import { amalia } from './amalia.js'
import { ponientePurchena } from './purchena.js'
import { toldosCentro } from './entoldado.js'
import { jovellanos } from './jovellanos.js'
import { realTiendas } from './real-tiendas.js'
import { paseoAzara } from './paseo-azara.js'
import { paseosCentro } from './paseos-centro.js'
import { paseoMercado } from './paseo-mercado.js'
import { frentesCentro } from './frentes-centro.js'
import { edificiosPaseo } from './edificios-paseo.js'
import { edificiosOrbera } from './edificios-orbera.js'
import { orberaNavarro } from './orbera-navarro.js'
import { orberaSanLeonardo } from './orbera-san-leonardo.js'
import { lucesGarbin } from './gonzalez-garbin.js'
import { sanLeonardo } from './san-leonardo.js'
import { casaSindical, sindicalLocal } from './casa-sindical.js'
import { tiendasJavierSanz } from './tiendas-javier-sanz.js'
import { fincasCentro } from './locales-centro.js'
import { orberaCentro } from './orbera.js'
import { ulpianoDiaz } from './ulpiano-diaz.js'
import { teatroApolo } from './apolo.js'
import { casaPuche } from './casa-puche.js'
import { calleGravina } from './gravina.js'
import { casasSolis } from './solis.js'
import { casasCisneros } from './cisneros.js'
import { espronceda } from './espronceda.js'
import { plazaBendicho } from './bendicho.js'
import { direccionHotelCatedral } from './catedral-hotel.js'
import { fotografia } from './fotografia.js'
import { refugios } from './refugios.js'
import { pasoRefugiosCazard } from './refugios-plaza.js'
import { santuario } from './virgen-del-mar.js'
import { escuelaArte } from './escuela-arte.js'
import { plazaVirgen } from './plaza-virgen.js'
import { santoDomingo } from './santo-domingo.js'
import { plazaCazard } from './plaza-cazard.js'
import { fondoCazard } from './tamayo-cazard.js'
import { paseoSanAnton } from './paseo-san-anton.js'
import { sanJuan } from './san-juan.js'
import { sanSebastian } from './sebastian-portada.js'
import { plazaSebastian } from './plaza-sebastian.js'
import { frenteNorte } from './sebastian-murcia.js'
import { casasAntiguas } from './sebastian-posada.js'
import { portalesPlaza } from './sebastian-portales.js'
import { santiago } from './templos-centro.js'
import { sanPedro, porticoPedro } from './san-pedro.js'
import { plazaSanPedro } from './plaza-san-pedro.js'
import { paseoGuarapo } from './paseo-guarapo.js'
import { paseoCalleTrece } from './paseo-calle-trece.js'
import { paseoMaracas } from './paseo-maracas.js'
import { paseoPiripi } from './paseo-piripi.js'
import { paseoBambalina } from './paseo-bambalina.js'
import { paseoQueseria } from './paseo-queseria.js'
import { paseoEntrefinos } from './paseo-entrefinos.js'
import { paseoCasaPadilla } from './paseo-casa-padilla.js'
import { paseoUnion } from './paseo-union.js'
import { paseoUrrutia } from './paseo-urrutia.js'
import { paseoSilva } from './paseo-silva.js'
import { paseoEsclavas } from './paseo-esclavas.js'
import { lasTiendas } from './las-tiendas.js'
import { plazaFlores } from './plaza-flores.js'
import { tenorIribarne } from './tenor-iribarne.js'
import { porticoSantiago } from './portico-santiago.js'

export function* centro(world){
  const {city}=world
  teatroApolo(world)
  yield
  const sebastian=sanSebastian(world)
  yield
  const pedro=edificio(city,{barrio:'Centro',key:'SanPedro',nombre:'Parroquia San Pedro',descripcion:'Iglesia de San Pedro · Plaza',
    real:[-54.7,27.97,25,[-7,25.22,-.325]],local:[-57.05,10.29,1,[-7.87,15.72,-.338]],
    ancho:13.33,alto:15.849,dibuja:sanPedro,hora:16.22,
    aliases:['Plaza de San Pedro','Iglesia de San Pedro','Parroquia de San Pedro Apóstol']})
  if(pedro)porticoPedro(city,pedro)
  yield
  const parroquia=edificio(city,{barrio:'Centro',key:'Santiago',nombre:'Parroquia de Santiago Apóstol',descripcion:'Iglesia de Santiago · Calle de las Tiendas',
    real:[-99.92,-136.16,16,[-3.975,4.79,-.56]],local:[-89.56,-129.01,1,[-.1,16.86,-.339]],
    alto:city.survey?14.24:9.529,dibuja:santiago,hora:17.02,aliases:['Parroquia de Santiago Apóstol','Santiago Apóstol']})
  porticoSantiago(city,parroquia)
  yield
  yield* sanJuan(world)
  yield* paseoSanAnton(world)
  yield
  if(casaPuche(world))plazaBendicho(world)
  direccionHotelCatedral(city)
  yield
  fotografia(world)
  yield
  const salidaRefugios=yield* refugios(world)
  yield
  const santuarioMar=edificio(city,{barrio:'Centro',key:'VirgenMar',nombre:'Parroquia Virgen del Mar',descripcion:'Santuario de la Virgen del Mar',
    real:[-59.95,299.63,0,[-.72,11.54,-.411,1,0]],local:[-89.97,289.15,1,[.06,8.35,-.303]],
    aliases:['Santo Domingo','Patrona de Almería'],dibuja:santuario,ancho:18.75,alto:11.32,portalPropio:true,hora:13.996})
  yield
  escuelaArte(world)
  yield
  if(santuarioMar)plazaVirgen(world)
  yield
  if(city.survey){
    yield* plazaCazard(world)
    pasoRefugiosCazard(city,salidaRefugios)
  }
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
  if(!city.survey)yield* sindicalLocal(city,fincasCentro(city))
  if(city.survey)yield* moscardo(world)
  if(city.survey)yield* sanLeonardo(world)
  yield* ramblaCentro(world)
  yield* plazasPaseo(world)
  yield* amalia(world)
  yield* mobiliarioPaseo(city)
  yield* edificiosPaseo(world)
  if(city.survey)yield* ponientePurchena(world)
  yield* edificiosOrbera(city)
  yield* orberaCentro(world)
  yield* ulpianoDiaz(world)
  yield* diputacion(world)
  yield* reyesCatolicos(world)
  if(city.survey)yield* fondoCazard(city)
  if(city.survey){
    const finca=fincasCentro(city)
    yield* tenorIribarne(world,finca)
    yield* lasTiendas(world,finca)
    yield* plazaFlores(world,finca)
    yield* jovellanos(world,finca)
    yield* realTiendas(world,finca)
    yield* paseoAzara(world,finca)
    yield* toldosCentro(world)
  }
  motosCentro(world)
  yield
  if(city.survey && santuarioMar)yield* santoDomingo(world,santuarioMar)
  if(city.survey){
    const finca=fincasCentro(city)
    espronceda(world,finca)
    casasCisneros(city,finca)
    yield
    yield* casasSolis(world,finca)
    yield* calleGravina(world,finca)
  }
  if(city.survey && sebastian){
    const finca=fincasCentro(city)
    yield* plazaSebastian(world,sebastian)
    yield* frenteNorte(world,finca,sebastian)
    yield* casasAntiguas(city,finca)
    yield* portalesPlaza(city,finca)
  }
  if(city.survey && pedro)yield* plazaSanPedro(world,fincasCentro(city))
  yield* paseoEsclavas(world)
  yield
  yield* paseoSilva(world)
  yield
  yield* paseoUrrutia(world)
  yield
  yield* paseoUnion(world)
  yield
  yield* paseoCasaPadilla(world)
  yield
  yield* paseoEntrefinos(world)
  yield
  yield* paseoQueseria(world)
  yield
  yield* paseoBambalina(world)
  yield
  yield* paseoPiripi(world)
  yield
  yield* paseoMaracas(world)
  yield
  yield* paseoCalleTrece(world)
  yield
  yield* paseoGuarapo(world)
  // Registrar los portales nuevos después del Paseo para conservar
  // los identificadores de los comercios del número 27.
  if(city.survey){
    yield* paseoArtes(world)
    yield
    yield* artesRonda(world)
  }
  yield* frentesCentro(city)
  paseosCentro(city)
  if(city.survey)yield* paseoMercado(city)
}
