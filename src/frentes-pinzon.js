import { escaparates } from './escaparates-centro.js'
import { numero, vitrina } from './huecos-tiendas.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const cal=0xf5f2ea,pizarra=0x343235,aluminio=0xc9c9bf,vidrio=0x354854
const arena=0xdebe95,menta=0x86ccc1,tierra=0xb8785a,ladrillo=0xb2634d

function pared(m,w,h,c){
  paño(m,0,h*.5-.24,.039,w,h+.48,c,M.plaster)
}

// Dos clínicas frente a frente. Las bandas de vidrio de Trejo se
// interrumpen al llegar a la puerta. El cartel lateral se lee de cerca.
function trejo(m,t,w,h,detalle){
  const fondo=0x28272d,alto=h*.613
  pared(m,w,h,fondo)
  for(const a of [-.429,-.031,.066,.192,.287,.424]){
    const x=w*a
    paño(m,x,alto*.5,.063,w*.044,alto*.862,0x829497,M.window)
    if(detalle)paño(m,x,alto*.526,.076,w*.044,alto*.439,0xabb9b9,M.metal)
  }
  ventana(m,-w*.226,alto*.5,.066,w*.149,alto,fondo,0x566270,detalle,1)
  letters(m,'CLÍNICA DENTAL',[w*.085,h*.704,.109],[1,0],w*.27,.203,cal,null,M.backlit)
  letters(m,'TREJO',[w*.331,h*.737,.107],[1,0],w*.19,.401,cal,null,M.backlit)
  if(detalle){
    paño(m,0,alto+.067,.078,w,.018,pizarra)
    paño(m,-w*.224,alto*.45,.102,w*.123,alto*.631,0x98a5ac,M.metal)
    for(const x of [-.364,-.221]){
      paño(m,w*x,alto*.55,.125,.334,.543,cal)
      paño(m,w*x,alto*.55,.136,.309,.517,fondo)
      for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)
        paño(m,w*x+i*.083,alto*.55+(1.5-j)*.099,.147,.053,.053,!i || j===1?cal:aluminio)
    }
  }
  return true
}

function podozen(m,t,w,h,detalle){
  pared(m,w,h,cal)
  const alto=h*.695
  paño(m,-w*.445,h*.5-.234,.059,w*.107,h+.468,menta)
  if(detalle){
    for(let i=0;i<8;i++){
      const y0=i*h/8,y1=y0+h/8
      const x=y=>w*(-.365+.029*Math.cos(y*3.072))
      m.quad([-.4*w,y0,.06],[x(y0),y0,.06],[x(y1),y1,.06],[-.4*w,y1,.06],menta,M.plaster)
    }
  }
  paño(m,w*.082,h*.427,.066,w*.336,h*.857,arena,M.plaster)
  // Los perfiles de la cristalera vuelan sobre el paño de color.
  ventana(m,-w*.135,alto*.576,.082,w*.535,alto*.894,pizarra,0x618186,detalle,3)
  ventana(m,w*.365,alto*.48,.067,w*.173,alto*.964,pizarra,vidrio,detalle,2)
  letters(m,'PODOZEN',[w*.081,h*.774,.108],[1,0],w*.25,.269,cal,null,M.backlit)
  if(detalle){
    paño(m,-w*.254,alto*.401,.13,w*.29,alto*.388,0x91c1be,M.services,[.02,.824,.37,.98])
    m.box(w*.36,h*.751,.096,w*.136,.447,.116,aluminio,M.metal)
    paño(m,w*.36,h*.751,.164,w*.12,.391,pizarra,M.rejilla,[0,0,.811,.16])
    m.box(w*.483,h*.774,.324,.095,.479,.577,cal,M.metal)
    for(const x of [.203,.472])paño(m,w*x,h*.574,.167,.214,.215,menta)
  }
  return true
}

function dado(m,x,y,d,c,tinta){
  m.box(x,y,.213,d,d,d,c,M.plain)
  for(const i of [-1,0,1]){
    for(const s of [-1,1]){
      if(!i && s===1)continue
      paño(m,x+d*i*.279,y+d*i*s*.279,.219+d/2,d*.135,d*.135,tinta)
    }
  }
}

function juegos(m,t,w,h,detalle){
  const alto=h-.763,verde=0x225447,ocre=0xf1bc4c
  pared(m,w,h,pizarra)
  vitrina(m,w*.114,.231,w*.696,alto-.25,detalle,pizarra,M.showcase,2,.52)
  ventana(m,-w*.348,alto/2,.085,w*.197,alto,pizarra,vidrio,detalle,2)
  paño(m,0,h-.379,.123,w,.714,verde,M.metal)
  letters(m,'LOS JUEGOS DE SAURON',[w*.192,h-.378,.143],[1,0],w*.478,.354,cal,null,M.backlit)
  if(detalle){
    for(let i=0;i<3;i++){
      const x=-w*.32+(i-1)*.52
      paño(m,x,h-.383,.145,.388,.388,i===1?cal:ocre)
      for(let j=0;j<=i;j++)paño(m,x+(j-i*.5)*.11,h-.383+(j-i*.5)*.11,.152,.069,.069,verde)
    }
    const estante=w*.143
    for(const [j,color] of [ocre,0xd46644,verde].entries()){
      const x=estante+(j-1)*.52
      dado(m,x,1.119,.454,color,j?cal:pizarra)
    }
    m.box(estante,.837,.194,w*.686,.107,.342,arena,M.iroko)
    m.box(w*.223,alto*.52,.138,.074,alto,.097,pizarra,M.metal)
    paño(m,0,h-.696,.141,w-.211,.031,ocre)
  }
  return true
}

function portal(m,t,w,h,detalle){
  const alto=h-.277
  pared(m,w,h,arena)
  ventana(m,0,alto*.5,.077,w*.622,alto,pizarra,0x44434a,detalle,2,true)
  if(detalle){
    numero(m,-w*.407,alto*.763,t.number)
    m.box(w*.384,1.42,.155,.196,.352,.104,aluminio,M.metal)
    for(const s of [-1,1])m.box(.092*s,1.124,.202,.036,.622,.058,aluminio,M.chrome)
  }
  return true
}

function celosia(m,t,w,h,detalle){
  pared(m,w,h,cal)
  const n=Math.max(2,Math.round(w/.457)),paso=w/n
  if(!detalle)paño(m,0,h*.5,.061,w-.513,h-.236,pizarra,M.rejilla,[0,0,w/2,h/2])
  else for(let j=0;j<n;j++){
    const x=paso*(j+.5-n/2)
    for(let i=0;i<5;i++){
      const y=h*(.1+.2*i)
      paño(m,x,y,.069,paso*.41,h*.151,pizarra,M.metal)
    }
  }
  return true
}

function norte(datos){
  const {m,w,cota,top,detalle,filas}=datos
  const l=27.526,r=38.449,x=(l+r-w)*.5,y=cota(x)
  basamento({...datos,filas:[...filas,{l,r}]})
  m.at(pose(x,y,0,0),()=>celosia(m,null,r-l,top-y-.063,detalle))
}

function basamento({m,w,y,top,cota,filas,semilla,detalle}){
  paño(m,0,(y+top)*.5,.015,w,top-y,0xb8a090,M.granito,[0,0,w/2.5,(top-y)/2.5])
  escaparates(m,w,cota,top,filas,semilla,detalle)
  m.box(0,top-.097,.114,w+.043,.195,.281,cal,M.marble)
}

function viviendas({m,w,base,top,i,detalle}){
  const alto=top-base,h=(alto-.186)/7
  const n=Math.max(1,Math.round(w/3.129)),d=w/n,vuelo=w>5 && w<8
  const color=i===14?ladrillo:vuelo?0xdcab82:tierra
  paño(m,0,(base+top)/2,.019,w,alto,color,M.brick,[0,0,w/3,alto/3])
  for(let k=0;k<n;k++){
    const x=d*(k+.5-n/2),estrecha=(k+1)%4===0
    const a=estrecha?.337*d:.593*d
    for(let j=0;j<7;j++){
      const y=base+h*(j+.516)
      ventana(m,x,y,.053,a,h*.536,vuelo?cal:pizarra,vidrio,detalle,estrecha?1:2)
      if(!detalle)continue
      if((j+3*k)%5===0)paño(m,x,y+h*.102,.148,a-.134,h*.303,aluminio,M.shutter)
      if(!vuelo && n>3 && k%4===0)m.box(x,y-h*.272,.132,a+.211,.087,.234,cal,M.marble)
    }
  }
  m.box(0,top-.13,.107,w+.022,.262,.241,arena,M.marble)
}

export function frentesPinzon(city){
  const finca=fincasCentro(city),n=finca(636.07,258.2),s=finca(617.58,292)
  const a=finca(636.8,259.24),b=finca(618.92,292.34)
  if(!n || !s || !a || !b || !n.frentesCentro?.[3] || s.facades?.size)return
  for(const [f,lados] of [[a,[1,3,5,7]],[b,[13,14,15]]])
    for(const i of lados)(f.frentesCentro??=[])[i]=viviendas
  s.frentesCentro=[basamento,,,basamento]
  const plaza='Plaza 3 de Abril',calle='Calle Hermanos Pinzón'
  const salon=alta(city,s,0,.421,10.403,'store','Los Juegos de Sauron','14',juegos,calle)
  alta(city,s,0,10.638,14.479,'door','','14',portal,calle)
  const pies=alta(city,n,3,13.269,23.986,'office','Podozen','3',podozen,plaza)
  alta(city,n,3,24.074,27.385,'door','','3',portal,plaza)
  n.frentesCentro[3]=norte
  alta(city,s,3,6.279,9.54,'door','','4',portal,plaza)
  const dental=alta(city,s,3,9.719,17.886,'office','Clínica Dental Trejo','4',trejo,plaza)
  if(salon)salon.nombres=['Tienda de juegos de mesa','Hermanos Pinzón 14']
  if(pies)pies.nombres=['Clínica podológica Podozen','Plaza Tres de Abril 3']
  if(dental)dental.nombres=['Clínica Trejo','Plaza Tres de Abril 4']
  return {salon,pies,dental}
}
