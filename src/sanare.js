import { vitrina } from './comercios-norte-escaparates.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const nogal=0x9c663e,cal=0xf7eed5,verde=0x356345

function mostrador(m,w,alto){
  m.box(0,.63,.162,w,.643,.178,nogal,M.iroko)
  m.box(0,.969,.188,w,.06,.244,cal,M.marble)
  m.box(0,1.473,.185,w,.047,.236,0xc0cfcb,M.glass)
  const n=Math.max(1,Math.floor(w/.361))
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    m.post(u,.977,.194,.091,.088,cal,M.plaster,8,.154)
    const color=[0x88aa46,0xe29d49,0xa7ab62,0xc96639,0xedc465][i%5]
    m.ellipsoid(u,1.067,.186,.121,.043,.097,color,M.plaster,7,3)
    for(const s of [-1,1])m.ellipsoid(u+s*.052,1.102,.202,.042,.026,.037,s<0?0xc44020:verde,M.plaster,5,3)
  }
  if(w<1.173)return
  const p=Math.min(1.151,w-.111),y=Math.min(alto-.461,2.035)
  paño(m,0,y,.102,p,.762,nogal,M.iroko)
  paño(m,0,y,.112,p-.061,.68,0x293734)
  letters(m,'MENÚ',[0,y+.147,.123],[1,0],.737,.17,cal)
  for(let i=0;i<3;i++)paño(m,0,y-.029-i*.085,.126,p*(.512+.137*(i%2)),.019,cal)
}

export function sanare(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{texto:'Sanare',fondo:cal,marco:nogal,rotulo:verde,entrada:.795,muestra:mostrador})
}

export function lateralSanare(m,w,h,detalle){
  paño(m,0,h*.5-.211,.037,w,h+.425,cal)
  const alto=h-.747
  for(let i=-1;i<=1;i++){
    const x=i*w/3,d=w/3-.173
    paño(m,x,alto*.5,.074,d,alto,verde,M.metal)
    paño(m,x,alto*.5,.096,d-.141,alto-.158,0x324548,M.window)
    if(detalle)m.at(pose(x,0,.052,0),()=>mostrador(m,d-.224,alto))
  }
  m.box(0,h-.362,.139,w,.71,.29,cal,M.metal)
  letters(m,'Sanare  cocina + nutrición',[0,h-.379,.297],[1,0],w-.425,.503,verde)
}
