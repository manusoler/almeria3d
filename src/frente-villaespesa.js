import { casaHeredia, portadaHeredia } from './casa-heredia.js'
import { pisosSobre, replantear, sobreZocalo } from './fincas.js'
import { laClasica } from './la-clasica.js'
import { contorno, frente } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { along, bounds } from './math.js'
import { banco52, portal52, torre52 } from './paseo-52.js'
import { acceso54, esquina54 } from './paseo-54.js'

const paseo='Paseo de Almería',poeta='Calle Poeta Villaespesa'
function mide(b,i,w){
  if(!b)return false
  const p=contorno(b)
  return p[i] && Math.abs(frente(p,i).w-w)<.127
}

// El plano asociaba el banco al paño largo de la casa contigua.
// Conservar su ficha y su índice al trasladarlo a la torre del 52.
function esquina(city,finca){
  const torre=finca(46.3,277.35),b=finca(45.95,288.56)
  if(!mide(torre,4,10.29) || !mide(b,8,19.3) || !mide(b,0,10.6))return
  const fila=b.facades?.get(8),t=fila?.[0]
  if(fila?.length!==1 || t.title!=='Deutsche Bank' || torre.facades?.has(4))return
  b.facades.delete(8)
  b.name=''
  Object.assign(colocar(t,torre,4,3.151,10.085),{street:paseo,number:'52',modelo:banco52,aliases:'Cajero Deutsche Bank'})
  ;(torre.facades??=new Map()).set(4,[t])
  accesoTorre(city,torre,4)
  casa54(city,b,8)
}

function accesoTorre(city,torre,i){
  ;(torre.frentesCentro??=[])[i]=torre52
  torre.frentesCentro[2]=torre.frentesCentro[3]=torre52
  const portal=alta(city,torre,i,.183,3.106,'door','','52',portal52,paseo)
  if(portal)portal.nombres=['Catalana Occidente','Edificio Catalana Occidente']
}

function casa54(city,b,i){
  const w=frente(contorno(b),0).w
  ;(b.frentesCentro??=[])[0]=esquina54
  b.frentesCentro[i]=esquina54
  alta(city,b,0,w-3.557,w-1.39,'door','','54',acceso54,paseo)
  alta(city,b,i,5.271,7.498,'door','','2',acceso54,poeta)
}

// La casa de la plaza conserva el chaflán en las dos alturas del
// Catastro. El portal está en el hueco central de la plaza.
function marques(city,finca){
  const b=finca(23.705,289.66)
  if(!b?.plinth || !mide(b,1,17.38) || !mide(b,3,25.41))return
  const [alto]=sobreZocalo(city,b)
  if(!mide(alto,4,25.253) || !mide(alto,2,17.224))return
  casa8(city,b,alto,1)
}

function casa8(city,b,alto,desfase){
  for(const i of [1,2,3]){
    ;(b.frentesCentro??=[])[i]=casaHeredia
    ;(alto.frentesCentro??=[])[i+desfase]=casaHeredia
  }
  laClasica(city,b)
  const eje=frente(contorno(b),1).w/2,d=desfase?1.005:.806
  return alta(city,b,1,eje-d,eje+d,'door','','8',portadaHeredia,'Plaza Marqués de Heredia')
}

// El edificio generado al sur de Unión ya ocupa una manzana de
// oficinas. Dividir la misma planta evita acercar la torre a los bancos.
function torreLocal(city,p){
  const b=city.buildingAt(...p(22.31,22.36))
  if(!b || b.minHeight || b.name || b.facades || b.monument || b.modelled ||
    contorno(b).length!==4 || !mide(b,3,17.22) || !mide(b,0,16.55))return
  const [a,c,d,e]=contorno(b)
  const t=10.29/frente(contorno(b),3).w
  const u=along(e,a,t),v=along(d,c,t)
  replantear(city,b,[a,c,v,u])
  const points=[e,u,v,d]
  city.addBuilding({points,height:37.78,levels:12,type:'yes'},bounds(points))
  const torre=city.buildings.at(-1)
  alta(city,torre,0,3.151,10.085,'bank','Deutsche Bank','52',banco52,paseo).aliases='Cajero Deutsche Bank'
  accesoTorre(city,torre,0)
}

// En el plano local la calle de la Unión y Gerona cortan antes la
// manzana. Mantener el frente del paseo y acortar las dos medianeras.
export function* casasFamaLocal(city,p){
  const solar=(traza,height,levels)=>{
    const points=traza.map(q=>p(...q)),box=bounds(points)
    if(!city.available(points,box))return
    city.addBuilding({points,height,levels,type:'yes'},box)
    return city.buildings.at(-1)
  }
  const a=solar([[11.038,4.35],[11.038,13.418],[30.345,13.418],[30.345,4.35]],15.336,4)
  if(a)casa54(city,a,3)
  torreLocal(city,p)
  yield
  const b=solar([[30.35,10.496],[52.603,10.496],[53.657,5.08],[52.65,4.35],[30.35,4.35]],4.029,1)
  if(b){
    const portal=casa8(city,b,pisosSobre(city,b,b.points,2,7.541),0)
    // Detenerse un coche más adelante en Gerona. La perpendicular a
    // la puerta la utiliza el GPS para incorporar al peatón a la plaza.
    const calle=city.net.nearest(...p(69.25,11.21),{drive:true,radius:3})
    if(portal && calle)portal.carAccess=[calle.x,calle.z]
  }
  yield
}

export function* frenteVillaespesa(city){
  const finca=fincasCentro(city)
  esquina(city,finca)
  marques(city,finca)
  yield
}
