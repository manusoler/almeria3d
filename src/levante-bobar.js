import { M, UP, tint } from './mesh.js'
import { clamp, pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { forecourt } from './forecourt.js'
import { paw } from './pista-canina.js'
import { boulder } from './coast.js'
import { agave } from './nature.js'
import { arboles, senda } from './plazas.js'
import { settleGarden } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'
import { libre, paño, parcela, volumen } from './levante-arquitectura.js'
import { cal } from './levante-jardin.js'

// En la cartografía el camino de tierra describe una curva entre las
// dunas y el agua. En el plano local el litoral discurre más al norte.
const costa=[3556.6,2996.5,1.515],local=[3658,1980,2.692]
const pino=0xce9257,miel=0xecbd83,teca=0x9d6138,acero=0xb3c5cd,marino=0x1e5473,turquesa=0x21979a
const ancho=15.276,fondo=4.106

// El centro del recinto queda despejado entre las dos hojas de entrada.
function valla(site,x,z,w,a){
  const {m,rect}=site
  m.at(pose(x,0,z,a),()=>{
    for(const y of [.251,.834])m.box(0,y,-.041,w,.103,.071,teca,M.iroko)
    const n=Math.ceil(w/.241)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      m.box(u,.492,0,.147,1.027,.073,i%4?pino:miel,M.iroko)
    }
    for(const s of [-1,1]){
      m.box(s*w/2,.447,0,.121,1.207,.128,teca,M.iroko)
      m.box(s*w/2,1.068,0,.174,.059,.174,miel,M.iroko)
    }
  })
  rect(x,z,w+.117,.135,1.115,a)
}

function cartel({m,rect},x,z){
  m.at(pose(x,0,z),()=>{
    for(const s of [-1,1])m.post(s*1.382,-.217,0,2.52,.092,acero,M.chrome,9)
    m.box(0,1.693,0,3.151,1.242,.212,marino,M.metal)
    m.box(0,1.338,.002,3.092,.471,.229,turquesa,M.metal)
    for(const s of [-1,1]){
      letters(m,'PLAYA CANINA',[0,1.925,.121*s],[s,0],2.826,.449,cal)
      letters(m,'EL BOBAR',[.206*s,1.349,.131*s],[s,0],1.952,.377,cal)
      m.at(pose(-1.144*s,1.349,.139*s,0,Math.PI*.5),()=>paw(m,0,0,0,.456,cal))
    }
  })
  rect(x,z,3.152,.169,2.318)
}

function sombra({m,prop,soffit,tree},x,z){
  for(const s of [-1,1]){
    const u=x+s
    for(const t of [-1,1]){
      const v=z+t
      m.box(u,1.153,v,.13,2.647,.13,pino,M.iroko)
      m.box(u,.117,v,.144,.247,.144,acero,M.chrome)
      m.tube([u,1.964,v],[u-.498*s,2.4,v],.063,.063,teca,M.iroko,4)
      prop(u,v,.099,2.612)
    }
    m.box(x,2.432,z+s,2.429,.178,.137,teca,M.iroko)
    m.box(u,2.569,z,.144,.137,2.409,pino,M.iroko)
  }
  for(let i=-6;i<=6;i++)m.box(x,2.668,z+i*.19,2.429,.074,.181,i%3?pino:miel,M.iroko)
  soffit(x,z,2.424,2.424,2.343)
  tree(x,z+.588,'bench',.886,0)
}

// La pasarela alta del pipicán se puede recorrer a pie. El entablado y
// los dos faldones comparten las cotas exactas con el suelo del jugador.
function pasarela({m,p,a,city,y},x,z){
  const r=3.046,t=1.173,h=.941
  const altura=u=>h*clamp((r-Math.abs(u))/(r-t),0,1)
  const punto=(u,v,k=0)=>[x+u,altura(u)+k,z+v]
  for(const [u,v] of [[-r,-t],[-t,t],[t,r]]){
    for(let i=0;i<11;i++){
      const l=u+(v-u)*i/11,b=l+(v-u)*.091
      m.quad(punto(l,.496),punto(b,.496),punto(b,-.496),punto(l,-.496),i%3?pino:miel,M.iroko,undefined,UP)
    }
    for(const s of [-.454,.454])m.quad(punto(u,s),punto(v,s),punto(v,s,-.147),punto(u,s,-.147),teca,M.iroko)
  }
  for(const u of [-t,t]){
    for(const v of [-.42,.42])m.box(x+u,.379,z+v,.111,.971,.111,teca,M.iroko)
    m.box(x+u,.243,z,.075,.097,.823,pino,M.iroko)
  }
  city.addStep(...p(x,z),2*r,.994,a,y,altura)
}

function aro({m,rect},x,z){
  const a=-1.346
  m.at(pose(x,0,z,a),()=>{
    for(const s of [-1,1]){
      m.box(s*.746,.63,0,.132,1.654,.138,pino,M.iroko)
      m.box(s*.746,.083,0,.184,.161,1.047,teca,M.iroko)
      m.post(s*.746,1.458,0,.057,.109,turquesa,M.metal,8)
    }
    const pt=i=>[Math.sin(i*TAU/24)*.614,.905+Math.cos(i*TAU/24)*.614,0]
    for(let i=0;i<24;i++)m.tube(pt(i),pt(i+1),.072,.072,i%6<3?turquesa:cal,M.rubber,8,false)
  })
  rect(x,z,1.609,.153,1.594,a)
}

function juegos(site){
  const {m,rect}=site
  pasarela(site,-10.16,-2.163)
  aro(site,-4.619,-2.179)
  // Tres barras de equilibrio, dos saltos a distinta altura y las paralelas.
  for(const [x,z,height,w] of [[4.854,-2.157,.279,2.376],[8.025,-2.157,.444,2.376],[11.197,-2.157,.619,2.376],
    [6.409,2.138,.356,1.76],[9.532,2.138,.581,1.76]]){
    const salto=z>0
    for(const s of [-1,1]){
      const u=x+s*(w/2-.123),h=salto?.806:height
      m.post(u,-.142,z,h+.142,.081,teca,M.iroko,7)
      if(salto)m.post(u,h,z,.096,.083,turquesa,M.metal,7)
    }
    if(salto)m.tube([x-w/2,height,z],[x+w/2,height,z],.05,.05,miel,M.iroko,9)
    else m.box(x,height,z,w,.135,.279,pino,M.iroko)
    rect(x,z,w,salto?.135:.279,salto?.897:height+.068)
  }
  for(const z of [1.73,2.62]){
    for(const x of [-10.917,-7.42])m.post(x,-.248,z,.836,.089,teca,M.iroko,7)
    m.tube([-11.081,.602,z],[-7.255,.602,z],.087,.087,pino,M.iroko,8)
    rect(-9.168,z,3.829,.163,.691)
  }
}

function agua({m,rect,prop}){
  // Columna con grifo alto y cuenco abatido hacia la arena.
  const x=2.488,z=3.071
  m.post(x,-.172,z,1.314,.112,marino,M.metal,9)
  for(const s of [-1,1]){
    const h=s>0?.251:1.021,u=x+s*.342
    m.post(u,h-.165,z,.164,.136,acero,M.chrome,13,.291)
    m.post(u,h-.017,z,.026,.267,0x457a88,M.water,14)
    m.tube([x,h-.143,z],[u,h-.143,z],.059,.059,acero,M.chrome,7)
    m.tube([x,h+.079,z],[u-.109*s,h+.054,z],.034,.023,acero,M.chrome,8)
  }
  rect(x,z,1.217,.434,1.127)
  const u=2.714,v=-2.095
  m.post(u,.012,v,1.537,.087,turquesa,M.metal,12)
  m.post(u,1.514,v,.077,.105,acero,M.chrome,10)
  m.tube([u,1.361,v],[u,1.312,v+.557],.041,.033,acero,M.chrome,8)
  m.post(u,1.226,v+.552,.098,.144,marino,M.metal,12,.056)
  m.box(u,.011,v+.481,1.23,.023,1.388,0x586672,M.metal)
  for(let i=-6;i<=6;i++)m.box(u+i*.09,.028,v+.481,.061,.018,1.364,acero,M.chrome)
  m.ellipsoid(u-.099,.881,v,.044,.058,.056,cal,M.plaster,8,4)
  prop(u,v,.093,1.628)
}

function pipican(site){
  const {city,m,y,p,a}=site
  m.box(0,-.183,0,2*ancho,.36,2*fondo,0xcba376,M.sand)
  m.floor(0,0,0,2*ancho,2*fondo,0xefd2a2,M.sand,[0,0,10,3])
  city.addStep(...p(0,0),2*ancho,2*fondo,a,y)
  for(const s of [-1,1]){
    valla(site,ancho*s,0,2*fondo,s*Math.PI*.5)
    for(const t of [-1,1])valla(site,(ancho+1.447)*s/2,fondo*t,ancho-1.447,t<0?Math.PI:0)
    sombra(site,13.512*s,2.223)
  }
  juegos(site)
  agua(site)
  cartel(site,-4.267,4.104)
}

// En la bajada a la orilla se toma la altura de la arena, que puede
// diferir más de un metro de la cota de la pista de tierra.
function tablones({m,p,city,a,y}){
  const z0=4.66,n=92,paso=.243
  const h=(x,z)=>z>=-fondo?.022:city.land.height(...p(x,z))-y+.022
  for(let i=0;i<n;i++){
    const z=z0-paso*i
    const pt=(x,v,k=0)=>[x,h(x,v)+k,v]
    const x=1.253
    m.quad(pt(-x,z),pt(x,z),pt(x,z-paso),pt(-x,z-paso),i%3?miel:pino,M.iroko,undefined,UP)
    for(const s of [-x,x])m.quad(pt(s,z),pt(s,z-paso),pt(s,z-paso,-.213),pt(s,z,-.213),teca,M.iroko)
  }
  const medio=z0-n*paso*.5
  city.addStep(...p(0,medio),2.506,n*paso,a,y,(x,z)=>h(x,z+medio))
  for(let i=0;i<7;i++)paw(m,i%2?.232:-.232,.026,3.724-i*1.019,.431,turquesa)
}

function dunas(site){
  const {m,p,rng,tree,city,y}=site
  for(const s of [-1,1]){
    for(let j=0;j<9;j++){
      const x=s*(16.813+j*2.293),z=2.156-rng()*8.594,q=p(x,z)
      if(!libre(city,...q,2,2,0))continue
      const h=city.land.height(...q)-y-.102
      if(h<-1.011)continue
      if(j%3===0 && h>-.16)tree(x,z,'tree',3.24+rng()*1.04)
      for(let i=0;i<3;i++){
        const u=x+rng()*2.2-1.1,v=z+rng()*2.1-.974
        boulder(m,u,h,v,.342+rng()*.526,.273+rng()*.533,.471,rng,false,tint(0xa59172,.71+rng()*.62))
      }
      agave(m,x,h+.298,z,.879+rng()*.66,rng,true)
    }
  }
}

function acceso(site){
  senda(site,[[0,4.66],[0,13],[1.381,22],[1.396,33],[0,51.153]],3.424,0xddb984,M.sand,-.036,0xcb965d)
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)arboles(site,[[s*4.226+Math.sin(i*.749),9.113+i*7.242,5.421+i*.427]],i%2?'palm':'redonda')
    site.tree(3.256*s,17.392,'bench',.887,-s*1.57)
    site.tree(3.256*s,34.749,'lamp',6.19)
  }
}

// Las tres casetas de servicio del delta tienen la misma planta estrecha.
// En la más próxima al río la generación automática añadía varios pisos.
function caseta(m,b,city,detail){
  return volumen(m,b,city,cal,({w,base,wall})=>{
    wall()
    paño(m,0,base+.287,.017,w,.936,marino,M.plaster)
    m.box(0,3.013,0,w+.089,.131,.219,turquesa,M.metal)
    if(w<4){
      paño(m,0,2.073,.04,1.828,.686,0x243233,M.metal)
      if(detail)for(let j=0;j<5;j++)m.box(0,1.825+j*.127,.078,1.857,.062,.105,acero,M.chrome)
      return
    }
    for(let i=-1;i<=1;i++){
      const x=w*.311*i
      paño(m,x,base+.987,.052,1.413,2.319,marino,M.metal)
      if(!detail)continue
      for(let j=-4;j<=4;j++)m.box(x+j*.148,base+1.013,.064,.143,2.137,.064,turquesa,M.metal)
      m.box(x+.481,base+.933,.118,.254,.052,.097,acero,M.chrome)
      for(let j=0;j<4;j++)m.box(x,base+1.681+j*.094,.118,.991,.033,.059,marino,M.metal)
    }
    if(detail){
      m.box(0,2.522,.144,2.531,.471,.107,marino,M.metal)
      letters(m,'EL BOBAR',[0,2.524,.211],[1,0],2.316,.381,cal)
      m.box(0,2.867,.273,w+.082,.104,.746,miel,M.iroko)
    }
  },b.height,cal)
}

export function* bobar(world){
  const {city}=world,real=city.survey
  const origen=real?costa:local
  if(real)for(const [x,z] of [[3516.49,2895.045],[3466.245,3076.32],[3288.185,3129.6]]){
    const b=parcela(city,x,z,'')
    if(b?.type==='service'){
      b.height=3.128
      b.modelo=caseta
    }
  }
  if(!libre(city,origen[0],origen[1],31,9,origen[2]))return
  const first=city.streetProps.length
  const {p}=forecourt(world,origen,pipican,18,249)
  yield
  forecourt(world,origen,site=>{
    tablones(site)
    dunas(site)
    if(!real)acceso(site)
  },real?39:54,255)
  settleGarden(city,first)
  vistaBarrio(city,'La Cañada',{key:'Bobar',description:'Playa canina de El Bobar',
    access:p(-.813,-.346),face:p(-7.212,.164),pitch:.138,hour:14.279})
}
