import { M } from './mesh.js'
import { offset, pose } from './math.js'
import { arco, contorno, frente, paño, reja } from './levante-arquitectura.js'
import { arcadeTop } from './architecture.js'
import { columna, fronton, oculo } from './portadas.js'
import { ventana } from './ventanas.js'
import { volumenConPaso } from './porticos.js'
import { edificio } from './fincas.js'
import { letters } from './lettering.js'
import { postal } from './postales.js'
import { claustro } from './claustro-arte.js'

const crema=0xf9e4b9,moldura=0xe6c79c,cal=0xffefcf,oscuro=0x43332a,sombra=0xba956f,hierro=0x283131

function mirador(m,x,y,h,s,detalle){
  const w=1.44*s
  paño(m,x,y,.033,w+.372,h+.281,moldura,M.ashlar)
  ventana(m,x,y,.06,w,h,oscuro,0x423e38,detalle)
  if(detalle){
    m.box(x,y-h/2-.121,.091,w+.428,.216,.398,sombra,M.marble)
    m.box(x,y+h/2+.102,.071,w+.494,.147,.355,moldura,M.marble)
    for(const signo of [-1,1])m.box(x+signo*w*.493,y-h/2-.332,.064,.175,.397,.166,moldura,M.marble)
  }
}

function medioPunto(m,x,y,ancho,h,detalle,cartel=false){
  const r=ancho*.5,t=y+h-r
  paño(m,x,y+(h-r)*.5,.027,ancho+.527,h-r,moldura,M.ashlar)
  paño(m,x,y+(h-r)*.5,.053,ancho,h-r+.008,oscuro,M.window)
  oculo(m,x,t,.068,r,moldura,0x403833,detalle,true)
  if(!detalle)return
  arco(m,x,t,.186,r+.191,.066,sombra)
  m.box(x,t+r+.168,.168,.221,.374,.245,cal,M.ashlar)
  reja(m,x,y+(h-r)*.5,.084,ancho,h-r,hierro)
  for(const s of [-1,1])m.box(x+s*(r+.099),t,.085,.359,.156,.274,sombra,M.marble)
  m.box(x,y-.127,.107,ancho+.672,.213,.487,moldura,M.marble)
  if(cartel){
    const y0=y+h*.401
    paño(m,x,y0,.155,ancho*.907,h*.747,0x243546)
    postal(m,2,x,y0+h*.161,.183,ancho*.903)
    letters(m,'ARTE',[x,y0-h*.098,.18],[1,0],ancho*.732,h*.175,cal)
    letters(m,'ALMERÍA',[x,y0-h*.235,.18],[1,0],ancho*.786,h*.097,0xffd06a)
  }
}

function portada(m,b,detalle){
  const {u,r,escala:s}=b.zaguan
  const h=b.clearance-r-.045,alto=b.clearance+1.771*s
  arcadeTop(m,u,h,.074,r,b.clearance,.359,.184,crema,moldura,detalle?18:8)
  m.box(u,alto,.152,4.935*s,.233,.45,cal,M.ashlar)
  m.box(u,alto-.184,.126,4.617*s,.187,.404,sombra,M.marble)
  m.box(u,alto-.341,.085,4.383*s,.141,.35,moldura,M.marble)
  if(detalle){
    arco(m,u,h,.211,r+.228,.086,cal)
    // Abanico de hierro sobre el paso abierto. Las hojas se recogen
    // por el interior de las jambas para dejar paso hasta el claustro.
    for(let i=1;i<20;i++){
      const a=i*Math.PI/20
      m.tube([u,h,-.153],[u+r*Math.cos(a),h+r*Math.sin(a),-.153],.02,.02,hierro,M.metal,5)
    }
    m.box(u,h,-.15,2*r,.084,.093,hierro,M.metal)
    for(const s of [-1,1])m.at(pose(u+s*(r-.04),0,-1.041,s*Math.PI/2),()=>{
      reja(m,0,h*.523,0,1.525,h*.94,hierro)
      for(const x of [-.786,.786])m.box(x,h*.5,0,.071,h,.057,hierro,M.metal)
    })
    oculo(m,u,b.clearance+.669*s,.203,.286*s,cal,sombra,detalle)
    for(const sign of [-1,1])m.box(u+sign*.358*s,b.clearance+.739*s,.194,.163*s,.595*s,.147,moldura,M.marble)
    const w=3.197*s
    paño(m,u,alto-.617*s,.204,w,.381*s,oscuro)
    letters(m,'Escuela de Arte',[u,alto-.614*s,.223],[1,0],w-.151,.348*s,cal)
  }
  for(const signo of [-1,1]){
    const x=u+signo*(r+.467*s)
    m.box(x,alto*.5-.211,.087,.427*s,alto+.11,.31,moldura,M.ashlar)
    m.box(x,.656,.134,.646*s,1.902,.411,sombra,M.ashlar)
    for(const y of [1.579,alto-.534])m.box(x,y,.147,.819*s,.168,.491,cal,M.marble)
    columna(m,x,alto,.127,b.height-alto-.104,.165*s,moldura,detalle)
  }
  mirador(m,u,(alto+b.height)*.5,(b.height-alto)*.47,s,detalle)
  fronton(m,u,b.height-.073,.121,4.808*s,1.107*s,moldura,crema,detalle)
}

function escuela(m,b,city,detalle,puerta){
  const {u,escala:s}=b.zaguan,alto=b.height,piso=b.clearance-.547
  return volumenConPaso(m,b,city,detalle,crema,({i,w,wall,base,low})=>{
    wall()
    if(w<1)return
    for(const h of [alto-.383,alto-.112])m.box(0,h,.067,w,.161,.269,moldura,M.marble)
    if(i===puerta){
      portada(m,b,detalle)
      const lados=city.survey?[-4.614,4.644,9.113]:[-4.414,4.414]
      for(const k of lados){
        const x=u+k*s
        medioPunto(m,x,base+.315,1.335*s,piso-base-.838,detalle)
        medioPunto(m,x,piso+.529,1.418*s,(alto-piso)*.382,detalle,Math.abs(k)<5)
        mirador(m,x,alto-2.214*s,1.815*s,s,detalle)
      }
      return
    }
    if(w<3.574)return
    const n=Math.max(1,Math.floor(w/4.319))
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      mirador(m,x,alto-2.171*s,1.746*s,s,detalle && n<5)
      if(alto-low>5.45)ventana(m,x,low+1.558,.043,1.487,1.931,oscuro,0x433e38,detalle)
    }
  },({i,l,r,top,base,low,patio})=>{
    if(r-l<.245)return
    paño(m,(l+r)/2,(low+.494+base)/2,.012,r-l,base+.494-low,sombra,M.ashlar)
    if(patio || i===puerta || r-l<2.66)return
    const n=Math.max(1,Math.floor((r-l)/4.3))
    for(let j=0;j<n;j++){
      const x=l+(r-l)*(j+.5)/n
      const h=Math.min(top-base-.443,2.913)
      if(h>1.92)medioPunto(m,x,base+.43,1.226,h,detalle && n<5)
    }
  },0xd2916d)
}

export function escuelaArte(world){
  const {city}=world,real=city.survey
  const b=edificio(city,{barrio:'Centro',key:'EscuelaArte',nombre:'Escuela de Arte y Superior de Diseño Carlos Pérez Siquier',
    descripcion:'Escuela de Arte · Plaza Virgen del Mar',aliases:['Carlos Pérez Siquier','Escuela de Artes y Oficios'],
    real:[-43.68,319.98,1,[-.32,15.72,-.254,-2.61]],local:[-74.88,310.66,1,[.1,14.2,-.188]],
    alto:real?12.54:9.12,pasaje:true,dibuja:escuela,hora:16.87})
  if(!b)return
  const f=frente(contorno(b),1),p=(u,v)=>offset([f.x,f.z],u,v,f.yaw)
  const u=real?-2.657:0,r=real?1.346:1.101,fondo=real?15.494:4.089
  b.zaguan={u,r,escala:real?1:.788}
  if(!real)b.holes=[[p(-3.892,-3.39),p(-3.892,-9.084),p(3.892,-9.084),p(3.892,-3.39)]]
  b.clearance=real?4.636:3.71
  b.passages=[...b.passages||[],{a:p(u,1.651),b:p(u,-fondo),width:r}]
  claustro(world,b,f)
}
