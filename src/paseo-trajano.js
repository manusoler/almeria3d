import { frentesTrajano } from './frentes-trajano.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const calle='Calle Trajano'
const paso=[[2.012,217.728],[2.136,213.212],[-2.81,214.118],[-6.474,214.218],[-10.405,213.766],
  [-14.141,213.835],[-18.526,212.887],[-22.938,211.868],[-25.174,212.459],[-27.662,211.647],
  [-30.481,210.937],[-35.945,210.71],[-40.678,210.077],[-43.134,210.691],[-47.779,211.477],
  [-52.057,211.391],[-56.781,212.446],[-63.421,211.722],[-77.052,211.573],[-86.841,212.41],
  [-97.444,210.784],[-102.954,209.346],[-109.427,207.841],[-114.294,206.498],[-118.226,205.643],
  [-124.643,204.275],[-128.631,202.699],[-134.329,201.169]]

export function* paseoTrajano(city){
  if(!city.survey)return
  const zona=paseoBarrio(city,'Centro',17.219),locales={}
  const boca=city.vistasBarrio.get('Centro')?.get('HaciaClasica')
  if(!boca?.streetWalk?.leadIn || !boca.parkWalk)return
  yield* frentesTrajano(city,locales)
  if(Object.values(locales).some(t=>!t) || !locales.colada || !locales.carmela || !locales.charka)return
  const callejon=[boca.access,...paso]
  // El coche espera en uno de los dos extremos. No ofrecer un giro
  // a través de la calle peatonal por el atajo de Martínez Almagro.
  function vista(key,nombre,i,frente,pitch,aliases,mira=frente.face||frente){
    const desde=i<=18?[...boca.streetWalk.points,...callejon.slice(1,i)]:
      [[-138.85,200.31],...callejon.slice(i+1).reverse()]
    if(i===0)desde.pop()
    const v=zona.vista(key,nombre,callejon[i],mira,pitch,desde,{aliases})
    if(v?.streetWalk && i<=18){
      // La parada de coche a levante está en Lachambre. Reutilizar
      // el mismo cruce y la aproximación por las mesas de la plaza.
      const puntos=boca.streetWalk.leadIn.points
      const llegada=walkingPath(puntos[0])
      llegada.leg('Plaza del Marqués de Heredia',...puntos.slice(1))
      llegada.leg(calle,...callejon.slice(1,i+1))
      v.carAccess=boca.carAccess
      v.streetWalk.leadIn=llegada
    }
    if(v && frente.wall){
      // Al buscar el local, mirar su puerta. La vista del barrio puede
      // encuadrar otro detalle del mismo frente desde la misma baldosa.
      const {access,pitch,carAccess,streetWalk,continueOnFoot}=v
      frente.arrival={access,face:frente.face,pitch,carAccess,streetWalk,continueOnFoot}
    }
    return v
  }

  const inicio=vista('EntradaTrajano','De la plaza de los Burros a Trajano',0,[-1.28,211.408],-.294)
  vista('Jaatelo','Los miradores de Jäätelö',2,locales.helados,-.328,'Heladería Jäätelö Conde Ofalia',[-.1,208.65])
  const colada=vista('Colada','La Colada y sus tres lavadoras',5,locales.colada,-.116,'Lavandería Trajano 4')
  vista('Jarapa','El disco del antiguo Jarapa',6,[-15.796,210.28],-.166,'Vinilo Jarapa Trajano 4')
  vista('MiradorTrajano','El mirador de madera del tres',7,[-18.218,215.477],-.576)
  vista('Carmela','Carmela Trajano en el cinco',10,locales.carmela,-.246)
  const dial=vista('DialTres','El recuerdo del Dial 3',11,[-30.476,212.646],-.084,'Dial 3 Dial Tres')
  vista('RejasTrajano','Los dos arcos al pasar la esquina',8,[-25.727,210.82],-.368)
  vista('Charka','La persiana a medias de La Charka',13,locales.charka,-.324,'Bar La Charka Trajano 7',[-41.66,212.254])
  vista('PersianasTrajano','De las persianas del diez a los balcones',15,[-48.35,208.97],-.517)
  vista('RealTrajano','Hacia la calle Real entre los árboles',19,[-110.777,207.695],-.096)
  vista('Bodeguilla','La Bodeguilla por Trajano',21,locales.bodega,-.193,'La Bodeguila')
  vista('Beethoven','Las teclas de Beethoven',23,locales.piano,-.216)
  vista('BellaCiao','Bella Ciao entre los árboles',24,locales.bella,-.163)
  vista('LaLupe','La Lupe a la salida de Trajano',25,locales.lupe,-.211)
  const fin=vista('EvaTrajano','Eva y el chaflán de la calle Real',28,locales.eva,-.268)
  if(!inicio || !colada || !dial || !fin)return
  yield
  const r=walkingPath(inicio.access)
  r.leg('Calle Conde Ofalia',paso[0])
  r.leg(calle,...paso.slice(1))

  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,activity:'PaseoTrajano',
    from:'Conde Ofalia',to:'Calle Real',
    aliases:'Plaza de los Burros Trajano Jäätelö La Colada Jarapa Carmela Dial 3 Charka Beethoven Bella Ciao La Lupe Eva',
    hint:'Busca el disco del Jarapa junto a las lavadoras y el de Dial 3 enfrente. Sigue hasta la calle Real.'}
  yield* zona.enlazar(paseo,[],[[calle,...boca.parkWalk.points]])
}
