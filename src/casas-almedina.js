import { M, tint } from './mesh.js'
import { clamp, offset, pose } from './math.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { farolDePared } from './portadas.js'
import { tramosCerrados } from './pasajes.js'
import { placa, portada, ventana } from './huecos-almedina.js'
import { walkLevel } from './suelo.js'

// Centros de los frentes a pie de calle. El orden de los polígonos y el
// índice del lado pueden cambiar al actualizar los datos de las parcelas.
const cal=0xfffaeb,crema=0xf8e2c8,blanco=0xf9f7f0,pan=0xeed3ab,azul=0x508fbc
const coral=0xd68770,verde=0x9aca8f,albero=0xf3bd56,almagra=0xbc5942,añil=0x336d9b
const piedra=0xf5dfbe,madera=0x855136,caoba=0x6a4230,botella=0x33564c,hierro=0x31383b
const descanso=[
  // Calle del Descanso, del cruce con Aurora al de Espejo.
  [-540.89,69.28,0xffd9c2,coral,0xbe6340],[-541.55,64.89,verde,piedra,botella],
  [-542.49,59.2,albero,0xe29d4c,caoba],[-543.68,52.09,almagra,cal,0x405971],
  [-545.05,40.14,blanco,añil,añil],[-546.33,33.55,albero,cal,botella],
  [-535.99,72.38,crema,piedra],[-537.46,63.83,0xffefcf,pan,botella],
  [-538.12,60.23,cal,pan],[-538.62,56.66,crema,piedra,caoba],
  [-539.2,52.72,azul,cal,añil,'Descanso'],[-541.87,34.86,cal,pan,añil,'Espejo'],
  // Escaleras, mirador y el frente a la ladera de la Alcazaba.
  [-548.16,28.73,crema,cal],[-550.27,23.85,cal,piedra,botella],
  [-551.63,20.67,0xe3b494,cal],[-552.75,18.29,cal,pan],[-554.78,14.36,crema,cal,botella],
  [-568.89,13.64,coral,cal],[-572.88,14.2,blanco,pan,caoba],
  [-588.24,16.3,cal,piedra,botella,'Cruces Bajas'],
  [-535.82,9.81,blanco,pan,añil],[-539.61,17.8,cal,0xd18c66],
  [-519.86,12.12,almagra,cal,caoba],[-509.58,10.41,pan,blanco]
]
const clarin=[
  [-638.82,78.08,cal,pan],[-638.98,74.66,0xe4ac77,cal],[-639.26,70.94,crema,coral],
  [-639.52,67.12,blanco,piedra,botella],[-639.62,63.39,azul,cal,añil],[-639.76,59.55,cal,pan],
  [-635.98,61.81,crema,cal,botella],[-635.72,67.45,blanco,piedra],
  [-635.54,71.19,pan,cal],[-635.31,75,cal,piedra],[-635.12,78.81,crema,0xd6ac8a],
  [-639.16,51.69,cal,coral,caoba,'Clarín'],[-638.97,47.25,pan,cal,botella],
  [-638.85,43.55,cal,piedra],[-638.53,39.1,crema,0xc48554],[-637.73,31.59,coral,cal],
  [-636.08,51.4,blanco,pan],[-636.24,47.16,crema,cal],[-636.28,44.14,coral,piedra],
  [-636,40.96,cal,pan],[-635.4,37.51,blanco,piedra,añil],
  [-634.77,33.86,0xf6ce88,cal],[-634.16,30.36,blanco,piedra,botella],
  [-629.59,24.01,crema,cal,añil,'Cruces Bajas'],[-624.44,23.88,cal,pan],[-621.05,23.61,pan,cal],
  [-614.87,22.98,coral,cal],[-611.4,22.54,blanco,piedra],[-604.87,21.94,crema,cal],
  [-637.81,20.04,cal,0xc69965,botella],[-644.11,19.69,pan,cal],[-648.06,23.94,blanco,piedra]
]
const cepero=[
  [-497.99,73.28,blanco,pan],[-494.31,72.38,crema,cal],[-491.39,71.66,cal,pan],
  [-479.79,71.68,0xf2bc93,cal,botella],[-470.53,71.22,cal,piedra],[-464.49,70.36,pan,cal],
  [-458.95,69.33,crema,blanco,caoba],[-457.66,56.55,blanco,pan],
  [-459.66,47.73,cal,piedra,botella,'Molino Cepero'],[-470.56,45.75,pan,cal],
  [-455.44,50.21,crema,pan],[-455.84,45.73,blanco,pan],[-456.15,42.31,pan,cal],
  [-456.72,38.66,cal,piedra,añil],[-457.36,34.92,crema,cal],
  [-458.39,29.52,blanco,piedra,botella],[-459.91,22.05,crema,cal],
  [-461.18,15.82,0xedc790,blanco,caoba],[-462.89,7.96,cal,pan,botella,'Almanzor'],
  [-508.44,51.95,cal,piedra,añil],[-515.7,52.66,crema,cal,botella]
]

export function fincaAlmedina(city,x,z){
  for(const b of city.blocks.cell(x,z)){
    if(b.monument || b.modelo || b.modelled || b.plinth || b.minHeight ||
       b.name || b.holes || b.x0>x+.25 || b.x1<x-.25 || b.z0>z+.25 || b.z1<z-.25)continue
    const p=contorno(b)
    for(let i=0;i<p.length;i++){
      const f=frente(p,i)
      if(Math.hypot(f.x-x,f.z-z)<.215)return {b,p,i,...f}
    }
  }
}

function cornisa(m,y,w,c,detalle){
  m.box(0,y-.071,.045,w+.065,.142,.252,c,M.plaster)
  if(detalle){
    m.box(0,y-.163,.047,w,.062,.157,tint(c,.86),M.plaster)
    m.box(0,y-.212,.055,w,.052,.203,c,M.plaster)
  }
}

function alzado(m,{w,base,low},q,datos,top){
  const {marco,detalle}=q
  const {huecos,k,nombre,farol,principal,plantas}=datos
  const t=top-.376,y=base+.58,altura=(t-base)/plantas
  const azulejos=k%4===0
  paño(m,0,(low+y)/2,.009,w,y-low,azulejos?blanco:tint(marco,.753),azulejos?M.porcelain:M.ashlar,
    [0,0,w*(azulejos?4:.42),(y-low)*(azulejos?4:.42)])
  m.box(0,y,.034,w,.062,.094,azulejos?q.madera:marco,M.plaster)
  if(plantas>1)cornisa(m,base+altura,w,marco,detalle)
  cornisa(m,t,w,marco,detalle)
  m.box(0,top-.026,.006,w+.078,.095,.234,marco,M.marble)
  for(const [j,{x,puerta,ancho,nivel,numero}] of huecos.entries()){
    const k2=k+j
    const h=Math.min(2.469,base+altura-nivel-.634)
    if(h>1.662){
      if(puerta)portada(m,x,nivel,ancho,h,q,numero)
      else ventana(m,x,nivel+.662,ancho,h-.662,q,k2)
    }
    for(let i=1;i<plantas;i++){
      const vuelo=principal && (i===1 || k2%2===0)
      const z=base+altura*i+(vuelo?.076:.634)
      const alto=Math.min(vuelo?2.206:1.666,base+altura*(i+1)-z-.645)
      if(alto>1.03)ventana(m,x,z,ancho,alto,q,k2+i,vuelo)
    }
  }
  if(!detalle)return
  if(k%3!==0 && w>2.91){
    const u=w/2-.133,h=top-.245
    m.post(u,low,.114,h-low,.048,tint(marco,.79),M.metal,6)
    for(let c=base+.26;c<h;c+=1.814)m.post(u,c,.114,.079,.065,0x776b5a,M.metal,6)
  }
  if(farol)m.at(pose(-w/2+.299,base+3.287,-.243,0),()=>farolDePared(m,0,0,hierro))
  if(nombre)placa(m,-w/2+.747,t-.454,nombre)
}

function casa(m,b,city,detalle){
  const {color,marco,madera,frentes}=b.almedina
  const q={marco,madera,detalle}
  return volumen(m,b,city,color,f=>{
    f.wall()
    const paño=frentes.get(f.i)
    if(!paño)return
    q.curva=paño.k%5!==2
    alzado(m,f,q,paño,b.height)
  },b.height,0xd2a283)
}

// En seis esquinas el ancho del callejero recorta la planta baja. El
// edificio normal se encarga de los pasos y su techo. Solo se viste el
// paño exterior, dejando libre la embocadura de cada calle transversal.
function esquina({m,b,a,f,w,base,top,cota,detalle},color,marco,madera){
  const q={curva:true,marco,madera,detalle}
  const abrir=(l,r,y,h,alta)=>{
    const n=Math.floor((r-l)/1.893)
    for(let j=0;j<n;j++){
      const t=l+(r-l)*(j+.5)/n,u=t-w/2,nivel=alta?y+.182:cota(t)+.031
      const alto=Math.min(alta?1.883:2.396,h-nivel-.563)
      if(alto<1.42)continue
      if(!alta && j===1)portada(m,u,nivel,1.016,alto,q)
      else ventana(m,u,nivel+(alta?0:.624),1.032,alto-(alta?0:.624),q,j,alta)
    }
  }
  paño(m,0,(base+top)/2,.016,w,top-base,color)
  cornisa(m,top,w,marco,detalle)
  cornisa(m,base+.113,w,marco,detalle)
  abrir(0,w,base,top,true)
  for(const [l,r] of tramosCerrados(b,a,f)){
    const y=Math.min(cota(l),cota(r))-.312
    paño(m,(l+r-w)/2,(y+base)/2,.014,r-l,base-y,color)
    abrir(l+.092,r-.092,y,base,false)
  }
}

function asignaCasa(city,[x,z,color,marco,m=madera,nombre]){
  const solar=fincaAlmedina(city,x,z)
  if(!solar)return
  const {b,p}=solar
  if(b.passages){
    const frentes=b.frentesCentro??=[]
    frentes[solar.i]??=datos=>esquina(datos,color,marco,m)
    return
  }
  const frentes=new Map()
  // En cuesta se mide la altura desde la fachada. Se expresa respecto
  // al centro de la parcela, también en las vistas de larga distancia.
  const cota=city.land.base(b.cx,b.cz)
  b.height+=city.land.base(solar.x,solar.z)-cota
  for(let i=0;i<p.length;i++){
    const {x,z,w,yaw}=frente(p,i),principal=i===solar.i,portal=b.facades?.get(i)?.[0]
    const pt=(u,d)=>offset([x,z],u,d,yaw)
    if(w<1.799 || (!principal && !portal && (w<2.356 || city.buildingAt(...pt(0,.728),.26))))continue
    const k=(Math.abs(b.seed)+i*13)%157
    const y=city.land.base(x,z),techo=cota+b.height-y
    const plantas=clamp(b.levels||Math.round(b.height/3.3),1,Math.max(1,Math.floor((techo-.315)/2.69)))
    const paso=w/Math.max(1,Math.floor((w+.2)/1.873))
    const ancho=clamp(paso*.544,.82,1.232),huecos=[]
    const lado=(k%2?1:-1)*(w-paso)/2
    // Los portales cartografiados mandan. En los demás se elige un
    // hueco que dé a suelo transitable, sin pretil delante de la puerta.
    const disponible=u=>!city.collision(...pt(u,.595),.354) &&
      Math.abs(walkLevel(city,...pt(u,.573))-walkLevel(city,...pt(u,.25)))<.244
    const entrada=portal?(portal.l+portal.r-w)/2:principal?[lado,-lado].find(disponible):null
    const agrega=(u,puerta)=>{
      const nivel=walkLevel(city,...pt(u,.252))-cota+.035
      huecos.push({x:u,puerta,ancho,nivel,numero:puerta?portal?.number:null})
    }
    if(entrada!=null)agrega(entrada,true)
    for(let u=(paso-w)/2;u<w/2;u+=paso){
      if(entrada!=null && Math.abs(entrada-u)<ancho+.464)continue
      if(!city.buildingAt(...pt(u,.376),.154))agrega(u,false)
    }
    const farol=principal && k%4===1 && w>4.18 && plantas>1
    if(farol)city.fixture(pt(-w/2+.299,.662),y+3.197,1.27)
    frentes.set(i,{huecos,k,nombre:principal?nombre:null,farol,principal,plantas})
  }
  b.almedina={color,marco,madera:m,frentes}
  b.modelo=casa
}

export function* casasAlmedina(city){
  if(!city.land.ascent)return
  for(const calle of [descanso,clarin,cepero]){
    for(const parcela of calle)asignaCasa(city,parcela)
    yield
  }
  // Se conservan las anchuras y los sentidos del callejero.
  const solado=new Set(['Calle Descanso','Calle Clarín','Calle Espejo','Calle Cepero',
    'Calle Molino Cepero','Calle Paz','Calle Clavel','Calle Chantre','Calle Cruces Bajas'])
  for(const e of city.net.grid.rect(-676,-3,-437,121))if(solado.has(e.road.name))city.net.enlosar(e.road)
}
