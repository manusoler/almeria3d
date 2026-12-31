import { balconera, vuelo } from './escaparates-centro.js'
import { frenteAlessandro } from './gelateria-heredia.js'
import { letters } from './lettering.js'
import { arco, cuarterones, paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { vitrina } from './purchena-vanos.js'
import { revestir } from './torres-heredia.js'
import { ventana } from './ventanas.js'

const cal=0xfff6df,crema=0xeedcbc,cantera=0xd5b990,bronce=0xaf7a41
const caoba=0x5b3425,miel=0xc68847,hierro=0x272326,verde=0x145240,vidrio=0x354347
const amarillo=0xf5d282,granate=0x83382b,aluminio=0xf5ede2

// El cuerpo central adelanta el balcón y las dos pilastras del ingreso.
export function casaOfalia({m,w,y,nivel,top,cota,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,crema,M.ashlar,[0,0,w/4,(top-y)/4])
  m.box(0,nivel-.097,.138,w,.209,.423,cantera,M.marble)
  m.box(0,top-.161,.146,w,.279,.412,cantera,M.marble)
  m.box(0,top-.024,.239,w,.124,.561,crema,M.marble)
  const eje=-.608
  for(const s of [-1,1]){
    for(const d of [1.731,5.344]){
      const x=eje+s*d
      m.box(x,(top+y)/2-.061,.084,.359,top-y-.172,.257,cantera,M.marble)
      for(const h of [nivel-.379,nivel+.085,top-.481])m.box(x,h,.151,.549,.189,.396,crema,M.marble)
    }
    const x=eje+s*3.48,base=cota(x)+.686,h=nivel-base-.536
    ventana(m,x,base+h/2,.078,1.763,h,caoba,vidrio,detalle,2,true)
    paño(m,x,base+h/2,.234,1.833,h+.078,hierro,M.rail,[0,0,1.76,1.63])
    m.box(x,base-.067,.179,2.035,.152,.478,cantera,M.marble)
    if(detalle)for(const d of [-1,1])m.box(x+d*.974,base+h/2,.121,.155,h+.246,.319,cantera,M.marble)
  }
  for(const s of [-1,0,1]){
    const x=eje+s*3.48,base=nivel+.132
    const h=top-.932-base,d=s?1.652:1.877
    balconera(m,x,base,d,h,cantera,detalle,false)
    vuelo(m,x,base,d+(s?.477:1.129),s?.429:.698,crema,detalle)
    if(detalle){
      for(const t of [-1,1]){
        m.box(x+t*(d/2+.198),base+h/2,.186,.143,h,.215,crema,M.marble)
        m.box(x+t*(d/2+.198),base+h-.032,.222,.236,.153,.291,cantera,M.marble)
        m.tube([x+t*(d/2+.381),base+h+.162,.284],[x,base+h+.428,.284],.093,.106,cantera,M.marble,4)
        m.box(x+t*.733,base-.248,.263,.173,.361,.324,cantera,M.marble)
      }
    }
  }
}

// El 30 queda entre las ventanas del edificio contiguo y el portal del
// 28. Los cinco huecos de los pisos se repiten con el central más ancho.
export function treintaOfalia({m,w,y,cota,top,detalle}){
  const piedra=0xefe9dc,cerco=0x59423a
  const dintel=cota(0)+3.711,altura=(top-dintel-.56)/3
  paño(m,0,(y+top)/2,0,w,top-y,piedra,M.marble,[0,0,w/4,(top-y)/4])
  m.box(0,top-.116,.074,w,.216,.281,cal,M.marble)
  m.box(0,dintel,.138,w,.159,.467,piedra,M.marble)
  for(let i=0;i<3;i++){
    const yc=dintel+(i+.509)*altura
    for(const s of [-2,-1,0,1,2]){
      const x=s*2.568+(s?Math.sign(s)*.189:0)
      ventana(m,x,yc,.059,s?1.282:1.967,altura*.537,cerco,s && (s+i===2 || s-i===-3)?0xb3a99a:vidrio,detalle)
    }
    if(detalle)paño(m,0,dintel+i*altura+.163,.013,w,.032,0xbfb1a4)
  }
  const h=dintel-cota(0)
  for(const [x,w] of [[-4.252,3.717],[.159,2.053],[4.411,3.819]]){
    const base=cota(x),alto=h-.281
    paño(m,x,base+alto/2,.017,w,alto,cerco)
    if(x>2){
      paño(m,x,base+alto/2,.046,w-.183,alto-.19,0x353639,M.metal)
      paño(m,x,base+alto/2,.059,w-.163,alto-.188,0x8c867e,M.rail,[0,0,3.263,1.52])
      continue
    }
    const n=x<0?4:2,paso=(w-.199)/n
    for(let i=0;i<n;i++){
      const u=x+paso*(i-(n-1)/2)
      paño(m,u,base+alto*.485,.063,paso-.055,alto-.302,x<0?0x93a7aa:0x38414b,M.glass)
      m.box(u,base+alto*.622,.079,paso,.064,.083,cerco,M.metal)
      if(x<0)paño(m,u,base+.729,.088,paso-.044,1.219,0xabc8cb,M.glass)
      else if(detalle)m.box(u+(i?-.299:.299),base+1.195,.128,.045,.528,.086,bronce,M.metal)
    }
  }
  if(detalle){
    const h=cota(1.62)+2.543
    m.box(1.62,h,.091,.422,.317,.087,cerco)
    letters(m,'30',[1.62,h,.144],[1,0],.318,.239,cal)
    m.box(-4.25,dintel-.166,.233,3.992,.233,.585,0xd7d1c8,M.metal)
  }
}

export function portadaOfalia(m,t,w,h,detalle){
  cuarterones(m,0,.052,.045,2.162,h-.676,caoba,detalle)
  paño(m,0,h-.352,.098,2.171,.544,vidrio,M.window)
  paño(m,0,h-.352,.132,2.166,.547,hierro,M.rail,[0,0,2.167,.667])
  if(detalle){
    for(const s of [-1,1])m.box(s*1.155,h/2,.121,.218,h,.282,cantera,M.marble)
    m.box(1.405,2.287,.118,.332,.217,.049,crema,M.marble)
    letters(m,'28',[1.405,2.287,.15],[1,0],.252,.209,hierro)
  }
  return true
}

function arcoAlto(m,x,y,r){
  arco(m,x,y,.147,r,.136,cal,12)
  const p=i=>[x+r*Math.cos(i*Math.PI/12),y+r*Math.sin(i*Math.PI/12),.112]
  for(let i=0;i<12;i++)m.tri([x,y,.112],p(i),p(i+1),caoba,M.iroko)
}

// El 22 de Conde Ofalia alterna arcos, puertas dobles y tres galerías
// salientes de madera por planta. En la última se abren las terrazas.
function mirador(m,x,y,d,h,detalle,cerrado){
  const fondo=.709,altura=h-1.189
  m.box(x,y+.094,fondo/2,d,.183,fondo+.061,cal,M.marble)
  paño(m,x,y+.556,fondo,d,.952,hierro,M.rail,[0,0,d,1])
  m.box(x,y+1.018,fondo,d,.066,.081,hierro,M.metal)
  if(detalle)for(const s of [-1,1]){
    const u=x+s*(d/2-.022)
    m.quad([u,y,0],[u,y,fondo],[u,y+1,fondo],[u,y+1,0],hierro,M.rail,[0,0,fondo,1])
    m.box(u,y+1.018,fondo/2,.047,.067,fondo,hierro,M.metal)
  }
  const b=y+1.046
  ventana(m,x,b+altura/2,fondo,d,altura,miel,vidrio,detalle,6,true)
  m.box(x,b+altura,fondo/2,d+.089,.143,fondo+.178,cal,M.marble)
  for(const s of [-1,1]){
    m.box(x+s*(d/2-.03),b+altura/2,fondo/2,.072,altura,fondo,miel,M.iroko)
    if(!detalle)continue
    for(const j of [1,2]){
      const u=x+s*d*(j-.037)*.163
      m.box(u,b+altura*.414,fondo+.163,.162,altura*.764,.31,0xb87b3a,M.iroko)
    }
  }
  if(cerrado){
    paño(m,x,b+.972,fondo+.347,d,1.974,0x79553b,M.shutter,[0,0,2.9,1.68])
    m.box(x,b+.043,fondo+.343,d,.076,.067,caoba,M.iroko)
  }
}

const ejes=[[-11.224,1.313],[-7.624,2.674],[-3.856,1.302],[-.806,1.302],[2.888,2.671],[7.303,2.682],[11.057,1.315]]
export function miradoresOfalia({m,w,base,top,detalle}){
  const h=(top-base-.786)/3
  paño(m,0,(base+top)/2,.003,w,top-base,verde,M.plaster)
  for(const [x,d] of ejes){
    const ancho=d>2
    for(let i=0;i<3;i++){
      const y=base+.163+h*i
      const arco=!ancho && i===2
      const alto=h-(arco?1.458:.811)
      paño(m,x,y+alto*.5,.027,d+.284,alto+.295,cal)
      ventana(m,x,y+alto*.5,.072,d,alto,caoba,vidrio,detalle,ancho?4:2)
      if(arco)arcoAlto(m,x,y+alto*.994,d*.5)
      if(ancho && i!==2)mirador(m,x,y,d+.986,h,detalle,x===-7.624 && i===1)
      else vuelo(m,x,y,d+.599,ancho?.722:.563,cal,detalle)
      if(detalle && !ancho)for(const s of [-1,1])
        m.box(x+s*d*.39,y+alto*.491,.149,.229,alto*.925,.075,0x7d492d,M.iroko)
    }
  }
  m.box(0,top-.602,.068,w,.187,.257,cal,M.marble)
  paño(m,0,top-.246,.142,w,.551,hierro,M.rail,[0,0,w,.747])
}

export function operaPrima(m,t,w,h,detalle){
  const alto=h-.532,hoja=1.173,l=-w/2
  vitrina(m,l+hoja/2,hoja,alto,.062,cal,M.window,1,detalle,false,.67)
  vitrina(m,.937,w-1.934,alto,.07,hierro,M.services,3,detalle)
  m.box(0,h-.232,.16,w,.552,.299,verde,M.metal)
  m.box(l+1.533,alto*.5,.077,.728,alto,.149,verde,M.iroko)
  letters(m,t.title,[0,h-.245,.321],[1,0],w-.261,.436,cal)
  if(detalle){
    const u=l+1.536
    for(let i=0;i<8;i++){
      const lado=i%2?1:-1,y=.277+i*.308
      m.tri([u,y,.173],[u+lado*.327,y+.338,.173],[u+lado*.065,y+.272,.173],
        i%3?0x72925a:0x9ca66a,M.plaster,[0,0,1])
    }
    paño(m,u,1.37,.19,.696,.43,verde)
    letters(m,'Ópera',[u,1.465,.198],[1,0],.598,.197,cal)
    letters(m,'Prima',[u,1.271,.198],[1,0],.598,.197,cal)
    paño(m,.927,1.135,.077,w-1.934,.176,aluminio,M.metal)
    for(const x of [.878,.967])m.box(x,1.386,.12,.021,.386,.092,bronce,M.chrome)
  }
  return true
}

export function bajoOfalia(datos){
  const {m,w,y,nivel,top,cota,detalle}=datos
  revestir(datos,verde)
  const l=-w/2
  for(const [x,d] of ejes){
    const v=nivel+(top-nivel)*.478
    paño(m,x,v,.039,d+.268,1.821,cal)
    ventana(m,x,v,.078,d,1.548,caoba,0x513129,detalle,d>2?2:1)
  }
  m.box(0,nivel+.061,.069,w,.167,.218,cal,M.marble)
  for(const [u,d] of [[1.87,3.301],[5.574,3.123]]){
    const x=l+u,b=cota(x)-.245,h=nivel-b-.428
    ventana(m,x,b+h/2,.057,d,h,hierro,vidrio,detalle,3)
    paño(m,x,b+h/2,.167,d,h,hierro,M.rail,[0,0,d,h])
  }
  paño(m,-w/2+.143,(nivel+y)/2,.084,.282,nivel-y,crema,M.marble)
}

function toldo(m,x,w,h,detalle){
  const l=x-w/2,r=x+w/2,d=3.331,caida=.74
  const p=[l,h,.133],q=[r,h,.133],a=[r,h-caida,d],b=[l,h-caida,d]
  m.quad(p,q,a,b,0xe7daca,M.cloth)
  m.quad([l,h-caida+.022,d],[r,h-caida+.022,d],[r,h+.022,.133],[l,h+.022,.133],0xfff6e5,M.cloth)
  m.box(x,h-caida-.097,d,w,.221,.067,0xd5c8ae,M.cloth)
  if(detalle)for(const s of [-1,1]){
    const u=x+s*(w/2-.139)
    m.tube([u,h-1.024,.119],[u,h-caida-.036,d],.037,.039,aluminio,M.metal,4)
  }
}

function banderola(m,x,y){
  m.box(x,y,.671,.133,1.752,.864,aluminio,M.metal)
  m.box(x,y+.949,.647,.14,.319,1.186,caoba,M.metal)
  for(const s of [-1,1]){
    letters(m,'Churros',[x+.078*s,y+.949,.641],[0,-s],.996,.229,cal)
    for(const [i,l] of Array.from('COLÓN').entries())
      letters(m,l,[x+.075*s,y+.654-i*.314,.687],[0,-s],.476,.382,granate)
  }
}

// La placa granate queda en la pilastra entre los dos huecos, bajo
// la bandera vertical de la esquina de Antonio Ledesma.
export function cafeColon(m,t,w,h,detalle){
  const alto=h-.553,ancho=w*.5-.277
  for(const [x,d] of [[-w/4,ancho],[w/4-.958,ancho-1.917]]){
    vitrina(m,x,d,alto,.071,crema,M.grocers,0,detalle,false,1.17)
    if(detalle){
      m.box(x,.406,-.754,d,1.431,.553,0x793f2c,M.iroko)
      m.box(x,1.112,-.743,d,.071,.621,cal,M.marble)
      for(let j=0;j<4;j++){
        const u=x+d*(j-1.5)*.216
        m.post(u,1.159,-.553,.139,.066,cal,M.porcelain,8)
        m.post(u,1.152,-.553,.019,.108,aluminio,M.porcelain,8)
      }
      for(const s of [-1,1]){
        const u=x+d*s*.24
        m.post(u,alto-.925,-.733,.923,.018,hierro,M.metal,5)
        m.post(u,alto-1.031,-.733,.132,.232,granate,M.metal,10,.072)
        m.post(u,alto-1.061,-.733,.042,.209,0xffe6bc,M.lamp,10)
      }
      m.box(x,alto-.121,-.488,d*.845,.084,.112,0xffdb9c,M.lamp)
    }
  }
  const puerta=w/2-1.089
  vitrina(m,puerta,1.774,alto,-.231,caoba,M.grocers,0,detalle,true,1.19)
  for(const s of [-1,1])m.box(puerta+s*.928,h/2-.211,.057,.127,h+.43,.163,crema,M.marble)
  paño(m,0,h-.278,.064,w,.558,crema,M.marble)
  m.box(0,alto*.49,.04,.327,alto+.286,.274,crema,M.marble)
  m.box(0,2.187,.194,1.349,.633,.124,granate,M.metal)
  letters(m,'Colón',[0,2.271,.273],[1,0],1.22,.376,cal)
  letters(m,'Cafetería',[0,2.014,.273],[1,0],1.02,.134,cal)
  for(const s of [-1,1])toldo(m,s*w/4,w*.5-.082,h-.296,detalle)
  return true
}

export function esquinaColon(datos){
  const {m,i,w,nivel,top,cota,detalle}=datos,n=i===6?4:3,d=w/n
  revestir(datos,amarillo)
  m.box(0,nivel-.098,.123,w+.078,.161,.392,crema,M.marble)
  m.box(0,top-.215,.179,w+.119,.261,.443,crema,M.marble)
  if(i===6)banderola(m,w/2-.41,nivel+.812)
  else if(detalle)placaCalle(m,-w/2+.853,nivel-.879,'ANTONIO LEDESMA')
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*d,base=nivel+.054,alto=top-base-.873
    balconera(m,x,base,1.321,alto,crema,detalle,j%2===0)
    vuelo(m,x,base,1.844,.595,crema,detalle)
    if(i===7){
      const h=cota(x)+.043,t=nivel-h-.624
      ventana(m,x,h+t/2,.081,1.542,t,caoba,vidrio,detalle,2,true)
      paño(m,x,h+t/2,.199,1.54,t,hierro,M.rail,[0,0,1.54,t*.5])
    }
  }
}

export function antiguaBotica(datos){
  const {m,i,w,y,nivel,top,cota,detalle}=datos
  const color=0x8db6ce,n=i===2?4:3,d=w/n,h=(top-nivel)/2
  if(i===2)frenteAlessandro(datos,color)
  else paño(m,0,(y+top)/2,0,w,top-y,color,M.plaster)
  m.box(0,nivel,.067,w,.161,.209,crema,M.marble)
  for(let j=0;j<n;j++){
    const x=d*(j+.5-n/2),base=cota(x),alto=nivel-base-.539
    if(i!==2){
      ventana(m,x,base+alto/2,.054,d*.614,alto,cal,vidrio,detalle,2)
      if(detalle)paño(m,x,base+alto*.462,.165,d*.563,alto*.851,0xbfb8ab,M.shutter,[0,0,2,2])
    }
    for(let k=0;k<2;k++){
      const b=nivel+k*h+.396,v=h-1.193,z=!k && (i===2?j===3:!j)?.496:.097
      if(z>.1)m.box(x,b+v/2,.193,d-.107,h-.117,.498,color,M.plaster)
      ventana(m,x,b+v/2,z,1.961,v,crema,vidrio,detalle,3)
      paño(m,x,b+v*.78,z+.096,1.846,v*.35,aluminio,M.shutter,[0,0,2,1])
      if(!k)paño(m,x,b+.197,z+.194,2.071,.39,hierro,M.rail,[0,0,2,.596])
    }
  }
  m.box(-w/2+.176,(y+top)/2,.049,.364,top-y,.181,crema,M.ashlar)
  if(detalle && i===3)placaCalle(m,-w/2+.854,nivel-.781,'TRAJANO')
}
