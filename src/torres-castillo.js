import { masonry } from './architecture.js'
import { letters } from './lettering.js'
import { paño, reja } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const sillar=0xf5dfbd,caliza=0xffeed4,arena=0xd4ac7d,sombra=0x5d4937,hierro=0x423930
const muro=(m,x,y,z,w,h,d,c=sillar)=>masonry(m,x,y,z,w,h,d,c,M.ashlar,3.126)

// Arco rebajado y rosca de dovelas. El intradós se prolonga hasta la
// segunda cara para que pueda verse el patio desde la galería.
function arco(m,r,y,subida,alto,d){
  const n=15
  const p=(j,ancho=0,z=0)=>{
    const a=Math.PI*(.118+.764*j/n)
    return [Math.cos(a)*(r+ancho)/.932,y+subida*(Math.sin(a)-.362)/.638+ancho*Math.sin(a),z]
  }
  for(let i=0;i<n;i++){
    const a=p(i),b=p(i+1)
    m.quad(a,b,p(i+1,0,-d),p(i,0,-d),arena,M.ashlar,[0,0,.255,d/3.12])
    m.quad(b,a,[a[0],alto,0],[b[0],alto,0],sillar,M.ashlar,[i/n,0,(i+1)/n,.683])
    m.quad(p(i+.018,0,.042),p(i+.981,0,.042),p(i+.981,.268,.042),p(i+.018,.268,.042),
      i%3===0?caliza:i%3===1?sillar:arena,M.ashlar,[0,0,.234,.198])
  }
}

function tronera(m,h){
  paño(m,0,h,.019,.106,.808,sombra)
  paño(m,0,h+.153,.028,.434,.108,sombra)
  m.tube([0,h-.409,.012],[0,h-.409,.047],.194,.194,0x3e322b,M.plaster,12)
}

function almena(m){
  m.box(0,.428,0,.687,.859,.631,sillar,M.ashlar,false)
  m.post(0,.848,0,.423,.498,caliza,M.plaster,4,.183)
}

// Semicírculo exterior de la torre. La cara recta mira al patio.
// Construir la curva por paños y orientar los huecos en la misma normal.
export function cubo(m,r,h,puntas=true,talud=false){
  const n=Math.ceil(Math.PI*r/1.055),angulo=Math.PI/n
  const punto=(j,u,y)=>{
    const a=-Math.PI*.5+j*angulo
    return [u*Math.sin(a),y,-u*Math.cos(a)]
  }
  for(let j=0;j<n;j++){
    const fila=(y1,y2,r1,r2,c,mat)=>{
      const w=j*angulo*r/3.12
      m.quad(punto(j+1,r1,y1),punto(j,r1,y1),punto(j,r2,y2),punto(j+1,r2,y2),c,mat,
        [w+angulo*r/3.12,-y2/3.12,w,-y1/3.12])
    }
    fila(-17,.066,r+(talud?2.185:0),r,sillar,M.ashlar)
    fila(.066,h-.419,r,r,sillar,M.ashlar)
    fila(h-.419,h-.33,r,r+.142,arena,M.marble)
    fila(h-.33,h,r+.142,r+.142,caliza,M.ashlar)
    m.tri([0,h,0],punto(j,r+.142,h),punto(j+1,r+.142,h),sillar,M.plaster,[0,1,0])
    const [x,,z]=punto(j+.5,r*Math.cos(angulo/2),0)
    const giro=Math.PI/2+(j+.5)*angulo
    if(puntas && j%3!==2)m.at(pose(x*.96,h,z*.96,giro),()=>almena(m))
    if(j%5===2)m.at(pose(x,0,z,giro),()=>tronera(m,2.351))
  }
}

function hornacina(m){
  const y=1.506,r=.714
  paño(m,0,y*.5,.014,r*2,y,0x694d36,M.ashlar,[0,0,.533,.626])
  for(let j=0;j<9;j++){
    const t=i=>[r*Math.cos(i*Math.PI/9),y+.321*Math.sin(i*Math.PI/9),.014]
    m.tri([0,y-.004,.013],t(j),t(j+1),0x6a513e,M.plaster)
  }
  for(const s of [-1,1])m.box(.678*s,y*.46,.055,.092,y*1.096,.147,arena,M.ashlar)
  m.box(0,.191,.043,1.431,.178,.217,arena,M.ashlar)
  paño(m,0,.921,.044,.184,.753,0x3e322b)
  for(const s of [-1,1])m.box(.196*s,.867,.11,.379,.291,.123,sillar,M.ashlar)
}

export function lienzo(m,w,h,d,almenas,huecos=true){
  muro(m,0,-12,-d/2,w,h+11.819,d)
  m.box(0,h-.109,-d/2,w+.038,.251,d+.174,caliza,M.ashlar)
  if(almenas){
    const n=Math.max(2,Math.floor(w/1.092))
    for(let i=0;i<n;i++)if(i%3!==2)
      m.at(pose((i+.5-n/2)*w/n,h,-d+.33),()=>almena(m))
  }
  if(huecos){
    const n=Math.floor(w/5.218)
    for(let j=0;j<n;j++)m.at(pose((j+.5-n/2)*w/n,.015,0),()=>hornacina(m))
  }
}

// Desde el aljibe se ven los dos arcos superpuestos. Los portones de
// hierro quedan recogidos contra las jambas a ambos lados de la entrada.
export function galeriaPolvora(m,r,h){
  const luz=1.718,fondo=2.388
  for(const s of [-1,1]){
    muro(m,s*(r+luz)/2,-12,-fondo/2,r-luz,h+12,fondo)
    m.at(pose(s*(luz+.72),0,.085),()=>reja(m,0,1.991,0,1.302,3.96,hierro))
    for(let i=0;i<11;i++)m.box(s*(r-.512-i*.256),h*.531+i*.303,.173,.317,.524,1.387,sillar,M.ashlar)
  }
  m.at(pose(0,0,.018),()=>arco(m,luz,3.093,.716,h*.526,fondo+.018))
  m.at(pose(0,h*.53,.018),()=>arco(m,luz,2.147,.811,h*.47,fondo+.018))
  muro(m,0,h*.526-.165,-1.23,r*2+.23,.318,2.617,caliza)
  m.box(0,h-.11,-1.131,2*r,.276,2.48,caliza,M.ashlar)
  for(const s of [-1,1])m.at(pose(s*1.69,0,-4),()=>tronera(m,1.96))
  m.box(0,1.733,-4.393,4.234,5.282,.287,sombra,M.stone)
  paño(m,0,1.231,-4.211,1.976,2.943,0x2d2726,M.iroko)
  for(const x of [-2.409,2.409])muro(m,x,-4.599,-4.931,1.312,h+4.519,5.103,arena)
  m.box(0,h*.668,-4.414,4.183,h*.365,.211,sombra,M.stone)
  paño(m,0,h*.656,-4.255,1.687,1.132,0x7289a2,M.window)
}

export function indicador(m,nombre){
  m.box(0,.37,0,.087,.908,.119,hierro,M.metal)
  m.box(0,.927,0,1.106,.439,.091,hierro,M.metal)
  letters(m,nombre,[0,.991,.057],[1,0],1.012,.118,caliza)
  letters(m,'ALCAZABA',[0,.846,.057],[1,0],.587,.089,0xe6bc83)
}

// El umbral entre los dos cubos bajos se ve desde ambos recintos.
export function cancela(m,r,alto,fondo){
  for(const s of [-1,1]){
    m.at(pose(0,0,s*fondo/2,s===1?0:Math.PI),()=>{
      arco(m,r,3.319,.937,alto,fondo/2)
      for(const q of [-1,1]){
        for(let i=0;i<9;i++){
          const w=i%2?.323:.469
          m.box(q*(r+.5*w),.164+i*.374,.043,w,.355,.11,caliza,M.ashlar)
        }
        m.box(q*(r+.181),3.327,.095,.544,.138,.237,arena,M.marble)
        m.box(q*(r+.432),4.817,.134,.372,.352,.455,sombra,M.iroko)
      }
      paño(m,0,5.051,.045,.882,.744,arena,M.ashlar)
      m.box(0,5.067,.088,.112,.535,.075,caliza,M.marble)
      m.box(0,5.119,.088,.422,.086,.075,caliza,M.marble)
    })
    m.box(s*(r-.064),1.639,0,.131,3.374,fondo,0x47372c,M.iroko)
    for(const y of [.293,1.365,2.788])m.box(s*(r-.153),y,0,.037,.113,fondo,hierro,M.metal)
  }
  m.box(0,alto-.072,0,r*2+.149,.247,fondo+.119,caliza,M.ashlar)
  for(const u of [-1.679,-.54,.54,1.679])m.at(pose(u,alto,-.434),()=>almena(m))
}

// El brocal octogonal y la reja del silo son dos piezas independientes.
// Mantener la rejilla a ras del pavimento para poder cruzarla a pie.
export function rejilla(m){
  m.box(0,0,0,2.057,.029,1.795,0x2f2922,M.stone)
  for(const s of [-1,1]){
    m.box(1.03*s,.015,0,.169,.049,1.983,arena,M.ashlar)
    m.box(0,.015,.908*s,1.925,.049,.169,arena,M.ashlar)
  }
  for(let i=-6;i<=6;i++)m.box(i*.147,.021,0,.041,.039,1.733,hierro,M.metal)
  for(let i=-4;i<=4;i++)m.box(0,.019,i*.186,1.959,.034,.033,0x5d5a50,M.metal)
}
