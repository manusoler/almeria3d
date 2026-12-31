import { toldo, vitrina } from './huecos-tiendas.js'
import { paño } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'

const cal=0xfff4da,laton=0xe6b85f,hierro=0x343338,tabaco=0x78483b
const rojo=0xb32c48,oscuro=0x402c30,papel=0xded1b7,verde=0x335757

function fondo(m,w,h,c){
  paño(m,0,h*.5-.203,.024,w,h+.439,c,M.plaster)
}

export function diligencia(m,t,w,h,detalle){
  fondo(m,w,h,cal)
  const alto=h-.918
  vitrina(m,0,.097,w-.434,alto-.109,detalle,tabaco,M.shops,1,.48,true)
  m.box(0,h-.388,.119,w-.191,.702,.241,oscuro,M.iroko)
  letters(m,'LA DILIGENCIA',[0,h-.374,.255],[1,0],w-.427,.417,cal,null,M.backlit)
  if(detalle){
    toldo(m,0,alto+.203,w-.034,.624,cal)
    for(let i=0;i<13;i++)m.ellipsoid((i-6)*(w-.044)/13,alto-.206,.629,w/26,.095,.025,cal,M.cloth,6,3)
    const x=-w*.471,y=h-.463
    m.box(x,y+.338,.346,.042,.062,.676,hierro,M.metal)
    for(const s of [-1,1])m.tube([x,y,.562],[x+s*.073,y,.562],.269,.269,0x972d32,M.metal,14)
  }
  return true
}

export function bazar(m,t,w,h,detalle){
  fondo(m,w,h,0x625951)
  const alto=h-.871
  for(const s of [-1,1])vitrina(m,w*s*.253,.118,w*.466,alto-.124,detalle,0xdec89e,M.showcase,3,s>0?.692:.282,s>0)
  m.box(0,h-.382,.116,w-.088,.734,.246,0x263552,M.metal)
  paño(m,0,h-.375,.251,w*.367,.612,0x9c3836,M.metal)
  letters(m,'BAZAR CENTRO',[0,h-.372,.266],[1,0],w*.356,.532,cal,null,M.backlit)
  if(detalle){
    for(const s of [-1,1]){
      const x=w*s*.317
      letters(m,s>0?'JUGUETES':'REGALOS',[x,h-.265,.253],[1,0],w*.224,.221,laton)
      letters(m,s>0?'PAPELERÍA':'FERRETERÍA',[x,h-.524,.253],[1,0],w*.224,.221,laton)
    }
  }
  return true
}

function gramola(m,x,y){
  m.box(x,y+.1,.179,.643,.172,.181,tabaco,M.iroko)
  m.box(x,y+.197,.194,.694,.054,.21,laton,M.metal)
  m.post(x,y+.225,.195,.037,.179,hierro,M.metal,12)
  m.post(x,y+.26,.195,.022,.053,rojo,M.paint)
  const a=[x+.21,y+.234,.151],b=[x+.213,y+.454,.151],c=[x+.119,y+.593,.152]
  m.tube(a,b,.034,.038,laton,M.metal)
  m.tube(b,c,.038,.071,laton,M.metal)
  m.tube(c,[x-.126,y+.873,.197],.071,.241,0xc3894b,M.metal,10,false)
  m.tube([x-.119,y+.865,.196],[x-.192,y+.952,.237],.231,.331,laton,M.metal,10,false)
  m.tube([x-.173,y+.927,.23],[x-.187,y+.946,.236],.194,.289,0x94613c,M.metal,10)
}

export function antique(m,t,w,h,detalle){
  fondo(m,w,h,rojo)
  const alto=h-1.024
  paño(m,0,alto*.5,.062,w-.255,alto,oscuro,M.iroko)
  m.box(0,h-.493,.115,w-.181,.747,.233,tabaco,M.iroko)
  letters(m,'ANTIQUE',[0,h-.487,.241],[1,0],w-.41,.495,laton,null,M.backlit)
  if(detalle){
    for(const s of [-1,1]){
      const x=w*s*.329
      m.box(x,h-.087,.217,.049,.054,.412,hierro,M.metal)
      m.box(x,h-.152,.378,.181,.113,.123,hierro,M.metal)
      m.box(x,h-.212,.378,.121,.026,.097,cal,M.lamp)
    }
    const a=alto*.307
    m.box(0,a-.05,.166,w-.257,.1,.314,papel,M.iroko)
    m.box(0,.071,.131,w-.252,.127,.247,cal,M.marble)
    gramola(m,-w*.196,a)
    for(let i=0;i<7;i++){
      const h=.271+(i*3%5)*.045,x=w*.268-i*.092
      m.box(x,a+h/2,.132,.089,h,.131,[0x61716d,tabaco,0xbf814a,0x9e4042][i%4],M.iroko)
      m.box(x,a+h*.742,.206,.091,.022,.017,laton,M.metal)
    }
    const x=w*.228,y=a+1.074
    m.tube([x,y,.101],[x,y,.186],.285,.285,laton,M.metal,16)
    m.tube([x,y,.187],[x,y,.205],.244,.244,cal,M.porcelain,16)
    for(const [u,v] of [[-.102,.095],[.119,.155]])
      m.tube([x,y,.212],[x+u,y+v,.212],.014,.012,hierro,M.metal,5)
    for(let j=0;j<3;j++){
      const x=(j-1)*w*.211
      m.box(x,a*.435,.169,.364,.266,.139,j===1?verde:tabaco,M.iroko)
      m.box(x,a*.435,.243,.223,.126,.024,laton,M.metal)
      m.box(x,a*.435,.261,.12,.087,.033,hierro,M.glass)
    }
  }else paño(m,0,alto*.5,.078,w-.347,alto-.16,0x5e4d44,M.window)
  return true
}

// La moto es un recuerdo en miniatura detrás del escaparate de la esquina.
// No se incluye entre las motos aparcadas ni ocupa espacio de circulación.
function moto(m,x,y){
  const azul=0x2d7792
  for(const s of [-1,1]){
    const u=x+s*.549,v=y+.244
    for(const [z,r,c,mat] of [[.147,.248,hierro,M.rubber],[.191,.191,cal,M.metal],[.202,.157,0x464344,M.metal],[.216,.066,cal,M.chrome]])
      m.tube([u,v,.097],[u,v,z],r,r,c,mat,14)
    m.tube([u,v,.222],[x+s*.323,y+.696,.181],.027,.023,cal,M.chrome)
  }
  m.box(x-.332,y+.524,.162,.597,.212,.176,azul,M.metal)
  m.box(x-.247,y+.687,.178,.539,.106,.236,oscuro,M.leather)
  m.ellipsoid(x+.164,y+.628,.154,.253,.173,.132,azul,M.metal,8,4)
  m.box(x,y+.364,.173,.306,.273,.185,0x999387,M.metal)
  m.tube([x-.614,y+.25,.273],[x+.132,y+.24,.274],.037,.033,cal,M.chrome)
  m.tube([x+.326,y+.637,.154],[x+.31,y+.995,.154],.034,.022,hierro,M.metal)
  m.box(x+.258,y+.997,.15,.247,.037,.242,hierro,M.rubber)
  m.ellipsoid(x+.46,y+.811,.162,.118,.112,.118,laton,M.lamp,8,4)
}

export function salvauto(m,t,w,h,detalle){
  fondo(m,w,h,hierro)
  const alto=h-.699
  m.box(0,h-.324,.116,w-.055,.622,.243,0x244061,M.metal)
  letters(m,'SALVAUTO',[0,h-.305,.251],[1,0],w*.798,.458,cal,null,M.backlit)
  paño(m,0,alto*.49,.068,w-.182,alto-.07,0xd4c6a9,M.plaster)
  m.box(0,.31,.169,w-.174,.603,.257,0x963c32,M.metal)
  letters(m,'MOTOS',[0,.331,.312],[1,0],w*.326,.265,cal)
  if(detalle){
    moto(m,0,.613)
    for(const s of [-1,1])m.box(s*w*.345,alto*.5,.138,.049,alto,.163,cal,M.metal)
    m.box(0,alto-.089,.149,w-.21,.047,.177,cal,M.lamp)
  }else paño(m,0,alto*.62,.082,w-.308,alto-.751,0x514342,M.window)
  return true
}

export function fabiola(m,t,w,h,detalle){
  fondo(m,w,h,papel)
  const alto=h-.872
  vitrina(m,0,.078,2.073,alto-.088,detalle,verde,M.showcase,1,.5,true)
  for(const s of [-1,1]){
    const x=(w+2.108)*.249*s
    vitrina(m,x,.217,(w-2.854)*.5,alto-.241,detalle,verde,M.showcase,0,s>0?.717:.312)
  }
  m.box(0,h-.408,.141,w-.16,.756,.294,verde,M.metal)
  letters(m,'FABIOLA',[0,h-.359,.307],[1,0],w*.617,.547,cal,null,M.backlit)
  if(detalle)for(const s of [-1,1])paño(m,s*w*.326,h-.413,.317,w*.221,.048,laton)
  return true
}
