import { balconera, vuelo } from './escaparates-centro.js'
import { pisosSobre } from './fincas.js'
import { letters } from './lettering.js'
import { contorno, cuarterones, frente, paño, reja } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M, tint } from './mesh.js'
import { lateralSanare, sanare } from './sanare.js'
import { ventana } from './ventanas.js'

const cal=0xfff8e6,azul=0x203856,hierro=0x343632
const calle='Calle Terriza'
const casas=[
  // Finca, paño, número y posición de la entrada, huecos por planta y revoco.
  [393.17,-68.78,4,51,3.257,3,0xe5ccab],
  [385.11,-74.71,8,49,2.231,3,0xbad2b7],
  [377.05,-81.15,9,47,2.93,3,0xf2d096],
  [370.92,-86.02,6,45,2.03,4,0xe2c3ad],
  [364.25,-95.52,0,43,2.379,4,0xe1d5bb],
  [354.58,-107.38,0,41,2.287,4,0xf0f0eb],
  [337.02,-107.18,0,39,6.964,5,0xc99477],
  [330.72,-114.13,0,37,2.834,3,0xf1dfc4],
  [324.1,-118.62,3,35,2.05,3,0xe2bb77]
]

function hojas(m,t,w,h,detalle){
  const blanco=t.number==='49',color=blanco?cal:0x684738
  const alto=Math.min(2.839,h-.217)
  m.box(0,alto*.5,.047,w,alto+.312,.126,0xebd9c4,M.marble)
  cuarterones(m,0,-.077,.121,w-.313,alto-.304,color,detalle)
  ventana(m,0,alto-.204,.111,w-.331,.384,color,0x40525c,detalle,4)
  m.box(0,alto+.068,.142,w+.22,.137,.339,cal,M.marble)
  m.box(w/2+.189,2.169,.05,.321,.254,.066,azul,M.metal)
  letters(m,t.number,[w/2+.189,2.169,.091],[1,0],.254,.149,cal)
  return true
}

function garaje(m,x,y,d){
  const w=Math.min(d-.163,2.824)
  paño(m,x,y+1.092,.039,w,2.447,hierro,M.metal)
  paño(m,x,y+1.067,.056,w-.164,2.366,0xa9a89f,M.shutter,[0,0,w,2.36])
  m.box(x,y+2.344,.092,w+.171,.129,.321,cal,M.marble)
  for(const s of [-1,1])paño(m,x+s*w*.184,y+1.944,.074,w*.318,.179,0x39464a,M.window)
}

function bajos({m,w,nivel,cota,filas,detalle},n,num){
  if(num===20 && !filas?.length){
    const base=cota(0)
    m.at(pose(0,base,0),()=>lateralSanare(m,w,nivel-base-.038,detalle))
    return
  }
  const d=w/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*d,x=u-w/2,y=cota(x)
    if(filas?.some(t=>t.l<u+d*.385 && t.r>u-d*.385))continue
    if(i===n-1 && [39,41,43,45,47].includes(num)){
      garaje(m,x,y,d)
      continue
    }
    const l=Math.min(d*.579,1.66),h=Math.min(1.472,nivel-y-1.189)
    ventana(m,x,y+1.674,.043,l,h,cal,0x344a4d,detalle,2,true)
    if(detalle)reja(m,x,y+1.675,.146,l+.06,h+.038,hierro)
    if(num===49 || num===51)paño(m,x,y+.349,.044,l,.323,hierro,M.rail,[0,0,l,.41])
  }
}

function adosada(datos,n,num,color){
  const {m,w,y,nivel,top,plantas,detalle,ya,yb}=datos
  paño(m,0,(y+top)/2,0,w,top-y,color,M.plaster,[0,0,w/3,(top-y)/3])
  const base=Math.max(ya,yb)+.604
  paño(m,0,(base+y)/2,.012,w,base-y,tint(color,.792),M.ashlar,[0,0,w/2.5,(base-y)/2.5])
  bajos(datos,n,num)
  const d=w/n,h=(top-nivel-.437)/(plantas-1)
  for(let i=0;i<plantas-1;i++){
    const z=nivel+i*h
    m.box(0,z-.082,.057,w,.171,.217,cal,M.marble)
    for(let j=0;j<n;j++){
      const x=d*(j-(n-1)*.5),l=Math.min(1.401,d*.523)
      if(num===41 || num===43 || num===47){
        ventana(m,x,z+h*.487,.05,d*.686,h*.582,cal,0x3e4f55,detalle,3)
        if(detalle && j%2===0)paño(m,x,z+h*.672,.126,d*.649,h*.177,cal,M.shutter)
        continue
      }
      const centro=j===(n-1)/2 && !i
      balconera(m,x,z+.164,l,h*.685,cal,detalle,num!==49 && (i+j+num)%4!==2)
      if(centro || num===35 || num===20 && i===0)vuelo(m,x,z+.15,l+.574,.494,cal,detalle)
      else reja(m,x,z+.614,.232,l+.176,.85,hierro)
    }
  }
  m.box(0,top-.109,.063,w,.224,.343,cal,M.marble)
  if(detalle)m.box(0,top-.349,.042,w,.091,.198,tint(color,.929),M.marble)
}

function atico(city,b,numero){
  const a=contorno(b),p=(u,v)=>offset([422.92,-36.96],u,v,-2.53435)
  // Las casas modernas se ven con dos plantas desde la acera. La
  // siguiente empieza a entre tres y cuatro metros de la cornisa.
  const t=numero===39?[p(115.69,8.43),p(102.72,8.64),...a.slice(2)]:
    numero===41?[p(101.69,7.02),p(87.8,6.84),...a.slice(2)]:
      [p(87.64,7.04),p(75.7,6.88),a[2],p(75.67,21.03),p(79.37,21.09),
        p(79.43,16.09),p(83.32,16.14),p(83.27,21.14),p(87.64,21.19)]
  const q=pisosSobre(city,b,t,1,3.093)
  q.frentesCentro=[numero===41?'bandas':'galerias']
  if(numero===41)pisosSobre(city,q,[p(93.93,11.65),p(93.97,14.06),p(95.32,14.04),
    p(95.34,15.33),p(96.83,15.3),p(96.85,16.4),p(99.17,16.37),p(99.24,11.56)],1,2.72)
}

function esquina(city,b){
  const t=b?.facades?.get(3)?.[0]
  if(t?.number!=='20' || t.street!=='Calle San Leonardo' || contorno(b).length!==4)return
  b.facades=new Map([[2,[colocar(t,b,2,4.018,6.231)]]])
  const local=alta(city,b,2,.087,3.887,'food','Sanare','20',sanare,t.street)
  if(local)local.aliases='Sanare Cocina + Nutrición'
  b.frentesCentro=[]
  for(const i of [2,3])b.frentesCentro[i]=datos=>adosada(datos,i===2?2:3,20,0xf1d797)
}

export function casasTerriza(city,finca){
  esquina(city,finca(315.03,-121.37))
  for(const [x,z,i,n,u,huecos,color] of casas){
    const b=finca(x,z)
    if(!b || b.plinth || contorno(b).length<=i)continue
    const a=contorno(b),f=frente(a,i)
    if(u<1 || u>f.w-1)continue
    const puerta=b.facades?.get(i)?.[0]
    if(puerta){
      if(puerta.number!==String(n))continue
      colocar(puerta,b,i,u-1.017,u+1.017)
      puerta.modelo=hojas
    }else alta(city,b,i,u-1.017,u+1.017,'door','',String(n),hojas,calle)
    const suelo=Math.max(city.land.base(...a[i]),city.land.base(...a[(i+1)%a.length]))
    const nivel=suelo+(n===49?3.864:3.376)
    b.levels=n===35 || n===47?3:2
    b.height=nivel-city.land.base(x,z)+(b.levels-1)*3.145+.46
    b.dintelesCentro=[]
    b.dintelesCentro[i]=nivel
    b.frentesCentro=[]
    b.frentesCentro[i]=datos=>adosada(datos,huecos,n,color)
    if(n===39 || n===41 || n===43)atico(city,b,n)
  }
}
