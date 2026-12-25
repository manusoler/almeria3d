import { M, UP, tint } from './mesh.js'
import { clamp, offset, pose } from './math.js'
import { flag } from './brisa.js'
import { edificio } from './fincas.js'
import { volumen } from './levante-arquitectura.js'
import { panel } from './viviendas.js'
import { letrero } from './zapillo-barrio-escaparates.js'
import { plaza, solado } from './plazas.js'
import { vistaBarrio } from './vistas-barrio.js'

const origen=[-1402.45,553.64,-.557]
const p=(u,v)=>offset(origen,u,v,origen[2])
const corten=0x532e2a,cobre=0x5c3732,granito=0xbe9982,hormigon=0xe7d2b7
const perfil=0x485453,antracita=0x292d2f,acero=0xb3b6b0,agua=0x4c7f87
const alto=.641

// Las dos fachadas largas comparten montantes de acero y antepechos de
// vidrio. A mediodía hay además una segunda piel de lamas horizontales.
function cortina(m,l,r,h,sur,detalle){
  const w=r-l,x=(l+r)/2,y=sur?1.347:.762
  const n=Math.max(2,Math.round(w/1.526)),paso=w/n
  panel(m,x,y,.044,w,h-y-.124,agua,M.glass)
  for(let i=0;i<6;i++){
    const pie=y+(h-y-.124)*i/6
    panel(m,x,pie,.084,w,i===2?.153:.057,antracita,M.metal)
    if(detalle && (i===1 || i===3)){
      for(let j=0;j<n;j++){
        if((2*j+i)%7<4)continue
        const tono=(j+i)%2?0x354757:0x7d8f8b
        panel(m,l+(j+.5)*paso,pie+.061,.067,paso-.109,(h-y-.124)/6-.064,tono,M.window)
      }
    }
  }
  for(let i=0;i<=n;i++){
    const u=l+paso*i
    panel(m,u,y,.09,.058,h-y-.118,perfil,M.metal)
    if(!detalle || (sur && i%2 && i!==n))continue
    const v=sur?.826:.697
    m.box(u,h-.127,v*.5,.073,.085,v,acero,M.metal)
    if(sur){
      for(const t of [2.192,4.637])m.box(u,t,.411,.059,.089,.753,acero,M.metal)
      m.box(u,(h+y)*.5,.761,.071,h-y,.094,acero,M.metal)
    }
  }
  m.box(x,h-.115,.334,w+.074,.076,.747,acero,M.metal)
  if(sur){
    for(let i=0;i<9;i++){
      const z=1.595+(h-1.976)*i/8
      if(detalle)m.box(x,z,.876,w,.082,.241,0xaa8459,M.metal)
      else panel(m,x,z,.894,w,.098,0xa57c58,M.metal)
    }
  }
}

function despacho(m,l,r,h,detalle){
  const w=r-l,x=(l+r)*.5
  panel(m,x,.827,.029,w,.797,0x829695,M.window)
  panel(m,x,1.63,.036,w,h-1.63,hormigon,M.plaster)
  const ancho=Math.min(3.627,w*.337)
  for(const pie of [2.23,4.712]){
    const u=x+w*.05
    panel(m,u,pie,.057,ancho+.129,.838,0xa17956)
    panel(m,u,pie+.067,.075,ancho,.714,0x455664,M.window)
    if(detalle){
      for(const t of [-1,0,1])panel(m,u+t*ancho*.253,pie+.067,.094,.047,.714,acero,M.metal)
      m.box(u,pie+.024,.079,ancho+.194,.072,.149,0xb59b81,M.marble)
    }
  }
  if(!detalle)return
  for(let j=1;j<=4;j++)panel(m,x,1.631+j*.979,.043,w,.016,0xb19c85)
  for(const s of [-1,1])panel(m,x+s*w*.301,1.63,.044,.019,h-1.65,0xaf9e88)
}

function chapas(m,l,r,h,i,detalle){
  const y=1.038,w=r-l,n=Math.max(1,Math.round(w/1.334))
  panel(m,(l+r)*.5,y,.023,w,h-y,corten,M.metal)
  if(detalle){
    const t=w/n,d=(h-y)/7
    for(let j=0;j<n;j++){
      for(let k=0;k<7;k++){
        const c=tint((j+k)%5?corten:cobre,.889+((j*7+k*5+4)%11)*.017)
        panel(m,l+t*(j+.5),y+k*d,.038,t-.028,d-.026,c,M.metal)
      }
    }
    m.box((l+r)*.5,y,.029,w,.153,.134,antracita,M.metal)
  }
  if(i===8)return
  const huecos=i===9?10:i===0?6:2
  for(let j=0;j<huecos;j++){
    const u=l+w*((j+.5)/huecos*.783+.121)
    const ancho=w/huecos*.552
    panel(m,u,h-2.597,.062,ancho,.551,0x181b1e,M.metal)
    if(detalle)for(let k=1;k<5;k++)panel(m,u,h-2.594+k*.107,.083,ancho,.021,perfil,M.metal)
  }
}

function placas(m,x,h,detalle){
  panel(m,x,.526,.052,3.073,h-.584,hormigon,M.marble)
  panel(m,x,1.568,.083,2.369,.442,0xe1ad49,M.metal)
  letrero(m,'CASA DEL MAR',x,2.281,.104,2.603,.407,antracita)
  if(!detalle)return
  letrero(m,'INSTITUTO SOCIAL',x,1.877,.102,2.114,.176,antracita)
  letrero(m,'DE LA MARINA',x,1.713,.102,1.862,.176,antracita)
  for(const s of [-1,1]){
    m.at(pose(x+s*.344,2.941,.091,1.76-s*.368),()=>{
      m.tube([0,0,0],[.781,2.141,0],.024,.016,acero,M.metal,6)
      m.at(pose(.741,2.048,.021,0,0,-.483),()=>{
        const colores=s<0?[0x1d7a55,0xf6ebdf,0x1d7a55]:[0xbe242a,0xffcb38,0xbe242a]
        flag(m,0,0,0,.864,.674,colores,{stripe:s<0?1/3:.25})
      })
    })
  }
}

function vestibulo(m,l,r,h,detalle){
  const x=(l+r)*.5,w=r-l
  panel(m,x,alto,.052,w,h-alto-.749,antracita,M.metal)
  for(const s of [-1,1]){
    panel(m,x+s*w*.247,alto+.048,.075,w*.465,h-alto-.891,0x254655,M.window)
    if(detalle){
      panel(m,x+s*.681,alto+.062,.086,1.271,2.375,0x192f3e,M.glass)
      panel(m,x+s*.131,alto+.847,.103,.057,.62,acero,M.metal)
      panel(m,x+s*1.351,alto,.098,.053,2.379,acero,M.metal)
      panel(m,x+s*.685,alto+1.452,.116,1.268,.091,0xd3c895)
      m.tube([x+s*.131,alto+.852,.151],[x+s*.131,alto+1.421,.151],.026,.026,acero,M.metal,6)
      for(const pie of [.883,1.386]){
        m.tube([x+s*.131,alto+pie,.083],[x+s*.131,alto+pie,.151],.021,.021,acero,M.metal,5,false)
      }
    }
  }
  m.box(x,alto+2.466,.087,w,.162,.189,antracita,M.metal)
  m.box(x,h-.384,.183,w,.768,.416,corten,M.metal)
}

function instituto(m,b,city,detalle){
  const h=b.height
  return volumen(m,b,city,corten,({i,w,low,wall})=>{
    const l=-w*.5,r=w*.5
    wall(l,r,low,h,i===0 || i>=7?antracita:granito,i===0 || i>=7?M.metal:M.ashlar)
    if(i===0){
      chapas(m,l,r-5.342,h,i,detalle)
      vestibulo(m,r-5.342,r,h,detalle)
    }else if(i===1){
      placas(m,l+1.547,h,detalle)
      cortina(m,l+3.094,r,h,false,detalle)
    }else if(i===2 || i===6)cortina(m,l,r,h,false,detalle)
    else if(i===3){
      cortina(m,l,r-10.716,h,true,detalle)
      despacho(m,r-10.716,r,h,detalle)
    }else if(i===4 || i===5)despacho(m,l,r,h,detalle)
    else chapas(m,l,r,h,i,detalle)
  },h,0xbaa99a)
}

// Remates inclinados en el lateral que da a la calzada. Se puede
// subir también por el barrido largo desde el testero de acero.
function peldaños({m,city,a,y}){
  const norte=-10.638,sur=-.948,corte=-5.625,lado=-1.958
  const franja=[norte,corte,lado,sur]
  for(let i=0;i<4;i++){
    const l=-6.46+i*.436,r=i===3?-2.729:l+.436
    const x=(l+r)/2,z=(norte+sur)/2
    const suelo=(v,n)=>.033+n*(alto-.033)/4*clamp(Math.min((v-norte)/(corte-norte),(sur-v)/(sur-lado)),0,1)
    const q=(u,v,n)=>[u,suelo(v,n),v]
    for(let k=0;k<3;k++){
      const u=franja[k],v=franja[k+1]
      m.quad(q(l,v,i+1),q(r,v,i+1),q(r,u,i+1),q(l,u,i+1),
        k===1?0xe2cbae:0xcaab8e,M.marble,undefined,UP)
      if(k>0)m.tri(q(l,u,i),q(l,u,i+1),q(l,v,i+1),granito,M.marble,[-1,0,0])
      if(k<2)m.tri(q(l,v,i),q(l,u,i),q(l,v,i+1),granito,M.marble,[-1,0,0])
    }
    city.addStep(...p(x,z),r-l+.001,sur-norte,a,y,(_,v)=>suelo(z+v,i+1))
  }
}

function pasamanos({m,rect}){
  const z=-1.582
  for(const [x,h] of [[-6.426,.154],[-5.119,.621],[-3.359,.621]]){
    m.post(x,.026,z,.927+h,.033,acero,M.metal,6)
  }
  for(const d of [.487,.944]){
    m.tube([-6.426,d+.154,z],[-5.119,d+.621,z],.029,.029,acero,M.metal,6)
    m.tube([-5.119,d+.621,z],[-3.359,d+.621,z],.029,.029,acero,M.metal,6)
  }
  rect(-4.893,z,3.126,.067,1.593)
}

function acceso(site){
  const borde=[[-28.743,-.261],[-28.548,-3.326],[-17.494,-4.657],[-13.253,-6.04],
    [-9.796,-8.382],[-6.627,-13.707],[-2.243,-14.621],[-2.248,-.238]]
  solado(site,borde,0xd6c6b7,M.paving,.033)
  peldaños(site)
  pasamanos(site)
}

export function casaDelMar(world){
  const {city}=world
  if(!city.survey)return
  const b=edificio(city,{nombre:'Casa del Mar',real:[-1402.45,553.64,0],dibuja:instituto})
  if(!b)return
  plaza(world,{real:origen},acceso,31,202)
  vistaBarrio(city,'Pescadería',{key:'Marinos',description:'Casa del Mar del puerto pesquero',
    access:p(-13.247,-15.833),face:p(-4.937,-2.631),pitch:-.113,hour:16.55,
    carAccess:p(-8.977,-20.71)})
}
