import { entradaModa, exhibidor } from './escaparate-moda.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const gris=0x5a5756,cal=0xfcfaf4,arena=0xccc1ac,marfil=0xefe9db,negro=0x18181a
const lados=[-1,1]

function logo(m,x,y,z,w){
  paño(m,x,y,z,w,.353,cal)
  paño(m,x,y,z+.008,w-.027,.327,negro)
  letters(m,'B E T H · S',[x,y,z+.016],[1,0],w-.105,.289,cal,null,M.backlit)
}

// El anuncio de apertura del 9 dejaba ver el cerco blanco, las
// cadenas de sillares y las dos aberturas estrechas de distinta anchura.
function sillar(m,x,w,h,detalle){
  const y=.819
  m.box(x,y/2-.242,.094,w,y+.484,.208,arena,M.marble)
  m.box(x,y,.149,w,.104,.314,cal,M.marble)
  const n=7,d=(h-y)/n
  paño(m,x,y+(h-y)/2,.048,w,h-y,gris)
  for(let i=0;i<n;i++){
    const u=y+(i+.5)*d
    m.box(x,u,.083,w,d-.018,.135,marfil,M.marble)
    const a=Math.min(w/2,i%2?.354:.49)
    for(const s of lados)if(detalle)m.box(x+s*(w-a)/2,u,.112,a,d-.018,.183,arena,M.marble)
  }
}

function reyes(m,t,w,h,detalle){
  const izq=-w*.267,der=w*.212,v=1.697,d=1.37
  const p=[-w/2,izq-v/2,izq+v/2,der-d/2,der+d/2,w/2]
  for(let i=0;i<6;i+=2)sillar(m,(p[i]+p[i+1])/2,p[i+1]-p[i],h,detalle)
  for(const [x,a] of [[izq,v],[der,d]]){
    paño(m,x,h/2,.016,a,h,negro)
    m.box(x,h-.035,.115,a,.076,.259,cal,M.metal)
    for(const s of lados){
      m.box(x+s*(a/2-.029),h/2,.099,.053,h,.251,cal,M.metal)
    }
    m.box(x,.068,.106,a,.186,.244,gris,M.marble)
  }
  paño(m,der,(h-.8)*.5,.032,d-.195,h-.801,0x353838,M.window)
  paño(m,izq,h*.428,.034,v-.133,h*.819,0xe4cdb0,M.services,[.37,.509,.641,.74])
  m.box(der,h-.441,.133,d-.117,.766,.148,negro,M.metal)
  logo(m,der,h-.441,.213,.931)
  if(!detalle)return true
  exhibidor(m,izq)
  m.box(izq,h-.562,.127,v-.126,.787,.198,negro,M.metal)
  logo(m,izq,h-.546,.232,1.224)
  m.box(der+.463,1.236,.118,.043,.694,.072,0xc0beba,M.chrome)
  paño(m,der+d/2+.24,h-.992,.223,.227,.232,0x273b31)
  letters(m,'9',[der+d/2+.24,h-.992,.238],[1,0],.156,.264,cal)
  return true
}

export function beths(m,t,w,h,detalle){
  if(t.number==='9')return reyes(m,t,w,h,detalle)
  entradaModa(m,t,w,h,detalle)
  for(const s of lados){
    const x=s*(w/2-.134)
    m.box(x,h/2,.292,.293,h,.268,negro,M.metal)
    if(detalle)m.box(x-s*.143,h/2,.387,.019,h,.045,cal,M.lamp)
  }
  return true
}
