import { balconera } from './escaparates-centro.js'
import { fachadasEduardo } from './frentes-eduardo.js'
import { muro, porton, vitrina } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { facadeLabel } from './portales.js'
import { letrero } from './pubs-eduardo.js'

const cal=0xfff6df,piedra=0xeed7b4,arena=0xbaa485,topo=0x968679,bronce=0x896344
const humo=0x383532,negro=0x231e21,blanco=0xfffff7,azul=0x65b6ff,fresa=0xf06490
const par=[-1,1]

// Sobre la brasería hay una galería corrida de madera en los dos
// frentes. En la planta que da a la terraza los postigos llegan al suelo.
function galeria(o){
  const {m,i,w,nivel,top,plantas,detalle}=o
  muro(o,piedra,cal)
  const n=i===0?5:8,d=w/n,h=(top-nivel-.231)/plantas
  const persiana=0xcfb992
  for(let j=0;j<plantas;j++){
    const pie=nivel+j*h
    m.box(0,pie-.083,.118,w,.148,.279,cal,M.marble)
    const alto=h-.463
    for(let k=0;k<n;k++){
      const x=d*(k+.5-n/2)
      const centro=pie+.148+alto*.5
      paño(m,x,centro,.058,d-.128,alto+.182,arena,M.iroko)
      paño(m,x,centro,.079,d-.224,alto,0x596468,M.window)
      if(!detalle)continue
      const cierre=[.094,.268,.372][(k+j*2)%3]*d
      for(const s of par){
        const u=x+s*(d-.192-cierre)*.5
        paño(m,u,centro,.116,cierre,alto,persiana,M.shutter,[0,0,cierre,alto])
      }
      paño(m,x,centro,.092,.047,alto,persiana)
      for(const q of [-1,1])paño(m,x,centro+q*alto*.257,.097,d-.225,.048,persiana)
      m.box(x-d/2+.065,centro,.121,.133,h,.253,piedra,M.iroko)
      m.box(x,pie+h-.245,.159,d-.143,.103,.313,cal,M.marble)
    }
    if(!j){
      m.box(0,pie+.783,.235,w,.054,.072,humo,M.metal)
      paño(m,0,pie+.411,.231,w,.728,humo,M.rail,[0,0,w,.931])
    }
  }
}

function banda(o){
  const {m,w,i,nivel,cota}=o
  muro(o,arena)
  m.box(0,nivel-.143,.067,w,.282,.229,cal,M.marble)
  if(i===1)return
  const paso=w/5
  for(let j=-2;j<=2;j++){
    const x=j*paso,y=cota(x),h=nivel-y
    vitrina(m,x,y+.467,paso-.502,h-1.327,o.detalle,topo,M.grocers,0,.129+.181*(j+2))
    paño(m,x,y+.518,.143,paso-.417,.108,cal,M.marble)
  }
  paño(m,0,nivel-.576,.057,w,.499,blanco)
  letrero(m,'LA CONSENTIDA',-.916,nivel-.571,.08,4.78,.447,humo,M.decal)
  placaCalle(m,w/2-.843,nivel-.554,'A. GONZALEZ EGEA')
}

function firma(m,h,detalle){
  const x=-.107,z=.224
  m.box(x,h,.144,4.112,.787,.124,blanco,M.backlit)
  if(!detalle)return letrero(m,'LA CONSENTIDA',x,h,z,3.686,.506,humo,M.decal)
  const a=[[.523,.348],[.367,.474],[.175,.354],[.114,.119],[.199,.035],[.364,.135],[.56,.455],[.492,.133],[.515,.059],[.693,.26]]
  const n=[[0,.414],[-.046,.044],[.247,.403],[.353,.428],[.306,.107],[.344,.079],[.583,.273]]
  const trazos=[
    [0,[[.436,.768],[.342,.359],[.129,.052],[0,.077],[.136,.16],[.502,.056],[.719,.291]]],
    [.632,a],
    [1.459,[[.648,.383],[.797,.627],[.698,.773],[.419,.752],[.143,.535],[.038,.243],[.106,-.066],[.26,-.202],[.525,-.257],[.971,-.173],[2.116,-.081],[3.385,-.17],[4.963,-.116]]],
    [2.192,[[.354,.444],[.176,.427],[.051,.255],[.056,.087],[.214,.057],[.377,.234],[.354,.444],[.3,.311],[.463,.266],[.632,.326]]],
    [2.824,n],
    [3.322,[[0,.203],[.29,.517],[.328,.443],[.261,.318],[.348,.09],[.217,.035],[.069,.132],[.513,.248]]],
    [3.803,[[0,.172],[.301,.292],[.334,.421],[.188,.407],[.041,.232],[.083,.059],[.27,.064],[.546,.304]]],
    [4.328,n],
    [4.937,[[.246,.729],[.051,.131],[.112,.043],[.405,.291],[.516,.414],[.427,.161],[.472,.076],[.705,.315]]],
    [4.937,[[-.067,.501],[.443,.557]]],[4.937,[[.519,.568],[.554,.627]]],
    [5.554,a],[5.554,[[.56,.444],[.716,.84]]],[6.167,a]
  ]
  for(const [u,camino] of trazos){
    const p=([a,b])=>[x+(u+a-3.428)*.557,h+(b-.26)*.607,z]
    for(let j=1;j<camino.length;j++)m.tube(p(camino[j-1]),p(camino[j]),.019,.019,humo,M.metal,5)
  }
}

function braseria(m,t,w,h,detalle){
  paño(m,0,h*.5-.143,.037,w,h+.311,0xe5d1b3,M.marble,[0,0,4.412,2.067])
  m.box(0,h-.852,.096,w,.089,.171,bronce,M.metal)
  const techo=h-1.046
  vitrina(m,-.176,.012,1.799,techo,detalle,humo,M.grocers,0,.371,true)
  for(const s of par){
    const x=s*3.481
    vitrina(m,x,.985,2.681,techo-1.005,detalle,bronce,M.grocers,0,s>0?.775:.151)
    m.box(x,.95,.164,2.823,.097,.319,bronce,M.iroko)
    m.box(x,techo+.136,.132,2.973,.145,.264,cal,M.lamp)
  }
  firma(m,h-.501,detalle)
  paño(m,1.364,2.186,.127,1.023,.641,humo)
  letrero(m,'BRASAS',1.364,2.198,.147,.912,.189,cal)
  for(const x of [-1.359,1.325]){
    m.post(x,.014,.286,.406,.108,bronce,M.metal,6)
    m.post(x,.424,.286,.33,.11,cal,M.lamp,6,.086)
    m.post(x,.752,.286,.112,.128,humo,M.metal,6,.027)
  }
  return true
}

function ocres(o){
  const {m,i,w,nivel,top,cota,detalle}=o
  muro(o,0xf2ce86,piedra)
  const n=i===1?3:1,d=w/n,h=(top-nivel-.271)*.5
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*d,y=cota(x)
    porton(m,x,y+.136,1.763,nivel-y-.726,detalle,topo,i===1)
    for(let k=0;k<2;k++)balconera(m,x,nivel+h*k+.645,1.224,h-.99,piedra,detalle,false)
  }
}

function torre(o){
  const {m,w,nivel,top,plantas,detalle}=o
  muro(o,arena,cal)
  const h=(top-nivel-.147)/plantas
  paño(m,0,(top+nivel)*.5,.034,w,top-nivel,0xe5bd88,M.brick,[0,0,w/3,(top-nivel)/3])
  for(let j=0;j<plantas;j++){
    const pie=nivel+j*h
    const cerrado=j===1 || j===4 || j===7
    m.box(0,pie+.389,.393,4.173,.842,.899,0x964f42,M.brick)
    m.box(0,pie+.814,.831,4.237,.073,.131,cal,M.marble)
    const z=cerrado?.801:.067
    paño(m,0,pie+(h+.855)*.5,z,4.146,h-.856,0x525253,M.window)
    for(const s of par){
      const x=w*.409*s
      paño(m,x,pie+1.609,.067,.944,1.342,0xd7cec2,M.shutter)
      paño(m,x,pie+.409,.079,.971,.872,0x9a5747,M.brick)
      if(detalle)m.box(s*.698,pie+(h+.836)*.5,z+.022,.057,h-.848,.074,arena,M.metal)
    }
    if(!cerrado)paño(m,0,pie+.986,.817,4.137,.287,humo,M.rail,[0,0,4,.36])
  }
}

function guarapo(m,t,w,h,detalle){
  const b=h-1.026
  paño(m,0,h*.5-.211,.037,w,h+.439,0x513832,M.marble)
  m.box(0,h-.579,.132,w-.108,.987,.221,negro,M.metal)
  letrero(m,'GUARAPO',0,h-.481,.249,w-.814,.747,blanco)
  letrero(m,'PUB',1.939,h-.889,.255,1.814,.219,azul)
  m.box(0,h-1.105,.171,w,.089,.37,bronce,M.metal)
  for(const s of par){
    const x=s*2.444
    paño(m,x,b*.5,.087,2.117,b-.259,negro,M.metal)
    paño(m,x,b*.5,.096,1.971,b-.422,0x303645,M.window)
    for(let k=0;k<5;k++)paño(m,x,.435+k*.176*b,.117,1.876,.037,k===3?fresa:azul,M.backlit)
    if(detalle){
      for(const q of [-1,0,1]){
        const i=x+q*.559
        m.tube([i,1.159,.134],[i,1.159,.153],.188,.188,bronce,M.metal,10)
        letrero(m,'G',i,1.159,.173,.329,.261,cal)
      }
    }
  }
  paño(m,0,b*.49,.067,2.431,b-.102,negro)
  for(const s of par){
    const x=s*.581
    paño(m,x,b*.482,.098,1.096,b-.256,0x3c4042,M.window)
    paño(m,x,b*.582,.11,1.097,.211,cal)
    letrero(m,'GUARAPO',x,b*.582,.123,.971,.186,humo,M.decal)
    m.box(s*.116,1.029,.184,.073,.511,.163,bronce,M.chrome)
  }
  return true
}

export function* frentesEgea(city){
  const fachada=fachadasEduardo(city)
  const cantina=fachada(-109.74,141.06,1,11.055,banda)
  const fondo=fachada(-85.87,117.595,8,7.608,o=>muro(o,arena))
  const bar=cantina?.facades?.get(1),disco=fondo?.facades?.get(8)
  const c=bar?.[0],g=disco?.[0]
  if(bar?.length!==1 || c.title!=='La Consentida' || c.modelo ||
     disco?.length!==1 || g.title!=='Guarapo' || g.modelo)return
  fachada(-109.74,141.06,0,17.39,banda)
  fachada(-109.75,141.68,0,10.891,galeria)
  fachada(-109.75,141.68,11,17.241,galeria)
  c.anterior={p:c.wall,nombre:facadeLabel(c)}
  colocar(c,cantina,1,.161,10.893)
  const plaza='Plaza Antonio González Egea'
  Object.assign(c,{modelo:braseria,kind:'food',street:plaza,number:'',
    nombres:['La Consentida Brasería','Brasería La Consentida','La Consentida Martínez Almagro']})
  city.fixture(c.face,city.land.base(...c.wall)+2.326,.483)
  yield
  fachada(-101.95,128.465,1,8.705,ocres)
  fachada(-101.95,128.465,2,3.219,ocres)
  fachada(-85.46,117.61,11,7.446,torre)
  g.anterior={p:g.wall,nombre:facadeLabel(g)}
  colocar(g,fondo,8,.068,7.532)
  Object.assign(g,{modelo:guarapo,kind:'pub',street:plaza,number:'3',nombres:['Pub Guarapo','Guarapo Almería']})
  city.fixture(g.face,city.land.base(...g.wall)+2.972,.498)
  return {c,g}
}
