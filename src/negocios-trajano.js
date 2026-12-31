import { cartel, numero, porton, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const cal=0xfffaeb,arena=0xefe1c7,cobre=0xcc894e,lino=0xe6d7bf,mostaza=0xf9cb65
const negro=0x21232a,roble=0x713e2e,mar=0x255286,azul=0x4caace

function rotulo(m,nombre,x,y,z,w,h,color){
  letters(m,nombre,[x,y,z],[1,0],w,h,color)
}

function disco(m,x,y,z,r,c,n,material=M.metal){
  m.tube([x,y,z-.016],[x,y,z],r,r,c,material,n)
}

// La tienda de la esquina continúa por Trajano. Las diéresis de las
// dos aes y de la o se componen aquí sin cambiar el atlas del juego.
export function heladeria(m,t,w,h,detalle){
  const n=7,d=Math.min(.279,(w-.521)/n),al=h-.369
  paño(m,0,h/2,.016,w,h,negro,M.marble)
  vitrina(m,-w*.16,.051,w*.564,h-.991,detalle,negro,M.services,2,.268)
  vitrina(m,w*.302,.051,w*.268,h-.991,detalle,negro,M.services,2,.779,true)
  m.box(0,al,.151,w,.728,.302,negro,M.metal)
  rotulo(m,'JAATELO',0,al-.043,.312,d*n,d/.57,cal)
  for(const k of [-2,-1,3])for(const s of [-1,1])
    paño(m,d*(k+s*.173),al+.142,.316,d*.207,.063,cal,M.lamp)
  return true
}

function lavadora(m,x,y,detalle,c){
  m.box(x,y+.568,.095,1.039,1.136,.141,0xe2e4de,M.metal)
  paño(m,x,y+.961,.174,.992,.193,0x89a6b0,M.metal)
  const n=detalle?14:8
  disco(m,x,y+.495,.181,.388,negro,n)
  disco(m,x,y+.495,.198,.355,0xc0caca,n)
  disco(m,x,y+.495,.217,.289,0x375261,n,M.glass)
  if(!detalle)return
  disco(m,x-.358,y+.96,.195,.057,negro,8)
  m.box(x+.273,y+.963,.186,.29,.098,.017,mar)
  paño(m,x+.343,y+.963,.203,.072,.036,0xeaffcf,M.lamp)
  for(const s of [-1,1])m.ellipsoid(x+.094*s,y+.377,.217,.127,.091,.028,s>0?c:lino,M.cloth,6,3)
}

// En el pilar izquierdo, el vinilo del antiguo Jarapa y la fecha en
// que cerró aquí. Al otro lado de la calle le responde el de Dial 3.
function vinilo(m,x,y,nombre,fecha,c,detalle){
  m.box(x,y,.124,.74,1.133,.118,negro,M.metal)
  m.box(x,y,.19,.678,1.079,.023,c,M.metal)
  disco(m,x,y+.148,.231,.303,negro,detalle?24:12)
  disco(m,x,y+.148,.253,.107,mostaza,10)
  rotulo(m,nombre,x,y-.259,.221,.61,.189,cal)
  if(!detalle)return
  disco(m,x,y+.148,.266,.019,negro,6)
  rotulo(m,fecha,x,y-.414,.221,.564,.102,lino)
}

export function colada(m,t,w,h,detalle){
  const hueco=Math.min(2.459,h-.663)
  paño(m,0,h/2,.023,w,h,0xd3c5b7,M.marble)
  paño(m,-.503,hueco/2,.054,3.669,hueco,0x2f4554,M.window)
  for(const s of [-1,1]){
    m.box(-.503+s*1.829,hueco/2,.092,.088,hueco,.158,negro,M.metal)
    m.box(-.503+s*1.827,hueco-.122,.181,.117,.071,.241,cal,M.lamp)
  }
  for(const [i,c] of [azul,0xe38b5f,mar].entries()){
    const x=-.503+1.102*(i-1)
    lavadora(m,x,.131,detalle,c)
    if(detalle)rotulo(m,String(i+1),x,hueco*.68,.122,.22,.209,cal)
  }
  vitrina(m,w/2-.843,.039,1.31,hueco-.039,detalle,negro,M.services,0,.726,true)
  m.box(-.505,(h+hueco)/2,.124,3.78,h-hueco-.018,.238,cal,M.metal)
  rotulo(m,'LA',-1.339,(h+hueco)/2,.262,.527,.456,azul)
  rotulo(m,'COLADA',-.21,(h+hueco)/2,.262,1.547,.456,mar)
  vinilo(m,-w/2+.427,1.582,'JARAPA','1996 · 2016',0x973b48,detalle)
  numero(m,1.563,2.139,'4')
  return true
}

export function carmela(m,t,w,h,detalle){
  const vino=0x792e36
  paño(m,0,h/2,.016,w,h,vino,M.plaster)
  porton(m,-1.34,.056,1.597,h-.964,detalle,negro)
  vitrina(m,1.457,.373,2.104,h-1.383,detalle,negro,M.grocers,0,.731)
  vitrina(m,-3.464,.373,1.336,h-1.383,detalle,negro,M.grocers,0,.238)
  cartel(m,'CARMELA TRAJANO',-.892,h-.433,.226,6.884,.734,negro,arena)
  vinilo(m,3.546,1.602,'DIAL 3','1987',mar,detalle)
  numero(m,-.087,2.154,'5')
  if(detalle)for(const x of [-3.974,-2.496,.158,2.668]){
    m.box(x,h-.827,.189,.39,.066,.376,negro,M.metal)
    m.box(x,h-.882,.277,.311,.044,.095,mostaza,M.lamp)
  }
  return true
}

export function charka(m,t,w,h,detalle){
  const ocre=0xe6b448,x=w*.267
  paño(m,0,h*.5,.014,w,h,ocre,M.plaster)
  paño(m,0,.33,.023,w,.703,roble,M.marble)
  for(const u of [-.375,-.146,.053])porton(m,u*w,.358,1.113,h-1.146,detalle,negro,true)
  porton(m,x,.047,1.671,h-.769,detalle,roble)
  const alto=h-.561
  m.box(x,alto,.143,1.989,.572,.255,lino,M.marble)
  rotulo(m,'La Charka',x,alto,.287,1.472,.356,negro)
  for(const s of [-1,1])m.box(x+s*.936,(h-.197)/2,.087,.194,h-.197,.172,lino,M.marble)
  const cierre=Math.max(.107,h-2.691)
  paño(m,x,alto-.289-cierre/2,.211,1.662,cierre,arena,M.shutter)
  if(detalle){
    m.box(x,alto-.289-cierre,.215,1.679,.041,.046,negro,M.metal)
    m.box(x+1.414,1.782,.113,.586,.324,.126,cobre,M.metal)
    rotulo(m,'TRAJANO 7',x+1.414,1.782,.184,.539,.106,negro)
  }
  const b=-w*.267
  m.box(b,h-.137,.347,.052,.054,.761,negro,M.metal)
  m.box(b,h-.423,.453,.083,.423,.712,lino,M.metal)
  for(const s of [-1,1])letters(m,'LA CHARKA',[b+.049*s,h-.426,.453],[0,-s],.631,.181,negro)
  return true
}

const puertas={
  'Beethoven':[0x46362f,arena,0x765040],
  'La Bodeguilla':[0x7d352b,cal,0x814537],
  'Bella Ciao Pub':[0x832e27,arena,0x9d4734],
  'La Lupe':[0xdcb044,negro,0x663735],
  'Eva':[0x326c54,cal,0x254437]
}

export function bares(m,t,w,h,detalle){
  const colores=puertas[t.title]
  if(!colores)return
  const [letrero,tinta,marco]=colores
  paño(m,0,h/2,.018,w,h,marco,M.iroko)
  const ancho=Math.min(1.812,w-.522)
  const vidrios=w-ancho>1.631,x=vidrios?w/2-ancho*.5-.33:0
  porton(m,x,.028,ancho,h-.795,detalle,marco)
  if(vidrios)vitrina(m,-ancho/2-.138,.338,w-ancho-.988,h-1.175,detalle,marco,M.grocers,0,.352)
  cartel(m,t.title,0,h-.352,.241,w-.122,.609,letrero,tinta)
  if(detalle && t.title==='Beethoven'){
    const a=(w-.421)/14
    for(let i=0;i<14;i++){
      const u=a*(i-6.5)
      paño(m,u,h-.736,.182,a-.011,.147,cal,M.plaster)
      if(![2,6].includes(i%7))paño(m,u+a/2,h-.707,.188,a*.47,.083,negro,M.plaster)
    }
  }
  return true
}
