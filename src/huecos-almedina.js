import { M, tint } from './mesh.js'
import { letters } from './lettering.js'
import { maceta, paño } from './levante-arquitectura.js'
import { cuarterones } from './popular-marcos.js'

const hierro=0x293534, cal=0xfff4df, azul=0x254872
export function placa(m,x,y,nombre,portal=false){
  const w=portal?.27:1.168,h=portal?.238:.407
  m.box(x,y,.084,w+.039,h+.039,.062,cal,M.marble)
  paño(m,x,y,.118,w,h,azul)
  paño(m,x,y,.123,w-.022,h-.022,cal)
  if(!portal)letters(m,'CALLE',[x,y+.082,.134],[1,0],.428,.121,azul)
  letters(m,nombre,[x,y-(portal?0:.066),.136],[1,0],w-.058,portal?.178:.166,azul)
}

// Arcos escarzanos sobre puertas y ventanas. Se dibujan también el
// intradós y el canto del guardapolvo porque se ven al subir la calle.
function marco(m,x,y,w,h,realce,detalle,curva){
  const r=w/2,d=.134,c=y+h,f=curva?.178:0
  for(const s of [-1,1]){
    const u=x+s*(r+d/2)
    if(detalle)m.box(u,y+h/2,.055,d,h,.139,realce,M.plaster)
    else paño(m,u,y+h/2,.084,d,h,realce)
  }
  if(!curva){
    m.box(x,c+.064,.076,w+.308,.152,.176,realce,M.plaster)
    return
  }
  const n=detalle?8:4
  const p=(k,e,z)=>[x+k*(r+e),c+f*(1-k*k)+e,z]
  for(let i=0;i<n;i++){
    const a=2*i/n-1,b=2*(i+1)/n-1
    m.tri(p(a,0,.052),[x,c-.013,.052],p(b,0,.052),0x34494a,M.glass,[0,0,1])
    const cinta=(l,v,z1,z2,color)=>m.quad(p(a,l,z1),p(b,l,z1),p(b,v,z2),p(a,v,z2),color,M.plaster)
    cinta(0,d,.128,.128,realce)
    if(detalle){
      cinta(0,0,.029,.128,tint(realce,.69))
      cinta(d,d+.045,.161,.161,tint(realce,1.08))
      cinta(d+.045,d+.048,.161,.003,realce)
    }
  }
  if(detalle)m.quad([x-.056,c+f-.063,.165],[x+.056,c+f-.063,.165],
    [x+.112,c+f+.241,.174],[x-.112,c+f+.241,.174],tint(realce,.906),M.marble)
}

// Rombo de pletinas y barras continuas, también en las galerías de las
// teterías. Una sola cara calada para todos los barrotes de un vano.
export function forja(m,x,y,z,w,h,detalle,vuelo=false){
  paño(m,x,y+h/2,z,w,h,hierro,M.rail,[0,0,Math.round(w*8)/7,1])
  for(const v of [y,y+h])m.box(x,v,z,w+.048,.042,.049,hierro,M.metal)
  if(!detalle)return
  for(const s of [-1,1]){
    const l=x+s*w/2
    m.box(l,y+h/2,z,.036,h,.042,hierro,M.metal)
    for(const v of [y,y+h])m.box(l,v,z/2,.036,.039,z,hierro,M.metal)
    if(vuelo)m.quad([l,y,0],[l,y,z],[l,y+h,z],[l,y+h,0],hierro,M.rail,[0,0,z,1],[s,0,0])
  }
  const n=Math.max(2,Math.round(w/.32)),paso=w/n
  for(const k of (h<1.17?[.728]:[.134,.851])){
    const v=y+h*k
    for(const t of [-1,1])paño(m,x,v+.096*t,z+.023,w,.027,hierro,M.metal)
    for(let i=0;i<n;i++){
      const u=x-w/2+i*paso
      for(const s of [-1,1]){
        const d=z+.029,a=u+paso*.5
        m.quad([u,v-.011,d],[a,v+.095*s-.011,d],[a,v+.095*s+.011,d],[u,v+.011,d],hierro,M.metal)
        m.quad([a,v+.095*s-.011,d],[u+paso,v-.011,d],[u+paso,v+.011,d],[a,v+.095*s+.011,d],hierro,M.metal)
      }
    }
  }
}

export function portada(m,x,y,w,h,q,numero){
  const {marco:c,madera,detalle,curva}=q
  marco(m,x,y,w,h,c,detalle,curva)
  cuarterones(m,x,y,w,h,madera,detalle,true)
  m.box(x,y-.054,.094,w+.296,.135,.283,c,M.marble)
  if(!detalle)return
  paño(m,x,y+h-.104,.076,w,.218,hierro,M.rail,[0,0,w,1])
  if(numero)placa(m,x+w/2+.299,y+1.933,numero,true)
  else{
    m.box(x-w/2-.256,y+1.316,.064,.143,.304,.106,tint(madera,.874),M.metal)
    paño(m,x-w/2-.256,y+1.366,.122,.103,.057,0x444846)
  }
}

export function ventana(m,x,y,w,h,q,k,balcon=false){
  const {marco:c,madera,detalle,curva}=q
  marco(m,x,y,w,h,c,detalle,curva)
  paño(m,x,y+h/2,.029,w,h,0x342c28,M.iroko)
  for(const s of [-1,1]){
    const u=x+s*w*.247
    paño(m,u,y+h*.501,.046,w*.449,h-.101,0x476060,M.window)
    if(!detalle)continue
    for(const f of [.33,.672])paño(m,u,y+h*f,.062,w*.474,.036,madera,M.iroko)
    paño(m,u,y+h*.116,.065,w*.434,h*.148,madera,M.iroko)
  }
  if(detalle && k%4===0)paño(m,x,y+h*.792,.067,w-.03,h*.444,k%8?0xcaaa79:0xa5aaa0,M.shutter)
  const d=balcon?.418:.201,r=w+(balcon?.315:.054)
  m.box(x,y-.051,d/2,w+.398,.118,d+.139,c,M.marble)
  if(detalle && balcon){
    for(const s of [-1,1])m.box(x+s*w*.432,y-.164,.148,.118,.165,.312,tint(c,.86),M.plaster)
    if(k%3===0)maceta(m,x+w*.24,y+.006,.254,.123,k%2?0xc93162:0xe75d4e)
  }
  if(detalle || balcon)forja(m,x,y+.047,d,r,balcon?.924:h-.074,detalle,balcon)
}
