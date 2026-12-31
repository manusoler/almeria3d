import { linkedWalk } from './enlaces-pie.js'
import { bloquesCanga } from './bloques-canga.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'

const canga='Calle Doctor Giménez Canga-Argüelles'
const vado=[[582.154,-11.101],[579.057,-12.697],[576.047,-14.248]]
const aguilar=[[547.321,-29.038],[543.518,-30.998],[539.38,-33.131]]
const rambla=[[490.152,-57.84],[487.986,-53.638],[485.918,-49.625]]
const pares=[[534.6,-23.849],[538.594,-21.791],[543.237,-19.398]]
const santos=[[520.467,-123.591],[515.02,-126.51],[509.635,-129.396]]

function vincular(t,v){
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function* paseoCanga(city){
  if(!city.survey)return
  const barrio='Altamira',v=city.vistasBarrio.get(barrio)
  const meson=v?.get('AceraMeson'),finRambla=city.vistasBarrio.get('Centro')?.get('SantosZarate')
  if(!meson?.parkWalk || !finRambla)return
  const locales={}
  yield* bloquesCanga(city,locales)
  if(!locales.alazan || !locales.nacar || !locales.salon || !locales.preston)return

  const zona=paseoBarrio(city,barrio,10.286)
  const inicio=zona.vista('Alazan','Las galerías del edificio Alazán',[586.873,-8.601],
    [584.88,-14.016],-.468,[[584.459,-3.918]],{aliases:['Edificio Alazán','Alazán de Altamira']})
  const nacar=zona.vista('NacarCanga','El rótulo antiguo de la perfumería Nácar',[574.146,-14.428],
    locales.nacar.face,-.234,[[572.031,-10.324]],{aliases:['Droguería Nácar']})
  const doble=zona.vista('DosPreston','El doble rótulo de Preston desde la acera de enfrente',[565.862,-20.554],
    [566.14,-3.96],-.128,[[563.064,-15.149]])
  const salon=zona.vista('TristanCanga','Tristán en la esquina de Padre Juan Aguilar',[551.58,-25.859],
    locales.salon.face,-.207,[[549.545,-21.911]],{aliases:['Peluquería de Canga Argüelles']})
  const siete=zona.vista('MiradoresCanga','Los miradores del 7 de Canga Argüelles',[530.953,-36.61],
    [531.46,-39.536],-.617,[[528.87,-32.567]])
  const cinco=zona.vista('Canga5','Los balcones blancos junto a la torre del 7',[513.306,-45.965],
    [515.569,-47.873],-.397,[[511.117,-41.717]])
  const esquina=zona.vista('Frahemar','Las vitrinas de Viajes Frahemar en el 84 de la Rambla',[491.217,-60.868],
    [496.835,-63.2],-.249,[rambla[1],rambla[0]],{aliases:['Viajes Frahemar']})
  const dos=zona.vista('Canga2','La esquina del 2 de Canga Argüelles',[503.736,-39.481],
    [502.502,-36.382],-.559,[rambla[1],rambla[2],[489.298,-46.528]])
  const chaflan=zona.vista('Canga10','El chaflán rosado de Padre Juan Aguilar',[548.045,-17.414],
    [545.733,-14.782],-.331,[[550.191,-21.578]])
  const fin=zona.vista('Preston','El Café Preston en el 12 de Canga Argüelles',[561.546,-10.032],
    locales.preston.face,-.218,[[563.865,-14.532]],{aliases:['Café Bar Preston','Cafetería Preston']})
  if(!inicio || !nacar || !doble || !salon || !siete || !cinco || !esquina || !dos || !chaflan || !fin)return
  vincular(locales.salon,salon)
  vincular(locales.preston,fin)
  vincular(locales.nacar,nacar)
  yield
  const r=walkingPath(inicio.access)
  r.leg('Entrada al garaje',...vado)
  r.leg(canga,nacar.access,[571.558,-16.326],[567.386,-18.563],doble.access,[560.918,-23.058],salon.access)
  r.leg('Calle Padre Juan Aguilar',...aguilar)
  r.leg(canga,siete.access,[522.656,-40.765],cinco.access,[502.823,-51.275],[493.845,-56.215],esquina.access)
  r.leg('Rambla de Belén',...rambla,[489.298,-46.528])
  r.leg(canga,dos.access,[514.318,-33.45],[525.116,-27.963])
  r.leg('Calle Padre Juan Aguilar',...pares)
  r.leg(canga,chaflan.access,fin.access)

  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,activity:'PaseoCanga',
    from:'Edificio Alazán',to:'Café Preston',
    aliases:'Altamira Canga Argüelles Alazán Nácar Tristán Padre Juan Aguilar Frahemar Rambla Preston',
    hint:'Baja por los impares, cruza junto a la agencia de viajes y sube por la otra acera hasta el café.'}

  // Las dos bocas de la calle enlazan con el Mesón y con el paseo
  // central de la Rambla sin atajar por los alcorques del bulevar.
  const antiguo=meson.parkWalk.points
  const obelisco=city.vistasBarrio.get('Centro').get('Obelisco')
  const fuente=obelisco && linkedWalk(city,finRambla.access,obelisco.access)
  yield* zona.enlazar(paseo,[vado,aguilar,rambla,pares,santos],[
    [canga,inicio.access,meson.access],
    [canga,fin.access,[570.763,-5.189],antiguo[3]],
    ['Calle Altamira',...antiguo.slice(3)],
    ['Avenida Federico García Lorca',esquina.access,[493.803,-66.261],[504.217,-85.64],[514.977,-105.968],
      [521.65,-118.276],...santos,finRambla.access],
    ...(fuente?[['Paseo de la Rambla',...fuente.points]]:[])
  ])
}
