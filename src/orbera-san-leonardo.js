import { dulces, vitrina } from './comercios-norte-escaparates.js'
import { orbera as puntoOrbera } from './ejes-centro.js'
import { entradaModa } from './escaparate-moda.js'
import { alturaZocalo, pisosSobre, replantear, sobreZocalo } from './fincas.js'
import { abakan, bajoCinco, bajoTres, bajoUno, porteria, tiendaGuillen } from './bajos-orbera.js'
import { garbinBajo, garbinPisos, portalesGarbin } from './gonzalez-garbin.js'
import { edificioBlanco, esquinaLadrillo, pisoCinco, pisoTres } from './miradores-orbera.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { offset } from './math.js'

const orbera='Calle Rambla Obispo Orberá',leonardo='Calle San Leonardo'
const p=(u,v)=>offset([230.35,-18.58],u,v,-.94751)
const carbon=0x262522

// En el 31 se documentan dos nombres distintos. Se conserva la
// búsqueda por ambos con un rótulo de actividad en la marquesina.
function confiteria(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{fondo:0x653a2c,marco:0xf4dbb1,rotulo:0xffe6be,muestra:dulces})
}

function apolo(city,b){
  const [ropa,entrada]=b?.facades?.get(3)||[]
  if(ropa?.title!=='TwentyTwo' || entrada?.number!=='29')return
  const [alto]=sobreZocalo(city,b)
  if(!alto || contorno(alto).length!==8)return
  // La taquilla llega a la medianera. La fachada del 29 se alinea
  // con las puertas laterales del teatro y la casa de la confitería.
  const p=contorno(b)
  replantear(city,b,[puntoOrbera(208.78,-10.65),p[1],p[2],puntoOrbera(197.41,-10.77)])
  colocar(entrada,b,3,2.119,4.538)
  colocar(ropa,b,3,4.624,frente(contorno(b),3).w-.047)
  Object.assign(ropa,{modelo:entradaModa,number:'29',colorRotulo:0x283641})
  b.facades.set(3,[entrada,ropa])
  b.frentesCentro=[]
  b.frentesCentro[3]='balcones'
  alto.levels=2
  alto.height=alto.minHeight+6.622
  alto.frentesCentro=[,, 'balcones']
}

function edificioRambla(city,b,esquina,altura,oeste,este){
  const [puerta,guillen]=b?.facades?.get(3)||[]
  if(guillen?.title!=='Guillén' || puerta?.number!=='33')return
  const [t]=sobreZocalo(city,b)
  if(!t || contorno(t).length!==6)return
  const solar=contorno(b)
  replantear(city,b,[este,solar[1],solar[2],oeste])
  alturaZocalo(city,b,altura-city.land.base(b.cx,b.cz))
  colocar(puerta,b,3,.492,3.372)
  colocar(guillen,b,3,3.518,8.876)
  Object.assign(guillen,{number:'33',modelo:entradaModa,colorRotulo:carbon,aliases:'Confecciones Guillén'})
  puerta.aliases='Edificio Rambla'
  b.frentesCentro=[,,,tiendaGuillen]
  // El alzado largo se continúa por encima del bajo del 31, hasta el
  // edificio de tres plantas. Se mantienen los dos patios originales.
  const a=contorno(t)
  replantear(city,t,[a[0],p(28.84,-29.86),esquina,a[3],a[4],a[5]])
  t.frentesCentro=[,,edificioBlanco,,esquinaLadrillo]
  const q=pisosSobre(city,t,[p(14.27,-29.82),p(14.14,-24.86),p(15.87,-24.83),
    p(15.91,-26.05),p(22.84,-26.14),p(22.79,-29.83)],1,2.677)
  q.frentesCentro=['ladrillo']
}

// El extracto reúne los bajos del 31, la vuelta del 33 y casi toda
// la manzana hasta González Garbín. Separar las alturas con el mismo
// plano de apoyo a ambos lados de los antiguos límites de parcela.
export function orberaSanLeonardo(city,finca){
  const b=finca(230.48,-61.64),chocolate=b?.facades?.get(6)?.[0]
  if(chocolate?.title!=='Abuela Ili' || b.plinth || contorno(b).length!==13)return
  apolo(city,finca(208.17,-58.34))
  const a=contorno(b).slice(),c=p(10.5,-29.87),d=p(28.84,-29.86),e=p(31.47,-5.89),f=p(39.34,-5.75)
  a[6]=puntoOrbera(208.78,-10.65)
  a[7]=puntoOrbera(219.31,-10.56)
  a[10]=puntoOrbera(235.09,-10.73)
  const esquina=p(10.49,-4.04)
  replantear(city,b,[...a.slice(0,11),esquina,e,f,a[12]])
  b.levels=1
  b.height=3.294
  const y=city.land.base(b.cx,b.cz)+b.height
  edificioRambla(city,finca(225.69,-43.84),c,y,a[7],a[10])
  b.frentesCentro=[]
  b.frentesCentro[6]='bandas'
  b.frentesCentro[10]=b.frentesCentro[11]=bajoUno
  b.frentesCentro[12]=bajoTres
  b.frentesCentro[13]=bajoCinco
  b.frentesCentro[14]=garbinBajo
  colocar(chocolate,b,6,2.582,10.392)
  Object.assign(chocolate,{number:'31',title:'Confitería',modelo:confiteria,aliases:'Abuela Ili Pastelería Virgen del Mar'})
  alta(city,b,6,.086,2.431,'door','','31',undefined,orbera)
  alta(city,b,11,15.718,18.286,'door','','1',porteria,leonardo)
  alta(city,b,12,1.176,3.717,'door','','3',porteria,leonardo)
  alta(city,b,13,9.481,12.284,'office','Abakan Sistemas','5',abakan,leonardo)
  portalesGarbin(city,b)
  const antigua=pisosSobre(city,b,[a[6],c,d,p(28.82,-36.88)],2,6.642)
  antigua.frentesCentro=['balcones']
  const g=p(31.45,-7.45),h=p(39.32,-7.25)
  const interior=pisosSobre(city,b,[...a.slice(0,6),p(28.82,-36.88),d,a[8],a[9],
    p(31.45,-10.685),g,h,f,a[12]],3,9.754)
  interior.frentesCentro=[]
  interior.frentesCentro[13]=pisoCinco
  interior.frentesCentro[14]=garbinPisos
  const tres=pisosSobre(city,b,[g,e,f,h],2,6.455)
  tres.frentesCentro=[,pisoTres]
  const muro=a[10]
  const lateral=pisosSobre(city,b,[muro,p(10.52,-4.1),p(30.83,-5.14),e,p(31.45,-10.685),a[9]],8,24.652)
  lateral.frentesCentro=[esquinaLadrillo,esquinaLadrillo]
  const decimo=pisosSobre(city,lateral,[muro,p(10.53,-5.13),p(16.22,-5.09),e,p(31.45,-10.685),a[9]],1,3.094)
  decimo.frentesCentro=['galerias','bandas','bandas']
  const atico=pisosSobre(city,decimo,[p(11.62,-10.635),p(11.54,-7.08),p(31.45,-6.97),p(31.45,-10.685)],1,3.048)
  atico.frentesCentro=['ladrillo','bandas']
  pisosSobre(city,atico,[p(16.45,-10.64),p(16.41,-8.98),p(23.64,-8.93),p(23.67,-8.64),
    p(31.46,-8.58),p(31.45,-10.685)],1,2.922)
  return b
}
