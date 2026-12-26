import { dosAguas } from './cubiertas-colegios.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { oculo } from './portadas.js'
import { colegioLateral } from './salle-stella.js'
import { ventana } from './ventanas.js'

const hueso=0xf5ebd7,ocre=0xe6bf91,vidrio=0x465059,verde=0x17634e,granito=0xb2a28f
const aluminio=0xe0ded2,barro=0xaa6045,puerta=1.823

function toldo(m,x,y,w,d,detalle){
  const u=x-w/2,v=x+w/2,h=y-.46
  m.quad([u,y,.149],[u,h,d],[v,h,d],[v,y,.149],verde,M.cloth)
  for(const a of [u,v]){
    m.tri([a,y,.145],[a,h,d],[a,h,.145],0x105341,M.cloth)
    if(detalle)m.tube([a,h-.463,.14],[a,h,d],.022,.022,aluminio,M.metal,4)
  }
  paño(m,x,h-.074,d,w,.148,0x1d5742,M.cloth)
  m.box(x,y+.012,.17,w+.079,.067,.196,aluminio,M.metal)
}

function carpinteria(m,x,y,z,w,h,detalle){
  ventana(m,x,y,z,w,h,aluminio,vidrio,detalle,Math.round(w/.619),true)
  if(detalle)paño(m,x,y,z+.145,w-.093,h-.062,0x786f65,M.rail,[0,0,w*1.472,h])
}

function cuerpo(m,w,base,alto,detalle,ala){
  const h=(alto-base)/3
  const anchura=w-.663
  for(const k of [-1,1]){
    const x=k*w*.223
    carpinteria(m,x,base+h*.495,.035,anchura*.474,2.411,detalle)
    carpinteria(m,x,base+h*1.48,.036,anchura*.454,1.614,detalle)
    toldo(m,x,base+h*1.772,anchura*.479,1.192,detalle)
  }
  m.box(0,base+h-.087,.486,w,.145,1.086,barro,M.marble)
  m.box(0,base+h-.211,.462,w,.111,1.056,hueso,M.marble)
  const d=w/4
  for(let i=0;i<4;i++){
    const x=(i-1.5)*d,y=base+h*2.489
    ventana(m,x,y,.048,1.476,1.582,aluminio,vidrio,detalle,3)
    if(i===ala || i===3-ala)toldo(m,x,y+.858,1.718,.783,detalle)
    else paño(m,x,y+.598,.141,1.311,.312,0xe3ddd4,M.shutter)
  }
  if(detalle){
    m.box(w/2-.133,(base+alto)/2,.143,.088,alto-base,.118,granito,M.metal)
    for(const s of [-1,1])m.box(s*w*.306,base+2.982,.147,.687,.071,.202,hueso,M.lamp)
  }
}

// Las dos galerías dan al patio. Entre ellas sube una caja de escalera
// con vidrio vertical que se reconoce desde el otro extremo de la pista.
export function patioAulas(m,l,h,detalle,color){
  const {w,i,low}=l
  if(i<4 || i>14 || w<2.71)return colegioLateral(m,l,h,detalle,color)
  const base=h-10.48
  paño(m,0,(low+h)/2,.015,w,h-low,ocre)
  paño(m,0,(low+base+.721)/2,.032,w,base+.721-low,granito,M.ashlar)
  m.box(0,h-.172,.127,w,.218,.314,hueso,M.marble)
  if(i===6 || i===12)cuerpo(m,w,base,h,detalle,i===6?1:0)
  else if(i===10){
    const y=base+5.413
    ventana(m,-.447,y,.049,1.651,6.37,verde,0x657a79,detalle,3)
    for(let j=-3;j<=3;j++)m.box(-.447,y+j*.836,.116,1.606,.061,.123,granito,M.metal)
    carpinteria(m,puerta,base+1.178,.054,1.921,2.451,detalle)
    m.box(puerta,base+2.588,.407,2.314,.159,.867,hueso,M.marble)
  }else if(w>2.91){
    for(let j=0;j<3;j++)
      carpinteria(m,0,base+1.547+j*3.396,.049,1.336,1.629,detalle)
  }
}

// La puerta conserva la cota del vestíbulo en la Rambla. El último
// escalón baja al solado del patio, que ya cae hacia las canchas.
export function salidaAulas({m,city,x,y,z,a},b,nivel){
  const f=frente(contorno(b),10),origen=offset([f.x,f.z],puerta,0,f.yaw)
  const [u,v]=offset([0,0],origen[0]-x,origen[1]-z,-a)
  const p=(s,d)=>offset(origen,s,d,f.yaw)
  const ancho=2.633,meseta=1.287,fondo=3.448
  const pie=city.land.base(...p(0,fondo))+nivel-y
  const n=Math.max(2,Math.ceil(-pie/.174)),d=(fondo-meseta)/(n-1)
  m.at(pose(u,0,v,f.yaw-a),()=>{
    for(let i=0;i<n;i++){
      const alto=pie*i/n,t=i?meseta+(i-.5)*d:meseta/2,l=i?d:meseta
      m.box(0,(alto+pie)/2-.113,t,ancho,alto-pie+.226,l+.005,granito,M.ashlar)
      m.box(0,alto-.035,t,ancho+.017,.07,l+.021,hueso,M.marble)
      city.addStep(...p(0,t),ancho,l+.005,f.yaw,y+alto)
    }
    for(const s of [-1,1]){
      const lado=s*ancho*.5
      for(const t of [.121,meseta,(meseta+fondo)/2,fondo]){
        const alto=Math.min(0,(t-meseta)/(fondo-meseta)*pie)
        m.box(lado,alto+.369,t,.061,1.278,.061,verde,M.metal)
      }
      for(const r of [.49,.982]){
        m.tube([lado,r,.083],[lado,r,meseta],.037,.037,verde,M.metal,6)
        m.tube([lado,r,meseta],[lado,pie+r,fondo],.037,.037,verde,M.metal,6)
      }
      city.solid(...p(lado,fondo/2),.077,fondo,f.yaw,1.814)
    }
  })
}

export function patioTorre(m,l,h,detalle,color){
  const {i,w,low}=l
  if(i!==1 || w<7)return colegioLateral(m,l,h,detalle,color)
  const base=h-13.43
  paño(m,0,(low+h)/2,.018,w,h-low,ocre)
  for(const s of [-1,1]){
    for(let k=0;k<3;k++){
      const puerta=s>0 && k>0
      carpinteria(m,s*1.923,base+k*3.514+(puerta?1.092:1.482),.045,1.325,puerta?2.206:1.435,detalle)
    }
    const x=s*1.693
    ventana(m,x,base+11.639,.059,1.28,1.136,aluminio,vidrio,detalle)
    oculo(m,x,base+12.113,.124,.547,hueso,vidrio,detalle,true)
  }
  m.box(0,h-.164,.155,w,.173,.446,hueso,M.marble)
}

function galeria(m,w,low,h,detalle){
  const d=w/8,alto=(h-1.163)/3
  paño(m,0,(low+1.062)/2,.041,w,1.062-low,granito,M.ashlar)
  for(let k=0;k<8;k++){
    const x=(k-3.5)*d
    for(let i=0;i<2;i++){
      const y=alto*i
      paño(m,x,y+alto*.602,.024,d-.461,alto-.685,0x806c59,M.plaster)
      ventana(m,x,y+alto*.582,.049,d-.624,2.426,verde,vidrio,detalle,5,true)
      m.box(x,y+.553,.364,d-.228,1.196,.757,ocre,M.plaster)
      m.box(x,y+1.171,.358,d-.219,.132,.858,hueso,M.marble)
      if(detalle)m.box(x,y+1.435,.538,d-.251,.046,.069,verde,M.metal)
    }
    ventana(m,x,alto*2.612,.031,1.563,1.556,aluminio,vidrio,detalle)
    m.box(x-d/2+.116,alto+.453,.337,.383,2*alto+.903,.726,ocre,M.plaster)
  }
  for(let j=1;j<=2;j++)m.box(0,alto*j+.134,.377,w,.239,.872,hueso,M.marble)
  m.box(0,h-.215,.257,w,.296,.622,hueso,M.marble)
}

// La cubierta de dos aguas cruza la nave y la crujía que da a las
// pistas. Coinciden los aleros aunque la cota cambie entre los centros.
export function naveStella(city,{f},nave,ala){
  if(!nave || !ala || contorno(nave).length!==4 || contorno(ala).length!==4)return
  const alero=city.land.base(nave.cx,nave.cz)+13.194,cumbrera=2.786
  for(const b of [nave,ala]){
    const base=city.land.base(b.cx,b.cz),h=alero-base
    b.height=h+(b===nave?cumbrera:0)
    b.modelo=(m,b,city,detalle)=>{
      volumen(m,b,city,0xe3c7a6,l=>{
        l.wall()
        if(b===ala && l.i===0)galeria(m,l.w,l.low,h,detalle)
        else if(b===nave && l.i===2)colegioLateral(m,l,h,detalle,ocre)
        else if(l.i%2)m.box(0,h-.215,.106,l.w,.296,.261,hueso,M.marble)
      },h)
      if(b===nave)m.at(pose(f.x,base,f.z,f.yaw),()=>{
        dosAguas(m,-50.947,-12.969,-53.528,19.624,h,cumbrera,detalle,0xb7aa92,0xb2a490)
      })
      return true
    }
  }
}
