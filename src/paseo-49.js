import { lateralEstado, oficinas, portico, unidad } from './carreteras-paseo.js'
import { pisosSobre, replantear } from './fincas.js'
import { bankinter, brao, dewe, perfumeria, portadaGalerias } from './gran-avenida.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { granAvenida, mirador, oficinasEsquina, viviendas } from './torres-paseo.js'
import { ventana } from './ventanas.js'

const calle='Paseo de Almería',cal=0xf5ebdf
const galeria=12.776,cristal=25.225,balcones=28.708,esquina=40.119

// Cada planta comienza en el mismo lindero, también donde el plano
// reúne en una sola pieza los pisos del 43, 45, 47 y 49.
function hilera({m,w,y,top,detalle},baja,pie){
  const l=-w*.5-(baja?0:galeria)
  const tramo=(a,b,dibuja,k=0)=>{
    dibuja(m,l+(a+b)*.5,b-a,baja?pie(a):y,top,baja?2:3,detalle,k+(baja?0:2))
  }
  tramo(galeria,cristal,granAvenida)
  tramo(cristal,balcones,mirador)
  tramo(balcones,esquina,viviendas)
  tramo(esquina,w*.5-l,oficinasEsquina,-1)
}

function bajos(datos){
  const {m,w,y,top,detalle,b}=datos,l=-w*.5
  const pie=a=>b.cotasPaseo.get(a)
  paño(m,0,(y+top)/2,0,w,top-y,cal,M.marble,[0,0,w/3,(top-y)/3])
  oficinas(m,l+galeria/2,galeria,pie(0),top,2,detalle)
  hilera(datos,true,pie)
  const x=l+(galeria+cristal)/2,alto=pie(galeria)
  m.box(x,alto,.12,cristal-galeria,.227,.294,0xdccdbd,M.marble)
  m.box(x,alto+.285,.212,cristal-galeria,.601,.449,0x645348,M.metal)
  letters(m,'GALERÍAS  GRAN AVENIDA',[x,alto+.294,.457],[1,0],cristal-galeria-1.397,.66,cal)
}

function lateral({m,w,y,top,plantas,detalle}){
  const h=(top-y)/plantas
  paño(m,0,(top+y)/2,0,w,top-y,cal,M.marble,[0,0,w/2,(top-y)/2])
  for(let i=0;i<plantas;i++)for(const s of [-1,1])
    ventana(m,s*w*.232,y+h*(i+.524),.06,w*.323,h*.514,0xbfb9b6,0x485860,detalle,2)
}

function remate(dibuja,fila){
  return ({m,w,y,top,plantas,detalle})=>dibuja(m,0,w,y,top,plantas,detalle,fila)
}

function pisos(city,b,alto,torre,q){
  // La sede de Carreteras acaba antes del edificio del 43. El quinto
  // piso retrocede bajo la marquesina y continúa por Méndez Núñez.
  const sede=pisosSobre(city,b,[q(.02,0),q(galeria,0),q(12.49,-18.022),q(12.106,-36.939),q(.02,-36.939)],2,6.571)
  sede.frentesCentro=[portico,,,,lateralEstado]
  const atico=pisosSobre(city,sede,[q(3.399,-2.945),q(12.694,-2.945),q(12.425,-18.014),q(3.399,-18.014)],1,3.221)
  atico.frentesCentro=['galerias']
  const p=contorno(alto).slice()
  p[35]=q(galeria,0)
  p[0]=contorno(b)[1]
  replantear(city,alto,p)
  alto.frentesCentro[35]=datos=>hilera(datos,false)
  alto.frentesCentro[0]=lateral
  const g=pisosSobre(city,alto,[p[35],q(cristal,0),p[33],p[34]],4,12.917)
  g.frentesCentro=[remate(granAvenida,5)]
  const r=pisosSobre(city,g,[q(12.774,-2.406),q(cristal,-2.406),p[33],p[34]],1,3.053)
  r.frentesCentro=[remate(granAvenida,9)]
  torre.frentesCentro??=[]
  torre.frentesCentro[5]=remate(granAvenida,2)
  const casa=pisosSobre(city,alto,[q(balcones,0),q(esquina,0),p[2],p[3],p[4],q(31.52,-9.736)],4,12.897)
  casa.frentesCentro=[remate(viviendas,5)]
  const punta=pisosSobre(city,alto,[q(esquina,0),p[0],p[1],p[2]],5,16.246)
  punta.frentesCentro=[remate(oficinasEsquina,4),lateral]
}

export function paseo49(city,b,finca){
  const alto=finca(100.32,193.18),torre=finca(79.92,184.18)
  if(!b || b.facades?.has(0) || contorno(b).length!==10 || !alto?.frentesCentro?.[20] ||
    contorno(alto).length!==36 || !torre || contorno(torre).length!==6 ||
    [alto,torre].some(t=>t.datum?.[0]!==b.cx || t.datum[1]!==b.cz))return
  const p=contorno(b),{yaw,w}=frente(p,0)
  const q=(u,v)=>offset(p[0],u,v,yaw)
  pisos(city,b,alto,torre,q)
  b.frentesCentro[0]=bajos
  b.frentesCentro[9]=lateralEstado
  b.cotasPaseo=new Map()
  // El desnivel de casi dos metros entre esquinas se absorbe en
  // el entresuelo. Cada escaparate se apoya en su propia acera.
  const tramos=[0,galeria,cristal,balcones,esquina,w]
  for(let i=1;i<tramos.length;i++){
    const u=(tramos[i-1]+tramos[i])*.5
    b.cotasPaseo.set(tramos[i-1],city.land.base(...q(u,0))+4.221)
  }
  b.dintelesCentro[0]=b.dintelesCentro[9]=city.land.base(...p[0])+4.316
  // Aparcar junto al 49, fuera de la intersección con Lachambre.
  const car=city.net.nearest(...q(esquina,0),{drive:true,radius:28,filter:e=>e.road.name==='Calle Rueda López'})
  const local=(l,r,kind,titulo,numero,modelo,aliases='')=>{
    const t=alta(city,b,0,l,r,kind,titulo,numero,modelo,calle)
    if(car)t.carAccess=[car.x,car.z]
    t.aliases=aliases
  }
  local(.064,galeria-.061,'office','Unidad de Carreteras del Estado','41',unidad,'Fomento Ministerio de Transportes')
  local(galeria+.064,16.554,'fashion','Brao','45',brao,'Brao Complementos')
  local(16.626,20.432,'store','Galerías Gran Avenida','43',portadaGalerias,'Galerías Comerciales Gran Avenida Entrepitas')
  local(20.497,cristal-.058,'fashion','DeWe','45',dewe,'Zapatillas y moda')
  local(cristal+.048,27.389,'door','','45',portalRambla)
  local(27.476,37.472,'bank','Bankinter','47',bankinter)
  local(37.537,esquina-.081,'door','','47',portalRambla)
  local(esquina+.068,42.103,'door','','49',portalRambla)
  local(42.157,w-.033,'store','Yves Rocher','49',perfumeria,'Perfumería cosmética')
}
