import { solarEduardo } from './casona-eduardo.js'
import { frentesMayorazgo } from './frentes-mayorazgo.js'
import { salaPaloSanto } from './palo-santo.js'
import { paseoBarrio } from './paseo-barrio.js'
import { enEduardo as p } from './paseo-eduardo.js'
import { walkingPath } from './paseos.js'

const calle='Calle Eduardo Pérez'
export function* paseoMayorazgo(world){
  const {city}=world
  if(!city.survey)return
  const primera=city.vistasBarrio.get('Centro')?.get('CuatroCalles')?.parkWalk
  if(!primera)return
  const bares={}
  yield* frentesMayorazgo(city,bares)
  const {duende,oraculo,casa,club}=bares
  if(!casa || !club || !oraculo || !duende)return
  yield* solarEduardo(world)
  const zona=paseoBarrio(city,'Centro',21.728)
  const desde=p(34.515,2.962),frente=p(34.515,-3.306)
  const paso=[desde,p(34.515,-.504),frente]
  const norte=[desde,p(37.392,3.291),p(42.379,3.131),p(46.278,2.722),p(50.674,2.292),
    p(54.719,3.012),p(56.793,2.833),p(61.19,3.47),p(64.718,3.399)]
  const sur=[frente,p(38.199,-3.895),p(42.916,-3.36),p(46.77,-3.448),p(55.723,-3.843),
    p(60.917,-3.711),p(64.718,-3.403)]
  const cruce=[norte.at(-1),p(64.718,.026),sur.at(-1)]
  const subida=[sur.at(-1),p(69.342,-3.738),p(73.118,-3.542),p(79.729,-3.38),
    p(83.148,-3.519),p(89.757,-3.613),p(92.567,-3.211)]
  const regreso=[norte.at(-1),p(72.838,2.802),p(76.334,2.981),p(85.135,3.55),
    p(90.063,4.432),p(91.596,3.737),p(92.567,3.294)]
  const puerta=[subida.at(-1),p(92.567,.302),regreso.at(-1)]
  function vista(key,nombre,acera,i,local,pitch,aliases){
    const tramo=acera===norte || acera===sur
    const parar=tramo?(i<=3?paso:cruce):(i<=2?cruce:puerta)
    const llegada=i<=(tramo?3:2)?acera.slice(0,i):acera.slice(i+1).reverse()
    const v=zona.vista(key,nombre,acera[i],local.face||local,pitch,[parar[1],...llegada],{aliases})
    if(v && local.wall){
      const {access,streetWalk,carAccess,continueOnFoot}=v
      local.arrival={access,face:local.face,pitch,streetWalk,carAccess,continueOnFoot}
    }
    return v
  }

  const inicio=vista('HaciaMayorazgo','El tramo alto de Eduardo Pérez',norte,0,p(64.683,.38),-.193)
  vista('AntiguoDuende','El disco de El Duende',norte,3,duende,-.083)
  vista('Oraculo','El ojo dorado de la cafetería',norte,6,oraculo,-.187)
  vista('Independencia','Los tres balcones de La Independencia',sur,3,p(45.181,4.592),-.358,'Número 6')
  vista('GarajeEduardo','El aparcamiento tras la fachada',sur,4,p(56.956,5.195),-.112)
  vista('Mayorazgo','El portón y las rejas del Mayorazgo',subida,1,casa,-.257,'Almansa')
  vista('PaloSanto','La fachada de Palo Santo Club',subida,5,club,-.144)
  vista('Bibelot','Un disco por Bibelot y otro por Bombo Club',subida,6,p(94.215,5.371),-.117)
  const fin=vista('EntradaPaloSanto','La entrada de la discoteca junto a la Catedral',regreso,4,club.face,-.093)
  if(!inicio || !fin)return
  salaPaloSanto(city,club,fin)
  yield

  const r=walkingPath(inicio.access)
  r.leg(calle,...norte.slice(1),cruce[1],...subida,puerta[1],...regreso.slice(4).reverse())
  const paseo=inicio.parkWalk=fin.parkWalk={points:r.points,edges:r.edges,hour:inicio.hour,activity:'PaseoPaloSanto',
    from:'El Duende',to:'Palo Santo Club',
    aliases:'Centro pubs discotecas Eduardo Pérez El Oráculo Rincón del Vago Casa del Mayorazgo Bibelot Bombo Club',
    hint:'Sube junto al solar, cruza para ver el balcón del Mayorazgo y vuelve a cruzar a la altura de la discoteca.'}
  yield* zona.enlazar(paseo,[paso,cruce,puerta],
    [[calle,...primera.points],[calle,...sur],[calle,...regreso]])
}
