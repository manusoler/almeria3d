import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { estante } from './opticas-paseo.js'

const nogal=0x49332e,arena=0xecd9b8,marfil=0xfff9e9,laton=0xd4b485
const lados=[-1,1]

function panel(m,x,y,oido){
  paño(m,x,y,.145,.869,2.52,nogal,M.marble)
  letters(m,oido?'AM':'ÓPTICA',[x,y+.934,.173],[1,0],.739,oido?.516:.228,marfil)
  const v=y+.282
  if(oido){
    const perfil=[[-.217,.166],[-.182,.303],[-.04,.398],[.103,.374],[.21,.244],[.206,.007],
      [.076,-.138],[.047,-.339],[-.059,-.375],[-.146,-.324],[-.154,-.245]]
    for(let i=1;i<perfil.length;i++){
      const [a,b]=perfil[i-1],[u,d]=perfil[i]
      m.tube([x+a,v+b,.164],[x+u,v+d,.164],.02,.02,marfil,M.metal,6,false)
    }
    m.ellipsoid(x,v+.113,.169,.108,.13,.024,marfil,M.metal,7,3)
  }else{
    for(const s of lados)for(let k=0;k<8;k++){
      const p=a=>[x+a*.286,v+s*(1-a*a)*.153,.184]
      m.tube(p(k/4-1),p((k+1)/4-1),.019,.019,marfil,M.metal,5,false)
    }
    m.ellipsoid(x,v,.18,.087,.089,.02,marfil,M.metal,8,4)
  }
  for(const [j,l] of (oido?['CENTRO','AUDITIVO']:['ÓPTICA','LENTES']).entries())
    letters(m,l,[x,y-.342-.19*j,.179],[1,0],.67,.176,marfil)
  for(const d of [-.811,-.959])paño(m,x,y+d,.163,.561,.017,laton,M.metal)
}

function cristal(m,x,w,h,detalle){
  paño(m,x,h/2,.055,w,h,0xd3cdbf,M.showcase,[.176,.505,.841,.74])
  m.box(x,.193,.173,w,.364,.313,0xf2eee6,M.marble)
  if(!detalle)return
  for(const s of lados)m.box(x+s*w/2,h/2,.168,.034,h,.326,nogal,M.metal)
  m.box(x,h-.084,.133,w,.065,.247,marfil,M.lamp)
  estante(m,x)
  for(const s of lados)if(w>2.65){
    const u=x+s*(w/2-.254)
    m.box(u,.763,.204,.31,.769,.22,arena,M.marble)
    m.ellipsoid(u,1.187,.216,.139,.059,.071,nogal,M.leather,7,4)
  }
}

// En las dos fachadas se ve el mismo friso bicolor. El nombre queda
// sobre el acceso por Navarro Rodrigo y continúa hacia la esquina.
export function antonioMartin(m,t,w,h,detalle){
  const fondo=h-.783,vano=2.04,ancho=3.151
  paño(m,0,h*.5-.251,.012,w,h+.502,arena,M.marble)
  paño(m,0,fondo/2,.063,vano+.271,fondo,nogal,M.metal)
  paño(m,0,fondo/2,.084,vano,fondo,0x354447,M.glass)
  const d=(w-vano)/2-.246
  for(const s of lados){
    const x=s*(w-d)/2
    cristal(m,x-s*.517,d-1.144,fondo,detalle)
    if(detalle){
      panel(m,s*(w/2-.473),fondo/2,s===1)
      m.box(s*.131,1.235,.156,.037,.812,.126,laton,M.chrome)
      m.box(s*.095,.079,.161,.037,.157,.246,nogal,M.metal)
    }
    const rotulo=(w-ancho)/2,u=s*(w-rotulo)/2
    m.box(u,h-.394,.144,rotulo,.796,.32,arena,M.marble)
    letters(m,s===1?'CENTRO ÓPTICO Y AUDITIVO':'AM',[u,h-.389,.323],[1,0],rotulo-.207,s===1?.323:.556,nogal)
  }
  m.box(0,h-.391,.21,ancho,.791,.263,nogal,M.metal)
  letters(m,'ANTONIO MARTÍN',[0,h-.392,.367],[1,0],ancho-.172,.463,marfil,null,M.backlit)
  return true
}

export function lateralOptica(m,w,h,detalle){
  const d=w-.986
  paño(m,0,h/2,.014,w,h,arena,M.marble)
  const u=.479
  cristal(m,u-d*.25,d*.5-.063,h-.673,detalle)
  cristal(m,u+d*.25,d*.5-.063,h-.673,detalle)
  m.box(-.133*w,h-.332,.147,w*.737,.673,.34,nogal,M.metal)
  letters(m,'ANTONIO MARTÍN',[-.119*w,h-.337,.332],[1,0],w*.478,.461,marfil,null,M.backlit)
  letters(m,'CENTRO ÓPTICO',[.361*w,h-.328,.124],[1,0],.228*w,.23,nogal)
  if(detalle)panel(m,-w/2+.451,1.543,true)
}
