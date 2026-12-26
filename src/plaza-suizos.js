import { vuelo } from './escaparates-centro.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, colocar, fincasCentro } from './locales-centro.js'
import { offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { bijou, coimbra, farmacia, julia, suizos, tous, vinh, vitrinaSuizos, vueltaTous } from './suizos-tiendas.js'
import { mesaCalle } from './terrazas-centro.js'

const rosa=0xedbcb6,cal=0xf5ebdd,arena=0xd6bda1,hierro=0x323336,crema=0xe7dacc
const lados=[-1,1]

function balcon(m,x,y,h,cerrado,detalle){
  const alto=h*.685
  paño(m,x,y+alto/2,.017,1.797,alto+.203,cal,M.marble)
  paño(m,x,y+alto/2,.035,1.526,alto,0x806a56,M.iroko)
  if(!cerrado)paño(m,x,y+alto/2,.052,1.403,alto-.139,0x3c5159,M.window)
  m.box(x,y+alto+.109,.076,1.978,.156,.286,cal,M.marble)
  vuelo(m,x,y,2.079,.535,cal,detalle)
  if(cerrado)paño(m,x,y+alto/2,.086,1.462,alto-.073,cal,M.shutter,[0,0,1.462,alto])
  for(const s of lados){
    if(!cerrado)paño(m,x+s*.606,y+alto/2,.086,.248,alto-.073,cal,M.shutter,[0,0,.248,alto])
    if(!detalle)continue
    paño(m,x+s*.835,y+alto/2,.098,.154,alto,cal,M.marble)
    paño(m,x+s*.824,y+alto-.103,.124,.161,.236,arena,M.marble)
    m.box(x+s*.794,y-.172,.138,.186,.166,.286,arena,M.marble)
  }
  if(!detalle)return
  if(!cerrado){
    paño(m,x,y+alto/2,.071,.061,alto,cal)
    paño(m,x,y+alto*.789,.073,1.384,.057,cal)
  }
  // Aspas de la baranda y dos listones de forja en cada vuelo.
  for(const r of [.134,.761])paño(m,x,y+r,.553,2.067,.036,hierro,M.metal)
  for(const u of [-.658,0,.658])for(const s of lados){
    const a=x+u+s*.333,b=x+u-s*.333
    m.quad([a-.017,y+.138,.559],[a+.017,y+.138,.559],[b+.017,y+.756,.559],
      [b-.017,y+.756,.559],hierro,M.metal)
  }
}

// El cuerpo alto está remetido entre 10 y 31 cm respecto a los bajos.
// El revestimiento baja hasta el primer balcón sin mover el forjado
// compartido con las otras viviendas y los patios de la manzana.
function pisos({m,i,w,base,top,detalle}){
  const d=i===4?.333:i===3?.166:.238,inicio=base-1.085,h=(top-inicio-.547)/2
  m.box(0,(inicio+top)/2,d/2,w,top-inicio,d,rosa,M.plaster)
  const n=i===4?12:i===3?3:6
  m.at(pose(0,0,d),()=>{
    for(const s of lados){
      const x=s*(w/2-.225)
      m.box(x,(inicio+top)/2,.043,.461,top-inicio,.127,arena,M.marble)
      if(detalle)m.box(x,(inicio+top)/2,.101,.284,top-inicio,.051,cal,M.marble)
    }
    for(let j=0;j<2;j++){
      const y=inicio+j*h
      m.box(0,y-.078,.041,w+.115,.156,.273,cal,M.marble)
      for(let k=0;k<n;k++){
        const x=(k+.5-n/2)*(w-.456)/n
        balcon(m,x,y+.027,h,(k*3+2*j+i)%5<2,detalle)
      }
    }
    m.box(0,inicio-.201,.017,w+.059,.087,.233,arena,M.marble)
    m.box(0,top-.538,.093,w+.279,.187,.417,cal,M.marble)
    m.box(0,top-.289,.033,w+.061,.317,.194,arena,M.plaster)
    m.box(0,top-.082,.116,w+.47,.179,.596,cal,M.marble)
    if(detalle)for(let k=0;k<n*3;k++)
      m.box(w*((k+.5)/(3*n)-.5),top-.298,.136,.173,.201,.106,cal,M.marble)
  })
}

function cierre(m,x,w,y,h,detalle){
  m.box(x,y+h/2-.116,.021,w,h+.232,.093,hierro,M.metal)
  const d=(w-.23)/3
  for(let i=-1;i<=1;i++){
    const u=x+d*i
    paño(m,u,y+h*.436,.084,d-.082,h*.869,i?0x434044:0x93887f,i?M.window:M.shutter,[0,0,1.34,2.84])
    if(i)m.box(u,y+.266,.079,d-.072,.599,.084,0x56514d,M.shutter)
    if(detalle)for(const s of lados)paño(m,u+s*d*.46,y+h/2,.103,.057,h,0x645c57,M.metal)
  }
  if(detalle){
    paño(m,x-d,y+1.764,.132,d*.781,.883,cal)
    paño(m,x-d,y+1.774,.142,d*.779,.239,0x9d2937)
    letters(m,'SE ALQUILA',[x-d,y+1.766,.151],[1,0],d*.71,.192,cal)
  }
}

function bajos({m,w,y,top,filas,detalle},city){
  const l=-w/2
  let inicio=0
  for(const t of filas){
    const ancho=t.l-inicio,x=l+inicio+ancho/2
    paño(m,x,(top+y)/2,0,ancho,top-y,cal,M.marble)
    const suelo=city.land.base(...t.wall)
    // El único hueco ancho sin ficha es el cierre entre Tous y Bijou.
    if(ancho>3){
      const punto=offset(t.wall,inicio+ancho/2-t.u,0,Math.atan2(t.dz,t.dx))
      cierre(m,x,ancho-.084,city.land.base(...punto),4.114,detalle)
    }
    const dintel=suelo+4.071
    paño(m,l+t.u,(top+dintel)/2,0,t.r-t.l,top-dintel,cal)
    inicio=t.r
  }
  m.box(l+4.332,city.land.base(...filas[0].wall)+4.207,.083,8.664,.124,.295,cal,M.marble)
  const x=inicio/2,q=city.land.base(...filas.at(-1).wall)
  paño(m,x,(top+y)/2,0,w-inicio,top-y,cal,M.marble)
  paño(m,x,q+.263,.019,w-inicio,.918,arena,M.marble)
  if(detalle){
    m.box(x,q+1.367,.045,.316,.514,.041,0xc43e38,M.metal)
    letters(m,'SUIZOS',[x,q+1.391,.079],[1,0],.273,.125,hierro)
    m.box(x,q+1.848,.04,.282,.237,.054,hierro,M.metal)
  }
}

function arenal({m,i,w,top,y,cota,detalle}){
  const nivel=cota(0)
  m.box(0,nivel+4.207,.083,w+.028,.124,.295,cal,M.marble)
  if(i===27){
    paño(m,0,(top+y)/2,0,w,top-y,crema,M.marble)
    letters(m,'TOUS',[0,nivel+3.474,.062],[1,0],1.672,.739,0x212027)
    return
  }
  const corto=1.711,d=w-corto
  paño(m,-d/2,(top+y)/2,0,corto,top-y,crema,M.marble)
  paño(m,-d/2,nivel+1.489,.022,corto-.316,3.257,0x838182,M.shutter,[0,0,1,3])
  paño(m,corto/2,(top+nivel+4)/2,0,d,top-nivel-4,cal)
  m.at(pose(corto/2,nivel,0),()=>vueltaTous(m,d,4.171,detalle))
  if(detalle)placaCalle(m,-d/2,nivel+3.645,'CONCEPCIÓN ARENAL')
}

function tenor({m,w,top,y,cota,detalle}){
  const ancho=1.84
  let l=-w/2
  for(let j=0;j<6;j++){
    const x=(j-2.5)*(w-.684)/6,z=cota(x),h=3.276
    paño(m,(l+x-ancho/2)/2,(y+top)/2,0,x-ancho/2-l,top-y,cal,M.marble)
    paño(m,x,(top+z+h)/2,0,ancho,top-z-h,cal)
    if(j<4){
      paño(m,x,z+h/2,-.836,ancho,h+.066,0xdbcab7,M.showcase,[.014,.263,.54,.477])
      for(const s of lados)m.box(x+s*ancho/2,z+h/2,-.38,.087,h,.938,arena,M.marble)
      m.box(x,z+h,-.381,ancho,.058,.926,arena,M.marble)
      m.at(pose(x,z,0),()=>vitrinaSuizos(m,0,ancho-.098,h,detalle,2*j))
      m.box(x,z+h+.404,.088,ancho+.111,.072,.296,hierro,M.metal)
      m.box(x,z+h+.175,.061,ancho,.315,.13,0x722e45,M.cloth)
      if(detalle)for(const s of lados)
        m.box(x+s*ancho/2,z+h-.143,.125,.043,1.178,.061,hierro,M.metal)
    }else{
      paño(m,x,z+h/2-.2,.012,ancho,h+.416,0x9d9790,M.shutter,[0,0,1,3.24])
    }
    l=x+ancho/2
  }
  paño(m,(l+w/2)/2,(y+top)/2,0,w/2-l,top-y,cal,M.marble)
  if(detalle)placaCalle(m,-w/2+.667,cota(-w/2)+4.058,'TENOR IRIBARNE')
}

// Cada pareja de veladores comparte una sombrilla cuadrada. Entre las
// sillas y la fachada queda una franja continua para llegar a los locales.
function terraza(site){
  const {m,prop,at}=site
  for(const u of [-1.086,3.795]){
    for(const s of lados)mesaCalle(site,u+1.23*s,4.121,Math.PI/2,s>0?1:0,null,hierro,.094)
    prop(u,4.61,.058,2.803)
    at(u,4.61,0,()=>{
      m.post(0,0,0,2.901,.042,hierro,M.metal,6)
      const pico=[0,2.951,0]
      const aristas=[[-2.132,2.548,1.047],[2.132,2.548,1.047],[2.132,2.548,-1.47],[-2.132,2.548,-1.47]]
      for(let i=0;i<4;i++){
        const a=aristas[i],b=aristas[(i+1)%4]
        m.tri(a,b,pico,cal,M.cloth)
        m.tube([0,2.798,0],a,.017,.017,arena,M.metal,4,false)
        m.quad([a[0],2.42,a[2]],[b[0],2.42,b[2]],b,a,cal,M.cloth)
      }
    })
  }
}

export function plazaSuizos(world){
  const {city}=world,finca=fincasCentro(city)
  const b=finca(-16.06,-98.54),alto=finca(-1.63,-98.48),fila=b?.facades?.get(28)
  if(fila?.length!==5 || alto?.datum?.[0]!==b.cx || alto.datum[1]!==b.cz ||
    contorno(b).length!==30 || contorno(alto).length!==14 ||
    !['Tous','Bijou Brigitte','Cafetería Coimbra','Julia','Plaza Suizos'].every((t,i)=>fila[i].title===t))return
  const {w,yaw}=frente(contorno(b),28)
  if(w<39.72)return
  const calle='Paseo de Almería',cafe=fila[2]
  // Distancias desde la jamba sur de Tous. El otro paño de la esquina
  // y los dos metros del rótulo están en los segmentos 26 y 27.
  const locales=[
    [.069,3.903,tous,'Joyería bolsos'],
    [8.748,13.667,bijou,'Bisutería complementos'],
    [13.746,18.424,coimbra,'Churrería chocolate con churros'],
    [26.387,32.142,julia,'Perfumería Julia cosmética'],
    [32.399,39.072,suizos,'Calzados Plaza Suizos']
  ]
  for(const [i,[l,r,modelo,aliases]] of locales.entries())
    Object.assign(colocar(fila[i],b,28,l,r),{modelo,aliases,number:i===1?'6':'4'})
  Object.assign(fila[3],{title:'Júlia',kind:'store'})
  const botica=alta(city,b,28,18.506,24.182,'pharmacy','Farmacia Almudena Martín','4',farmacia,calle)
  const salon=alta(city,b,28,24.261,26.191,'studio','Vinh Nail','4',vinh,calle)
  salon.aliases='Manicura uñas portal'
  b.frentesCentro??=[]
  b.frentesCentro[26]=b.frentesCentro[27]=arenal
  b.frentesCentro[28]=datos=>bajos(datos,city)
  b.frentesCentro[29]=tenor
  for(const i of [3,4,5])(alto.frentesCentro??=[])[i]=pisos
  // En el tramo de mayor pendiente el borde de un mismo escaparate
  // puede subir más de 30 cm. La solería sigue la acera en las dos jambas.
  for(const t of [fila[1],cafe,botica]){
    const base=city.land.base(...t.wall)
    t.umbrales=lados.map(s=>city.land.base(...offset(t.wall,s*(t.r-t.l)/2,0,yaw))-base)
  }
  forecourt(world,[...cafe.wall,yaw],terraza,12,123)
  for(const [t,u] of [[cafe,-2.748],[botica,2.514]]){
    const access=offset(t.wall,u,1.618,yaw)
    const q=city.net.nearest(...access,{drive:true,radius:120,filter:e=>!e.road.private})
    t.arrival={access,face:t.face,pitch:-.168,carAccess:q && [q.x,q.z]}
  }
}
