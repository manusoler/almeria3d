import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { M } from './mesh.js'

const blanco=0xfffdf5,gris=0xa3a5a6,azul=0x143773,negro=0x232326,naranja=0xfb6608
const calle='Avenida Federico García Lorca'

// Placa suspendida en el escaparate norte. La identificación del centro,
// las dos hojas de la puerta y la cartela de Podología quedan libres.
function cartelObesidad(m,x,w,detalle){
  const petroleo=0x075667,turquesa=0x28b7b2
  m.box(x,1.763,.137,w,1.617,.081,petroleo,M.metal)
  paño(m,x,1.788,.185,w-.081,1.447,blanco)
  paño(m,x,1.363,.192,w-.083,.591,petroleo)
  paño(m,x,1.663,.194,w-.079,.058,turquesa)
  letters(m,'OBESIDAD',[x,1.982,.211],[1,0],w-.173,.422,petroleo)
  letters(m,'ALMERÍA',[x,1.362,.211],[1,0],w-.317,.473,blanco)
  if(!detalle)return
  for(const s of [-1,1]){
    m.box(x+s*w*.351,2.973,.141,.02,.816,.025,gris,M.metal)
    for(const y of [1.01,2.537])m.box(x+s*(w/2-.078),y,.203,.041,.041,.036,gris,M.metal)
  }
  paño(m,x,2.357,.191,w*.529,.033,turquesa)
}

function policlinica(m,t,w,h,detalle){
  const y=h-.833,d=(w-2.37)*.5
  paño(m,0,h/2-.304,.043,w,h+.608,blanco,M.marble)
  m.box(0,y+.391,.174,w,.794,.36,blanco,M.marble)
  letters(m,'HLA',[-.327*w,y+.382,.376],[1,0],1.441,.617,azul)
  m.box(-.188*w,y+.396,.369,.03,.562,.028,0x52a0c9,M.metal)
  letters(m,'Policlínica Almería',[.123*w,y+.379,.376],[1,0],.547*w,.348,azul)
  for(const s of [-1,1]){
    const x=(w-d)*s/2,puerta=s*.564
    paño(m,x,(y+.271)*.5,.088,d-.332,y-.271,0x536d78,M.window)
    paño(m,puerta,y*.5,.089,1.108,y,0xdedbd6,M.services,[.5+s*.084,.754,.5+s*.247,.994])
    paño(m,puerta,1.103,.153,1.107,.145,0xdfedf1,M.glass)
    paño(m,puerta,.97,.154,1.107,.051,azul)
    m.box(s*1.164,y*.5,.153,.089,y,.175,gris,M.metal)
    if(s<0)cartelObesidad(m,x,Math.min(2.13,d-.486),detalle)
    if(!detalle)continue
    for(const a of [-1,1])m.box(x+a*(d*.5-.164),y*.5,.125,.061,y,.108,blanco,M.metal)
    m.box(x,.251,.18,d-.243,.16,.304,gris,M.marble)
    if(s>0){
      const cartel=x+.38
      m.box(cartel,1.369,.121,1.149,1.573,.04,blanco,M.metal)
      paño(m,cartel,1.86,.152,1.144,.566,azul)
      letters(m,'PODOLOGÍA',[cartel,1.882,.166],[1,0],.967,.161,blanco)
      for(let i=0;i<5;i++)paño(m,cartel-.017*(i%3),1.417-.133*i,.152,.839-.103*(i%3),.038,azul)
    }
    letters(m,'HLA',[puerta,1.105,.171],[1,0],.334,.109,azul)
  }
  m.box(0,y-.062,.176,2.553,.135,.292,gris,M.metal)
  return true
}

function telefonia(m,t,w,h,detalle){
  const y=h-.725,d=(w-1.433)/2
  paño(m,0,h/2-.26,.04,w,h+.52,negro,M.metal)
  paño(m,0,y/2,.095,w-.28,y,0x423e3d,M.window)
  m.box(0,y+.34,.139,w,.71,.297,negro,M.metal)
  m.box(.288*w,y+.34,.306,.64,.64,.078,naranja,M.backlit)
  letters(m,'orange',[.288*w,y+.224,.352],[1,0],.588,.14,blanco)
  for(const s of [-1,1]){
    const x=(w-d)*s/2
    m.box(.684*s,.5*y,.143,.086,y,.125,gris,M.metal)
    m.box(x,.477,.194,d-.418,1.468,.237,0xb38a5f,M.iroko)
    m.box(x,1.154,.248,d-.361,.102,.308,blanco,M.marble)
    paño(m,x,1.734,.119,d*.664,.757,s>0?naranja:blanco)
    if(!detalle)continue
    letters(m,s>0?'orange':'5G',[x,1.775,.132],[1,0],1.135,.371,s>0?blanco:negro)
    m.box(.148*s,1.18,.221,.044,.761,.046,gris,M.chrome)
    for(let i=-2;i<=2;i++){
      const a=x+i*.374
      m.box(a,1.305,.247,.118,.218,.048,negro,M.metal)
      paño(m,a,1.312,.275,.093,.173,[0x548fb6,0x876dab,naranja][(i+2)%3],M.light)
      m.box(a,1.214,.268,.209,.029,.105,blanco,M.metal)
    }
    m.box(x,y*.5,.201,.064,y,.109,negro,M.metal)
  }
  return true
}

function vintage(m,t,w,h,detalle){
  const y=h-.767
  paño(m,0,h/2-.2,.035,w,h+.4,negro,M.metal)
  paño(m,0,y/2,.079,w-.342,y,0xf5ebdf,M.grocers,[.048,.257,.894,.491])
  m.box(0,y+.376,.148,w,.798,.314,negro,M.metal)
  letters(m,'VINTAGE',[-.375,y+.364,.324],[1,0],2.467,.462,blanco,null,M.backlit)
  letters(m,'54',[1.306,y+.363,.326],[1,0],.614,.561,0xe3bae5,null,M.backlit)
  for(const x of [-w/2+.164,-.751,.774,w/2-.164])
    m.box(x,y/2,.141,.113,y,.137,negro,M.metal)
  m.quad([-w/2,y-.226,1.713],[w/2,y-.226,1.713],[w/2,y,.216],[-w/2,y,.216],0x3c3438,M.cloth)
  m.box(0,y-.257,1.708,w,.146,.114,negro,M.cloth)
  if(!detalle)return true
  for(const s of [-1,1]){
    m.tube([s*(w*.5-.126),y-.259,.189],[s*(w*.5-.126),y-.252,1.733],.027,.023,gris,M.metal,5)
    m.box(s*.66,1.088,.231,.034,.534,.077,gris,M.chrome)
    m.box(s*1.536,.284,.154,1.413,.661,.167,0x56434f,M.iroko)
  }
  m.box(-1.601,1.438,.214,.845,1.107,.084,0xac8159,M.iroko)
  paño(m,-1.601,1.438,.259,.772,1.029,negro)
  letters(m,'TAPAS',[-1.606,1.812,.272],[1,0],.541,.123,blanco)
  for(let i=0;i<6;i++)paño(m,-1.659,1.667-i*.113,.274,.486-.067*(i%3),.019,blanco)
  return true
}

export function localesEstacion(city,clinica,cafe){
  const hla=clinica?.facades?.get(1)?.find(t=>t.title==='Policlínica de Almería')
  if(hla && hla.r-hla.l>7){
    Object.assign(hla,{modelo:policlinica,number:'50',aliases:'HLA Policlínica Almería Rambla',nombres:['Obesidad Almería']})
    alta(city,clinica,1,hla.r+.281,32.769,'store','Orange','50',telefonia,calle)
  }
  const fila=cafe?.facades?.get(12)
  if(!fila)return
  for(const t of fila){
    if(t.title==='Vintage 54' && t.r-t.l>4.39)t.modelo=vintage
    if(t.title==='Clínica Dental Adeslas')t.colorRotulo=0x0385c0
    if(t.title==='Escucha')Object.assign(t,{aliases:t.title,title:'Audika',kind:'clinic',colorRotulo:0x075876,number:'54'})
  }
  const tienda=cafe.facades.get(19)?.find(t=>t.title==='MOVILMARKET')
  if(tienda)Object.assign(tienda,{number:'54',colorRotulo:0x3e4543})
}
