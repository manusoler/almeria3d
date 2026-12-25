import { M, tint } from './mesh.js'
import { mix, offset, pose, TAU } from './math.js'
import { forecourt } from './forecourt.js'
import { agave } from './nature.js'
import { paving, ribbon, surface } from './suelo.js'
import { mata, naranjo } from './levante-jardin.js'
import { esparto } from './levante-cite.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet } from './paseos.js'

const travertino=0xf5dfbd,roca=0xd7b28b,tierra=0xeed6aa,agua=0x50898c,bronce=0x6e5842

// Cara vista de una piedra de balate. Las hiladas no siguen una retícula
// regular, ni se repiten el bisel y la inclinación de cada junta.
function piedra({m,rng},x,y,z,w,h){
  const c=tint(roca,.754+rng()*.437),d=.071+rng()*.116
  const esquina=(i,r,v)=>{
    const [u,t]=[[.104,.047],[.773,.019],[.997,.236],[.961,.803],[.782,.974],[.061,.942],[-.018,.697],[.023,.238]][i]
    return [x+w*(.5+(u-.5)*r),y+h*(.5+(t-.5)*r),z+v]
  }
  const radio=.609+rng()*.316
  for(let i=0;i<8;i++){
    const j=(i+1)%8,a=esquina(i,radio,d),b=esquina(j,radio,d)
    m.tri(a,b,[x+.394*w,y+.611*h,z+d+.048],c,M.plaster)
    m.quad(esquina(i,1,0),esquina(j,1,0),b,a,c,M.plaster)
  }
}

function balate(s,x0,x1,v,cota){
  const {m,h,rng,rect}=s,ancho=x1-x0,n=Math.ceil(ancho/1.716)
  for(let i=0;i<n;i++){
    const iz=x0+ancho*i/n,der=iz+ancho/n,u=(iz+der)*.5
    const nivel=cota(u),base=h(u,v)
    rect(u,v,der-iz,.641,Math.max(.4,nivel-base))
    m.box(u,nivel-1.719,v,der-iz+.023,3.438,.636,0x84634c,M.stone)
    for(let j=0;j<7 && nivel-j*.367>base-.263;j++){
      const a=nivel-(j+1)*.367
      const k=iz+(der-iz)*(.243+rng()*.461)
      const medio=der-k>.92 && rng()<.658?k+(der-k)*.53:der
      piedra(s,iz,a-.036,v+.311,k-iz,.431)
      piedra(s,k,a+.014,v+.311,medio-k,.379)
      if(medio<der)piedra(s,medio,a-.014,v+.309,der-medio,.411)
    }
    for(const f of [.2,.58,.815]){
      const u=mix(iz,der,f)
      m.ellipsoid(u,nivel-.064,v-.113,.39,.189,.381,tint(roca,.941+rng()*.192),M.plaster,6,3)
    }
  }
}

function balsa(s,x,z,w,d,y){
  const {rect,h,m}=s
  rect(x,z,w,d,Math.max(y-h(x,z)+.148,.437))
  m.box(x,y-1.864,z,w,3.636,d,travertino,M.ashlar)
  m.floor(x,y,z,w-.227,d-.217,agua,M.water,[0,0,w/3.321,d/3.321])
  for(const sign of [-1,1]){
    m.box(x+sign*(w-.142)/2,y+.007,z,.147,.219,d+.017,travertino,M.marble)
    m.box(x,y+.008,z+sign*(d-.142)/2,w-.255,.22,.144,travertino,M.marble)
  }
}

// El labio vierte en lámina. La sección se estrecha al acelerar el agua.
function salto(s,x,v,y,fondo){
  const {m,rng}=s
  for(const signo of [-1,1])
    m.box(x+signo*.276,y+.104,v-.118,.098,.322,1.559,travertino,M.marble)
  m.box(x,y-.054,v-.118,.5,.106,1.559,travertino,M.marble)
  m.floor(x,y+.016,v-.119,.477,1.559,0x83aeb0,M.water)
  const punto=(j,u)=>[x+u*(.235-.134*j),y+.015-(y-fondo+.019)*j*j,v+.661+j*.429]
  for(let i=0;i<8;i++){
    const t=i/8,r=(i+1)/8
    m.quad(punto(t,-1),punto(t,1),punto(r,1),punto(r,-1),0x6ab7ba,M.pool,undefined,[0,.36,1])
    for(const k of [-.912,.286,.811])m.tube(punto(t,k),punto(r,k),.022,.018,0xe6fcff,M.jet,4,false)
  }
  for(let i=0;i<14;i++){
    const a=TAU*i/14,u=x+Math.sin(a)*.215,w=v+1.079+Math.cos(a)*.185
    m.ellipsoid(u,fondo+.041,w,.068,.046+rng()*.139,.083,0xc0e8ed,M.jet,5,3)
  }
  s.city.fixture(s.p(x,v+1.173),s.y+fondo+.129,.284)
}

function macizo(s,x,v,k){
  const {m,rng,h}=s
  const color=k%2?0xa998eb:0xffca5e
  for(let j=0;j<5;j++){
    const u=x+(j-2)*.494,z=v+rng()*.834-.416
    mata(m,u,h(u,z)+.078,z,.459+.221*rng(),color,rng)
    esparto(m,u+.141,h(u,z)-.028,z+.317,.461+rng()*.472,rng)
  }
}

function bancoDePiedra(s,x,v){
  const {m,h,rect}=s
  const y=h(x,v)
  m.box(x,y-.137,v,2.211,1.091,.661,travertino,M.ashlar)
  m.box(x,y+.429,v,2.257,.082,.708,travertino,M.marble)
  rect(x,v,2.217,.661,.498)
}

function albercaAlta(s){
  const {m,h,city}=s
  const y=Math.max(h(1.967,-3.464),h(-1.967,-3.464))+.426
  balsa(s,0,0,4.274,6.911,y)
  balate(s,-2.085,2.077,3.716,()=>y-.036)
  balate(s,2.087,11.741,2.218,u=>mix(y,h(u,2.218)+.934,Math.min(1,(u-2.084)*.226)))
  const fondo=h(0,4.065)+.47
  balsa(s,0,5.171,2.272,2.519,fondo)
  salto(s,0,4.077,y+.067,fondo)
  macizo(s,3.917,3.576,1)
  macizo(s,7.871,6.918,3)
  bancoDePiedra(s,3.826,4.783)
  for(const u of [2.915,5.493,7.873,10.362])naranjo(s,u,-.032,.78)
  for(const u of [5.899,8.981,11.039])macizo(s,u,3.128,3)
  const f=(u,v)=>h(u,v)+.041
  const perfil={...s,h:f,on:(u,v,t)=>[u,f(u,v)+t,v]}
  const huella=[[-3.087,4.167],[-1.009,4.419],[2.569,4.06],[7.751,5.044],[8.623,10.775],[-3.087,12.373]]
  paving(perfil,huella,tierra,M.dirt,0,2.348,[],1.257)
  surface(perfil,huella,0)
  for(const u of [5.407,9.188]){
    const nivel=h(u,8.979)
    m.box(u,nivel+.371,8.979,.072,.85,.079,bronce,M.metal)
    m.box(u,nivel+.788,8.979,.099,.063,.113,0xffdb91,M.lamp)
    city.fixture(s.p(u,8.979),s.y+nivel+.776,.13)
  }
}

function partidor(s){
  const {h,city,m,p,rect}=s
  const y=h(0,0)+1.971
  balate(s,-12.383,11.419,0,u=>y+h(u,0))
  const fondo=h(0,1.776)+.499
  balsa(s,0,1.755,1.979,2.681,fondo)
  salto(s,0,.371,y+.096,fondo)
  for(const sign of [-1,1]){
    const x=sign*2.489,z=1.472
    bancoDePiedra(s,x,z)
    macizo(s,sign*5.113,1.546,1)
    macizo(s,sign*7.858,1.393,2)
    macizo(s,sign*10.397,1.536,1)
    for(let j=0;j<5;j++)naranjo(s,sign*(1.986+j*2.602),-3.169,.672+.047*j)
    for(const q of [-1,1]){
      const u=sign*4.033,v=-.162+q*.17
      m.tube([0,y+.142,v],[u,y+h(u,0)+.142,v],.081,.081,travertino,M.marble,5)
    }
    // Los labios de travertino de los canales de reparto quedan a la
    // altura del agua en el encuentro con la caja central.
    const h0=fondo-.037
    for(let i=0;i<5;i++){
      const u=sign*(1.677+i*1.356),v=2.456
      const top=h0+Math.min(0,h(u,v)-h(0,v))
      m.box(u,top-.709,v,1.38,1.387,.482,travertino,M.ashlar)
      m.floor(u,top,v,1.361,.359,agua,M.water)
      for(const q of [-1,1])m.box(u,top-.014,v+q*.202,1.366,.134,.097,travertino,M.marble)
      rect(u,v,1.351,.449,.469)
    }
    for(let i=1;i<=5;i++){
      const x=sign*(i*1.929),z=5.948
      m.at(pose(x,h(x,z),z),()=>{
        m.post(0,-.213,0,.594,.142,travertino,M.marble,7,.072)
        m.post(0,.381,0,.068,.094,0xffdda2,M.lamp,7)
      })
      if(i%2===0)city.fixture(p(x,z),s.y+h(x,z)+.421,.152)
    }
  }
  ribbon(s,[[-12.921,3.846],[-3.987,4.457],[8.489,4.595],[12.879,3.813]],2.801,tierra,M.dirt,-.038)
}

// Las depresiones de drenaje se reconocen por sus perímetros irregulares.
// La grava, las plantas y sus bordes se amoldan al terreno sin escalón.
function roal(s,u,v,a,b,tono){
  const {h,m,rng}=s
  const punto=(t,r)=>{
    const d=r*(1+.119*Math.sin(3*t+tono)+.053*Math.cos(4*t))
    return [u+a*d*Math.cos(t),v+b*d*Math.sin(t)]
  }
  const contorno=Array.from({length:18},(_,i)=>punto(TAU*i/18,1))
  paving(s,contorno,tono%2?0xc6a571:0xe6c78c,M.dirt,-.023,4.855,[],1.818)
  ribbon(s,contorno,.109,0xd5b28a,M.ashlar,-.029,true,.081)
  for(let i=0;i<Math.round(1.871*a*b);i++){
    const [x,z]=punto(2.4*i,.818*Math.sqrt(rng()))
    const y=h(x,z)-.024
    if(i%9===1)agave(m,x,y,z,.825+rng()*.763,rng,false)
    else if(i%7===0)mata(m,x,y,z,.495+rng()*.46,tono%2?0xb5a6ed:0xedb34f,rng)
    else if(i%4===0)esparto(m,x,y,z,.54+rng()*.612,rng)
    else m.ellipsoid(x,y,z,.171+rng()*.451,.142+rng()*.362,.177+rng()*.356,
      i%3?tint(0x779050,.883+rng()*.306):tint(roca,.912+rng()*.139),M.plaster,6,3)
  }
}

function senderos(s,subida,paseo,real){
  const {m,h,rng}=s
  const traza=(puntos,w)=>{
    ribbon(s,puntos,w+.283,0xd1ae7b,M.dirt,-.054)
    ribbon(s,puntos,w,tierra,M.dirt,-.031)
  }
  traza(subida,2.822)
  traza(paseo,2.593)
  if(real){
    traza([[18.56,-46.116],[22.347,-49.794],[32.489,-49.158],[47.761,-38.193]],2.337)
    traza([[13.659,-86.211],[21.411,-86.554],[40.136,-80.611],[57.816,-79.639]],2.649)
    for(const [x,z,a,b] of [[11.521,-22.468,3.166,4.131],[12.931,-33.347,2.539,5.396],
      [27.138,-21.536,4.671,3.466],[38.219,-24.587,3.684,4.616],[24.591,-34.062,3.584,5.78],
      [34.893,-41.142,6.237,4.245],[27.344,-56.033,4.772,4.837],[45.537,-54.619,5.678,5.411],
      [40.638,-67.159,4.818,6.314],[25.144,-73.528,3.315,5.131]])roal(s,x,z,a,b,Math.round(a))
    for(let i=0;i<23;i++){
      const u=22.143+2.331*i,v=-90.393+rng()*.74
      if(i%2===0)naranjo(s,u,v,.827)
      else if(i%3===0)agave(m,u,h(u,v),v,1.316,rng,true)
      else esparto(m,u,h(u,v),v,.734,rng)
    }
  }else{
    traza([[30.343,-32.092],[39.382,-34.931],[53.811,-34.457]],1.948)
    for(const [x,z,a,b] of [[24.251,-40.148,2.603,3.174],[26.229,-29.782,2.312,3.72],
      [41.179,-29.782,3.795,2.082],[69.354,-42.714,3.478,4.911]])roal(s,x,z,a,b,Math.round(a))
  }
}

export function* jardinesHoya(world){
  const {city}=world,real=city.survey
  const [x,z,a]=real?[-596.66,-220.01,.726]:[-544.57,-210.36,.584]
  const p=(u,v)=>offset([x,z],u,v,a)
  const [u,v]=real?[13.114,-104.476]:[31.311,-42.266]
  const alta=forecourt(world,[...p(u,v),a],albercaAlta,21,393)
  const vista={key:'AlbercaAlta',description:'Jardines de la Hoya · alberca alta',access:alta.p(-1.742,7.327),face:alta.p(-.514,3.956),pitch:-.154,hour:15.432}
  const subida=real?[[21.508,4.081],[19.829,-4.186],[17.685,-28.74],[18.134,-60.912],[17.871,-74.663],[13.438,-87.015]]:[[35.031,-20.416],[34.052,-27.679]]
  connectStreet(city,vista,...subida.map(q=>p(...q)))
  vistaBarrio(city,'La Hoya',vista)
  yield
  const fuente=real?[59.226,-84.216]:[56.238,-39.421]
  const mesa=forecourt(world,[...p(...fuente),a],partidor,23,395)
  const agua={key:'Partidor',description:'Jardines de la Hoya · gran partidor',access:mesa.p(-2.127,4.821),face:mesa.p(-.584,1.41),pitch:-.089,hour:15.06}
  const paseo=real?[[41.832,9.14],[44.051,-7.816],[45.019,-30.67],[56.424,-55.261],[60.418,-73.549]]:[[60.7,-28.9]]
  connectStreet(city,agua,...paseo.map(q=>p(...q)))
  vistaBarrio(city,'La Hoya',agua)
  yield
  const final=[fuente[0]-2.127,fuente[1]+4.821]
  const aPie=[...subida,[u-1.742,v+7.327]],alAgua=[...paseo,final]
  if(!real){
    // Los cruces del viario local deben seguir mostrando su pavimento.
    aPie[0]=[34.693,-22.893]
    alAgua[0]=[58.636,-31.003]
  }
  forecourt(world,[x,z,a],s=>senderos(s,aPie,alAgua,real),129,336)
}
