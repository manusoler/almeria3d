import { balconera, vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { M } from './mesh.js'
import { zapateria } from './zapaterias.js'

const tinta=0x171719,blanco=0xfffaf2,piedra=0xc6a783,crema=0xeedbc2,oro=0xc7a767
const lados=[-1,1]

function expositor(m,x){
  for(const s of lados)m.box(x+s*.491,1.421,.169,.031,1.712,.236,tinta,M.metal)
  for(let j=0;j<3;j++){
    const y=.627+.493*j
    m.box(x,y,.173,.996,.054,.285,tinta,M.metal)
    for(const s of lados){
      const u=x+s*.214
      const color=j%2===0?tinta:0xf2e5d0
      m.loft([[y+.032,.087,.07,u,.183],[y+.189,.159,.081,u,.176],
        [y+.292,.121,.046,u,.179],[y+.365,.071,.037,u,.177]],color,M.cloth,9)
      const p=a=>[u+.113*a,y+.172+.137*a*a,.251-.031*a*a]
      for(let i=0;i<8;i++)m.tube(p(i*.25-1),p(i*.25-.75),.008,.008,oro,M.metal,4,false)
      m.ellipsoid(u,y+.142,.269,.032,.035,.02,oro,M.metal,5,3)
    }
  }
}

function villa(m,t,w,h,detalle){
  const z=h-.726
  paño(m,0,h/2-.224,.019,w,h+.458,blanco)
  m.box(0,.122,.098,w,.678,.219,tinta,M.marble)
  m.box(0,h-.326,.136,w-.117,.667,.311,tinta,M.metal)
  letters(m,'LA VILLA',[0,h-.235,.306],[1,0],w-.628,.461,blanco)
  letters(m,'THE CONCEPT STORE',[0,h-.497,.309],[1,0],w-1.024,.161,blanco)
  for(const s of lados){
    const x=s*w*.293,r=w*.167,b=s>0?0:.448
    paño(m,x,z/2,.132,2*r,z,tinta)
    paño(m,x,(b+z-.074)/2,.151,2*r-.147,z-b-.213,s<0?0xc0ad9a:0x5d5653,M.workshops,[.293,.002,.654,.23])
    for(const k of lados)m.box(x+k*(r-.031),z/2,.178,.094,z,.323,tinta,M.metal)
    for(let i=0;i<8;i++){
      const p=(a,d)=>[x+a*r,z-.151+.081*(1-a*a)+d,.334]
      const a=i/4-1
      m.quad(p(a,0),p(a+.25,0),p(a+.25,.183),p(a,.183),tinta,M.metal)
    }
  }
  if(detalle){
    expositor(m,-w*.293)
    const alto=z-.547
    paño(m,w*.293,z-.342,.197,w*.297,.546,0xc0baa8,M.shutter,[0,0,.746,.613])
    m.box(w*.293,alto,.218,w*.309,.053,.155,tinta,M.metal)
    for(const y of [.882,1.556])m.box(w*.392,y,.225,.046,.048,.161,oro,M.chrome)
    m.box(w*.392,1.219,.316,.043,.739,.064,oro,M.chrome)
    const x=w/2-.089,y=h-.395
    m.tube([x,y,.183],[x,y,.57],.023,.023,tinta,M.metal,6)
    m.tube([x-.056,y,.768],[x+.056,y,.768],.283,.283,tinta,M.metal,16)
    for(const s of lados)letters(m,'LA VILLA',[x+s*.067,y,.768],[0,-s],.445,.121,blanco)
  }
  return true
}

function casa({m,i,w,y,nivel,top,detalle,cota}){
  const h=(top-nivel)/2,n=i===3?4:6
  paño(m,0,(y+top)/2,0,w,top-y,crema)
  m.box(0,nivel+.013,.067,w,.235,.267,piedra,M.marble)
  if(i===3){
    const x=w/2-.754,v=cota(x),d=nivel-v
    paño(m,x,v+d*.5-.183,.032,1.501,d+.367,piedra,M.marble)
    for(let k=0;k<8;k++){
      const l=k%2?1.372:1.074
      m.box(w/2-l*.5-.067,v+d*(k+.5)/8,.074,l,d/8-.021,.138,crema,M.marble)
    }
  }
  for(let j=0;j<n;j++){
    const x=(j-(n-1)/2)*w/n
    if(i===2){
      const v=cota(x),d=nivel-v-.849
      paño(m,x,v+d*.5+.384,.036,1.652,d+.273,piedra,M.marble)
      paño(m,x,v+d*.5+.385,.071,1.431,d,0x524637,M.iroko)
      if(detalle){
        paño(m,x,v+d*.5+.379,.122,1.338,d-.116,tinta,M.rail,[0,0,1.338,2])
        m.box(x,v+.329,.126,1.707,.173,.312,piedra,M.marble)
      }
    }
    for(let k=0;k<2;k++){
      const v=nivel+h*k+.166
      balconera(m,x,v,1.337,h-.925,piedra,detalle,(j+3*k)%5!==0)
      vuelo(m,x,v,1.881,.388+.102*(1-k),crema,detalle)
      if(detalle){
        m.box(x,v+h-.689,.137,2.067,.142,.352,crema,M.marble)
        m.box(x,v+h-.821,.162,.209,.312,.287,piedra,M.marble)
      }
    }
  }
  m.box(0,top-.136,.172,w+.196,.289,.471,piedra,M.marble)
}

export function navarroDieciocho(city,finca){
  const casa18=finca(175.65,45.85),fila=casa18?.facades?.get(3)
  if(fila?.length!==2 || fila[0].number!=='18' || fila[1].title!=='Lucía')return
  const w=frente(contorno(casa18),3).w
  if(w<11.23)return
  const [portal,lucia]=fila
  Object.assign(colocar(lucia,casa18,3,.104,3.319),{number:'18',modelo:zapateria,aliases:'Calzados y complementos'})
  colocar(portal,casa18,3,7.986,9.742)
  alta(city,casa18,3,3.435,7.878,'decor','La Villa','18',villa,'Calle Navarro Rodrigo').aliases='The Concept Store'
  casa18.frentesCentro=[,,casa,casa]
}
