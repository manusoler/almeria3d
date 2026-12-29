import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { barra } from './zapillo-barrio-escaparates.js'

const rojo=0xb6222f,marfil=0xffecd4,tinta=0x332427,oro=0xe6b35a
const lados=[-1,1]

export function barBarro(m,t,w,h,detalle){
  const y=h-.421,alto=y-.486
  paño(m,0,h*.5,.014,w,h,0x542a24,M.iroko,[0,0,w/2,h/2])
  paño(m,0,alto*.5,.034,w-.19,alto,0x374443,M.glass)
  const entrada=Math.min(w*.287,1.486),ancho=(w-entrada)*.5
  for(const s of lados){
    const x=(ancho+entrada)*.5*s
    if(detalle)barra(m,x,ancho-.214,alto,s)
    else paño(m,x,.637,.086,ancho-.174,.897,0x854535,M.iroko)
    for(const j of lados)m.box(x+j*(ancho/2-.06),alto/2,.132,.093,alto,.225,tinta,M.metal)
    m.box(s*.131,1.18,.104,.037,.507,.064,oro,M.chrome)
  }
  m.box(0,y,.176,w,.794,.355,tinta,M.metal)
  letters(m,'BAR BARRO',[0,y,.362],[1,0],w*.724,.616,marfil,null,M.backlit)
  for(const s of lados){
    m.tube([s*w*.429,y,.356],[s*w*.429,y,.372],.251,.251,oro,M.chrome,18)
    m.tube([s*w*.429,y,.373],[s*w*.429,y,.385],.219,.219,0x7d2024,M.metal,18)
    letters(m,'B',[s*w*.429,y,.392],[1,0],.254,.344,marfil)
  }
  const b=w*.497,c=alto-.322
  m.quad([-b,c,1.639],[b,c,1.639],[b,alto,.204],[-b,alto,.204],rojo,M.cloth)
  m.box(0,c-.109,1.62,w,.224,.066,rojo,M.cloth)
  letters(m,'BAR BARRO',[0,c-.109,1.66],[1,0],w*.6,.208,marfil)
  if(detalle){
    for(const s of lados){
      m.tube([s*(b-.127),alto-.316,.243],[s*(b-.127),c-.081,1.614],.028,.028,marfil,M.metal,6)
      m.box(s*w*.256,c+.117,.686,w*.279,.046,.069,marfil,M.lamp)
    }
  }
  return true
}
