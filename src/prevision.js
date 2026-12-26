import { edificio } from './fincas.js'
import { forecourt } from './forecourt.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { banderasFachada } from './portadas.js'
import { walkLevel } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const arenisca=0xd6c4a9,cal=0xfff8ec,ocre=0xb6a082,aluminio=0xc5c9c4,vidrio=0x46525b,hierro=0x2a2a27

// Las rejas del zócalo llegan más abajo que las balconeras. En la
// última planta los huecos anchos comparten alféizar y cornisa.
function hueco(m,x,y,d,h,semilla,detalle,fila){
  const reja=fila===0,balcon=fila===1,galeria=fila===4
  const w=Math.min(d*(galeria?.721:.487),galeria?2.667:1.886)
  const cerco=reja || balcon?.247:.144
  m.box(x,y+h/2,.055,w+cerco*2,h+cerco*2,.184,arenisca,M.marble)
  paño(m,x,y+h/2,.153,w+.054,h+.045,0x645546)
  paño(m,x,y+h/2,.168,w-.064,h-.09,vidrio,M.window)
  if(!galeria)m.box(x,y-cerco,.104,w+cerco*2+.192,.123,.316,ocre,M.marble)
  if(detalle){
    const n=galeria?3:2
    for(let i=1;i<n;i++)paño(m,x+w*(i/n-.5),y+h/2,.187,.047,h,aluminio,M.metal)
    if(reja){
      for(let j=0;j<12;j++)paño(m,x+w*(j-5.5)/12,y+h/2,.216,.035,h,hierro,M.metal)
      for(const v of [.246,.71])paño(m,x,y+v*h,.217,w,.061,hierro,M.metal)
    }
  }
  if(reja)return
  const t=semilla%7*h*.162
  if(t>.13)paño(m,x,y+h-t/2,.198,w,t,semilla%3?0xe7ded0:0xc2b59f,M.shutter,[0,0,w,.917*t])
  if(balcon || galeria){
    paño(m,x,y+.409,.225,w,.789,hierro,M.rail,[0,0,w,1])
    m.box(x,y+.853,.237,w,.049,.051,hierro,M.metal)
  }
}

function columnaVentanas(m,x,d,orden,detalle,puerta){
  if(!puerta)hueco(m,x,.974,d,3.728,0,detalle,0)
  hueco(m,x,5.742,d,2.589,orden%5,detalle,1)
  for(let j=0;j<2;j++)hueco(m,x,9.779+j*3.15,d,1.816,orden*(j+3)+3,detalle,2+j)
  hueco(m,x,15.711,d,2.131,orden*5+4,detalle,4)
}

function portal(m,detalle){
  for(const s of [-1,1]){
    m.box(s*1.173,2.404,.198,.39,5.288,.53,arenisca,M.marble)
    m.box(s*1.174,.526,.305,.592,1.612,.55,ocre,M.marble)
    m.box(s*1.173,1.359,.351,.626,.125,.578,arenisca,M.marble)
    m.box(s*1.171,4.584,.229,.473,.229,.534,ocre,M.marble)
  }
  m.box(0,4.939,.168,2.898,.536,.667,arenisca,M.marble)
  paño(m,0,2.217,.118,2.162,4.81,hierro,M.metal)
  if(detalle)for(const s of [-1,1]){
    paño(m,s*.469,2.442,.151,.807,3.796,0x384043,M.window)
    for(let i=0;i<5;i++)paño(m,(i+.668)*.177*s,2.482,.173,.038,3.885,hierro,M.metal)
    m.box(s*.085,1.372,.202,.037,.714,.086,aluminio,M.chrome)
  }
  for(const v of [.661,1.683,3.712,4.277])m.box(0,v,.19,1.908,.067,.067,hierro,M.metal)
  m.box(0,8.972,.122,.465,.511,.151,ocre,M.marble)
  banderasFachada(m,0,5.62,.414,3.717)
}

function prevision(m,b,city,detalle){
  const real=city.survey,p=contorno(b),a=real?frente([p[8],p[1]],0):frente(p,2)
  const [x,z]=real?p[0]:[a.x,a.z],y=city.land.base(b.cx,b.cz)
  // El quiebro del chaflán queda en mitad del acceso. Repartir los
  // huecos laterales entre los dos paños y dejar el central en la bisectriz.
  volumen(m,b,city,cal,({i,w,low,wall})=>{
    const principal=real?i===0 || i===8:i===2
    if(real && !principal && i!==1 && i!==7){wall();return}
    paño(m,0,(b.height+low)/2,0,w,b.height-low,0xfffcf4,M.buffBrick,[0,0,w/2.54,(b.height-low)/2.54])
    const zocalo=(l,r)=>{
      m.box((l+r)/2,(low+.84)/2,.049,r-l,.84-low,.131,arenisca,M.marble)
      m.box((l+r)/2,.915,.076,r-l,.182,.194,ocre,M.marble)
    }
    if(!principal)zocalo(-w/2,w/2)
    else if(!real){zocalo(-w/2,-1.06);zocalo(1.06,w/2)}
    else if(i===8)zocalo(-w/2,w/2-1.06)
    else zocalo(1.06-w/2,w/2)
    for(const [v,h,d,c] of [[15.47,.16,.34,ocre],[18.225,.256,.452,cal],
      [18.484,.109,.671,arenisca],[18.575,.086,.743,0x736353],[19.141,.089,.294,cal]])
      m.box(0,v,d*.392,w+.073,h,d,c,M.marble)
    if(principal){
      const d=a.w*.308
      if(real)columnaVentanas(m,i===8?w/2-d:d-w/2,d,i===8?1:2,detalle,false)
      else for(const s of [-1,1])columnaVentanas(m,s*d,d,1+(s>0?1:0),detalle,false)
    }else{
      const n=real && i===1?4:Math.max(3,Math.round(w/3.575)),d=(w-1.446)/n
      for(let j=0;j<n;j++){
        const u=(j-(n-1)*.5)*d,puerta=real && i===7 && j===1
        columnaVentanas(m,u,d,j+3,detalle,puerta)
        if(puerta){
          paño(m,u,2.171,.143,2.234,5.562,arenisca,M.marble)
          paño(m,u,2.218,.169,1.652,4.746,0x393834,M.window)
          m.box(u,2.254,.223,.071,4.51,.087,hierro,M.metal)
        }
      }
    }
  })
  m.at(pose(x,y,z,a.yaw),()=>{
    columnaVentanas(m,0,a.w*.308,3,detalle,true)
    portal(m,detalle)
  })
  return true
}

function acceso({m,city,p,y,a,rect}){
  const paso=1.712,alto=.491,largo=3.116,fondo=-.694
  for(let j=0;j<5;j++){
    const h=alto-j*.151,d=paso+j*.329
    city.addStep(...p(0,d/2),2.712,d,a,y+h)
    const base=j===4?fondo:h-.157
    m.box(0,(h+base)/2,d/2,2.711-j*.003,h-base,d,arenisca,M.marble)
    m.box(0,h-.027,d,2.734,.055,.05,ocre,M.marble)
  }
  const x=1.356,v=.539,fin=x+largo,pie=walkLevel(city,...p(fin,1.122))-y+.021
  city.addStep(...p(x+largo/2,(paso+v)/2),largo,paso-v,a,y,u=>alto+(pie-alto)*(u/largo+.5))
  m.quad([x,alto,paso],[fin,pie,paso],[fin,pie,v],[x,alto,v],arenisca,M.marble)
  for(const z of [v,paso])m.quad([x,fondo,z],[fin,fondo,z],[fin,pie,z],[x,alto,z],ocre,M.marble)
  for(const z of [v,paso]){
    for(const h of [.604,.942])m.tube([x,alto+h,z],[fin,pie+h,z],.032,.032,aluminio,M.chrome,7)
    for(const t of [0,.5,1])m.post(x+t*largo,alto+(pie-alto)*t-.024,z,.962,.035,aluminio,M.chrome,6)
    rect(x+largo/2,z,largo,.068,1.327)
  }
  m.tube([-x,alto+.923,.262],[-x,alto+.923,paso],.032,.032,aluminio,M.chrome,7)
  m.post(-x,alto-.092,.277,1.016,.031,aluminio,M.chrome,6)
  m.post(-x,alto-.092,paso,1.016,.031,aluminio,M.chrome,6)
  rect(-x,1.599,.077,2.764,1.411)
  rect(x,2.369,.077,1.317,1.411)
  for(const u of [-x,x]){
    m.tube([u,alto+.923,paso],[u,alto+.318,3.027],.032,.032,aluminio,M.chrome,7)
    m.post(u,alto-.696,3.027,1.016,.031,aluminio,M.chrome,6)
  }
}

export function institutoPrevision(world){
  const {city}=world
  const b=edificio(city,{nombre:'',real:[62.57,493.88,0],local:[60.76,479.46,2],
    alto:19.2,dibuja:prevision})
  if(!b)return
  const real=city.survey,p=contorno(b),f=real?frente([p[8],p[1]],0):frente(p,2)
  const centro=real?p[0]:[f.x,f.z]
  if(real)forecourt(world,[...centro,f.yaw],acceso,7,93)
  vistaBarrio(city,'Oliveros',{key:'Prevision',description:'Antigua sede de Previsión · Plaza Circular',
    aliases:['Instituto Nacional de Previsión','INSS','Calle Gerona'],
    access:real?offset(centro,.69,7.353,f.yaw):offset(centro,-7.29,6.444,f.yaw),
    face:centro,pitch:real?-.479:-.505,hour:11.32})
}
