import { recolocar } from './callejas-plaza-vieja.js'
import { platosTosta } from './cherigan.js'
import { forecourtSteps } from './forecourt.js'
import { football } from './futbol.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { cafePair, parasol, table } from './merenderos.js'
import { M } from './mesh.js'
import { ballRadius } from './porteria.js'
import { freeTable } from './terraza.js'

const metal=0x342f2b,marfil=0xfff6df,losa=0xd5b48d
function mesa({m,rect,city,a,p,h,y},u,v,pedido,pegada=false){
  // La losa también nivela los puntos de acceso a las dos sillas.
  const ang=pegada?Math.PI/2:Math.PI,cota=h(u,v)+.027,ancho=pegada?1.34:2.328
  m.at(pose(u,cota,v,ang),()=>{
    m.box(0,-.158,0,ancho,.316,2.218,losa,M.paving)
    table(m,metal,0,1,metal)
    if(pedido)platosTosta(m,true)
    else m.box(0,.841,.004,.119,.149,.143,0xb42b3b,M.metal)
    if(!pegada)parasol(m,.736,0,0,1.664,3.151,marfil)
  })
  const pos=p(u,v)
  city.addStep(...pos,ancho,2.218,a+ang,y+cota)
  // Un peldaño intermedio salva el desnivel al entrar desde el parque.
  if(city.survey && !pegada){
    const x=u+ancho/2+.197,nivel=cota-.118
    for(const [dx,dz,w,d] of [[x,v,.401,2.989],[u+.578,v-1.303,1.172,.391],[u+.578,v+1.303,1.172,.391]]){
      m.box(dx,nivel-.106,dz,w,.212,d,marfil,M.marble)
      city.addStep(...p(dx,dz),w,d,a,nivel+y)
    }
  }
  rect(u,v,.961,2.034,pedido?1.005:1.55,ang)
  if(!pegada)rect(u-.736,v,.108,.108,3)
  if(pedido)return freeTable(city,pos,y+cota,a+ang,{order:'tostada'})
  cafePair(city,pos,y+cota,a+ang,pegada?7:4,pegada?1.955:4.119)
}

function baranda({m,rect,h},x,z,w){
  const n=Math.ceil(w/1.53)
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5),y=h(u,z)
    m.box(u,y+.445,z,.056,1.163,.057,metal,M.metal)
    if(!i)continue
    const a=u-w/n,b=h(a,z)
    for(const k of [.331,.654,.997])m.tube([a,b+k,z],[u,y+k,z],.032,.032,metal,M.metal,6)
    m.box((a+u)/2,(b+y)/2-.071,z,w/n,.378,.251,losa,M.marble)
  }
  rect(x,z,w+.052,.266,1.05)
}

function jardinera({m,rect,h},x,z,w){
  const y=h(x,z)
  m.box(x,y+.117,z,w,.739,1.169,losa,M.marble)
  m.box(x,y+.476,z,w+.074,.087,1.263,marfil,M.marble)
  m.box(x,y+.519,z,w-.185,.022,1.046,0x76513b,M.dirt)
  const n=Math.round(w/.892)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    m.ellipsoid(u,y+.779,z,.58,.383,.481,i%3?0x487442:0x708e36,M.grass,7,4)
  }
  rect(x,z,w+.076,1.257,1.076)
}

function placa({m,at,prop},x,z){
  at(x,z,0,()=>{
    for(const s of [-1,1])m.box(.901*s,.892,0,.071,2.1,.072,metal,M.metal)
    m.box(0,1.67,0,2.356,.836,.081,metal,M.metal)
    m.box(0,1.67,.042,2.262,.736,.028,0x15517a,M.porcelain)
    letters(m,'PLAZA DE LOS',[0,1.807,.064],[1,0],1.514,.212,marfil)
    letters(m,'DERECHOS HUMANOS',[0,1.539,.065],[1,0],2.116,.255,marfil)
  })
  for(const s of [-1,1])prop(x+s*.901,z,.073,1.961)
}

export function* terrazaPlaceta(world,origen){
  let seat
  const site=yield* forecourtSteps(world,origen,e=>{
    const {at,m,patch,city,p}=e,real=city.survey
    // Se conserva el pavimento de goma, la pérgola y los dos pasos
    // peatonales al norte y al sur. Franjas de borde junto al parque.
    for(const s of [-1,1]){
      patch(0,s*10.686,real?26.4:20.412,2.071,losa,M.paving)
      patch(0,s*9.814,19.711,.105,marfil,M.marble,-.045)
    }
    if(real){
      // Los dos árboles del borde de la vía peatonal ocupaban el acceso
      // a los comercios. Dar sombra en las esquinas de las terrazas.
      recolocar(city,'tree',-88.471,-606.974,p(-15.666,9.428))
      recolocar(city,'tree',-62.729,-610.63,p(16.506,6.115))
      for(const s of [-1,1]){
        patch(s*13.056,0,6.422,19.272,losa,M.paving)
        jardinera(e,s*7.419,-13.251,7.828)
      }
      baranda(e,-4.239,12.827,8.107)
      baranda(e,6.763,12.827,6.62)
      mesa(e,5.749,20.631,false,true)
    }
    placa(e,-6.162,-9.164)
    // Recuerdo de los partidos en la placeta, junto al banco del este.
    at(6.513,5.907,0,()=>m.at(pose(0,ballRadius-.014,0,.453,.164),()=>football(m)))
    const u=real?-12.797:-11.618
    mesa(e,u,2.963,false)
    seat=mesa(e,u,6.776,true)
  },28,237)
  return {p:site.p,seat}
}
