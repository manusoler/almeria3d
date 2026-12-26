import { letters } from './lettering.js'
import { arco, paño, reja } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { traje } from './rueda-lopez.js'
import { vestido } from './san-patrick.js'

const blanco=0xfffaeb,marmol=0xe6dccf,laton=0xd0a361,negro=0x202126,gris=0x6f7478
const nogal=0x593a2b,castaño=0x703f36,marfil=0xffe6bc

function barra(m,x,y,w,color){
  m.box(x,y,.147,w,.065,.132,color,M.metal)
}

export function sastreriaMarin(m,t,w,h,detalle){
  const alto=h-.793
  paño(m,0,h/2-.236,.032,w,h+.479,0x716253,M.ashlar)
  paño(m,0,alto*.5,.064,w-.185,alto,0xc0ad9c,M.showcase,[.333,.754,.737,.996])
  m.box(0,.122,.277,w,.175,.633,marmol,M.marble)
  m.box(0,h-.404,.264,w-.104,.798,.591,0x312922,M.iroko)
  letters(m,'MARÍN',[-w*.238,h-.423,.576],[1,0],w*.355,.529,laton,null,M.backlit)
  letters(m,'CONFECCIONES',[w*.21,h-.269,.576],[1,0],w*.389,.265,laton)
  letters(m,'SASTRERÍA',[w*.21,h-.561,.576],[1,0],w*.357,.271,laton)
  if(detalle){
    for(const s of [-1,1]){
      m.box(s*w*.477,alto*.5,.354,.087,alto,.526,nogal,M.iroko)
      m.box(s*.698,alto*.5,.554,.061,alto,.085,laton,M.metal)
      m.box(s*.109,1.14,.211,.036,.64,.055,laton,M.chrome)
      m.box(s*w*.312,alto-.098,.362,.693,.041,.161,marfil,M.lamp)
      traje(m,s*w*.306,s>0?0x42474d:0x283b59,true)
    }
  }
  return true
}

export function estanco21(m,t,w,h,detalle){
  const oro=0xf2bc59,rojo=0x813a26,azul=0x2d3e67
  paño(m,0,h*.5-.183,.032,w,h+.368,0xbd8961)
  paño(m,0,h*.5-.512,.06,w-.346,h-.957,0x7d423e,M.shutter,[0,0,1.27,h*.437])
  m.box(0,h-.424,.169,w-.215,.717,.406,rojo,M.metal)
  letters(m,'TABACOS',[.164,h-.34,.391],[1,0],w-.985,.423,oro,null,M.backlit)
  if(detalle){
    letters(m,'T',[-w*.37,h-.406,.39],[1,0],.429,.543,oro)
    letters(m,'EXP. 21',[w*.236,h-.674,.39],[1,0],.696,.153,oro)
    m.box(-.199,h-.638,.382,w*.52,.034,.033,oro,M.metal)
    for(const s of [-1,1]){
      const x=s*(w/2-.176)
      m.box(x,h/2-.362,.179,.067,h-.78,.21,oro,M.metal)
      m.tube([x,h-.8,.161],[x,h-1.024,.793],.028,.028,gris,M.metal,5)
    }
    const x=w*.477
    m.box(x,h-.989,.658,.106,.435,1.149,rojo,M.metal)
    for(const s of [-1,1])letters(m,'TABACOS',[x+s*.061,h-.98,.658],[0,-s],1.034,.254,oro)
  }
  m.quad([-w/2,h-.764,.093],[-w/2,h-.972,.812],[w/2,h-.972,.812],[w/2,h-.764,.093],azul,M.cloth)
  paño(m,0,h-1.028,.813,w,.149,azul,M.cloth)
  return true
}

// La ventana con reja y la cancela con dos volutas forman una unidad
// a la izquierda de los dos escaparates de la casa de novias.
export function portalLangle(m,t,w,h,detalle){
  const d=w*.443,x=w*.232
  paño(m,0,h*.5-.268,.035,w,h+.542,0xad784d)
  paño(m,0,h*.5+.47,.049,w-.069,h-.974,castaño,M.brick)
  paño(m,-x,h*.5+.457,.073,d-.171,h-1.416,0x635548,M.window)
  paño(m,x,h*.5,.077,d,h,negro,M.iroko)
  paño(m,x,h-.512,.09,d-.109,.917,0x536063,M.glass)
  barra(m,x,h-1.037,d,negro)
  m.box(x,.253,.107,d-.211,.335,.106,0x31292a,M.iroko)
  m.box(x,.92,.162,.137,.14,.091,laton,M.chrome)
  m.box(x,1.412,.124,.342,.073,.062,marmol,M.chrome)
  paño(m,w/2-.104,2.117,.179,.263,.299,negro)
  letters(m,'7',[w/2-.104,2.113,.196],[1,0],.203,.251,blanco)
  if(!detalle)return true
  reja(m,-x,h*.5+.46,.156,d-.104,h-1.184,negro)
  for(const s of [-1,1]){
    let previo
    for(let i=0;i<17;i++){
      const a=i*.293,r=.29-i*.014
      const punto=[x+s*d*.198-s*r*Math.cos(a),h-.629+r*Math.sin(a),.161]
      if(previo)m.tube(previo,punto,.021,.021,negro,M.metal,5,false)
      previo=punto
    }
    m.tube([x+s*d*.291,h-.571,.164],[x+s*d*.414,h-.071,.163],.028,.028,negro,M.metal,6)
    m.tube([x,.744,.142],[x+s*d*.405,.924,.143],.036,.036,negro,M.iroko,5)
  }
  m.box(0,1.431,.109,.254,.442,.105,0xc7c8bd,M.chrome)
  for(let i=0;i<4;i++)paño(m,0,1.336+i*.071,.173,.147,.024,negro)
  return true
}

function novias(m,x,w,h,detalle){
  const alto=h-.846
  paño(m,x,h*.5,.068,w,h-.14,negro,M.metal)
  paño(m,x,alto*.5,.094,w-.148,alto-.138,0x332722,M.iroko)
  m.box(x,h-.444,.186,w,.701,.388,0x302a2a,M.glass)
  letters(m,'ROSA CLARÁ',[x,h-.437,.392],[1,0],w*.717,.292,0xe8ddc8,null,M.backlit)
  m.box(x,.152,.181,w,.232,.436,marmol,M.marble)
  m.box(x,.275,.25,w-.123,.061,.291,0xffdaa4,M.lamp)
  for(const s of [-1,1]){
    const a=x+s*w*.217
    m.box(x+s*(w/2-.047),alto*.5,.24,.082,alto,.343,negro,M.metal)
    if(detalle){
      m.post(a,alto-.099,.247,.057,.105,marfil,M.lamp,7)
      m.at(pose(0,0,.071),()=>vestido(m,a,s>0?blanco:marfil,s>0?.572:.369,x*s<0,M.lamp))
    }else m.post(a,.267,.233,1.552,.471,blanco,M.lamp,6,.13)
  }
}

export function rosaClara(m,t,w,h,detalle){
  const ancho=w*.297,r=ancho/2,b=h-r-.201
  paño(m,0,h*.5-.175,.042,w,h+.361,marmol,M.marble,[0,0,w/3,h/3])
  for(const s of [-1,1])novias(m,s*w*.338,w*.281,h,detalle)
  paño(m,0,b*.5,.069,ancho,b,0x343030,M.glass)
  const punto=i=>[r*Math.cos(i*.0625*Math.PI),b+r*Math.sin(i*.0625*Math.PI),.07]
  for(let i=0;i<16;i++)m.tri([0,b,.07],punto(i),punto(i+1),0x343030,M.glass)
  arco(m,0,b,.088,r,.166,0xb5a798)
  m.box(0,.038,.171,ancho+.175,.153,.477,blanco,M.marble)
  if(detalle){
    for(const s of [-1,1]){
      m.box(s*w*.166,1.682,.098,.125,3.376,.169,blanco,M.marble)
      m.box(s*.179,1.159,.169,.054,.862,.058,laton,M.chrome)
      m.box(s*ancho*.346,1.12,.109,.053,2.177,.075,gris,M.metal)
    }
    barra(m,0,b,ancho,gris)
    m.box(0,b*.5,.112,.053,b,.075,gris,M.metal)
    paño(m,r*.559,b*.631,.137,.263,.361,0xeee4d6,M.plaster)
    for(let i=0;i<4;i++)paño(m,r*.559,b*.663-i*.045,.139,.166,.018,gris)
    m.box(-r-.214,1.254,.099,.206,.297,.069,gris,M.chrome)
  }
  return true
}

// Drop Ceremonia ocupa la esquina con Reyes. El paño alto de cristal
// prolonga el escaparate sobre el dintel de piedra.
export function dropCeremonia(m,t,w,h,detalle){
  paño(m,0,h/2-.194,.035,w,h+.389,0xc7c1bc,M.marble)
  paño(m,0,h/2-.351,.067,w-.411,h-.64,0xd4c7b5,M.showcase,[.351,.756,.749,.989])
  m.box(0,h-.337,.29,w-.198,.714,.628,gris,M.metal)
  letters(m,'DROP',[.773-w/2,h-.32,.615],[1,0],1.166,.401,blanco,null,M.backlit)
  letters(m,'CEREMONIA',[.567,h-.337,.617],[1,0],w-1.848,.302,blanco)
  m.box(0,.107,.319,w-.321,.228,.666,marmol,M.marble)
  for(const s of [-1,1]){
    m.box(s*(w/2-.22),(h-.694)/2,.338,.065,h-.693,.566,gris,M.chrome)
    if(detalle)traje(m,s*.245*w,s>0?0x2e333d:0x6e2d38,false)
  }
  return true
}
