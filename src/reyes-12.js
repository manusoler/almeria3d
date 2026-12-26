import { escaparates } from './escaparates-centro.js'
import { letters } from './lettering.js'
import { cuarterones, paño } from './levante-arquitectura.js'
import { localesDoce } from './locales-reyes.js'
import { pose } from './math.js'
import { M } from './mesh.js'

const cal=0xfffaf0,crema=0xeed6aa,arena=0xceb28f,blanco=0xf9f8f2,metal=0xa9aea9,negro=0x202323
const madera=0x935633,azul=0x154e84,verde=0x174a45,oro=0xe3bc7e
const lados=[-1,1]

function hoja(m,x,y,w,h,cerco,detalle){
  paño(m,x,y+h/2,.055,w+.326,h+.226,cerco,M.marble)
  paño(m,x,y+h/2,.078,w,h,0x574436,M.iroko)
  paño(m,x,y+h/2,.103,w-.134,h-.136,0x385159,M.window)
  if(detalle){
    paño(m,x,y+h/2,.119,.078,h,0x644a38)
    paño(m,x,y+.467,.128,w,.653,0x6a4830,M.iroko)
    m.box(x,y+h+.112,.114,w+.439,.134,.251,cerco,M.marble)
  }
}

function balcon(m,x,y,detalle){
  // Antepecho de hierro pintado con dos filas de rombos y pasamanos de madera.
  const ancho=1.927,z=.597
  m.box(x,y-.092,.256,ancho,.187,.745,crema,M.marble)
  m.box(x,y-.178,.134,ancho-.084,.065,.692,arena,M.marble)
  paño(m,x,y+.482,z,ancho,.962,crema,M.rail,[0,0,2,1])
  m.box(x,y+.952,z,ancho,.052,.065,0x866047,M.iroko)
  if(!detalle)return
  for(const s of lados){
    const u=x+s*(ancho/2-.022)
    m.box(u,y+.952,z/2,.046,.048,z,madera,M.iroko)
    m.quad([u,y,0],[u,y,z],[u,y+.95,z],[u,y+.95,0],crema,M.rail,[0,0,.54,1])
  }
  for(const d of [.31,.742]){
    for(let i=0;i<14;i++){
      const u=x+ancho*((i+.095)/14-.5),v=y+d
      m.quad([u-.042,v,z+.013],[u,v-.087,z+.013],[u+.042,v,z+.013],[u,v+.087,z+.013],crema)
    }
  }
}

function pisos({m,w,y,top,detalle}){
  const alto=(top-y)/2,n=10,d=w/n
  // La planta superior del Catastro se retranquea unos 65 cm.
  m.box(0,(y+top)/2,.252,w,top-y,.814,blanco,M.plaster)
  m.at(pose(0,0,.659),()=>{
    for(let j=0;j<2;j++){
      const z=y+j*alto+.178,h=alto*.728
      m.box(0,z-.161,.021,w,.136,.352,crema,M.marble)
      for(let i=0;i<n;i++){
        const x=d*(i-(n-1)/2)
        hoja(m,x,z,1.226,h,crema,detalle)
        const cerrado=(i*7+j*3)%11
        if(cerrado<7){
          const l=h*(cerrado<3?1:cerrado*.126)
          paño(m,x,z+h-l/2,.167,1.238,l,0xf5f2e7,M.shutter,[0,0,.94,l])
        }
        balcon(m,x,z,detalle)
      }
    }
    m.box(0,top-.182,.082,w,.292,.477,cal,M.marble)
    m.box(0,top-.368,.046,w,.097,.285,arena,M.marble)
  })
}

function bajos({m,w,y,top,nivel,filas,cota,detalle,semilla}){
  paño(m,0,(y+top)/2,0,w,top-y,blanco)
  escaparates(m,w,cota,nivel,filas,semilla,detalle)
  const l=23.974
  for(const [z,d] of [[-.065,.292],[-.187,.175],[-.304,.083]])
    m.box((l-w)/2,top+z,.098,l,.129,d+.155,crema,M.marble)
  if(detalle){
    const x=(l-w)/2
    for(let i=0;i<3;i++)m.box(x,top-.423-i*.043,.128,l,.028,.03,0x493834,M.rubber)
    for(let i=0;i<7;i++)m.box(1.217-w/2+3.517*i,top-.451,.108,.051,.157,.142,metal,M.metal)
  }
}

function portal(m,t,w,h,detalle){
  // Dintel de arco rebajado y clave resaltada sobre las dos hojas talladas.
  const y=Math.min(3.008,h-.779),r=.703
  paño(m,0,h/2-.18,.039,w,h+.36,blanco)
  m.box(0,.134,.068,w,.431,.235,crema,M.marble)
  cuarterones(m,0,.17,.182,2*r,y-.17,madera,detalle)
  for(const s of lados){
    const x=s*(r+.099)
    m.box(x,(y+.14)/2,.104,.203,y-.096,.277,crema,M.marble)
    if(detalle){
      const u=s*.343
      paño(m,u,y*.595,.274,.14,.838,negro,M.window)
      for(const d of [-1,1])paño(m,u+d*.094,y*.595,.286,.024,.944,0x683817,M.iroko)
      m.box(.104*s,y*.896,.273,.041,.217,.092,oro,M.metal)
      m.ellipsoid(.104*s,y*.927,.343,.066,.081,.069,oro,M.metal,6,4)
    }
  }
  const curva=(u,d)=>[u*r,y+.123*(1-u*u)+d,.263]
  for(let i=0;i<12;i++){
    const a=i/6-1,b=a+1/6
    m.quad([a*r,y,.262],[b*r,y,.262],curva(b,0),curva(a,0),0x6d4121,M.iroko)
    m.quad(curva(a,0),curva(b,0),curva(b,.316),curva(a,.316),crema,M.marble)
    if(detalle)m.quad(curva(a,.316),curva(b,.316),curva(b,.391),curva(a,.391),arena,M.marble)
  }
  m.box(0,y+.404,.201,.27,.555,.244,crema,M.marble)
  m.box(0,y+.671,.251,.347,.08,.189,arena,M.marble)
  m.box(0,.126,.238,1.503,.136,.491,0x918270,M.marble)
  paño(m,1.091,y-.661,.105,.25,.19,negro)
  letters(m,'12',[1.091,y-.653,.123],[1,0],.217,.211,cal)
  paño(m,1.136,1.009,.095,.412,.837,0xada99c,M.metal)
  return true
}

function banderola(m,x,y,color,texto,tinta){
  m.box(x,y,.477,.12,.438,.85,color,M.metal)
  for(const s of lados)letters(m,texto,[x+.067*s,y,.477],[0,-s],.78,.154,tinta)
}

// Dos tramas de barrotes oblicuos dejan ver el escaparate detrás de
// la persiana. El material de forja filtra las varillas a distancia.
function cierre(m,x,y,w,h){
  for(const s of lados){
    const vertice=(u,v)=>m.vertex([x+u,y+v,.157+.009*s],[0,0,1],0xb8b8b2,M.rail,1.078*u+s*1.194*v,0)
    const a=vertice(-w/2,-h/2),b=vertice(w/2,-h/2),c=vertice(w/2,h/2),d=vertice(-w/2,h/2)
    m.index(a,b,c)
    m.index(a,c,d)
  }
}

function coosy(m,t,w,h,detalle){
  const x=w*.228,l=w*.46
  paño(m,0,h*.5-.116,.039,w,h+.232,negro,M.metal)
  paño(m,-x,h*.495,.078,l,h-.408,0x795b50,M.showcase,[.361,.756,.676,.994])
  if(detalle)cierre(m,-x,h*.696,l,h*.425)
  m.box(-x,h*.485,.093,l,.067,.196,negro,M.metal)
  paño(m,x,h*.49,.047,w*.55,h+.042,verde,M.marble)
  paño(m,x,h*.466,.073,l,h-.623,0xd7d1cc,M.showcase,[.236,.008,.623,.243])
  paño(m,x,h*.759,.085,l,.946,0x49362c,M.glass)
  letters(m,'COOSY',[x,h*.792,.117],[1,0],1.763,.653,oro)
  m.box(x,h*.635,.124,l,.095,.173,negro,M.metal)
  m.box(x+.32,h*.348,.124,.092,h*.603,.18,0x1d3430,M.metal)
  m.box(x,.209,.121,l,.198,.263,verde,M.metal)
  if(detalle){
    banderola(m,w/2-.117,h-.944,verde,'COOSY',cal)
    m.box(x+.439,1.191,.255,.029,.572,.038,oro,M.metal)
  }
  return true
}

function boutique(m,t,w,h,detalle){
  const moda=t.kind==='fashion',z=h-(moda?1.128:.421)
  paño(m,0,h/2-.141,.047,w,h+.28,moda?0xedd3be:0xf5eae2,M.marble)
  const material=moda?M.showcase:M.services,d=moda?.004:.254
  paño(m,0,z/2,.075,w-.394,z-.269,0xffedd7,material,[.34,d,.673,d+.24])
  m.box(0,z-.07,.144,w-.145,.073,.293,metal,M.metal)
  paño(m,.283,z*.439,.135,.043,z-.483,metal,M.metal)
  if(moda)letters(m,t.title,[0,z+.435,.142],[1,0],w-.437,.316,blanco)
  else{
    paño(m,0,z-.642,.143,w-.338,.891,0x566162,M.window)
    letters(m,'KA',[0,z-.579,.176],[1,0],1.19,.856,cal)
    letters(m,t.title,[0,z-.962,.18],[1,0],w-.482,.204,cal)
  }
  if(moda && detalle)banderola(m,-w/2+.102,h-.491,cal,'LOLA',negro)
  return true
}

function hogar(m,t,w,h,detalle){
  const d=h-.476
  paño(m,0,h*.5-.12,.048,w,h+.283,blanco)
  paño(m,0,d*.5,.087,w-.394,d-.447,0xaca8a0,M.workshops,[.34,.005,.76,.245])
  if(detalle)cierre(m,0,d*.5,w-.394,d-.442)
  m.box(-.273,d*.5,.114,.253,d,.311,blanco,M.marble)
  m.box(0,.148,.117,w-.135,.154,.284,0xa7a69f,M.metal)
  paño(m,.707,d*.738,.174,1.559,.829,0x3c3934,M.window)
  letters(m,'QUALITY',[.701,d*.783,.207],[1,0],1.414,.351,cal)
  letters(m,'HOGAR',[.701,d*.684,.207],[1,0],1.216,.256,blanco)
  if(detalle)banderola(m,w/2-.12,h-.439,negro,'QUALITY',cal)
  return true
}

function polo(m,t,w,h,detalle){
  const z=h-.832,d=w*.446
  paño(m,0,h*.5-.104,.043,w,h+.246,blanco)
  paño(m,-d*.5,z*.5,.099,d,z-.256,0xc0e4cd,M.showcase,[.26,.763,.561,.99])
  paño(m,d*.5,z*.5,.094,d,z-.193,0xf4f3ea,M.shutter,[0,0,d*.842,z])
  m.box(0,z*.5,.154,.105,z,.182,metal,M.metal)
  m.box(0,z+.378,.15,w,.744,.443,blanco,M.metal)
  letters(m,'ROOL POLO CLUB',[0,z+.483,.389],[1,0],w-.178,.553,azul)
  if(detalle){
    paño(m,0,z+.202,.385,w-.109,.046,0xb72328)
    paño(m,0,z+.146,.385,w-.109,.041,0xeab335)
    letters(m,'MEN & WOMEN',[w*.304,z+.07,.396],[1,0],1.31,.138,azul)
  }
  return true
}

function deco(m,t,w,h,detalle){
  paño(m,0,h/2-.214,.043,w,h+.441,0x574230,M.iroko)
  const y=h-.782
  paño(m,0,y*.5,.081,w-.297,y-.182,0xf5ead6,M.workshops,[.103,.004,.909,.246])
  letters(m,t.title,[0,y+.353,.124],[1,0],w*.537,.735,blanco)
  for(const s of lados)m.box(s*.683,y*.5,.13,.077,y,.176,negro,M.metal)
  if(detalle){
    banderola(m,-w/2+.156,y-.237,0x77614e,t.title,cal)
    letters(m,'15',[w*.439,y+.325,.135],[1,0],.19,.216,cal)
  }
  return true
}

function viajes(m,t,w,h,detalle){
  const z=h-.562
  paño(m,0,h/2-.106,.053,w,h+.254,negro,M.metal)
  paño(m,0,z*.5,.088,w-.341,z-.263,0xd5dfe6,M.services,[.176,.756,.787,.993])
  m.box(0,z+.229,.166,w,.552,.332,0x7d1f24,M.metal)
  letters(m,t.title,[0,z+.229,.347],[1,0],w-.571,.519,blanco)
  for(const s of lados){
    m.box(s*.711,z*.5,.101,.106,z,.156,negro,M.metal)
    if(!detalle)continue
    paño(m,s*1.836,1.44,.154,.793,1.909,0x197fb2)
    paño(m,s*1.836,1.045,.176,.782,.57,0xffdb95)
    letters(m,s>0?'PLAYA':'VUELOS',[s*1.836,2.035,.175],[1,0],.661,.179,blanco)
  }
  return true
}

export function zaragoza(city,finca){
  localesDoce(city,finca,{bajos,pisos,coosy,boutique,hogar,polo,portal,deco,viajes})
}
