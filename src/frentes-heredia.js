import { capitol, esquinita } from './capitol-heredia.js'
import { casaHeredia } from './casa-heredia.js'
import { antiguaBotica, bajoOfalia, cafeColon, casaOfalia, esquinaColon, miradoresOfalia, operaPrima, portadaOfalia, treintaOfalia } from './conde-ofalia.js'
import { laCueva } from './cueva-heredia.js'
import { puertaDelSol, rotuloDrogueria } from './drogueria-heredia.js'
import { sobreZocalo } from './fincas.js'
import { gelateria } from './gelateria-heredia.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { connectStreet } from './paseos.js'
import { bajoLachambre, bajoSeis, bajoSiete, laUva, pisosLachambre, pisosPlaza, portalPlaza } from './torres-heredia.js'

const plaza='Plaza Marqués de Heredia',ofalia='Calle Conde Ofalia'

function poner(b,i,ancho,modelo){
  if(!b || b.frentesCentro?.[i])return false
  const p=contorno(b)
  if(!p[i] || Math.abs(frente(p,i).w-ancho)>.13)return false
  ;(b.frentesCentro??=[])[i]=modelo
  return true
}

function torres(city,finca){
  const ocho=finca(23.71,289.66),portal=ocho?.facades?.get(1)?.[0]
  if(ocho?.frentesCentro?.[1]===casaHeredia && portal?.kind==='door' && portal.number==='8'){
    const bar=alta(city,ocho,1,11.488,12.838,'food','La Esquinita de Capitol','8',esquinita,'Plaza de los Burros')
    // Desde Gerona la red para coches obligaba a rodear toda la
    // manzana. Desde Lachambre se llega por el eje peatonal de la plaza.
    portal.carAccess=[11.96,214.937]
    if(bar){
      bar.carAccess=portal.carAccess
      bar.nombres=['La Esquinita','Antigua Bodeguilla']
    }
  }
  const siete=finca(25.96,276.28)
  const fila=siete?.facades?.get(4),bar=fila?.[0]
  if(fila?.length===1 && bar.title==='La Cava' && poner(siete,4,11.35,bajoSiete)){
    // El negocio cambió de rótulo. Mantener el índice del local y la
    // misma puerta para el GPS, el mapa y las partidas guardadas.
    Object.assign(bar,{title:'La Uva Roja',street:plaza,kind:'pub',number:'7',modelo:laUva,
      nombres:['La Cava','La Cava Vinaterías'],aliases:'bar restaurante vinatería Martínez Campos'})
    alta(city,siete,4,.171,3.994,'door','','7',portalPlaza,plaza)
    poner(sobreZocalo(city,siete)[0],3,11.19,pisosPlaza)
  }
  const seis=finca(27.56,265.28)
  if(seis && !seis.facades?.has(5) && poner(seis,5,11.79,bajoSeis)){
    alta(city,seis,5,.12,2.447,'door','','6',portalPlaza,plaza)
    poner(sobreZocalo(city,seis)[0],13,11.6,pisosPlaza)
  }
  const esquina=finca(23.89,239.29)
  if(!esquina || esquina.facades?.has(0) || esquina.facades?.has(7) || !poner(esquina,0,39.22,bajoLachambre))return
  if(poner(esquina,7,11.39,bajoLachambre)){
    // Dirección comercial en el 1 de la plaza, puerta doble en
    // Lachambre. El portal del bloque queda después de los ventanales.
    const restaurante=alta(city,esquina,7,7.672,9.429,'food','La Cueva de 1900','1',laCueva,plaza)
    if(restaurante){
      restaurante.aliases='LCV Plaza de los Burros esquina Calle Lachambre'
      // Girar la esquina desde la plaza. Si se engancha al eje más
      // próximo, el último tramo del GPS sigue el carril de coches.
      restaurante.arrival={description:plaza+', 1',access:[21.977,217.744],
        face:restaurante.face,carAccess:[21.45,215.342],pitch:-.051}
      connectStreet(city,restaurante.arrival,[17.179,221.315],[19.751,218.067])
    }
  }
  alta(city,esquina,0,16.157,18.947,'door','','5',portalPlaza,plaza)
  const [alto]=sobreZocalo(city,esquina)
  poner(alto,11,39.12,pisosLachambre)
  poner(alto,10,11.14,pisosLachambre)
}

function poniente(city,finca){
  const casa=finca(-22.76,275.99),aroma=casa?.facades?.get(4)?.[0]
  if(aroma?.title==='el aroma' && poner(casa,4,12.89,casaOfalia)){
    // Conservar la ficha del plano sin rotular un negocio cuya
    // continuidad en la casa del 28 no hemos podido acreditar.
    Object.assign(aroma,{street:ofalia,number:'28',aliases:'Martínez Campos',modelo:portadaOfalia})
  }
  const verde=finca(-19.05,251.49)
  if(verde && !verde.facades?.has(9) && poner(verde,9,25.9,bajoOfalia)){
    alta(city,verde,9,7.416,11.418,'cafe','Ópera Prima','22',operaPrima,ofalia)
    const portal=alta(city,verde,9,11.554,14.116,'door','','22',portalPlaza,ofalia)
    if(portal)portal.nombres=['Centro de Negocios Ofalia 22']
    const comedor=alta(city,verde,9,14.392,25.543,'food','Capitol Centro','28',capitol,plaza)
    if(comedor)comedor.nombres=['Capitol','Tentempié']
    poner(sobreZocalo(city,verde)[0],4,25.73,miradoresOfalia)
  }
  let cafe
  const colon=finca(-10.27,239.19)
  if(colon && !colon.facades?.has(6) && poner(colon,6,12.71,esquinaColon)){
    cafe=alta(city,colon,6,.323,12.312,'cafe','Cafetería Colón','1',cafeColon,'Calle Antonio Ledesma')
    if(cafe)Object.assign(cafe,{nombres:['Colón','Café Bar Colón'],aliases:'Plaza de los Burros Marqués de Heredia churrería chocolate'})
    poner(colon,7,10.61,esquinaColon)
  }
  const botica=finca(-5.73,223.36)
  if(!botica?.facades?.has(2) && poner(botica,2,13.51,antiguaBotica)){
    const helados=alta(city,botica,2,10.431,13.065,'cafe','Gelateria Artesanal Alessandro','1',gelateria,'Calle Trajano')
    if(helados){
      Object.assign(helados,{nombres:['Gelateria Alessandro','Alessandro','Heladería Alessandro'],
        aliases:'antigua farmacia Conde Ofalia helados Plaza de los Burros'})
      helados.arrival={description:'Calle Trajano, 1',access:[2.769,221.562],
        face:helados.face,carAccess:[5.74,214.77],pitch:-.051}
      // Rodear el macizo rojo y evitar el arranque de Conde Ofalia.
      connectStreet(city,helados.arrival,[16.468,228.412],[11.129,229.059],[2.566,227.985],[1.033,222.542])
    }
    poner(botica,1,9.12,antiguaBotica)
    poner(botica,3,10.3,antiguaBotica)
  }
  return cafe
}

export function* frentesHeredia(city){
  const finca=fincasCentro(city)
  torres(city,finca)
  yield
  const cafe=poniente(city,finca)
  const treinta=city.blocks.cell(-29.655,287.665).find(b=>Math.hypot(b.cx+29.655,b.cz-287.665)<.15)
  if(!treinta?.facades?.has(11))poner(treinta,11,13.03,treintaOfalia)
  const esquina=finca(22.41,208.5),drogueria=esquina?.facades?.get(1)?.[0]
  if(drogueria?.title==='Droguería Puerta del Sol' && poner(esquina,1,10.06,puertaDelSol)){
    Object.assign(drogueria,{title:'Antigua Droguería Puerta del Sol',nombres:[drogueria.title],modelo:rotuloDrogueria})
    // El portal queda en la acera opuesta. Cruzar una vez frente a la
    // plaza, sin pedir al peatón que recorra todo el carril de Lachambre.
    drogueria.arrival={description:'Calle Lachambre',access:[16.622,212.837],
      face:drogueria.face,carAccess:[16.622,215.061],pitch:-.081}
    connectStreet(city,drogueria.arrival,[17.179,221.315],[16.622,217.794])
    poner(esquina,0,6.53,puertaDelSol)
    poner(esquina,2,13.53,puertaDelSol)
  }
  yield
  return cafe
}
