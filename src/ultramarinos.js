import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const carbon=0x202122,blanco=0xfffcf4,plata=0xbebebb,oro=0xe6bc61,verde=0x2e613f
const lados=[-1,1]

function carrito(m,x){
  // Sección de la cesta y tirador vistos de perfil bajo el rótulo.
  const tubo=(p,q,r=.018,c=plata)=>m.tube(p,q,r,r,c,M.metal,5)
  for(const z of [.161,.504]){
    for(const s of lados){
      const u=x+s*.294
      m.ellipsoid(u,.151,z,.061,.061,.029,carbon,M.rubber,7,4)
      tubo([u,.193,z],[u,.267,z])
    }
    tubo([x-.357,.256,z],[x+.344,.256,z])
    tubo([x-.327,.258,z],[x-.524,1.039,z])
    tubo([x-.383,.544,z],[x+.381,.544,z])
    tubo([x-.446,.913,z],[x+.431,.826,z])
    for(let i=0;i<9;i++){
      const t=i/8
      tubo([x-.381+t*.759,.541,z],[x-.442+t*.871,.906-.081*t,z],.009)
    }
    for(const d of [.659,.767])tubo([x-.427,d,z],[x+.409,d,z],.009)
  }
  for(const s of lados)tubo([x+s*.383,.544,.154],[x+s*.383,.544,.511])
  tubo([x-.524,1.039,.116],[x-.524,1.039,.555],.028,verde)
}

function secciones(m,x,y,palabras){
  for(const [i,t] of palabras.entries()){
    const v=y-.369*i
    letters(m,t,[x,v,.185],[1,0],1.113,.186,blanco)
    paño(m,x,v-.17,.18,.663,.023,oro)
  }
}

export function ultramarinos(m,t,w,h,detalle){
  const dintel=h-.993,d=w/2-1.397
  paño(m,0,h*.5-.225,.054,w,h+.458,carbon,M.metal)
  m.box(0,h-.51,.138,w,1.019,.353,carbon,M.metal)
  letters(m,'ULTRAMARINOS',[-w*.243,h-.422,.332],[1,0],w*.401,.385,blanco)
  letters(m,'LA RAMBLA 86',[w*.21,h-.4,.338],[1,0],w*.456,.554,oro,null,M.backlit)
  letters(m,'WWW.LARAMBLA86.COM',[0,h-.793,.336],[1,0],3.618,.224,blanco)
  paño(m,0,dintel*.5,.087,d*2,dintel,blanco,M.grocers,[.022,.76,.972,.994])
  for(const s of lados){
    const x=s*(w/2-.667)
    m.box(x,dintel/2,.081,1.31,dintel,.168,carbon,M.metal)
    for(const a of [.529,1])m.box(s*d*a,dintel/2,.139,.081,dintel,.091,plata,M.metal)
    m.box(s*d*.761,.264,.141,d*.458,.417,.093,plata,M.metal)
    if(detalle){
      paño(m,s*d*.761,1.425,.18,d*.449,.063,oro)
      secciones(m,x,2.053,s<0?['PANADERÍA','FRUTA','CARNICERÍA']:['CONGELADOS','CHARCUTERÍA','DROGUERÍA'])
    }
  }
  m.box(0,dintel-.135,.145,2*d,.227,.157,plata,M.metal)
  m.box(0,dintel-.216,.227,d*1.93,.038,.058,blanco,M.lamp)
  if(detalle){
    carrito(m,-d*.573)
    // Cajas apiladas en el lateral exterior de la puerta.
    for(let i=0;i<3;i++){
      const x=d+.599,y=.225+i*.254
      m.box(x,y,.297,.773,.232,.329,verde,M.plaster)
      for(let j=-2;j<=2;j++)paño(m,x+.133*j,y,.468,.096,.073,carbon)
    }
  }
  return true
}
