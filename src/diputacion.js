import { forecourt } from './forecourt.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { along, bounds, distance, offset } from './math.js'
import { M } from './mesh.js'
import { alturaPalacio, alzada, anchoAcceso, cajaEscalera, casaLirola, dintel, distribucionPalacio, huella, peldanos } from './palacio-provincial.js'
import { connectStreet } from './paseos.js'
import { patioLuces } from './patio-luces.js'
import { mesaCalle } from './terrazas-centro.js'
import { walkLevel } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

// El cuerpo alto está retirado de las tres fachadas. Conservamos la
// huella y el hueco del patio de luces que trae el mapa.
function cubierta(m,b,city,detalle){
  const arena=0xe6c6a6
  return volumen(m,b,city,arena,({w,low,wall})=>{
    wall()
    m.box(0,b.height-.21,.038,w,.159,.229,0xeee0ce,M.marble)
    const n=Math.floor(w/3.5)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      paño(m,u,low+1.452,.064,1.496,1.736,0x715743)
      paño(m,u,low+1.452,.076,1.357,1.564,0x546470,M.window)
      if(detalle)m.box(u,low+.578,.092,1.585,.12,.274,0xc3b29b,M.marble)
    }
  })
}

function parcelaLocal(city){
  const x=98,z=-1.52,w=28.74,d=17.519,yaw=-.06
  if(!city.site(x,z,w,d,yaw,0))return
  const points=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>offset([x,z],u*w/2,v*d/2,yaw))
  city.addBuilding({points,type:'public',name:'Diputación de Almería',height:alturaPalacio},bounds(points))
  return city.buildings.at(-1)
}

function escalera(city,b,f,p,nivel){
  // Sólo entra en la finca la caja del portal. El alzado y la cubierta
  // conservan el borde recto del piso superior.
  const l=-anchoAcceso/2,r=-l,d=cajaEscalera
  const planta=b.palacio.perfil.slice()
  planta.splice(3,0,p(l,0),p(l,-d),p(r,-d),p(r,0))
  // El flanco de García Alix pierde la esquina sur al hacer el
  // chaflán. La trasera de Circunvalación conserva su longitud.
  if(b.facades){
    const recorte=distance(planta[8],contorno(b)[2])
    const locales=new Map()
    for(const [i,fila] of b.facades){
      if(i===2)for(const t of fila){
        t.l-=recorte
        t.r-=recorte
        t.u-=recorte
      }
      locales.set(i>=2?i+6:i,fila)
    }
    b.facades=locales
  }
  b.outer=b.points=planta
  for(let i=1;i<=peldanos;i++){
    const v=(i-1)*huella
    city.addStep(...p(0,-(d+v)/2),anchoAcceso,d-v,f.yaw,nivel+i*alzada)
  }
  city.addCeiling(...p(0,-d/2),anchoAcceso,d,f.yaw,nivel+dintel)
  city.fixture(p(0,-3.017),nivel+3.99,.583)
}

// Bolardos de granito y maceteros a lo largo del bordillo. El hueco
// central queda abierto desde la misma calzada hasta los peldaños.
function navarro({m,city,p,at,prop,rect}){
  city.net.assignCrossings([[...p(-18.385,4.839),false]])
  for(const u of [-18.81,-15.954,-10.158,-7.275,-2.845,2.799,7.13,10.05,15.831,18.632]){
    const v=2.339-u*.018
    if(city.collision(...p(u,v),.431))continue
    prop(u,v,.203,.497)
    at(u,v,0,()=>{
      m.box(0,.307,0,.331,.552,.332,0xa39d92,M.marble)
      m.box(0,.582,0,.315,.026,.316,0xbfb8ac,M.marble)
    })
  }
  for(const u of [-13.016,-5.151,5.112,12.88]){
    const v=2.265-u*.018
    rect(u,v,1.336,.563,1.334)
    at(u,v,0,()=>{
      m.box(0,.385,0,1.22,.616,.511,0x535450,M.metal)
      m.box(0,.662,0,1.296,.096,.559,0x70716e,M.metal)
      for(let j=0;j<5;j++){
        const x=(j-2)*.233
        m.ellipsoid(x,.873,Math.sin(j)*.074,.336,.428-.084*Math.abs(j-2),.286,j%2?0x4d6939:0x688446,M.grass,8,5)
        m.ellipsoid(x-.12,1.073+.102*Math.cos(j*2.351),.24,.088,.061,.085,0xfffcdd,M.plaster,5,3)
      }
    })
  }
}

// Las sillas se abordan desde la acera de Juan Leal. Esta fachada sube
// casi dos metros hacia el Mercado y se estrecha al volver la esquina.
function terrazaJuanLeal(site){
  const {m,city,p,a,at,rect}=site
  const mesas=[-2.946,-.283,2.38,7.672,10.335,12.998]
  for(const [i,u] of mesas.entries())mesaCalle(site,u,.769,-Math.PI/2,i,null,0x453731,.122)
  const u=5.036,v=.932
  rect(u,v,1.083,.894,.348)
  at(u,v,0,()=>{
    m.box(0,.165,0,1.083,.328,.894,0x6a4838,M.metal)
    m.box(0,.336,0,1.014,.042,.831,0x73583f,M.dirt)
  })
  const arbol=city.prop('tree',...p(u,v),a,.186,6.543)
  arbol.copa='redonda'
  arbol.anchoCopa=1.598
}

export function* diputacion(world){
  const {city}=world,real=city.survey
  const fincas=real?city.blocks.cell(154.05,8.49).filter(t=>t.name==='Diputación de Almería'):[]
  const b=real?fincas.find(t=>!t.minHeight && t.plinth):parcelaLocal(city)
  if(!b || b.modelo || b.modelled || b.passages || contorno(b).length!==4)return
  const alto=fincas.find(t=>t.datum?.[0]===b.cx && t.datum[1]===b.cz)
  const [a,o,e,d]=contorno(b)
  if(real && (!alto || distance(o,[133.84,33.23])>.16 || distance(e,[177.87,27.98])>.16))return
  const corte=(v,t)=>along(v,t,2.497/distance(v,t))
  const perfil=[a,corte(o,a),corte(o,e),corte(e,o),corte(e,d),d]
  const f=frente(perfil,2),p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
  const nivel=walkLevel(city,...p(0,.394))+.021,cota=nivel-city.land.base(b.cx,b.cz)
  b.palacio={perfil,cota}
  b.height=cota+alturaPalacio
  b.modelo=casaLirola
  if(alto){
    alto.minHeight=b.height
    alto.height=b.height+3.135
    alto.modelo=cubierta
  }
  escalera(city,b,f,p,nivel)
  for(const i of [0,2,4]){
    const {x,z,w,yaw}=frente(perfil,i)
    const {u,luces}=distribucionPalacio(i,w,real)
    for(const luz of luces)city.fixture(offset([x,z],u+luz,.831,yaw),nivel+8.566,.703)
  }
  yield
  if(real){
    forecourt(world,[f.x,f.z,f.yaw],navarro,24,139)
    const {x,z,yaw}=frente(perfil,0)
    forecourt(world,[x,z,yaw],terrazaJuanLeal,19,129)
  }
  const access=real?p(-25.57,9.08):p(-15.638,12.317)
  vistaBarrio(city,'Centro',{key:'Diputacion',description:'Palacio de la Diputación Provincial',
    aliases:['Casa de Juan Lirola','Palacio Provincial','Diputación de Almería','Diputación Provincial de Almería'],
    access,face:real?p(-20.215,-.129):p(-f.w*.372,.448),hour:14.811,pitch:real?-.402:-.241})
  vistaBarrio(city,'Centro',{key:'NavarroRodrigo',description:'Portada de la Diputación · Navarro Rodrigo',
    aliases:real?['Calle Navarro Rodrigo']:['Calle Navarro Rodrigo','Juan Leal'],access:real?p(1.194,2.284):p(3.887,9.911),
    face:p(-.138,.102),hour:13.217,pitch:real?-.537:-.321})
  // Desde el bordillo se encuadra el balcón con las banderas. Al
  // subir por el eje del zaguán quedan libres los dos pasamanos.
  const entrada={key:'ZaguanLirola',description:'Zaguán de la Diputación',aliases:['Cancela de Juan Lirola'],
    access:p(0,.414),face:p(0,-cajaEscalera),hour:21.22,pitch:-.134,continueOnFoot:true}
  if(real){
    const calle=p(0,4.441)
    entrada.carAccess=calle
    connectStreet(city,entrada,calle,p(0,2.185))
    const frente={key:'PortadaLirola',description:'Balcón de la Diputación · Navarro Rodrigo, 17',
      access:p(0,2.364),face:p(0,.01),hour:13.217,pitch:-.481,carAccess:calle,continueOnFoot:true}
    connectStreet(city,frente,calle)
    vistaBarrio(city,'Centro',frente)
  }else connectStreet(city,entrada,entrada.access)
  // La cancela del rellano da paso al patio de luces.
  const cancela=p(0,-3.45)
  patioLuces(city,cancela,f.yaw,walkLevel(city,...cancela),entrada)
  vistaBarrio(city,'Centro',entrada)
}
