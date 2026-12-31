import { frentesReal } from './frentes-real.js'
import { salaPorron } from './porron.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { soportalReal as p } from './soportal-real.js'

const calle='Calle Real'

export function* paseoPubsReal(city){
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',22.026)
  const eva=city.vistasBarrio.get('Centro')?.get('EvaTrajano')
  if(!eva?.parkWalk)return
  const bares={}
  yield* frentesReal(city,bares)
  const {vhada,porron}=bares
  if(!vhada || !porron)return
  yield

  const bajo=[p(-1.78,2.744),p(-1.799,5.917),p(-1.501,9.662),p(-1.876,13.31),
    [-148.713,220.018],[-147.415,222.884],[-146.158,224.447]]
  const acera=[[-141.769,225.954],[-142.07,226.89],[-142.953,230.131],[-144.672,233.695],[-145.165,235.304]]
  const final=[[-149.385,233.854],[-151.184,235.326],[-152.396,236.749]]
  const entrada=[[-137.862,208.038],[-139.973,207.61],bajo[0]]
  const portal=[bajo.at(-1),[-143.773,225.266],acera[0]]
  const salida=[acera.at(-1),[-147.004,234.672],final[0]]
  const enlace=[eva.access,[-136.681,203.266],[-137.477,205.868],entrada[0]]

  function local(key,nombre,tienda,punto,desde,pitch){
    const v=zona.vista(key,nombre,punto,tienda.face,pitch,desde)
    if(v){
      const {access,streetWalk,carAccess,continueOnFoot}=v
      tienda.arrival={access,face:tienda.face,pitch,streetWalk,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=zona.vista('ArcosReal','Los soportales de Real desde Eva',entrada[0],p(-2.797,6.78),-.169,[entrada[1]])
  zona.vista('SoportalReal','Bajo los balcones del 54',bajo[0],p(-2.427,10.253),-.079,[entrada[1]])
  local('Vhada','Vhada bajo los soportales',vhada,bajo[2],[entrada[1],bajo[0],bajo[1]],-.141)
  zona.vista('SalidaVhada','Del soportal a los balcones del 65',bajo[3],[-141.271,225.748],-.297,
    [portal[1],...bajo.slice(4).reverse()])
  zona.vista('PortalReal','La puerta de piedra de Real, 65',bajo[5],[-140.66,223.491],-.322,[portal[1],bajo[6]])
  zona.vista('BalconPorron','De la puerta del Porrón al cruce de Séneca',acera[2],[-145.613,240.068],-.272,
    [portal[1],...acera.slice(0,2)])
  const fin=local('Porron','El Porrón y la diana',porron,final[2],[salida[1],final[0],final[1]],-.146)
  if(!inicio || !fin)return
  const puerta=zona.vista('PuertaPorron','La entrada al 67 de Real',acera[3],porron.face,-.122,[salida[1],acera[4]])
  if(puerta)salaPorron(city,porron,puerta)
  yield
  const r=walkingPath(inicio.access)
  r.leg(calle,entrada[1],...bajo,portal[1],...acera,salida[1],...final)
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,activity:'PaseoPubsReal',
    from:'Soportales de Real',to:'El Porrón',
    aliases:'Centro pubs Cuatro Calles Vhada calle Real Porrón Masnou',
    hint:'Pasa bajo los balcones hasta el disco de Vhada. Sigue junto al portal del 65 y busca la diana del Porrón.'}
  const centro=city.vistasBarrio.get('Centro')
  const eduardo=centro.get('CuatroCalles'),subida=centro.get('HaciaMayorazgo')
  // Trajano, las dos mitades de Eduardo Pérez y este tramo comparten
  // el cruce de Eva. Conservar los desvíos al enlazar con Séneca.
  const ramales=[['Calle Trajano',...eva.parkWalk.points],[calle,...enlace]]
  if(eduardo?.parkWalk){
    // Cruzar por las dos marcas, por debajo del soportal. La recta
    // de Eva a los pares de Eduardo Pérez cortaba el cruce en diagonal.
    ramales.push([calle,bajo[0],[-143.19,204.191],[-143.423,202.731],[-146.201,201.949],
        ...eduardo.parkWalk.pasoVhada],
      ['Calle Eduardo Pérez',...eduardo.parkWalk.points])
    if(subida?.parkWalk)ramales.push(['Calle Eduardo Pérez',...subida.parkWalk.points])
  }
  paseo.ramales=ramales
  yield* zona.enlazar(paseo,[entrada,portal,salida],ramales)
}
