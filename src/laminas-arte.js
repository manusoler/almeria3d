import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose, TAU } from './math.js'
import { M, Mesh } from './mesh.js'
import { planchas } from './torculo.js'

// Linograbados en dos pasadas. La misma plancha de color sirve para
// las tres siluetas. Las medidas del dibujo se dan en milímetros.
const tinta=0x143948,papel=0xffefca
function gubia(m){
  function trazo(x,y,u,v,r=4,c=tinta,z=.009){
    const ang=Math.atan2(v-y,u-x)
    m.at(pose((x+u)/2000,(y+v)/2000,z,0,0,ang),()=>{
      paño(m,0,0,0,Math.hypot(u-x,v-y)/1000,r/1000,c,M.plain)
    })
  }
  function talla(p,c=tinta,z=.008){
    m.at(pose(0,0,z,0,Math.PI/2),()=>m.polygon(p.map(([x,y])=>[x/1000,-y/1000]),0,c))
  }
  return {trazo,talla}
}

function alcazaba({trazo,talla}){
  talla([[-362,-99],[-314,-36],[-284,32],[-254,65],[-175,83],[-89,57],[23,13],
    [89,-13],[193,-38],[295,-106],[362,-112],[362,-146],[-362,-146]])
  for(const [x,y,a,b] of [[-278,105,-128,104],[-141,106,38,44],[35,43,192,-26]]){
    talla([[x,y],[a,b],[a,b-79],[x,y-68]])
    trazo(x,y-14,a,b-14,4,papel,.011)
    for(let i=0;i<8;i++){
      const u=x+(a-x)*i/8,v=y+(b-y)*i/8
      trazo(u+4,v-1,u+4,v+11,9)
    }
  }
  for(const [x,h,w] of [[-271,139,47],[-148,154,58],[-64,100,41],[39,74,46],[121,39,47],[190,18,62]]){
    talla([[x-w/2,h-95],[x+w/2,h-95],[x+w/2-3,h],[x-w/2+3,h]])
    for(const s of [-1,0,1])trazo(x+s*w*.339,h-1,x+s*w*.339,h+13,11)
    trazo(x-w*.5+7,h-76,x-w*.5+7,h-8,3,papel,.011)
    trazo(x-2,h-39,x-2,h-22,5,papel,.011)
  }
  for(let i=0;i<10;i++){
    const x=-311+i*48,y=-107+Math.sin(i*.47)*31
    trazo(x,y,x+61,y+23,4,papel,.011)
    trazo(x+9,y-14,x+54,y+4,3,papel,.011)
  }
}

function cable({trazo,talla}){
  talla([[-348,137],[89,113],[89,57],[-348,66]])
  trazo(-359,149,106,124,11)
  trazo(-358,58,98,49,9)
  for(let i=0;i<15;i++)trazo(-334+i*29,117-i*1.41,-334+i*29,83-i*.71,12,papel,.011)
  for(let i=0;i<=6;i++){
    const x=-332+i*68
    trazo(x-9,-68,x,57,12)
    trazo(x+9,-68,x,57,9)
    if(i===6)break
    trazo(x,51,x+65,-48,5)
    trazo(x,-46,x+67,50,5)
  }
  for(let i=0;i<3;i++){
    const x=89+i*87
    trazo(x,51-i*9,x+85,42-i*9,13)
    trazo(x+45,45-i*9,x+46,-69,9)
    trazo(x,43-i*9,x+44,7-i*9,6)
    trazo(x+81,39-i*9,x+44,7-i*9,6)
  }
}

function ballena({trazo,talla}){
  // La aleta izquierda y el lomo de la escultura sobre las olas.
  talla([[-348,97],[-293,68],[-270,31],[-239,78],[-195,89],[-218,45],
    [-249,9],[-227,-18],[-132,-8],[-59,23],[16,47],[104,51],[169,42],[225,19],
    [274,-19],[311,-59],[112,-73],[-152,-67],[-239,-50],[-273,-24],[-290,22],[-320,49]])
  for(let i=0;i<4;i++){
    const y=26-i*12
    trazo(-93,y-38,17,y,5,papel,.011)
    trazo(17,y,106,y+9,4,papel,.011)
    trazo(105,y+9,184,y-6,4,papel,.011)
  }
  for(const s of [-1,1]){
    trazo(41,58,40+s*11,106,5)
    trazo(40+s*11,106,40+s*36,127,5)
    trazo(40+s*36,127,40+s*54,117,6)
  }
}

export function grabado(i){
  const m=new Mesh(),g=gubia(m),{trazo}=g
  m.box(0,0,-.002,.821,.581,.004,papel)
  ;[alcazaba,cable,ballena][i](g)
  if(i)for(let k=0;k<6;k++){
    const y=-71-k*14
    for(let j=0;j<5;j++){
      const x=-359+j*144
      trazo(x,y,x+83,y+5,6)
      trazo(x+83,y+5,x+131,y-1,5)
    }
  }
  for(const [x,y] of [[-17,177],[39,154],[94,197]]){
    trazo(x,y,x-17,y+9,4)
    trazo(x,y,x+21,y+13,4)
  }
  letters(m,'ALMERÍA',[-.237,-.203,.008],[1,0],.252,.082,tinta)
  letters(m,planchas[i],[.213,-.206,.008],[1,0],.287,.059,tinta)
  return m
}

export function solar(color){
  const m=new Mesh(),{trazo,talla}=gubia(m)
  talla(Array.from({length:32},(_,i)=>[243+Math.cos(TAU*i/32)*76,149+Math.sin(TAU*i/32)*76]),color,.003)
  for(let i=0;i<5;i++){
    const y=97+i*8,x=243+Math.sqrt(76**2-(149-y)**2)
    trazo(241-i*8,y,x+8,y,3,papel,.005)
  }
  for(const s of [-1,1]){
    trazo(-381,s*256,381,s*256,6,color,.003)
    trazo(381*s,-256,381*s,256,6,color,.003)
  }
  trazo(-74,-203,37,-203,8,color,.003)
  return m
}
