import { balconesMendez, balconesPaseo, torrePaseo } from './balcones-educador.js'
import { pisosSobre, replantear } from './fincas.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { bancos, encimaFarmacia, esquina, imparesMendez, jamba, opticaMedica } from './locales-educador.js'
import { portalRambla } from './locales-neyra.js'
import { offset } from './math.js'
import { huecosPaseo, oficinaPaseo, plazaGarcia, vestibulo } from './vestibulos-paseo.js'

const calle='Paseo de Almería'

// El extracto conserva la torre de trece alturas y los dos patios,
// pero deja fuera las plantas retranqueadas más bajas hacia el Paseo.
function viviendas(city,b,torre,lateral,p){
  const q=contorno(torre),h=(torre.height-b.height)/torre.levels
  const borde=p(26.386,-1.543)
  const balcones=pisosSobre(city,b,[p(.027,-1.437),borde,q[14],q[13]],9,h*9)
  balcones.frentesCentro=[torrePaseo]
  const atico=pisosSobre(city,balcones,[p(.038,-3.56),p(26.385,-3.58),q[14],q[13]],1,h)
  atico.frentesCentro=['bandas']
  const [a]=contorno(lateral)
  const y=city.land.base(lateral.cx,lateral.cz)+lateral.height-city.land.base(b.cx,b.cz)-b.height
  const casa=pisosSobre(city,b,[borde,p(41.47,-1.663),a,q[3],q[2],p(35.42,-12.1),
    p(35.46,-7.36),p(31.07,-7.37),q[0],q[15],q[14]],8,y)
  casa.frentesCentro=[balconesPaseo,balconesMendez]
  const entre=pisosSobre(city,casa,[p(26.394,-3.58),p(38.391,-3.621),p(38.371,-12.53),
    p(35.566,-12.53),p(35.44,-7.36),p(31.07,-7.37),q[0],q[15],q[14]],2,h*2)
  entre.frentesCentro=['galerias','bandas']
}

export function paseo39(city){
  const finca=fincasCentro(city),b=finca(79.78,135.55),torre=finca(80.38,132.54),lateral=finca(88.78,148.35)
  const fila=b?.facades?.get(4),portal=lateral?.facades?.get(0)?.[0]
  if(fila?.length!==2 || fila[0].title!=='BBVA' || fila[1].kind!=='pharmacy' ||
    torre?.datum?.[0]!==b.cx || torre.datum[1]!==b.cz || contorno(torre).length!==16 ||
    portal?.number!=='1' || contorno(b).length!==7)return
  const puntos=contorno(b),{yaw}=frente(puntos,4)
  const p=(u,v)=>offset(puntos[4],u,v,yaw)
  viviendas(city,b,torre,lateral,p)
  // Los retranqueos del banco y la farmacia están en la propia huella
  // del edificio. Los peatones pueden entrar sin ocupar la acera.
  const recortes=huecosPaseo.flatMap(([l,r,d])=>[p(l,0),p(l,-d),p(r,-d),p(r,0)])
  const nuevos=[...puntos.slice(0,5),...recortes,...puntos.slice(5)]
  replantear(city,b,nuevos)
  b.frentesCentro=[,,,,bancos,jamba,bancos,jamba,bancos,jamba,encimaFarmacia,jamba,esquina,esquina]
  const [banco,botica]=fila
  b.facades.delete(4)
  for(const [t,i] of [[banco,6],[botica,10]]){
    colocar(t,b,i,0,frente(nuevos,i).w)
    b.facades.set(i,[t])
    vestibulo(city,t)
    const giro=Math.atan2(t.dz,t.dx)
    t.arrival={access:offset(t.wall,t===banco?1.013:-1.042,t===banco?5.427:5.195,giro),
      face:t.face,pitch:-.177,carAccess:[67.883,220.618]}
  }
  Object.assign(banco,{number:'37',modelo:oficinaPaseo,aliases:'BBVA Paseo de Almería'})
  Object.assign(botica,{number:'39',title:'Farmacia Plaza García',modelo:plazaGarcia})
  const y0=city.land.base(...banco.wall),y1=city.land.base(...botica.wall)
  b.umbrales={banco:y0,botica:y1}
  b.dintelesCentro??=[]
  b.dintelesCentro[6]=b.dintelesCentro[8]=y0+4.22
  b.dintelesCentro[10]=y1+4.238
  const u=huecosPaseo[0][1]
  alta(city,b,8,11.027-u,14.148-u,'door','','37',portalRambla,calle)
  alta(city,b,8,26.653-u,30.736-u,'door','','39',portalRambla,calle)
  lateral.frentesCentro??=[]
  lateral.frentesCentro[0]=imparesMendez
  lateral.dintelesCentro??=[]
  lateral.dintelesCentro[0]=y1+3.717
  portal.modelo=portalRambla
  alta(city,lateral,0,12.436,23.751,'optics','Óptica Médica','3',opticaMedica,'Calle Méndez Núñez')
}
