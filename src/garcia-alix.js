import { lateralOptica } from './antonio-martin.js'
import { exposicion, vitrina } from './escaparate-moda.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const blanco=0xfffaeb,crema=0xe6dccc,piedra=0xc4b099,azul=0x143f78,oscuro=0x23252a
const ladrillo=0xd79c89,aluminio=0xcdc3ae,vidrio=0x3e484e,lados=[-1,1]

function banderola(m,x,y,w,h,c,titulo,subtitulo){
  m.box(x,y,w*.5+.296,.121,h,w,c,M.metal)
  for(const s of lados){
    letters(m,titulo,[x+s*.067,y+.108,w*.5+.296],[0,-s],w-.105,h*.521,blanco,null,M.backlit)
    letters(m,subtitulo,[x+s*.067,y-.138,w*.5+.297],[0,-s],w-.107,h*.267,blanco)
  }
}

export function ayLolita(m,t,w,h,detalle){
  const d=w-1.656,x=.697,y=h-.728
  paño(m,0,h/2-.224,.019,w,h+.458,oscuro)
  m.box(0,h-.375,.171,w,.741,.38,oscuro,M.metal)
  letters(m,'AY LOLITA',[0,h-.378,.368],[1,0],w-.57,.477,blanco,null,M.backlit)
  paño(m,x-w/2,y/2,.081,1.203,y,0x434144,M.glass)
  exposicion(m,x,d,y,3,detalle)
  vitrina(m,x,0,d,y,detalle)
  if(detalle){
    banderola(m,-w/2+.189,h-.375,.797,.673,oscuro,'AY','LOLITA')
    m.box(-w/2+1.106,1.143,.161,.038,.669,.122,aluminio,M.chrome)
    m.quad([-d/2+x,y,.362],[-d/2+x,y-.384,1.087],[d/2+x,y-.384,1.087],[d/2+x,y,.362],oscuro,M.cloth)
    m.box(x,y-.391,1.081,d,.069,.083,oscuro,M.metal)
  }
  return true
}

export function portalAlix(m,t,w,h,detalle){
  paño(m,0,h/2-.231,.019,w,h+.462,piedra,M.marble)
  const alto=h-.517
  paño(m,-.292,alto/2,.081,w-1.175,alto,0x83746c,M.workshops,[.366,.003,.61,.236])
  const x=w/2-.371
  m.box(x,1.598,.099,.465,.271,.106,0x634f3b,M.metal)
  letters(m,'7',[x,1.6,.163],[1,0],.184,.236,blanco)
  if(detalle){
    for(const s of lados){
      m.box(-.292+s*(w-1.175)/2,alto/2,.116,.061,alto,.218,aluminio,M.chrome)
      m.tube([-.292+s*.069,.745,.224],[-.292+s*.254,alto-.517,.224],.034,.034,aluminio,M.chrome,5)
    }
    paño(m,-.292,alto-.216,.142,w-1.175,.396,vidrio,M.glass)
    m.box(-.292,alto-.447,.109,w-1.157,.054,.167,aluminio,M.chrome)
    m.box(x,1.141,.135,.299,.454,.131,aluminio,M.metal)
    for(let i=0;i<5;i++)paño(m,x,1.301-.074*i,.21,.174,.017,oscuro)
  }
  return true
}

function maquina(m,x,y){
  m.box(x,y,.404,.724,.512,.387,crema,M.metal)
  m.tube([x-.076,y,.591],[x-.076,y,.618],.194,.194,0x605a52,M.metal,10)
  for(let i=-3;i<=3;i++)paño(m,x-.076,y+i*.047,.621,.374,.013,aluminio,M.metal)
  for(const s of lados)m.box(x+s*.203,y-.278,.361,.052,.059,.513,oscuro,M.metal)
}

function viviendas(m,x,w,nivel,top,n,filas,detalle,rotulos=false){
  const h=(top-nivel)/filas,d=w/n
  paño(m,x,(nivel+top)/2,.057,w,top-nivel,ladrillo,M.brick,[0,0,w/3,(top-nivel)/3])
  for(let j=0;j<filas;j++){
    const y=nivel+h*j
    m.box(x,y+.473,.132,w,.972,.306,crema,M.plaster)
    for(let i=0;i<n;i++){
      const u=x+(i+.5-n/2)*d,k=(i+5*j)%7
      ventana(m,u,y+1.686,.093,d*.54,1.57,aluminio,vidrio,detalle,k===5?1:2)
      if(!detalle)continue
      const t=k===1?1.314:k===3?.928:.205
      paño(m,u,y+2.402-t/2,.171,d*.54-.092,t,0xbfb39e,M.shutter,[0,0,1.333,t])
      // Los rótulos del vado y de los seguros ocupan el paño central.
      if(j===0 && rotulos){
        if(i===0 || i===n-1)maquina(m,u,y+.881)
      }else if(j===0 && i%4!==0 || k===4)maquina(m,u+d*.139,y+.822)
      for(const s of lados)m.box(u+s*d*.291,y+1.728,.134,.101,1.632,.201,ladrillo,M.brick)
    }
  }
  m.box(x,top-.187,.114,w+.138,.384,.443,crema,M.plaster)
}

export function aticoAlix({m,y,w,top,plantas,detalle}){
  viviendas(m,0,w,y,top,Math.round(w/3),plantas,detalle)
}

// Desde el mercado se ve primero el vado, después el portal del 7,
// la reja del cuarto de instalaciones y la vuelta de la óptica.
function garaje({m,w,nivel,cota,filas,detalle}){
  const izq=-w/2,portal=filas[0],x=izq-1.42
  const puerta=izq+portal.r+.732,y=cota(puerta)
  paño(m,puerta,y+1.302,.069,1.118,2.573,oscuro,M.window)
  if(detalle)paño(m,puerta,y+1.302,.103,1.079,2.534,oscuro,M.rail,[0,0,1.859,2.858])
  const a=portal.r+1.541,ancho=w-a
  const u=a/2,z=cota(u)
  m.at(pose(u,z,0),()=>lateralOptica(m,ancho,nivel-z-.054,detalle))
  m.box(x+1.047,nivel+.477,.301,2.437,.709,.125,blanco,M.metal)
  letters(m,'PODÓLOGO',[x+1.047,nivel+.601,.381],[1,0],1.956,.273,azul)
  letters(m,'CLÍNICA PODOLÓGICA',[x+1.047,nivel+.379,.386],[1,0],2.116,.156,azul)
  m.box(puerta+.57,nivel+.463,.324,4.14,.523,.162,azul,M.metal)
  letters(m,'ALLIANZ SEGUROS',[puerta+.57,nivel+.46,.415],[1,0],3.779,.351,blanco)
  if(detalle){
    banderola(m,puerta-1.256,nivel+1.379,1.046,.739,azul,'MOYÁ','SEGUROS')
    banderola(m,puerta+.972,nivel+1.114,.587,.449,azul,'ALLIANZ','SEGUROS')
  }
}

export function edificioAlix(datos){
  const {m,i,w,y,nivel,top}=datos
  paño(m,0,(y+top)/2,0,w,top-y,piedra)
  m.box(0,nivel+.021,.172,w+.074,.166,.521,crema,M.plaster)
  if(i===4)garaje(datos)
}

export function plantasAlix({m,i,w,y,top,plantas,detalle}){
  paño(m,0,(y+top)*.5,0,w,top-y,crema)
  viviendas(m,0,w,y,top,i===0?6:5,plantas,detalle,i===0)
}
