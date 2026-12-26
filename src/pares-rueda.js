import { alturaZocalo, pisosSobre, replantear } from './fincas.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { portalRambla } from './locales-neyra.js'
import { along, offset } from './math.js'
import { millenium } from './millenium.js'
import { bajosPaseo, casaCuatro, casaSeis, esquinaOptica, generalOptica } from './paseo-51.js'
import { murcia99 } from './vidal.js'

const calle='Calle Rueda López',paseo='Paseo de Almería'

// El plano agrupa en una lonja la esquina del Paseo de 1999, la
// casa de 1930 del número 4 y la de 1945 en Reyes Católicos. Los
// portales del Catastro quedan hasta cinco metros por delante.
function volumenes(city,b,t){
  const p=contorno(b).slice(),f=frente(p,5),inicio=p[5]
  p[4]=offset(inicio,-.065,2.814,f.yaw)
  p[5]=offset(inicio,2.05,4.657,f.yaw)
  p[6]=offset(inicio,44.629,2.646,f.yaw)
  replantear(city,b,p)
  const {yaw}=frente(p,5),q=(u,v)=>offset(p[5],u,v,yaw)
  const bajo=city.land.base(...p[6])+3.513
  alturaZocalo(city,b,bajo-city.land.base(b.cx,b.cz))
  b.levels=1
  b.frentesCentro=[,,,bajosPaseo,bajosPaseo,bajosPaseo,bajosPaseo]
  const l=q(5.819,0),r=q(17.714,0),fondo=along(p[2],p[1],.785)
  const seis=pisosSobre(city,b,[p[2],p[3],p[4],p[5],l],2,6.572)
  seis.frentesCentro=[,casaSeis,casaSeis,casaSeis]
  const cuatro=pisosSobre(city,b,[fondo,p[2],l,r],2,7.144)
  cuatro.frentesCentro=[,,casaCuatro]
  const atico=pisosSobre(city,cuatro,[q(17.714,-8.589),q(10.284,-8.589),
    q(10.284,-3.167),q(17.714,-3.167)],1,3.151)
  atico.frentesCentro=[,,'balcones']
  // Conservar los patios en la cubierta del 51. La última planta
  // retrocede en los dos frentes de calle.
  const planta=contorno(t)
  replantear(city,t,[...planta.slice(0,5),q(17.714,-6.804),r,p[6],p[7],planta[10]])
  t.height=b.height+12.416
  t.levels=4
  t.frentesCentro=[,,,,,,esquinaOptica,esquinaOptica]
  const terraza=pisosSobre(city,t,[q(36.131,-9.084),q(22.73,-9.084),
    q(22.73,-3.119),q(36.131,-3.119)],1,3.019)
  terraza.frentesCentro=[,,esquinaOptica,esquinaOptica]
}

// Mantener la llegada en el pasillo que queda entre la cristalera y
// el macizo del ficus. El coche se queda en el carril de Rueda López.
function llegada(city,t,u,v){
  const access=offset(t.wall,u,v,Math.atan2(t.dz,t.dx))
  const p=city.net.nearest(...t.wall,{drive:true,radius:22,filter:e=>e.road.name===calle})
  if(p)t.arrival={access,face:t.face,carAccess:[p.x,p.z],pitch:-.121}
}

export function* paresRueda(city,finca){
  const b=finca(96.4,239.73),t=finca(86.29,236.68)
  const fila=b?.facades?.get(5),murcia=finca(490.11,-463.17)
  const comercios=murcia?.facades?.get(3)
  if(fila?.length!==2 || fila[0].title!=='flowers' || fila[1].title!=='General Óptica' ||
    comercios?.length!==2 || comercios[1].title!=='Millenium Comics' ||
    comercios[0].title!=='Vidal Peluqueros' || contorno(b).length!==8 || b.facades.has(6) ||
    t?.datum?.[0]!==b.cx || contorno(t).length!==11 || contorno(murcia).length!==4)return
  volumenes(city,b,t)
  const [seis,optica]=fila,[vidal,libros]=comercios
  // Flowers ya tiene su ficha junto a Javier Sanz. Aprovechar el
  // registro duplicado para el portal y conservar el id de la librería.
  colocar(seis,b,5,2.993,5.483)
  Object.assign(seis,{kind:'door',title:'',number:'6',modelo:portalRambla})
  llegada(city,seis,-1.147,2.018)
  colocar(libros,b,5,13.253,17.607)
  Object.assign(libros,{street:calle,number:'4',modelo:millenium,aliases:'Librería Millenium Cómics Millennium Comics'})
  llegada(city,libros,-.897,1.835)
  b.facades.set(5,[seis,libros])
  const cuatro=alta(city,b,5,10.999,13.204,'door','','4',portalRambla,calle)
  llegada(city,cuatro,-1.061,1.571)
  colocar(optica,b,6,.072,8.298)
  Object.assign(optica,{street:paseo,number:'51',modelo:generalOptica,aliases:'Esquina Rueda López'})
  llegada(city,optica,-2.712,2.566)
  b.facades.set(6,[optica])
  const portal=alta(city,b,6,8.484,10.986,'door','','51',portalRambla,paseo)
  llegada(city,portal,-.664,2.203)
  yield
  murcia99(city,finca,murcia,vidal)
  yield
}
