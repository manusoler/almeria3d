import { along, distance, mix, offset, pose, smooth } from './math.js'
import { M } from './mesh.js'
import { paving, ribbon, surface } from './suelo.js'
import { cancela, cubo, galeriaPolvora, indicador, lienzo, rejilla } from './torres-castillo.js'

const caliza=0xffeed4,sillar=0xf5dfbd,barro=0xd6ac7d,hierro=0x594634
const medio=Math.PI/2
const nivel=s=>s.city.survey?1.475:.136
const ejePolvora=-1.754

// Los muros se miden desde el patio nivelado. La cámara comprueba su
// altura desde la ladera original, mucho más baja al pie de la Pólvora.
function solido(s,contorno,tope){
  const {city,y}=s
  const pie=Math.min(...contorno.map(([x,z])=>city.land.height(x,z)))
  city.solidShape(contorno,y+tope-pie)
}

function terraza(s){
  const rect=(u,v,w,d,tope,giro=0)=>{
    const p=(x,z)=>s.p(...offset([u,v],x*w/2,z*d/2,giro))
    solido(s,[p(-1,-1),p(1,-1),p(1,1),p(-1,1)],tope)
  }
  return {...s,rect}
}

// Los adarves del plano real rodean los seis cubos. El paramento se
// retranquea para dejar las sendas en la cara exterior de cada torre.
function linea(s,a,b,alto,d,almenas=false,huecos=false,base=nivel(s)){
  const [u,v]=along(a,b,.5),giro=Math.atan2(b[1]-a[1],b[0]-a[0])
  const w=distance(a,b)+.041
  s.m.at(pose(u,base,v,giro),()=>lienzo(s.m,w,alto,d,almenas,huecos))
  s.rect(...offset([u,v],0,-d*.5,giro),w,d,base+alto,giro)
}

// El semicírculo de cada torre se usa también en colisiones. El
// espacio cubierto de la Pólvora deja libres las dos primeras dovelas.
function torre(s,c,r,alto,giro,galeria=false,almenas=true,base=nivel(s)){
  const {m,p}=s
  const xy=(u,v)=>offset(c,u,v,giro)
  const arco=Array.from({length:17},(_,j)=>{
    const a=j*Math.PI/16
    return p(...xy(-Math.cos(a)*r,-Math.sin(a)*r))
  })
  m.at(pose(c[0],base,c[1],giro),()=>{
    cubo(m,r,alto,almenas,true)
    if(galeria)galeriaPolvora(m,r,alto)
    else lienzo(m,2*r,alto,1.26,false)
  })
  if(galeria){
    const boca=1.712
    for(const signo of [-1,1])s.rect(...xy(signo*(r+boca)*.5,-1.174),r-boca,2.351,alto,giro)
    s.soffit(...xy(0,-1.219),2*boca,2.487,base+3.274,giro)
    s.rect(...xy(0,-3.775),4.371,1.791,alto,giro)
    arco.push(p(...xy(boca,0)),p(...xy(boca,-3.148)),p(...xy(-boca,-3.148)),p(...xy(-boca,0)))
  }
  solido(s,arco,alto+base)
}

function puerta(s){
  const real=!!s.city.survey,x=real?10.126:19.67,z=real?13.808:15.981
  const h=7.292,d=1.705,radio=2.137,b=real?.683:.122
  const n=real?-15.988:-19.924,sur=real?23.061:29.924
  for(const [u,v] of [[n,z-radio],[z+radio,sur]])linea(s,[x,u],[x,v],h,d,true,false,b)
  s.m.at(pose(x+d*.5,b,z,medio),()=>cancela(s.m,radio,h,d))
  s.soffit(x+d*.5,z,d,2*radio,b+3.445)
  for(const [v,r,tope] of [[real?-18.238:n,real?3.336:3.892,8.678],[3.255,3.878,8.297],[sur,real?3.021:3.711,8.183]]){
    const u=x+(real?4.514:3.446)
    torre(s,[u,v],r,tope,medio,false,true,b)
    const a=real && v<0?x+3.267:x
    s.m.at(pose(a,b,v,medio),()=>lienzo(s.m,2*r,tope,u-a,false,false))
    s.rect((u+a)*.5,v,u-a,2*r,tope)
  }
  return {x,z}
}

function escalera(s,origen,a){
  const {m,city,p}=s
  const xy=(x,z)=>offset(origen,x,z,a),q=(x,z)=>p(...xy(x,z)),base=nivel(s)
  const n=28,ancho=1.88,d=.327,alto=4.578,h=alto/n,fin=-4.95,inicio=fin+n*d,tope=fin-3.056
  const peldaño=(x,len,y)=>{
    m.box(x,y/2-.155,ancho/2,len,y+.31,ancho,sillar,M.ashlar)
    m.box(x,y-.025,ancho/2,len+.026,.05,ancho,caliza,M.marble)
    m.box(x,y+.094,ancho+.114,len,.47,.228,barro,M.ashlar)
  }
  m.at(pose(origen[0],base,origen[1],a),()=>{
    for(let i=0;i<n;i++)peldaño(inicio-(i+.5)*d,d,(i+1)*h)
    peldaño((fin+tope)*.5,fin-tope,alto)
    for(const z of [-.025,ancho+.128]){
      for(let j=0;j<=7;j++)m.post(inicio-j*4*d,.124+h*j*4,z,.952,.029,hierro,M.metal,6)
      m.tube([inicio,1.063,z],[fin,alto+1.063,z],.038,.037,hierro,M.metal,7)
      m.tube([fin,alto+1.063,z],[tope,alto+1.063,z],.038,.037,hierro,M.metal,7)
      m.post(tope,alto,z,1.063,.033,hierro,M.metal,6)
    }
    m.box(tope,alto+.389,ancho*.5,.249,1.1,ancho+.407,sillar,M.ashlar)
  })
  const x=(inicio+tope)/2
  city.addStep(...q(x,ancho/2),inicio-tope,ancho+.12,s.a+a,s.y+base,
    u=>Math.min(n,Math.ceil((inicio-x-u)/d))*h)
  s.rect(...xy(x,ancho+.118),inicio-tope+.137,.239,alto+.36,a)
  s.rect(...xy(tope,ancho/2),.265,ancho+.18,alto+1.05,a)
  return [q(inicio+1.097,.927),q(inicio-.5*d,.927),q(fin-.38,.927),q(fin-2.117,.927)]
}

function noria(s){
  const real=s.city.survey,a=-.387
  const eje=real?[-24.92,5.017]:[-35.164,5.84]
  const punto=(x,z)=>offset(eje,x,z,a)
  const centro=punto(-4.124,-5.196)
  torre(s,centro,5.412,7.991,a,false,false)
  linea(s,punto(-9.761,-3.971),punto(2.653,-3.971),7.919,2.058)
  linea(s,punto(-9.711,0),punto(10.726,0),4.58,4.156,false,true)
  if(real)linea(s,punto(10.665,0),[-6.613,-2.523],5.061,4.476)
  const subida=escalera(s,eje,a)
  return {centro,subida,ala:punto(-9.699,0)}
}

function patio(s,polvora,puerta,noria){
  const real=s.city.survey,{x,z}=puerta
  const a=real?[-3.834,23.64]:[-2.973,31.812]
  const sur=real?[-7.123,28.123]:[-6.93,32.872]
  const surOeste=offset(polvora,.487,2.117,0)
  const norteOeste=offset(polvora,0,-2.796,0)
  const dentro=(u,v)=>offset(polvora,u,v,ejePolvora)
  const recinto=[surOeste,sur,a,[x+.893,a[1]],[x+.893,z+2.267],[x+5.816,z+2.267],
    [x+5.816,z-2.267],[x+.891,z-2.267],[x+.891,-5.206],
    ...(real?[[-10.259,-5.27]]:[[-14.406,-6.387],[-24.74,2.64]]),noria.ala,norteOeste,dentro(2.64,-3.847),dentro(-2.482,-3.847)]
  linea(s,sur,surOeste,5.277,1.28,true,true)
  linea(s,a,sur,5.189,1.736)
  linea(s,[x+.162,a[1]],a,5.128,1.63,true)
  linea(s,norteOeste,noria.ala,4.613,1.127,false,true)
  if(real)linea(s,[6,-3.947],[x+.096,-4.731],6.397,1.369)
  const ochava=real?[-5.547,29.03]:[-4.574,33.081]
  torre(s,ochava,2.725,2.125,-2.766,false,false)
  // El MDT baja más de diez metros en el lado de poniente. Sostener
  // la plaza en la cota del zaguán y bajar solo al entrar por levante.
  const h=(u,v)=>mix(nivel(s),s.h(u,v)+.018,smooth(x-6.548,x+5.816,u))
  const sitio={...s,h,on:(u,v,t=0)=>[u,h(u,v)+t,v]}
  paving(sitio,recinto,0xf5ddb7,M.tile,0,4.472,[],1.378)
  surface(sitio,recinto,0)
  const f=real?[-26.561,17.891]:[-29.237,18.733]
  s.m.at(pose(f[0],h(...f)+.018,f[1],.168),()=>rejilla(s.m))
  ribbon(sitio,[[-2.047,9.411],[-2.047,20.382],[-16.85,20.382],[-24.217,18.272]],.241,barro,M.marble,.025)
  for(const [u,v] of [[real?-16.904:-17.51,8.054],[real?-31.717:-33.873,12.948],[real?-22.374:-23.136,23.41]]){
    const palma=s.tree(u,v,'palm',3.551)
    if(palma)palma.y=s.y+h(u,v)
  }
  for(const [u,v,a,t] of [
    [...dentro(-2.82,.806),ejePolvora,'POLVORA'],
    [real?-15.26:-25.46,real?3.215:3.98,-.387,'NORIA'],
    [f[0]-1.715,f[1]-.811,-.936,'SILO']
  ]){
    s.m.at(pose(u,h(u,v),v,a),()=>indicador(s.m,t))
    s.rect(u,v,1.103,.121,1.146,a)
  }
  return sitio
}

export function* castilloCristiano(sitio){
  const s=terraza(sitio)
  const entrada=puerta(s)
  yield
  const n=noria(s)
  const poniente=s.city.survey?[-50.547,21.173]:[-45.371,23.41]
  torre(s,poniente,4.812,8.954,ejePolvora,true)
  yield
  const suelo=patio(s,poniente,entrada,n)
  return {suelo,poniente,entrada,n,ejePolvora}
}
