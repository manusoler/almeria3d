import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { balcones, muro, numero, porton, vitrina } from './huecos-tiendas.js'
import { maceta, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { farolDePub, letrero, luzDePub } from './pubs-eduardo.js'

const cal=0xffefd2,menta=0xaac18c,azul=0x5c8793,negro=0x1d2125,roble=0x663425
const vainilla=0xf5dfaa,piedra=0xe0ca9e,oro=0xe8a839,verde=0x356754

function joseba(m,t,w,h,detalle){
  farolDePub(m,t,detalle)
  const d=h-.298
  for(const s of [-1,1]){
    const x=1.285*s
    vitrina(m,x,.052,1.617,d-.336,detalle,negro,M.grocers,1,s<0?.207:.621,s<0)
    m.box(x,d-.233,.133,1.656,.419,.066,negro,M.iroko)
    letrero(m,s<0?'TABERNA':'AÑORGA',x,d-.229,.178,1.396,.259,cal)
    for(const lado of [-1,1])m.box(x+lado*.895,d*.5,.073,.127,d,.123,cal,M.marble)
    if(detalle){
      const a=x+s*1.126
      m.post(a,-.135,.24,.294,.237,negro,M.iroko,9)
      maceta(m,a,.156,.24,.286)
    }
  }
  m.box(0,d*.5,.099,1.179,d-.163,.179,negro,M.iroko)
  for(const [txt,y,w] of [['JOSEBA',2.032,1.031],['AÑORGA',1.781,.912]])
    letrero(m,txt,0,y,.196,w,.222,cal)
  paño(m,0,1.548,.196,.732,.019,oro,M.lamp)
  return true
}

function tardeo(m,t,w,h,detalle){
  farolDePub(m,t,detalle)
  const y=h-.577
  m.box(0,h/2-.121,-.037,w,h+.288,.127,0x354343,M.metal)
  vitrina(m,-.878,.053,2.573,y-.196,detalle,negro,M.grocers,0,.437)
  vitrina(m,1.336,.053,1.421,y-.196,detalle,negro,M.grocers,0,.632,true)
  m.box(0,y+.142,.152,w-.075,.662,.097,0x183932,M.metal)
  letrero(m,'LATE',-.946,y+.148,.212,1.685,.493,cal)
  letrero(m,'COFFEE & DRINKS',.926,y+.16,.212,1.911,.202,cal)
  for(const s of [-1,1])m.box(0,y+.141+s*.279,.211,w-.268,.023,.019,oro,M.metal)
  if(detalle){
    m.box(-2.191,y-.208,.394,.033,.039,.713,negro,M.metal)
    const c=y-.618
    m.post(-2.191,c+.209,.562,.193,.018,negro,M.metal,6)
    for(const s of [-1,1]){
      const x=-2.191
      m.tube([x,c,.562],[x+s*.047,c,.562],.291,.291,verde,M.metal,16)
      m.tube([x+s*.047,c,.562],[x+s*.053,c,.562],.249,.249,oro,M.metal,16)
      m.tube([x+s*.053,c,.562],[x+s*.061,c,.562],.231,.231,verde,M.metal,16)
    }
  }
  return true
}

function bajoNueve(o){
  const {m,w,cota,nivel,detalle}=o
  muro(o,azul,cal)
  const x=w*.357,y=cota(x)
  porton(m,x,y,1.332,nivel-y-.417,detalle,negro)
  numero(m,x+.934,y+2.113,'9')
}

function altoNueve(o){
  const {m,w,base,top,detalle}=o
  if(!o.b.minHeight)return
  muro(o,azul,cal)
  for(const x of [-w*.357,0,w*.357]){
    balconera(m,x,base+.126,1.478,Math.min(top-base-.655,2.476),cal,detalle,false)
    vuelo(m,x,base+.093,2.221,.462,cal,detalle)
  }
}

function siete(o){
  const {m,cota,w,nivel,detalle}=o
  muro(o,menta,cal)
  balcones(o,3,1,{ancho:1.482,marco:cal,salida:.421,persiana:roble,bronce:true})
  const x=-w*.33,y=cota(x)
  porton(m,x,y,1.715,nivel-y-.428,detalle,roble)
  numero(m,x+1.178,y+2.124,'7')
  m.box(-1.361,nivel-.396,.062,.157,nivel-y+.476,.138,cal,M.marble)
}

function bajosPlaza(o){
  const {m,w,nivel,cota,i,detalle,top}=o
  const n=i===9?5:3
  muro(o,vainilla,cal)
  if(top-nivel>2.65)balcones(o,n,Math.max(1,Math.round((top-nivel)/3.18)),{
    ancho:1.462,persiana:roble,marco:piedra,corrido:true})
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5),y=cota(x),h=nivel-y-.494
    if(!j)porton(m,x,y,1.676,h,detalle,roble)
    else{
      paño(m,x,y+h*.5,.048,2.074,h,negro,M.metal)
      paño(m,x,y+h*.5,.061,1.946,h-.142,0x6a6d68,M.shutter)
    }
  }
}

export function* bajosUrrutia(city,bares){
  const fachada=fachadasEduardo(city),calle='Calle la Unión'
  const b=fachada(-84.835,79.715,13,7.844,bajoNueve)
  const t=b?.facades?.get(13)?.[0]
  if(t?.title==='Taverna restaurante Joseba Anorga' && !t.modelo){
    fachada(-84.35,79.73,12,7.762,altoNueve)
    t.anterior={p:t.wall,nombre:facadeLabel(t)}
    bares.joseba=colocar(t,b,13,.124,5.336)
    Object.assign(t,{title:'Taberna Joseba Añorga',number:'9',modelo:joseba,
      nombres:['Joseba Añorga','Taverna restaurante Joseba Anorga','Joseba Añorga Taberna']})
    luzDePub(city,t,2.311,3.126,.362)
  }
  yield
  const verde=fachada(-70.62,75.625,10,8.336,siete)
  if(verde){
    bares.late=alta(city,verde,10,3.034,8.194,'cafe','Late Coffee & Drinks','7',tardeo,calle)
    if(bares.late){
      bares.late.nombres=['Late','Late Coffee and Drinks','El Candil']
      luzDePub(city,bares.late,2.246,3.169,.352)
    }
  }
  fachada(-61.335,57.19,9,13.86,bajosPlaza)
}
