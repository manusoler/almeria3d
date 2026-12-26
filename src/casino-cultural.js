import { M, tint } from './mesh.js'
import { pisosSobre } from './fincas.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { acceso, columna, oculo } from './portadas.js'
import { ventana } from './ventanas.js'
import { banderas } from './fotografia.js'
import { balaustrada } from './paseo-historico.js'
import { forecourt } from './forecourt.js'
import { paving, surface } from './suelo.js'

const cal=0xffedd7,arenisca=0xd6c2ab,zocalo=0x9c9087,reja=0x373534
const lados=[-1,1]

function vano(m,x,y,h,ancho,detalle){
  ventana(m,x,y+h*.5,.051,ancho,h,0x71442d,0x3e4543,detalle,2,true)
  for(const s of lados){
    const u=x+s*(ancho/2+.116)
    m.box(u,y+h/2,.132,.178,h+.264,.231,cal,M.marble)
    if(detalle)m.box(u,y+h,.152,.298,.224,.371,arenisca,M.marble)
  }
  m.box(x,y-.07,.165,ancho+.596,.151,.407,cal,M.marble)
  m.box(x,y+h+.135,.192,ancho+.678,.182,.479,cal,M.marble)
  if(detalle){
    m.box(x,y+h+.32,.114,ancho+.433,.167,.303,arenisca,M.marble)
    m.box(x,y+h+.502,.172,ancho+.746,.211,.466,cal,M.marble)
    m.box(x,y+h-.014,.201,.232,.371,.342,arenisca,M.marble)
  }
}

function lienzo(m,l,b,detalle,portada,ornamentado){
  const {w,base,low,wall}=l
  const alto=b.height,arriba=b.minHeight>0
  wall()
  const n=portada?3:Math.max(1,Math.round(w/4.44)),d=w/n
  if(!arriba){
    paño(m,0,(1.839+low)/2,.022,w,1.839-low,zocalo,M.ashlar,[0,0,w/3,(1.839-low)/3])
    if(detalle)for(let k=0;k<11;k++)paño(m,0,2.088+k*.467,.019,w,.024,0xb7a692)
    for(const [a,h,z] of [[1.841,.221,.319],[6.867,.182,.375],[7.541,.447,.328],[7.921,.195,.591]])
      m.box(0,a,.088,w+.155,h,z,arenisca,M.marble)
  }else{
    paño(m,0,(low+alto)/2,.027,w,alto-low,0xf5c2ad,M.brick,[0,0,w/3.186,(alto-low)/3.186])
    for(const [a,h,z] of [[low+.339,.243,.337],[alto-1.125,.167,.281],[alto-.603,.199,.457],[alto-.299,.344,.791]])
      m.box(0,a,.092,w+.164,h,z,cal,M.marble)
    if(detalle && ornamentado){
      const p=Math.floor(w/.54)
      for(let j=0;j<p;j++)m.box(w*((j+.5)/p-.5),alto-.829,.218,.193,.385,.463,arenisca,M.marble)
    }
  }
  if(w<2.32)return
  for(const s of lados){
    const x=s*(w/2-.304)
    m.box(x,(alto+low)/2,.082,.547,alto-low,.27,cal,M.marble)
    if(detalle && ornamentado)for(let y=alto-.841;y>low+.23;y-=.89)m.box(x,y,.111,.874,.436,.366,arenisca,M.marble)
  }
  if(!ornamentado && w<4.64)return
  for(let j=0;j<n;j++){
    const x=d*(j-(n-1)/2),ancho=Math.min(portada?2.16:1.829,d*.512),fino=ornamentado&&detalle
    if(arriba){
      vano(m,x,portada?8.392:9.994,portada?4.271:2.983,ancho,fino)
      if(!portada)balaustrada(m,x,9.183,ancho+.048,.19,arenisca,false)
      continue
    }
    if(portada && !x){
      acceso(m,0,base-.182,.047,1.777,4.27,cal,fino,0x4e2f26)
      if(fino)for(const s of lados){
        const u=s*2.914
        m.box(u,3.717,.514,.064,.067,.942,reja,M.metal)
        m.post(u,3.789,.941,.566,.152,0xffddb2,M.lamp,7,.241)
        m.post(u,4.355,.941,.189,.286,reja,M.metal,7,.042)
      }
    }else{
      vano(m,x,2.372,3.079,ancho,fino)
      if(fino)paño(m,x,3.897,.271,ancho,3.041,reja,M.rail,[0,0,ancho,1])
      if(base<.821)paño(m,x,(base+1.273)/2,.058,ancho*.677,1.317-base,0x342f2b,M.window)
    }
    if(fino)oculo(m,x,7.223,.188,.186,arenisca,0x946753,false)
  }
  if(!portada)return
  for(const s of lados)for(const k of [.5,1.42]){
    const x=s*d*k
    if(arriba)columna(m,x,8.32,.293,5.752,.298,cal,detalle)
    else{
      m.box(x,3.567,.169,.714,7.567,.41,cal,M.marble)
      m.box(x,6.434,.357,.934,.816,.707,arenisca,M.marble)
      if(detalle)for(let j=0;j<12;j++)m.box(x,.512+j*.463,.217,.913,.414,.426,arenisca,M.marble)
    }
  }
  if(!arriba)return
  balaustrada(m,0,8.188,w*.823,1.094,cal,detalle)
  banderas(m,0,9.21,1.107,.883)
  const pt=(t,r)=>[Math.cos(t)*r,10.656+Math.sin(t)*r,.263]
  for(let j=0;j<16;j++){
    const a=1+j*.07135,b=a+.07135
    m.quad(pt(a,3.432),pt(b,3.432),pt(b,3.686),pt(a,3.686),cal,M.marble)
  }
}

function superior(m,b,city,detalle){
  return volumen(m,b,city,arenisca,l=>lienzo(m,l,b,detalle,false,l.w>6.36))
}

export function casino(m,b,city,detalle,principal){
  const real=city.survey
  const planta=real?b:{...b,height:8.01}
  volumen(m,planta,city,0xe5d7c6,l=>{
    const i=l.i
    lienzo(m,l,planta,detalle,i===principal,i===principal || real && (i===11 || i===13))
  })
  if(!real){
    const alto={...b,minHeight:8.01}
    volumen(m,alto,city,cal,l=>lienzo(m,l,alto,detalle,l.i===principal,l.i===principal))
  }
  return true
}

function patio(site){
  const {m,h,on,p,rect,city}=site
  const suelo=[[-10.47,-11.284],[10.49,-11.284],[10.49,11.346],[-10.47,11.346]]
  paving(site,suelo,0xd4c4ae,M.tile,.031)
  surface(site,suelo,.031)
  // Reja de hierro entre dos pilares de sillería y sobre una basa corrida.
  const v=11.137
  for(let j=0;j<10;j++){
    const x=(j-4.5)*2.12,l=x-1.06,r=x+1.06
    m.quad(on(l,v,.427),on(r,v,.427),on(r,v,2.528),on(l,v,2.528),reja,M.rail,[0,0,1.957,1])
    m.box(x,h(x,v)+.11,v,2.128,.614,.419,zocalo,M.ashlar)
    for(const y of [.431,2.268,2.521])m.tube(on(l,v,y),on(r,v,y),.039,.039,reja,M.metal,4,false)
    for(let i=0;i<8;i++){
      const u=l+.1325+i*.265
      m.post(...on(u,v,2.519),.194,.047,reja,M.metal,5,.003)
    }
  }
  for(const u of [-10.411,-6.36,-2.12,2.12,6.36,10.411]){
    const y=h(u,v)
    m.box(u,y+1.27,v,.493,3.03,.483,arenisca,M.marble)
    m.box(u,y+2.787,v,.592,.19,.592,cal,M.marble)
    m.ellipsoid(u,y+3.031,v,.194,.188,.194,tint(cal,.85),M.marble,8,5)
  }
  rect(0,v,21.2,.41,2.7)
  const [x,z]=p(0,0)
  for(const o of city.features.near(x,z,15)){
    if(Math.hypot(o.x-x,o.z-z)<10.3 && (o.type==='tree' || o.type==='palm'))o.y=city.land.base(o.x,o.z)+.031
  }
}

// La envolvente de la Junta incluye el patio, las dependencias altas
// al sur y al fondo y el antiguo palacio en la esquina norte.
export function palacioCasino(world,b){
  if(!b || !world.city.survey)return
  const {city}=world,ring=contorno(b)
  if(ring.length!==14)return
  const points=[ring[0],ring[1],ring[11],ring[12],ring[13]]
  const cuerpo=pisosSobre(city,b,points,1,15.47-b.height)
  cuerpo.name=b.name
  cuerpo.modelo=(m,b,city,detalle)=>volumen(m,b,city,cal,l=>lienzo(m,l,b,detalle,l.i===3,true))
  const f=frente(ring,10),u=f.x-Math.sin(f.yaw)*11.29,v=f.z+Math.cos(f.yaw)*11.29
  forecourt(world,[u,v,f.yaw],patio,18,314)
}

export { superior as anexosCasino }
