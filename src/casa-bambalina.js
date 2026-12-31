import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton, toldo, vitrina } from './huecos-tiendas.js'
import { arco, maceta, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { farolDePub, letrero, luzDePub } from './pubs-eduardo.js'

const granate=0x9e3b32,ocre=0xc39873,arena=0xecd0a5,hueso=0xffeed9
const roble=0x9d542c,negro=0x27262f,rojo=0xbe373a,morado=0x50253d
const lados=[-1,1]

function marcos(m,x,b,h,r,c){
  paño(m,x,b+h/2,.055,2*r,h,negro)
  for(const s of lados)paño(m,x+s*(r+.066),b+h/2,.078,.152,h,c,M.marble)
  for(let i=0;i<8;i++){
    const p=j=>[x+r*Math.cos(j*Math.PI/8),b+h+r*Math.sin(j*Math.PI/8),.053]
    m.tri(p(i),p(i+1),[x,b+h,.053],negro,M.window)
  }
  arco(m,x,b+h,.103,r,.151,c,10)
  m.box(x,b+h*.5,.087,.047,h,.048,c,M.metal)
  paño(m,x,b+h,.096,r*2,.049,c)
}

function rincon(m,x,y,h,detalle){
  const fondo=.727
  m.box(x,y+h/2,.271,2.822,h,.678,arena,M.marble)
  m.box(x,y+.448,.617,2.778,.774,.194,ocre,M.marble)
  m.box(x,y+h-.204,.371,3.019,.289,.811,arena,M.marble)
  for(const s of lados){
    const u=x+s*.633,z=y+h*.561
    paño(m,u,z,fondo-.08,1.211,h*.673,hueso)
    paño(m,u,z,fondo-.068,1.095,h*.634,0x596573,M.window)
    if(detalle){
      paño(m,u,z,fondo-.05,.054,h*.64,hueso)
      paño(m,u,z+h*.174,fondo-.05,1.121,.056,hueso)
      m.at(pose(x+s*1.418,y,.35,-s*Math.PI/2),()=>{
        paño(m,0,h*.561,0,.517,h*.604,0x596573,M.window)
        paño(m,0,h*.735,.018,.517,.059,hueso)
      })
    }
  }
  for(const b of [.011,.781])m.box(x,y+b,.421,2.944,.127,.724,arena,M.marble)
}

function alzado(o){
  const {m,w,nivel,y,top,cota,detalle,i}=o
  const torre=i===9,h=(top-nivel-.436)*.5
  muro(o,granate,arena)
  m.box(0,y+.667,.014,w,1.328,.032,ocre,M.marble)
  for(const s of lados){
    const x=(w/2-.224)*s
    m.box(x,(top+y)*.5,.099,.441,top-y,.197,arena,M.marble)
    if(detalle)for(const d of [-.111,.111])paño(m,x+d,(top+y)*.5,.206,.023,top-y,ocre)
  }
  for(const base of [nivel,nivel+h]){
    m.box(0,base-.148,.116,w+.085,.22,.306,arena,M.marble)
    const primero=base===nivel
    if(torre){
      if(primero)rincon(m,4.811,base,h,detalle)
      else{
        balconera(m,4.827,base+.029,1.753,h-.842,arena,detalle,false)
        vuelo(m,4.827,base,2.764,.595,ocre,detalle)
      }
      for(const x of [-5.214,-2.116,.948]){
        balconera(m,x,base+.147,1.42,h-.942,arena,detalle)
        vuelo(m,x,base+.081,1.906,.398,ocre,detalle)
      }
      continue
    }
    for(const s of lados){
      const centro=s*w*.293
      for(const d of lados){
        const x=centro+d*.983
        balconera(m,x,base+.147,1.334,h-.739,arena,detalle,false)
        paño(m,x,base+h*.464,.213,1.217,h-.841,primero?0x525659:hueso,primero?M.window:M.shutter)
        if(detalle){
          paño(m,x,base+h*.455,.22,.063,h-.799,hueso)
          m.box(centro+d*2.176,base-.327,.198,.237,.477,.441,ocre,M.marble)
        }
      }
      vuelo(m,centro,base+.092,4.312,.652,ocre,detalle)
      if(detalle && primero)maceta(m,centro-.736,base+.141,.413,.264,rojo)
      m.box(s*2.012,base+h/2,.041,.262,h,.108,arena,M.marble)
      marcos(m,s*.594,base+.226,h-1.339,.413,arena)
    }
    if(primero)vuelo(m,0,base+.169,2.369,.36,ocre,detalle)
  }
  if(torre){
    placaCalle(m,w/2-1.137,nivel-.698,'PADRE LUQUE')
    for(const x of [-5.241,-2.151,1.003,4.189]){
      const b=cota(x)
      porton(m,x,b,x<0?1.587:1.757,nivel-b-.895,detalle,x<0?negro:roble,x<0)
    }
    return
  }
  const b=cota(0)
  marcos(m,0,b,nivel-b-1.571,.856,arena)
  paño(m,0,(b+nivel)*.5-.808,.096,1.682,nivel-b-1.668,0x224438,M.iroko)
  numero(m,1.344,b+2.251,'14')
  const placa=pose(-w/2+.913,cota(.913-w/2)+2.419,.013)
  placa[0]=.729
  placa[5]=.889
  m.at(placa,()=>placaCalle(m,0,0,'P. ALFONSO TORRES'))
  for(const x of [3.827,5.864]){
    const b=cota(x)
    vitrina(m,x,b+.022,1.472,nivel-b-.744,detalle,roble,M.grocers,1,.436)
    if(detalle)paño(m,x,b+.799,.123,1.453,.332,0x93aaad,M.window)
  }
}

function bambalina(m,t,w,h,detalle){
  const d=h-.769
  farolDePub(m,t,detalle)
  vitrina(m,-1.088,.096,1.728,d-.144,detalle,roble,M.grocers,1,.589)
  vitrina(m,1.096,.013,1.571,d-.04,detalle,roble,M.grocers,1,.937,true)
  m.box(0,h-.493,.136,w-.583,.546,.194,morado,M.iroko)
  letrero(m,'LA BAMBALINA',.082,h-.487,.241,3.516,.269,hueso)
  if(detalle){
    paño(m,0,1.016,.134,.556,.321,morado)
    letrero(m,'TAPAS',0,1.012,.157,.451,.122,hueso,M.decal)
    for(const s of lados){
      const x=s*2.122
      m.box(x,1.832,.084,.368,.694,.161,roble,M.iroko)
      paño(m,x,1.829,.187,.307,.602,negro)
      for(let j=0;j<5;j++)paño(m,x,2.043-j*.103,.198,.217-.016*j,.014,hueso)
    }
  }
  return true
}

function vecinos(o){
  const {m,w,nivel,top,i,detalle,cota}=o
  const rosa=i===6
  muro(o,rosa?0xeeb6af:0xe9bc85,hueso)
  balcones(o,rosa?3:2,1,{ancho:1.231,corrido:true,marco:hueso,salida:.371,persiana:0xb8a999})
  const n=rosa?3:2
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*w/n,y=cota(x)
    porton(m,x,y,1.234,nivel-y-.616,detalle,roble,!rosa || j!==1)
    if(!rosa)paño(m,x,(top+nivel)/2,.239,1.157,top-nivel-1.064,0xdedbc8,M.shutter)
  }
  if(rosa)numero(m,.822,cota(.822)+2.036,'12')
}

function barandilla(o){
  const {m,w,nivel,top,detalle}=o
  muro(o,0xf1c5aa,hueso,0xb1866f)
  const h=(top-nivel-.511)*.5
  for(const s of lados)for(const piso of [0,1]){
    const x=s*w*.212
    balconera(m,x,nivel+h*piso+.231,1.343,h-1.018,hueso,detalle,false)
    if(!piso)paño(m,x,nivel+h*.455,.217,1.333,h-.89,0xe3c6a9,M.shutter)
  }
  m.box(0,nivel+.031,.291,w-.465,.167,.677,hueso,M.marble)
  const d=(w-.672)/7
  for(let i=0;i<7;i++){
    const x=(i-3)*d
    m.post(x-d/2,nivel+.104,.627,.876,.031,hueso,M.metal,5)
    if(detalle)for(const s of lados)m.tube([x-s*d/2,nivel+.104,.63],[x+s*d/2,nivel+.918,.63],.022,.022,hueso,M.metal,4)
  }
  m.post(3.5*d,nivel+.104,.627,.876,.031,hueso,M.metal,5)
  m.box(0,nivel+.958,.627,w-.651,.067,.067,hueso,M.metal)
}

function elSolar(m,t,w,h,detalle){
  vitrina(m,-.843,.013,1.829,h-.842,detalle,negro,M.grocers,0,.49,true)
  vitrina(m,1.294,.158,1.833,h-1.005,detalle,negro,M.grocers,0,.719)
  numero(m,2.567,2.033,'9')
  toldo(m,0,h-.139,w,.71,negro,'BODEGA EL SOLAR')
  if(detalle)for(const s of lados)m.post(s*2.546,h-.681,.252,.124,.092,hueso,M.lamp,7,.14)
  return true
}

export function* casaBambalina(city){
  const fachada=fachadasEduardo(city)
  const b=fachada(-47.84,107.26,0,16.472,alzado)
  const fila=b?.facades?.get(0),t=fila?.[0]
  if(fila?.length!==1 || t.title!=='La Bambalina' || t.modelo)return
  fachada(-47.84,107.26,9,14.369,alzado)
  b.levels=3
  const calle='Calle Padre Alfonso Torres'
  t.anterior={p:t.wall,nombre:facadeLabel(t)}
  colocar(t,b,0,.952,5.866)
  Object.assign(t,{modelo:bambalina,number:'14',street:calle,nombres:['La Bambalina','Bar La Bambalina']})
  luzDePub(city,t,2.357,2.638,.386)
  yield
  const c=fachada(-42.23,97.165,6,5.889,vecinos)
  if(c){c.height=7.398;c.levels=2}
  fachada(-44.105,89.855,3,6.044,vecinos)
  const solar=fachada(-25.25,96.58,8,7.255,barandilla)
  if(!solar || solar.facades?.has(8))return
  const bar=alta(city,solar,8,.587,6.728,'food','Bodega El Solar','9',elSolar,calle)
  bar.nombres=['El Solar Resto Bar','El Ancla','Cervecería El Ancla']
  city.fixture(bar.face,city.land.base(...bar.wall)+2.531,.321)
  return {t,bar}
}
