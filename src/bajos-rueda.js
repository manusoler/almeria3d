import { medioPunto } from './catedral-piedra.js'
import { vitrina } from './comercios-norte-escaparates.js'
import { maniqui } from './escaparate-moda.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xfffaeb,carbon=0x252327,crema=0xeed4a7,metal=0xa9a29a,oro=0xe9c277
const cobre=0x935438,azul=0x24345b,tinta=0x203439,verde=0x42673f
const lados=[-1,1]

function ropa(m,w,h,t,s){
  if(w<.801)return
  const traje=t.number==='15'
  maniqui(m,0,traje?3:s+2,traje?(s>0?azul:cobre):(s>0?0xc27b68:0xc2b1ab))
}

function carrito(m,w,h,t,s){
  const c=s<0?verde:0xd4977c
  const k=Math.min(.447,w*.4),y=.409
  for(const a of lados){
    const u=k*a*.83
    m.tube([u,y+.104,.172],[-u,y+.417,.172],.027,.023,metal,M.chrome,5,false)
    for(const [z,r,color] of [[.205,.122,carbon],[.233,.061,cal]])
      m.tube([u,y+.123,.129],[u,y+.123,z],r,r,color,M.rubber,9)
  }
  m.box(0,y+.54,.171,2*k,.237,.194,c,M.cloth)
  medioPunto(m,k*.455,y+.655,.202,k*.536,.061,c,M.cloth)
  m.tube([-k*.98,y+.603,.153],[-k*1.218,y+.968,.153],.024,.027,carbon,M.metal,6)
}

// Las lámparas quedan a distintas alturas detrás del canto de la vitrina.
function luces(m,w,h,t,s){
  for(const [i,c] of [oro,cobre,cal].entries()){
    const x=(i-1)*w*.301,y=h*(.548+s*(i-1)*.144)
    m.post(x,y,.155,h-y,.011,carbon,M.metal,5)
    m.post(x,y-.097,.155,.187,.144,c,M.metal,9,.044)
    m.ellipsoid(x,y-.118,.155,.071,.089,.071,0xffe6bb,M.lamp,7,4)
    m.box(x,.409,.168,.365,.249,.191,c,M.marble)
    m.post(x,.531,.161,.273,.024,cobre,M.chrome,5)
    m.post(x,.799,.161,.196,.146,crema,M.backlit,8,.098)
  }
}

function lamina(m,w,h,t,s){
  paño(m,0,h*.536,.118,.673,.913,crema)
  for(const k of lados){
    for(let i=0;i<5;i++){
      const d=(i-2)*.084,x=.147*k,y=h*.538-d*k
      m.ellipsoid(x,y,.131,.103+.041*Math.cos(i),.021,.014,tinta,M.plaster,6,3)
    }
  }
  m.tube([0,h*.71,.158],[0,h*.358,.158],.047,.012,cobre,M.metal,5)
  letters(m,s>0?'TATTOO':'INK',[0,.482,.149],[1,0],.792,.223,cal)
}

function botellas(m,w,h,t,s){
  const c=s>0?verde:cobre,n=Math.min(5,Math.floor(w/.223))
  for(let i=0;i<2;i++){
    const y=.573+i*.532
    m.box(0,y,.178,w,.078,.199,cobre,M.iroko)
    for(let k=0;k<n;k++){
      const x=(k+.5-n/2)*.223
      m.post(x,y+.046,.185,.231,.063,c,M.glass,6)
      m.post(x,y+.273,.185,.051,.063,c,M.glass,6,.026)
      m.post(x,y+.32,.185,.103,.026,c,M.glass,5)
      paño(m,x,y+.186,.25,.102,.127,[cal,oro,0xd36546][(k+i)%3])
    }
  }
  letters(m,s<0?'BEER SHOP':'& BAR',[0,h-.406,.115],[1,0],w-.085,.186,cal)
}

function pulpo(m,w,h,t,s){
  const y=h*.555
  m.ellipsoid(0,y+.129,.163,.239,.279,.073,cal,M.plaster,9,5)
  for(const k of lados){
    m.ellipsoid(k*.091,y+.082,.239,.035,.042,.013,tinta,M.plaster,6,3)
    for(let j=0;j<3;j++){
      const a=[k*.047*j,y-.071,.163],b=[k*(.059+.129*j),y-.302+j*.072,.165]
      m.tube(a,b,.063,.034,cal,M.plaster,6,false)
      m.tube(b,[b[0]+k*.093,b[1]+(j-1)*.131,.166],.034,.022,cal,M.plaster,6)
    }
  }
  letters(m,s<0?'PESCADO':'TAPAS',[0,.533,.142],[1,0],w-.127,.154,cal)
}

export function bajoRueda(m,t,w,h,detalle){
  const [fondo,marco,muestra,texto,rotulo]=t.vitrina
  return vitrina(m,t,w,h,detalle,{fondo,marco,muestra,texto,rotulo})
}

export const vidrieras={
  chica:[carbon,carbon,ropa,'D GIRL',crema],bebe:[verde,cal,carrito],
  gales:[0x474043,crema,ropa,'GALÉS',oro],bizarro:[tinta,metal,ropa,'BIZARRO 17'],
  luz:[0x907465,crema,luces,'edison'],tatuaje:[carbon,tinta,lamina,'BÁRBARO INK',oro],
  tapas:[0x853331,cal,pulpo,'LA PULPERÍA'],redoble:[carbon,carbon,botellas,'REDOBLE']
}

// Dos mesas altas plegadas contra el acero. Ninguna pata ocupa el paso
// entre los escaparates, el alcorque y los bolardos de la calzada.
export function miniBar(m,t,w,h,detalle){
  const a=w/2,f=h-.647
  paño(m,0,h/2-.223,.024,w,h+.458,metal,M.chrome)
  paño(m,0,f*.492,.052,w-.586,f-.112,0x28251f,M.window)
  m.box(0,h-.352,.162,w,.629,.27,carbon,M.cloth)
  letters(m,'MINIBAR',[0,h-.341,.305],[1,0],w*.589,.536,crema,null,M.backlit)
  for(const s of lados){
    const u=s*(a*.524)
    paño(m,u,f/2,.081,.423,f,metal,M.chrome)
    paño(m,u*.514,1.411,.075,.069,2.638,oro,M.chrome)
    paño(m,s*(a-.268),f/2,.067,.092,f,cal,M.chrome)
  }
  if(!detalle)return true
  for(const s of lados){
    const x=s*(a-.711)
    paño(m,x,f*.676,.114,.76,.971,cobre,M.iroko)
    paño(m,x,f*.676,.124,.699,.917,0x273329)
    for(const [i,n] of (s<0?['TAPAS','PLANCHA','LOMO']:['BOCADILLOS','ATÚN','TORTILLA']).entries())
      letters(m,n,[x,f*.676+.238-i*.229,.141],[1,0],.59,.102,i?cal:oro)
    for(const d of lados){
      m.box(x+.341*d,.571,.213,.042,1.106,.054,cal,M.metal)
      m.box(x+.341*d,.047,.165,.042,.061,.142,cal,M.metal)
    }
    m.box(x,.136,.206,.694,.032,.045,cal,M.metal)
    m.box(x,1.141,.186,.807,.063,.213,cal,M.marble)
    m.box(x,1.192,.191,.157,.075,.125,0xc0ad8e,M.chrome)
    m.box(x,1.251,.196,.133,.05,.101,cal)
    m.box(x,h-.731,.177,.736,.043,.252,0xffe8bc,M.lamp)
  }
  m.box(0,1.131,.116,1.457,.113,.132,cobre,M.iroko)
  for(let i=0;i<7;i++)m.box((i-3)*.207,1.267,.128,.145,.131,.113,i%2?crema:oro,M.glass)
  return true
}

export function portalCristobal(m,t,w,h,detalle){
  const r=.884,y=h-r-.582
  paño(m,0,h/2-.232,.022,w,h+.476,0xd9bca6,M.marble)
  medioPunto(m,0,0,.071,r,y,0x382a23,M.iroko,detalle)
  letters(m,'19',[0,h-.318,.075],[1,0],.482,.253,carbon)
  if(!detalle)return true
  for(let j=-6;j<=6;j++){
    const x=j*.124,d=y+Math.sqrt(r*r-x*x)
    m.box(x,d*.5,.123,j?.032:.095,d,.047,carbon,M.metal)
  }
  for(const s of lados){
    m.box(s*.131,1.08,.182,.056,.493,.074,oro,M.chrome)
    m.box(s*(w/2-.257),1.526,.117,.282,.431,.091,oro,M.chrome)
  }
  return true
}

export function sanCristobal({m,w,y,top,plantas,detalle}){
  const h=(top-y)/plantas
  paño(m,0,(y+top)*.5,0,w,top-y,0xe8cbbc,M.plaster)
  for(let j=0;j<plantas;j++){
    const z=y+h*j
    paño(m,0,z+.096,.049,w,.196,0xe0c2ae)
    if(!j){
      for(const s of lados)ventana(m,s*w*.352,z+h*.594,.041,w*.216,h*.612,crema,tinta,detalle,4)
      m.box(0,z+h*.562,.218,w*.45,1.098,.275,azul,M.metal)
      letters(m,'ADMINISTRADORES DE FINCAS',[0,z+h*.562+.064,.362],[1,0],w*.41,.574,cal)
      continue
    }
    for(let k=0;k<4;k++){
      const x=(k-1.5)*w/4,galeria=k===0
      ventana(m,x,z+h*.51,.054,galeria?3.807:1.858,h*.626,cal,tinta,detalle,galeria?4:2)
      if(!galeria && (j+k)%3===1)paño(m,x,z+h*.659,.179,1.739,h*.265,crema,M.shutter)
      if(galeria){
        paño(m,x,z+.491,.587,w*.238,.842,carbon,M.rail)
        m.box(x,z+.083,.279,w*.238,.214,.646,crema,M.marble)
      }
    }
  }
}
