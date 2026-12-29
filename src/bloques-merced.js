import { edificio } from './edificio-calle.js'
import { alturaZocalo, replantear, sobreZocalo } from './fincas.js'
import { contorno, frente } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { distance } from './math.js'
import { M } from './mesh.js'
import { oficinaMerced } from './merced-empleo.js'
import { panel } from './viviendas.js'

const crema=0xe6d4bd,cal=0xf5f2e7,tierra=0xc28e78,teja=0xa46957,bronce=0x59494a
const oscuro=0x303d43,piedra=0xcdb89e
function caras(b){
  const p=contorno(b)
  return p.map((_,i)=>i).filter(i=>frente(p,i).w>=2.51)
}

// Las cajas de escalera sobresalen de la línea de la fachada. Rematar
// la pareja de ventanas con el pequeño frontón del último piso.
function escalera({m,h},u,w,base,alto,n){
  const an=Math.min(w*.754,2.79)
  panel(m,u,base,.051,an,h-base,0xb4806b,M.brick,[0,0,an*.34,(h-base)*.315])
  for(let j=0;j<n;j++){
    const y=base+alto*j
    for(const s of [-1,1]){
      const x=u+s*an*.196
      panel(m,x,y+.438,.069,an*.342,alto-.751,oscuro,M.window)
      panel(m,x,y+1.072,.083,an*.344,.067,crema)
    }
    m.box(u,y+.216,.094,an,.191,.157,piedra,M.ashlar)
  }
  m.box(u,h+.063,.047,an+.169,.212,.352,teja,M.brick)
  m.tri([u-an*.52,h+.147,.172],[u+an*.52,h+.147,.172],[u,h+.672,.172],tierra,M.brick)
  for(const s of [-1,1])m.tube([u+s*an*.528,h+.156,.169],[u,h+.682,.169],.08,.08,crema,M.ashlar,5)
}

function viviendas(lado,base,torre){
  const {m,b,i,w,h,detalle,balcon}=lado
  const n=Math.max(1,Math.round((h-base)/3.087)),alto=(h-base-.429)/n
  const calle=w>=4.37
  const piso=calle?Math.max(1,Math.round(w/3.46)):1
  const modulo=w/piso
  const avanza=torre && w>=6.83 && w<=9.58
  if(!detalle && !calle)return
  m.box(0,h-.168,.078,w,.177,.234,crema,M.ashlar)
  if(torre && w<3.691 && detalle){
    escalera(lado,0,w,base,alto,n)
    return
  }
  for(let k=0;k<piso;k++){
    const x=(k+.5)*modulo-w/2
    const terraza=avanza || calle && w<17 && (i+k)%3===1
    const an=Math.min(terraza?2.667:1.829,modulo*.683)
    for(let j=0;j<n;j++){
      const y=base+j*alto+.193,altura=terraza?2.357:1.424
      const u=terraza?y:y+.781,v=(i+2*k+3*j)%7
      panel(m,x,u,.06,an,altura,oscuro,M.window)
      if(!detalle)continue
      const cerrada=terraza && v===3
      if(terraza){
        balcon(x,y,modulo-.236,.738,bronce)
        if(cerrada)panel(m,x,y+.817,.706,modulo-.351,1.813,0x76828b,M.window)
        m.box(x,y+altura+.334,.308,modulo-.182,.293,.795,crema,M.ashlar)
      }else m.box(x,u-.074,.073,an+.138,.104,.193,crema,M.ashlar)
      const persiana=v===1?altura*.83:v<4?altura*.276:.156
      panel(m,x,u+altura-persiana,.087,an,persiana,0xdedacc,M.shutter,[0,0,an*.7,persiana])
      for(const s of [-1,0,1])panel(m,x+s*(an-.061)/2,u,.115,.051,altura,cal)
      if(cerrada)for(const s of [-1,0,1])
        panel(m,x+s*(modulo-.369)/2,y+.817,.745,.059,1.821,cal)
      if(!terraza && (i+k+j)%8===0){
        m.box(x,y+.382,.201,.854,.527,.378,cal,M.metal)
        panel(m,x-.033,y+.171,.403,.692,.394,0x797977,M.shutter,[0,0,1,.65])
      }
    }
  }
}

function bajos(lado,empleo,norte){
  const {m,w,i,h,detalle,nivel,puerta,cierre,calle}=lado
  m.box(0,h-.141,.136,w,.227,.417,piedra,M.marble)
  if(empleo && i===2){
    panel(m,0,lado.low,.032,w,3.627-lado.low,0xe6d6c1,M.ashlar,[0,0,w*.45,1.8])
    return
  }
  if(empleo && lado.b.passages && i===4){
    cierre(0,w-.239,3.045,0x737576)
    return
  }
  const frenteCalle=empleo?i===1:norte
  const n=Math.max(1,Math.round(w/3.252)),modulo=w/n
  const centro=Math.floor(n/2)
  for(let j=0;j<n;j++){
    const x=modulo*(j+.5)-w/2,y=nivel(x),an=modulo-.404
    if(frenteCalle && j===centro){
      puerta(x,empleo?6:20,1.579,bronce)
      calle(x,3.312,'LA MERCED')
    }else if(j===0 && w>9.2)cierre(x,an,2.951,0x898581)
    else{
      panel(m,x,y+.732,.056,an,1.931,oscuro,M.window)
      if(detalle)for(let k=0;k<2;k++)panel(m,x,y+.74+.914*k,.107,an,.922,bronce,M.rail,[0,0,an*.817,.986])
    }
    if(!detalle)continue
    const u=x+modulo/2-.121,pie=nivel(u)-.121
    m.box(u,(pie+h)/2-.058,.158,.246,h-pie-.116,.347,crema,M.ashlar)
  }
}

function bloque(city,norte){
  const [x,z]=norte?[1406.695,-500.58]:[1406.9,-452.4]
  const b=city.blocks.cell(x,z).find(t=>t.plinth && !t.modelo && !t.modelled && Math.hypot(x-t.cx,z-t.cz)<.1)
  if(!b)return
  const [t]=sobreZocalo(city,b)
  if(!t?.minHeight || t.modelo)return
  // La vía de servicio termina justo en el quiebro del bajo sur.
  // Mantener su gálibo, con la persiana al fondo y los pisos encima.
  if(b.passages){
    const p=contorno(b),entrada=p[3],paso=b.passages[0]
    if(norte || p.length!==11 || b.passages.length!==1 || distance(paso.a,entrada)>.05)return
    const [u,v]=entrada,r=paso.width+.095
    replantear(city,b,[...p.slice(0,3),[u-r,v],[u-r,v-r-.28],[u+r,v-r-.28],[u+r,v],...p.slice(4)])
  }
  alturaZocalo(city,b,Math.max(3.873,(b.clearance||0)+.248))
  const calle=norte?0:1
  edificio(b,b.height,norte?0xb59280:0xc2a38e,caras(b),lado=>bajos(lado,!norte,norte && lado.i===calle))
  edificio(t,t.height,tierra,caras(t),lado=>viviendas(lado,t.minHeight,norte?lado.i<8 || lado.i>=57:lado.i<=16))
  return b
}

export function* bloquesMerced(world){
  const {city}=world
  if(city.survey){
    bloque(city,true)
    yield
    const b=bloque(city,false)
    if(b)return oficinaMerced(world,b)
    return
  }
  // En el trazado de manzanas pequeñas los dos frentes se pliegan
  // alrededor de la bocacalle. El patio entre ambos sigue transitable.
  const f=fincasCentro(city)
  let empleo
  for(const [x,z,i,h] of [[1321.784,-515.086,2,19.648],[1330.344,-488.591,0,19.38],
    [1319.279,-474.154,3,13.43],[1337.003,-458.342,2,19.762]]){
    const b=f(x,z)
    if(!b)continue
    const sur=i===2 && z>-470
    edificio(b,h,tierra,caras(b),lado=>{
      bajos({...lado,h:3.781},sur && lado.i===i,!sur && lado.i===i && i===2)
      viviendas(lado,3.781,lado.i===i)
    })
    if(sur)empleo=oficinaMerced(world,b)
    yield
  }
  return empleo
}
