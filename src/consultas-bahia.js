import { forecourt } from './forecourt.js'
import { hospitalBase } from './hospital-plan.js'
import { letters } from './lettering.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { walkLevel } from './suelo.js'
import { panel } from './viviendas.js'

const piedra=0xefd6b8,marfil=0xfff8ea,aluminio=0xc2c5bd,hoja=0x304c54
const verde=0x007651,azul=0x587480,claro=0x92b6b0
const fondo=9.434

// +Z sale hacia la calle. El patio cubierto ocupa la esquina este,
// donde la planta baja se retranquea detrás de los cuatro pilares.
function parcela(real){
  const [,,a]=hospitalBase
  return real?
    {origen:[...offset(hospitalBase,-110.8515,-65,a),a+Math.PI],w:74.599,d:25.206}:
    {origen:[1975.621,-2424.53,0],w:46.72,d:21.55}
}
export function puertaBahia(real){
  const {origen,w}=parcela(real)
  const p=(u,v)=>offset(origen,u,v,origen[2])
  const centro=-w/2+11.01
  return {p,centro,portal:p(centro+2.94,-fondo)}
}

function vidrio(m,u,v,y,w,h,an,tono=azul){
  const n=Math.max(1,Math.round(w/an))
  panel(m,u,y,v,w,h,tono,M.window)
  for(let i=0;i<=n;i++)panel(m,u+w*(i/n-.5),y,v+.024,.049,h,aluminio,M.metal)
  for(const a of [0,h])panel(m,u,y+a-.029,v+.029,w,.064,aluminio,M.metal)
}

function piedraClara(m,u,v,y,w,h){
  const n=Math.ceil(w/2.779),filas=Math.ceil(h/.777)
  panel(m,u,y,v,w,h,piedra,M.marble,[0,0,w/4,h/4])
  for(let i=1;i<n;i++)panel(m,u+w*(i/n-.5),y,v+.014,.013,h,0xd4b89c)
  for(let j=1;j<filas;j++)panel(m,u,y+h*j/filas,v+.017,w,.019,0xc9ad92)
}

function franjas(m,u,w,y,orientables){
  vidrio(m,u,.076,y,w,1.346,1.386)
  if(!orientables)return
  const n=Math.round(w/1.386)
  for(let k=1;k<n;k++){
    if((k+Math.round(y*5))%4!==1)continue
    const x=u+w*((k+.5)/n-.5)
    m.quad([x-.64,y+.162,.62],[x+.64,y+.162,.62],[x+.64,y+1.316,.15],[x-.64,y+1.316,.15],
      0x879fac,M.window)
    m.box(x,y+.153,.633,1.34,.043,.039,aluminio,M.metal)
  }
}

function piel(site,w,d,techo,tope,rincon){
  const {m}=site
  for(const [u,v,a,frente] of [[-w/2,-d/2,Math.PI/2,d],[w/2,-d/2,-Math.PI/2,d],[0,-d,Math.PI,w]]){
    m.at(pose(u,0,v,a),()=>{
      piedraClara(m,0,.03,techo,frente,tope-techo)
      for(let i=0;i<3;i++)franjas(m,0,frente-4.81,techo+2.031+4.337*i,i!==0)
    })
  }
  piedraClara(m,0,.026,techo,w,tope-techo)
  piedraClara(m,(rincon+w/2)/2,.026,-2.61,w/2-rincon,techo+2.61)
  const x=rincon+.5*(w/2-rincon),span=.743*(w/2-rincon)
  for(let i=0;i<3;i++){
    const y=techo+2.031+4.337*i
    franjas(m,-w/2+10.54,16.791,y,false)
    if(i<2)franjas(m,x,span,y,false)
    for(const s of [-1,1])franjas(m,x+s*(span*.5+1.938),1.39,y,i===0)
  }
  vidrio(m,x,.091,-1.167,span,techo+1.164,1.72,claro)
  for(let y=.56;y<techo;y+=1.521)m.box(x,y,.131,span,.052,.09,aluminio,M.metal)
  m.box(x,tope-2.218,.066,span+.931,2.184,.157,0xba9d7e,M.marble)
  letters(m,'BAHÍA DE ALMERÍA',[x,tope-2.213,.166],[1,0],span*.849,1.238,0x443d36)
}

function cartel({m,rect,at},x,v){
  at(x,v,0,()=>{
    m.box(0,1.156,0,1.139,2.696,.189,marfil,M.metal)
    panel(m,0,1.522,.101,1.146,.985,verde)
    letters(m,'BAHÍA DE',[0,2.154,.119],[1,0],.966,.183,marfil)
    letters(m,'ALMERÍA',[0,1.907,.119],[1,0],.923,.183,marfil)
    for(const [i,t] of ['CONSULTAS','ACCESO','EXTERIOR'].entries())
      letters(m,t,[0,1.238-i*.224,.111],[1,0],.971,.154,hoja)
    m.box(0,.162,0,1.206,.364,.26,aluminio,M.metal)
  })
  rect(x,v,1.188,.24,2.514)
}

function entrada(site,w,techo){
  const {m,h,soffit,rect}=site
  const centro=-w/2+11.01,y=h(centro,-fondo+.117)
  m.at(pose(centro,y,-fondo,0),()=>{
    vidrio(m,0,.113,-1,20.23,techo-y+.969,1.688,claro)
    for(let i=1;i<4;i++)panel(m,0,2.446*i-1.026,.156,20.23,.046,aluminio,M.metal)
    for(const u of [-2.782,2.782]){
      m.box(u,1.473,.36,5.212,3.257,.454,aluminio,M.metal)
      vidrio(m,u,.619,-.159,4.99,3.041,1.252,0x445861)
      m.box(u,1.343,.63,5.051,.131,.069,marfil,M.plaster)
      m.box(u,2.974,.664,5.048,.178,.099,hoja,M.metal)
    }
    m.box(8.486,2.258,.268,3.921,.791,.221,marfil,M.metal)
    panel(m,6.937,1.867,.391,.783,.775,verde)
    letters(m,'A',[6.924,2.213,.403],[1,0],.56,.471,marfil)
    letters(m,'CONSULTAS EXTERNAS',[8.89,2.424,.395],[1,0],2.676,.196,hoja)
    letters(m,'Bahía de Almería',[8.89,2.113,.395],[1,0],2.658,.234,hoja)
  })
  for(const u of [-2.782,2.782])rect(centro+u,-fondo+.283,5.212,.749,3.182)
  for(const u of [-9.968,-3.234,3.491,10.156]){
    const x=centro+u,v=-.681
    m.box(x,(techo-3)/2,v,.638,techo+3,.691,piedra,M.marble)
    rect(x,v,.638,.691,techo)
  }
  for(const v of [-2.864,-6.857])for(let i=-2;i<=2;i++)
    m.post(centro+i*3.746,techo-.034,v,.038,.113,marfil,M.light,7)
  soffit(centro,-fondo/2,22.02,fondo,techo)
  cartel(site,centro+5.733,1.218)
}

function azotea({m},w,d,tope){
  m.floor(0,tope+.031,-d/2,w-.847,d-.894,0x979c92,M.plaster)
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const u=s*(w/2-6.596),v=-d/2+(i-3)*2.429
      m.box(u,tope+.282,v,10.042,.361,1.966,aluminio,M.metal)
      m.floor(u,tope+.481,v,9.816,1.847,0x344c60,M.window)
    }
    m.box(s*w*.122,tope+.627,-d/2,6.156,1.223,5.771,aluminio,M.metal)
    m.box(s*w*.122,tope+1.271,-d/2,6.219,.136,5.784,hoja,M.metal)
  }
}

export function exteriorBahia(world){
  const real=!!world.city.survey,{origen,w,d}=parcela(real)
  const {centro,p:calle}=puertaBahia(real)
  // Los dos extremos del alzado tienen varios metros de desnivel.
  // Nivelar sólo el porche, dejando intacto el eje de los autobuses.
  world.city.land.platform(...calle(centro,-4.717),11.084,5.303,origen[2],4.278)
  forecourt(world,origen,site=>{
    const {m,h,city,rect,patch,a,p}=site
    const rincon=-w/2+22.02
    const techo=6.452+Math.max(h(centro,-fondo),h(centro,-.6)),tope=techo+14.862
    // Sólo la planta baja cierra el paso. La caja superior conserva
    // una sola cubierta sobre el soportal y los cuerpos de las alas.
    const ala=(l,r,b,f)=>{
      m.box((l+r)/2,(techo-9)/2,(b+f)/2,r-l,techo+9,f-b,piedra,M.marble)
      rect((l+r)/2,(b+f)/2,r-l,f-b,tope)
    }
    ala(-w/2,w/2,-d,-fondo)
    ala(rincon,w/2,-fondo,0)
    m.box(0,(techo+tope)/2,-d/2,w,tope-techo,d,piedra,M.marble)
    m.box(centro,techo+.031,-fondo/2,22.054,.067,fondo,marfil,M.plaster)
    piel(site,w,d,techo,tope,rincon)
    entrada(site,w,techo)
    azotea(site,w,d,tope)
    patch(centro,-2.019,22.043,14.894,0x797e80,M.paving,.021)
    for(let i=0;i<5;i++)patch(centro-8.812+4.113*i,-2.022,.181,14.707,0xdbd3c4,M.tile,.033)
    const seat=city.prop('bench',...p(-w/2+4.217,-4.623),a+Math.PI/2,.459,.965)
    seat.neighbourhood='Torrecárdenas'
    seat.finish={family:'forja',paint:0x44655b}
    seat.y=walkLevel(city,seat.x,seat.z)
    city.bancoBahia=seat
  },51,843)
}
