import { M } from './mesh.js'
import { pose } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { entryFrame, glazing, grey } from './academic.js'
import { boulder } from './coast.js'
import { agave } from './nature.js'
import { contorno, frente, libre, paño, parcela, volumen } from './levante-arquitectura.js'
import { cal, crema, mata, olmo } from './levante-jardin.js'
import { esparto } from './levante-cite.js'
import { pabellonLocal, paseoCampus } from './levante-campus-local.js'
import { surface } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const paneles=0xe6e1d7,cemento=0xcfc2ae,verde=0x187470,marron=0x482f23,aluminio=0xe1e0d9

function chapa(m,u,y,z,w,h,detail){
  paño(m,u,y,z,w,h,paneles,M.siding,[0,0,w/4,h/3.78])
  if(!detail)return
  const n=Math.ceil(w/.267)
  for(let i=0;i<n;i++){
    const x=u+((i+.5)/n-.5)*w
    m.quad([x-.056,y-h/2,z],[x+.026,y-h/2,z+.048],[x+.026,y+h/2,z+.048],[x-.056,y+h/2,z],
      0xd3cfc6,M.metal)
  }
}

function pabellon(m,b,city,detail){
  return volumen(m,b,city,paneles,({i,w,base,wall})=>{
    wall()
    const alto=b.height
    const principal=i===3
    if(principal){
      m.at(pose(0,base,.053),()=>glazing(m,w-.291,3.713,12,0,grey,0x35464a,true))
      m.at(pose(-.382,base,.121),()=>entryFrame(m,4.569,3.14,grey))
      m.box(0,base+3.74,.293,w,.194,.874,cemento,M.plaster)
      chapa(m,0,(alto+base+3.827)/2,.081,w,alto-base-3.827,detail)
    }else{
      const ancho=i===1?w:w*.664,x=i===1?0:(w-ancho)*.5*(i===0?1:-1)
      chapa(m,x,(alto+base+.612)/2,.073,ancho,alto-base-.612,detail)
      if(i!==1){
        const u=(i===0?-1:1)*ancho*.5
        m.at(pose(u,base,.084),()=>glazing(m,w-ancho-.016,3.664,8,.135,grey))
        paño(m,u,alto-1.654,.072,w-ancho,1.46,0x3e555a,M.window)
        if(detail)for(let k=-3;k<=3;k++)m.box(u+k*1.52,alto-1.654,.111,.093,1.462,.1,cal,M.metal)
      }
    }
    m.box(0,alto-.093,.087,w+.122,.269,.274,paneles,M.plaster)
  },b.height,0xefdfc7)
}

// Los tres trazos de hormigón son visibles por ambas caras, incluso al
// pasar por detrás de las letras desde la galería del pabellón.
function iniciales(m){
  m.box(0,.042,0,3.523,.359,.617,cal,M.plaster)
  letters(m,'UNIVERSIDAD DE ALMERÍA',[0,.127,.319],[1,0],3.045,.141,0x9b816b)
  const tramo=(a,b,c,d)=>{
    const p=(q,t)=>[q[0],q[1],t*.136]
    for(const s of [-1,1])m.quad(p(a,s),p(b,s),p(c,s),p(d,s),cal,M.plaster,undefined,[0,0,s])
    for(const [u,v] of [[a,b],[d,c]])m.quad(p(u,-1),p(v,-1),p(v,1),p(u,1),cal,M.plaster)
  }
  const arco=(x,y,r,k,a,b)=>{
    const pt=(t,d)=>[x+d*Math.cos(t),y+d*k*Math.sin(t)]
    for(let i=0;i<16;i++){
      const u=a+(b-a)*i/16,v=u+(b-a)/16
      tramo(pt(u,r),pt(v,r),pt(v,r-.228),pt(u,r-.228))
    }
  }
  arco(-.983,.694,.478,1,Math.PI,2*Math.PI)
  for(const s of [-1,1])m.box(-.983+s*.364,.985,0,.228,.584,.272,cal,M.plaster)
  m.box(-.619,.453,0,.228,.436,.272,cal,M.plaster)
  arco(.206,.601,.483,.778,.1,Math.PI*2+.1)
  arco(.206,.901,.483,.777,0,Math.PI)
  m.box(.575,.564,0,.229,.691,.272,cal,M.plaster)
  m.box(1.111,.958,0,.261,1.518,.272,cal,M.plaster)
}

function cartel(m){
  m.box(0,2.553,0,4.057,6.611,.176,cal,M.plaster)
  chapa(m,0,2.811,.097,4.046,6.096,true)
  letters(m,'PH',[-.27,4.169,.205],[1,0],1.111,.834,marron)
  letters(m,'N',[.663,4.169,.205],[1,0],.655,.834,verde)
  for(const s of [-1,1]){
    m.box(s*1.257,4.311,.198,.104,1.326,.148,marron,M.metal)
    m.box(0,4.298+s*.867,.205,2.646,.107,.164,marron,M.metal)
  }
  letters(m,'PABELLÓN DE',[0,2.988,.214],[1,0],2.549,.317,marron)
  letters(m,'HISTORIA',[0,2.405,.214],[1,0],3.213,.522,marron)
  letters(m,'NATURAL',[0,1.747,.214],[1,0],3.212,.571,verde)
}

function plantas(site,u,v,i){
  const {m,p,a,city,rng,at}=site
  if(!libre(city,...p(u,v),2.434,2.44,a))return
  site.patch(u,v,2.482,2.482,0xc59865,M.dirt,.027)
  at(u,v,0,()=>{
    if(i%4===0){
      boulder(m,-.278,.234,-.336,.669,.757,.562,rng,true,0x92725e)
      site.prop(u-.278,v-.336,.443,.871)
    }else if(i%3===0)agave(m,-.223,.012,-.286,1.242,rng,true)
    else mata(m,-.193,.046,-.212,.619,i%2?0xa16bb7:0xffe6a1,rng)
    for(const s of [-1,1])esparto(m,s*.632,.014,.61,.486+rng()*.218,rng)
    m.box(0,.22,.889,.058,.43,.048,grey,M.metal)
    m.at(pose(0,.37,.889,0,-.331),()=>m.box(0,0,0,.309,.144,.055,crema,M.marble))
  })
}

function jardin(site){
  const {m,a,city,p,h,at,rect,soffit}=site
  const w=8.394,d=10.869,top=5.946
  const square=[[-21.292,.031],[10.98,.031],[10.98,26.143],[-21.292,26.143]]
  site.patch(-5.156,13.089,32.272,26.107,0xe7d5b9,M.paving,.017)
  surface(site,square,.017)
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const v=.521+i*(d-.521)/5,u=s*w
      m.box(u,top*.5-.274,v,.924,top+.596,.263,cemento,M.plaster)
      rect(u,v,.924,.263,top)
      if(i!==3)continue
      // Un pequeño refugio de madera entre los pórticos.
      m.box(u,3.555,v+.341,.483,.563,.473,olmo,M.iroko)
      m.box(u,3.863,v+.339,.583,.094,.594,marron,M.iroko)
      m.tube([u,3.631,v+.596],[u,3.633,v+.604],.073,.073,0x362a1d,M.plaster,8)
    }
    m.box(s*w,top,.5*d+.21,.917,.218,d-.271,cemento,M.plaster)
    soffit(s*w,.5*d+.21,.917,d-.271,top-.109)
  }
  for(const v of [.521,d]){
    m.box(0,top,v,w*2,.216,.311,cemento,M.plaster)
    soffit(0,v,w*2,.311,top-.108)
  }
  const pos=-w-.407
  m.at(pose(pos,0,d-2.057,Math.PI*.5),()=>cartel(m))
  rect(pos,d-2.057,4.057,.196,top,Math.PI*.5)
  m.box(pos,2.553,3.814,.176,6.611,1.744,cal,M.plaster)
  rect(pos,3.814,.176,1.744,top)
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const u=i*4.429-13.236,v=1.971+j*4.066
    if(i===3 || j===3 || i<3 && j===1 || j<3 && i>0)continue
    plantas(site,u,v,i*11+j)
  }
  const u=-12.342,v=14.477,y=h(u,v)
  if(libre(city,...p(u,v),3.523,.617,a+.811)){
    m.at(pose(u,y,v,.811),()=>iniciales(m))
    rect(u,v,3.523,.617,1.758,.811)
  }
  at(0,.381,0,()=>{
    m.box(0,3.723,0,15.891,.219,.225,aluminio,M.metal)
    for(let i=-2;i<=2;i++)m.box(i*3.761,3.687,d*.5,.144,.139,d,aluminio,M.metal)
  })
  soffit(0,d*.5,w*2,d,3.561)
  for(const v of [3.616,8.295])city.fixture(p(-7.661,v),site.y+3.606,.533)
}

export function historiaNatural(world){
  const {city}=world
  const b=city.survey?parcela(city,5690.95,926.22,''):pabellonLocal(city)
  if(!b || b.points.length!==4)return
  const {x,z,w,yaw}=frente(contorno(b),3)
  if(Math.abs(w-17.673)>.13)return
  b.height=7.51
  b.modelo=pabellon
  const {p}=forecourt(world,[x,z,yaw],jardin,36,279)
  if(!city.survey)paseoCampus(world)
  vistaBarrio(city,'Universidad',{key:'HistoriaNatural',description:'Pabellón de Historia Natural',
    access:p(-19.176,20.449),face:p(-9.081,8.231),pitch:-.093,hour:11.366})
}
