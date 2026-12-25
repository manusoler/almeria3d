import { M, UP } from './mesh.js'
import { clamp, offset } from './math.js'
import { edificio } from './fincas.js'
import { contorno, cuarterones, frente, libre, paño, volumen } from './levante-arquitectura.js'
import { forecourt } from './forecourt.js'
import { paving, surface } from './suelo.js'
import { letters } from './lettering.js'
import { mata } from './levante-jardin.js'
import { esparto } from './levante-cite.js'

const crema=0xffeed9,piedra=0xeed6b7,travertino=0xe6d6c3,ladrillo=0xd6ac8b
const hierro=0x323834,madera=0x60442e,cal=0xf8ecd6,vidrio=0x233d42

function bancal(s,u,v,w){
  const {m,p,a,rect,h,city,rng}=s,d=2.467
  if(!libre(city,...p(u,v),w,d,a))return
  const y=Math.max(h(u,v-d/2),h(u-w/2,v-d/2),h(u+w/2,v-d/2))+.162
  m.box(u,y-.939,v,w,1.862,d,piedra,M.ashlar)
  m.box(u,y-.026,v,w+.062,.143,d+.031,crema,M.marble)
  m.box(u,y+.064,v,w-.309,.076,d-.301,0x697b3e,M.grass)
  rect(u,v,w,d,1.429)
  const n=Math.max(2,Math.floor(w/.927))
  for(let i=0;i<n;i++){
    const x=u+w*((i+.5)/n-.5)
    mata(m,x,y+.138,v+.423,.419+rng()*.164,i%2?0xd65c85:0xf9cf69,rng)
    esparto(m,x,y+.124,v-.478,.636+.327*rng(),rng)
  }
}

// El eje de los peldaños coincide con los dos extremos del tramo steps
// de la calle de la Reina. La rasante difiere de una orilla a otra.
function escalinata(s){
  const {m,p,h,a,y,city,rect}=s,ancho=11.412,n=26,d=8.494/n
  const borde=(i,x)=>h(x,d*i)
  const cotas=[]
  for(let i=0;i<n;i++){
    const pendiente=clamp((borde(i,ancho/2)-borde(i,-ancho/2))/ancho,-.043,.043)
    let alto=-Infinity
    for(let k=0;k<=14;k++){
      const x=ancho*(k/14-.5)
      alto=Math.max(alto,borde(i,x)-x*pendiente)
    }
    const v=i*d,nivel=x=>alto+.043+pendiente*x
    cotas.push(nivel)
    const q=(s,t,u=0)=>[s*ancho/2,nivel(s*ancho/2)+u,v+t]
    m.quad(q(-1,d+.011),q(1,d+.011),q(1,-.002),q(-1,-.002),i%3?piedra:travertino,M.marble,[0,0,4.15,.269],UP)
    m.quad(q(-1,d,-.433),q(1,d,-.433),q(1,d),q(-1,d),0xc19d75,M.ashlar,[0,0,3.682,.225],[0,0,1])
    m.quad(q(-1,d+.014,-.044),q(1,d+.014,-.044),q(1,d+.014),q(-1,d+.014),crema,M.marble)
    city.addStep(...p(0,v+d/2),ancho,d+.002,a,y+nivel(0),x=>x*pendiente)
  }
  for(const x of [-4.94,-2.116,2.116]){
    const punto=(i,t)=>[x,cotas[i](x)+t,(i+.451)*d]
    for(let i=0;i<n;i+=5){
      m.box(...punto(i,.441),.041,.937,.048,hierro,M.metal)
      m.post(x,cotas[i](x),(i+.451)*d,.072,.089,hierro,M.metal,7)
      if(i===n-1)break
      m.tube(punto(i,.911),punto(i+5,.911),.041,.041,hierro,M.metal,7)
    }
    rect(x,4.247,.067,8.288,1.033)
  }
  // Descansillo al pie de las escaleras. No llega al carril del Parque.
  const pad=[[-12.591,8.469],[29.113,8.469],[29.113,12.481],[-12.591,12.481]]
  paving(s,pad,0xe2ceb6,M.paving,.021,3.922,[],1.147)
  surface(s,pad,.021)
  for(let i=0;i<3;i++){
    const v=1.986+i*2.514
    bancal(s,-9.376,v,6.771)
    bancal(s,22.991,v,11.816)
  }
}

function ventana(m,x,y,r,h,detalle){
  const k=y+h-r
  paño(m,x,(y+k)/2,.088,2*r,k-y,vidrio,M.window)
  const n=detalle?12:6
  for(let i=0;i<n;i++){
    const p=(j,d,z)=>[x+Math.cos(j*Math.PI/n)*d,k+Math.sin(j*Math.PI/n)*d,z]
    m.tri([x,k,.088],p(i,r,.088),p(i+1,r,.088),vidrio,M.window,[0,0,1])
    m.quad(p(i+1,r,.181),p(i,r,.181),p(i,r+.119,.181),p(i+1,r+.119,.181),
      i%3?ladrillo:0xa35435,M.plaster)
    if(detalle)m.quad(p(i,r,.078),p(i+1,r,.078),p(i+1,r,.181),p(i,r,.181),ladrillo,M.ashlar)
  }
  for(const s of [-1,1])m.box(x+s*(r+.062),(y+k)/2,.126,.118,k-y,.119,ladrillo,M.brick)
  if(!detalle)return
  for(let i=-3;i<=3;i++){
    const u=i*.274*r,t=k+Math.sqrt(r*r-u*u)
    paño(m,x+u,(t+y)/2,.161,.023,t-y,hierro,M.metal)
  }
  for(let i=0;i<4;i++)paño(m,x,y+.042+(k-y-.042)*i/3,.171,r*2,.033,hierro,M.metal)
  m.box(x,y-.032,.156,r*2+.181,.061,.137,crema,M.marble)
}

function arqueria(m,b,city,detalle){
  return volumen(m,b,city,cal,({w,i,wall})=>{
    wall()
    const n=city.survey?[4,3,6,5,3,2][i]:Math.floor(w/1.697)
    const paso=(w-.994)/n
    for(let j=0;j<n;j++)
      ventana(m,(j+.5-n/2)*paso,b.minHeight+.313,paso*.322,2.053,detalle)
    for(const signo of [-1,1])
      m.box(signo*(w/2-.229),4.687,.064,.506,3.027,.147,ladrillo,M.brick)
    for(const [y,h,d] of [[5.901,.083,.194],[6.033,.106,.251],[6.153,.138,.371]])
      m.box(0,y,.054,w+.163,h,d,madera,M.iroko)
    m.box(0,3.364,.16,w+.182,.373,.361,piedra,M.ashlar)
  },6.2,0xb08462)
}

function jardinera(m,x,w,detalle){
  m.box(x,3.331,.264,w,.576,.619,crema,M.plaster)
  m.box(x,3.616,.276,w-.077,.068,.607,piedra,M.marble)
  m.box(x,3.657,.285,w-.223,.051,.451,0x714934,M.dirt)
  const n=Math.floor(w/.638)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    m.ellipsoid(u,3.699,.315,.361,.147+.092*(i%2),.283,i%2?0x688244:0x52732e,M.grass,7,3)
    if(detalle && i%3===0){
      m.ellipsoid(u,3.643,.578,.154,.193,.112,0x406437,M.grass,6,3)
      m.ellipsoid(u,3.878,.474,.067,.067,.068,0xcd5853,M.plaster,5,3)
    }
  }
}

function jardinero(m,b,city,detalle,portal){
  if(!city.survey)arqueria(m,{...b,minHeight:3.2},city,detalle)
  return volumen(m,b,city,crema,({i,w,base,low,wall})=>{
    const calle=i===portal,escalera=i===(city.survey?0:2)
    wall(-w/2,w/2,low,3.2,escalera?0xbc9e7a:crema,escalera?M.stone:M.plaster)
    for(const y of [2.713,3.092])m.box(0,y,.071,w+.096,.196,.231,piedra,M.ashlar)
    for(const s of [-1,1]){
      const x=s*(w/2-.171)
      m.box(x,(3.2+low)/2,.062,.409,3.2-low,.213,piedra,M.ashlar)
      if(detalle)for(let y=low+.288;y<2.701;y+=.731)
        m.box(x,y,.136,.477,.316,.145,0xe0c7a6,M.ashlar)
    }
    const suelo=base-.083
    if(calle){
      const x=city.survey?.637:.16
      const alto=Math.min(3.017,2.549-suelo)
      m.box(x,suelo+alto/2,.095,1.932,alto+.312,.229,travertino,M.marble)
      cuarterones(m,x,suelo,.213,1.611,alto,madera,detalle)
      const u=x-(city.survey?2.135:2.537)
      ventana(m,u,suelo+.866,.631,1.556,detalle)
      m.box(x,2.301,.163,2.931,.462,.197,0x2d594d,M.metal)
      letters(m,'CASA DEL JARDINERO',[x,2.32,.273],[1,0],2.676,.229,crema)
      if(city.survey){
        for(let i=0;i<=15;i++)m.box((i/15-.5)*(w-.211),3.676,.094,.035,1.071,.058,hierro,M.metal)
        m.box(0,4.217,.094,w,.059,.074,hierro,M.metal)
      }else ventana(m,2.963,suelo+.832,.691,1.556,detalle)
    }else if(escalera)jardinera(m,0,w-.166,detalle)
    else if(city.survey && i===1){
      ventana(m,0,suelo+.702,.827,2.247,detalle)
      jardinera(m,0,w-.092,detalle)
    }else if(w>4.295 && suelo<-.775)ventana(m,0,suelo+1.172,.811,1.431,detalle)
  },3.2,0xd1ad85)
}

export function casaJardinero(world){
  const {city}=world
  const b=edificio(city,{barrio:'Casco histórico',key:'Jardinero',nombre:'Casa del Jardinero',
    descripcion:'Casa del Jardinero · calle de la Reina',dibuja:jardinero,plantas:arqueria,hora:15.688,
    real:[-455.87,361.28,2,[-19.777,4.682,-.191,-8.156,-3.088]],
    local:[-451.57,348.97,3,[-3.95,13.314,-.103]]})
  if(!b)return
  if(!city.survey){b.height=6.2;return}
  const {x,z,yaw}=frente(contorno(b),2)
  const escalera=offset([x,z],-13.602,-7.606,yaw)
  forecourt(world,[...escalera,yaw-.014],escalinata,34,318)
}
