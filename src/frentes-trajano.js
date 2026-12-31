import { albero, balconajes, diez, esquina, esquinaVieja, madera, pares, portillo, rosa, seis, ventana } from './casas-trajano.js'
import { frente } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { bares, carmela, charka, colada, heladeria } from './negocios-trajano.js'
import { facadeLabel, facadeOutline } from './portales.js'

const calle='Calle Trajano'
export function* frentesTrajano(city,locales){
  function paño(x,z,i,w,dibuja){
    const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.1 &&
      !t.minHeight && !t.modelo && !t.modelled && !t.passages)
    if(!b || typeof b.frentesCentro?.[i]==='function')return
    const p=b.outer || facadeOutline(b)
    if(!p[i] || Math.abs(frente(p,i).w-w)>.098)return
    b.outer=p
    ;(b.frentesCentro??=[])[i]=dibuja
    return b
  }
  function conservar(b,i,nombre,modelo=bares){
    const t=b?.facades?.get(i)?.find(t=>t.title===nombre && !t.modelo)
    if(t)t.modelo=modelo
    return t
  }

  // Los bajos que ya estaban en el mapa mantienen su ficha y su
  // posición. El número 3 comparte edificio con Déja Vu en Sócrates.
  paño(-3.4,208.1,1,6.6,esquina)
  const helados=paño(-3.4,208.1,2,5.83,esquina)
  locales.helados=conservar(helados,2,'Jäätelö',heladeria)
  paño(-19.27,222.28,7,7.45,madera)
  const lavado=paño(-11.4,205.7,4,8.26,pares)
  if(lavado)locales.colada=alta(city,lavado,4,.34,7.91,'store','La Colada','4',colada,calle)
  yield
  const cinco=paño(-28.73,217.19,10,10.75,rosa)
  if(cinco)locales.carmela=alta(city,cinco,10,.49,10.268,'pub','Carmela Trajano','5',carmela,calle)
  paño(-24.535,204.82,4,9.61,seis)
  paño(-32.635,204.575,0,6.88,balconajes)
  paño(-35.245,202.185,7,3.85,portillo)
  const siete=paño(-38.45,217.18,7,12.34,albero)
  if(siete)locales.charka=alta(city,siete,7,.21,12.121,'pub','La Charka','7',charka,calle)
  paño(-47.91,202.055,0,9.6,diez)
  paño(-52.615,195.765,6,10.32,esquinaVieja)
  paño(-51.935,224.105,3,15.77,'ladrillo')
  yield
  const edificio=paño(-103.69,198.445,0,14.51,'bandas')
  locales.piano=conservar(edificio,0,'Beethoven')
  const t=locales.bodega=conservar(edificio,0,'La Bodeguila')
  if(t){
    t.anterior={nombre:facadeLabel(t),p:t.wall}
    t.title='La Bodeguilla'
  }
  const esquinaReal=paño(-129.805,214.905,10,12.64,ventana)
  paño(-129.805,214.905,11,5.27,ventana)
  locales.lupe=conservar(esquinaReal,10,'La Lupe')
  locales.eva=conservar(esquinaReal,10,'Eva')
  locales.bella=conservar(paño(-112.72,219.775,8,11.4,'balcones'),8,'Bella Ciao Pub')
}
