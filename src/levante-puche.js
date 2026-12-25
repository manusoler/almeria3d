import { M, tint, UP } from './mesh.js'
import { nearest, offset, pose } from './math.js'
import { forecourt } from './forecourt.js'
import { bars } from './precinct.js'
import { paving, ribbon, surface } from './suelo.js'
import { contorno, frente, libre, maceta, paño, volumen } from './levante-arquitectura.js'
import { cal, crema, mata, naranjo } from './levante-jardin.js'
import { asignarBloque, mairena, ventana } from './levante-puche-norte.js'
import { cantores } from './levante-puche-parque.js'
import { vistaBarrio } from './vistas-barrio.js'

const tonos=[0xfaf5e5,0xfef9f4,0xfdfdf2,0xf9eedf,0xf6f5ee,0xeee7d7]
const puertas=[0x336585,0x2d6871,0x783c28,0x525b53,0x295a87]
const azul=0x284e77,barro=0xb86243

function puerta(m,x,y,c,detail){
  paño(m,x,y+1.079,.066,1.193,2.371,0x716654)
  paño(m,x,y+1.052,.078,1.103,2.222,c,M.metal)
  if(!detail)return
  for(const v of [.521,1.554]){
    paño(m,x,y+v,.082,.902,.841,tint(c,.529))
    paño(m,x,y+v,.096,.815,.753,tint(c,1.341),M.metal)
  }
  m.box(x+.435,y+1.01,.136,.075,.211,.098,0xc0ad8f,M.metal)
  m.box(x,y+2.313,.157,1.573,.126,.389,cal,M.marble)
}

function casaPatio(m,b,city,detail){
  const seed=Math.abs(b.seed),c=puertas[seed%puertas.length]
  const {libres,front}=b.puche
  return volumen(m,b,city,tonos[seed%tonos.length],({i,w,base,wall})=>{
    wall()
    if(!(libres & 1<<i))return
    const principal=i===front,l=w/2
    paño(m,0,base+.231,.027,w,.691,i%3?0xe1c6a9:c,M.porcelain,[0,0,w/1.49,.451])
    if(detail && principal)m.box(0,b.height-.098,.043,w+.08,.159,.178,cal,M.marble)
    if(!detail && !principal)return
    if(!principal && w<2.941)return
    const n=Math.max(1,Math.floor(w/2.132)),dx=w/n
    for(let k=0;k<n;k++){
      const x=-l+dx*(k+.5)
      if(principal && !k)puerta(m,x,base,c,detail)
      else ventana(m,x,base+1.467,Math.min(1.253,dx*.624),1.187,seed+k,detail && (principal || w>4.03),true,c)
    }
    if(!detail || !principal)return
    const y=b.height-.492
    m.box(-l+.296,y-.378,.115,.267,.233,.193,0xddd5bb,M.metal)
    m.tube([-l,y,.103],[l,y,.103],.021,.024,0x675a4b,M.rubber,4,false)
    if(seed%4===0){
      m.tube([l-.212,y,.115],[l-.212,y+.327,.75],.042,.033,0x686865,M.metal,6)
      m.box(l-.212,y+.34,.821,.287,.176,.347,0x595c5e,M.metal)
      m.box(l-.212,y+.246,.829,.174,.031,.24,0xffefb9,M.lamp)
    }
  },b.height,seed%2?0xd4b499:0xb97864)
}

function galeria(m,w,y,color,detail,seed){
  const alto=.944,vuelo=.837
  m.box(0,y-.081,vuelo*.441,w,.161,vuelo+.114,cal,M.plaster)
  if(!detail){
    paño(m,0,y+.406,vuelo,w,.827,color,M.rail,[0,0,w*.51,1])
    return
  }
  bars(m,w,vuelo,y,alto,color,.148)
  for(const s of [-1,1])m.at(pose(s*w*.5,y,vuelo*.5,Math.PI*.5),()=>bars(m,vuelo,0,0,alto,color))
  if(seed%3===0)maceta(m,w*.409,y,.443,.243,0xd95168)
  // El siguiente dúplex queda una crujía más atrás. Un alero quebrado
  // marca la galería de acceso y la sombra cambia a lo largo del día.
  for(const s of [-1,1]){
    const x=s*w*.29
    m.box(x,y+1.353,.79,.073,2.707,.072,color,M.metal)
    m.box(x,y+2.708,.544,w*.397,.146,1.075,cal,M.plaster)
    for(let i=0;i<5;i++)m.box(x+w*(i-2)*.077,y+2.82,.647,.113,.135,1.294,barro,M.iroko)
  }
}

function duplex(m,b,city,detail){
  const seed=Math.abs(b.seed),c=seed%2?azul:0x436c60
  const {libres,front,sector}=b.puche
  const n=Math.max(2,Math.round((b.height-.481)/3.18)),f=(b.height-.313)/n
  const doble=n>=4 && sector==='sur'
  return volumen(m,b,city,tonos[seed%tonos.length],({i,w,base,wall})=>{
    wall()
    if(!(libres & 1<<i))return
    const principal=i===front
    if(detail && (principal || w>6.88))m.box(0,b.height-.127,.058,w+.083,.247,.251,cal,M.plaster)
    if(!principal && (w<3.667 || !detail))return
    const k=Math.max(1,Math.floor(w/2.709)),dx=w/k
    const paso=principal && doble && w>7.93
    if(principal && sector==='centro' && n===2){
      paño(m,0,f*1.555,.029,w,1.543,azul)
    }else{
      paño(m,0,base+.293,.023,w,.927,seed%4?0xdfbb99:0xbf8969,M.plaster)
    }
    for(let j=0;j<n;j++){
      const nivel=j?j*f:base
      for(let a=0;a<k;a++){
        const x=(a+.5)*dx-w/2
        if(principal && (!j && a===0 || j===2 && paso && a===k-1)){
          puerta(m,x,nivel,c,detail)
        }else{
          ventana(m,x,nivel+f*.542,Math.min(dx*.617,1.476),1.321,seed+j+a,detail && principal,j===0,c)
        }
      }
    }
    if(paso)galeria(m,w-.244,f*2,c,detail,seed)
    if(!detail || !principal)return
    for(const s of [-1,1]){
      const x=s*.48*w
      m.box(x,b.height*.5,.087,.134,b.height,.146,0xe3dece,M.metal)
      if(!paso && w>8){
        m.box(s*w*.264,f+.137,.297,w*.331,.111,.684,cal,M.plaster)
        m.at(pose(s*w*.264,0,0),()=>bars(m,w*.327,.653,f+.202,.919,c,.143))
      }
    }
  },b.height,0xce876c)
}

// Evita poner puertas en medianeras de las casas agrupadas. Los frentes
// de casa-patio se abren a las callejas peatonales y también a las placetas.
function vivienda(city,b,sector){
  const pts=contorno(b)
  let score=-Infinity,front=-1,libres=0
  for(let i=0;i<pts.length;i++){
    const {x,z,w,yaw}=frente(pts,i)
    if(w<2.287 || city.buildingAt(...offset([x,z],0,.518,yaw)))continue
    libres|=1<<i
    let value=Math.min(w,14)*.393
    for(const e of city.net.grid.cell(x,z)){
      const q=nearest(x,z,e.a,e.b)
      if(q.d>19.12 || q.d<1.261)continue
      const dot=(Math.cos(yaw)*(q.z-z)-Math.sin(yaw)*(q.x-x))/q.d
      if(dot>.633)value=Math.max(value,dot*7.33+Math.min(w,14)*.393-q.d*.239)
    }
    if(value>score){front=i;score=value}
  }
  if(front<0)return
  b.puche={sector,libres,front}
  b.modelo=sector==='centro' && b.height<5?casaPatio:duplex
}

function placeta(site){
  const {m,h,rect,tree,rng}=site
  const borde=[[-5.373,-7.263],[5.373,-7.263],[5.373,7.263],[-5.373,7.263]]
  paving(site,borde,0xeacaae,M.tile,-.036)
  surface(site,borde,-.035)
  ribbon(site,borde,.167,barro,M.paving,-.027,true)
  for(const s of [-1,1]){
    const u=s*3.794,v=-s*4.371
    const col=s>0?0xc55681:0xe37f34
    tree(u,v,'tree',6.19)
    const parterre=[[u-.897,v-1.727],[u+.897,v-1.727],[u+.897,v+1.727],[u-.897,v+1.727]]
    paving(site,parterre,0xbd8457,M.dirt,.062)
    ribbon(site,parterre,.177,crema,M.marble,-.043,true,.317)
    rect(u,v,1.877,3.519,.278)
    for(let i=0;i<8;i++){
      const x=u+(i%2?.44:-.44),z=v+(Math.floor(i/2)-1.5)*.81
      mata(m,x,h(x,z)+.133,z,.382,col,rng)
    }
    const x=u-s*1.351
    m.at(pose(x,h(x,v),v,s*Math.PI*.5),()=>{
      m.box(0,.162,0,2.698,.521,.439,crema,M.plaster)
      m.box(0,.421,0,2.771,.117,.591,barro,M.porcelain)
    })
    rect(x,v,.581,2.768,.481)
    naranjo(site,u,-v)
  }
  // Rombos de barro y cerámica en el centro del cruce.
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const u=(i-j)*.561,v=(i+j)*.561
    const q=(x,z)=>[x,h(x,z)-.014,z]
    m.quad(q(u-.533,v),q(u,v+.533),q(u+.533,v),q(u,v-.533),i===j?azul:i+j?crema:barro,M.porcelain,undefined,UP)
  }
}

export function* elPuche(world){
  const {city}=world,real=city.survey
  let n=0
  for(const b of city.blocks.scan(2730,-1159,3074,-426)){
    if(++n%36===0)yield
    const {cx:x,cz:z}=b
    if(b.monument || b.modelled || b.modelo || b.minHeight || b.name || b.holes || b.facades ||
      b.passages || b.party || b.plinth || !b.points || b.points.length>26)continue
    if(!real){
      if(x<2800 || x>3003 || z< -1137 || z> -466 || b.type!=='yes' || b.height>13.7)continue
      vivienda(city,b,z< -990?'norte':z< -738?'centro':'sur')
    }else if(z< -990 && z> -1155 && x>2777 && x<3059 && b.type==='yes' && b.levels===4 && b.points.length===8){
      asignarBloque(b)
    }else if(z< -769 && z> -978 && x>2747 && x<3050 && b.type==='house' && b.height<4.2){
      vivienda(city,b,'centro')
    }else if(z< -430 && z> -701 && x>2824 && x<3013 && (b.type==='house' || b.type==='apartments')){
      vivienda(city,b,'sur')
    }
  }
  if(real)yield* mairena(world)
  const [x,z,a]=real?[2860,-813,-.071]:[2930,-740,-.061]
  if(libre(city,x,z,10.824,14.733,a)){
    const {p}=forecourt(world,[x,z,a],placeta,12,247)
    vistaBarrio(city,'El Puche',{key:'Placeta',description:real?'Casas patio · Espejo del Mar':'Placeta de El Puche',
      access:p(1.364,5.63),face:p(-2.44,-4.75),pitch:-.061,hour:15.046})
  }
  if(real)vistaBarrio(city,'El Puche',{key:'Tonas',description:'Dúplex de la calle Tonás',
    access:[2964.2,-568.796],face:[2945.511,-577.385],pitch:-.239,hour:11.114})
  yield
  yield* cantores(world)
}
