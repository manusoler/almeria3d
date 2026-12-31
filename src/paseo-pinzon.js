import { frentesPinzon } from './frentes-pinzon.js'
import { galeriaEstacion } from './galeria-estacion.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const plaza='Plaza 3 de Abril',avenida='Avenida de la Estación'

function vincular(t,v){
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function* paseoPinzon(city){
  if(!city.survey)return
  const barrio='Altamira',v=city.vistasBarrio.get(barrio)
  const entrada=v?.get('PinzonAbril')?.access,centro=v?.get('PlazaAbril')?.access
  const darsena=v?.get('DarsenasAbril')?.access,cruce=v?.get('HermanosPinzon')?.access
  if(!centro || !entrada || !darsena || !cruce)return
  const locales=frentesPinzon(city),cash=galeriaEstacion(city)
  if(!cash || !locales?.pies || !locales.salon || !locales.dental)return
  yield

  const zona=paseoBarrio(city,barrio,11.38)
  const giro=[[604.332,271.008],[605.637,269.468],[609.323,271.245],[622.659,277.75]]
  const pinzon=[[597.593,274.998],[601.304,276.901]]
  const inicio=zona.vista('JuegosPinzon','Los dados del escaparate de Hermanos Pinzón',pinzon[1],
    locales.salon.face,-.192,[pinzon[0]],{aliases:['Juegos de mesa de Hermanos Pinzón','Los Juegos de Sauron']})
  const pies=zona.vista('Podozen','El frente verde agua de Podozen',[626.479,275.746],
    locales.pies.face,-.18,[...pinzon,...giro],{aliases:['Plaza 3 de Abril 3']})
  if(!inicio || !pies)return
  const vuelta=[632.173,279.257]
  const clinica=zona.vista('Trejo','La cristalera de la Clínica Trejo',[631.109,281.752],
    locales.dental.face,-.175,[...pinzon,...giro,pies.access,entrada,vuelta],{aliases:['Plaza 3 de Abril 4']})

  const estacion=[[630.736,360.676],[633.801,354.278]]
  const fin=zona.vista('CashEstacion','La tienda del 37 de la avenida de la Estación',estacion[1],
    cash.face,-.211,[estacion[0]],{aliases:['Cash Converters']})
  const curva=[[643.885,350.85],[638.567,356.172]]
  const roja=zona.vista('GaleriaEstacion','Los pilares de ladrillo de las antiguas dársenas',[652.61,340.687],
    [645.929,339.838],-.288,[...estacion,curva[1],curva[0]])
  if(!fin || !roja || !clinica)return
  const esquina=zona.vista('GaleriaAbril','El cambio de altura sobre las dos galerías',[664.7,321.42],
    [655.54,322.64],-.368,[...estacion,curva[1],curva[0],roja.access])
  if(!esquina)return
  vincular(locales.salon,inicio)
  vincular(locales.pies,pies)
  vincular(locales.dental,clinica)
  vincular(cash,fin)
  yield

  // La diagonal entre los rótulos choca con el alcorque. El paseo
  // rodea el árbol y vuelve a la acera norte siguiendo las jardineras.
  const r=walkingPath(inicio.access)
  r.leg('Calle Hermanos Pinzón',giro[0],giro[1])
  r.leg(plaza,giro[2],giro[3],pies.access,entrada,vuelta,clinica.access,[634.451,284.624],
    [636.588,280.982],[654.982,290.037],[666.905,300.786],centro)
  r.leg('Antiguas dársenas',esquina.access,roja.access,...curva)
  r.leg(avenida,fin.access)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,activity:'PaseoPinzon',
    from:'Hermanos Pinzón',to:'Avenida de la Estación',
    aliases:'Altamira Juegos Podozen Trejo Plaza 3 de Abril galerías Cash Converters',
    hint:'Busca los dados en el 14 de Hermanos Pinzón. Pasa entre las clínicas y sigue los pilares hasta la avenida.'}
  yield* zona.enlazar(paseo,[],[[avenida,fin.access,[643.66,359.47],[644.963,359.293],darsena],
    ['Calle Hermanos Pinzón',cruce,[632.197,232.259],[624.362,234.326],[619.478,242.981],
      [614.963,252.535],[608.108,264.733],giro[0]]])
}
