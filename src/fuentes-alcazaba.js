import { M, UP } from './mesh.js'
import { pose, TAU } from './math.js'
import { nozzle } from './familias.js'

const agua=0x488984,piedra=0x615347,espuma=0xb6dedd

// Perfil de revolución con la boca abierta. En la Culebra el vaso
// bajo es octogonal y la taza superior se desborda por varios puntos.
function moldura(m,n,y,r,h,d,color,mat=M.marble){
  const p=(i,t,radio)=>[Math.cos(i*TAU/n)*radio,t,Math.sin(i*TAU/n)*radio]
  for(let i=0;i<n;i++)
    m.quad(p(i+1,y,r),p(i,y,r),p(i,y+h,d),p(i+1,y+h,d),color,mat)
}

function culebra(m,y){
  m.post(0,-.17,0,.209,1.959,0xad977a,M.ashlar,8)
  m.post(0,.039,0,.022,1.783,agua,M.lake,8)
  m.post(0,.051,0,.13,1.482,piedra,M.marble,8,1.427)
  m.post(0,.181,0,.084,1.417,0x443832,M.marble,8,1.315)
  m.post(0,.265,0,.454,1.315,0x937861,M.marble,8,1.374)
  moldura(m,8,.694,1.366,.074,1.425,piedra)
  moldura(m,8,.768,1.425,.081,1.425,0x4c3a30)
  moldura(m,8,.849,1.425,0,1.224,0x8c7661)
  moldura(m,8,.849,1.224,-.095,1.224,piedra)
  m.post(0,.713,0,.069,1.229,agua,M.lake,8)
  const perfil=[[.763,.295],[.821,.294],[.89,.187],[1.09,.153],[1.191,.264],
    [1.32,.236],[1.39,.163],[1.605,.172],[1.791,.396],[1.876,.548],[1.98,.598],[2.04,.561]]
  for(let i=1;i<perfil.length;i++){
    const [u,r]=perfil[i-1],[v,t]=perfil[i]
    moldura(m,24,u,r,v-u,t,i%2?0x49453a:0x504839)
  }
  moldura(m,24,2.04,.561,0,.495,0x9a8b72)
  m.post(0,2.015,0,.022,.504,agua,M.lake,24)
  for(let i=0;i<24;i++){
    const a=2.4*i,r=i%3?.587:.641
    const punto=(k,h)=>[Math.cos(a)*k,h,Math.sin(a)*k]
    m.tube(punto(.543,2.056),punto(r,1.912),.013,.009,espuma,M.jet,4,false)
    m.tube(punto(r,1.912),punto(r+.074,.747),.009,.005,espuma,M.jet,4,false)
  }
  nozzle(m,0,2.041,0,.748,501,y)
}

function estrella(m,y){
  const p=(i,r,h)=>{
    const a=i*TAU/16,d=i%2?r*.684:r
    return [d*Math.cos(a),h,d*Math.sin(a)]
  }
  // Ocho puntas de ladrillo, con un rebaje hasta la lámina de agua.
  for(let i=0;i<16;i++){
    const q=i+1,c=i%2?0xcb7948:0xe69759
    const anillo=(r,h,d,k,color,mat)=>m.quad(p(q,r,h),p(i,r,h),p(i,d,k),p(q,d,k),color,mat)
    anillo(1.738,-.1,1.738,.127,0xa36c44,M.brick)
    anillo(1.738,.127,1.454,.127,c,M.brick)
    anillo(1.454,.127,1.454,.019,piedra,M.ashlar)
    m.tri(p(i,1.456,.041),[0,.041,0],p(q,1.456,.041),agua,M.lake,UP)
    const d=i%2?.13:.247
    m.tri(p(i-d,1.735,.015),p(i+d,1.735,.015),p(i,2.75,.015),c,M.brick,UP)
  }
  m.post(0,.03,0,.332,.663,0x92816d,M.marble,28,.808)
  moldura(m,28,.361,.808,.091,.793,0x897761)
  moldura(m,28,.452,.793,0,.71,0xb7a088)
  m.post(0,.359,0,.079,.717,agua,M.lake,28)
  nozzle(m,0,.427,0,.782,502,y)
}

export function fuentesJardin(m,city,{p,h,culebra:pie,estrella:cima}){
  city.fuentesBarrio??=[]
  for(const [t,fn,index] of [[pie,culebra,501],[cima,estrella,502]]){
    const y=h(t)+.05,[x,z]=p(0,t)
    m.at(pose(0,y,-t),()=>fn(m,y))
    city.prop('wall',x,z,0,fn===culebra?1.426:.818,fn===culebra?2.094:.513)
    city.fuentesBarrio.push({x,z,index})
  }
}
