import { M, UP } from './mesh.js'
import { along, distance, offset, pose, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { ribbon, settleGarden } from './suelo.js'
import { solado } from './plazas.js'
import { agave } from './nature.js'
import { libre } from './levante-arquitectura.js'
import { arcilla, cal, crema, mata, panel } from './levante-jardin.js'
import { vistaBarrio } from './vistas-barrio.js'

const marino=0x184665,agua=0x167b81,aluminio=0x9aadb8,arena=0xe6c79c
const plaza=[3377.47,3025.642,-.056]

// La glorieta es el ensanchamiento semicircular entre la vía ciclista
// y el paseo. El norte de la rosa conserva la orientación del plano.
function rosa({m,on,a}){
  const rosa=(t,r)=>[r*Math.sin(t-a),-1.947-r*Math.cos(t-a)]
  const q=(t,r,h=.034)=>on(...rosa(t,r),h)
  for(let i=0;i<48;i++){
    const t=i*TAU/48,v=(i+1)*TAU/48
    m.tri(q(0,0,.012),q(t,3.825,.012),q(v,3.825,.012),cal,M.marble,UP)
    m.quad(q(t,3.711),q(t,3.932),q(v,3.932),q(v,3.711),i%4?marino:agua,M.porcelain,undefined,UP)
    if(i%3)continue
    const r=i%6?2.283:2.913
    for(const s of [-1,1]){
      m.tri(q(t,.313),q(t+s*.287,.972),q(t,r),i%6?s>0?agua:0x5fa09b:s>0?marino:arcilla,M.porcelain,UP)
    }
  }
  m.post(0,.026,-1.947,.033,.465,arena,M.marble,20)
  m.post(0,.052,-1.947,.026,.267,marino,M.porcelain,16)
  for(const [i,n] of ['N','E','S','O'].entries()){
    const [x,z]=rosa(i*TAU/4,3.294)
    letters(m,n,[x,.045,z],[1,0],.529,.727,marino,(u,v)=>on(x+u,z-v,.046))
  }
}

// Una pareja de toldos tensados sobre el asiento. Cada paño nace entre
// tres puntales, con los bajos curvos y las esquinas a distinta altura.
function lona(m,p,q,r,tone){
  const n=7
  const punto=(i,j)=>{
    const u=i/n,v=j/n,t=1-u-v,k=u*v+v*t+t*u
    const a=axis=>p[axis]*u+q[axis]*v+r[axis]*t
    return [a(0),a(1)-1.671*k,a(2)]
  }
  for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){
    const a=punto(i,j),b=punto(i+1,j),c=punto(i,j+1)
    m.tri(a,b,c,tone,M.cloth)
    if(j+i+1<n)m.tri(b,c,punto(i+1,j+1),tone,M.cloth)
    const borde=(x,z)=>m.tube(x,z,.021,.021,cal,M.iroko,5,false)
    if(!i)borde(a,c)
    if(!j)borde(a,b)
    if(j+i===n-1)borde(b,c)
  }
}

function velas(site){
  const {m,h,prop,tree,city,p,a}=site
  const mastil=(x,z,y)=>{
    const k=h(x,z)
    m.post(x,k-.43,z,y-k+.681,.062,aluminio,M.chrome,9,.044)
    m.post(x,k-.073,z,.317,.143,marino,M.metal,9)
    m.post(x,y+.194,z,.092,.073,marino,M.metal,8)
    m.ellipsoid(x,y+.316,z,.073,.078,.073,cal,M.lamp,7,4)
    prop(x,z,.102,y+.39)
    return [x,y,z]
  }
  for(const s of [-1,1]){
    const mastiles=[[1.271*s,-8.417,3.802],[7.631*s,-3.324,3.537],
      [4.507*s,-7.517,4.963],[4.59*s,-3.762,3.378]]
    if(!mastiles.every(([u,v])=>libre(city,...p(u,v),.52,.52,a)))continue
    const [l,r,c,f]=mastiles.map(q=>mastil(...q))
    lona(m,l,f,c,cal)
    lona(m,r,c,f,s<0?0x4ea2ab:0xe9a062)
    tree(4.663*s,-5.616,'bench',.93,Math.PI+s*.778)
    tree(8.76*s,-3.875,'palm',8.116)
    tree(5.543*s,-9.438,'palm',6.744)
  }
}

function glorieta(site){
  const {m,on,tree,rng}=site
  const curva=(r,t)=>[r*Math.sin(t),-r*Math.cos(t)]
  const borde=Array.from({length:29},(_,i)=>curva(9.813,(i/28-.5)*Math.PI))
  solado(site,[...borde,[9.911,2.942],[-9.993,3.519]],arena,M.paving,-.025)
  ribbon(site,borde,.247,cal,M.marble,.017)
  ribbon(site,[[-9.807,2.781],[.479,2.556],[9.827,2.142]],.224,agua,M.porcelain,-.013)
  rosa(site)
  velas(site)
  for(const s of [-1,1]){
    for(let i=0;i<12;i++){
      const t=s*(.247+i*.097)
      const [x,z]=curva(10.428,t)
      const q=on(x,z,.036)
      if(i%3)mata(m,...q,.481,s>0?0xffc64a:0xdf6e76,rng)
      else agave(m,...q,.826,rng,false)
    }
    tree(s*9.471,-.642,'lamp',6.831)
  }
  panel(site,0,-7.654,0,'RÍO ANDARAX','DESEMBOCADURA')
  panel(site,-8.652,-1.772,-.735,'EL BOBAR','PASEO DE RIBERA')
}

// Se toma el lado del mar de los senderos existentes. El pretil deja
// libres tanto los pasos transversales como el aparcabicis de la plaza.
function pretil(site,l,r){
  const {m,rect,a,p,city,x,z,h,tree,rng}=site
  const w=distance(l,r),turn=Math.atan2(r[1]-l[1],r[0]-l[0])
  const u=(l[0]+r[0])*.5-x,v=(l[1]+r[1])*.5-z
  const pt=(i,d)=>offset([u,v],i,d,turn)
  const centro=pt(0,3.949)
  if(!libre(city,...p(...centro),w-.039,.326,a+turn)){
    if(w>6.56){
      const medio=along(l,r,.5)
      pretil(site,l,medio)
      pretil(site,medio,r)
    }
    return
  }
  const n=Math.ceil(w/2.471)
  m.at(pose(centro[0],h(...centro),centro[1],turn),()=>{
    m.box(0,-.076,0,w+.047,.574,.273,0xd7b98b,M.ashlar)
    m.box(0,.227,0,w+.058,.104,.317,crema,M.marble)
    for(let j=0;j<=n;j++){
      const x=w*(j/n-.5)
      m.post(x,.27,0,.826,.046,aluminio,M.chrome,6)
      m.post(x,.257,0,.072,.089,marino,M.metal,7)
    }
    for(const t of [.516,.779,1.077])m.tube([-w*.5-.026,t,0],[w*.5+.026,t,0],.034,.034,aluminio,M.chrome,6)
  })
  rect(...centro,w-.034,.296,1.124,turn)
  if(w>6.873){
    const pos=pt(.094*w,5.337)
    if(libre(city,...p(...pos),1.378,1.378,turn))tree(...pos,'lamp',5.678,turn)
    for(let i=0;i<4;i++){
      const q=pt((rng()-.5)*w,5.223+rng()*1.747)
      agave(m,q[0],h(...q)-.086,q[1],.549+rng()*.817,rng,false)
    }
  }
}

function paseo(site){
  const {x,z,city}=site
  for(const e of city.net.grid.scan(x-77,z-79,x+77,z+79)){
    if(!e.road.foot || e.road.width!==5 || distance(e.a,[x,z])>72 || distance(e.b,[x,z])>72)continue
    if(e.a[0]<e.b[0])pretil(site,e.a,e.b)
    else pretil(site,e.b,e.a)
  }
}

export function* delta(world){
  const {city}=world,first=city.streetProps.length
  if(!libre(city,...offset(plaza,0,-2.433,plaza[2]),9.742,7.833,plaza[2]))return
  const {p}=forecourt(world,plaza,glorieta,17,261)
  yield
  forecourt(world,[3390,3020,0],paseo,80,277)
  yield
  forecourt(world,[3478,2877,0],paseo,80,277)
  settleGarden(city,first)
  vistaBarrio(city,'La Cañada',{key:'Desembocadura',description:'Paseo de ribera · Desembocadura del Andarax',
    access:p(-4.923,1.764),face:p(3.028,-4.867),pitch:.049,hour:11.726})
}
