import { M, UP } from './mesh.js'
import { pose, TAU } from './math.js'
import { letters } from './lettering.js'
import { plaza, rueda, senda, solado } from './plazas.js'
import { surface } from './suelo.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'
import { contorno, frente, maceta, paño, parcela, reja, volumen } from './levante-arquitectura.js'
import { casaLibre } from './vega-levante-casas.js'

const cal=0xfffaeb,rojo=0xa33732,albero=0xe6b658,madera=0xb08256,hierro=0x354746,verde=0x236658
const radio=16.253,tramos=60

function barrera({m,h,rect},j){
  const a=(j+.5)*TAU/tramos
  const x=radio*Math.sin(a),z=radio*Math.cos(a),w=2*radio*Math.tan(Math.PI/tramos)
  const base=h(x,z)-.369
  m.at(pose(x,0,z,-a),()=>{
    m.box(0,(base+1.398)/2,0,w+.011,1.398-base,.318,rojo,M.plaster)
    m.box(0,1.732,0,w+.011,.668,.322,albero,M.plaster)
    m.box(0,2.097,0,w+.013,.067,.384,0xecc78d,M.ashlar)
  })
  rect(x,z,w+.011,.342,2.14-base,-a)
}

// Dejar un paso entre los tablones y la tapia, también por los lados.
function burladero({m,h,rect},j){
  const a=j*TAU/tramos,x=(radio-1.339)*Math.sin(a),z=(radio-1.339)*Math.cos(a)
  const y=h(x,z),tono=[0xf3e7d1,0x985e3a,0xdfb286]
  m.at(pose(x,y,z,-a),()=>{
    for(const u of [-.918,0,.918]){
      m.box(u,.611,.066,.131,1.682,.137,0x89643f,M.iroko)
      for(let i=0;i<3;i++)m.box(u,.133+i*.641,-.033,.143,.173,.185,madera,M.iroko)
    }
    for(let i=0;i<7;i++){
      const v=.129+i*.203
      m.box(0,v,-.124,2.156,.177,.042,tono[(i+j)%3],M.iroko)
      for(const s of [-1,1])m.box(.917*s,v,-.148,.036,.038,.023,hierro,M.metal)
    }
  })
  rect(x,z,2.162,.332,1.493,-a)
}

function porton({m,rect,h,soffit},s){
  const z=s*radio*Math.cos(TAU/tramos)
  for(const t of [-1,1]){
    const x=t*1.787,y=h(x,z)
    m.box(x,1.235,z,.376,3.126,.433,albero,M.plaster)
    m.box(x,2.815,z,.514,.156,.521,0xffdb9c,M.ashlar)
    m.post(x,2.89,z,.208,.073,hierro,M.metal,6)
    m.ellipsoid(x,3.173,z,.144,.172,.143,cal,M.lamp,8,4)
    rect(x,z,.405,.451,3.3-y)
    // El portón de dos hojas está abierto hacia el interior del coso.
    const u=t*1.627,v=z-s*.918
    m.at(pose(u,y,v,Math.PI/2),()=>{
      m.box(0,.419,0,1.497,.624,.086,verde,M.metal)
      reja(m,0,1.193,0,1.463,.997,hierro)
      for(const d of [-1,1])m.box(.763*d,.942,0,.082,1.751,.098,hierro,M.metal)
      for(let i=-1;i<=1;i++)m.box(.444*i,.421,.003,.417,.539,.095,0x3e7360,M.metal)
    })
    rect(u,v,.137,1.644,1.893)
  }
  m.box(0,2.89,z,3.374,.522,.104,verde,M.metal)
  for(const t of [-1,1])letters(m,'PARAJE GUILLÉN',[0,2.886,z+t*.059],[t,0],3.077,.353,cal)
  soffit(0,z,3.361,.137,2.623)
}

function guirnalda({m,city,p,y},z,j){
  const w=Math.sqrt(radio**2-z**2)
  for(const s of [-1,1]){
    const x=w*s
    m.post(x,2.096,z,3.103,.061,hierro,M.metal,6)
    m.ellipsoid(x,5.193,z,.103,.106,.103,albero,M.metal,6,3)
  }
  const pos=i=>[w*(i/8-1),5.139-1.025*Math.sin(Math.PI*i/16),z]
  const tonos=[0xf7decd,0xd78de1,0xfff0ce,0xe96a9b,0x90d3c9]
  for(let i=1;i<=16;i++){
    const [u,v]=pos(i)
    m.tube(pos(i-1),pos(i),.019,.019,hierro,M.metal,4,false)
    if(i===16)continue
    const color=tonos[(j+i)%tonos.length]
    if(i%2===0){
      const base=v-.307
      m.post(u,base+.144,z,.179,.033,hierro,M.metal,5)
      m.ellipsoid(u,base,z,.202,.222,.202,color,M.lamp,9,5)
      m.post(u,base-.212,z,.059,.096,albero,M.metal,7)
      if(i===6 || i===12)city.fixture(p(u,z),y+base,.386)
    }else{
      const a=[u-.382,v,z],b=[u+.373,v,z],c=[u-.057,v-.651,z+.039]
      m.tri(a,b,c,color,M.cloth)
      m.tri(a,c,b,color,M.cloth)
    }
  }
}

// Anillos concéntricos con aristas compartidas para que el círculo
// blanco quede enrasado con el albero también al cambiar la pendiente.
function coso(site){
  const {m,on}=site,t=.019
  const radios=[0,1.58,3.257,4.904,6.508,8.118,9.731,11.413,radio-3.143,radio-3.051,14.803,radio+.114]
  for(let i=1;i<radios.length;i++){
    const linea=i===9
    const vertice=(r,j)=>{
      const u=r*Math.sin(j*TAU/tramos),v=r*Math.cos(j*TAU/tramos)
      return m.vertex(on(u,v,t),UP,linea?0xfff0c6:0xf0d8a4,linea?M.plaster:M.sand,u/4.713,v/4.713)
    }
    let a=vertice(radios[i],0),b=vertice(radios[i-1],0)
    for(let j=1;j<=tramos;j++){
      const c=vertice(radios[i],j),d=vertice(radios[i-1],j)
      m.index(a,c,b)
      if(i>1)m.index(b,c,d)
      a=c;b=d
    }
  }
  surface(site,rueda(0,0,radios.at(-1),tramos),t)
}

function placita(site){
  const {m,h,tree}=site
  coso(site)
  for(let j=0;j<tramos;j++){
    if(j%30===0 || j%30===29)continue
    barrera(site,j)
  }
  for(const s of [-1,1])porton(site,s)
  for(const j of [7,15,23,37,45,53])burladero(site,j)
  for(let i=0;i<3;i++)guirnalda(site,(i-1)*7.813,i)
  for(const s of [-1,1]){
    const x=4.578*s,z=-13.816,y=h(x,z)+.024
    tree(x,z,'bench',.92,-.31*s)
    for(const t of [-1,1])maceta(m,x+t*1.482,y,z,.281,s>0?0xc84357:0xffe6bc)
    maceta(m,s*2.438,h(s*2.438,15.417)+.021,15.417,.443,s>0?0xe86486:0xffe6bc)
  }
  senda(site,[[0,16.209],[0,18.436]],2.642,0xdec29c,M.paving,.032)
  tree(10.871,-16.196,'palm',8.414)
  tree(-17.325,-.484,'palm',7.528)
  tree(17.333,-.451,'palm',8.83)
  tree(6.414,17.776,'lamp',4.673)
}

function atrio(site){
  const {m,h,tree}=site
  solado(site,[[-4.663,-.099],[4.663,-.099],[4.663,3.588],[-4.663,3.588]],0xe4c3a2)
  for(const s of [-1,1]){
    const u=s*1.528
    maceta(m,u,h(u,.598)+.017,.598,.335)
    tree(s*5.438,1.959,'palm',7.203)
  }
  if(site.city.survey){
    senda(site,[[-4.155,2.055],[-13.165,2.068],[-17.452,3.513]],1.788,0xe4c3a2,M.paving,.029)
    tree(-11.753,-1.741,'palm',8.727)
    tree(-8.448,.471,'bench',.928,Math.PI)
  }
}

function centro(m,b,city,detalle){
  return volumen(m,b,city,cal,({i,w,wall,low,base})=>{
    const portada=i===(city.survey?4:0)
    wall()
    paño(m,0,(low+base+.586)/2,.016,w,base+.586-low,verde)
    m.box(0,3.927,.091,w+.132,.198,.36,0xe6d4bb,M.ashlar)
    if(i===5 || w<3.149)return
    if(portada){
      m.box(0,3.139,.083,Math.min(w-.163,7.033),.891,.139,verde,M.metal)
      letters(m,'ASOCIACIÓN DE VECINOS',[0,3.349,.165],[1,0],5.948,.263,cal)
      letters(m,'PARAJE GUILLÉN',[0,2.997,.165],[1,0],6.951,.398,cal)
      m.box(0,base+1.023,.082,1.925,2.693,.163,0x2d594d,M.metal)
      for(const t of [-1,1]){
        paño(m,.444*t,base+1.445,.171,.799,1.338,0x365056,M.window)
        m.box(.067*t,base+1.012,.202,.031,.277,.051,albero,M.metal)
      }
    }
    for(const s of w>5?[-1,1]:[0]){
      const x=w*.326*s
      paño(m,x,base+1.735,.033,1.301,1.261,0x335064,M.window)
      if(!detalle)continue
      reja(m,x,base+1.735,.133,1.305,1.328,verde)
      m.box(x,base+1.043,.104,1.436,.112,.279,0xeac09b,M.ashlar)
    }
  },4.127,0xe3d3bd)
}

// El camino real pasa por el lado este de la plaza. En el trazado local
// se conserva su forma junto a la pista que atraviesa los invernaderos.
export function guillen(world){
  const {city}=world,real=city.survey
  const x=real?5549.92:5590.94,z=-638.02,a=-2.403
  const b=real?parcela(city,5548.94,-664.18,''):casaLibre(city,5589.96,-664.18,9.17,8.29,-1.915,1,'industrial')
  if(b){
    b.height=4.127
    b.modelo=centro
    const {x,z,yaw}=frente(contorno(b),real?4:0)
    plaza(world,{local:[x,z,yaw],real:[x,z,yaw]},atrio,21,278)
  }
  const {p}=plaza(world,{local:[x,z,a],real:[x,z,a]},placita,24,328)
  const vista={key:'Guillen',description:'Paraje Guillén · placita vecinal',aliases:'Cintas Balsa Rápalo',
    access:p(4.558,3.967),face:p(.821,15.775),pitch:-.076,hour:17.521}
  connectStreet(city,vista,p(0,18.436),p(0,12.614),p(0,.112))
  vistaBarrio(city,'La Cañada',vista)
}
