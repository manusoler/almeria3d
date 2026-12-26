import { joyeria } from './casa-pedro-plaza.js'
import { replantear } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { along } from './math.js'
import { M } from './mesh.js'
import { navarroVeintiseis } from './navarro-veintiseis.js'
import { ventana } from './ventanas.js'

const metal=0x262727,arena=0xdaa47c,crema=0xe6dccc,blanco=0xfffaeb
const ladrillo=0xc4957a,marron=0x694e43,verde=0x133d30
const lados=[-1,1]

function esfera(m,t,w,h,detalle){
  joyeria(m,w,h,detalle,0,t.title)
  const x=w*.469,y=h-.391
  m.box(x,y,.887,.152,.817,1.365,crema,M.metal)
  for(const s of lados){
    m.box(x+s*.075,y,.887,.022,.773,1.318,0x462e51,M.metal)
    for(const [a,d,nombre] of [[.248,.129,'JOYERÍA'],[0,.217,'LA ESFERA'],[-.237,.132,'RELOJERÍA']])
      letters(m,nombre,[x+s*.093,y+a,.887],[0,-s],1.223,d,blanco,null,M.backlit)
  }
  return true
}

function chevalier(m,t,w,h,detalle){
  const y=h-.699
  paño(m,0,h/2-.224,.019,w,h+.458,arena,M.marble)
  m.box(0,h-.326,.136,w-.117,.667,.311,marron,M.iroko)
  letters(m,'BAR CHEVALIER',[0,h-.339,.303],[1,0],w-1.026,.336,0xf6d996)
  paño(m,0,y/2,.063,w-.571,y,0xe9ddd4,M.grocers,[.241,.006,.764,.238])
  for(const s of lados){
    m.box(s*(w/2-.319),y/2,.113,.156,y,.296,marron,M.iroko)
    m.box(-.497+s*.698,y/2,.148,.086,y,.206,crema,M.chrome)
  }
  const x=-w/2+.563,a=h-.246
  m.box(x,a,.841,.149,.551,1.269,verde,M.metal)
  for(const s of lados)letters(m,'CHEVALIER',[x+s*.079,a,.841],[0,-s],1.104,.198,0xffdb94)
  if(detalle){
    m.box(.129,1.111,.165,.035,.681,.138,crema,M.chrome)
    m.box(w/2-.874,.853,.128,.974,.118,.332,crema,M.marble)
    const u=-w/2+.673
    m.box(u,1.317,.217,.59,.848,.108,marron,M.iroko)
    paño(m,u,1.317,.272,.507,.785,verde)
    letters(m,'TAPAS',[u,1.569,.283],[1,0],.436,.136,blanco)
    for(let i=0;i<6;i++)paño(m,u,1.454-.084*i,.28,.364-.068*(i%3),.015,crema)
  }
  return true
}

function portal(m,t,w,h,detalle){
  paño(m,0,h/2-.225,.031,w,h+.451,metal,M.marble)
  const ancho=w-.982,y=h-.244
  paño(m,-.13,y/2,.064,ancho,y,0x4b4945,M.services,[.189,.755,.86,.992])
  const x=w/2-.354
  for(const s of lados)m.box(-.13+s*.943,y/2,.112,.053,y,.076,metal,M.metal)
  letters(m,'22',[x,h-.634,.063],[1,0],.383,.333,crema)
  for(const s of lados){
    m.box(-.13+s*ancho*.5,y/2,.139,.082,y,.128,metal,M.metal)
    if(detalle){
      m.box(-.13+s*.053,y/2,.124,.034,y,.069,crema,M.chrome)
      m.box(-.13+s*.134,1.201,.169,.035,.662,.094,crema,M.chrome)
    }
  }
  m.box(-.13,y-.405,.124,ancho,.058,.151,metal,M.metal)
  if(detalle){
    m.box(x,1.427,.126,.316,.506,.082,crema,M.metal)
    for(let i=0;i<6;i++)paño(m,x,1.583-.067*i,.176,.242,.036,metal)
  }
  return true
}

function agencia(m,t,w,h,detalle){
  const azul=0x143965,amarillo=0xd4e84d
  const y=h-.627,ancho=w-1.837,x=.723
  paño(m,0,h/2-.224,.019,w,h+.458,azul,M.metal)
  paño(m,0,y/2,.067,w-.312,y,0xb7bbb9,M.services,[.105,.759,.869,.991])
  m.box(0,h-.291,.139,w,.627,.316,azul,M.metal)
  letters(m,'LOOK & FIND',[0,h-.309,.305],[1,0],w-1.312,.391,amarillo,null,M.backlit)
  const l=w*.447
  m.box(l,h-.349,.812,.169,.669,1.173,azul,M.metal)
  for(const s of lados){
    m.box(l+s*.091,h-.349,.812,.026,.577,1.086,amarillo,M.metal)
    for(const [a,titulo] of [[-.22,'LOOK'],[-.453,'& FIND']])
      letters(m,titulo,[l+s*.107,h+a,.812],[0,-s],.947,.208,azul)
    m.box(x+s*ancho*.5,y/2,.126,.112,y,.186,azul,M.metal)
  }
  paño(m,-w/2+.871,y/2,.136,1.286,y,0x35464b,M.glass)
  if(!detalle)return true
  m.box(-w/2+1.353,1.141,.186,.048,.661,.086,crema,M.chrome)
  for(let j=0;j<4;j++){
    const u=x+(j-1.5)*ancho*.231
    for(const s of lados)m.box(u+s*ancho*.105,y/2,.144,.012,y,.015,crema,M.chrome)
    for(let k=0;k<3;k++){
      const v=.533+k*.667,d=ancho*.191
      paño(m,u,v,.164,d,.584,blanco)
      paño(m,u,v+.067,.167,d-.084,.338,0xf5ebda,M.workshops,[j/4,.01,j/4+.206,.149])
      paño(m,u,v-.161,.175,d-.087,.062,azul)
      paño(m,u-d*.202,v-.233,.179,d*.491,.028,metal)
    }
  }
  return true
}

function galeria(m,x,y,w,h,detalle,flores){
  const d=w-.559
  ventana(m,x,y+h*.456,.031,d,h-.637,marron,0x434844,detalle,4,true)
  for(const s of lados)m.box(x+s*(w/2-.157),y+h/2,.224,.316,h,.489,ladrillo,M.brick)
  m.box(x,y+.158,.209,w,.317,.518,ladrillo,M.brick)
  m.box(x,y+h-.183,.211,w,.387,.521,ladrillo,M.brick)
  paño(m,x,y+.764,.426,d-.106,.896,crema,M.rail,[0,0,d,.973])
  m.box(x,y+1.209,.421,d,.055,.076,crema,M.metal)
  if(!detalle)return
  for(const s of [-1,0,1])m.box(x+s*(d/2-.079),y+.722,.427,.054,.896,.051,crema,M.metal)
  if(flores){
    m.box(x,y+.633,.346,1.407,.308,.356,0x976048,M.plaster)
    for(let j=0;j<8;j++){
      const u=x+(j-3.5)*.167
      m.ellipsoid(u,y+.839,.388,.173,.162,.178,0x587040,M.grass,5,3)
      m.ellipsoid(u,y+.952,.503,.072,.054,.063,j%3?0xfa625b:0xf7cfbb,M.plaster,5,3)
    }
  }
}

// Desde el 22 se ven el ladrillo de los paños ciegos y el vuelo
// de las galerías, antes del bloque alto del 26.
function viviendas({m,w,y,nivel,top,plantas,detalle}){
  const h=(top-nivel)/(plantas-1),d=w-5.549
  paño(m,0,(y+top)/2,0,w,top-y,ladrillo,M.brick,[0,0,w/3,(top-y)/3])
  const x=(5.549-w)*.5
  paño(m,x,(top+nivel)/2,.022,5.549,top-nivel,crema,M.plaster)
  m.box(0,nivel+.151,.136,w,.311,.347,ladrillo,M.brick)
  for(let i=0;i<plantas-1;i++){
    const v=nivel+i*h
    ventana(m,x,v+h*.517,.061,4.872,h-.997,crema,0x434844,detalle,4)
    m.box(x,v+.145,.183,5.537,.309,.434,crema,M.marble)
    for(const t of [.34,.779]){
      const x=w/2-(1-t)*d
      galeria(m,x,v,d*.257,h,detalle,(i===0 && t===.779) || (i===2 && t===.34))
    }
    ventana(m,w/2-.441*d,v+h*.517,.036,2.117,h-.996,marron,0x485152,detalle)
    ventana(m,w/2-.079*d,v+h*.511,.036,2.036,h-1.079,marron,0x485152,detalle)
  }
  m.box(0,top-.074,.132,w,.154,.358,crema,M.marble)
}

export function navarroVeintidos(city,finca,casa){
  const b=finca(222.11,35.52),pisos=finca(220.17,37.02),torre=finca(233.62,34.77)
  const fila=b?.facades?.get(3)
  if(!casa || !pisos?.datum || !torre?.datum || fila?.length!==5)return
  const [joyas,moda,puerta,bar,ropa]=fila
  if(joyas.title!=='La esfera' || moda.title!=='Sophie' || puerta.number!=='22' ||
    bar.title!=='Chevalier' || ropa.title!=='Colour point')return
  const p=contorno(casa),q=contorno(b),r=contorno(pisos)
  if(p.length!==8 || q.length!==4 || r.length!==9)return
  // La medianera de poniente es común hasta el patio de la casa
  // de García Alix. La planta del ático se retira de la calle.
  const fondo=along(p[0],p[7],.605),medianera=navarroVeintiseis(city,finca,torre)
  if(!medianera)torre.frentesCentro=[,,,'bandas']
  replantear(city,b,[p[0],fondo,...(medianera||q.slice(2))])
  replantear(city,pisos,[...r.slice(0,4),along(p[0],p[7],.147),fondo,...r.slice(6)])
  b.frentesCentro=[,,,viviendas]
  pisos.frentesCentro=[,,,'ladrillo']
  const w=frente(contorno(b),3).w
  Object.assign(colocar(joyas,b,3,.064,4.627),{title:'Joyería La Esfera',number:'22',modelo:esfera,aliases:'Relojería'})
  Object.assign(colocar(moda,b,3,4.702,8.107),{number:'22',colorRotulo:metal})
  Object.assign(colocar(ropa,b,3,8.179,11.948),{number:'22',colorRotulo:0x492635})
  colocar(puerta,b,3,12.021,17.274).modelo=portal
  Object.assign(colocar(bar,b,3,17.353,21.586),{number:'22',modelo:chevalier})
  fila.sort((a,b)=>a.l-b.l)
  const oficina=alta(city,b,3,21.664,w-.086,'office','Look & Find','22',agencia,'Calle Navarro Rodrigo')
  oficina.aliases='Look and Find · Inmobiliaria'
  return b
}
