import { exposicion, maniqui, vitrina } from './escaparate-moda.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

const crema=0xf6f0df,blanco=0xfffbf4,negro=0x26252a,verde=0x13573b
const lados=[-1,1],acero=0xc0b8ae,vidrio=0x36434a

// Las banderolas se leen en los dos sentidos del paseo, por debajo
// de los balcones y las lonas. Las fijaciones llegan hasta la pared.
export function banderola(m,x,y,w,h,color,linea,segunda,tinta=blanco){
  for(const s of lados)m.box(x,y+s*h*.341,.166,.057,.05,.355,negro,M.metal)
  const z=w*.5+.277
  m.box(x,y,z,.097,h,w,color,M.metal)
  for(const s of lados){
    letters(m,linea,[x+s*.059,y+.205*h,z],[0,-s],w-.075,h*.472,tinta)
    letters(m,segunda,[x+s*.059,y-.221*h,z],[0,-s],w-.087,h*.421,tinta)
  }
}

function hoja(m,x,w,h,c,detalle){
  paño(m,x,h*.5,.093,w,h,vidrio,M.glass)
  for(const s of lados)m.box(x+w*s*.5,h*.5,.166,.07,h,.2,c,M.metal)
  if(!detalle)return
  m.box(x,2.184,.174,w,.061,.172,c,M.metal)
  m.box(x+w*.384,1.116,.152,.04,.631,.117,acero,M.chrome)
  m.box(x,.076,.157,w,.104,.329,acero,M.marble)
}

export function regalos(m,t,w,h,detalle){
  const alto=h-.653,x=w*.5-1.785
  paño(m,0,h*.5-.231,.024,w,h+.473,blanco,M.marble)
  m.box(0,h-.326,.158,w,.656,.366,blanco,M.metal)
  letters(m,t.title,[0,h-.327,.355],[1,0],w-.832,.469,negro)
  hoja(m,x,1.12,alto,negro,detalle)
  for(const s of lados){
    const d=w/2-.748-x*s,u=x+s*(.552+d*.5)
    paño(m,u,alto*.5,.054,d,alto,crema,M.workshops,[s<0?.092:.61,.754,s<0?.522:.831,.995])
    vitrina(m,u,0,d,alto,detalle)
    if(!detalle)continue
    for(let i=0;i<2;i++){
      const y=.473+.497*i
      m.box(u,y,.178,d-.083,.042,.25,acero,M.metal)
      const n=Math.floor(d/.344)
      for(let j=0;j<n;j++){
        const a=u+(j+.5-n/2)*.319,k=(i+3*j)%4
        m.box(a,y+.145,.183,.263,.236,.192,[0xb14d44,0xd39849,0x317479,0xd387ae][k],M.cloth)
        m.box(a,y+.145,.285,.031,.236,.028,crema,M.cloth)
      }
    }
  }
  return true
}

export function puntRoma(m,t,w,h,detalle){
  const d=(w-2.85)/2,z=h-.628
  paño(m,0,h*.5-.193,.018,w,h+.432,0xcbbb9e,M.marble,[0,0,w/2.63,h/2])
  for(const s of lados){
    const x=(d/2+1.092)*s
    exposicion(m,x,d,z,s>0?5:8,detalle)
    vitrina(m,x,0,d,z,detalle)
    m.box(x,z+.297,.182,d+.149,.593,.377,negro,M.metal)
    letters(m,'PUNT ROMA',[x,z+.308,.382],[1,0],d-.443,.472,crema)
    hoja(m,s*.524,1.047,z,negro,detalle)
    if(detalle){
      banderola(m,(w/2-.292)*s,z+.219,.953,.82,negro,'PUNT','ROMA')
      for(const j of [-1,0,1])m.box(x+j*1.042,h-.071,.474,.214,.117,.37,acero,M.metal)
    }
  }
  return true
}

export function viajes(m,t,w,h,detalle){
  const d=w-1.678,x=-.739,z=h-.753
  paño(m,0,h*.5-.222,.017,w,h+.45,0xd6c6b3,M.marble)
  paño(m,x,z/2,.051,d,z,crema,M.services,[.08,.753,.889,.995])
  m.box(0,h-.361,.134,w,.718,.281,verde,M.metal)
  letters(m,'VIAJES',[0,h-.228,.286],[1,0],1.466,.285,crema)
  letters(m,'EL CORTE INGLÉS',[0,h-.508,.286],[1,0],w-.241,.339,blanco)
  hoja(m,d/2+.033,1.365,z,verde,detalle)
  if(detalle){
    banderola(m,w/2-.233,h-.389,1.038,.67,verde,'VIAJES','EL CORTE INGLÉS')
    for(let i=0;i<3;i++){
      const u=x+(i-1)*.745
      for(const s of lados)m.box(u+.278*s,z*.5,.176,.017,z,.018,acero,M.metal)
      for(let j=0;j<2;j++){
        const y=.971+j*.646
        m.box(u,y,.193,.657,.544,.037,blanco,M.metal)
        paño(m,u,y+.064,.22,.577,.33,[0x81b3cb,0xe0b476,0x83aea0][(i+j)%3])
        paño(m,u,y-.158,.22,.496,.046,verde)
      }
    }
    m.box(x,.115,.118,d,.182,.236,negro,M.marble)
  }
  return true
}

// Tres casillas en el dintel y en la banderola visible desde el Paseo.
export function misako(m,t,w,h,detalle){
  const z=h-.703,d=(w-1.446)/2
  paño(m,0,h*.5-.231,.026,w,h+.479,negro,M.metal)
  m.box(0,z+.347,.121,w,.708,.256,crema,M.marble)
  const l=w/2-.117
  if(detalle){
    m.box(l,z+.286,.577,.112,1.178,.481,negro,M.metal)
    for(const s of lados)m.box(l,z+.286+s*.441,.171,.067,.053,.364,negro,M.metal)
  }
  for(const [i,n] of ['MI','SA','KO'].entries()){
    const x=(i-1)*.579
    m.box(x,z+.345,.282,.543,.531,.054,negro,M.metal)
    letters(m,n,[x,z+.341,.318],[1,0],.415,.282,blanco)
    if(detalle)for(const s of lados){
      const y=z+.286-(i-1)*.354
      m.box(l+s*.059,y,.577,.012,.305,.315,crema,M.metal)
      letters(m,n,[l+s*.076,y,.577],[0,-s],.269,.207,negro)
    }
  }
  hoja(m,0,1.359,z,negro,detalle)
  const colores=[0x752428,0x956442,0x243b4c,0x977446,0x3c4740,0xcb8984,negro,0xb45639]
  for(const s of lados){
    const u=s*(d/2+.712)
    paño(m,u,z/2,.039,d-.1,z,0xb4a38f,M.showcase,[.248,.255,.588,.492])
    vitrina(m,u,0,d-.07,z,detalle)
    if(!detalle)continue
    for(let i=0;i<2;i++){
      const y=.47+.858*i
      m.box(u,y-.036,.186,d-.205,.077,.297,crema,M.marble)
      for(const k of lados){
        const x=u+k*.341,c=colores[(s>0?4:0)+2*i+(k>0?1:0)]
        m.loft([[y,.188,.064,x,.192],[y+.056,.228,.105,x,.192],
          [y+.292,.211,.085,x,.192],[y+.34,.127,.053,x,.192]],c,M.leather,8)
        m.box(x,y+.195,.284,.091,.043,.039,0xb28e55,M.chrome)
        const p=j=>[x+.133*Math.cos(j*Math.PI/5),y+.311+.179*Math.sin(j*Math.PI/5),.193]
        for(let j=0;j<5;j++)m.tube(p(j),p(j+1),.012,.012,c,M.leather,4,false)
      }
    }
  }
  return true
}

export function williot(m,t,w,h,detalle){
  const d=w-1.697,x=-.726,z=h-.723
  paño(m,0,h*.5-.214,.012,w,h+.45,crema,M.marble)
  paño(m,x,z*.5,.034,d,z,0xdac6af,M.showcase,[.105,.255,.744,.495])
  m.box(0,h-.34,.193,w,.716,.401,crema,M.marble)
  letters(m,t.title,[0,h-.35,.409],[1,0],3.006,.595,0xba873d)
  hoja(m,d*.5+.078,1.389,z,0x604439,detalle)
  vitrina(m,x,0,d,z,detalle)
  if(detalle){
    for(const s of lados){
      const u=x+s*d*.293
      maniqui(m,u,s===1?3:6,s===1?0x284456:0xe9d9b7,s===1?0xb8a889:0x303b50)
      m.box(u,z-.123,.191,.421,.067,.117,0xffe6b3,M.lamp)
    }
    // Camisas plegadas entre los dos conjuntos de caballero.
    m.box(x,.464,.185,.887,.767,.286,0x956c49,M.iroko)
    for(let i=0;i<4;i++)m.box(x,.89+.073*i,.186,.654,.07,.29,[0x384766,blanco,0x78a4bb,crema][i],M.cloth)
    for(const s of lados)m.box(w*.49*s,z*.5,.164,.122,z,.357,crema,M.marble)
  }
  return true
}
