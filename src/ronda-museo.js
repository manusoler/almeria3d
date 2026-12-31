import { M, tint } from './mesh.js'
import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { cristalera, ventana } from './ventanas.js'
import { escaparates, vuelo } from './escaparates-centro.js'
import { mesaCalle } from './terrazas-centro.js'
import { forecourt } from './forecourt.js'
import { smooth } from './math.js'
import { paving, surface } from './suelo.js'
import { flag } from './brisa.js'

const cal=0xf5ecd8,gris=0xbeb3a4,acero=0x47474a,vidrio=0x4a6066
const ladrillo=0xd49d72,mostaza=0xc4a17d,verde=0x92a58e,ocre=0xc1845e

function pacos(m,t,w,h,detalle){
  const grafito=0x3e3939,teja=0x8f3931
  paño(m,0,h*.5,.027,w,h+.263,grafito)
  cristalera(m,0,-.038,w-.219,h-.487,grafito,vidrio,detalle)
  const d=(w-2.612)/2
  for(const s of [-1,1]){
    const x=(w*.25+.546)*s
    const u=s<0?.153:.641
    paño(m,x,(h-.502)*.5,.187,d,h-.57,0xf5ebdf,M.grocers,[u,.005,u+.212,.244])
    paño(m,x,.336,.202,d,.743,0x94897c,M.granito)
  }
  m.box(0,h-.352,.223,w+.088,.627,.194,teja,M.metal)
  letters(m,'CAFETERÍA   LOS PACOS',[0,h-.358,.345],[1,0],w-.308,.515,cal)
  if(detalle){
    m.box(0,h-.024,.359,w+.112,.071,.646,grafito,M.metal)
    for(const s of [-1,1])m.box(s*1.418,h-.072,.578,.621,.038,.077,0xffe6c1,M.lamp)
    paño(m,w*.332,1.357,.211,.756,.974,0x293d35)
    letters(m,'TOSTADAS',[w*.332,1.636,.218],[1,0],.683,.148,cal)
    letters(m,'CAFÉ',[w*.332,1.298,.218],[1,0],.644,.162,cal)
    letters(m,'TAPAS',[w*.332,1.071,.218],[1,0],.644,.162,cal)
    const x=-w*.5+.106
    m.box(x,h-.202,.604,.139,.719,1.091,teja,M.metal)
    for(const s of [-1,1])letters(m,'BAR',[x+s*.083,h-.194,.655],[0,-s],.831,.47,cal)
  }
  return true
}

function clave(m,t,w,h,detalle){
  cristalera(m,0,.031,w-.102,h-.424,0x3e4d59,0x365567,detalle)
  for(const s of [-1,1]){
    paño(m,w*.319*s,1.317,.138,w*.291,.788,0xdedbc8)
    paño(m,w*.319*s,1.435,.152,w*.286,.187,0x275576)
    paño(m,w*.319*s,1.156,.156,w*.286,.028,0xb27338)
  }
  m.box(0,h-.321,.196,w,.639,.349,0x29495d,M.metal)
  letters(m,'Clave Informática',[0,h-.309,.385],[1,0],w-.196,.553,cal)
  return true
}

function hueco(m,x,y,w,h,detalle,serie){
  ventana(m,x,y,.048,w,h,cal,vidrio,detalle,2)
  const alto=(serie%8===0?.87:serie%3?.26:.48)*h
  paño(m,x,y+(h-alto)*.5,.128,w-.078,alto,serie%7===2?gris:cal,M.shutter,[0,0,w,alto])
  if(detalle && serie%5===1){
    const u=x+w*.479
    m.box(u,y-h*.379,.271,.649,.473,.431,0xe6ded0,M.metal)
    paño(m,u,y-h*.379,.501,.422,.346,0x857a66,M.shutter,[0,0,1.417,.42])
  }
}

function bajos({m,w,y,nivel,filas,semilla,cota,detalle},color){
  paño(m,0,(y+nivel)*.5,.013,w,nivel-y,color,M.marble)
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  m.box(0,nivel-.037,.063,w,.153,.326,gris,M.ashlar)
}

// En Azorín las dos fachadas de ladrillo no tienen el mismo ritmo.
// La situada junto a Ronda alterna cajones de persianas y machones.
// La de Pinzón tiene montantes claros y paños de celosía cerámica.
function azorin(datos){
  const {m,w,y,top,cota,detalle,b,i,nivel}=datos
  const torre=b.minHeight,esquina=!torre && w<13
  const n=torre?7:8,base=torre?y:nivel,alto=(top-base)/n
  paño(m,0,(y+top)*.5,0,w,top-y,torre?mostaza:ladrillo,M.buffBrick,[0,0,w/3,(top-y)/3])
  if(!torre){
    if(i===10){
      for(const s of [-1,1])ventana(m,s*2.821,cota(0)+1.513,.097,3.994,2.273,acero,vidrio,detalle,3,true)
      m.box(0,nivel-.451,.112,w,.721,.242,0xb6987e,M.ashlar)
      letters(m,'LOS PACOS',[2.821,nivel-.451,.257],[1,0],3.921,.469,0x793d32)
    }else bajos(datos,0xdec4ae)
  }
  if(w<2.86)return
  const ejes=Math.max(1,Math.round(w/(torre?2.795:3.182))),l=w/ejes
  for(let j=0;j<n;j++){
    const piso=base+alto*j
    if(torre)m.box(0,piso+.022,.057,w,.107,.144,0xa58a6e)
    for(let k=0;k<ejes;k++){
      const x=l*(k+.5-ejes*.5),semilla=97*j+41*k+i
      if(torre && k===Math.floor(ejes*.5) && ejes>2 && j<6){
        paño(m,x,piso+alto*.52,.112,l*.796,alto-.225,0xe2ceb1,M.rejilla,[0,0,11,13])
      }else hueco(m,x,piso+alto*.537,Math.min(1.813,l*.817),alto*.534,detalle,semilla)
      if(!torre && k%4===0){
        const u=x-l*.397
        m.box(u,piso+alto*.458,.111,.578,alto*.869,.276,tint(ladrillo,.91),M.buffBrick)
      }
    }
  }
  if(torre)for(const s of [-1,1])m.box(s*w*.397,(base+top)/2,.118,.348,top-base,.273,cal,M.ashlar)
  m.box(0,top-.123,.192,w+.059,.177,esquina?.515:.472,torre?gris:ladrillo,M.ashlar)
}

function bajosPinzon(datos){
  bajos(datos,0xb8a282)
}

function ferran(datos){
  const {m,b,w,top,detalle,y,i}=datos
  if(!b.minHeight){
    bajos(datos,b.cz>85?0xe2c383:0xe9d2bc)
    return
  }
  const fondo=b.cz>85?ocre:verde,h=(top-y)/8
  paño(m,0,(top+y)/2,0,w,top-y,fondo,M.plaster)
  for(let j=0;j<8;j++){
    const nivel=y+j*h
    for(const k of [-1,0,1]){
      const x=w*k*.171
      hueco(m,x,nivel+h*.548,w*.093,h*.527,detalle,13*j+7*k+i+9)
    }
    for(const s of [-1,1]){
      const x=w*.383*s
      ventana(m,x,nivel+h*.455,.032,w*.164,h*.761,cal,vidrio,detalle,3,true)
      vuelo(m,x,nivel+.031,w*.183,.746,cal,detalle)
      const lona=(j+s+2)%3===0?0xaf5946:0xdbbf8b
      m.box(x,nivel+h*.768,.643,w*.175,(j+i+s)%3?.147:.592,.193,lona,M.cloth)
    }
  }
}

// La finca baja a la izquierda de la plaza conserva su patio real. El
// zócalo de rejas se retranquea visualmente bajo la primera planta.
function casaPinzon(m,b,city,detalle){
  volumen(m,b,city,0xdfc79e,({w,i,wall})=>{
    const huecos=Math.round(w/3.579)
    wall()
    paño(m,0,1.568,.037,w-.036,3.482,0x514b44)
    m.box(0,3.193,.276,w,.268,.682,0xb19778)
    m.box(0,6.917,.044,w,.154,.191,0xb49975)
    for(let k=0;k<huecos;k++){
      const x=(k+.5-huecos*.5)*w/huecos
      paño(m,x,1.449,.081,w/huecos-.147,3.086,acero,M.rail,[0,0,5.327,1])
      if(i!==3 && (k<huecos-1 || i%2))paño(m,x,4.836,.094,w/huecos-.61,1.212,0xded6c7,M.shutter,[0,0,1.842,1.037])
      if(detalle)m.box(x-w/huecos*.465,1.413,.094,.161,3.271,.351,gris,M.ashlar)
    }
    if(i===2){
      paño(m,-2.61,1.42,.152,3.292,3.19,0xd7d3c8,M.shutter)
      m.box(-2.526,7.991,-3.011,4.114,2.132,3.982,0xb8ad92,M.plaster)
    }
  },b.height,0xede3ce)
  return true
}

function sanidad({m,w,y,top,i,detalle,cota}){
  paño(m,0,(y+top)/2,0,w,top-y,0xece7df)
  paño(m,0,y+.87,.032,w,1.74,0xc0ad9c,M.ashlar,[0,0,w/3,1])
  m.box(0,top-.106,.126,w,.177,.419,acero,M.metal)
  const principal=i===6,n=principal?9:5,c=w/n
  if(principal){
    const base=cota(0),d=2.216
    paño(m,0,(top+y)/2,.043,c*2.186,top-y,0xe0d5c6,M.ashlar,[0,0,2.371,3.876])
    cristalera(m,0,base,d,3.564,gris,vidrio,detalle)
    for(const s of [-1,1]){
      m.box(s*(d+.311)/2,base+1.771,.241,.328,3.843,.489,gris,M.ashlar)
      ventana(m,s*c*.778,base+2.277,.081,.651,.835,gris,vidrio,detalle,1)
    }
    m.box(0,base+3.683,.306,d+.941,.331,.763,gris,M.ashlar)
    if(detalle){
      for(let j=0;j<2;j++)m.box(0,base+.051+j*.111,.437-j*.158,2.436,.115,.319,gris,M.marble)
      letters(m,'101',[0,base+3.691,.694],[1,0],.488,.236,acero)
    }
  }
  for(let k=0;k<n;k++){
    const x=(k+.5-n/2)*c
    const l=principal && k>=3 && k<=5?x*.679:x
    ventana(m,l,top-1.742,.074,c*.431,1.451,gris,vidrio,detalle,2)
    if(principal && (k===3 || k===4 || k===5))continue
    ventana(m,x,y+2.831,.049,c*.772,1.897,gris,vidrio,detalle,3)
    paño(m,x,y+2.831,.161,c*.747,1.783,acero,M.rail,[0,0,2.648,1])
    if(detalle && principal){
      for(let j=-3;j<=3;j++)m.box(x,y+2.821+.241*j,.17,c*.753,.031,.042,acero,M.metal)
      ventana(m,x,y+1.007,.056,1.055,.588,gris,vidrio,detalle)
    }
  }
  if(!principal)return
  const u=w*.45
  paño(m,u,2.143+cota(u),.216,2.193,.752,0x236b53)
  letters(m,'Junta de Andalucía',[u,cota(u)+2.286,.228],[1,0],2.038,.228,cal)
  letters(m,'Sanidad y Consumo',[u,cota(u)+1.971,.228],[1,0],2.034,.201,cal)
  if(detalle){
    const banderas=[[0x16814d,cal,0x16814d],[0xc33829,0xf4bf32,0xc33829],[0x334999]]
    for(const [j,colores] of banderas.entries()){
      const x=u+(j-1)*.674
      m.post(x,top-4.431,.418,2.674,.031,acero,M.metal,6)
      flag(m,x,top-1.896,.419,.627,.746,colores,{stripe:j===1?.25:1/3,stars:j===2})
    }
  }
}

function frentePropio(b,caras,dibuja){
  if(!b)return
  for(const i of caras)if(i<contorno(b).length)(b.frentesCentro??=[])[i]??=dibuja
}

function terraza(world,b,t){
  const {yaw}=frente(contorno(b),11)
  forecourt(world,[...t.wall,yaw],site=>{
    // Las sillas se abordan desde la acera ancha entre la terraza y la
    // cafetería. El extremo de Ronda conserva su señal y el giro libre.
    // El enlosado baja hacia la acera en ambos testeros. En el centro
    // conserva la misma cota para las patas de las mesas y las sillas.
    const h=(u,v)=>site.h(u,v)+.055+.064*smooth(1.34,2.221,v)-
      .147*(1-smooth(-2.973,-2.192,u)+smooth(2.297,3.283,u))
    const acera={...site,h,on:(u,v,z)=>[u,h(u,v)+z,v]}
    const borde=[[-2.973,0],[3.283,0],[3.283,3.737],[-2.973,3.737]]
    paving(acera,borde,0xe5ccab,M.paving,0,2.27,[],.624)
    surface(acera,borde,0)
    for(const u of [-1.253,1.319])mesaCalle(site,u,2.871,Math.PI/2,0,null,0x776451,.138)
  },9,151)
}

export function* entornoMuseo(world){
  const {city}=world,finca=fincasCentro(city)
  const casa=finca(705.835,111.305)
  if(casa && contorno(casa).length===6 && !casa.facades && !casa.minHeight){
    casa.height=6.98
    casa.modelo=casaPinzon
  }
  const pinzon=finca(688.97,176.15)
  frentePropio(pinzon,[20,21,23,25,27,29,30],bajosPinzon)
  const local=pinzon?.facades?.get(30)?.find(t=>t.title==='Clave Informática')
  if(local && !local.modelo)Object.assign(local,{modelo:clave,number:'26'})
  frentePropio(finca(687.48,178.4),[18,21,23,25,27,33],azorin)
  yield
  const bloque=finca(742.17,200.53)
  frentePropio(bloque,[0,10,11],azorin)
  const cafe=bloque?.facades?.get(11)?.find(t=>t.title==='Cafetería Los Pacos')
  if(cafe && !cafe.modelo){
    Object.assign(cafe,{modelo:pacos,number:'36',nombres:['Bar Los Pacos','Cafetería Bar Los Pacos','Los Pacos']})
    terraza(world,bloque,cafe)
  }
  yield
  frentePropio(finca(729.33,80.66),[11],ferran)
  frentePropio(finca(753.88,92.19),[0],ferran)
  frentePropio(finca(729.96,81.245),[3],ferran)
  frentePropio(finca(751.925,91.56),[2],ferran)
  frentePropio(finca(787.41,103.72),[3,4,6],sanidad)
  yield
}
