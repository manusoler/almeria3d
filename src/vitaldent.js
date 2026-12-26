import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const blanco=0xfffefa,azul=0x1e4a95,placa=0x2a5188,marino=0x183365,vidrio=0x7796a4
const opal=0xceece6,perfil=0xe6e5dc

// El rótulo de la clínica tiene trazos muy apaisados. Los dos nombres
// grandes comparten la misma letra, el de la bandera usa el atlas.
const trazos=[
  [[0,0,.5,1,1,0]],
  [[.5,0,.5,1]],
  [[0,0,1,0],[.5,0,.5,1]],
  [[0,1,.5,0,1,1],[.22,.62,.78,.62]],
  [[0,0,0,1,1,1]],
  [[0,0,.85,0,1,.17,1,.83,.85,1,0,1,0,0]],
  [[1,0,0,0,0,1,1,1],[0,.5,.882,.5]],
  [[0,1,0,0,1,1,1,0]],
  [[0,0,1,0],[.5,0,.5,1]]
]
function rotulo(m,x,y,z,w){
  const paso=w/8.4,h=paso*.638
  let l=x-w/2
  for(const [i,letra] of trazos.entries()){
    const d=i===1?.4*paso:paso
    for(const trazo of letra){
      for(let j=2;j<trazo.length;j+=2){
        const u=(trazo[j]-trazo[j-2])*d*.756,v=(trazo[j-1]-trazo[j+1])*h
        const k=.061*paso/Math.hypot(u,v)
        const p=(a,s)=>[l+d*(.122+trazo[a]*.756)+k*(s*v+(a===j?u:-u)),
          y+h*(.5-trazo[a+1])+k*(-s*u+(a===j?v:-v)),z]
        m.quad(p(j-2,1),p(j,1),p(j,-1),p(j-2,-1),azul,M.light)
      }
    }
    l+=d
  }
}

// Vinilo opalino. El hueco central se curva hacia la base y allí se
// vuelve translúcido. Repetir la trama en UV evita modelar cada punto.
function vinilo(m,x,y,w,h,detalle,lado=0){
  paño(m,x,y,.095,w+.107,h+.105,blanco,M.metal)
  paño(m,x,y,.116,w,h,opal,M.glass)
  const cortes=[[0,.223],[.031,.277],[.086,.321],[.363,.434],[.48,.448],
    [.592,.429],[.897,.295],[.966,.263],[1,.213]]
  const punto=([t,d],s)=>[x+w*(lado===s?.441:d)*s,y+h*(t-.5)*.81,.133]
  for(let i=1;i<cortes.length;i++){
    const a=cortes[i-1],b=cortes[i]
    if(b[0]<=.48){
      const claro=1-a[0]*1.09,oscuro=1-b[0]*1.09
      m.quad(punto(a,-1),punto(a,1),punto(b,1),punto(b,-1),0xcde1dd,M.tactile,
        [0,b[0]*h*14,w*14,a[0]*h*14],[0,0,1],[claro,claro,oscuro,oscuro])
    }else m.quad(punto(a,-1),punto(a,1),punto(b,1),punto(b,-1),0x526158,M.window)
  }
  if(!detalle)return
  paño(m,x-lado*w*.191,y,.149,.032,h,perfil,M.metal)
  if(lado){
    const c=x+lado*w*.201
    paño(m,c,y+.03,.168,w*.453,h*.411,blanco,M.metal)
    paño(m,c,y+.063,.183,w*.407,h*.336,0x184384,M.light)
    letters(m,'VITALDENT',[c,y+.174,.195],[1,0],.821,.135,blanco)
    letters(m,'Clínica dental',[c,y-.019,.195],[1,0],.749,.092,blanco)
  }
}

export function vitaldent(m,t,w,h,detalle){
  const dintel=h-.747,x=-w*.117,alto=dintel-.135
  paño(m,0,h/2-.23,.036,w,h+.46,blanco,M.marble)
  m.box(0,dintel+.274,.133,w+.085,.563,.309,blanco,M.metal)
  const l=-w*.322,r=w*.315
  paño(m,-w*.408,h-.379,.302,w*.177,.714,perfil,M.shutter)
  m.box(0,h-.399,.235,r-l,.585,.399,blanco,M.metal)
  m.quad([l,h-.137,.434],[r,h-.137,.434],[r-.56,h+.092,.434],[l+.56,h+.092,.434],blanco,M.metal)
  rotulo(m,0,h-.325,.46,3.015)
  vinilo(m,w*.166,(dintel+.246)/2,w*.326,dintel-.344,detalle)
  // Corredera al fondo del umbral, flanqueada por dos jambas opacas.
  paño(m,x,alto*.5,.072,1.364,alto,0xe2cca6,M.services,[.632,.756,.834,.992])
  paño(m,x,1.387,.098,1.343,.163,opal,M.glass)
  for(const s of [-1,1])m.box(x+s*.717,alto*.5,.131,.118,alto+.073,.228,blanco,M.metal)
  m.box(x,dintel-.104,.134,1.586,.248,.232,blanco,M.metal)
  if(detalle){
    letters(m,'Vitaldent',[x,1.388,.122],[1,0],.577,.124,azul)
    for(const s of [-1,1]){
      m.box(x+s*.541,dintel-.206,.247,.072,.054,.041,0x2b3136,M.metal)
      m.box(x+s*.058,1.049,.132,.029,.499,.078,perfil,M.chrome)
    }
    m.box(x,.146,.175,1.323,.061,.282,0x65635d,M.metal)
    paño(m,-w*.423,1.297,.067,.712,1.821,perfil,M.metal)
    paño(m,-w*.423,1.297,.076,.664,1.765,blanco,M.metal)
    for(const s of [-1,1])for(const y of [.544,2.031])
      paño(m,-w*.423+s*.222,y,.089,.092,.055,perfil,M.shutter)
    paño(m,-w*.393,.549,.093,.057,.032,marino,M.metal)
    m.box(x-.773,1.187,.256,.078,.297,.044,0x969187,M.metal)
  }
  return true
}

export function retornoClinica(m,x,y,w,nivel,detalle){
  const h=nivel-y-.816
  paño(m,x,(nivel+y)*.5-.3,.041,w,nivel-y+.6,blanco,M.marble)
  m.box(x,nivel-.54,.133,w+.097,.563,.31,blanco,M.metal)
  rotulo(m,x,nivel-.526,.315,2.777)
  for(const s of [-1,1])vinilo(m,x+s*w*.245,y+(h+.414)*.5,w*.406,h-.577,detalle,s)
  if(!detalle)return
  const u=x-w/2+.299
  m.box(u,nivel-.525,.636,.126,.508,.847,blanco,M.metal)
  for(const s of [-1,1])
    letters(m,'Vitaldent',[u+s*.073,nivel-.522,.65],[0,-s],.714,.146,azul)
}

export function hablame({m,w,nivel,top,detalle},d=w,derecha=false){
  const h=top-nivel,x=(derecha?w-d:d-w)*.5
  m.box(x,nivel+h/2,.024,d+.076,h,.119,placa,M.metal)
  const retorno=d<w,huecos=retorno?Math.round(d/3.5):4,ancho=(d-(retorno?.08:1.101))/huecos
  const y=nivel+h*.649
  for(let i=0;i<huecos;i++){
    const u=x-d*.5+(i+.5)*ancho
    paño(m,u,y,.103,ancho-.219,h*.365,marino)
    paño(m,u,y,.126,ancho-.365,h*.328,vidrio,M.window)
    if(detalle){
      const n=retorno?4:3
      for(let j=0;j<=n;j++)paño(m,u+(ancho-.357)*(j/n-.5),y,.149,.071,h*.329,perfil,M.metal)
      paño(m,u-ancho*.5+.115,nivel+h*.248,.108,.014,h*.469,marino)
    }
  }
  if(retorno){
    if(derecha){
      letters(m,'Háblame',[x,nivel+h*.275,.148],[1,0],2.467,.546,blanco,null,M.backlit)
      if(detalle){
        letters(m,'Centro Interdisciplinar',[x,nivel+h*.154,.148],[1,0],2.208,.158,blanco)
        letters(m,'Psicología',[x-2.484,nivel+h*.281,.148],[1,0],1.813,.224,perfil)
        letters(m,'Neurorehabilitación',[x-2.484,nivel+h*.197,.148],[1,0],1.847,.191,perfil)
      }
    }
    return
  }
  const v=nivel+h*.275
  paño(m,w*.5-.627,nivel+h*.463,.125,.833,h*.656,marino,M.shutter,[0,0,1,1.913])
  m.box(-1.219,v,.128,.624,.413,.094,blanco,M.metal)
  m.tri([-1.156,v-.168,.182],[-.918,v-.354,.182],[-1.011,v-.167,.182],blanco)
  letters(m,'H',[-1.219,v,.193],[1,0],.367,.431,0x2d8abf)
  letters(m,'Háblame',[.397,v,.189],[1,0],2.368,.593,blanco,null,M.backlit)
  letters(m,'Centro Interdisciplinar',[.391,v-.286,.176],[1,0],2.22,.192,blanco)
  if(detalle)for(const [x,a,b] of [[-2.963,'Psicología','Terapia de familia'],[2.993,'Logopedia','Fisioterapia']]){
    letters(m,a,[x,v+.074,.166],[1,0],1.918,.237,perfil)
    letters(m,b,[x,v-.155,.166],[1,0],1.912,.227,perfil)
  }
}
