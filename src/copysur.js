import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const turquesa=0x187c87,oscuro=0x185663,blanco=0xfffdf5,negro=0x313533,gris=0xa7a699
const lados=[-1,1]
const colores=[0xf1c555,0xa65048,0xe29a68,0x598677,0x6287b4,0x6a5874,0x99b44e]

function papeles(m,x,w,detalle){
  paño(m,x,1.565,.056,w,2.573,0x97735e,M.iroko)
  for(let j=0;j<7;j++){
    const y=.306+j*.358
    m.box(x,y,.084,w,.042,.083,blanco,M.metal)
    for(const s of lados){
      const u=x+w*.249*s
      paño(m,u,y+.178,.099,w*.451,.258,colores[(s>0?6-j:j)],M.cloth)
      if(!detalle)continue
      if(s>0)for(let k=-1;k<=1;k++)paño(m,u+k*.146,y+.177,.136,.021,.267,blanco)
      else for(const z of [.122,.223])paño(m,u,y+z,.137,w*.445,.015,blanco)
    }
  }
}

function mostrador(m,detalle){
  paño(m,0,1.437,.039,2.219,2.763,0xddd4c2,M.plaster)
  paño(m,.359,1.678,.057,1.205,1.736,0xac9f87,M.iroko)
  for(let i=0;i<5;i++){
    const y=1.316+i*.251
    paño(m,.344,y,.073,1.125,.183,i%2?gris:0xc2b283,M.metal)
    paño(m,.344,y-.101,.092,1.214,.051,blanco,M.metal)
  }
  paño(m,-.341,.603,.095,1.426,1.167,blanco,M.marble)
  m.box(-.38,1.182,.129,1.458,.082,.084,blanco,M.marble)
  paño(m,-.43,1.342,.091,.481,.318,negro,M.metal)
  if(!detalle)return
  for(let j=0;j<7;j++)for(let k=0;k<4;k++){
    const x=-.085+j*.142
    paño(m,x,1.58+k*.251,.086,.117,.127,(j+2*k)%3?negro:0xe9e5d7,M.metal)
  }
  letters(m,'C',[-.359,.809,.169],[1,0],.348,.378,turquesa)
  paño(m,-.851,1.415,.12,.43,1.896,turquesa)
  for(let j=0;j<3;j++)paño(m,-.851,1.635+.194*j,.134,.364,.084,blanco)
  paño(m,-.851,1.053,.14,.414,.426,0xf5b74c)
}

// El vano central queda entre las estanterías. La embocadura turquesa
// rodea las jambas y el letrero de dos líneas de Reyes Católicos.
export function copysur(m,t,w,h,detalle){
  const fondo=2.852
  paño(m,0,h*.5-.205,.016,w,h+.439,blanco,M.marble,[0,0,w/3,h/3])
  mostrador(m,detalle)
  for(const s of lados){
    m.box(s*1.352,fondo/2,.095,.482,fondo,.209,turquesa,M.metal)
    m.box(s*1.123,fondo/2,.149,.111,fondo,.162,gris,M.metal)
    const d=w/2-1.752,x=s*(w/2-.121-d/2)
    papeles(m,x,d,detalle)
    if(detalle)m.box(x,.193,.139,d+.039,.171,.179,gris,M.metal)
  }
  m.box(0,2.736,.156,2.21,.23,.157,gris,M.metal)
  for(const s of [-1,0,1])m.box(.77*s,2.609,.196,.221,.044,.088,blanco,M.lamp)
  m.box(0,(h+fondo)/2,.108,3.187,h-fondo,.231,turquesa,M.metal)
  letters(m,'COPYSUR',[.078,h-.372,.242],[1,0],2.377,.543,blanco,null,M.backlit)
  letters(m,'REYES CATÓLICOS',[.169,h-.847,.247],[1,0],1.843,.195,blanco)
  m.box(0,h-.039,.159,w,.078,.371,oscuro,M.metal)
  m.box(0,.104,.135,w,.133,.278,0xc1bba8,M.marble)
  return true
}
