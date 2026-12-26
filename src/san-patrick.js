import { exposicion } from './escaparate-moda.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const cal=0xfff9f0,crema=0xe7d5b9,bronce=0x9f7a4d,vidrio=0x4c575c
const lados=[-1,1]

function acceso(m,x,w,h,cerco,detalle){
  paño(m,x,h/2,.055,w,h,cerco,M.metal)
  paño(m,x,h/2,.073,w-.098,h-.118,vidrio,M.glass)
  if(!detalle)return
  m.box(x,h*.5,.099,.037,h,.043,cerco,M.metal)
  m.box(x,h-.401,.1,w,.039,.043,cerco,M.metal)
  for(const s of lados)m.box(x+s*.128,1.176,.176,.042,.822,.067,cerco,M.chrome)
}

// Maniquíes de los dos escaparates de la tienda de novias. Las faldas
// se abren a distinta altura y el volumen queda detrás del perfil.
export function vestido(m,x,color,vuelo,cintura,tela=M.cloth){
  const z=.224,pie=.297
  m.loft([[pie,vuelo,.154,x,z],[.454,.879*vuelo,.151,x,z],[.962,.271,.128,x,z],
    [1.223,.188,.107,x,z],[1.317,.136,.092,x,z],[1.55,.186,.126,x,z],
    [1.632,.192,.089,x,z],[1.671,.106,.066,x,z]],color,tela,12)
  m.loft([[1.622,.171,.071,x,z],[1.723,.21,.076,x,z],[1.786,.067,.06,x,z],
    [1.902,.064,.057,x,z]],crema,M.plaster,9)
  m.ellipsoid(x,1.941,z,.112,.147,.097,crema,M.plaster,9,5)
  for(const s of lados){
    const hombro=[x+s*.186,1.694,z],mano=s>0 && cintura
    const codo=[x+s*(mano?.342:.237),1.455,z+.029]
    const fin=[x+s*(mano?.168:.21),mano?1.329:1.168,z+.085]
    m.tube(hombro,codo,.056,.043,crema,M.plaster,6)
    m.tube(codo,fin,.044,.026,crema,M.plaster,6)
    m.ellipsoid(...fin,.039,.052,.034,crema,M.plaster,6,3)
    m.tube([x+s*.122,1.764,z],[x+s*.147,1.598,z+.072],.028,.04,color,M.cloth,6)
  }
  m.box(x,1.315,z+.089,.287,.041,.045,0xe5c896,M.metal)
  if(vuelo<.442)return
  for(let i=-3;i<=3;i++){
    const u=i*.241
    m.tube([x+u*vuelo,pie,z+.151-.084*u*u],[x+u*.181,1.146,z+.092-.051*u*u],
      .021,.008,0xe9e1d3,M.cloth,5,false)
  }
}

export function sanPatrick(m,t,w,h,detalle){
  const d=(w-.338)/2,b=h-.804
  paño(m,0,h*.5-.246,.018,w,h+.507,cal,M.marble,[0,0,w/3,h/3])
  for(const s of lados){
    const x=s*(w-.089)*.25
    m.box(x,h-.389,.168,d,.748,.416,cal,M.marble)
    letters(m,'SAN PATRICK',[x,h-.384,.394],[1,0],d-.269,.422,bronce)
    paño(m,x,b/2,.042,d,b,0xd5a57a,M.plaster)
    m.box(x,.158,.178,d,.249,.448,crema,M.marble)
    if(detalle){
      paño(m,x,b/2,.047,d-.242,b-.306,s>0?0xcfad8d:0x493e34,M.iroko)
      m.box(x,b-.247,.128,d-.205,.041,.147,0xffdb9c,M.lamp)
      if(s>0)for(let k=-4;k<=4;k++){
        const u=x+k*.13-.289
        paño(m,u,1.536,.059,.022,2.351,crema,M.metal)
        for(let i=0;i<8;i++){
          const v=.525+i*.278+.072*(k%2)
          m.quad([u-.083,v,.061],[u,v-.127,.061],[u+.084,v,.061],[u,v+.116,.061],0xf1daba,M.plaster)
        }
      }
      for(let j=-1;j<2;j++){
        m.post(x+j*d*.295,b-.137,.246,.112,.073,0x645d51,M.metal,6)
        m.post(x+j*d*.295,b-.155,.246,.026,.067,0xffe6b5,M.lamp,6)
      }
      vestido(m,x-d*.249,s>0?0xbd2838:cal,s>0?.313:.404,s<0)
      if(s>0)vestido(m,x+d*.169,cal,.644,true)
    }
    if(s<0)acceso(m,x+d*.226,d*.548,b,bronce,detalle)
  }
  return true
}

export function tempo(m,t,w,h,detalle){
  const b=h-.808,x=.564
  paño(m,0,h/2-.189,.019,w,h+.379,cal,M.marble)
  m.box(0,h-.406,.191,w,.78,.453,cal,M.metal)
  letters(m,'TEMPO',[0,h-.402,.436],[1,0],2.451,.57,0x202129)
  acceso(m,-w/2+.726,1.244,b,cal,detalle)
  exposicion(m,x,w-1.621,b,1,detalle)
  m.box(x,.164,.186,w-1.608,.237,.381,cal,M.marble)
  if(detalle){
    m.box(-w/2+.071,h-.41,.746,.127,.484,.975,cal,M.metal)
    for(const s of lados)letters(m,'TEMPO',[-w/2+.071+s*.079,h-.409,.746],[0,-s],.884,.269,0x28272b)
  }
  return true
}

export function portalVeintiseis(m,t,w,h,detalle){
  paño(m,0,h/2-.24,.034,w,h+.487,0xab9c89,M.marble)
  acceso(m,-.104,w-.504,h-.546,0x605850,detalle)
  letters(m,'26',[0,h-.316,.091],[1,0],.462,.316,cal)
  if(detalle)m.box(w*.411,1.285,.138,.212,.499,.094,0x92918e,M.chrome)
  return true
}
