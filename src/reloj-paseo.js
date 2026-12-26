import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose, TAU } from './math.js'
import { M } from './mesh.js'

const bronce=0x493d35,patina=0x65594f,azul=0x344c65
export const radio=2.407,nacar=0xfafff7

// Las marcas horarias se fijan directamente a la piedra del testero.
// Las agujas las mueve el reloj común de la ciudad.
function indices(m,x,y){
  for(let i=0;i<12;i++){
    const a=TAU*i/12,d=i%3?.397:.606
    const u=x+radio*Math.cos(a),v=y+radio*Math.sin(a)
    m.at(pose(u,v,.197,0,0,a),()=>{
      m.box(-.023,-.023,0,d+.066,.148,.173,patina,M.metal)
      m.box(0,0,.104,d,.108,.075,nacar,M.metal)
    })
  }
  m.tube([x,y,.137],[x,y,.444],.164,.103,patina,M.metal,10)
  m.ellipsoid(x,y,.457,.139,.139,.112,nacar,M.metal,9,5)
}

export function abanico(m,x,y,z,s,color){
  const punto=(a,r)=>[x+s*(r*Math.sin(a)-.17),y+s*(r*Math.cos(a)-.71),z]
  for(let i=0;i<9;i++){
    const a=-.775+i*.231
    m.quad(punto(a,.322),punto(a+.219,.322),punto(a+.219,1.255),punto(a,1.255),color,M.metal)
  }
}

// Relieve de placas oscuras entre la rotulación y las luminarias.
function relieve(m,x,y,detalle){
  const pieza=(u,v,w,h,giro,c=bronce)=>{
    m.at(pose(x+u,y+v,.188,0,0,giro),()=>{
      m.box(0,0,0,w,h,.162,c,M.metal)
      if(detalle)m.box(w*.36,0,.096,w*.171,h*.981,.027,patina,M.metal)
    })
  }
  for(const [u,v,s] of [[-2.147,0,1.14],[-1.077,.969,.788],[-.014,2.081,1.087],[-1.128,4.478,.837]]){
    pieza(u,v+s*.842,s*.529,s*1.508,-.041)
    pieza(u-.107,v+s*1.808,s*.483,s*.716,-.18,patina)
    pieza(u-.082,v+s*2.492,s*.334,s*.448,.084)
    pieza(u-.349,v+s*1.462,.191,s*.838,-.19)
    pieza(u+.367,v+s*1.773,.138,s*1.04,.115)
    pieza(u+.271,v+s*1.288,.506,.182,.68)
    if(detalle)pieza(u-.108,v+s*.871,.053,s*1.572,.036,patina)
  }
  pieza(1.403,.802,1.196,.322,.03)
  pieza(1.666,1.429,.228,1.494,.251)
  pieza(1.209,1.306,.688,.725,-.031,patina)
  pieza(1.062,.971,.135,1.515,-.922)
}

export function relojPaseo(m,x,y,h,detalle){
  indices(m,x,y+h)
  abanico(m,x,y+h-4.126,.212,1.637,azul)
  m.box(x,y+h-6.003,.174,3.027,.073,.221,azul,M.metal)
  letters(m,'UNICAJA',[x,y+h-5.534,.256],[1,0],2.837,.897,azul)
  relieve(m,x,y+1.246,detalle)
  for(const u of [-1.978,0,1.978]){
    const a=x+u
    m.box(a,y+.428,.226,.237,.27,.374,bronce,M.metal)
    m.tube([a,y+.323,.561],[a,y+.658,.445],.173,.267,patina,M.metal,8)
    m.tube([a,y+.655,.445],[a,y+.676,.439],.227,.222,0xffefd7,M.lamp,8)
    if(detalle)paño(m,a,y+.324,.741,.249,.129,bronce,M.metal)
  }
}
