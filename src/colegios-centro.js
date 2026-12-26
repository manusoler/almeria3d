import { distance, heading, offset, pose } from './math.js'
import { M } from './mesh.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { vistaBarrio } from './vistas-barrio.js'
import { plant } from './landscape.js'
import { compania, lateralCompania, tapiaCompania } from './compania-maria.js'
import { celia, celiaLateral, accesoCelia } from './celia-vinas.js'
import { anexoStella, laSalle, lateralSalle, jesuitinas, colegioLateral, torreStella } from './salle-stella.js'
import { patiosCompania, tejadosSalle, tejadoStella, tejadoTorre } from './cubiertas-colegios.js'
import { patioCelia, patiosMaria } from './patios-colegios.js'
import { indaloCelia } from './indalo-celia.js'
import { patiosSalle } from './infantil-salle.js'
import { aulasPistas } from './pistas-salle.js'
import { patioStella } from './anexo-jesuitinas.js'
import { naveStella, patioAulas, patioTorre } from './aulas-stella.js'
import { escaleraStella } from './escalera-stella.js'
import { pabellonStella } from './pabellon-stella.js'
import { anexosMaria } from './terriza-colegio.js'
import { fincasCentro } from './locales-centro.js'

function parcela(city,x,z){
  return city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.27 && !t.minHeight &&
    !t.monument && !t.modelo && !t.modelled && !t.passages && !t.facades && !t.plinth)
}

// Las fachadas de La Salle y de Javier Sanz están partidas por un nodo
// intermedio justo en el eje del portal. Medir el frente de extremo a
// extremo sin cambiar el polígono, sus patios ni las colisiones.
function sede(city,x,z,indices,alto,color,portada,lateral=colegioLateral){
  const b=parcela(city,x,z)
  if(!b)return
  const p=contorno(b)
  if(indices.some(i=>i>=p.length))return
  const a=p[indices[0]],q=p[(indices.at(-1)+1)%p.length]
  if(distance(a,q)<7)return
  const f=frente([a,q],0),origen=[f.x,f.z],y=city.land.base(...origen)
  const punto=(u,v)=>offset(origen,u,v,f.yaw)
  const cota=(u,v=0)=>city.land.base(...punto(u,v))-y
  const base=city.land.base(b.cx,b.cz)
  const sede={b,punto,y,f},alero=alto+y-base
  b.height=alero
  b.modelo=(m,b,city,detalle)=>{
    volumen(m,b,city,color,lienzo=>{
      lienzo.wall()
      if(!indices.includes(lienzo.i)){
        lateral(m,lienzo,alero,detalle,color)
        if(lienzo.i===1)sede.escalera?.(m,detalle)
      }
    },alero,0xc3ac99)
    m.at(pose(f.x,y,f.z,f.yaw),()=>{
      portada(m,f.w,detalle,cota)
      sede.cubierta?.(m,detalle,cota)
    })
    return true
  }
  return sede
}

// Un quiosco o una parada pueden llevar también el nombre del centro.
// Reservar las búsquedas exactas para el acceso principal.
const nombres={
  CompaniaMaria:['Compañía de María','Colegio de la Compañía de María'],
  LaSalle:['La Salle','Colegio La Salle','La Salle Virgen del Mar'],
  CeliaVinas:['Celia Viñas','IES Celia Viñas','Instituto Celia Viñas'],
  Jesuitinas:['Jesuitinas','Jesuitina','Jesutina','Stella Maris','Colegio Stella Maris']
}

function visita(city,sede,barrio,key,description,aliases,toma,hour,vuelo){
  if(!sede)return
  const [u,v,pitch,t=0,carAccess]=toma
  const vista={key,description,aliases,nombres:nombres[key],access:sede.punto(u,v),face:sede.punto(t,0),pitch,hour,carAccess}
  if(city.survey){
    // Tanto la vista aérea como la de la acera se miden desde el portal.
    // Al bajar del vuelo se mantiene la llegada a pie de la ficha.
    const [x,z,r,s,alto]=vuelo
    const centro=sede.punto(x,z),camara=sede.punto(r,s)
    vista.panorama=[...centro,5,heading(camara,centro),distance(camara,centro),alto]
  }
  vistaBarrio(city,barrio,vista)
}

// En la acera de levante los árboles forman una sola hilera a seis
// metros de los colegios. La poda deja libre la planta baja.
function arbolado(city,{f}){
  for(const a of city.features.scan(f.x-32,f.z-32,f.x+32,f.z+32)){
    if(a.type!=='tree' && a.type!=='palm')continue
    const [u,v]=offset([0,0],a.x-f.x,a.z-f.z,-f.yaw)
    if(Math.abs(u)>f.w*.5+7 || v<5.4 || v>7.72)continue
    a.type='tree'
    a.copa='ficus'
    a.poda=true
    a.height=5.492+(a.seed&15)*.041
    a.alcorque=true
    a.yaw=f.yaw+Math.PI*.5
    a.y=city.land.base(a.x,a.z)+.091
  }
}

// En la acera del instituto hay una alineación de ficus por debajo de
// las palmeras. El hueco central deja la marquesina y el acceso al bus.
function palmerasCelia(city,{b}){
  const f=frente(contorno(b),4)
  for(const a of city.features.scan(b.x0,b.z0-5,b.x1+8,b.z1+8)){
    if(a.type!=='palm')continue
    const [u,v]=offset([0,0],a.x-f.x,a.z-f.z,-f.yaw)
    if(Math.abs(u)>f.w*.5 || v<2.83 || v>4.461)continue
    a.height=12.278+(a.seed&15)*.166
    a.alcorque=true
    a.yaw=f.yaw
    a.y=city.land.base(a.x,a.z)+.091
  }
  for(const u of [-16.31,-11.754,-2.324,1.577,13.986,18.678,27.68]){
    const p=offset([f.x,f.z],u,3.396+.017*u,f.yaw)
    if(city.objectAt(...p,1.414))continue
    const a=plant(city,...p,'tree',5.769,f.yaw+Math.PI/2)
    if(!a)continue
    a.y=city.land.base(...p)+.091
    a.copa='ficus'
    a.poda=true
    a.alcorque=true
    a.anchoCopa=2.113
  }
}

function aulas(city,sede,x,z,alto,color,patio){
  const b=parcela(city,x,z)
  if(!b)return
  const {f}=sede,y=city.land.base(b.cx,b.cz),aula={b}
  b.height=alto
  b.modelo=(m,b,city,detalle)=>{
    volumen(m,b,city,color,l=>{
      l.wall()
      if(patio && l.i===1 && l.w>70)return patio(m,l,alto,detalle)
      colegioLateral(m,l,alto,detalle,color)
      if(detalle && l.w>6)paño(m,0,alto-.58,.046,l.w,.12,0xfff0d7,M.marble)
    },alto)
    if(aula.cubierta)m.at(pose(f.x,y,f.z,f.yaw),()=>aula.cubierta(m,detalle))
    return true
  }
  return aula
}

export function* colegiosCentro(world){
  const {city}=world,real=city.survey
  const convento=real?[295.35,-9.72,[3]]:[272.15,-123.04,[3]]
  const maria=sede(city,...convento,16.23,0xaf907c,compania,lateralCompania)
  visita(city,maria,'Centro','CompaniaMaria','Compañía de María · Rambla Obispo Orberá',
    ['Iglesia conventual','Orberá 35'],real?[-11.241,19.37,-.294,0,[251.93,-3.02]]:[1,17,-.364],
    12.875,[2,-30,-32,37,64])
  if(maria && real){
    patiosCompania(maria)
    tapiaCompania(world,maria)
    patiosMaria(world,maria)
    yield
    yield* anexosMaria(world,fincasCentro(city))
  }
  yield
  const colegio=real?[439.42,55.52,[6,0]]:[402.21,69.21,[3]]
  const salle=sede(city,...colegio,12.42,0xeee9cd,laSalle,real?lateralSalle:colegioLateral)
  visita(city,salle,'Altamira','LaSalle','La Salle Virgen del Mar · La Rambla',
    ['Federico García Lorca 60'],real?[6.38,18.55,-.202]:[-.6,18,-.226],
    16.83,[20,-42,42,58,70])
  if(salle && real){
    arbolado(city,salle)
    tejadosSalle(salle,aulas(city,salle,476.09,75.15,9.12,0xe9dfc6,aulasPistas))
    patiosSalle(world,salle)
  }
  yield
  const instituto=real?[259.74,229.11,[1,2]]:[193.93,213.03,[3]]
  const ies=sede(city,...instituto,18.55,0xebd2ad,celia,celiaLateral)
  visita(city,ies,'Oliveros','CeliaVinas','IES Celia Viñas · Javier Sanz',
    ['Escuela de Artes e Industrias','Javier Sanz 15'],real?[-1.88,12.55,-.436]:[7.82,11.5,-.415],
    16.42,[-5,-22,-42,-91,49])
  if(ies){
    accesoCelia(world,ies)
    if(real){
      palmerasCelia(city,ies)
      patioCelia(world,ies)
      indaloCelia(world)
    }
    if(real)vistaBarrio(city,'Oliveros',{key:'CeliaRambla',description:'Celia Viñas · Fachada de la Rambla',
      access:[290.7,241.18],face:[267.36,234.32],pitch:-.296,hour:9.75})
  }
  yield
  const hijas=real?[281,359.3,[16]]:[253.32,330.18,[3]]
  const stella=sede(city,...hijas,10.48,0xe4b69c,jesuitinas,real?patioAulas:colegioLateral)
  visita(city,stella,'Oliveros','Jesuitinas','Jesuitinas · Colegio Stella Maris',
    ['Hijas de Jesús','Federico García Lorca 22'],real?[1.713,18.34,-.156]:[.3,15.4,-.199],
    16.91,[-11,-37,10,-116,52])
  if(stella && real){
    arbolado(city,stella)
    tejadoStella(stella)
    const color=0xe6cdbe
    const torre=sede(city,292.6,337.7,[3],13.43,color,torreStella,patioTorre)
    if(torre)torre.escalera=escaleraStella(city,torre.b,1,0,torre.b.height-13.43,3.514,2)
    tejadoTorre(stella,torre,false)
    tejadoTorre(stella,sede(city,269.7,380.6,[7],13.43,color,torreStella,patioTorre),true)
    yield
    sede(city,302.7,312.5,[8],10.48,color,anexoStella)
    for(const [x,z,h] of [[303.5,327.1,13.34],
      [317.6,283.5,13.46],[330.5,288.3,9.87],[351.4,338,6.74],[282,386,3.69]])aulas(city,stella,x,z,h,color)
    naveStella(city,stella,parcela(city,327.7,324.1),parcela(city,326.2,334.4))
    pabellonStella(city,parcela(city,350.9,419.5),parcela(city,322,430.1))
    yield
    patioStella(world,stella)
  }
  yield
}
