import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { postal } from './postales.js'

const blanco=0xfffdf1,azul=0x18506a,verde=0x23814c,amarillo=0xffcd46,plata=0xc8cac4
const lados=[-1,1]

// Recuperar las vistas del propio juego para los carteles colgados
// de los dos alambres. Las cuatro vitrinas se ven también desde Canga.
function carteles(m,x,w,k,base=0){
  for(const s of lados)m.box(x+s*w*.419,base+1.421,.145,.013,2.365,.012,plata,M.chrome)
  for(let i=0;i<2;i++){
    const y=base+1.927-i*.834
    m.box(x,y,.147,w,.755,.028,blanco,M.plaster)
    postal(m,k+4*i,x,y+.063,.172,w-.086)
    paño(m,x-w*.181,y-.266,.169,w*.54,.044,azul)
    paño(m,x+w*.329,y-.261,.169,w*.188,.103,i?amarillo:verde)
  }
}

function rotulo(m,x,y,d,detalle){
  letters(m,'FRAHEMAR',[x-.237,y+.065,.322],[1,0],d-.784,.614,verde,null,M.backlit)
  letters(m,'VIAJES & GRUPOS',[x+.361,y-.231,.316],[1,0],d*.584,.185,azul)
  if(!detalle)return
  const u=x+d/2-.304
  m.ellipsoid(u,y+.074,.313,.331,.257,.052,azul,M.metal,11,6)
  m.ellipsoid(u-.017,y+.053,.339,.251,.235,.047,verde,M.metal,10,5)
  m.ellipsoid(u-.046,y+.076,.365,.202,.191,.043,amarillo,M.metal,10,5)
}

export function frahemar(m,t,w,h,detalle){
  const a=h-.852,u=1.124,d=w/2-u-.139
  paño(m,0,h*.5-.202,.043,w,h+.439,blanco,M.marble)
  m.box(0,h-.406,.147,w,.813,.317,blanco,M.metal)
  rotulo(m,0,h-.383,3.717,detalle)
  paño(m,0,a/2,.067,w-.238,a,0x354854,M.glass)
  for(const s of lados){
    const x=(u+d*.5)*s
    paño(m,x,a*.524,.079,d-.104,a-.238,0xe3e6e1,M.services,[.21,.768,.781,.989])
    m.box(x,.237,.104,d,.432,.173,azul,M.metal)
    for(const i of [0,1,2])m.box(s*(u+i*d*.5),a/2,.133,.066,a,.122,plata,M.metal)
    if(!detalle)continue
    for(const j of [0,1])carteles(m,x+(j-.5)*d*.5,1.206,s+1+j)
    m.box(x,a-.112,.212,d*.892,.052,.054,blanco,M.lamp)
    m.box(s*.131,1.167,.161,.046,.855,.137,plata,M.chrome)
    paño(m,s*u*.5,1.469,.116,u-.1,.073,verde)
    paño(m,s*u*.5,1.577,.115,u-.1,.027,amarillo)
  }
  m.box(0,a/2,.116,.061,a,.113,plata,M.metal)
  m.box(0,a-.146,.123,2*u,.213,.184,azul,M.metal)
  return true
}

export function escaparateViajes(m,x,y,w,h,detalle){
  const a=h-.788
  m.box(x,y+h-.371,.113,w,.759,.291,blanco,M.metal)
  letters(m,'FRAHEMAR',[x,y+h-.383,.271],[1,0],w-.234,.451,verde)
  paño(m,x,y+a/2,.07,w,a,azul,M.metal)
  paño(m,x,y+a*.56,.091,w-.157,a-.429,0x364952,M.window)
  if(detalle)carteles(m,x,Math.min(w-.274,1.213),1,y)
}
