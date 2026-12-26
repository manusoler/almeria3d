import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { mesaCalle } from './terrazas-centro.js'

const oscuro=0x232226,rojo=0xf43427,luz=0xffdea6

function rotulo(m,w,h){
  m.box(0,h-.096,.232,w+.146,.424,.674,oscuro,M.metal)
  const texto=(t,x,y,d,a)=>letters(m,t,[x,y,.589],[1,0],d,a,rojo,null,M.backlit)
  texto('GAMBERRO NAPOLETANO',0,h-.098,3.407,.342)
  for(const s of [-1,1]){
    texto(s<0?'BIRRERIA DI NAPOLI':'PIZZA FORNO A LEGNA',s*w*.358,h-.122,1.836,.131)
    m.box(s*w*.358,h-.219,.578,1.345,.016,.017,rojo,M.lamp)
  }
  for(let i=-2;i<=2;i++)m.box(i*w*.197,h-.318,.372,.171,.037,.103,luz,M.lamp)
}

function salon(m,w,h){
  const n=5,d=w/n
  paño(m,0,h*.5,.014,w,h,oscuro,M.metal)
  for(let i=0;i<n;i++){
    const x=(i-2)*d
    paño(m,x,h*.472,.058,d-.067,h*.901,0xffccb4,M.grocers,[i/n,.001,(i+1)/n,.244])
    m.box(x-d*.48,h*.46,.127,.072,h*.92,.151,oscuro,M.metal)
    if(i===2){
      m.box(0,h*.46,.126,.046,h*.92,.109,oscuro,M.metal)
      for(const s of [-1,1])m.box(.107*s,.932,.215,.036,.451,.05,0xe6d6c1,M.chrome)
      m.box(.337,1.305,.207,.324,.087,.013,oscuro)
      letters(m,'EMPUJAR',[.337,1.305,.217],[1,0],.283,.076,luz)
      continue
    }
    m.box(x,h*.402,.114,d,.043,.115,oscuro,M.metal)
    m.box(x,h*.435,.126,d,.024,.094,rojo,M.lamp)
    m.post(x,h-.616,.126,.464,.018,oscuro,M.metal,6)
    m.post(x,h-.733,.126,.166,.218,0x843328,M.metal,9,.068)
    m.post(x,h-.746,.126,.019,.204,luz,M.lamp,9)
  }
}

// Las dos filas dejan paso desde la puerta del local hasta el andén.
// Los mástiles y las macetas quedan al exterior de las plazas libres.
export function gamberro(site,u,v,w,bajo,alto){
  const {m,rect,p,h,city,y}=site
  m.at(pose(u,bajo,v),()=>{
    salon(m,w,alto-bajo)
    rotulo(m,w,alto-bajo)
    for(const s of [-1,1]){
      const x=s*w*.344
      m.box(x,.328,.476,w*.257,.849,.736,oscuro,M.metal)
      for(let j=0;j<7;j++){
        const a=x+(j-3)*.286
        m.ellipsoid(a,.829,.444,.222,.241,.273,0x507631,M.grass,5,3)
        m.ellipsoid(a,1.014,.548,.123,.082,.141,j%3?0xcd3633:0xf9eadb,M.plaster,4,3)
      }
    }
  })
  for(const s of [-1,1]){
    rect(u+s*w*.344,v+.481,w*.257,.746,.898)
    for(let i=0;i<3;i++){
      const x=u+s*2.489,z=v+3.066+i*3.771
      mesaCalle(site,x,z,s===1?0:Math.PI,i+(s<0?3:0),true,0xffedcc,-.008)
      const pie=x+s*.724,nivel=h(x,z)+2.53
      m.post(pie,nivel,z,.088,.113,luz,M.lamp,8)
      if(i!==1)city.fixture(p(pie,z),y+nivel,.265)
    }
  }
}
