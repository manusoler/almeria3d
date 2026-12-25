import { M } from './mesh.js'
import { pose, TAU } from './math.js'
import { paño, arco, volumen, reja } from './levante-arquitectura.js'
import { aEscala } from './fincas.js'
import { acceso, campanario, columna, oculo, tejado } from './portadas.js'

const cal=0xfff7e6,sillar=0xe0c098,piedra=0xc39c71,oro=0xb68947,hierro=0x453832
const eje=2.697,ancho=13.207,altura=11.32

function roseton(m,x,y,detalle){
  oculo(m,x,y,.197,1.173,sillar,0x263942,detalle)
  if(!detalle)return
  const p=(a,r)=>[x+Math.cos(a)*r,y+Math.sin(a)*r,.294]
  const n=14
  for(let i=0;i<n;i++){
    const a=TAU*i/n,b=TAU*(i+1)/n
    const l=p(a,1.161),r=p(b,1.161),c=p((a+b)*.5,.567)
    m.tri(l,r,c,i%2?0xa35a3d:0x598396,M.window)
    for(const q of [l,r])m.tube(q,c,.023,.024,oro,M.metal,4)
    m.tube(c,p(a,.149),.02,.02,oro,M.metal,4)
  }
  oculo(m,x,y,.323,.224,oro,0xffd891,true)
}

// La curva del remate continúa por detrás de la portada. Las juntas de la
// cubierta y la albardilla comparten la misma sección en los dos planos.
function boveda(m,real,detalle){
  const n=detalle?24:12,d=real?28.72:21.82
  const p=(i,r,z)=>[eje+Math.cos(i*Math.PI/n)*(4.784+r),altura+Math.sin(i*Math.PI/n)*(4.366+r),z]
  paño(m,eje,altura-.103,.055,10.994,.206,cal)
  for(let i=0;i<n;i++){
    const l=p(i,.715,.055),r=p(i+1,.715,.055)
    const a=p(i,.19,-d),b=p(i+1,.19,-d)
    m.quad(p(i,.19,-.331),p(i+1,.19,-.331),b,a,0xae6449,M.tile,[i*.318,0,(i+1)*.318,d/3])
    m.tri(a,b,[eje,altura,-d],sillar,M.ashlar,[0,0,-1])
    m.tri(l,r,[eje,altura,.055],cal,M.plaster,[0,0,1])
    m.quad(l,r,p(i+1,.715,-.339),p(i,.715,-.339),piedra,M.ashlar)
    m.quad(p(i+1,.715,-.339),p(i,.715,-.339),p(i,0,-.339),p(i+1,0,-.339),sillar,M.ashlar)
    const cinta=(u,v,z,c)=>m.quad(p(i+1,u,z),p(i,u,z),p(i,v,z),p(i+1,v,z),c,M.ashlar)
    cinta(-.824,.692,.087,sillar)
    cinta(.539,.81,.188,piedra)
    if(detalle)cinta(-.992,-.786,.131,0xc3a17d)
  }
  for(const s of [-1,1]){
    const x=eje+s*5.211
    m.box(x,altura+.492,.041,2.184,1.207,.414,sillar,M.ashlar)
    for(const y of [altura-.16,altura+1.106])m.box(x,y,.124,2.524,.219,.558,piedra,M.marble)
    m.box(eje+s*6.168,altura*.489,.038,.897,altura*1.047,.179,sillar,M.ashlar)
    m.box(eje+s*6.122,altura-1.11,.107,1.123,.337,.487,piedra,M.marble)
  }
  roseton(m,eje,altura-.026,detalle)
}

function portada(m,detalle){
  // Piedra labrada, arco menor bajo el ojival y las dos hojas de madera.
  paño(m,0,3.291,.057,4.783,7.221,piedra,M.ashlar)
  for(const s of [-1,1]){
    const l=[s*2.519,6.389,.225],r=[0,8.059,.225]
    m.tri(l,r,[0,6.224,.225],sillar,M.ashlar,[0,0,1])
    m.tube(l,r,.164,.164,piedra,M.marble,6)
    columna(m,2.018*s,-.106,.266,6.58,.22,sillar,detalle)
    if(detalle){
      m.box(2.093*s,.782,.116,.637,1.824,.711,piedra,M.ashlar)
      const x=3.478*s
      m.box(x,4.521,.177,.16,.78,.26,hierro,M.metal)
      m.tube([x,4.325,.218],[x,4.033,.812],.037,.037,hierro,M.metal,6)
      for(const d of [-1,0,1]){
        m.tube([x,4.032,.812],[x+d*.383,4.207,.812],.024,.024,hierro,M.metal,5)
        m.post(x+d*.383,4.194,.813,.45,.118,0xffdc94,M.lamp,6,.159)
        m.post(x+d*.383,4.641,.813,.231,.193,hierro,M.metal,6,.031)
      }
    }
  }
  for(const [r,z,c] of [[1.52,.194,sillar],[1.365,.217,piedra]])arco(m,0,4.221,z,r,.212,c)
  acceso(m,0,-.076,.267,1.273,3.714,sillar,detalle,0x472d23)
  if(detalle)oculo(m,0,6.748,.276,.364,oro,0x906033,true)
}

export function santuario(m,b,city,detalle,puerta,s){
  return volumen(m,b,city,cal,({i,w,low,base,wall})=>{
    if(i===puerta){
      wall(-w/2,(eje-ancho/2)*s,low,b.height,sillar,M.ashlar)
      wall((eje-ancho/2)*s,w/2,low,b.height)
      aEscala(m,0,b.height-altura*s,0,s,()=>{
        boveda(m,city.survey,detalle)
        campanario(m,-6.61,altura,-3.265,4.575,cal,detalle,'cuadro')
        m.box(-6.683,altura-.145,.031,5.782,.319,.384,sillar,M.marble)
        paño(m,-6.622,8.103,.079,.851,2.17,0x312c29)
        oculo(m,-6.622,9.189,.085,.425,cal,0x312c29,detalle,true)
        m.box(-6.622,6.948,.11,1.261,.211,.377,piedra,M.marble)
        if(detalle)reja(m,-6.622,8.158,.113,.84,2.12,hierro)
        if(city.survey){
          tejado(m,20.222,altura,-17.046,17.711,6.105,1.881,detalle)
          tejado(m,-6.705,altura,-17.754,4.272,21.743,1.465,detalle)
        }
      })
      aEscala(m,eje*s,base,0,s,()=>portada(m,detalle))
      return
    }
    const lateral=city.survey?i>32:i===0
    const tono=lateral?sillar:cal
    wall(-w/2,w/2,low,b.height,tono,lateral?M.ashlar:M.plaster)
    if(w<1.278)return
    m.box(0,b.height-.232,.034,w+.086,.375,.182,piedra,M.marble)
    if(w<2.683)return
    const n=Math.max(1,Math.floor(w/4.2))
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      const h=b.height-(lateral?3.5:2.328)*s
      paño(m,u,h,.057,1.269*s,2.35*s,piedra,M.ashlar)
      paño(m,u,h,.083,.891*s,2.031*s,0x49403b)
      if(detalle){
        m.box(u,h-1.114*s,.088,1.447*s,.217*s,.363*s,cal,M.marble)
        reja(m,u,h,.104,.891*s,2.031*s,hierro)
        if(lateral && w>5.5)m.box(w*(j/n-.5)+.301,b.height*.5,.082,.578,b.height,.25,sillar,M.ashlar)
      }
    }
  },b.height,0xc9926a)
}
