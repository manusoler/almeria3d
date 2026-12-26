import { aEscala, edificio } from './fincas.js'
import { frente, paño, volumen } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { accesoEscuela, borde, der, fondo, fondoDer, izq, portico, puente, vuelo } from './portico-emma.js'
import { mosaico, vestibulo } from './vestibulo-emma.js'

const cal=0xf3f1e9,negro=0x202635,gris=0x61666d,vidrio=0x4f616d,metal=0xa8acac
const alto=16.423,techo=11.854
const teclas=['01010101001001010','00101010100010101','10010101001001010']

// El teclado se interrumpe en los huecos blancos. La secuencia de
// negras cambia en la hilada intermedia y se reinicia al girar.
function piano(m,x,w,detalle,lateral=false){
  const n=lateral?19:17,paso=w/n,h=(techo-vuelo)/3
  for(let i=0;i<n;i++){
    const u=x+(i+.5)*paso
    for(let j=0;j<3;j++){
      const v=vuelo+h*(j+.5)
      const negra=teclas[j][i%17]==='1'
      if(negra || detalle)paño(m,u,v,.039,paso-.006,h-.012,negra?negro:0xf8f8f6,M.metal)
      if(!detalle || negra)continue
      paño(m,u-paso/2,v,.042,.012,h,0xc0c3c4,M.metal)
      paño(m,u,v-h/2,.043,paso,.017,0xcccfd0,M.metal)
    }
  }
  for(const [y,h] of [[vuelo,.073],[techo,.053]])m.box(x+w/2,y,.009,w,h,.115,metal,M.metal)
  if(detalle)m.box(x+w/2,vuelo-.022,-.068,w,.053,.08,0x847bff,M.lamp)
}

function ventanas(m,x,y,w,h,n,detalle){
  paño(m,x,y,.048,w,h,negro,M.metal)
  const d=w/n
  for(let i=0;i<n;i++){
    const u=x+d*(i-(n-1)/2)
    if(detalle && i%4!==1){
      paño(m,u,y,.062,d*.52,h-.115,0x697793,M.lamp)
      paño(m,u,y+h*.32,.076,d*.52,h*.225,0x677481,M.metal)
    }else paño(m,u,y,.062,d*.52,h-.115,vidrio,M.window)
    if(detalle){
      for(const s of [-1,1])m.box(u+s*d*.269,y,.074,.032,h,.091,gris,M.metal)
      if(h>2)m.box(u,y-.35,.091,d*.541,.047,.061,gris,M.metal)
    }
  }
  m.box(x,y-h/2,.096,w+.04,.063,.149,gris,M.metal)
}

function galeria(m,x,w,detalle,lateral=false){
  paño(m,x+w/2,13.418,.043,w,1.332,negro,M.metal)
  if(detalle){
    const n=Math.floor(w/.166)
    for(let i=0;i<n;i++)paño(m,x+w*(i+.5)/n,13.418,.056,.019,1.29,0x3b4050,M.metal)
    for(let k=1;k<3;k++)paño(m,x+w/2,14.206+k*.761,.022,w,.017,0xd1d2ce,M.metal)
  }
  if(!lateral){
    ventanas(m,-8.603,13.418,8.587,1.323,7,detalle)
    ventanas(m,2.246,13.418,7.777,1.323,4,detalle)
  }
  m.box(x+w/2,alto-.039,0,w,.121,.149,metal,M.metal)
  if(!detalle || lateral)m.box(x+w/2,alto+.453,-.178,w,.874,.061,0x555966,M.metal)
  if(!detalle)return
  for(const h of [.112,.929])m.box(x+w/2,alto+h,-.154,w,.053,.085,gris,M.metal)
  const n=Math.ceil(w/(lateral ? .446 : .22))
  for(let i=0;i<n;i++)paño(m,x+w*(i+.5)/n,alto+.485,-.123,.069,.891,i%7?0x555964:0xa7a6a4,M.metal)
}

function terraza(m,detalle){
  m.box(-10.618,alto+1.106,-11.24,5.302,2.224,14.862,cal,M.plaster)
  m.box(6.225,alto+1.073,-19.127,6.657,2.186,2.578,cal,M.plaster)
  paño(m,-10.618,alto+1.182,-3.797,4.647,1.158,vidrio,M.window)
  if(!detalle)return
  // Frente de la terraza con lamas, estructura ligera y luz violeta.
  const largo=24.452
  m.box(0,alto+2.113,-1.993,largo,.075,2.996,metal,M.metal)
  m.box(0,alto+2.068,-1.983,largo,.023,2.931,0x352297,M.lamp)
  paño(m,0,alto+1.103,-1.303,largo-.027,1.969,0x241350,M.lamp)
  for(let i=-5;i<=5;i++){
    const u=largo*i/10
    m.box(u,alto+1.051,-1.299,.065,2.158,.065,gris,M.metal)
    if(i<5)m.box(u+largo/20,alto+2.028,-.671,1.723,.055,.207,0x582aff,M.lamp)
  }
  m.box(0,alto+1.052,-.224,largo,.063,.061,metal,M.metal)
  m.box(0,alto+1.983,-1.167,largo,.044,.055,0x7638e3,M.lamp)
}

function fachada(m,datos,detalle){
  const {perfil,giro,s,vuelta}=datos
  const ancho=frente(perfil,datos.lateral).w/s
  for(let j=0;j<7;j++){
    const x=-12.764+j*1.319
    paño(m,x,2.056,.032,.498,2.376,negro,M.metal)
    if(detalle)paño(m,x,2.046,.044,.38,2.265,vidrio,M.window)
  }
  mosaico(m,(izq-borde)/2,borde+izq-.353,detalle)
  ventanas(m,-8.585,9.469,8.267,2.652,8,detalle)
  galeria(m,-borde+.461,2*borde-.941,detalle)
  piano(m,der,borde-der,detalle)
  m.at(pose(borde,0,0,giro),()=>{
    piano(m,0,vuelta,detalle,true)
    galeria(m,.382,ancho-.716,detalle,true)
    for(let i=0;i<2;i++)ventanas(m,(vuelta+ancho)/2,6.236+i*3.659,ancho-vuelta-1.11,1.798,6,detalle)
  })
  vestibulo(m,detalle)
  portico(m,datos,detalle)
  terraza(m,detalle)
}

function escuela(m,b,city,detalle,puerta){
  const datos=b.escuela,{f,perfil,s,y,lateral,patio,vuelta}=datos
  const umbral=y-city.land.base(b.cx,b.cz)
  const elevacion=h=>umbral+h*s
  // La intersección del cuerpo de la derecha con el suelo se abre
  // en dos frentes. El recinto sigue cerrado detrás del vestíbulo.
  volumen(m,{...b,outer:perfil,holes:[patio]},city,cal,({i,w,low,wall})=>{
    if(i===puerta){
      wall(-w/2,izq*s,low,b.height)
      wall(izq*s,der*s,elevacion(puente),b.height)
      wall(der*s,w/2,elevacion(vuelo),b.height)
    }else if(i===lateral){
      const esquina=vuelta*s-w/2
      wall(-w/2,esquina,elevacion(vuelo),b.height)
      wall(esquina,w/2,low,b.height)
    }else{
      wall()
      if(w>5)for(let k=0;k<3;k++)paño(m,0,elevacion(5.447+k*3.411),.038,w*.839,1.263*s,vidrio,M.window)
    }
  },b.height,0xb7b9b8)
  m.polygon(patio,y+5.416*s,gris,M.plaster)
  m.at(pose(f.x,y,f.z,f.yaw),()=>aEscala(m,0,0,0,s,()=>fachada(m,datos,detalle)))
  return true
}

export function escuelaMusica(city){
  const b=edificio(city,{barrio:'Centro',key:'EMMA',nombre:'Escuela Municipal de Música de Almería',
    descripcion:'Escuela Municipal de Música y Artes · EMMA',
    aliases:['Escuela Municipal de Música y Artes de Almería','Obispo Orberá 23'],
    real:[172.58,-86.9,1,[11.072,19.712,-.282,-2.131,0,[246.9,-41.59]]],local:[165.94,-140.2,3,[4.113,17.42,-.225,-1.838]],
    ancho:borde*2,dibuja:escuela,hora:14.83})
  if(!b)return
  const i=city.survey?1:3
  const datos=b.escuela=accesoEscuela(city,b,i)
  const {p,y,s}=datos
  datos.patio=[p(izq,fondo),p(fondoDer,fondo),p(-.655,14.025),p(-3.886,12.974)]
  b.height=y+alto*s-city.land.base(b.cx,b.cz)
}
