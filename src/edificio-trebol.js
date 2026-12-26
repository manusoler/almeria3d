import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { cristalera } from './ventanas.js'

const cal=0xfffaea,bronce=0x594a40,verde=0x2d594d,metal=0xa3a5a2,vidrio=0x3e4c54
const lados=[-1,1]

function portero(m,x){
  m.box(x,1.297,.112,.277,.684,.137,metal,M.chrome)
  for(let i=0;i<8;i++){
    paño(m,x-.037,1.478-.059*i,.191,.127,.03,cal)
    paño(m,x+.071,1.478-.059*i,.19,.037,.033,bronce)
  }
  paño(m,x,1.552,.19,.194,.036,vidrio)
}

// Las dos referencias del 94 comparten umbral y dintel, aunque la
// acera siga subiendo de una hoja a la otra.
export function entrada94(lado,desnivel,alto){
  return (m,t,w,h,detalle)=>{
    m.at(pose(0,desnivel,0),()=>hoja(m,lado,w,alto,detalle))
    return true
  }
}

function hoja(m,s,w,h,detalle){
  paño(m,0,h/2-.224,.031,w,h+.458,0xc0ad98,M.marble)
  m.box(0,h-.291,.214,w,.505,.487,cal,M.marble)
  m.box(-s*w*.104,h-.557,.217,1.318,.032,.279,cal,M.lamp)
  const x=-s*.293
  paño(m,x,1.575,.062,w-.699,3.126,bronce,M.metal)
  paño(m,x,1.684,.084,w-.938,2.707,vidrio,M.glass)
  for(const a of [.392,2.382])m.box(x,a,.13,w-.849,.062,.088,metal,M.chrome)
  if(s<0)letters(m,'94',[s*(w*.5-.342),1.984,.09],[1,0],.537,.416,bronce)
  if(detalle){
    m.box(x-s*.491,1.199,.178,.044,.782,.141,metal,M.chrome)
    if(s>0)portero(m,w*.5-.316)
    for(let i=0;i<4;i++)paño(m,0,3.218+.115*i,.077,w-.037,.044,bronce)
  }
}

export function trebol(m,t,w,h,detalle){
  paño(m,0,h*.5-.225,.031,w,h+.459,0xdfd5bd,M.marble)
  const a=h-.788
  cristalera(m,-.139,.145,w-.876,a,verde,vidrio,detalle)
  m.box(0,h-.336,.105,w,.575,.276,verde,M.metal)
  letters(m,'EDIFICIO TRÉBOL',[0,h-.333,.255],[1,0],w-.22,.303,cal)
  const x=w*.5-.278
  letters(m,'98',[x,1.867,.109],[1,0],.392,.352,verde)
  if(detalle)portero(m,x)
  return true
}

export function regalos(m,t,w,h,detalle){
  const fucsia=0x8c3555,a=h-.729
  paño(m,0,h/2-.181,.031,w,h+.381,fucsia,M.metal)
  m.box(0,h-.356,.136,w,.694,.312,fucsia,M.metal)
  letters(m,'PRIORITY',[0,h-.246,.293],[1,0],w-.448,.434,cal)
  letters(m,'REGALOS',[0,h-.524,.295],[1,0],w-.828,.204,cal)
  const x=w*.177
  paño(m,x,a*.5,.073,w*.562,a,0xd3c6b8,M.showcase,[.157,.003,.61,.233])
  paño(m,-w*.269,a*.5,.096,w*.303,a,vidrio,M.glass)
  if(!detalle)return true
  m.box(-w*.161,1.178,.128,.052,.636,.092,metal,M.chrome)
  for(let j=0;j<3;j++){
    const y=.404+.57*j
    m.box(x,y,.177,w*.531,.057,.292,cal,M.marble)
    for(const s of lados){
      const u=x+s*w*.124,c=[0x304c5d,0xc28046,0x714851,0x3b3132][j+(s>0?1:0)]
      m.box(u,y+.178,.179,.379,.261,.162,c,M.iroko)
      m.box(u,y+.231,.266,.386,.088,.048,c,M.iroko)
      m.tube([u-.125,y+.294,.196],[u,y+.414,.183],.019,.019,c,M.iroko,5)
      m.tube([u,y+.414,.183],[u+.125,y+.294,.196],.019,.019,c,M.iroko,5)
      paño(m,u,y+.185,.299,.053,.069,0xe2c37c,M.metal)
    }
  }
  return true
}
