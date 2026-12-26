import { expositor, vitrina } from './comercios-norte-escaparates.js'
import { rambla } from './ejes-centro.js'
import { escaparates } from './escaparates-centro.js'
import { alturaZocalo, pisosSobre, sobreZocalo } from './fincas.js'
import { pisosPaseo } from './galerias-paseo.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { abanca, lateralAbanca } from './oficinas-rambla.js'

const avenida='Avenida Federico García Lorca'
const piedra=0xe6d6c3,azul=0x164670
const perfil=p=>p.map(([u,v])=>rambla(u,v))

function chocolatina(m,t,w,h,detalle){
  const tonos=[0xa62c39,0x446182,0x499777,0x984f78,0xe1b24f,0x723e2e,0x68a6b0]
  return vitrina(m,t,w,h,detalle,{fondo:0x552f28,marco:0x95644d,rotulo:0xf9dfae,muestra:(m,w,alto,t,s)=>{
    expositor(m,w,3,.243,(x,y,k,i,j)=>{
      const color=tonos[(k+j*3+(s>0?4:0))%tonos.length]
      m.box(x,y+.153,.186,.183,.306,.064,0xebb95e,M.metal)
      m.box(x,y+.153,.186,.191,.246,.079,color,M.cloth)
      paño(m,x,y+.188,.23,.157,.051,0xffe6b1)
      paño(m,x,y+.138,.23,.083,.013,0xffe6b1)
    },.449,.516)
    m.box(0,alto-.077,.178,w,.078,.147,0xffdf96,M.lamp)
  }})
}

function aural(m,t,w,h,detalle){
  return vitrina(m,t,w,h,detalle,{fondo:azul,marco:piedra,entrada:.768,muestra:(m,w,alto)=>{
    paño(m,0,1.133,.118,w,.321,0x8cc7d3,M.glass)
    if(w<1.453)return
    for(const s of [-1,1]){
      const x=w*s*.236
      m.box(x,1.612,.15,.891,1.331,.066,0xf4f5f2,M.metal)
      paño(m,x,1.771,.196,.794,.907,s<0?0x639ca8:0x5480ae)
      letters(m,'Aural',[x,1.149,.201],[1,0],.728,.234,azul)
      for(let j=0;j<7;j++){
        const d=.055+.517*Math.abs(Math.sin(j*1.41))
        paño(m,x+(j-3)*.094,1.772,.216,.041,d,piedra)
      }
    }
  }})
}

function portal(city,b,i,n,centro,ancho){
  alta(city,b,i,centro-ancho*.5,centro+ancho*.5,'door','',n,undefined,avenida)
}

export function portalesLibreria(city,b){
  portal(city,b,0,'57',24.95,2.528)
  alta(city,b,0,26.505,34.343,'store','Al.Cioccolato','63',chocolatina,avenida)
  portal(city,b,0,'63',35.89,2.622)
  portal(city,b,0,'67',45.38,2.476)
  alta(city,b,0,46.94,54.964,'clinic','Aural','67',aural,avenida)
}

// Los dos portales comparten zócalo y patio de luces. Por la trasera
// el ático va perdiendo fondo al acercarse a la curva de la calle.
function terriza(city,b){
  if(!b?.plinth || contorno(b).length!==6 || b.facades?.size)return
  const [t]=sobreZocalo(city,b)
  if(!t || contorno(t).length!==17 || t.holes?.length!==1)return
  alturaZocalo(city,b,4.013)
  portal(city,b,1,'75',2.438,2.653)
  portal(city,b,1,'77',11.644,2.951)
  b.frentesCentro=['ladrillo','ladrillo']
  t.frentesCentro=[]
  t.frentesCentro[12]='galerias'
  t.frentesCentro[13]=datos=>pisosPaseo(datos,0xe7be9e,4.864,11)
  pisosSobre(city,b,t.holes[0],1,3.019)
  pisosSobre(city,t,perfil([[-38.23,-52.91],[-45.01,-55.33],[-43.74,-59.01],[-36.93,-56.6]]),1,2.767)
  pisosSobre(city,t,perfil([[-41.27,-49.08],[-40.7,-53.26],[-33.9,-52.28],[-34.47,-48.11]]),1,2.767)
  const r=pisosSobre(city,t,perfil([[-30.44,-79.43],[-31.93,-72.39],[-33.89,-72.81],
    [-34.31,-70.76],[-32.35,-70.37],[-35.11,-57.24],[-40.96,-58.43],[-36.4,-80.23]]),1,2.872)
  r.frentesCentro=['galerias',,,,'galerias']
}

function oficinas({m,w,y,nivel,i,filas,cota,semilla,detalle}){
  paño(m,0,(y+nivel)*.5,0,w,nivel-y,0xb7b2aa,M.marble)
  if(i===1){
    const d=9.618,x=(d-w)*.5,base=cota(x)
    m.at(pose(x,base,0),()=>lateralAbanca(m,d,nivel-base-.068,detalle))
    escaparates(m,w,cota,nivel,[{l:0,r:d}],semilla,detalle)
  }else escaparates(m,w,cota,nivel,filas,semilla,detalle)
}

// Cruce con Dolores Rodríguez Sopeña. La finca del 83 pasa de ocho
// alturas a tres hacia el oeste. El banco gira por la calle lateral.
function sopena(city,b){
  const banco=b?.facades?.get(0)?.[0]
  if(banco?.title!=='Abanca Almería' || b.plinth || contorno(b).length!==4)return
  const p=contorno(b),w=frente(p,0).w
  b.levels=1
  b.height=4.173
  b.frentesCentro=[oficinas,oficinas]
  colocar(banco,b,0,7.539,w-.036)
  banco.modelo=abanca
  portal(city,b,0,'83',6.345,2.128)
  const r=rambla(-40.6,-90.985),s=rambla(-41,-84.16)
  const t=pisosSobre(city,b,[p[0],p[1],r,s,rambla(-40.69,-80.46)],7,21.21)
  t.frentesCentro=['galerias','bandas']
  const ala=pisosSobre(city,b,[r,p[2],rambla(-44.14,-84.34),s],2,6.158)
  ala.frentesCentro=['bandas']
  pisosSobre(city,t,perfil([[-36.51,-80.25],[-40.69,-80.82],[-40.51,-84.12],[-33.08,-83.69],
    [-33.17,-81.99],[-33.96,-82.05],[-34.08,-79.93]]),1,2.71)
}

export function ramblaTerriza(city,finca){
  terriza(city,finca(415.12,-69.2))
  sopena(city,finca(433.78,-92.88))
}
