import { district } from './almeria.js'
import { area, distance } from './math.js'
import { contorno } from './levante-arquitectura.js'
import { granHotel } from './edificios-comerciales-gran.js'
import { aparcamientosComerciales } from './edificios-comerciales-aparcamientos.js'
import { distintivo, portalComercial } from './edificios-comerciales-portales.js'

const usos=new Set(['retail','commercial','office','hotel'])

// Centro de cada pieza del recinto, eventual rótulo, lado de acceso y
// altura estimada de la nave. Las plantas de tres metros del extracto
// sin altura propia representan aquí una sola sala de gran luz.
const parcelas=[
  [1365.14,-3740.89,'Brico Depôt',5,9.12,'cepa'],
  [1491.91,-3772.38,'JYSK',4,7.89],
  [1531.41,-3651.31,'Mercadona',0],
  [1468.82,-3657.89,'Lidl',8,6.14],
  [1667.23,-4758.22,'Syrsa',10,7.22],
  [1760.22,-3167.33,'Conforama',3,9.04,'conforama'],
  [1720.07,-3169.67,'',-1,9.04],
  [1759.92,-3061.93,'',4,8.48,'cemar'],
  [1695.66,-3077.52,'',3,0,'galeria'],
  [1715.14,-3076.34,'',1,0,'galeria'],
  [1697.58,-3010.63,'',1,7.63],
  [1643.17,-3024.4,'',3,6.16],
  [1905.9,-3541.36,'',0,7.45],
  [1752.58,-3428.57,'',6,6.41],
  [961.93,-1388.85,'',2,5.51],
  [5443.24,-8.87,'Mercadona',4,6.19],
  [5439.39,-113.91,'',7,6.18],
  [1447.04,441.34,'',2,0,'olula'],
  [2574.59,-621.08,'Mi Home Almería',3],
  [1517.94,-1090.45,'Avenida Hotel',5],
  [1464.04,515.4,'La Voz de Almería',-1]
]

// En el plano local el tejido es aproximado y todas las parcelas son
// anónimas. Sólo usamos manzanas próximas, libres de otros modelos.
const locales=[
  [767.64,410.73,'Hotel Ciudad de Almería',3],
  [1622.74,-1695.11,'Hotel Elba Almería',3],
  [1520.3,-1095.94,'Avenida Hotel',3],
  [1527.91,-1329.06,'Sercotel Gran Fama',3],
  [988.25,191.31,'Hostal Estación',3],
  [212.33,-1030.15,'Lidl',3],
  [1475.54,440.7,'ALDI'],
  [2733.48,-415.65,'ALDI'],
  [5431.63,-101.85,'ALDI'],
  [5430.14,-36.53,'Mercadona'],
  [1667.39,-3022.17,'ALDI'],
  [1697.88,-3005.43,'JYSK',3],
  [2559.55,-649.89,'Mi Home Almería'],
  [961.04,-1397.44,'Dia'],
  [2019.63,1800.27,'Mercadona'],
  [1469.4,485.89,'La Voz de Almería'],
  [271.51,504.7,''],[268.08,553.55,''],
  [220.47,598.67,'Centro Comercial Oliveros']
]

function alero(city,x,z,dx,dz,w){
  let fondo=1.285
  const y=city.land.base(x,z)
  for(const s of [-.5,-.25,0,.25,.5]){
    const a=x+s*w*dx,b=z+s*w*dz
    const via=city.net.surface(a,b,fondo+.235,true)
    if(via)fondo=Math.min(fondo,via.delta-.227)
    if(fondo<.46)return 0
    for(const v of [.397,fondo]){
      const u=a-dz*v,t=b+dx*v
      if(city.buildingAt(u,t,.173)||city.land.base(u,t)>y+.166)return 0
    }
  }
  return fondo
}

function accesos(city,b,p,forma,lado){
  const expuestos=new Uint8Array(p.length)
  const puerta=!b.minHeight&&!b.clearance&&!b.passages&&!b.facades?.size && lado!==-1
  let mejor=-Infinity
  for(let i=0;i<p.length;i++){
    const a=p[i],f=p[(i+1)%p.length],w=distance(a,f)
    if(w<1.676)continue
    const dx=(f[0]-a[0])/w,dz=(f[1]-a[1])/w
    const punto=(u,v)=>[a[0]+u*dx-v*dz,a[1]+u*dz+v*dx]
    const filas=b.facades?.get(i)
    // Los recrecidos se pueden abrir a la terraza de su propio zócalo.
    // Se sondea la altura de la primera ventana y no la planta baja.
    const medianera=k=>city.buildingAt(...punto(k*w,.731),0,(b.minHeight||b.clearance||0)+1.219)
    if(!filas && medianera(.5) && (w<7 || medianera(.211)&&medianera(.789)))continue
    expuestos[i]=1
    if(!puerta||w<3.12)continue
    const u=w*.5,ancho=Math.min(w-.48,forma.nave?9.32:forma.tipo==='hotel'?5.72:4.733)
    const [x,z]=punto(u,0),suelo=city.land.base(x,z)
    if(city.collision(...punto(u,.834),.379))continue
    const calzada=city.net.surface(x,z,27,true)
    const puntos=(i===lado?120:0)+Math.min(w,37)*.338-(calzada?Math.abs(calzada.delta)*.552:14)
    if(puntos<=mejor)continue
    const fondo=alero(city,x,z,dx,dz,ancho)
    forma.entrada={i,u,ancho,suelo,fondo}
    mejor=puntos
  }
  forma.expuestos=expuestos
}

function ficha(city,b,parcela){
  if(b.modelo||b.modelled||b.walkableRoof||b.comercio)return
  const comercial=usos.has(b.type)
  if(!parcela && !comercial && !b.facades?.size)return
  if(district(b.cx,b.cz)==='Centro'||b.cx>4980 && b.cx<5700 && b.cz>985 && b.cz<1330)return

  let hotel,primero
  if(b.facades)for(const filas of b.facades.values())for(const t of filas){
    if(t.modelo || !t.title || t.street==='Paseo de Almería')continue
    if(t.kind==='lodging')hotel=t.title
    const tono=distintivo(t.title,t.kind==='lodging')
    if(!tono)continue
    if(!primero||t.kind==='lodging')primero=tono
    t.sello=tono
    t.marquesina=alero(city,...t.wall,t.dx,t.dz,t.r-t.l)
    t.modelo=portalComercial
  }

  // Los hoteles con alas sobre un zócalo tienen la misma piel en ambas
  // alturas. Un hostal en los bajos de una casa no transforma los pisos.
  const nombre=parcela?.[2]||b.name||''
  const hospedaje=b.type==='hotel'||hotel&&comercial||/^(?:hotel |hostal |avenida hotel|sercotel |albergue juvenil de almer)/i.test(nombre)
  if(!parcela && !comercial && !hospedaje)return
  const p=contorno(b),a=Math.abs(area(p))
  const nave=!hospedaje && b.type!=='office' && a>334 && !b.plinth && !b.minHeight && !b.clearance &&
    (b.height<7.64 || !!parcela?.[4] || /mi home|mercadona/i.test(nombre))
  const tipo=hospedaje?'hotel':a<24?'anexo':nave?'nave':b.type==='office'||b.height>=9.27?'oficina':'local'
  const tono=distintivo(nombre,!!hospedaje)||primero
  const forma={tipo,nave,tono,nombre:tono?.nombre||nombre,recinto:parcela?.[5]}
  if(nave && parcela?.[4] && !b.levels && !b.rise && b.height<3.2)b.height=parcela[4]
  accesos(city,b,p,forma,parcela?.[3])
  b.comercio=forma
  if(tono?.estilo==='gran'&&Math.hypot(b.cx-20.86,b.cz-605.75)<.031)b.modelo=granHotel
}

export function* edificiosComerciales(world){
  const {city}=world,real=city.survey
  if(!real && city.map.source!=='local')return
  const elegidas=new Map()
  for(const parcela of real?parcelas:locales){
    const [x,z]=parcela
    const b=city.blocks.cell(x,z).find(b=>Math.hypot(b.cx-x,b.cz-z)<.025)
    if(b && (real || !b.facades&&!b.plinth&&!b.passages&&!b.minHeight))elegidas.set(b,parcela)
  }
  if(!real){
    for(const [b,p] of elegidas)ficha(city,b,p)
    yield
    return
  }
  let n=0,trabajo=0
  for(const b of city.buildings){
    if(++n%1536===0)yield
    if(!usos.has(b.type)&&!b.facades?.size)continue
    ficha(city,b,elegidas.get(b))
    if(++trabajo%31===0)yield
  }
  yield* aparcamientosComerciales(world)
}
