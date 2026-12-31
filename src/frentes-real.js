import { balconera, vuelo } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { muro, numero, porton } from './huecos-tiendas.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { farolDePub, luzDePub } from './pubs-eduardo.js'
import { porron } from './pubs-real.js'
import { porticoReal } from './soportal-real.js'

const albero=0xf5c387,cal=0xffedd5,roble=0x5d3630,hierro=0x393136

function bajos(o){
  const {m,w,cota,nivel,detalle}=o
  muro(o,0xd7b89a,cal)
  const x=-2.327,y=cota(x)
  porton(m,x,y,1.756,nivel-y-.534,detalle,roble)
  m.box(x,nivel-.364,.153,2.994,.237,.35,0xb89c82,M.ashlar)
  for(const s of [-1,1])m.box(x+s*1.173,(nivel+y)*.5-.287,.158,.39,nivel-y,.32,0xb89c82,M.ashlar)
  numero(m,x-1.727,y+2.106,'65')
  const z=cota(2.547)
  paño(m,w*.26,(nivel+z)/2-.18,.032,w*.474,nivel-z+.36,0xb5555c,M.plaster)
  paño(m,2.413,(nivel+z)/2-.279,.081,2.592,nivel-z-.213,0x64565b,M.shutter)
}

function altos(o){
  const {m,y,top,detalle}=o
  muro(o,0xdac6a8,cal)
  farolDePub(m,{farol:[-.341,y+.653]},detalle)
  for(const x of [-2.338,2.456]){
    const h=Math.min(top-y-.525,2.219)
    balconera(m,x,y+.134,1.357,h,cal,detalle,false)
    vuelo(m,x,y+.153,x<0?3.438:1.946,.664,0xb49b82,detalle)
  }
}

function porronYEsquina(o){
  const {m,w,i,nivel,top,detalle,cota}=o
  const lado=i===7
  muro(o,albero,cal,0xc8a380)
  const huecos=lado?[-8.23,-4.973,-1.839,1.293,4.412,7.925]:[-3.941,-.463,3.319]
  const piso=(top-nivel-.26)/2
  for(const x of huecos){
    const y=nivel+.186
    balconera(m,x,y,1.226,Math.min(piso-.344,2.223),cal,detalle,true)
    vuelo(m,x,y,lado?2.686:2.887,.593,cal,detalle)
    const alto=Math.min(1.465,piso-.782)
    balconera(m,x,top-alto-.593,1.067,alto,cal,detalle,false)
    if(!lado && x<2)continue
    const puerta=lado && Math.abs(x+1.839)<.01
    const origen=cota(x)+(puerta?.068:.647)
    porton(m,x,origen,puerta?1.792:1.107,nivel-origen-.562,detalle,puerta?roble:hierro,!puerta)
  }
  m.box(0,nivel+.013,.079,w,.132,.191,0xb48659,M.marble)
}

export function* frentesReal(city,bares){
  bares.vhada=porticoReal(city)
  yield
  const fachada=fachadasEduardo(city)
  const viejo=fachada(-125.255,228.665,0,9.87,bajos)
  const actual=fachada(-135.65,239.325,6,11.16,porronYEsquina)
  const fila=viejo?.facades?.get(0),bar=fila?.[0]
  if(!actual || actual.facades?.has(6) || fila?.length!==1 || bar.title!=='Porrón' || bar.modelo)return
  const balcon=fachada(-127.2,227.23,0,9.75,altos)
  if(balcon){
    const {x,z,yaw}=frente(contorno(balcon),0)
    city.fixture(offset([x,z],-.341,.987,yaw),city.land.base(balcon.cx,balcon.cz)+balcon.minHeight+.653,.372)
  }
  fachada(-135.65,239.325,7,20.21,porronYEsquina)
  bar.anterior={p:bar.wall,nombre:facadeLabel(bar)}
  viejo.facades.delete(0)
  ;(actual.facades??=new Map()).set(6,[bar])
  bares.porron=colocar(bar,actual,6,.047,7.127)
  Object.assign(bar,{modelo:porron,number:'67',nombres:['El Porrón','Pub Porrón']})
  luzDePub(city,bar,3.247,3.755,.41)
}
