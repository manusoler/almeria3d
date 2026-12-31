import { M, Mesh, tint } from './mesh.js'
import { TAU, mix } from './math.js'

// Siluetas de perfil. El largo total se escala a la medida de la captura.
// Dos caras para las aletas finas, también visibles al girar y al soltar.
function aleta(m,a,b,c,color){
  m.tri(a,b,c,color,M.plain)
  m.tri(a,c,b,color,M.plain)
}
const paletas=[
  [0x52667a,0xbac8d0,0x344662,.178],
  [0x967454,0xefdfb4,0xba8961,.123],
  [0x3a7776,0xc0d4c7,0xb59a48,.184],
  [0x365877,0xb4c9d4,0x708daa,.115]
]
export function pezMarino(i){
  const m=new Mesh(3072)
  const [lomo,plata,bronce,h]=paletas[i]
  const perfil=[[-.5,.117],[-.445,.315],[-.366,.678],[-.279,.876],[-.158,1.022],[-.026,1],[.131,.736],[.246,.381],[.316,.223],[.346,.213]]
  const r=x=>{
    const j=perfil.findIndex(p=>p[0]>=x)
    if(j<=0)return j===0?perfil[0][1]:.196
    const [a,u]=perfil[j-1],[b,v]=perfil[j]
    return mix(u,v,(x-a)/(b-a))
  }
  const pos=(x,k)=>[x,h*r(x)*Math.sin(TAU*k/14)+.022*(x+.48),.087*r(x)*Math.cos(TAU*k/14)]
  const puntos=perfil.map(p=>p[0])
  for(let n=0;n<10;n++){
    const a=-.218+n*.051
    if(i===1 || i===0 && n%2===0)puntos.push(a,a+.012)
  }
  puntos.sort((a,b)=>a-b)
  for(let j=1;j<puntos.length;j++){
    const a=puntos[j-1],b=puntos[j]
    for(let k=0;k<14;k++){
      const arriba=Math.sin(TAU*(k+.5)/14)
      const banda=b-a<.014 && arriba>-.32 && a>-.23 || i===0 && a>.244 || i===2 && a>-.377 && b<-.276 && arriba>.136
      const color=banda?(i===2?0x2a3839:tint(lomo,.65)):arriba>.71?lomo:arriba<-.712?0xfff6e2:plata
      m.quad(pos(a,k),pos(b,k),pos(b,k+1),pos(a,k+1),tint(color,.925+.065*Math.sin(52*b+2*k)))
    }
  }
  for(const s of [-1,1]){
    const a=[.295,-s*.01,0],b=[.332,.036*s,0],c=[.505,.139*s,0],d=[.448,.01,0]
    aleta(m,a,b,c,bronce)
    aleta(m,a,c,d,tint(bronce,1.16))
    for(let k=0;k<4;k++){
      const p=[.495-.011*k,s*(.127-k*.031),0]
      m.tube(b,p,.0037,.0018,lomo,M.plain,4)
    }
    const ojo=(x,y,z,radio,color)=>m.ellipsoid(x,y,s*z,radio,radio,radio*.61,color,M.plain,10,5)
    ojo(-.384,.033,.052,.036,0xecc979)
    ojo(-.387,.034,.064,.026,0x172636)
    ojo(-.396,.045,.077,.007,0xffffff)
    m.tube([-.497,.003,0],[-.423,-.024,s*.041],.007,.003,0x705952,M.plain,5)
    m.tube([-.292,.086,s*.056],[-.267,-.027,s*.078],.006,.004,lomo,M.plain,5)
    m.tube([-.267,-.027,s*.078],[-.323,-.065,s*.052],.004,.003,lomo,M.plain,5)
    const p=[-.215,.012,s*.085]
    aleta(m,p,[-.17,-.05,s*.086],[-.016,-.097,s*.143],bronce)
    if(i===2)m.tube([-.428,.052,s*.031],[-.352,.083,s*.039],.017,.014,0xffbf22,M.plain,6)
    if(i===3)for(let k=0;k<5;k++){
      const x=-.177+k*.074
      ojo(x,.04+.025*(k%2),r(x)*.082,.009,lomo)
    }
  }
  for(let j=0;j<12;j++){
    const x=-.253+j*.04,y=r(x)*h*.88
    const a=[x,y,0],b=[x+.064,y+.08-.002*j,0],c=[x+.066,r(x+.066)*h*.913,0]
    aleta(m,a,b,c,bronce)
    m.tube(a,b,.006,.003,lomo,M.plain,4)
  }
  aleta(m,[.018,-h*.756,0],[.205,-h*.397,0],[.222,-h*.91,0],bronce)
  return m
}
