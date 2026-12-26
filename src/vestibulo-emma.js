import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { der, fondo, fondoDer, izq, paso, puente, vuelo } from './portico-emma.js'

const cal=0xe7e6e5,negro=0x262933,metal=0xa9aeb1,vidrio=0x415562,rojo=0xb52445

// El lienzo luminoso gira hacia la puerta. Las cuatro letras se recortan
// sobre un mosaico de pequeñas perforaciones y una banda a media altura.
export function mosaico(m,x,w,detalle){
  const y=6.136,h=1.996
  m.box(x,y,.069,w,h,.115,0x353942,M.metal)
  const n=Math.max(2,Math.floor(w/1.543))
  for(let j=0;j<n;j++){
    const u=x+w*((j+.5)/n-.5)
    paño(m,u,y,.134,w/n-.023,h-.061,0xf1eddf,M.lamp)
    if(detalle)for(let k=0;k<4;k++){
      const v=y+h*((k+.5)/4-.5)
      for(let j=0;j<4;j++)paño(m,u+w*((j+.42+.165*(k%2))/4-.5)/n,v,.145,.082,.089,0x474852,M.metal)
    }
  }
  paño(m,x,y,.152,w,.032,0x636368,M.metal)
  if(detalle){
    letters(m,'EMMA',[x,y,.176],[1,0],w-.427,w>5?3.11:2.444,negro)
    m.box(x,y-1.026,.082,w,.053,.155,metal,M.metal)
  }
}

// Cartel de la escuela, dibujado con los rótulos del juego.
function cartel(m,x,w){
  const y=6.488
  m.box(x,y,.166,w,3.376,.169,negro,M.metal)
  paño(m,x,y,.262,w-.108,3.246,0x8c1f46,M.light)
  for(let j=0;j<20;j++){
    const h=.263+.585*Math.cos(j*.46)**2+.477*Math.sin(j*1.508)**2
    paño(m,x+w*((j+.5)/20-.5),y-.781,.268,w/25,h,j%3?0xfa8049:0xef5b4b,M.light)
  }
  letters(m,'EMMA',[x,y+.544,.281],[1,0],w-.56,1.426,0xfffcf8,null,M.signLED)
  letters(m,'MÚSICA Y ARTES',[x,y-.486,.283],[1,0],w-.484,.347,cal,null,M.signLED)
}

function taquilla(m,ancho,detalle){
  const x=ancho/2
  paño(m,x,2.586,.024,ancho,3.656,vidrio,M.window)
  paño(m,x,4.031,.076,ancho,.521,rojo,M.metal)
  if(!detalle)return
  for(let j=0;j<=6;j++){
    const u=ancho*j/6
    m.box(u,2.329,.112,.067,2.861,.071,metal,M.metal)
    if(j===6)break
    paño(m,u+ancho/12,1.925,.098,ancho/6,.093,cal,M.metal)
  }
  for(const s of [-1,1]){
    m.box(x+s*.187,2.034,.162,.042,.753,.075,metal,M.chrome)
    const u=x+s*ancho*.384
    paño(m,u,2.454,.132,.634,1.051,cal)
    paño(m,u,2.577,.14,.565,.716,s>0?rojo:0x30374c)
    for(let i=0;i<3;i++)paño(m,u,2.143-i*.057,.142,.456,.016,negro)
  }
  m.box(x,3.447,.146,ancho,.123,.082,metal,M.metal)
  letters(m,'ESCUELA MUNICIPAL DE MÚSICA Y ARTES',[x,4.037,.091],[1,0],ancho-.397,.227,cal,null,M.backlit)
  cartel(m,x,ancho-.316)
}

export function vestibulo(m,detalle){
  // La crujía superior enlaza las aulas y deja un hueco de dos alturas.
  m.quad([izq,puente,0],[izq,puente,-fondo],[fondoDer,puente,-fondo],[der,puente,0],0xcacbce,M.metal)
  m.at(pose(izq,0,0,-Math.PI/2),()=>{
    paño(m,fondo/2,puente/2,0,fondo,puente,0xafafaf,M.marble)
    for(let i=0;i<3;i++)paño(m,1.329+i*1.813,2.639,.026,1.687,3.291,0x777a7b,M.metal)
    mosaico(m,1.873,3.759,detalle)
  })
  const a=Math.atan2(fondo,der-fondoDer),d=Math.hypot(fondo,der-fondoDer)
  m.at(pose(fondoDer,0,-fondo,a),()=>{
    paño(m,d/2,(puente+vuelo)/2,0,d,puente-vuelo,cal,M.marble)
    const escaparate=d*(fondo-paso)/fondo
    paño(m,escaparate/2,vuelo/2,0,escaparate,vuelo,vidrio,M.window)
    if(detalle)for(let i=0;i<3;i++)m.box(i*escaparate/2,2.603,.018,.051,3.415,.056,metal,M.metal)
    if(detalle)for(let i=0;i<4;i++)paño(m,1.212+i*1.156,7.15,.016,.584,3.456,vidrio,M.window)
  })
  m.at(pose(izq,0,-fondo),()=>{
    const w=fondoDer-izq
    paño(m,w/2,5.666,.009,w,10.278,0xb1b5b7,M.marble)
    taquilla(m,w,detalle)
    if(detalle)for(let i=0;i<6;i++)paño(m,w*(i+.5)/6,9.163,.028,.327,1.892,0x757b9a,M.lamp)
  })
  if(detalle){
    for(let i=0;i<3;i++)m.box(-.65,puente-.023,-1.272-i*1.846,4.237,.057,.125,0x5838fa,M.lamp)
    m.box(-.776,3.74,-fondo+.491,6.12,.112,1.036,0xcad3d7,M.metal)
  }
}
