import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { maceta, paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { farolDePub, letrero, luzDePub } from './pubs-eduardo.js'

const cal=0xffeed9,piedra=0xc2aa89,arena=0xceb894,madera=0x784c35,negro=0x202126
const coral=0xea4d3e,rojo=0x862623,verde=0x225342,limon=0xf5c556

function molino(m,t,w,h,detalle){
  const y=h-.717
  farolDePub(m,t,detalle)
  paño(m,0,h*.5-.093,.025,w,h+.201,0xb98566,M.brick)
  vitrina(m,-1.408,.51,2.597,y-.638,detalle,verde,M.grocers,1,.374)
  vitrina(m,1.091,.028,1.863,y-.141,detalle,verde,M.grocers,1,.638,true)
  m.box(0,y+.329,.126,w-.148,.734,.233,verde,M.iroko)
  letrero(m,'EL MOLINO',-.168,y+.331,.26,3.271,.577,cal)
  // Cuatro aspas a ambos lados del nombre.
  for(const s of [-1,1]){
    const x=2.466*s
    for(const a of [-1,1])for(const b of [-1,1]){
      const p=(u,v)=>[x+a*u,y+.332+b*v,.269]
      m.tri(p(0,0),p(.216,.206),a===b?p(.077,.238):p(.231,.057),limon,M.paint)
    }
    m.box(x,y+.331,.266,.092,.093,.028,cal,M.lamp)
  }
  if(detalle){
    m.box(-1.408,.499,.127,2.849,.106,.284,madera,M.iroko)
    for(const x of [-2.336,-1.927])maceta(m,x,.546,.171,.143,limon)
  }
  return true
}

function croqueteria(m,t,w,h,detalle){
  const y=h-.672
  farolDePub(m,t,detalle)
  paño(m,0,h*.5-.078,.024,w,h+.221,0x776762,M.brick)
  vitrina(m,-1.839,.029,1.58,y-.138,detalle,negro,M.grocers,0,.341,true)
  vitrina(m,1.492,.454,2.262,y-.531,detalle,negro,M.grocers,0,.577)
  m.box(0,y+.296,.131,w-.109,.684,.269,0xb99781,M.iroko)
  letrero(m,'CROQUETERÍA',-1.397,y+.309,.279,2.876,.339,negro,M.decal)
  letrero(m,'LA MALA',1.481,y+.323,.281,2.351,.524,rojo,M.decal)
  m.box(1.411,y-.054,.222,2.815,.053,.382,coral,M.lamp)
  numero(m,.078,2.102,'10')
  if(!detalle)return true
  const x=-.397
  m.box(x,1.326,.115,.718,1.178,.162,negro,M.iroko)
  letrero(m,'HOY',x,1.75,.208,.535,.142,cal,M.decal)
  for(const [i,c] of [0xe8a04a,0xd3984b,0xa36338].entries()){
    const u=1.542-i*.308
    m.ellipsoid(x,u,.218,.193,.094,.038,c,M.plaster,8,4)
    paño(m,x,u-.111,.211,.473,.022,cal)
  }
  return true
}

function piedraDiez(o){
  const {m,nivel,w,top,cota,detalle}=o
  muro(o,arena,cal)
  const h=(top-nivel-.21)/2
  for(let k=0;k<2;k++){
    const y=nivel+k*h+.184
    if(o.i===9){
      for(const s of [-1,1]){
        const x=s*1.453
        balconera(m,x,y,1.376,h-.634,cal,detalle,true)
        vuelo(m,x,y,2.072,.434,piedra,detalle)
      }
    }else{
      for(const j of [-3,-1,1,3]){
        const x=w*j/8
        balconera(m,x,y+.382,1.929,h-.973,cal,detalle,true)
        if(detalle)m.box(x,y+.331,.161,2.273,.138,.361,cal,M.marble)
      }
    }
  }
  if(o.i===9){
    for(const j of [-1,0,1]){
      const x=j*2.091,y=cota(x)
      porton(m,x,y,1.63,nivel-y-.424,detalle,madera,!!j)
    }
    numero(m,-1.05,cota(0)+2.236,'4')
  }
}

export function* bajosGabriel(city,antiguo){
  const fachada=fachadasEduardo(city)
  const b=fachada(-66.2,87.28,8,12.902,piedraDiez)
  const fila=b?.facades?.get(8)
  const [mala,bar]=fila||[]
  if(fila?.length!==2 || mala.title!=='La Mala Original' || bar.title!=='Restaurante bar 180°')return
  fachada(-66.2,87.28,9,6.822,piedraDiez)
  const calle='Calle Gabriel Callejón'
  Object.assign(mala,{modelo:croqueteria,street:calle,nombres:['La Mala','Croquetería La Mala','La Mala Original']})
  luzDePub(city,mala,2.813,3.187,.334)
  // Las dos referencias anteriores ahora desembocan en el mismo
  // escaparate. La placa de Padilla tiene su propia llegada.
  bar.anterior=[antiguo,{p:bar.wall,nombre:facadeLabel(bar)}]
  Object.assign(bar,{modelo:molino,title:'El Molino',number:'10',street:calle,
    nombres:['El Molino','Molino','Restaurante bar 180°','La Maltería']})
  luzDePub(city,bar,-2.851,3.197,.358)
  yield
  return {mala,bar}
}
