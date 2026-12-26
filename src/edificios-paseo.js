import { edificio } from './fincas.js'
import { localesPaseo } from './cafes-paseo.js'
import { banesto, telamones } from './paseo-historico.js'
import { casino, anexosCasino, palacioCasino } from './casino-cultural.js'
import { ho, esquinaPurchena, aguaviva, tiendasPurchena } from './purchena.js'
import { hacienda, costasol } from './hacienda.js'
import { gomezUlla } from './gomez-ulla.js'
import { unicaja } from './unicaja.js'
import { santander } from './santander.js'
import { casaPedroPlaza } from './casa-pedro-plaza.js'
import { marinRosa } from './marin-rosa.js'
import { paseoImpares } from './paseo-impares.js'
import { paseoCastelar } from './paseo-castelar.js'
import { comerciosPaseo } from './comercios-paseo.js'
import { paseoGoya } from './paseo-goya.js'
import { plazaSuizos } from './plaza-suizos.js'
import { paseo33 } from './paseo-33.js'
import { paseo39 } from './paseo-39.js'

export function* edificiosPaseo(world){
  const {city}=world
  const circular=[111.33,540.66]
  const hotel=edificio(city,{barrio:'Centro',key:'TenorIribarne',nombre:'HO Puerta de Purchena',
    descripcion:'Puerta de Purchena · Tenor Iribarne',
    real:[-10.75,-131.43,2,[23.139,20.985,-.191,11.389,-5.684,[3.76,-184.18]]],local:[-14.31,-166.18,3,[4,13,-.238]],
    alto:15.709,dibuja:ho,conLocales:true,hora:10.21})
  esquinaPurchena(city,hotel)
  edificio(city,{nombre:'',real:[44.83,-127.69,0],local:[14.76,-165.96,0],
    alto:17.63,dibuja:aguaviva,conLocales:true})
  if(city.survey){
    tiendasPurchena(city)
    localesPaseo(world)
    yield
    plazaSuizos(world)
  }
  yield
  if(city.survey){
    gomezUlla(city)
    unicaja(world)
    santander(city)
    casaPedroPlaza(city)
    marinRosa(city)
    yield
    yield* paseoImpares(city)
    paseoCastelar(city)
    comerciosPaseo(city)
    yield
    paseoGoya(city)
    paseo33(city)
    yield
    paseo39(city)
    yield
  }
  edificio(city,{barrio:'Centro',key:'Banesto',nombre:'Edificio Banesto',
    descripcion:'Casa de los Rodríguez · Edificio Banesto',aliases:['Casa de los Rodríguez'],
    real:[22.19,89.18,1,[-36.08,.956,-.298,-21.516,-9.087,[121.18,240.1]]],local:[11.52,104.1,3,[1.44,15.92,-.32]],
    alto:16.819,dibuja:banesto,conLocales:true,hora:10.91})
  yield
  edificio(city,{nombre:'Hotel Costasol',real:[51.53,366.77,0],local:[40.52,366.38,3],
    alto:21.43,dibuja:costasol,conLocales:true})
  edificio(city,{barrio:'Centro',key:'Hacienda',nombre:'Hacienda AEAT',
    descripcion:'Delegación de Hacienda · Hotel Costasol',aliases:['Agencia Tributaria','Paseo de Almería 62'],
    real:[46.7,390.41,8,[4.007,5.08,-.558,.22,0,circular]],local:[37.29,385.71,3,[.116,15.982,-.241]],
    alto:11.74,dibuja:hacienda,hora:10.72})
  yield
  const palacio=edificio(city,{barrio:'Centro',key:'CasinoCultural',nombre:'Junta de Andalucía',
    descripcion:'Antiguo Casino Cultural · Delegación de la Junta',aliases:['Casino de Almería','Delegación del Gobierno de la Junta'],
    real:[59.42,454.41,12,[-5.48,15.21,-.328,0,0,circular]],local:[45.93,441.48,3,[-1.85,16.13,-.313]],
    alto:city.survey?undefined:15.47,dibuja:casino,plantas:anexosCasino,hora:10.13})
  palacioCasino(world,palacio)
  yield
  edificio(city,{barrio:'Oliveros',key:'Telamones',nombre:'Casa de los Telamones',
    descripcion:'Casa de los Telamones · Plaza Circular',aliases:['Casa Peña','Edificio Peña','Los Telamones'],
    real:[122.6,487.95,1,[.35,5.041,-.711,-.23,0,circular]],local:[95.61,495.84,1,[2.45,16.89,-.368]],
    alto:19.11,dibuja:telamones,conLocales:true,hora:16.43})
  yield
}
