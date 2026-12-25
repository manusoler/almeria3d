import { M, tint } from './mesh.js'
import { pose, TAU } from './math.js'
import { panel, diamondRail } from './viviendas.js'
import { forecourt } from './forecourt.js'
import { settleGarden } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { parcela, frente, volumen, reja, maceta } from './levante-arquitectura.js'

const crema=0xf5eddb,arena=0xceb08a,caliza=0xe6d7bd,marfil=0xfff5dd,madera=0x583429
const hierro=0x343638,azul=0x31647a

// Banda de azulejos que sube por encima de los arcos. Se trazan las
// rombetas con el mismo paso en los tramos rectos y en las enjutas.
function azulejo(m,a,b){
  const [x,y,z]=a,[u,v]=b,dx=u-x,dy=v-y,k=.068/Math.hypot(dx,dy)
  const p=(t,s)=>[x+t*dx-s*dy*k,y+t*dy+s*dx*k,z]
  m.quad(p(0,-1),p(1,-1),p(1,1),p(0,1),marfil,M.marble)
  m.quad(p(.04,0),p(.5,-.87),p(.96,0),p(.5,.87),azul)
}

function vano(m,x,y,w,h,curva,detail,entrada=false){
  const r=w*.5,cy=y+h,wood=0x684636
  panel(m,x,y,.048,w,h+.025,madera,M.iroko)
  const n=entrada?4:2
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    panel(m,u,y+.13,.066,w/n-.113,h-.216,i%2?0x4a5355:0x45515e,M.window)
    panel(m,u,y+h-.614,.072,w/n,.078,wood)
    if(detail && entrada){
      for(let j=0;j<4;j++)diamondRail(m,u,y+.113+j*.418,.09,w/n-.097,.409,0x775743)
      panel(m,u,y+.048,.098,w/n-.04,.35,madera,M.iroko)
    }
  }
  for(const s of [-1,1]){
    m.box(x+(r+.086)*s,y+h*.5,.078,.177,h,.144,caliza,M.plaster)
    if(detail)m.box(x+s*(r+.048),y+h/2,.132,.055,h,.091,arena,M.marble)
  }
  if(!curva){
    m.box(x,cy+.107,.113,w+.437,.221,.214,arena,M.plaster)
    m.box(x,cy+.238,.158,w+.63,.094,.344,caliza,M.marble)
    if(detail)for(const s of [-1,1])m.box(x+s*(r+.05),cy-.051,.151,.117,.244,.191,arena,M.marble)
    return
  }
  const pasos=detail?Math.max(9,Math.ceil(w*6)):7
  const p=(i,t,z)=>[x+(r+t)*Math.cos(i*Math.PI/pasos),cy+(curva+t)*Math.sin(i*Math.PI/pasos),z]
  for(let i=0;i<pasos;i++){
    m.tri([x,cy,.048],p(i,0,.048),p(i+1,0,.048),madera,M.iroko)
    m.tri([x,cy,.067],p(i,-.08,.067),p(i+1,-.08,.067),0x445057,M.window)
    m.quad(p(i+1,0,.15),p(i,0,.15),p(i,.189,.15),p(i+1,.189,.15),i%4?caliza:0xddc599,M.marble)
    m.quad(p(i,0,.15),p(i+1,0,.15),p(i+1,0,.047),p(i,0,.047),arena,M.plaster)
    if(detail && y<3)azulejo(m,p(i+1,.097,.171),p(i,.097,.171))
  }
  if(detail){
    for(let i=1;i<n;i++){
      const u=x+w*(i/n-.5),rise=Math.sqrt(1-(2*i/n-1)**2)
      panel(m,u,cy,.075,.061,curva*rise,madera)
    }
    panel(m,x,cy-.035,.095,w,.07,madera)
  }
}

function balcon(m,width,detail){
  const y=6.028
  m.box(0,y-.197,.723,width-.323,.236,1.565,arena,M.marble)
  m.box(0,y-.045,.763,width,.146,1.644,caliza,M.marble)
  m.box(0,y+.059,.763,width+.057,.083,1.719,marfil,M.marble)
  if(detail){
    m.floor(0,y+.106,.769,width-.146,1.41,0xdeb995,M.tile)
    diamondRail(m,0,y+.113,1.568,width-.076,.802,hierro)
    for(const s of [-1,1]){
      m.at(pose(s*(width*.5-.045),y+.113,.784,Math.PI*.5),()=>diamondRail(m,0,0,0,1.556,.802,hierro))
    }
    for(let i=0;i<=24;i++)panel(m,(i/24-.5)*(width-.121),y+.149,1.574,.023,.738,hierro)
  }
  m.box(0,y+.922,1.574,width,.081,.099,hierro,M.metal)
  for(const s of [-1,1]){
    m.box(s*(width*.5-.045),y+.915,.792,.084,.085,1.57,hierro,M.metal)
    for(const d of [.307,.406]){
      const x=s*width*d
      m.box(x,y-.473,.57,.204,.364,1.184,arena,M.marble)
      if(!detail)continue
      m.box(x,y-.724,.233,.173,.428,.495,0xc3a17c,M.marble)
      m.tube([x,y-1.071,.083],[x,y-.478,1.15],.063,.127,caliza,M.marble,7)
      m.ellipsoid(x,y-.619,.991,.123,.127,.144,0xe6c79c,M.marble,7,4)
    }
  }
}

function villa(m,b,city,detail){
  const altura=9.859
  volumen(m,b,city,crema,({i,w,wall,low})=>{
    wall()
    panel(m,0,low,.012,w,2.053-low,0xd1bb9c,M.ashlar,[0,0,w/3,(2.053-low)/3])
    for(const [y,h,v,c] of [[2.03,.168,.267,arena],[2.133,.06,.298,caliza],[5.751,.136,.187,arena],
      [6.369,.091,.156,arena],[9.263,.132,.189,arena],[9.665,.203,.541,arena],[9.821,.153,.633,caliza]]){
      if(detail || h>.139)m.box(0,y,.033,w+.093,h,v,c,M.plaster)
    }
    if(detail){
      for(let k=0;k<Math.floor(w/.416);k++)m.box((k+.5)*.416-w*.5,9.444,.167,.103,.288,.327,0xd5b98f,M.marble)
      panel(m,0,4.004,.016,w,.199,arena,M.plaster)
      for(let k=0,n=Math.round(w/.189);k<n;k++)azulejo(m,[(k/n-.5)*w,4.1,.024],[((k+1)/n-.5)*w,4.1,.024])
    }
    if(i===5){
      vano(m,0,2.087,2.536,2.013,1.021,detail,true)
      for(const s of [-1,1]){
        vano(m,s*3.426,2.136,.986,1.964,.538,detail)
        vano(m,s*3.426,6.389,1.012,1.957,0,detail)
      }
      for(const k of [-1,0,1])vano(m,k*1.064,6.162,.818,1.898,.457,detail)
      balcon(m,5.27,detail)
      return
    }
    if(w<2.901)return
    const n=w>10?5:Math.max(1,Math.floor(w/2.5))
    for(let j=0;j<n;j++){
      const x=((j+.5)/n-.5)*w
      panel(m,x,.49,.038,1,.877,0x47352c)
      if(detail)reja(m,x,.928,.067,1,.874,hierro)
      vano(m,x,2.23,1.004,1.87,.551,detail)
      vano(m,x,6.368,1.021,1.932,j>0 && j<n-1?.536:0,detail)
      if(detail)for(const s of [-1,1]){
        m.box(x+s*.693,7.36,.117,.246,2.016,.098,0x5e6a5a,M.shutter)
        m.box(x+s*.679,2.124,.244,.078,.396,.443,arena,M.plaster)
      }
    }
    if(w>12)balcon(m,6.751,detail)
    else if(w>3){
      m.box(0,10.052,.07,w+.071,.466,.226,caliza,M.plaster)
      if(detail)for(const s of [-1,1]){
        m.post(s*(w/2-.133),10.216,.066,.474,.106,arena,M.marble)
        m.ellipsoid(s*(w/2-.133),10.716,.066,.152,.168,.152,caliza,M.marble,8,4)
      }
    }
  },altura,0xc29d7c)
  const y=city.land.base(b.cx,b.cz)
  // Los dos miradores ochavados asoman por encima del pretil posterior.
  for(const [x,z,r] of [[-54.5,-1034.37,2.192],[-40.42,-1024.116,1.948]]){
    m.post(x,y+9.668,z,2.539,r,crema,M.plaster,8)
    m.post(x,y+11.95,z,.183,r+.221,arena,M.plaster,8)
    m.post(x,y+12.178,z,.158,r+.268,caliza,M.marble,8)
    for(let i=0;i<8;i++)m.at(pose(x,y,z,TAU*(i+.5)/8),()=>{
      panel(m,0,10.443,r*.926,.308,.783,0x987551)
      panel(m,0,10.551,r*.934,.143,.608,0x49392f)
      if(detail)for(const s of [-1,0,1])m.box(s*.419,11.86,r*.971,.106,.293,.276,arena,M.marble)
    })
  }
  return true
}

function escalinata({m,city,p,y,a,rect,soffit}){
  // Dos tiros en L bajan desde el rellano central. Cada peldaño comparte
  // su cota con el suelo físico, incluidos los descansillos de los giros.
  const escalon=(x,z,w,d,h)=>{
    m.box(x,h*.5-.138,z,w,h+.268,d,0xcab596,M.ashlar)
    m.box(x,h-.026,z,w+.023,.052,d+.023,caliza,M.marble)
    city.addStep(...p(x,z),w,d,a,y+h)
  }
  const balaustre=(x,h,z)=>{
    m.post(x,h,z,.226,.069,arena,M.marble,6,.037)
    m.post(x,h+.226,z,.178,.095,caliza,M.marble,6,.053)
    m.post(x,h+.404,z,.298,.047,caliza,M.marble,6,.069)
    m.post(x,h+.692,z,.068,.084,arena,M.marble,6)
  }
  const remate=(x,h,z)=>{
    m.box(x,h+.372,z,.289,.822,.289,caliza,M.marble)
    m.box(x,h+.769,z,.361,.081,.359,arena,M.marble)
    m.post(x,h+.815,z,.226,.079,caliza,M.marble,8,.154)
    m.post(x,h+1.037,z,.077,.139,arena,M.marble,8)
    for(const s of [-1,0,1])m.tube([x,h+.989,z],[x+.164*s,h+1.211,z+s*.068],.047,.07,caliza,M.marble,5)
  }
  const cima=2.087
  escalon(0,1.23,2.833,2.46,cima)
  for(const s of [-1,1]){
    escalon(3.683*s,1.693,1.335,1.538,.992)
    for(let j=0;j<6;j++){
      escalon((1.55+j*.267)*s,1.693,.268,1.538,cima-(j+1)*.1564)
      escalon(3.683*s,2.613+j*.305,1.335,.306,.835-j*.1564)
    }
    rect(s*2.176,2.457,1.602,.118,2.782)
    rect(s*2.984,3.376,.124,1.86,1.895)
    rect(s*4.394,2.612,.093,3.383,1.895)
    rect(s*2.824,.914,3.183,.087,2.782)
    rect(s*1.615,.459,.386,.933,2.1)
    m.tube([s*1.366,2.845,2.447],[s*3.009,1.751,2.447],.093,.093,caliza,M.marble,8)
    for(const x of [3.012,4.339]){
      m.tube([s*x,1.751,2.447],[s*x,.817,4.286],.093,.093,caliza,M.marble,8)
      remate(x*s,.061,4.278)
      remate(x*s,.996,2.447)
      for(let j=0;j<6;j++)balaustre(s*x,.835-j*.1564,2.613+j*.305)
    }
    for(let j=0;j<6;j++){
      balaustre(s*(1.55+j*.267),cima-(j+1)*.1564,2.447)
      balaustre(s*(.119+j*.201),cima,2.447)
    }
    remate(1.364*s,cima,2.447)
  }
  m.box(0,cima+.765,2.447,2.707,.082,.177,caliza,M.marble)
  m.box(0,cima+.054,2.447,2.707,.105,.177,arena,M.marble)
  rect(0,2.447,2.735,.129,2.882)
  soffit(0,.778,5.299,1.625,5.732)
  m.at(pose(0,0,2.456,0),()=>vano(m,0,-.139,2.106,.738,.808,true))
}

export function villaCecilia(world){
  const {city}=world,b=parcela(city,-51.31,-1023.64,'Cortijo Fischer')
  if(!b || b.points.length!==19)return
  b.modelo=villa
  b.height=12.336
  const {x,z,yaw}=frente(b.points,5),first=city.streetProps.length
  const {p}=forecourt(world,[x,z,yaw],site=>{
    const {m,tree,patch,at,prop}=site
    patch(0,9.26,16.722,11.583,0xe7d5b9,M.paving)
    patch(0,17.33,6.6,6.536,0xe6d8c0,M.paving)
    for(const s of [-1,1]){
      patch(s*3.268,12.58,.129,15.78,0xb68765,M.plaster,-.045)
      patch(s*6.451,9.79,3.28,8.838,0x739046,M.grass,-.042)
      for(const v of [6.133,12.979])tree(s*6.35,v,'palm',s>0?9.37:8.83)
      for(const v of [4.753,14.585]){
        at(s*4.648,v,0,()=>maceta(m,0,-.131,0,.392,0xcf4154))
        prop(s*4.648,v,.33,.79)
      }
      for(const v of [8.14,9.174,10.203,11.247])at(s*5.378,v,0,()=>{
        m.ellipsoid(0,.108,0,.621,.437,.676,0x56813c,M.grass,8,4)
        for(let i=0;i<5;i++)m.ellipsoid(.352*Math.sin(i*2.41),.447,.333*Math.cos(i*2.41),
          .119,.089,.129,tint(0xee6980,.802+i*.106),M.plaster,5,3)
      })
    }
    tree(10.926,9.86,'tree',6.932)
    tree(10.288,2.571,'palm',8.9)
    escalinata(site)
  },25,330)
  settleGarden(city,first)
  vistaBarrio(city,'Plaza de Toros',{key:'VillaCecilia',description:'Cortijo Fischer · Villa Cecilia',
    access:p(2.93,16.874),carAccess:[-70.74,-1000.96],face:p(0,0),pitch:-.188,hour:15.5})
}
