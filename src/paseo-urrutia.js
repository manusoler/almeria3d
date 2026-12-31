import { bajosUrrutia } from './casas-urrutia.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enUrrutia as p, porUrrutia } from './paseo-silva.js'
import { walkingPath } from './paseos.js'
import { terrazaUrrutia } from './terraza-urrutia.js'

const barrio='Centro',plaza='Plaza de Urrutia',calle='Calle la Unión'

export function* paseoUrrutia(world){
  const {city}=world
  if(!city.survey)return
  const zona=paseoBarrio(city,barrio,19.386)
  const silva=city.vistasBarrio.get(barrio)?.get('Silva')
  if(!silva?.parkWalk)return
  const bares={}
  yield* bajosUrrutia(city,bares)
  const {joseba,late}=bares
  if(!joseba || !late)return
  const sillas=yield* terrazaUrrutia(world)
  const paso=porUrrutia()
  const oeste=[silva.access,paso[5],p(-.991,-11.334),p(-.86,-8.038),p(-.887,-5.64),p(.066,-2.221),paso[7]]
  const frente=[oeste.at(-1),p(2.346,.142),p(4.648,-.349),p(7.325,.072),p(9.632,.174)]
  const este=[frente[3],p(6.964,-2.866),p(6.872,-5.116),p(6.871,-8.064),p(6.872,-11.004),
    p(6.682,-12.297),p(5.43,-13.379)]
  const vuelta=[este.at(-1),p(3.964,-15.025),p(1.158,-15.724),oeste[1]]
  const norte=[[-78.047,34.96],[-78.85,39.319],...paso.slice(0,5)]
  const izq=n=>[...norte,...oeste.slice(1,n)]
  const der=n=>[...izq(7),...frente.slice(1,4),...este.slice(1,n)]

  function bar(k,title,t,a,desde,pitch){
    const v=zona.vista(k,title,a,t.face,pitch,desde)
    if(v){
      const {access,streetWalk,carAccess,continueOnFoot}=v
      t.arrival={access,face:t.face,pitch,streetWalk,carAccess,continueOnFoot}
    }
  }
  function mesa(k,titulo,silla,local,desde){
    zona.vista(k,titulo,silla.cafe.stand,[silla.x,silla.z],.117,desde,{seat:silla,activityInfo:{
      group:'cafe',icon:'cafe',title:titulo,venue:local+' · Plaza de Urrutia',
      hint:'Busca la silla libre junto a la sombrilla.',aliases:'Tardeo plaza Urrutia La Unión Centro'}})
  }
  const inicio=zona.vista('DesdeSilva','Las terrazas desde el Silva',oeste[0],p(2.471,-10.709),.093,norte.slice(0,-1))
  zona.vista('Amarillas','Las sombrillas de la taberna',oeste[2],p(1.782,-6.376),-.122,izq(2))
  mesa('CafeJoseba','El café de la sombrilla amarilla',sillas.joseba,'Taberna Joseba Añorga',izq(4))
  bar('Joseba','Taberna Joseba Añorga',joseba,oeste[4],izq(4),-.196)
  zona.vista('AzulUrrutia','Los balcones del 9',oeste[5],p(1.329,1.868),-.636,izq(5))
  bar('Late','La entrada de Late Coffee & Drinks',late,este[2],der(2),-.149)
  zona.vista('TaburetesLate','Las mesas altas del Late',este[3],p(3.829,-6.359),.104,der(3))
  mesa('CafeLate','Café en el Late',sillas.late,'Late Coffee & Drinks',der(5))
  const fin=zona.vista('TardeUrrutia','El encuentro de la plaza y la Unión',vuelta[2],p(3.391,.927),-.085,
    [...izq(2)])
  if(!inicio || !fin)return
  yield

  const r=walkingPath(inicio.access)
  r.leg(plaza,...oeste.slice(1))
  r.leg(calle,...frente.slice(1,4))
  r.leg(plaza,...este.slice(1),vuelta[1],vuelta[2])
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,activity:'PaseoUrrutia',hour:inicio.hour,
    from:'Kiosco Silva',to:'Terrazas de Urrutia',aliases:'Centro tardeo Joseba Añorga Late Coffee and Drinks La Unión',
    hint:'Baja por las sillas amarillas hasta la taberna. Busca el Late en la casa verde y vuelve por los taburetes.'}
  paseo.ramales=[[plaza,...vuelta],[calle,...frente],[plaza,...silva.parkWalk.points],...silva.parkWalk.ramales]
  yield* zona.enlazar(paseo,[],paseo.ramales)
}
