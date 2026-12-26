import { joyeria } from './casa-pedro-plaza.js'
import { entradaModa, maniqui } from './escaparate-moda.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { postal } from './postales.js'
import { vestido } from './san-patrick.js'

const tinta=0x202126,crema=0xfff8e9,piedra=0xdecbb9,bronce=0xb28e55,rojo=0xcd3528
const lados=[-1,1]

function bolso(m,x,y,color){
  m.box(x,y+.095,.183,.327,.19,.111,color,M.leather)
  m.box(x,y+.115,.243,.29,.097,.022,color,M.leather)
  m.box(x,y+.078,.261,.068,.039,.025,bronce,M.chrome)
  for(const s of lados)
    m.tube([x+s*.095,y+.18,.187],[x+s*.067,y+.294,.182],.011,.012,color,M.leather,5)
  m.box(x,y+.291,.182,.137,.021,.022,color,M.leather)
}

function drop(m,t,w,h,detalle){
  const alto=h-.684
  paño(m,0,h*.5-.169,.018,w,h+.418,tinta)
  m.box(0,h-.281,.169,w,.633,.374,0x645547,M.iroko)
  for(const s of lados){
    const u=s*(w/4+.163),ancho=w*.5-.517
    paño(m,u,alto*.5,.037,ancho,alto-.061,0x817568,M.showcase,[.114,.257,.886,.494])
    m.box(u,.145,.154,ancho,.284,.364,0x433830,M.marble)
    if(!detalle)continue
    for(const dir of lados)m.box(u+dir*ancho*.5,alto*.5,.235,.047,alto,.193,tinta,M.metal)
    for(let i=0;i<4;i++)m.box(u+(i-1.5)*.546,alto-.083,.171,.113,.067,.079,0xffda96,M.lamp)
    for(let i=0;i<3;i++){
      const x=u-s*.985,y=.339+i*.479
      m.box(x,y-.033,.181,.501,.059,.239,bronce,M.metal)
      bolso(m,x,y,s>0?rojo:i===0?crema:0xc89964)
    }
  }
  m.box(0,h*.5,.181,.847,h+.107,.414,piedra,M.ashlar)
  letters(m,'Drop',[0,h-.977,.406],[1,0],.702,.473,tinta)
  if(detalle){
    const n=Math.floor(w/.101)
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*w
      if(Math.abs(u)>.451)paño(m,u,h-.289,.362,.024,.611,0x3f3530)
    }
    maniqui(m,-2.671,3,tinta,crema)
    maniqui(m,-1.777,6,crema,crema)
    maniqui(m,1.984,9,0xc49962)
    maniqui(m,2.832,4,tinta)
  }
  return true
}

function novias(m,t,w,h,detalle){
  const alto=h-.767
  paño(m,0,h*.5-.138,.019,w,h+.246,0xdec19c,M.marble)
  paño(m,0,alto*.5,.036,w-.429,alto,0x8e756e,M.showcase,[.24,.759,.758,.992])
  m.box(0,.177,.146,w,.211,.465,crema,M.marble)
  m.box(0,h-.359,.161,w,.732,.416,crema,M.plaster)
  letters(m,'Julieta',[0,h-.297,.379],[1,0],2.386,.514,0x4c3538)
  letters(m,'Novias',[0,h-.582,.379],[1,0],1.54,.195,0x594444)
  if(detalle){
    for(const s of lados){
      m.box(s*.794,alto*.5,.353,.054,alto,.083,bronce,M.metal)
      m.box(s*(w*.5-.215),alto*.5,.217,.132,alto,.453,crema,M.plaster)
      vestido(m,s*1.737,s<0?crema:0xf4dcc0,s<0?.622:.394,s>0)
      m.box(s*.101,1.148,.225,.038,.738,.064,bronce,M.chrome)
    }
    paño(m,0,alto*.5,.166,1.543,alto,0x52636c,M.glass)
  }
  return true
}

function marcos(m,t,w,h,detalle){
  const verde=0x315750
  paño(m,0,h*.5-.19,.021,w,h+.403,verde)
  m.box(0,h-.406,.169,w,.792,.407,verde,M.metal)
  letters(m,'Oropel',[0,h-.271,.384],[1,0],2.698,.503,crema)
  letters(m,'Cuadros y enmarcación',[0,h-.621,.384],[1,0],4.321,.237,crema)
  paño(m,0,(h-.8)*.5,.055,1.399,h-.8,0x444040,M.glass)
  for(const s of lados){
    const u=s*(w/4+.316),ancho=w/2-.903
    paño(m,u,(h-.843)/2,.083,ancho,h-1.189,piedra)
    if(!detalle)continue
    for(const i of [0,1]){
      const y=.841+i*1.075,l=ancho-.496
      m.box(u,y,.149,l+.182,l*.5+.182,.142,i?bronce:0x5c3324,M.iroko)
      m.box(u,y,.218,l+.071,l*.5+.071,.032,crema,M.plaster)
      postal(m,1+i+(s<0?3:0),u,y,.243,l)
    }
    m.box(s*.594,1.25,.126,.041,.691,.131,bronce,M.chrome)
  }
  return true
}

function complementos(m,t,w,h,detalle){
  return joyeria(m,w,h,detalle,0,t.title)
}

// Los negocios conservan el identificador de su ficha en el buscador.
export function escaparatesAlmericentro(b){
  for(const fila of b.facades?.values()||[])for(const t of fila){
    switch(t.title){
      case 'DROP':Object.assign(t,{modelo:drop,number:'1'});break
      case 'Mi Tienda':Object.assign(t,{modelo:entradaModa,number:'3',colorRotulo:0x343338});break
      case 'Harper & Neyer':Object.assign(t,{modelo:entradaModa,number:'5',colorRotulo:0x253346});break
      case 'DADA':Object.assign(t,{modelo:complementos,aliases:'Dada Complementos'});break
      case 'Julieta':Object.assign(t,{modelo:novias,number:'14',aliases:'Julieta Novias'});break
      case 'Oropel':Object.assign(t,{modelo:marcos,number:'2',aliases:'Cuadros enmarcación'});break
      case 'ana gil':
      case 'De Seda':
      case 'Piccadilly':t.modelo=entradaModa
    }
  }
}
